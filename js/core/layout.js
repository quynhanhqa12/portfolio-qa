// Project page layout (no DOM). A project file (projects/<id>.json) lists the blocks of its
// Figma page in design pixels (1920-wide frame): pictures, coloured boxes and texts.
//
// The page is cut into horizontal bands: blocks that overlap vertically form one band. Inside a
// band, pictures, boxes and short centred captions ("labels") share one picture area that keeps
// its composition at any size; paragraphs are listed apart. On a computer every block sits at its
// Figma position; on phones and tablets each band shows its picture area at full width with the
// paragraphs below it (css/project.css).

/** 'img' | 'box' | 'label' (centred caption, part of the picture) | 'text' (paragraph).
 *  A centred block longer than a caption (Tendoo Tet 2026's descriptions) is a paragraph: it
 *  wraps in its Figma width, and on phones it reads at full size under the pictures (Dec 16). */
export function blockKind(block) {
  if (block.img) return 'img';
  if (block.box) return 'box';
  return block.align === 'center' && plainText(block).length <= LABEL_MAX ? 'label' : 'text';
}

const LABEL_MAX = 80; // characters: captions are short ("Special Version\nTet Holiday")
const plainText = (block) =>
  Array.isArray(block.runs) ? block.runs.map((run) => (typeof run === 'string' ? run : run.text || '')).join('') : block.text || '';

/** Group blocks into bands, top to bottom. Each band: { top, bottom, art, texts } where art is
 *  { x, y, w, h, blocks } (the bounding box of its pictures, boxes and labels, blocks in the
 *  original order so they stack as in Figma) or null when the band holds only paragraphs. */
export function groupBands(blocks) {
  const list = (Array.isArray(blocks) ? blocks : []).map((block, order) => ({ block, order }));
  list.sort((a, b) => a.block.y - b.block.y || a.order - b.order);

  const bands = [];
  let band = null;
  for (const item of list) {
    const { y, h } = item.block;
    // a caption sits just under its pictures: it belongs to their band
    const reach = blockKind(item.block) === 'label' ? LABEL_GAP : 0;
    if (band && y < band.bottom + reach) {
      band.items.push(item);
      band.bottom = Math.max(band.bottom, y + h);
    } else {
      band = { top: y, bottom: y + h, items: [item] };
      bands.push(band);
    }
  }

  return bands.map(({ top, bottom, items }) => {
    items.sort((a, b) => a.order - b.order);
    const pictures = items.filter((i) => blockKind(i.block) !== 'text').map((i) => i.block);
    const texts = items.filter((i) => blockKind(i.block) === 'text').map((i) => i.block);
    let art = null;
    if (pictures.length) {
      const x = Math.min(...pictures.map((b) => b.x));
      const y = Math.min(...pictures.map((b) => b.y));
      const right = Math.max(...pictures.map((b) => b.x + b.w));
      const end = Math.max(...pictures.map((b) => b.y + b.h));
      art = { x, y, w: round(right - x), h: round(end - y), blocks: pictures };
    }
    return { top: round(top), bottom: round(bottom), art, texts };
  });
}

const LABEL_GAP = 60; // design px between a picture and its caption
const round = (v) => Math.round(v * 10) / 10;
