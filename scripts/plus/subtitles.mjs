#!/usr/bin/env node
// subtitles.mjs: Plus, Subtítulos .srt y .vtt. One cue per caption block, timed by the same words.json the picture uses.
//   node scripts/plus/subtitles.mjs <slug> [--out <dir>] [--name <base>]
// Writes <base>.srt and <base>.vtt (base defaults to the slug) into --out, or into the reel's folder.
// The burned-in word-by-word caption stays the reel's caption; these files are for platforms and accessibility.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { requireOn } from './features.mjs';
import { REELS, isMain } from './util.mjs';

const stamp = (s, sep) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), sec = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}${sep}${String(ms % 1000).padStart(3, '0')}`;
};

/** cues from a words.json: [{ start, end, text }] */
export function cues(d) {
  return d.blocks.map((b, i) => {
    const first = d.words[b.words[0]], last = d.words[b.words.at(-1)];
    const next = d.blocks[i + 1] ? d.words[d.blocks[i + 1].words[0]] : null;
    const end = next ? Math.min(next.t - 0.02, last.e + 0.6) : last.e + 0.6;
    const lines = b.br !== undefined
      ? [b.words.filter((w) => w < b.br), b.words.filter((w) => w >= b.br)]
      : [b.words];
    const text = lines.map((ws) => ws.map((w) => d.words[w].w).join(' ')).filter(Boolean).join('\n');
    return { start: first.t, end: Math.max(end, first.t + 0.3), text };
  });
}

export const toSrt = (list) => list.map((c, i) => `${i + 1}\n${stamp(c.start, ',')} --> ${stamp(c.end, ',')}\n${c.text}\n`).join('\n');
export const toVtt = (list) => `WEBVTT\n\n${list.map((c) => `${stamp(c.start, '.')} --> ${stamp(c.end, '.')}\n${c.text}\n`).join('\n')}`;

export function writeSubtitles(slug, out = join(REELS, slug), base = slug) {
  requireOn('subtitles');
  const d = JSON.parse(readFileSync(join(REELS, slug, 'words.json'), 'utf8'));
  if (d.mock) throw Error(`reels/${slug} is on mock times: subtitles are made from the real voice`);
  const list = cues(d);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, `${base}.srt`), toSrt(list));
  writeFileSync(join(out, `${base}.vtt`), toVtt(list));
  return [join(out, `${base}.srt`), join(out, `${base}.vtt`)];
}

if (isMain(import.meta.url)) {
  const a = process.argv.slice(2);
  const opt = (n) => (a.includes(n) ? a[a.indexOf(n) + 1] : undefined);
  if (!a[0]) { console.error('usage: subtitles.mjs <slug> [--out dir] [--name base]'); process.exit(2); }
  try { writeSubtitles(a[0], opt('--out'), opt('--name') ?? a[0]).forEach((f) => console.log(f)); }
  catch (e) { console.error(e.message); process.exit(1); }
}
