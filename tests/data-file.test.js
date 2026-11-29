import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { validateData } from '../js/core/model.js';

const raw = readFileSync(new URL('../data.json', import.meta.url), 'utf8');

test('data.json parses and validates with no warnings', () => {
  const parsed = JSON.parse(raw);
  const { data, warnings } = validateData(parsed);
  assert.deepEqual(warnings, []);
  assert.ok(data.projects.length > 0);
  const ids = new Set(data.categories.map((c) => c.id));
  for (const p of data.projects) assert.ok(ids.has(p.category), p.id);
});

test('every project has its cover, its layout file and every picture the layout uses', () => {
  const { data } = validateData(JSON.parse(raw));
  const root = new URL('../', import.meta.url);
  const exists = (path) => existsSync(new URL(path, root));
  for (const p of data.projects) {
    assert.ok(exists(p.cover), `${p.id}: cover ${p.cover}`);
    assert.ok(exists(p.layout), `${p.id}: layout ${p.layout}`);
    const layout = JSON.parse(readFileSync(new URL(p.layout, root), 'utf8'));
    assert.ok(layout.height > 0 && Array.isArray(layout.blocks) && layout.blocks.length, `${p.id}: layout shape`);
    for (const b of layout.blocks) {
      if (b.img) assert.ok(exists(b.img), `${p.id}: ${b.img}`);
      for (const k of ['x', 'y', 'w', 'h']) assert.equal(typeof b[k], 'number', `${p.id}: block ${k}`);
    }
  }
});
