import { bootPage, el, swapText } from '../ui/shell.js?v=20261228b';
import { renderCard, renderArrows } from '../ui/cards.js?v=20261228b';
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
    // pictures with captions: on tablets they keep a readable size and scroll sideways (project.css)
    const captioned = art.blocks.some((block) => blockKind(block) === 'label');
    children.push(captioned ? el('div', { className: 'pband__scroll' }, area) : area);
  }
  // body paragraphs take the one body size of the site (css/project.css .pband__text--para, Dec 18)
  band.texts.forEach((block) => children.push(renderText(block, `${vars({ x: block.x, y: block.y - band.top, w: block.w })};${textStyle(block)}`, isBandPara(block, band) ? ' pband__text--para' : '')));
  children.push(renderPhone(band, title));
  return el('section', { className: 'pband', style: vars({ top: band.top - HEADER_H, h: band.bottom - band.top }) }, children);
}

/** Keeps the last three words of a paragraph together (non-breaking spaces), so a line never
 *  ends with one or two words alone under it (Quỳnh Anh, Dec 16: Vietnamese texts on phones). */
function glueTail(node, words = 3) {
  const texts = [];
  const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) texts.push(walk.currentNode);
  let left = words - 1;
  let word = false; // a word seen since the last space
  for (let i = texts.length - 1; i >= 0 && left > 0; i--) {
    const chars = [...texts[i].data];
    for (let j = chars.length - 1; j >= 0 && left > 0; j--) {
      if ((chars[j] === ' ' || chars[j] === '\n') && word) {
        // (a line break is only a space on phones)
        chars[j] = '\u00a0';
        left--;
        word = false;
      } else if (chars[j].trim()) word = true;
    }
    texts[i].data = chars.join('');
  }
  return node;
}

function renderText(block, style, extraClass = '') {
  const align = ['left', 'right', 'center'].includes(block.align) ? block.align : 'justify';
  // "link": a line that opens a page (Figma "Full Project here", Behance), bold and orange on hover
  const body = block.link
    ? el('a', { className: 'pband__link swap-host', href: block.link, target: '_blank', rel: 'noopener' }, swapText(block.text || '', 'bold'), el('span', { className: 'pband__arrow', 'aria-hidden': 'true', html: LINK_ARROW }))
    : textContent(block);
  return el('p', { className: `pband__text pband__text--${align}${extraClass}`, style }, body);
}

/* ---------- phones: the same band, one column (Quỳnh Anh, Dec 16) ----------
   No sideways scrolling: a wide picture takes a row of its own, square and tall pictures go two
   side by side; texts are centred. A picture or box with things drawn on it stays one picture
   ("composite"), unless it carries paragraphs: then the paragraphs come under it (in the box's
   colours for a box), so no white text ends up on the page background. */
const SHORT = 40; // characters: FRONT / SIDE / BACK stay on their picture, paragraphs do not
const blockText = (b) => (Array.isArray(b.runs) ? b.runs.map((r) => (typeof r === 'string' ? r : r.text || '')).join('') : b.text || '');
const isFrame = (b) => Boolean(b.img || b.box);
const isPara = (b) => !isFrame(b) && blockKind(b) === 'text' && blockText(b).trim().length > SHORT;
const isBody = (b) => blockKind(b) === 'text' && !b.link; // body text, whatever its length (not headings, not "Full Project here")
// a paragraph on the computer layout: not a short label (FRONT), not a link, and not text placed on
// a picture or a coloured box (Quỳnh Anh, Dec 18: text on pictures keeps its Figma size)
const isBandPara = (b, band) =>
  isPara(b) && !b.link && !(band.art ? band.art.blocks : []).some((c) => isFrame(c) && within(b, c));
const area = (b) => b.w * b.h;
const within = (a, b, tol = 4) =>
  a.x >= b.x - tol && a.y >= b.y - tol && a.x + a.w <= b.x + b.w + tol && a.y + a.h <= b.y + b.h + tol;

function renderPhone(band, title) {
  // "phone": false hides a block on phones (Vinpearl's callout lines, empty without their notes)
  const blocks = [...(band.art ? band.art.blocks : []), ...band.texts].filter((b) => b.phone !== false);
  const parent = new Map();
  for (const b of blocks) {
    let best = null;
    for (const c of blocks) {
      if (c !== b && isFrame(c) && area(c) > area(b) && within(b, c) && (!best || area(c) < area(best))) best = c;
    }
    parent.set(b, best);
  }
  const under = (c) =>
    blocks.filter((b) => {
      for (let p = parent.get(b); p; p = parent.get(p)) if (p === c) return true;
      return false;
    });
  // "py": where a block comes in the phone column, when its Figma y would misplace it (a caption
  // written beside the picture it belongs to)
  const at = (b) => (typeof b.py === 'number' ? b.py : b.y);
  const top = blocks.filter((b) => !parent.get(b)).sort((a, b) => at(a) - at(b) || a.x - b.x);

  // captions ("Default Version") go under the picture right above them
  const captions = new Map();
  const used = new Set();
  for (const label of top) {
    // ("phoneCaption": a longer text that is the caption of the picture above it on phones)
    if (isFrame(label) || (isPara(label) && !label.phoneCaption)) continue;
    const mid = label.x + label.w / 2;
    const above = top
      .filter((p) => p.img && p.y + p.h <= at(label) + 12 && p.x - 20 <= mid && mid <= p.x + p.w + 20)
      .sort((a, b) => b.y + b.h - (a.y + a.h))[0];
    if (above) {
      captions.set(above, [...(captions.get(above) || []), label]);
      used.add(label);
    }
  }

  const alt = () => `${title} — ${++renderPhone.n}`;
  const units = [];
  for (const b of top) {
    if (used.has(b)) continue;
    if (!isFrame(b)) {
      units.push({ text: b });
      continue;
    }
    const inner = under(b);
    if (b.box && !inner.length) continue; // a plain colour panel: nothing to show on its own
    if (b.img && !inner.length && Array.isArray(b.stack) && b.stack.length) {
      // "stack": pictures shown side by side in one image, one per row on phones (Mid-Autumn, Dec 16)
      b.stack.forEach((src, i) => units.push({ node: picture(src, i ? '' : alt(), 'pm__img'), full: true }));
      continue;
    }
    if (b.img && !inner.length && Array.isArray(b.split) && b.split.length === 3) {
      // the row of three cut apart: the big one first, the two squares side by side
      units.push({ node: picture(b.split[0], alt(), 'pm__img'), full: true });
      b.split.slice(1).forEach((src) => units.push({ node: picture(src, '', 'pm__img'), ratio: 1 }));
      continue;
    }
    const paras = inner.filter(isPara);
    let node;
    if (!inner.length) node = picture(b.img, alt(), 'pm__img');
    else if (!paras.length) node = composite(b, inner, alt);
    else if (b.img) {
      // a picture with notes on it: the picture alone, the notes under it in the page colours
      node = composite(b, inner.filter((x) => x.img), alt);
      units.push({ node, ratio: b.w / b.h }, ...paras.sort((x, y) => x.y - y.y || x.x - y.x).map((p) => ({ text: p, plain: true })));
      continue;
    } else node = panel(b, inner, alt);
    const caps = captions.get(b);
    if (caps) {
      node = el('figure', { className: 'pm__fig' }, node, caps.map((c) => el('figcaption', { className: 'pm__cap' }, textContent(c))));
    }
    units.push({ node, ratio: b.w / b.h, full: Boolean(b.box) });
  }

  // two square or tall pictures in a row; wide ones (and a picture left alone) on their own
  const out = [];
  let waiting = null;
  const flush = () => {
    if (waiting) out.push(el('div', { className: `pm__solo${waiting.ratio < 0.9 ? ' pm__solo--tall' : ''}` }, waiting.node));
    waiting = null;
  };
  for (const u of units) {
    if (u.text) {
      flush();
      const node = renderText(u.text, u.plain ? textStyle({ ...u.text, color: null }) : textStyle(u.text), isBody(u.text) ? ' pm__text pm__text--para' : ' pm__text');
      out.push(isBody(u.text) ? glueTail(node) : node);
    } else if (!u.full && u.ratio <= 1.34) {
      if (waiting) {
        out.push(el('div', { className: 'pm__pair' }, waiting.node, u.node));
        waiting = null;
      } else waiting = u;
    } else {
      flush();
      out.push(u.node);
    }
  }
  flush();
  return el('div', { className: 'pm' }, out);
}
renderPhone.n = 0;

/** A picture or box with what is drawn on it, kept together and scaled to the column. */
function composite(frame, inner, alt) {
  let rect = { x: frame.x, y: frame.y, w: frame.w, h: frame.h };
  if (frame.box && inner.length) {
    // a colour panel: only the part with something on it (the turnaround figures get bigger)
    const pad = 48;
    const x = Math.max(frame.x, Math.min(...inner.map((b) => b.x)) - pad);
    const y = Math.max(frame.y, Math.min(...inner.map((b) => b.y)) - pad);
    const r = Math.min(frame.x + frame.w, Math.max(...inner.map((b) => b.x + b.w)) + pad);
    const btm = Math.min(frame.y + frame.h, Math.max(...inner.map((b) => b.y + b.h)) + pad);
    rect = { x, y, w: r - x, h: btm - y };
  }
  return el(
    'div',
    { className: 'pm__comp', style: vars({ aw: rect.w, ah: rect.h }) },
    [frame, ...inner].map((b) => renderArtBlock(b, rect, b.img ? alt() : ''))
  );
}

/** A coloured box with paragraphs: its pictures side by side, then its texts, on its colour. */
function panel(box, inner, alt) {
  const pics = inner.filter((b) => b.img && !inner.some((c) => c !== b && c.img && parent2(b, c)));
  const texts = inner.filter((b) => !isFrame(b)).sort((a, b) => a.y - b.y || a.x - b.x);
  return el(
    'div',
    { className: 'pm__panel', style: `background:${box.box}` },
    pics.length
      ? el(
          'div',
          { className: 'pm__row' },
          pics.sort((a, b) => a.x - b.x).map((p) => picture(p.img, alt(), 'pm__img', { style: `flex:${p.w} 1 0;max-width:${Math.round(p.w)}px` }))
        )
      : null,
    texts.map((t) => (isBody(t) ? glueTail(renderText(t, textStyle(t), ' pm__text pm__text--para')) : renderText(t, textStyle(t), ' pm__text')))
  );
}
const parent2 = (a, b) => area(b) > area(a) && within(a, b);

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

/** "credits": the lines at the very end of a project, after its last picture ("Client: Viettel"...;
 *  Quỳnh Anh, Dec 28: every Viettel project), under the left edge of that picture. The part before the colon is regular,
 *  the name bold. */
function renderCredits({ credits, credits_phone: short, blocks }) {
  const lines = (list) =>
    (Array.isArray(list) ? list : [])
      .filter((line) => typeof line === 'string' && line.trim())
      .map((line) => {
        const cut = line.indexOf(':') + 1;
        return el('p', null, line.slice(0, cut), el('strong', null, line.slice(cut)));
      });
  const full = lines(credits);
  if (!full.length) return null;
  const phone = lines(short); // "credits_phone": a shorter version for phones
  const pictures = (Array.isArray(blocks) ? blocks : []).filter((b) => b.img);
  const last = pictures.sort((a, b) => b.y + b.h - (a.y + a.h) || a.x - b.x)[0];
  return el(
    'div',
    { className: `project__credits${phone.length ? ' project__credits--short' : ''}`, style: vars({ x: last ? last.x : 200 }) },
    el('div', { className: 'project__credits-full' }, full),
    phone.length ? el('div', { className: 'project__credits-phone' }, phone) : null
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
  const credits = renderCredits(project);
  const exact = Array.isArray(project.blocks) && project.blocks.length > 0;
  const article = exact
    ? el(
        'article',
        {
          className: `project${project.phoneJustify ? ' project--justify' : ''}`,
          // with credits the page ends right at its last picture: the credits bring their own space
          style: vars({ ph: (credits ? Math.max(...project.blocks.map((b) => b.y + b.h)) : project.height || 0) - HEADER_H }),
        },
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
  root.replaceChildren(article, credits || '', renderMoreWork(projectsAfter(projects, project.id)) || '');
}

bootPage('project', render, { projects: true });
