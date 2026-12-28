import { t, LANG } from '../core/i18n.js?v=20261228b';
import { bootPage, el, imageBox } from '../ui/shell.js?v=20261228b';
import { playIntro, skipIntro } from './home-intro.js?v=20261217b';

const ARROW_ICON =
  '<svg viewBox="0 0 51.25 51.25" fill="none" aria-hidden="true" focusable="false">' +
  '<circle cx="25.625" cy="25.625" r="25" stroke="currentColor" stroke-width="1.25"/>' +
  '<path d="M26.25 12.3535C26.25 12.0083 25.9702 11.7285 25.625 11.7285C25.2798 11.7285 25 12.0083 25 12.3535L25.625 12.3535L26.25 12.3535ZM25.625 12.3535L25 12.3535L25 39.0542L25.625 39.0542L26.25 39.0542L26.25 12.3535L25.625 12.3535ZM25.1831 39.4961C25.4271 39.7402 25.8229 39.7402 26.0669 39.4961L30.0444 35.5187C30.2885 35.2746 30.2885 34.8789 30.0444 34.6348C29.8003 34.3907 29.4046 34.3907 29.1605 34.6348L25.625 38.1703L22.0895 34.6348C21.8454 34.3907 21.4497 34.3907 21.2056 34.6348C20.9615 34.8789 20.9615 35.2746 21.2056 35.5187L25.1831 39.4961Z" fill="currentColor"/>' +
  '</svg>';

function initialPair(word, extraClass = '') {
  return el(
    'span',
    { className: `title-initial title-initial--hero ${extraClass}`.trim() },
    el('span', { className: 'title-initial__cap' }, word.slice(0, 1)),
    el('span', { className: 'title-initial__rest' }, word.slice(1))
  );
}

function renderHero(site) {
  const name = (site.heroName || site.name || '').trim();
  const words = name.split(/\s+/).filter(Boolean);
  const last = words.pop() || '';
  const first = words.join(' ');

  const nameRow = el(
    'span',
    { className: 'hero__name', 'aria-hidden': 'true' },
    first ? el('span', { className: 'hero__first' }, first) : null,
    last ? initialPair(last, 'title-initial--accent') : null
  );

  return el(
    'div',
    { className: 'home__hero' },
    el(
      'div',
      { className: 'hero' },
      el(
        'h1',
        { className: 'hero__title', 'aria-label': `Welcome to Art space of ${name}`.trim() },
        el('span', { className: 'hero__welcome', 'aria-hidden': 'true' }, 'Welcome to'),
        // Figma 4007:2620 (Dec 15): "rt space of" is one line, OF on the same baseline
        el('span', { className: 'hero__art', 'aria-hidden': 'true' }, initialPair('Art space of')),
        nameRow
      ),
      el('a', {
        className: 'hero__go',
        href: 'works.html',
        'aria-label': t('viewWorks'),
        html: ARROW_ICON,
      })
    )
  );
}

// Figma 4007:2649: girl, cube and eye, each turning orange and floating on its own when hovered
// (Quỳnh Anh's note). Positions live in css/home.css (.art__girl / .art__cube / .art__eye).
function renderArt() {
  const piece = (name) => {
    const img = (suffix, cls) => {
      const node = el('img', { className: cls, src: `assets/illustrations/home-${name}${suffix}.svg`, alt: '' });
      node.addEventListener('error', () => node.remove());
      return node;
    };
    return el(
      'div',
      { className: `art__item art__${name} deco` },
      el('div', { className: 'deco__art' }, img('', 'deco__ink'), img('-orange', 'deco__accent'))
    );
  };
  return el('div', { className: 'home__art art', 'aria-hidden': 'true' }, piece('cube'), piece('girl'), piece('eye'));
}

// Figma 5570-4109 (Dec 17), computer only: the four round tags around the drawing. Each floats
// gently on its own beat; on hover the pill fills with its own colour and the text turns white.
// Positions, colours and the motion live in css/home.css (.tag--brand / --illus / --social / --print).
const TAGS = [
  { key: 'brand', text: 'Brand Identity', text_vi: 'Nhận diện thương hiệu', category: 'brand-identity' },
  { key: 'illus', text: 'Digital Illustration', text_vi: 'Vẽ minh hoạ', category: 'digital-illustration' },
  { key: 'social', text: 'Social Design', text_vi: 'Thiết kế truyền thông', project: 'digital-social-design' },
  { key: 'print', text: 'Print & Creative Ads', text_vi: 'In ấn & Quảng cáo', project: 'print-creative-ads' },
];

// All four tags go down to Works on this page, on All projects (Quỳnh Anh, Dec 21; until then two
// opened Works on their category and two their project page).
// So people see they are links (Quỳnh Anh's choice, Dec 17):
// a small arrow slides out beside the text on hover, and once the intro is over the four tags
// fill one after another, a single time, as a hint (hintTags).
function tagHoverText() {
  return LANG === 'vi' ? 'Xem dự án' : 'View projects';
}

function renderTags() {
  return el(
    'nav',
    { className: 'home__tags', 'aria-label': 'Services' },
    TAGS.map((tag) =>
      el(
        'a',
        { className: `tag tag--${tag.key}`, href: '#works' },
        el(
          'span',
          { className: 'tag__label' },
          el('span', { className: 'tag__text' }, LANG === 'vi' ? tag.text_vi : tag.text),
          // computer hover (Quỳnh Anh, Dec 18): the name gives way to "View project(s)", same colours
          el(
            'span',
            { className: 'tag__hover', 'aria-hidden': 'true' },
            tagHoverText(),
            el('span', { className: 'tag__hover-arrow', html: TAG_ARROW })
          )
        ),
        el('span', { className: 'tag__arrow', 'aria-hidden': 'true', html: TAG_ARROW })
      )
    )
  );
}

const HINT_ORDER = ['brand', 'illus', 'print', 'social']; // clockwise round the drawing
const HINT_ON_MS = 750;
const HINT_STEP_MS = 380;

function hintTags(root) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  HINT_ORDER.forEach((key, i) => {
    const tag = root.querySelector(`.tag--${key}`);
    if (!tag) return;
    setTimeout(() => {
      tag.classList.add('is-hint');
      setTimeout(() => tag.classList.remove('is-hint'), HINT_ON_MS);
    }, 400 + i * HINT_STEP_MS);
  });
}

// the diagonal arrow of About's "Take a look at my work" (the Home link was dropped on Dec 17)
const WORKS_ARROW =
  '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" focusable="false">' +
  '<path d="M1 13L13 1M13 1H4.5M13 1V9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// the same arrow, drawn bolder to stand beside the bold capitals of a tag
const TAG_ARROW = WORKS_ARROW.replace('stroke-width="1.5"', 'stroke-width="2.2"');

// Figma 5570-4259 (Dec 17): three centred lines under the name, computer only; the line breaks
// are the design's own. The Vietnamese site has its own text (Quỳnh Anh, Dec 28), each line broken
// where a phrase ends.
const INTRO_LINES = ['I create distinctive brand', 'by blending strategic thinking with', 'bold visuals, playful illustrations and patterns'];
const INTRO_LINES_VI = [
  'Mình tạo dấu ấn riêng cho các thương hiệu',
  'từ định hướng sáng tạo kết hợp',
  'với hình ảnh và họa tiết sinh động.',
];

function renderIntro() {
  const lines = LANG === 'vi' ? INTRO_LINES_VI : INTRO_LINES;
  return el('p', { className: 'home__intro', lang: LANG }, lines.map((line) => el('span', { className: 'home__intro-line' }, line)));
}

// Figma Ellipse 2 / 4 / 3: soft orange and pink glows behind the page (css/home.css .glow--*)
function renderGlow() {
  // Ellipse 2 has a progressive blur in Figma (30 at its upper right, 100 at its bottom): two
  // copies, a sharp one and a soft one, each faded out where the other takes over
  const layers = (k) => (k === 'a' ? ['sharp', 'soft'].map((s) => el('span', { className: `glow__layer glow__layer--${s}` })) : null);
  return el('div', { className: 'home__glow', 'aria-hidden': 'true' }, ['a', 'b', 'c'].map((k) => el('span', { className: `glow glow--${k}` }, layers(k))));
}

function renderTitles(site) {
  const titles = Array.isArray(site.titles) ? site.titles.filter(Boolean) : [];
  if (!titles.length) return null;
  return el(
    'p',
    { className: 'home__titles' },
    el('span', { className: 'home__title' }, titles[0]),
    titles[1] ? el('span', { className: 'home__amp', 'aria-hidden': 'true' }, '&') : null,
    titles[1] ? el('span', { className: 'home__title' }, titles[1]) : null
  );
}

function render(data, root) {
  const site = data.site || {};
  document.title = `${site.name || 'Portfolio'} — Portfolio`;
  root.replaceChildren(
    el(
      'div',
      { className: 'home' },
      el(
        'div',
        { className: 'home__stage' },
        renderGlow(), // phones too (Dec 17): orange on the left, a small pink one bottom right
        el(
          'div',
          { className: 'home__comp' },
          // computer: the round avatar of Figma 5570-4146 (400px circle, Dec 17); phones hide the photo
          imageBox(PHONE ? data.home?.photo : 'images/home-avatar.jpg?v=1', site.name ? `Portrait of ${site.name}` : '', {
            className: 'home__portrait',
            loading: 'eager',
          }),
          renderHero(site),
          renderArt(),
          renderTags(), // phones too (Dec 17), round the drawing
          PHONE ? null : renderIntro() // replaces "Take a look at my work" (Quỳnh Anh, Dec 17)
        ),
        PHONE && LANG === 'vi' ? renderIntro() : null, // phones, Vietnamese site: above the bottom lines (Quỳnh Anh, Dec 28)
        renderTitles(site)
      )
    )
  );
  const intro = playIntro();
  if (!PHONE) intro.then(() => hintTags(root)); // phones: the tags fill on their own as they float (CSS)
  if (PHONE) stackPages(data, root);
  else stackWorks(data, root);
}

// Computer (Quỳnh Anh, Dec 21): with the mouse in the lower half of Home, a small note follows it,
// "The fun part is down here" and a bouncing arrow, saying there is more below. It sits under and to
// the right of the pointer (to its left near the right edge, above it near the bottom edge), never
// over a link (the tags, the menu), and goes once the page has scrolled down to Works.
const CHASER_ARROW =
  '<svg viewBox="0 0 12 20" fill="none" aria-hidden="true" focusable="false">' +
  '<path d="M6 1V18M6 18L1.5 13.5M6 18L10.5 13.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function chaseCursor(root) {
  const home = root.querySelector('.home');
  if (!home) return;
  const tip = el(
    'div',
    { className: 'home__chaser', 'aria-hidden': 'true' },
    // "SCROLL." first, in capitals (Quỳnh Anh, Dec 21)
    el(
      'span',
      { className: 'home__chaser-text' },
      // Vietnamese: one plain sentence, no capitals (Quỳnh Anh, Dec 21)
      ...(LANG === 'vi'
        ? ['Hãy kéo xuống, điều thú vị ở dưới nè!']
        : [el('b', { className: 'home__chaser-lead' }, 'SCROLL.'), ' The fun part is down here'])
    ),
    el('span', { className: 'home__chaser-arrow', html: CHASER_ARROW })
  );
  home.append(tip);

  let x = 0;
  let y = 0;
  let tx = 0;
  let ty = 0;
  let frame = 0;
  let shown = false;
  const step = () => {
    // eases after the pointer, a little behind it
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    tip.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    frame = Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3 ? requestAnimationFrame(step) : 0;
  };
  const show = (on) => {
    if (on === shown) return;
    shown = on;
    tip.classList.toggle('is-on', on);
  };

  home.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    // the pointer in Home's own (unzoomed) pixels: fit.js zooms the page
    const box = home.getBoundingClientRect();
    const k = home.offsetWidth / box.width;
    const px = (event.clientX - box.left) * k;
    const py = (event.clientY - box.top) * k;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    tx = px + 20 + w > home.offsetWidth - 16 ? px - 16 - w : px + 20;
    ty = py + 24 + h > home.offsetHeight - 12 ? py - 16 - h : py + 24;
    if (!shown) {
      x = tx;
      y = ty;
    }
    if (!frame) frame = requestAnimationFrame(step);
    show(py > home.offsetHeight / 2 && !event.target.closest?.('a, button') && window.scrollY < 40);
  });
  home.addEventListener('pointerleave', () => show(false));
  window.addEventListener('scroll', () => window.scrollY >= 40 && show(false), { passive: true });
}

// Computers (Quỳnh Anh, Dec 18): Works follows Home on this page, one screen each, so scrolling down
// from Home goes on into Works. About and Contact stay pages of their own. The header lets the
// glows of Home show through it until the page scrolls, then takes its colour again.
async function stackWorks(data, root) {
  const [{ renderWorks }, { glideLinks, glideTo, scrollTopFor }] = await Promise.all([
    import('./works.js?v=20261228b'),
    import('../ui/glide.js?v=20261218b'),
  ]);
  document.body.classList.add('is-stack-web');
  chaseCursor(root);
  const header = document.getElementById('site-header');
  const setHeader = () => document.documentElement.style.setProperty('--stack-hdr', `${header?.offsetHeight || 0}px`);
  setHeader();
  window.addEventListener('resize', setHeader);
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 2);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const worksRoot = el('div');
  root.append(el('section', { className: 'page-works stack__works', id: 'works' }, worksRoot));
  const worksView = renderWorks(data, worksRoot, { embedded: true });
  // the four tags glide down to Works (glideLinks) and show All projects there
  root.querySelectorAll('.home__tags .tag').forEach((tag) => tag.addEventListener('click', () => worksView.showAll()));

  // Works in the menu goes down this page instead of to works.html
  header?.querySelectorAll('a[href="works.html"]').forEach((link) => link.setAttribute('href', '#works'));
  glideLinks('a[href^="#"]');

  // one turn of the wheel (or one swipe on a trackpad) glides the whole way: down from Home to Works,
  // up from Works to Home. The rest of that swipe is swallowed while the page glides; once on Works,
  // the wheel down moves the row of projects sideways as on works.html.
  const home = root.querySelector('.home');
  const works = root.querySelector('#works');
  let busyUntil = 0;
  document.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
      if (event.target.closest?.('.filter')) return; // the category list scrolls on its own
      const now = performance.now();
      if (now < busyUntil) {
        event.preventDefault();
        busyUntil = Math.max(busyUntil, now + 200); // until the swipe has died away
        return;
      }
      const worksTop = scrollTopFor(works);
      if (event.deltaY > 0 && window.scrollY < worksTop - 2) glideTo(works);
      else if (event.deltaY < 0 && window.scrollY > 2) glideTo(home);
      else return;
      event.preventDefault();
      busyUntil = now + 900;
    },
    { capture: true, passive: false }
  );
}

// Phones (Quỳnh Anh's note, Dec 16): Home, then Works, About and Contact under it, one page to
// scroll to the end. Computers: Home and Works only (stackWorks, Dec 18).
// The query is the phone query of works.css / about.css; index.html loads their CSS with it.
const PHONE = window.matchMedia(
  '(max-width: 480px) and (hover: none), (max-width: 480px) and (pointer: coarse), (max-width: 480px) and (pointer: none)'
).matches;

async function stackPages(data, root) {
  const [{ renderWorks }, { mountAbout }, { glideLinks }] = await Promise.all([
    import('./works.js?v=20261228b'),
    import('./about.js?v=20261228b'),
    import('../ui/glide.js?v=20261218b'),
  ]);
  document.body.classList.add('is-stack');
  const header = document.getElementById('site-header');
  const setHeader = () => document.documentElement.style.setProperty('--stack-hdr', `${header?.offsetHeight || 0}px`);
  setHeader();
  window.addEventListener('resize', setHeader);

  const worksRoot = el('div');
  const about = el('section', { className: 'stack__about', id: 'about' });
  root.append(el('section', { className: 'page-works stack__works', id: 'works' }, worksRoot), about);
  const worksView = renderWorks(data, worksRoot, { embedded: true });
  // the four tags glide down to Works (glideLinks) and show All projects there
  root.querySelectorAll('.home__tags .tag').forEach((tag) => tag.addEventListener('click', () => worksView.showAll()));
  mountAbout(data, about, { embedded: true });

  // the arrow under the name and the menu go down this page instead of to the other pages
  root.querySelector('.hero__go')?.setAttribute('href', '#works');
  const targets = { 'works.html': '#works', 'about.html': '#about', 'about.html#contact': '#contact' };
  header?.querySelectorAll('.site-header__nav a').forEach((link) => {
    const to = targets[link.getAttribute('href')];
    if (!to) return;
    link.setAttribute('href', to);
    link.addEventListener('click', () => {
      header.classList.remove('is-menu-open');
      header.querySelector('.site-header__toggle')?.setAttribute('aria-expanded', 'false');
    });
  });
  glideLinks('a[href^="#"]');
}

// the intro overlay must never outlive a failed boot (fatal panel instead of a page)
bootPage('home', render, { projects: true }).finally(skipIntro);
