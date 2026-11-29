import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterProjects, projectCategories, validateData } from '../js/core/model.js';

const categories = [
  { id: 'digital-illustration', name: 'Digital Illustration' },
  { id: 'visual-design', name: 'Visual Design' },
  { id: 'brand-identity', name: 'Brand Identity' },
];

test('projectCategories reads the list, or falls back to the single category', () => {
  assert.deepEqual(projectCategories({ categories: ['a', 'b'] }), ['a', 'b']);
  assert.deepEqual(projectCategories({ category: 'a' }), ['a']);
  assert.deepEqual(projectCategories({ categories: [], category: 'a' }), ['a']);
  assert.deepEqual(projectCategories({}), []);
  assert.deepEqual(projectCategories(null), []);
});

test('filterProjects finds a project under any of its categories', () => {
  const projects = [
    { id: 'p1', categories: ['digital-illustration', 'visual-design'] },
    { id: 'p2', categories: ['brand-identity'] },
    { id: 'p3', categories: ['visual-design', 'brand-identity'] },
  ];
  assert.deepEqual(filterProjects(projects, 'visual-design').map((p) => p.id), ['p1', 'p3']);
  assert.deepEqual(filterProjects(projects, 'brand-identity').map((p) => p.id), ['p2', 'p3']);
});

test('validateData keeps the known categories and sets the first one as the main category', () => {
  const input = {
    site: {},
    categories,
    projects: [
      { id: 'ok', categories: ['visual-design', 'digital-illustration'] },
      { id: 'part', categories: ['nope', 'brand-identity'] },
      { id: 'none', categories: ['nope'] },
    ],
  };
  const { data, warnings } = validateData(input);
  assert.deepEqual(
    data.projects.map((p) => [p.id, p.category, p.categories]),
    [
      ['ok', 'visual-design', ['visual-design', 'digital-illustration']],
      ['part', 'brand-identity', ['brand-identity']],
    ]
  );
  assert.equal(warnings.length, 2);
  assert.ok(warnings.some((w) => w.includes('"part"') && w.includes('"nope"')));
  assert.ok(warnings.some((w) => w.includes('"none"')));
  assert.deepEqual(input.projects[1].categories, ['nope', 'brand-identity'], 'input is not mutated');
});
