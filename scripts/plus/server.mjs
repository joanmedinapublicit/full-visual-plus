// server.mjs: Plus in the workspace. The /api/plus routes the Plus pages read and write, answered by the same local
// server as the rest of the workspace. Writes need the workspace's own origin and the "plus" write header, like every
// other write the workspace accepts. Long work (a draft, a render, the ideas) starts in the background and reports
// through its status file; the page polls this route.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import QRCode from 'qrcode';
import { readFeatures, setFeature, isOn } from './features.mjs';
import { REELS, listReels, readJson } from './util.mjs';
import { draftStatus, startDraft, startStudio, stopStudio, studioStatus } from './preview.mjs';
import { queueStatus, startQueue, openingsOf } from './render-queue.mjs';
import { ideaFiles, install, lastRun, parseIdeas, remove, runNow, scheduled } from './ideas.mjs';
import { METRICS, MOVES, readLedger, register, report, setHook, stats } from './hooks.mjs';
import { languages } from './voices.mjs';
import { cloudCheck } from './cloud-render.mjs';

export class PlusError extends Error { constructor(status, message) { super(message); this.status = status; } }

function reels() {
  return listReels().map((slug) => {
    const words = readJson(join(REELS, slug, 'words.json'), null);
    return { slug, aligned: Boolean(words), mock: Boolean(words?.mock), seconds: words?.duration ?? null, templates: existsSync(join(REELS, slug, 'scenes.json')), draft: draftStatus(slug) };
  }).filter((r) => r.aligned);
}

async function snapshot(root, mobile) {
  const features = readFeatures(root);
  const on = Object.fromEntries(features.map((f) => [f.id, f.on]));
  const projects = existsSync(join(root, 'workspace', 'projects')) ? (await import('node:fs')).readdirSync(join(root, 'workspace', 'projects')).filter((d) => /full-visual/.test(d)) : [];
  const files = on.ideaBank || ideaFiles().length ? ideaFiles() : [];
  const latest = files[0] ? parseIdeas(readFileSync(join(root, files[0]), 'utf8')) : [];
  const m = mobile?.info() ?? { on: false };
  return {
    features,
    reels: on.livePreview ? reels() : [],
    studio: on.livePreview ? studioStatus() : null,
    queue: queueStatus(),
    projects: projects.map((id) => ({ id, openings: openingsOf(id) })).filter((p) => p.openings.length),
    ideas: { scheduled: on.ideaBank ? scheduled() : false, last: lastRun(), files, latest },
    hooks: on.hookMetrics ? { ...readLedger(), stats: stats(), moves: MOVES, metrics: METRICS } : null,
    mobile: { ...m, qr: m.lan ? await QRCode.toString(m.lan, { type: 'svg', margin: 1, width: 240 }) : null, qrTunnel: m.tunnel && m.tunnel !== 'starting' ? await QRCode.toString(m.tunnel, { type: 'svg', margin: 1, width: 240 }) : null },
    languages: on.languages ? languages() : [],
    cloud: on.cloudRender ? cloudCheck() : null,
  };
}

/** a switch changed: do what the switch means beyond itself */
async function sideEffects(id, on, mobile) {
  if (id === 'ideaBank') { if (on) install(); else remove(); }
  if (id === 'mobileAccess' && mobile) { if (on) await mobile.start(); else await mobile.stop(); }
  if (id === 'livePreview' && !on) stopStudio();
}

export async function handlePlus(root, req, res, { path, expectedHost, reply, body, mobile, MIME }) {
  const write = req.method !== 'GET' && req.method !== 'HEAD';
  if (write && (req.headers.origin !== `http://${expectedHost}` || req.headers['x-keyframes-write'] !== 'plus')) throw new PlusError(403, 'Guarda desde tu workspace.');
  if (write && !/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] ?? '')) throw new PlusError(415, 'Envía JSON.');
  const json = (value) => reply(res, 200, JSON.stringify(value), MIME['.json'], req.method === 'HEAD');
  const input = write ? await body(req, 65536) : {};
  const again = async () => json(await snapshot(root, mobile));

  if (path === '/api/plus' && !write) return again();
  if (path === '/api/plus/features' && req.method === 'PUT') {
    if (typeof input.id !== 'string' || typeof input.on !== 'boolean') throw new PlusError(400, 'Indica qué función y si va activada.');
    const before = readFeatures(root);
    setFeature(input.id, input.on, root);
    const after = readFeatures(root);
    try {
      for (const f of after) {
        const was = before.find((b) => b.id === f.id).on;
        if (was !== f.on) await sideEffects(f.id, f.on, mobile);
      }
    } catch (e) {
      setFeature(input.id, !input.on, root);
      throw new PlusError(409, e.message);
    }
    return again();
  }
  try {
    if (path === '/api/plus/preview' && req.method === 'POST') {
      if (input.action === 'studio') await startStudio();
      else if (input.action === 'stop-studio') stopStudio();
      else startDraft(String(input.slug ?? ''));
      return again();
    }
    if (path === '/api/plus/queue' && req.method === 'POST') {
      const slugs = input.project ? openingsOf(String(input.project)) : Array.isArray(input.slugs) ? input.slugs.map(String) : [];
      if (!slugs.length) throw new PlusError(400, 'Ese proyecto no tiene reels alineados todavía.');
      startQueue(slugs, input.project ?? null);
      return again();
    }
    if (path === '/api/plus/ideas' && req.method === 'POST') { runNow(); return again(); }
    if (path === '/api/plus/hooks' && req.method === 'POST') { register(String(input.project ?? ''), Array.isArray(input.moves) ? input.moves : []); report(); return again(); }
    if (path === '/api/plus/hooks' && req.method === 'PUT') { setHook(String(input.id ?? ''), { metrics: input.metrics ?? {}, move: input.move, posted: input.posted, url: input.url }); report(); return again(); }
    if (path === '/api/plus/mobile' && req.method === 'POST') {
      if (!mobile || !isOn('mobileAccess', root)) throw new PlusError(409, 'Activa primero el acceso desde el móvil en Ajustes.');
      if (input.action === 'tunnel') mobile.startTunnel();
      else if (input.action === 'stop-tunnel') mobile.stopTunnel();
      else if (input.action === 'new-link') await mobile.newToken();
      return again();
    }
  } catch (e) {
    if (e instanceof PlusError) throw e;
    throw new PlusError(409, e.message);
  }
  throw new PlusError(404, 'No existe esta acción.');
}
