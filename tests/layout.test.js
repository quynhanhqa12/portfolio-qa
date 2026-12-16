import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blockKind, groupBands } from '../js/core/layout.js';

const img = (x, y, w, h) => ({ img: 'a.webp', x, y, w, h });
const para = (x, y, w, h) => ({ text: 'Long paragraph', x, y, w, h, size: 16 });
const label = (x, y, w, h) => ({ text: 'Default Version', x, y, w, h, size: 19, align: 'center' });

test('blockKind tells images, boxes, labels and paragraphs apart', () => {
  assert.equal(blockKind(img(0, 0, 1, 1)), 'img');
  assert.equal(blockKind({ box: '#fff', x: 0, y: 0, w: 1, h: 1 }), 'box');
  assert.equal(blockKind(label(0, 0, 1, 1)), 'label');
  assert.equal(blockKind({ ...label(0, 0, 1, 1), text: 'x'.repeat(81) }), 'text'); // a centred paragraph
  assert.equal(blockKind(para(0, 0, 1, 1)), 'text');
  assert.equal(blockKind({ runs: ['a'], x: 0, y: 0, w: 1, h: 1, size: 16 }), 'text');
});

test('groupBands puts blocks that overlap vertically into one band', () => {
  const bands = groupBands([img(200, 400, 1520, 600), para(660, 1050, 608, 80), img(200, 1300, 700, 500), img(1000, 1350, 700, 400)]);
  assert.equal(bands.length, 3);
  assert.deepEqual(bands.map((b) => [b.top, b.bottom]), [[400, 1000], [1050, 1130], [1300, 1800]]);
  assert.equal(bands[1].art, null, 'a band of text only has no picture area');
  assert.deepEqual(bands[1].texts.map((t) => t.y), [1050]);
  assert.deepEqual(bands[2].art, { x: 200, y: 1300, w: 1500, h: 500, blocks: bands[2].art.blocks });
  assert.equal(bands[2].art.blocks.length, 2);
});

test('a caption just under the pictures joins their band, a far one does not', () => {
  const bands = groupBands([img(200, 2200, 400, 300), label(250, 2530, 300, 24), label(250, 2700, 300, 24)]);
  assert.deepEqual(bands.map((b) => [b.top, b.bottom]), [[2200, 2554], [2700, 2724]]);
});

test('labels stay with the pictures; paragraphs beside pictures are listed as texts', () => {
  const bands = groupBands([img(200, 2200, 400, 300), label(250, 2520, 300, 24), para(1280, 2250, 377, 200)]);
  assert.equal(bands.length, 1);
  assert.equal(bands[0].art.blocks.length, 2);
  assert.equal(bands[0].texts.length, 1);
  assert.deepEqual([bands[0].top, bands[0].bottom], [2200, 2544]);
});

test('groupBands keeps the document order inside the picture area (stacking order)', () => {
  const back = { box: '#eee', x: 200, y: 500, w: 1520, h: 700 };
  const front = img(300, 520, 600, 600);
  const bands = groupBands([back, front]);
  assert.deepEqual(bands[0].art.blocks, [back, front]);
});

test('a block starting inside a band that a later block extends still joins it', () => {
  const bands = groupBands([img(0, 0, 10, 100), img(0, 50, 10, 200), img(0, 240, 10, 20), img(0, 300, 10, 10)]);
  assert.deepEqual(bands.map((b) => [b.top, b.bottom]), [[0, 260], [300, 310]]);
});
