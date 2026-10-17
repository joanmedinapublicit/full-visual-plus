// Subtitles, mock timing, hook parsing and stats, idea parsing: the pure parts of the Plus scripts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REELS } from '../util.mjs';
import { cues, toSrt, toVtt } from '../subtitles.mjs';
import { mockWords } from '../mock-timing.mjs';
import { hooksOf, stats } from '../hooks.mjs';
import { parseIdeas } from '../ideas.mjs';
import { slugOf } from '../render-queue.mjs';

test('subtitles: one cue per caption block, in order, never overlapping, in both formats', () => {
  const d = JSON.parse(readFileSync(join(REELS, 'virus-cancer', 'words.json'), 'utf8'));
  const list = cues(d);
  assert.equal(list.length, d.blocks.length);
  for (let i = 1; i < list.length; i++) assert.ok(list[i].start >= list[i - 1].end - 1e-9, `cue ${i}`);
  assert.match(toSrt(list), /^1\n00:00:00,\d{3} --> 00:00:0\d,\d{3}\n/);
  assert.match(toVtt(list), /^WEBVTT\n\n00:00:00\.\d{3} --> /);
  assert.ok(!/\*/.test(toSrt(list)), 'no key-word marks in the text');
});

test('mock timing: words in order, every scene change inside a silence the checks accept', () => {
  const caption = readFileSync(join(REELS, 'plus-demo', 'caption.txt'), 'utf8');
  const d = mockWords(caption);
  assert.equal(d.mock, true);
  for (let i = 1; i < d.words.length; i++) assert.ok(d.words[i].t >= d.words[i - 1].e, `word ${i}`);
  for (const s of d.scenes.slice(1)) {
    const a = d.words[s.firstWord - 1].e, b = d.words[s.firstWord].t;
    const gap = Math.max(...d.silences.map(([x, y]) => Math.min(b, y) - Math.max(a, x)));
    assert.ok(gap >= 0.15, `${s.id}: ${gap}`);
  }
});

test('hooks: read from transcript.md headings, and moves ranked against the account median', () => {
  const t = '## Hook 1\nUno dos.\n\n## Hook 2\nTres.\n\n## Resto\nCuerpo.';
  assert.deepEqual(hooksOf(t), [{ n: 1, text: 'Uno dos.' }, { n: 2, text: 'Tres.' }]);
  const h = (move, views, hold3s) => ({ move, metrics: { views, hold3s } });
  const s = stats({ hooks: [h('paradoja', 1000, 60), h('paradoja', 3000, 70), h('mito', 500, 40), h('historia', 2000, 65), { move: 'otro', metrics: {} }] });
  assert.equal(s.posted, 4);
  assert.equal(s.total, 5);
  assert.equal(s.moves[0].id, 'paradoja');
  assert.equal(s.moves.at(-1).id, 'mito');
});

test('ideas: each "###" block with its lane, story, picture and sources', () => {
  const ideas = parseIdeas('# x\n\n### A 5 € idea\nCarril: mitos · Cobertura: algo\nLa historia.\nQué se dibuja: un ticket\nFuentes: https://a.example/x https://b.example\n\n### B\nCarril: papers\nOtra.');
  assert.equal(ideas.length, 2);
  assert.deepEqual(ideas[0], { title: 'A 5 € idea', lane: 'mitos', story: 'La historia.', draw: 'un ticket', sources: ['https://a.example/x', 'https://b.example'] });
});

test('a project folder name gives its reel slug', () => {
  assert.equal(slugOf('2026-10-16-full-visual-gravedad-edad'), 'gravedad-edad');
});
