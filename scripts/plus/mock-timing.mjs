#!/usr/bin/env node
// mock-timing.mjs: Plus, Vista previa. A words.json for a reel that has no voice yet, timed at a steady spoken pace
// from its caption.txt, so its scenes can be looked at (stills, the Studio, a draft) before any voice is paid for.
//   node scripts/plus/mock-timing.mjs <slug> [--wps 3.3]
// The file says "mock": true. align.py overwrites it with the real times as soon as the voice exists, and
// render-queue.mjs refuses to deliver a reel still on mock times.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FOLDER } from './features.mjs';
import { parseCaption } from './caption.mjs';

export function mockWords(caption, wps = 3.3) {
  const { scenes, blocks, words } = parseCaption(caption);
  const step = 1 / wps;
  const sceneStart = new Set(scenes.map((s) => s.firstWord));
  const silences = [];
  let t = 0.15;
  const timed = words.map((w, i) => {
    if (i > 0 && sceneStart.has(i)) { silences.push([round(t), round(t + 0.5)]); t += 0.5; }
    const d = Math.max(0.12, Math.min(step - 0.02, step * (0.55 + w.w.length / 12)));
    const out = { ...w, t: round(t), e: round(t + d) };
    t += step;
    const end = /[.!?:]$/.test(w.w) ? 0.4 : /[,;]$/.test(w.w) ? 0.15 : 0;
    if (end && !sceneStart.has(i + 1)) { silences.push([round(out.e + 0.02), round(out.e + end)]); t += end; }
    return out;
  });
  const duration = round((timed.at(-1)?.e ?? 1) + 0.9);
  return { mock: true, duration, silences, scenes, blocks, words: timed };
}

const round = (x) => Math.round(x * 1000) / 1000;

if (process.argv[1]?.endsWith('mock-timing.mjs')) {
  const [slug] = process.argv.slice(2);
  const i = process.argv.indexOf('--wps');
  const wps = i > 0 ? Number(process.argv[i + 1]) : 3.3;
  if (!slug) { console.error('usage: mock-timing.mjs <slug> [--wps 3.3]'); process.exit(2); }
  const reel = join(FOLDER, 'engine', 'full-visual', 'reels', slug);
  if (!existsSync(join(reel, 'caption.txt'))) { console.error(`no caption.txt in ${reel}`); process.exit(1); }
  const out = mockWords(readFileSync(join(reel, 'caption.txt'), 'utf8'), wps);
  writeFileSync(join(reel, 'words.json'), JSON.stringify(out, null, 1));
  console.log(`${join(reel, 'words.json')}: ${out.words.length} words on mock times, ${out.duration} s. Replace with align.py once the voice exists.`);
}
