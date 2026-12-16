import { bootPage, el, swapText } from '../ui/shell.js?v=20261215m';
import { renderCard, renderArrows } from '../ui/cards.js?v=20261215m';
import { findProject, getCategory, formatMeta, resolveImage, parseEmphasis } from '../core/model.js';
import { blockKind, groupBands } from '../core/layout.js?v=20261216a';
import { projectsAfter } from '../core/projects.js?v=20261215m';
import { getParam } from '../core/url.js';

const NOT_FOUND_TEXT = 'Không tìm thấy dự án.';
const BACK_TEXT = '← Quay lại Works';

// the diagonal arrow of the social links (shell.js, Contact header), after "Full Project here" (Quỳnh Anh, Dec 16)
const LINK_ARROW =
  '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" focusable="false">' +
  '<path d="M0.146447 9.14645C-0.0488155 9.34171 -0.0488155 9.65829 0.146447 9.85355C0.341709 10.0488 0.658291 10.0488 0.853553 9.85355L0.5 9.5L0.146447 9.14645ZM0.5 9.5L0.853553 9.85355L9.85355 0.853554L9.5 0.5L9.14645 0.146447L0.146447 9.14645L0.5 9.5ZM10 0.5C10 0.223858 9.77614 1.13817e-07 9.5 -1.2624e-08L5 3.87771e-07C4.72386 2.19184e-07 4.5 0.223858 4.5 0.5C4.5 0.776143 4.72386 1 5 1L9 1L9 5C9 5.27614 9.22386 5.5 9.5 5.5C9.77614 5.5 10 5.27614 10 5L10 0.5Z" fill="currentColor"/>' +
  '</svg>';

// A project file (projects/<id>.json) describes its page in one of two ways:
//  - "blocks": the page exactly as designed in Figma (every picture and text at its Figma
//    position, 1920-wide frame; the header takes the top 139px);
//  - "content": a simple list read top to bottom ({ "text" }, { "image" }, { "images": [...] }),
//    laid out with the same template. This is the easy way to add a project by hand.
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
    .filter(([, value]) => typeof value === 'number' && Number.isFinite(value))
    .map(([key, value]) => `--${key}:${Math.round(value * 10) / 10}`)
    .join(';');
}

/** Plain text with **bold** (as in about.bio), or the "runs" list of the Figma pages. */
function textContent(block) {
  if (Array.isArray(block.runs)) {
    return block.runs.map((run) => {
      if (typeof run === 'string') return run;
      if (run.mono) return el('code', { className: 'pblock__mono' }, run.text);
      if (run.bold) return el('strong', null, run.text);
      return run.text || '';
    });
  }
  return parseEmphasis(block.text || '').map((run) => (run.bold ? el('strong', null, run.text) : run.text));
}

function textStyle(block) {
  const style = [`font-size:${block.size || 17}px`];
  if (block.font) style.push(`font-family:"${block.font}", var(--font-body)`); // e.g. "Inter" (Figma Tendoo Mascot key details)
  if (block.color) style.push(`color:${block.color}`);
  if (block.weight) style.push(`font-weight:${block.weight}`);
  return style.join(';');
}

function picture(src, alt, className, extra = {}) {
  const img = el('img', { className, src: resolveImage(src), alt, loading: 'lazy', decoding: 'async', ...extra });
  img.addEventListener('error', () => img.classList.add('is-missing'));
  return img;
}

/* ---------- "blocks": the Figma page, block for block ---------- */

/** One picture, box or caption inside a band's picture area, placed relative to that area. */
function renderArtBlock(block, art, alt) {
  const at = vars({ l: block.x - art.x, t: block.y - art.y, w: block.w, h: block.h });
  const kind = blockKind(block);
  if (kind === 'img') return picture(block.img, alt, 'pblock pblock--img', { style: at });
  if (kind === 'box') {
    // "box": a colour or CSS gradient; optional "radius" (design px) and "blur" (frosted glass, px)
    const extra = [`background:${block.box}`];
    if (block.radius > 0) extra.push(vars({ r: block.radius }), 'border-radius:calc(var(--r) / var(--w) * 100%) / calc(var(--r) / var(--h) * 100%)');
    if (block.blur > 0) extra.push(`backdrop-filter:blur(${block.blur}px)`, `-webkit-backdrop-filter:blur(${block.blur}px)`);
    return el('div', { className: 'pblock pblock--box', 'aria-hidden': 'true', style: `${at};${extra.join(';')}` });
  }
  return el(
    'p',
    { className: 'pblock pblock--label', style: `${at};--fs:${block.size || 16};${textStyle(block)}` },
    el('span', null, textContent(block))
  );
}

function renderBand(band, title, counter) {
  const children = [];
  if (band.art) {
    const { art } = band;
    const area = el(
      'div',
      { className: 'pband__art', style: vars({ x: art.x, y: art.y - band.top, aw: art.w, ah: art.h }) },
      art.blocks.map((block) => renderArtBlock(block, art, block.img ? `${title} — ${++counter.n}` : ''))
    );
    // pictures with captions: on phones they keep a readable size and scroll sideways (project.css)
    const captioned = art.blocks.some((block) => blockKind(block) === 'label');
    children.push(captioned ? el('div', { className: 'pband__scroll' }, area) : area);
    // "split": the three pictures of a one-image row (small, big, small), cut apart. Phones show
    // the big one first at full width, the two squares side by side under it (Quỳnh Anh, Dec 16);
    // computers keep the row as one image
    const lone = art.blocks.length === 1 ? art.blocks[0] : null;
    if (lone && Array.isArray(lone.split) && lone.split.length === 3) {
      area.classList.add('pband__art--has-split');
      const alt = `${title} — ${counter.n}`;
      children.push(
        el('div', { className: 'pband__split' }, lone.split.map((src, i) => picture(src, i ? '' : alt, `pband__split-img pband__split-img--${i ? 'side' : 'lead'}`)))
      );
    }
  }
  band.texts.forEach((block) => {
    const at = vars({ x: block.x, y: block.y - band.top, w: block.w });
    const align = ['left', 'right', 'center'].includes(block.align) ? block.align : 'justify';
    // "link": a line that opens a page (Figma "Full Project here", Behance), bold and orange on hover
    const body = block.link
      ? el('a', { className: 'pband__link swap-host', href: block.link, target: '_blank', rel: 'noopener' }, swapText(block.text || '', 'bold'), el('span', { className: 'pband__arrow', 'aria-hidden': 'true', html: LINK_ARROW }))
      : textContent(block);
    children.push(el('p', { className: `pband__text pband__text--${align}`, style: `${at};${textStyle(block)}` }, body));
  });
  return el('section', { className: 'pband', style: vars({ top: band.top - HEADER_H, h: band.bottom - band.top }) }, children);
}

/* ---------- "content": a simple list, top to bottom ---------- */

function renderContentItem(item, title, counter) {
  if (!item || typeof item !== 'object') return null;
  if (typeof item.text === 'string' && item.text.trim()) {
    return el('p', { className: 'pflow__text' }, textContent({ text: item.text.trim() }));
  }
  const images = (typeof item.image === 'string' ? [item.image] : Array.isArray(item.images) ? item.images : []).filter(
    (src) => typeof src === 'string' && src.trim()
  );
  if (!images.length) return null;
  return el(
    'div',
    { className: `pflow__images${images.length > 1 ? ' pflow__images--row' : ''}` },
    images.map((src) => picture(src, `${title} — ${++counter.n}`, 'pflow__img'))
  );
}

/* ---------- shared: heading, next project ---------- */

function renderHead(project, categories) {
  // the small tags in the page language (Quỳnh Anh, Dec 16; English on both sites since Dec 15 before);
  // a "\n" in a Vietnamese name breaks the tag over two lines on wide screens
  const names = (project.categories || [])
    .map((id) => {
      const cat = getCategory({ categories }, id);
      return cat ? cat.name : null;
    })
    .filter(Boolean);
  const meta = formatMeta(project);
  return el(
    'header',
    { className: 'project__head' },
    el('h1', { className: 'project__name', style: vars({ tw: project.titleWidth }) }, project.title || project.project),
    meta ? el('p', { className: 'project__meta' }, meta) : null,
    names.length ? el('ul', { className: 'project__cats', 'aria-label': 'Mảng' }, names.map((n) => el('li', null, `. ${n}`))) : null
  );
}

/** Quỳnh Anh's request: under each project a "More work" list, the same cards as on Works, with
 *  the projects that come next (list order, wrapping round to the start). A sideways row with the
 *  Works arrows; the mouse wheel keeps scrolling the page here (it scrolls up and down). */
function renderMoreWork(others) {
  if (!others.length) return null;
  const track = el(
    'div',
    { className: 'cardrow__track more-work__row', tabindex: '0', 'aria-label': 'Các dự án khác, cuộn ngang' },
    others.map((p, i) => renderCard(p, i, 'square')) // Quỳnh Anh (Dec 2026): square frames, as on Works
  );
  const wrap = el('div', { className: 'cardrow more-work__rowwrap' }, track);
  const arrows = renderArrows(track, wrap);
  wrap.append(arrows.node);
  const section = el(
    'section',
    { className: 'more-work', 'aria-labelledby': 'more-work-title' },
    el(
      'div',
      { className: 'page' },
      el(
        'h2',
        { className: 'title-initial more-work__title', id: 'more-work-title', 'aria-label': 'More work' },
        el('span', { className: 'title-initial__cap', 'aria-hidden': 'true' }, 'M'),
        el('span', { className: 'title-initial__rest', 'aria-hidden': 'true' }, 'ore work')
      )
    ),
    wrap
  );
  requestAnimationFrame(arrows.update); // measure once it is on the page
  return section;
}

function render(data, root) {
  const site = data.site || {};
  const projects = data.projects || [];
  const project = findProject(data, getParam(location.search, 'id'));
  if (!project) {
    renderMessage(root, site, NOT_FOUND_TEXT);
    return;
  }
  document.title = `${project.project} | ${site.name || 'Portfolio'}`;

  const counter = { n: 0 };
  const exact = Array.isArray(project.blocks) && project.blocks.length > 0;
  const article = exact
    ? el(
        'article',
        { className: 'project', style: vars({ ph: (project.height || 0) - HEADER_H }) },
        renderWorksTitle(),
        renderHead(project, data.categories || []),
        groupBands(project.blocks).map((band) => renderBand(band, project.project, counter))
      )
    : el(
        'article',
        { className: 'project project--flow' },
        renderWorksTitle(),
        renderHead(project, data.categories || []),
        el(
          'div',
          { className: 'pflow' },
          (Array.isArray(project.content) ? project.content : []).map((item) => renderContentItem(item, project.project, counter))
        )
      );
  root.replaceChildren(article, renderMoreWork(projectsAfter(projects, project.id)) || '');
}

bootPage('project', render, { projects: true });
