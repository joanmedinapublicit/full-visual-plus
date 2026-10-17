// scenes.json validation: the demo passes, and each kind of mistake is named.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { REELS } from '../util.mjs';
import { validateScenes, catalogMarkdown } from '../scenes.mjs';

test('the demo reel validates', () => {
  const r = validateScenes('plus-demo');
  assert.deepEqual(r.problems, []);
});

test('mistakes are named: unknown template, missing prop, a cue not spoken, a missing asset, a scene not in the caption', () => {
  const dir = mkdtempSync(join(tmpdir(), 'plus-scenes-'));
  try {
    cpSync(join(REELS, 'plus-demo'), dir, { recursive: true });
    const spec = JSON.parse(readFileSync(join(dir, 'scenes.json'), 'utf8'));
    spec.scenes.numero = { template: 'Nope', props: {} };
    delete spec.scenes.lista.props.items;
    spec.scenes.medidor.props.land = 'palabraquenoexiste';
    spec.scenes.logos.props.logos[0].src = 'no-such-logo.png';
    spec.scenes.fantasma = { template: 'Quote', props: { text: 'x' } };
    writeFileSync(join(dir, 'scenes.json'), JSON.stringify(spec));
    const { problems } = validateScenes('plus-demo', dir);
    const all = problems.join('\n');
    assert.match(all, /no template "Nope"/);
    assert.match(all, /"items" is required/);
    assert.match(all, /"palabraquenoexiste" is not spoken/);
    assert.match(all, /assets\/no-such-logo.png does not exist/);
    assert.match(all, /scene "fantasma" is not in caption.txt/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the catalogue prints every template', () => {
  const md = catalogMarkdown();
  for (const t of ['BigNumber', 'AppWindow', 'CommentCTA', 'Document']) assert.match(md, new RegExp(`## ${t}`));
});
