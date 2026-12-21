import { t, LANG } from '../core/i18n.js?v=20261218b';
import { bootPage, el } from '../ui/shell.js?v=20261218b';
import { renderCard, renderArrows, scrollSidewaysOnWheel } from '../ui/cards.js?v=20261218c';
import { filterProjects, normalizeCategory, worksOrder, projectCategories } from '../core/model.js';
import { getParam, worksUrl } from '../core/url.js';

const EMPTY_TEXT = t('emptyCategory');

// phones list the projects one under another, 3 at first; "See more" shows the rest (works.css,
// Quỳnh Anh's note, Dec 16). On a computer the button stays hidden and every card is in the row.
const MOBILE_FIRST = 3;
const SEE_MORE = LANG === 'vi' ? 'Xem thêm' : 'See more';
const PHONE_LIST = matchMedia('(max-width: 480px) and (hover: none), (max-width: 480px) and (pointer: coarse), (max-width: 480px) and (pointer: none)');

// Phrases a project name never breaks inside (phones list the names on two lines; Quỳnh Anh's
// note, Dec 16: break where the meaning breaks, no word alone on the next line). The browser
// cannot know Vietnamese compound words, so they are listed here. Longest first.
const KEEP_TOGETHER = [
  'Splash & App Icon', '& Creative Ads', '& Social Design', 'Tet Holiday 2026', 'truyền thông số', 'và quảng cáo', 'ngày Quốc khánh', 'Bộ sưu tập',
  'Mascot Design', 'Creative Ads', 'Social Design', 'National Day', 'Vinpearl Safari', 'Nami Innovation',
  'Cat Collection NFT', 'Cat Collection', 'Minh họa', 'Thiết kế', 'Linh vật', 'In ấn', 'quảng cáo', 'Trung thu', 'Tết 2026',
  'Tendoo AI', 'Tendoo Mall', 'NFT mèo',
];

/** Joins the words of each KEEP_TOGETHER phrase in `node` with non-breaking spaces. */
function keepPhrases(node) {
  const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    let text = walk.currentNode.data;
    for (const phrase of KEEP_TOGETHER) text = text.split(phrase).join(phrase.replace(/ /g, ' '));
    text = text.replace(/(\w)-(\w)/g, '$1‑$2'); // no break at a hyphen (Mid-Autumn)
    walk.currentNode.data = text;
  }
  return node;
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

function renderTitle() {
  return el(
    'h1',
    { className: 'title-initial works__title' },
    el('span', { className: 'title-initial__cap' }, 'W'),
    el('span', { className: 'title-initial__rest' }, 'orks')
  );
}

// Figma 4007:2439: three centred lines, 32 x 16 (+1px stroke overhang).
const FILTER_ICON =
  '<svg width="32" height="18" viewBox="0 0 32 18" fill="none" aria-hidden="true" focusable="false">' +
  '<path d="M1 1H31M6.33333 9H25.6667M11.6667 17H20.3333" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

/** Category filter as one dropdown button. options: [{id, name}], id null = All. */
function renderFilter(options, onSelect) {
  const label = el('span', { className: 'filter__value' });
  const button = el(
    'button',
    {
      className: 'filter__toggle',
      type: 'button',
      'aria-haspopup': 'listbox',
      'aria-expanded': 'false',
      'aria-controls': 'filter-list',
      'aria-label': t('filterLabel'),
    },
    el('span', { className: 'filter__icon', html: FILTER_ICON }),
    label
  );
  const items = options.map((opt) =>
    el('li', { role: 'option', className: 'filter__option', tabindex: '-1', dataset: { id: opt.id ?? '' } }, opt.name)
  );
  // closed = faded out and unreachable (visibility: hidden), so it can ease in and out (works.css)
  const list = el('ul', { className: 'filter__list', id: 'filter-list', role: 'listbox', 'aria-label': t('filterLabel') }, items);
  const root = el('div', { className: 'filter' }, button, list);

  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  const close = (focusButton = false) => {
    button.setAttribute('aria-expanded', 'false');
    root.classList.remove('is-open');
    if (focusButton) button.focus();
  };
  const open = (moveFocus = true) => {
    button.setAttribute('aria-expanded', 'true');
    root.classList.add('is-open');
    if (moveFocus) (items.find((li) => li.getAttribute('aria-selected') === 'true') || items[0])?.focus();
  };
  const choose = (li) => {
    onSelect(li.dataset.id || null);
    close(true);
  };

  button.addEventListener('click', () => (isOpen() ? close() : open()));
  // Quỳnh Anh's note: pointing at the filter icon opens the list; it closes shortly after the
  // pointer leaves (the delay lets it travel from the button down to the list)
  let leaveTimer = 0;
  root.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    clearTimeout(leaveTimer);
    if (!isOpen()) open(false);
  });
  root.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch') return;
    leaveTimer = setTimeout(() => isOpen() && close(), 250);
  });
  items.forEach((li) => li.addEventListener('click', () => choose(li)));
  list.addEventListener('keydown', (event) => {
    const i = items.indexOf(document.activeElement);
    if (event.key === 'ArrowDown') items[Math.min(i + 1, items.length - 1)].focus();
    else if (event.key === 'ArrowUp') items[Math.max(i - 1, 0)].focus();
    else if (event.key === 'Enter' || event.key === ' ') choose(items[Math.max(i, 0)]);
    else if (event.key === 'Escape' || event.key === 'Tab') close(event.key === 'Escape');
    else return;
    event.preventDefault();
  });
  document.addEventListener('click', (event) => {
    if (isOpen() && !root.contains(event.target)) close();
  });

  return {
    node: root,
    setCurrent(id) {
      const chosen = options.find((o) => (o.id ?? null) === id) || options[0];
      label.textContent = chosen.name;
      items.forEach((li) => li.setAttribute('aria-selected', String((li.dataset.id || null) === (chosen.id ?? null))));
    },
  };
}

/** The Works page; `embedded`: a section of the phone home page (Home, Works, About, Contact).
 *  Returns { showAll }: back to All projects (the home page's tags, Dec 21). */
export function renderWorks(data, root, { embedded = false } = {}) {
  const site = data.site || {};
  const categories = data.categories || [];
  const projects = data.projects || [];
  if (!embedded) document.title = `Works — ${site.name || 'Portfolio'}`;

  let current = normalizeCategory(data, getParam(location.search, 'category')); // null = All
  if (categories.some((c) => c.id === current && c.filter === false)) current = null; // not in the filter: show All
  // "All": the fixed order in data.json works.order (Quỳnh Anh's note, Dec 2026); a project missing
  // from that list goes after it, in random order, never two look-alike thumbnails side by side;
  // a single category keeps the order of the project files
  const mixed = worksOrder(projects, data.works?.order);

  const grid = el('div', { className: 'works__row cardrow__track', tabindex: '0', 'aria-label': 'Danh sách dự án, cuộn ngang' });
  scrollSidewaysOnWheel(grid);
  const filter = renderFilter(
    // a category with "filter": false (data.json) stays on project pages but is not offered here
    [{ id: null, name: t('all') }, ...categories.filter((c) => c.filter !== false).map((c) => ({ id: c.id, name: c.name }))],
    (id) => select(id, true)
  );
  const rowWrap = el('div', { className: 'works__rowwrap cardrow' }, grid);
  const more = el('button', { className: 'works__more', type: 'button' }, SEE_MORE);
  more.addEventListener('click', (event) => {
    grid.classList.add('is-expanded');
    more.hidden = true;
    // from the keyboard (detail 0) carry on at the 4th project; a tap leaves no highlight
    if (event.detail === 0) grid.children[MOBILE_FIRST]?.focus({ preventScroll: true });
  });
  const arrows = renderArrows(grid, rowWrap);
  rowWrap.append(arrows.node);

  function renderGrid() {
    // filterProjects falls back to everything for a category without projects; show the empty text instead.
    const empty = current && !projects.some((p) => projectCategories(p).includes(current));
    const list = empty ? [] : current ? filterProjects(projects, current) : mixed;
    if (!list.length) {
      grid.replaceChildren(el('p', { className: 'works__empty', role: 'status' }, EMPTY_TEXT));
    } else {
      grid.replaceChildren(...list.map((p, i) => renderCard(p, i)));
      if (PHONE_LIST.matches) grid.querySelectorAll('.card__name').forEach(keepPhrases); // phones only
    }
    grid.classList.remove('is-expanded');
    more.hidden = list.length <= MOBILE_FIRST;
    grid.scrollLeft = 0;
    arrows.update();
  }

  function select(id, pushUrl) {
    current = id;
    filter.setCurrent(current);
    if (pushUrl && !embedded) history.replaceState(null, '', worksUrl(current));
    renderGrid();
  }

  const intro = data.works?.intro;
  root.replaceChildren(
    el(
      'div',
      { className: 'works' },
      el('div', { className: 'works__head page' }, renderTitle(), intro ? glueTail(el('p', { className: 'works__intro' }, intro)) : null),
      el('div', { className: 'works__toolbar' }, filter.node),
      rowWrap,
      el('div', { className: 'works__morewrap' }, more),
      // Quỳnh Anh's note (Nov 7): the email button opens a new mail straight away
      site.email
        ? el('div', { className: 'works__contact page' }, el('a', { className: 'email-box', href: `mailto:${site.email}` }, site.email))
        : null
    )
  );
  select(current, false);
  return { showAll: () => select(null, false) };
}

// works.html only: the phone home page imports renderWorks without booting this page
if (document.body.classList.contains('page-works')) bootPage('works', renderWorks, { projects: true });
