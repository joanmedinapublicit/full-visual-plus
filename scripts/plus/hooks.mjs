#!/usr/bin/env node
// hooks.mjs: Plus, Métricas de ganchos. What each published hook did, and which kinds of hook work for this account.
//   node scripts/plus/hooks.mjs register <project-id> [--moves paradoja,historia,oculto,mito]
//        one entry per hook of a delivered video, read from its transcript.md (## Hook N) and its outputs (<slug>-hN.mp4)
//   node scripts/plus/hooks.mjs set <hook-id> [--views n] [--hold3s pct] [--avgWatch pct] [--likes n] [--comments n]
//        [--shares n] [--saves n] [--follows n] [--posted YYYY-MM-DD] [--url u] [--move m] [--notPosted]
//   node scripts/plus/hooks.mjs report        workspace/library/plus/hooks-report.md, and the summary in chat
//   node scripts/plus/hooks.mjs --json        the ledger with the stats
// The script skill reads hooks-report.md before writing hooks when the switch is on: the moves that held people
// get more of the four openings, the ones that lost them get fewer. Never a reason to bend a fact.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { requireOn } from './features.mjs';
import { FOLDER, PLUS_LIB, isMain, readJson, writeJson } from './util.mjs';

const LEDGER = join(PLUS_LIB, 'hooks.json');
const REPORT = join(PLUS_LIB, 'hooks-report.md');
export const MOVES = {
  paradoja: 'Paradoja sobre algo tuyo',
  historia: 'Historia absurda y cierta',
  oculto: 'Lo que tienes en la mano',
  veredicto: 'Veredicto',
  mito: 'Mito desmontado',
  amenaza: 'Amenaza a lo tuyo',
  descubrimiento: 'Descubrimiento',
  prohibicion: 'Prohibición con cifra',
  otro: 'Sin clasificar',
};
export const METRICS = { views: 'Visualizaciones', hold3s: 'Retención a 3 s (%)', avgWatch: 'Vista media (%)', likes: 'Me gusta', comments: 'Comentarios', shares: 'Compartidos', saves: 'Guardados', follows: 'Seguidores' };

export const readLedger = () => readJson(LEDGER, { hooks: [] });
const save = (l) => writeJson(LEDGER, { ...l, updatedAt: new Date().toISOString() });

/** the hooks of a transcript.md: "## Hook 1" ... "## Resto" */
export function hooksOf(transcript) {
  const out = [];
  const re = /^##\s*Hook\s*(\d+)\s*$/gim;
  const marks = [...transcript.matchAll(re)];
  marks.forEach((m, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].index : transcript.search(/^##\s*Resto/im) > m.index ? transcript.search(/^##\s*Resto/im) : transcript.length;
    out.push({ n: Number(m[1]), text: transcript.slice(m.index + m[0].length, end).trim() });
  });
  if (!out.length && transcript.trim()) out.push({ n: 1, text: transcript.trim().split(/(?<=[.?!])\s+/).slice(0, 2).join(' ') });
  return out;
}

export function register(projectId, moves = []) {
  requireOn('hookMetrics');
  const dir = join(FOLDER, 'workspace', 'projects', projectId);
  if (!existsSync(join(dir, 'transcript.md'))) throw Error(`no transcript.md in workspace/projects/${projectId}`);
  const hooks = hooksOf(readFileSync(join(dir, 'transcript.md'), 'utf8'));
  const outDir = join(FOLDER, 'workspace', 'output', projectId);
  const videos = existsSync(outDir) ? readdirSync(outDir).filter((f) => f.endsWith('.mp4')) : [];
  const ledger = readLedger();
  const added = [];
  for (const h of hooks) {
    const id = `${projectId}#h${h.n}`;
    const video = videos.find((v) => new RegExp(`-h${h.n}\\.mp4$`).test(v)) ?? (hooks.length === 1 ? videos[0] : undefined);
    const move = moves[h.n - 1] && MOVES[moves[h.n - 1]] ? moves[h.n - 1] : 'otro';
    const existing = ledger.hooks.find((x) => x.id === id);
    if (existing) { Object.assign(existing, { text: h.text, video: video ? `workspace/output/${projectId}/${video}` : existing.video, ...(moves[h.n - 1] ? { move } : {}) }); continue; }
    ledger.hooks.push({ id, project: projectId, n: h.n, text: h.text, move, video: video ? `workspace/output/${projectId}/${video}` : null, posted: null, url: null, metrics: {}, addedAt: new Date().toISOString() });
    added.push(id);
  }
  save(ledger);
  return { added, total: ledger.hooks.filter((x) => x.project === projectId).length };
}

export function setHook(id, patch) {
  requireOn('hookMetrics');
  const ledger = readLedger();
  const h = ledger.hooks.find((x) => x.id === id);
  if (!h) throw Error(`no hook ${id}; register its video first`);
  for (const [k, v] of Object.entries(patch.metrics ?? {})) {
    if (!METRICS[k]) throw Error(`unknown metric ${k}`);
    if (v === null || v === '') delete h.metrics[k];
    else if (!Number.isFinite(Number(v)) || Number(v) < 0) throw Error(`${METRICS[k]} must be a number`);
    else h.metrics[k] = Number(v);
  }
  if (patch.move !== undefined) { if (!MOVES[patch.move]) throw Error(`unknown move ${patch.move}`); h.move = patch.move; }
  if (patch.posted !== undefined) h.posted = patch.posted || null;
  if (patch.url !== undefined) h.url = patch.url || null;
  h.updatedAt = new Date().toISOString();
  save(ledger);
  return h;
}

const median = (a) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };

/** per move: how many posted hooks, their median views against the account's median, their median hold */
export function stats(ledger = readLedger()) {
  const posted = ledger.hooks.filter((h) => Number.isFinite(h.metrics?.views));
  const mid = median(posted.map((h) => h.metrics.views)) || 1;
  const moves = Object.entries(MOVES).map(([id, name]) => {
    const hs = posted.filter((h) => h.move === id);
    return { id, name, posted: hs.length, views: median(hs.map((h) => h.metrics.views)), lift: hs.length ? median(hs.map((h) => h.metrics.views / mid)) : null, hold3s: median(hs.map((h) => h.metrics.hold3s)), avgWatch: median(hs.map((h) => h.metrics.avgWatch)) };
  }).filter((m) => m.posted).sort((a, b) => (b.lift ?? 0) - (a.lift ?? 0) || (b.hold3s ?? 0) - (a.hold3s ?? 0));
  const best = [...posted].sort((a, b) => b.metrics.views - a.metrics.views).slice(0, 5);
  return { posted: posted.length, total: ledger.hooks.length, medianViews: posted.length ? mid : null, moves, best };
}

export function report() {
  requireOn('hookMetrics');
  const s = stats();
  const n = (x, d = 0) => (x === null || x === undefined ? '—' : Number(x).toLocaleString('es-ES', { maximumFractionDigits: d, useGrouping: 'always' }));
  const lines = ['# Ganchos: qué te funciona', '', `${s.posted} ganchos con cifras de ${s.total} registrados. Mediana de visualizaciones: ${n(s.medianViews)}.`, ''];
  if (s.posted < 6) lines.push('Aún son pocos para sacar conclusiones: con menos de 6 ganchos publicados, esto es una pista, no una regla.', '');
  if (s.moves.length) {
    lines.push('| Tipo de gancho | Publicados | Visualizaciones (mediana) | Frente a tu mediana | Retención 3 s | Vista media |', '|---|---|---|---|---|---|');
    for (const m of s.moves) lines.push(`| ${m.name} | ${m.posted} | ${n(m.views)} | ${m.lift === null ? '—' : `${n(m.lift, 2)}x`} | ${m.hold3s === null ? '—' : `${n(m.hold3s)} %`} | ${m.avgWatch === null ? '—' : `${n(m.avgWatch)} %`} |`);
    lines.push('');
  }
  if (s.best.length) {
    lines.push('## Los mejores', '');
    for (const h of s.best) lines.push(`- ${n(h.metrics.views)} visualizaciones · ${MOVES[h.move]} · «${h.text.replace(/\s+/g, ' ').slice(0, 140)}»`);
    lines.push('');
  }
  lines.push('## Cómo lo usa el guion', '', 'Con 6 o más ganchos publicados, de las 4 aperturas de un reel, 2 usan los tipos que mejor te funcionan y 2 prueban otros, para seguir aprendiendo. Nunca se dobla un dato para encajar un tipo de gancho.', '');
  writeFileSync(REPORT, lines.join('\n'));
  return { file: REPORT, ...s };
}

function main() {
  const [cmd, id, ...rest] = process.argv.slice(2);
  const a = process.argv.slice(2);
  const opt = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : undefined);
  if (cmd === '--json') { requireOn('hookMetrics'); return console.log(JSON.stringify({ ...readLedger(), stats: stats() }, null, 2)); }
  if (cmd === 'register') { const r = register(id, (opt('--moves') ?? '').split(',').filter(Boolean)); return console.log(`${r.added.length} new hooks registered for ${id}; ${r.total} in all`); }
  if (cmd === 'set') {
    const metrics = Object.fromEntries(Object.keys(METRICS).filter((k) => opt(`--${k}`) !== undefined).map((k) => [k, opt(`--${k}`)]));
    const h = setHook(id, { metrics, move: opt('--move'), posted: a.includes('--notPosted') ? '' : opt('--posted'), url: opt('--url') });
    return console.log(`${h.id}: ${JSON.stringify(h.metrics)}`);
  }
  if (cmd === 'report') { const r = report(); console.log(readFileSync(r.file, 'utf8')); return; }
  void rest;
  console.error('usage: hooks.mjs register <project> [--moves a,b,c,d] | set <hook-id> --views n ... | report | --json');
  process.exit(2);
}
if (isMain(import.meta.url)) { try { main(); } catch (e) { console.error(e.message); process.exit(1); } }
