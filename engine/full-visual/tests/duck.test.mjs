// The music bed: down while words are spoken, up in the silences, faded at both ends.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { duckCurve } from '../src/plus/duck.ts';

const words = [{ f: 60, fe: 80 }, { f: 84, fe: 100 }, { f: 300, fe: 330 }];

test('the bed ducks under speech and comes back in a long silence', () => {
  const c = duckCurve(words, 600, { volume: 0.2, duck: 0.25, fadeIn: 0, fadeOut: 0 });
  assert.ok(Math.abs(c[90] - 0.05) < 1e-6, 'ducked to volume x duck while speaking');
  assert.ok(Math.abs(c[200] - 0.2) < 1e-6, 'full in the silence');
  assert.ok(c[55] < 0.2 && c[55] > 0.05, 'easing down before the word');
});

test('a short pause between words stays ducked, and both ends fade', () => {
  const c = duckCurve(words, 600, { volume: 0.2, duck: 0.25, fadeIn: 12, fadeOut: 45 });
  assert.ok(Math.abs(c[82] - 0.05) < 1e-6, 'bridged pause');
  assert.equal(c[0], 0);
  assert.equal(c[599], 0);
});
