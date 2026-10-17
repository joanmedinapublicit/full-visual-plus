// The template library and its catalogue agree: every template registered is described, every description is a template.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const src = new URL('../src/templates/', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL('catalog.json', src), 'utf8'));
const index = readFileSync(new URL('index.tsx', src), 'utf8');
const registry = index.match(/export const templates[^{]*{([^}]*)}/)[1].split(',').map((x) => x.trim().split(':')[0].trim()).filter(Boolean);

test('catalogue and registry name the same templates', () => {
  assert.deepEqual([...registry].sort(), Object.keys(catalog.templates).sort());
});

test('every required prop of the catalogue is read by its template', () => {
  const file = { Document: 'Document' };
  for (const [name, t] of Object.entries(catalog.templates)) {
    const path = new URL(`${file[name] ?? name}.tsx`, src);
    assert.ok(existsSync(path), `${name}.tsx exists`);
    const code = readFileSync(path, 'utf8');
    for (const [prop, def] of Object.entries(t.props)) if (def.required) assert.match(code, new RegExp(`p\\.${prop}\\b`), `${name} reads p.${prop}`);
  }
});

test('no template sets type under the 32 px floor', () => {
  for (const name of registry) {
    const code = readFileSync(new URL(`${name === 'Document' ? 'Document' : name}.tsx`, src), 'utf8');
    for (const m of code.matchAll(/fontSize:\s*(\d+)/g)) assert.ok(Number(m[1]) >= 32, `${name}: fontSize ${m[1]}`);
  }
});
