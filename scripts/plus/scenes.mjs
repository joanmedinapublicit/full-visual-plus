#!/usr/bin/env node
// scenes.mjs: Plus, Biblioteca de escenas. Checks a reel's scenes.json before anything renders.
//   node scripts/plus/scenes.mjs <slug>              validate engine/full-visual/reels/<slug>/scenes.json: every template
//                                                    exists, every required prop is there with the right type, every cue
//                                                    is a word spoken in that scene, every asset is in reels/<slug>/assets/
//   node scripts/plus/scenes.mjs <slug> --words      each scene id with the words it speaks (what cues may name)
//   node scripts/plus/scenes.mjs --catalog           the template catalogue as Markdown, for writing scenes.json
// Exit 1 when anything is wrong, with one line per problem. Needs the "templates" switch.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FOLDER, requireOn } from './features.mjs';
import { cueExists, parseCaption, wordsByScene } from './caption.mjs';

const ENGINE = join(FOLDER, 'engine', 'full-visual');
const CATALOG = JSON.parse(readFileSync(join(ENGINE, 'src', 'templates', 'catalog.json'), 'utf8'));
const TONES = ['ink', 'dim', 'alarm', 'ok', 'positive', 'brand', 'link'];

export function validateScenes(slug, reel = join(ENGINE, 'reels', slug)) {
  const problems = [], notes = [];
  const file = join(reel, 'scenes.json');
  if (!existsSync(file)) return { problems: [`no scenes.json in reels/${slug}/`], notes };
  let spec;
  try { spec = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { return { problems: [`scenes.json is not valid JSON: ${e.message}`], notes }; }
  if (!spec || typeof spec.scenes !== 'object') return { problems: ['scenes.json needs { "scenes": { "<scene id>": { "template": ..., "props": {...} } } }'], notes };
  if (!existsSync(join(reel, 'caption.txt'))) return { problems: [`no caption.txt in reels/${slug}/: write the caption first`], notes };
  const parsed = parseCaption(readFileSync(join(reel, 'caption.txt'), 'utf8'));
  const spoken = wordsByScene(parsed);
  const handWritten = existsSync(join(reel, 'scenes', 'index.tsx')) ? readFileSync(join(reel, 'scenes', 'index.tsx'), 'utf8') : '';
  for (const id of Object.keys(spec.scenes)) if (!spoken[id]) problems.push(`scene "${id}" is not in caption.txt (its scenes: ${Object.keys(spoken).join(', ')})`);
  for (const id of Object.keys(spoken)) {
    const byHand = new RegExp(`\\b${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`).test(handWritten);
    if (!spec.scenes[id] && !byHand) notes.push(`scene "${id}" has no template and no hand-written component: it renders as caption over bare ground`);
    if (spec.scenes[id] && byHand) notes.push(`scene "${id}" is written by hand in scenes/index.tsx too: the hand-written one wins`);
  }
  for (const [id, scene] of Object.entries(spec.scenes)) {
    if (!spoken[id]) continue;
    for (const [n, part] of [scene, ...(scene.layers ?? [])].entries()) {
      const where = `scene "${id}"${n ? `, layer ${n}` : ''}`;
      const t = CATALOG.templates[part?.template];
      if (!t) { problems.push(`${where}: no template "${part?.template}". Known: ${Object.keys(CATALOG.templates).join(', ')}`); continue; }
      check(part.props ?? {}, t.props, `${where} (${part.template})`, spoken[id], reel, problems);
    }
  }
  return { problems, notes };
}

function check(value, schema, where, words, reel, problems) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) { problems.push(`${where}: props must be an object`); return; }
  for (const key of Object.keys(value)) if (!schema[key]) problems.push(`${where}: unknown prop "${key}" (it takes: ${Object.keys(schema).join(', ')})`);
  for (const [key, def] of Object.entries(schema)) {
    const v = value[key];
    if (v === undefined || v === null) { if (def.required) problems.push(`${where}: "${key}" is required (${def.doc ?? def.type})`); continue; }
    one(v, def, `${where}.${key}`, words, reel, problems);
  }
}

function one(v, def, where, words, reel, problems) {
  const type = typeof def === 'string' ? def : def.type;
  if (type === 'number' && typeof v !== 'number') problems.push(`${where}: a number, not ${JSON.stringify(v)}`);
  else if (type === 'string' && typeof v !== 'string') problems.push(`${where}: text`);
  else if (type === 'boolean' && typeof v !== 'boolean') problems.push(`${where}: true or false`);
  else if (type === 'tone' && !TONES.includes(v)) problems.push(`${where}: one of ${TONES.join(', ')}`);
  else if (type === 'enum' && !def.values.includes(v)) problems.push(`${where}: one of ${def.values.join(', ')}`);
  else if (type === 'word') {
    if (typeof v !== 'string' || !cueExists(v, words)) problems.push(`${where}: "${v}" is not spoken in this scene. Its words: ${words.join(' ')}`);
  } else if (type === 'asset') {
    if (typeof v !== 'string') problems.push(`${where}: a file name in assets/`);
    else if (!/^https?:\/\//.test(v) && !existsSync(join(reel, 'assets', v))) problems.push(`${where}: assets/${v} does not exist (fetch the real file into reels/<slug>/assets/)`);
  } else if (type === 'list') {
    if (!Array.isArray(v) || !v.length) problems.push(`${where}: a list with at least one item`);
    else v.forEach((item, i) => (typeof def.item === 'string' ? one(item, def.item, `${where}[${i}]`, words, reel, problems) : check(item, def.item, `${where}[${i}]`, words, reel, problems)));
  } else if (type === 'object') check(v, def.props, where, words, reel, problems);
}

export function catalogMarkdown() {
  const lines = ['# Biblioteca de escenas', '', CATALOG.about, ''];
  for (const [name, t] of Object.entries(CATALOG.templates)) {
    lines.push(`## ${name}`, '', t.what, '', `For: ${t.for}`, '');
    const props = (schema, indent = '') => {
      for (const [k, d] of Object.entries(schema)) {
        const def = typeof d === 'string' ? { type: d } : d;
        lines.push(`${indent}- \`${k}\` ${def.type}${def.values ? ` (${def.values.join(' | ')})` : ''}${def.required ? ', required' : ''}${def.doc ? `: ${def.doc}` : ''}`);
        if (def.type === 'list' && typeof def.item === 'object') props(def.item, indent + '  ');
        if (def.type === 'object') props(def.props, indent + '  ');
      }
    };
    props(t.props);
    lines.push('');
  }
  lines.push('Several templates in one scene: `{ "template": "Logos", "props": {...}, "layers": [{ "template": "Quote", "props": {...} }] }`.');
  return lines.join('\n');
}

function main() {
  const args = process.argv.slice(2);
  requireOn('templates');
  if (args[0] === '--catalog') return console.log(catalogMarkdown());
  const slug = args[0];
  if (!slug) { console.error('usage: scenes.mjs <slug> [--words] | --catalog'); process.exit(2); }
  if (args.includes('--words')) {
    const reel = join(ENGINE, 'reels', slug);
    const spoken = wordsByScene(parseCaption(readFileSync(join(reel, 'caption.txt'), 'utf8')));
    for (const [id, words] of Object.entries(spoken)) console.log(`${id}: ${words.join(' ')}`);
    return;
  }
  const { problems, notes } = validateScenes(slug);
  for (const n of notes) console.log(`note  ${n}`);
  for (const p of problems) console.log(`FAIL  ${p}`);
  console.log(problems.length ? `${problems.length} problem(s) in reels/${slug}/scenes.json` : `reels/${slug}/scenes.json: ok`);
  process.exit(problems.length ? 1 : 0);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (e) { console.error(e.message); process.exit(e.code === 'FEATURE_OFF' ? 3 : 1); }
}
