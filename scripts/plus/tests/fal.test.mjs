// fal.ai voices: priced from the fal skill's own list, and never spent without --yes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { falAvailable, falCost, falPrice } from '../fal-voice.mjs';
import { audition, take } from '../voices.mjs';

const LEDGER = join(homedir(), 'fal', 'gastos.csv');
const lines = () => (existsSync(LEDGER) ? readFileSync(LEDGER, 'utf8').split('\n').length : 0);

test('the cost is characters times the fal price per 1,000', () => {
  assert.ok(falPrice() > 0);
  assert.equal(falCost(['a'.repeat(1000)]), falPrice());
  assert.equal(falCost(['ñá', 'xyz']), (falPrice() * 5) / 1000);
});

test('a fal audition or take without --yes prices it, spends nothing and writes no ledger line', { skip: !falAvailable() && 'the fal skill is not on this Mac' }, () => {
  const before = lines();
  assert.throws(() => audition('virus-cancer', ['--providers', 'fal']), (e) => e.code === 'NEEDS_APPROVAL' && e.estimate > 0 && /Nada gastado/.test(e.message));
  assert.throws(() => take('virus-cancer', ['--provider', 'fal']), (e) => e.code === 'NEEDS_APPROVAL' && /toma completa/.test(e.message));
  assert.equal(lines(), before);
});
