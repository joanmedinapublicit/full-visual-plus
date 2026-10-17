// caption.mjs reads caption.txt exactly as align.py does: compared with every words.json align.py wrote.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { REELS } from '../util.mjs';
import { cueExists, parseCaption, wordsByScene } from '../caption.mjs';

const aligned = readdirSync(REELS).filter((s) => existsSync(join(REELS, s, 'caption.txt')) && existsSync(join(REELS, s, 'words.json')) && !JSON.parse(readFileSync(join(REELS, s, 'words.json'), 'utf8')).mock);

test('there are aligned reels to compare with', () => assert.ok(aligned.length >= 5));

for (const slug of aligned) {
  test(`${slug}: same scenes, blocks and words as align.py`, () => {
    const mine = parseCaption(readFileSync(join(REELS, slug, 'caption.txt'), 'utf8'));
    const theirs = JSON.parse(readFileSync(join(REELS, slug, 'words.json'), 'utf8'));
    assert.deepEqual(mine.scenes, theirs.scenes);
    assert.deepEqual(mine.blocks, theirs.blocks);
    assert.deepEqual(mine.words.map(({ w, key, emoji }) => ({ w, key, emoji: emoji ?? null })), theirs.words.map(({ w, key, emoji }) => ({ w, key, emoji: emoji ?? null })));
  });
}

test('cues are found the way cue() finds them', () => {
  const words = wordsByScene(parseCaption('== a | ground: dark\nIt is *it,* and / it again.\n'));
  assert.ok(cueExists('it', words.a));
  assert.ok(cueExists('it#3', words.a));
  assert.ok(!cueExists('it#4', words.a));
  assert.ok(cueExists('again', words.a));
  assert.ok(!cueExists('never', words.a));
});
