// The engine's clock: scenes hand over in the middle of the silence before their first word, cues are words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildTimeline, norm } from '../src/engine/timeline.ts';
import { theme } from '../src/theme.ts';

const words = JSON.parse(readFileSync(new URL('../reels/virus-cancer/words.json', import.meta.url), 'utf8'));

test('every scene after the first starts inside the silence before its first word', () => {
  const tl = buildTimeline(words, theme);
  for (const s of tl.scenes.slice(1)) {
    const before = words.words[s.firstWord - 1], first = words.words[s.firstWord];
    assert.ok(s.from >= Math.round(before.e * tl.fps) - 1 && s.from <= Math.round(first.t * tl.fps) + 1, `${s.id} hands over at ${s.from}`);
    assert.equal(tl.scenes[s.index - 1].to, s.from);
  }
});

test('a cue is the frame its word starts, found inside its own scene, and a missing word throws', () => {
  const tl = buildTimeline(words, theme);
  const hook = tl.scenes[0];
  const f = tl.cue('viróloga', 1, hook.index);
  assert.equal(typeof f, 'number');
  assert.ok(f >= 0 && f < hook.to);
  assert.throws(() => tl.cue('palabra-que-no-existe', 1, hook.index), /not spoken/);
});

test('words are folded the same way in every language', () => {
  assert.equal(norm('Canción,'), 'cancion');
  assert.equal(norm('1.500'), '1500');
  assert.equal(norm('$5,000.'), '$5000');
});

test('caption blocks never hold past the next one', () => {
  const tl = buildTimeline(words, theme);
  for (let i = 1; i < tl.blocks.length; i++) assert.ok(tl.blocks[i - 1].to <= tl.blocks[i].from + 6, `block ${i - 1}`);
});
