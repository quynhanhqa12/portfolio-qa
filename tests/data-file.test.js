import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { validateData } from '../js/core/model.js';
import { projectFromFile } from '../js/core/projects.js';
import { scanProjects, indexContent } from '../scripts/build-project-index.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const exists = (path) => existsSync(new URL(path, root));

// what the site builds at runtime: data.json + every file listed in projects/index.json
function siteData() {
  const data = JSON.parse(read('data.json'));
  const ids = JSON.parse(read('projects/index.json')).projects;
  data.projects = ids.map((id) => projectFromFile(id, JSON.parse(read(`projects/${id}.json`))));
  return data;
}

test('projects/index.json lists exactly the project files, in order (npm run index)', () => {
  assert.equal(read('projects/index.json'), indexContent(scanProjects()));
});

test('data.json and every project file validate with no warnings', () => {
  const { data, warnings } = validateData(siteData());
  assert.deepEqual(warnings, []);
  assert.ok(data.projects.length > 0);
  const ids = new Set(data.categories.map((c) => c.id));
  for (const p of data.projects) assert.ok(ids.has(p.category), p.id);
});

test('every project has its cover and every picture its page uses', () => {
  const { data } = validateData(siteData());
  for (const p of data.projects) {
    assert.ok(exists(p.cover), `${p.id}: cover ${p.cover}`);
    const blocks = Array.isArray(p.blocks) ? p.blocks : [];
    const content = Array.isArray(p.content) ? p.content : [];
    assert.ok(blocks.length || content.length, `${p.id}: no "blocks" or "content"`);
    for (const b of blocks) {
      if (b.img) assert.ok(exists(b.img), `${p.id}: ${b.img}`);
      for (const k of ['x', 'y', 'w', 'h']) assert.equal(typeof b[k], 'number', `${p.id}: block ${k}`);
    }
    for (const item of content) {
      for (const src of [item.image, ...(Array.isArray(item.images) ? item.images : [])].filter(Boolean)) {
        assert.ok(exists(src), `${p.id}: ${src}`);
      }
    }
  }
});

test('the project template (_template.json) is valid JSON with the documented keys', () => {
  const t = JSON.parse(read('projects/_template.json'));
  for (const k of ['name', 'categories', 'cover', 'content']) assert.ok(k in t, k);
});
