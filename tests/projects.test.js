import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sortProjectIds, projectFromFile, loadProjects, projectsAfter } from '../js/core/projects.js';

test('sortProjectIds: by "order" first, then by file name; files without order go last', () => {
  const ids = sortProjectIds([
    { id: 'zeta' },
    { id: 'beta', order: 2 },
    { id: 'alpha' },
    { id: 'gamma', order: 1 },
    { id: 'delta', order: '3' }, // not a number: treated as no order
  ]);
  assert.deepEqual(ids, ['gamma', 'beta', 'alpha', 'delta', 'zeta']);
});

test('projectFromFile takes the id from the file name and the card name from "name"', () => {
  const p = projectFromFile('tendoo-ai', { name: 'Tendoo AI', title: 'TENDOO AI', categories: ['a'] });
  assert.equal(p.id, 'tendoo-ai');
  assert.equal(p.project, 'Tendoo AI');
  assert.equal(p.title, 'TENDOO AI');
  assert.equal(projectFromFile('x', { title: 'Only title' }).project, 'Only title');
  assert.equal(projectFromFile('x', {}).project, 'x');
  assert.equal(projectFromFile('x', { id: 'other' }).id, 'x', 'the file name wins');
});

const fakeFetch = (files) => async (url) => {
  if (!(url in files)) return { ok: false, status: 404, text: async () => '' };
  return { ok: true, status: 200, text: async () => files[url] };
};

test('loadProjects reads the list, then every project file in list order', async () => {
  const fetchFn = fakeFetch({
    'projects/index.json': JSON.stringify({ projects: ['b', 'a'] }),
    'projects/a.json': JSON.stringify({ name: 'A', categories: ['c1'] }),
    'projects/b.json': JSON.stringify({ name: 'B', categories: ['c2'] }),
  });
  const { projects, warnings } = await loadProjects(fetchFn);
  assert.deepEqual(projects.map((p) => [p.id, p.project]), [['b', 'B'], ['a', 'A']]);
  assert.deepEqual(warnings, []);
});

test('loadProjects skips a missing or broken file with a warning, keeps the others', async () => {
  const fetchFn = fakeFetch({
    'projects/index.json': JSON.stringify({ projects: ['ok', 'gone', 'broken'] }),
    'projects/ok.json': JSON.stringify({ name: 'Ok' }),
    'projects/broken.json': '{ "name": "Broken", }',
  });
  const { projects, warnings } = await loadProjects(fetchFn);
  assert.deepEqual(projects.map((p) => p.id), ['ok']);
  assert.equal(warnings.length, 2);
  assert.ok(warnings[0].includes('projects/gone.json'));
  assert.ok(warnings[1].includes('projects/broken.json'));
});

test('loadProjects without a list gives no projects and a warning', async () => {
  const { projects, warnings } = await loadProjects(fakeFetch({}));
  assert.deepEqual(projects, []);
  assert.equal(warnings.length, 1);
});

test('projectsAfter lists the other projects from the next one on, wrapping to the start', () => {
  const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  assert.deepEqual(projectsAfter(list, 'b').map((p) => p.id), ['c', 'd', 'a']);
  assert.deepEqual(projectsAfter(list, 'd').map((p) => p.id), ['a', 'b', 'c']);
  assert.deepEqual(projectsAfter(list, 'a').map((p) => p.id), ['b', 'c', 'd']);
  assert.deepEqual(projectsAfter([{ id: 'a' }], 'a'), [], 'no other project');
  assert.deepEqual(projectsAfter(list, 'zzz'), []);
});
