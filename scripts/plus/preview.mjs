#!/usr/bin/env node
// preview.mjs: Plus, Vista previa. See a reel before its final render.
//   node scripts/plus/preview.mjs --draft <slug>     a fast draft at half size into workspace/library/plus/previews/<slug>.mp4,
//                                                     with its progress in <slug>.json beside it (the workspace shows both)
//   node scripts/plus/preview.mjs --studio           Remotion Studio with every aligned reel as its own composition, live
//                                                     reload on every scene edit; prints its URL (also in .keyframes/studio.json)
//   node scripts/plus/preview.mjs --stop-studio
//   node scripts/plus/preview.mjs --status           drafts and the Studio, as JSON
// A draft is a look, never a delivery: it is half size, compressed hard, and never copied to workspace/output/.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { requireOn } from './features.mjs';
import { ENGINE, FOLDER, PLUS_LIB, REELS, alive, isMain, listReels, readJson, startDetached, writeJson } from './util.mjs';

const PREVIEWS = join(PLUS_LIB, 'previews');
const STUDIO = join(FOLDER, '.keyframes', 'studio.json');

/** the voice and assets of a reel, where the bundler serves them (render.mjs does the same for its own reel) */
export function stagePublic(slug) {
  const reel = join(REELS, slug);
  const pub = join(ENGINE, 'public', slug);
  mkdirSync(pub, { recursive: true });
  for (const f of readdirSync(reel)) if (/^voice\.(mp3|wav|m4a)$/.test(f)) copyFileSync(join(reel, f), join(pub, f));
  if (existsSync(join(reel, 'assets'))) for (const f of readdirSync(join(reel, 'assets'))) copyFileSync(join(reel, 'assets', f), join(pub, f));
}

export function draftStatus(slug) {
  const status = readJson(join(PREVIEWS, `${slug}.json`), null);
  if (status?.state === 'running' && !alive(status.pid)) return { ...status, state: 'failed', error: 'The draft stopped before it finished.' };
  return status;
}

export function studioStatus() {
  const s = readJson(STUDIO, null);
  return s && alive(s.pid) ? s : null;
}

export function startDraft(slug) {
  requireOn('livePreview');
  if (!existsSync(join(REELS, slug, 'words.json'))) throw Error(`reels/${slug} has no words.json yet: align it, or run mock-timing.mjs for a look without a voice`);
  const running = draftStatus(slug);
  if (running?.state === 'running') return running;
  const { pid } = startDetached(`draft-${slug}`, join(FOLDER, 'scripts', 'plus', 'preview.mjs'), ['--draft-run', slug]);
  const status = { slug, state: 'running', progress: 0, pid, startedAt: new Date().toISOString() };
  writeJson(join(PREVIEWS, `${slug}.json`), status);
  return status;
}

async function runDraft(slug) {
  const file = join(PREVIEWS, `${slug}.json`);
  const out = join(PREVIEWS, `${slug}.mp4`);
  const tmp = join(PREVIEWS, `${slug}.part.mp4`);
  mkdirSync(PREVIEWS, { recursive: true });
  const base = { slug, pid: process.pid, startedAt: new Date().toISOString(), mock: Boolean(readJson(join(REELS, slug, 'words.json'), {})?.mock) };
  writeJson(file, { ...base, state: 'running', progress: 0 });
  const child = spawn(process.execPath, ['render.mjs', slug, '--scale', '0.5', '--fast', '--out', tmp], { cwd: ENGINE });
  let last = -1, err = '';
  child.stdout.on('data', (b) => {
    const m = String(b).match(/(\d+)%/g);
    const p = m ? Number(m.at(-1).slice(0, -1)) : last;
    if (p !== last && p % 5 === 0) { last = p; writeJson(file, { ...base, state: 'running', progress: p }); }
  });
  child.stderr.on('data', (b) => { err = (err + b).slice(-2000); });
  const code = await new Promise((r) => child.on('close', r));
  if (code === 0 && existsSync(tmp)) {
    rmSync(out, { force: true });
    copyFileSync(tmp, out);
    rmSync(tmp, { force: true });
    writeJson(file, { ...base, state: 'done', progress: 100, file: `workspace/library/plus/previews/${slug}.mp4`, finishedAt: new Date().toISOString() });
  } else {
    rmSync(tmp, { force: true });
    writeJson(file, { ...base, state: 'failed', progress: last, error: err.split('\n').filter(Boolean).slice(-3).join(' ').slice(0, 400) || `render exited ${code}`, finishedAt: new Date().toISOString() });
    process.exitCode = 1;
  }
}

export async function startStudio(port = 3005) {
  requireOn('livePreview');
  const running = studioStatus();
  if (running) return running;
  for (const slug of listReels()) if (existsSync(join(REELS, slug, 'words.json'))) stagePublic(slug);
  const cli = join(FOLDER, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
  // bound to this Mac only (studio-local.mjs): Remotion would otherwise open it to the whole Wi-Fi with no password
  const { pid, log } = startDetached('studio', cli, ['studio', 'src/index.ts', '--port', String(port), '--no-open'], { cwd: ENGINE, nodeArgs: ['--import', join(FOLDER, 'scripts', 'plus', 'studio-local.mjs')] });
  const status = { pid, port, url: `http://127.0.0.1:${port}`, log, startedAt: new Date().toISOString() };
  writeJson(STUDIO, status);
  // the Studio answers within a few seconds; say so only once it does
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 500));
    try { if ((await fetch(status.url, { signal: AbortSignal.timeout(800) })).ok) return status; } catch {}
    if (!alive(pid)) throw Error(`Remotion Studio stopped while starting; see ${log}`);
  }
  return status;
}

export function stopStudio() {
  const s = studioStatus();
  if (s) try { process.kill(s.pid, 'SIGTERM'); } catch {}
  rmSync(STUDIO, { force: true });
}

async function main() {
  const a = process.argv.slice(2);
  if (a[0] === '--draft-run') return runDraft(a[1]);
  if (a[0] === '--draft') { const s = startDraft(a[1]); return console.log(`draft of ${a[1]} started (pid ${s.pid}); it lands in workspace/library/plus/previews/${a[1]}.mp4`); }
  if (a[0] === '--studio') { const s = await startStudio(Number(a[1]) || 3005); return console.log(s.url); }
  if (a[0] === '--stop-studio') return stopStudio();
  if (a[0] === '--status') return console.log(JSON.stringify({ studio: studioStatus(), drafts: listReels().map(draftStatus).filter(Boolean) }, null, 2));
  console.error('usage: preview.mjs --draft <slug> | --studio [port] | --stop-studio | --status');
  process.exit(2);
}
if (isMain(import.meta.url)) main().catch((e) => { console.error(e.message); process.exit(1); });
