// The phone's door: nothing without the private link, the workspace's own handler with it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { request } from 'node:http';
import { mobileGateway } from '../mobile.mjs';

const get = (port, path, headers = {}) => new Promise((ok, fail) => {
  const r = request({ host: '127.0.0.1', port, path, headers }, (res) => { let b = ''; res.on('data', (d) => (b += d)); res.on('end', () => ok({ status: res.statusCode, headers: res.headers, body: b })); });
  r.on('error', fail);
  r.end();
});

test('the door refuses without the cookie, sets it from the private link, and hands the request over as local', async () => {
  const root = mkdtempSync(join(tmpdir(), 'plus-mobile-'));
  const seen = [];
  const gate = mobileGateway(root, (req, res) => { seen.push({ host: req.headers.host, origin: req.headers.origin }); res.end('workspace'); }, 4321);
  try {
    const info = await gate.start();
    const token = info.lan ? info.lan.split('/m/')[1] : JSON.parse((await import('node:fs')).readFileSync(join(root, '.keyframes', 'mobile.json'), 'utf8')).token;
    const port = (await gate.start()).port ?? JSON.parse((await import('node:fs')).readFileSync(join(root, '.keyframes', 'mobile.json'), 'utf8')).port;
    assert.equal((await get(port, '/')).status, 403);
    assert.equal((await get(port, '/m/wrong')).status, 403);
    const link = await get(port, `/m/${token}`);
    assert.equal(link.status, 302);
    const cookie = link.headers['set-cookie'][0].split(';')[0];
    assert.match(cookie, /^kfplus=/);
    const page = await get(port, '/api/plus', { cookie, origin: `http://127.0.0.1:${port}`, host: `127.0.0.1:${port}` });
    assert.equal(page.status, 200);
    assert.equal(page.body, 'workspace');
    assert.deepEqual(seen.at(-1), { host: '127.0.0.1:4321', origin: 'http://127.0.0.1:4321' });
    const old = token;
    await gate.newToken();
    assert.equal((await get(port, '/', { cookie })).status, 403, 'a replaced link no longer opens');
    assert.notEqual(old, JSON.parse((await import('node:fs')).readFileSync(join(root, '.keyframes', 'mobile.json'), 'utf8')).token);
  } finally { await gate.stop(); rmSync(root, { recursive: true, force: true }); }
});
