#!/usr/bin/env node
// render-queue.mjs: Plus, Render en paralelo. Renders every opening of a reel at once, checks each one, and
// writes its subtitles, with the progress in workspace/library/plus/queue.json (the workspace shows it).
//   node scripts/plus/render-queue.mjs <slug> [<slug> ...]       those reels
//   node scripts/plus/render-queue.mjs --project <project-id>    the reel of that project and its -h2..-h4 openings
//   node scripts/plus/render-queue.mjs --status
// Before anything renders: the engine tests and types when "Tests antes de renderizar" is on; a reel still on mock
// times is refused. After: check.py render on every file; a file that fails its check is marked failed, never ready.
// With "Render en la nube" on, each reel renders on AWS Lambda instead (cloud-render.mjs).
import { existsSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { isOn, requireOn } from './features.mjs';
import { ENGINE, FOLDER, PLUS_LIB, REELS, alive, isMain, readJson, startDetached, writeJson } from './util.mjs';
import { writeSubtitles } from './subtitles.mjs';

const QUEUE = join(PLUS_LIB, 'queue.json');

export const slugOf = (projectId) => projectId.replace(/^\d{4}-\d{2}-\d{2}-full-visual-/, '');
export function openingsOf(projectId) {
  const base = slugOf(projectId);
  return [base, `${base}-h2`, `${base}-h3`, `${base}-h4`].filter((s) => existsSync(join(REELS, s, 'words.json')));
}

export function queueStatus() {
  const q = readJson(QUEUE, null);
  if (q?.state === 'running' && !alive(q.pid)) return { ...q, state: 'failed', error: 'The queue stopped before it finished.' };
  return q;
}

/** the gate: engine tests and types, when the switch is on */
export function testGate() {
  if (!isOn('engineTests')) return { ran: false };
  const t = spawnSync(process.execPath, ['--test', 'engine/full-visual/tests/', 'scripts/plus/tests/'], { cwd: FOLDER, encoding: 'utf8' });
  if (t.status !== 0) return { ran: true, ok: false, why: 'tests', out: (t.stdout + t.stderr).split('\n').filter((l) => /not ok|Error|fail/i.test(l)).slice(0, 8).join('\n') };
  const c = spawnSync(process.execPath, [join(FOLDER, 'node_modules', 'typescript', 'bin', 'tsc'), '--noEmit', '-p', '.'], { cwd: ENGINE, encoding: 'utf8' });
  if (c.status !== 0) return { ran: true, ok: false, why: 'types', out: c.stdout.split('\n').slice(0, 8).join('\n') };
  return { ran: true, ok: true };
}

export function startQueue(slugs, project = null) {
  requireOn('renderQueue');
  const q = queueStatus();
  if (q?.state === 'running') throw Error('A render queue is already running.');
  for (const s of slugs) {
    const w = readJson(join(REELS, s, 'words.json'), null);
    if (!w) throw Error(`reels/${s} has no words.json: align it first`);
    if (w.mock) throw Error(`reels/${s} is still on mock times: make its voice and run align.py before the final render`);
  }
  const { pid } = startDetached('render-queue', join(FOLDER, 'scripts', 'plus', 'render-queue.mjs'), ['--run', ...slugs, ...(project ? ['--for', project] : [])]);
  const status = { state: 'running', pid, project, startedAt: new Date().toISOString(), jobs: slugs.map((slug) => ({ slug, state: 'waiting', progress: 0 })) };
  writeJson(QUEUE, status);
  return status;
}

async function run(slugs, project) {
  const status = { state: 'running', pid: process.pid, project, startedAt: new Date().toISOString(), cloud: isOn('cloudRender'), jobs: slugs.map((slug) => ({ slug, state: 'waiting', progress: 0 })) };
  const save = () => writeJson(QUEUE, status);
  save();
  const gate = testGate();
  status.tests = gate;
  if (gate.ran && !gate.ok) { Object.assign(status, { state: 'failed', error: `Los ${gate.why === 'tests' ? 'tests' : 'tipos'} del motor fallan; no se renderiza nada.`, finishedAt: new Date().toISOString() }); save(); process.exitCode = 1; return; }
  save();
  const per = Math.max(1, Math.floor(cpus().length / slugs.length));
  await Promise.all(status.jobs.map((job) => (status.cloud ? cloudJob(job, save) : localJob(job, per, save))));
  for (const job of status.jobs.filter((j) => j.state === 'rendered')) {
    const check = spawnSync(process.execPath, [join(FOLDER, 'scripts', 'py.mjs'), 'scripts/check.py', 'render', job.slug, job.out], { cwd: ENGINE, encoding: 'utf8' });
    job.check = check.stdout.split('\n').filter((l) => l.startsWith('FAIL')).slice(0, 5);
    job.state = check.status === 0 ? 'ready' : 'failed';
    if (job.state === 'failed') job.error = 'check.py render failed';
    if (job.state === 'ready' && isOn('subtitles')) {
      try { job.subtitles = writeSubtitles(job.slug, job.out.replace(/\/[^/]+$/, ''), job.out.split('/').pop().replace(/\.mp4$/, '')); } catch (e) { job.subtitlesError = e.message; }
    }
    save();
  }
  status.state = status.jobs.every((j) => j.state === 'ready') ? 'done' : 'failed';
  status.finishedAt = new Date().toISOString();
  save();
  for (const j of status.jobs) console.log(`${j.slug}: ${j.state}${j.out ? ` ${j.out}` : ''}${j.error ? ` (${j.error})` : ''}`);
  if (status.state !== 'done') process.exitCode = 1;
}

function localJob(job, concurrency, save) {
  job.state = 'rendering';
  job.startedAt = new Date().toISOString();
  save();
  return new Promise((resolveJob) => {
    const child = spawn(process.execPath, ['render.mjs', job.slug, '--concurrency', String(concurrency)], { cwd: ENGINE });
    let tail = '';
    child.stdout.on('data', (b) => {
      const text = String(b);
      tail = (tail + text).slice(-4000);
      const m = text.match(/(\d+)%/g);
      if (m) { const p = Number(m.at(-1).slice(0, -1)); if (p - job.progress >= 2 || p === 100) { job.progress = p; save(); } }
    });
    child.stderr.on('data', (b) => { tail = (tail + b).slice(-4000); });
    child.on('close', (code) => {
      const out = tail.split('\n').map((l) => l.trim()).reverse().find((l) => l.endsWith('.mp4'));
      if (code === 0 && out && existsSync(out)) Object.assign(job, { state: 'rendered', progress: 100, out });
      else Object.assign(job, { state: 'failed', error: tail.split('\n').filter(Boolean).slice(-2).join(' ').slice(0, 300) || `exit ${code}` });
      job.finishedAt = new Date().toISOString();
      save();
      resolveJob();
    });
  });
}

async function cloudJob(job, save) {
  job.state = 'rendering';
  job.where = 'aws-lambda';
  save();
  try {
    const { renderOnLambda } = await import('./cloud-render.mjs');
    job.out = await renderOnLambda(job.slug, (p) => { job.progress = Math.round(p * 100); save(); });
    job.state = 'rendered';
  } catch (e) { Object.assign(job, { state: 'failed', error: e.message.slice(0, 300) }); }
  job.finishedAt = new Date().toISOString();
  save();
}

async function main() {
  const a = process.argv.slice(2);
  if (a[0] === '--status') return console.log(JSON.stringify(queueStatus(), null, 2));
  if (a[0] === '--run') {
    const i = a.indexOf('--for');
    return run(a.slice(1, i > 0 ? i : undefined), i > 0 ? a[i + 1] : null);
  }
  const project = a.includes('--project') ? a[a.indexOf('--project') + 1] : null;
  const slugs = project ? openingsOf(project) : a.filter((x) => !x.startsWith('--'));
  if (!slugs.length) { console.error('usage: render-queue.mjs <slug> [...] | --project <project-id> | --status'); process.exit(2); }
  const s = startQueue(slugs, project);
  console.log(`Renderizando ${slugs.join(', ')} en paralelo (pid ${s.pid}). Progreso: workspace/library/plus/queue.json`);
}
if (isMain(import.meta.url)) main().catch((e) => { console.error(e.message); process.exit(1); });
