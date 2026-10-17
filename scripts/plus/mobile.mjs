// mobile.mjs: Plus, Acceso desde el móvil. A second door into the same workspace, open to this Wi-Fi, behind a private
// link. The phone opens http://<this Mac>:<port>/m/<token> once (the QR code on the Móvil page), gets a cookie, and from
// then on sees the workspace exactly as the Mac does: the same handler answers, with its own address put back on the
// request so every check the workspace makes still holds. Without the cookie the door answers nothing but a short page.
// Optional: a temporary https link from outside home through Cloudflare (cloudflared), behind the same token.
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { readJson, writeJson } from './util.mjs';

const COOKIE = 'kfplus';

export function lanAddress() {
  const all = Object.entries(networkInterfaces()).flatMap(([name, list]) => (list ?? []).map((a) => ({ name, ...a })));
  const v4 = all.filter((a) => a.family === 'IPv4' && !a.internal);
  return (v4.find((a) => /^en\d/.test(a.name)) ?? v4[0])?.address ?? null;
}

const same = (a, b) => typeof a === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const cookieOf = (req) => Object.fromEntries(String(req.headers.cookie ?? '').split(';').map((c) => c.trim().split('=')).filter((p) => p.length === 2))[COOKIE];

const door = (res, code, body) => {
  res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
  res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Workspace</title><body style="font:17px/1.5 -apple-system,system-ui,sans-serif;padding:32px;max-width:440px;margin:auto;color:#15181E;background:#F2F3F5"><h1 style="font-size:24px">${body}</h1><p>Abre el workspace en tu Mac, ve a Plus, Móvil, y escanea el código QR.</p></body>`);
};

export function mobileGateway(root, handler, mainPort) {
  const stateFile = join(root, '.keyframes', 'mobile.json');
  let server = null, tunnel = null, tunnelUrl = null, state = readJson(stateFile, null);

  function ensureState(fresh = false) {
    if (!state || fresh) {
      state = { token: randomBytes(16).toString('hex'), port: state?.port ?? 0, createdAt: new Date().toISOString() };
      mkdirSync(join(root, '.keyframes'), { recursive: true, mode: 0o700 });
      writeJson(stateFile, state);
    }
    return state;
  }

  function onRequest(req, res) {
    const url = new URL(req.url, 'http://phone');
    const { token } = state;
    if (url.pathname === `/m/${token}`) {
      const secure = Boolean(req.headers['x-forwarded-proto'] === 'https' || req.headers['cf-visitor']);
      res.writeHead(302, { Location: '/', 'Set-Cookie': `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=31536000${secure ? '; Secure' : ''}`, 'Cache-Control': 'no-store' });
      return res.end();
    }
    if (!same(cookieOf(req), token)) return door(res, 403, 'Este enlace es privado.');
    // the phone's request, presented to the workspace as its own: same host, same origin
    const outside = req.headers.host;
    const own = `127.0.0.1:${mainPort}`;
    req.headers.host = own;
    if (req.headers.origin && /^https?:\/\//.test(req.headers.origin) && new URL(req.headers.origin).host === outside) req.headers.origin = `http://${own}`;
    return handler(req, res);
  }

  async function start() {
    ensureState();
    if (server) return info();
    server = createServer(onRequest);
    const listen = (port) => new Promise((ok, fail) => { server.once('error', fail); server.listen(port, '0.0.0.0', () => { server.off('error', fail); ok(); }); });
    try { await listen(state.port || 0); } catch { await listen(0); }
    if (server.address().port !== state.port) { state.port = server.address().port; writeJson(stateFile, state); }
    return info();
  }

  async function stop() {
    stopTunnel();
    if (!server) return info();
    await new Promise((r) => server.close(() => r()));
    server.closeAllConnections?.();
    server = null;
    return info();
  }

  function startTunnel() {
    if (!server) throw Error('Activa primero el acceso desde el móvil.');
    if (tunnel) return info();
    const bin = ['/opt/homebrew/bin/cloudflared', '/usr/local/bin/cloudflared'].find(existsSync) ?? 'cloudflared';
    tunnel = spawn(bin, ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${state.port}`], { stdio: ['ignore', 'pipe', 'pipe'] });
    const read = (b) => { const m = String(b).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/); if (m) tunnelUrl = m[0]; };
    tunnel.stdout.on('data', read);
    tunnel.stderr.on('data', read);
    tunnel.on('exit', () => { tunnel = null; tunnelUrl = null; });
    tunnel.on('error', () => { tunnel = null; tunnelUrl = null; });
    return info();
  }

  function stopTunnel() {
    if (tunnel) try { tunnel.kill('SIGTERM'); } catch {}
    tunnel = null;
    tunnelUrl = null;
  }

  function info() {
    const ip = lanAddress();
    const on = Boolean(server);
    return {
      on,
      lan: on && ip ? `http://${ip}:${state.port}/m/${state.token}` : null,
      ip,
      port: on ? state.port : null,
      tunnel: tunnel ? (tunnelUrl ? `${tunnelUrl}/m/${state.token}` : 'starting') : null,
    };
  }

  async function newToken() {
    ensureState(true);
    stopTunnel();
    return info();
  }

  return { start, stop, info, startTunnel, stopTunnel, newToken };
}
