// The switches: defaults, saving, and a feature counted off when what it needs is off.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FEATURES, readFeatures, setFeature, isOn, requireOn } from '../features.mjs';

const fresh = () => mkdtempSync(join(tmpdir(), 'plus-features-'));

test('with nothing saved every feature has its default', () => {
  const root = fresh();
  try {
    for (const f of readFeatures(root)) assert.equal(f.on, FEATURES.find((x) => x.id === f.id).on && f.blocked.length === 0);
    assert.equal(isOn('mobileAccess', root), false);
    assert.equal(isOn('templates', root), true);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('a switch is saved, and a feature whose requirement is off is off', () => {
  const root = fresh();
  try {
    setFeature('templates', false, root);
    const ai = readFeatures(root).find((f) => f.id === 'aiScenes');
    assert.equal(ai.saved, true);
    assert.equal(ai.on, false);
    assert.deepEqual(ai.blocked, ['templates']);
    assert.throws(() => requireOn('aiScenes', root), (e) => e.code === 'FEATURE_OFF' && /necesita/.test(e.message));
    setFeature('templates', true, root);
    assert.equal(isOn('aiScenes', root), true);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('unknown features and non-boolean switches are refused', () => {
  const root = fresh();
  try {
    assert.throws(() => setFeature('nope', true, root));
    assert.throws(() => setFeature('music', 'yes', root));
  } finally { rmSync(root, { recursive: true, force: true }); }
});
