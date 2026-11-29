import { bootPage, el } from '../ui/shell.js';
import { findProject, getCategory, formatMeta, resolveImage } from '../core/model.js';
import { blockKind, groupBands } from '../core/layout.js';
import { getParam } from '../core/url.js';

const NOT_FOUND_TEXT = 'Không tìm thấy dự án.';
const LOAD_ERROR_TEXT = 'Không tải được nội dung dự án. Kiểm tra kết nối mạng rồi tải lại trang.';
const BACK_TEXT = '← Quay lại Works';

// Figma project pages (e.g. 4737:4099): 1920 wide; the header takes the top 139px, everything
// below is placed at its Figma position minus that.
const HEADER_H = 139;

function renderMessage(root, site, text) {
  document.title = `${text} | ${site.name || 'Portfolio'}`;
  root.replaceChildren(
    el(
      'section',
      { className: 'project-missing page', role: 'alert' },
      el('p', { className: 'project-missing__text' }, text),
      el('a', { className: 'project-missing__link', href: 'works.html' }, BACK_TEXT)
    )
  );
}

/** Same "Works" title as the Works page; it leads back to all the works. */
function renderWorksTitle() {
  return el(
    'a',
    { className: 'project__works', href: 'works.html', 'aria-label': 'Works' },
    el(
      'span',
      { className: 'title-initial', 'aria-hidden': 'true' },
      el('span', { className: 'title-initial__cap' }, 'W'),
      el('span', { className: 'title-initial__rest' }, 'orks')
    )
  );
}

/** Design-pixel numbers handed to CSS as custom properties (css/project.css does the maths). */
function vars(map) {
  return Object.entries(map)
    .map(([key, value]) => `--${key}:${Math.round(value * 10) / 10}`)
    .join(';');
}

function textContent(block) {
  if (!Array.isArray(block.runs)) return block.text || '';
  return block.runs.map((run) => {
    if (typeof run === 'string') return run;
    if (run.mono) return el('code', { className: 'pblock__mono' }, run.text);
    if (run.bold) return el('strong', null, run.text);
    return run.text || '';
  });
}

function textStyle(block) {
  const style = [`font-size:${block.size || 16}px`];
  if (block.color) style.push(`color:${block.color}`);
  if (block.weight) style.push(`font-weight:${block.weight}`);
  return style.join(';');
}

/** One picture, box or caption inside a band's picture area, placed relative to that area. */
function renderArtBlock(block, art, alt) {
  const at = vars({ l: block.x - art.x, t: block.y - art.y, w: block.w, h: block.h });
  const kind = blockKind(block);
  if (kind === 'img') {
    const src = resolveImage(block.img);
    const img = el('img', { className: 'pblock pblock--img', src, alt, loading: 'lazy', decoding: 'async', style: at });
    img.addEventListener('error', () => img.classList.add('is-missing'));
    return img;
  }
  if (kind === 'box') {
    return el('div', { className: 'pblock pblock--box', 'aria-hidden': 'true', style: `${at};background:${block.box}` });
  }
  return el(
    'p',
    { className: 'pblock pblock--label', style: `${at};--fs:${block.size || 16};${textStyle(block)}` },
    el('span', null, textContent(block))
  );
}

function renderBand(band, title, counter) {
  const bandStyle = vars({ top: band.top - HEADER_H, h: band.bottom - band.top });
  const children = [];
  if (band.art) {
    const { art } = band;
    const area = el(
      'div',
      { className: 'pband__art', style: vars({ x: art.x, y: art.y - band.top, aw: art.w, ah: art.h }) },
      art.blocks.map((block) => {
        const alt = block.img ? `${title} — ${++counter.n}` : '';
        return renderArtBlock(block, art, alt);
      })
    );
    // pictures with captions: on phones they keep a readable size and scroll sideways (project.css)
    const captioned = art.blocks.some((block) => blockKind(block) === 'label');
    children.push(captioned ? el('div', { className: 'pband__scroll' }, area) : area);
  }
  band.texts.forEach((block) => {
    const at = vars({ x: block.x, y: block.y - band.top, w: block.w });
    const align = block.align === 'left' ? 'left' : 'justify';
    children.push(el('p', { className: `pband__text pband__text--${align}`, style: `${at};${textStyle(block)}` }, textContent(block)));
  });
  return el('section', { className: 'pband', style: bandStyle }, children);
}

function renderHead(project, layout, categories) {
  const names = (project.categories || []).map((id) => getCategory({ categories }, id)?.name).filter(Boolean);
  const meta = formatMeta(project);
  return el(
    'header',
    { className: 'project__head' },
    el('h1', { className: 'project__name', style: vars({ tw: layout.titleWidth || 440.5 }) }, layout.title || project.project),
    meta ? el('p', { className: 'project__meta' }, meta) : null,
    names.length ? el('ul', { className: 'project__cats', 'aria-label': 'Mảng' }, names.map((n) => el('li', null, `. ${n}`))) : null
  );
}

async function render(data, root) {
  const site = data.site || {};
  const project = findProject(data, getParam(location.search, 'id'));
  if (!project) {
    renderMessage(root, site, NOT_FOUND_TEXT);
    return;
  }
  document.title = `${project.project} | ${site.name || 'Portfolio'}`;

  let layout;
  try {
    const response = await fetch(resolveImage(project.layout), { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    layout = await response.json();
  } catch (err) {
    console.error(err);
    renderMessage(root, site, LOAD_ERROR_TEXT);
    return;
  }

  const counter = { n: 0 };
  const bands = groupBands(layout.blocks);
  root.replaceChildren(
    el(
      'article',
      { className: 'project', style: vars({ ph: (layout.height || 0) - HEADER_H }) },
      renderWorksTitle(),
      renderHead(project, layout, data.categories || []),
      bands.map((band) => renderBand(band, project.project, counter))
    )
  );
}

bootPage('project', render);
