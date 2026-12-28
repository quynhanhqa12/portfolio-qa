import { bootPage, el, imageBox, swapText } from '../ui/shell.js?v=20261228b';
import { worksUrl } from '../core/url.js';
import { t } from '../core/i18n.js?v=20261228b';
import { parseEmphasis, resolveImage } from '../core/model.js';
import { renderContactSection } from './contact-section.js?v=20261228e'; // version: browsers fetch the new file
import { glideLinks, glideTo } from '../ui/glide.js?v=20261218b';

const ILLUSTRATIONS = 'assets/illustrations/';
const PROCESS_TITLE = t('processTitle');
const TICKER_TEXT = "Got a project in mind? Let's talk.";
const TICKER_REPEAT = 4; // per group: always wider than the widest screens
const WORKS_LINK_TEXT = t('worksLink');
// Figma "Arrow 3" (5511:5581): a diagonal arrow, 1.5px stroke, in a 14px box
const WORKS_ARROW =
  '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" focusable="false">' +
  '<path d="M1 13L13 1M13 1H4.5M13 1V9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// Six line illustrations around the bio (Figma 4007:2450). Each has an orange twin (Figma
// 4007:2591-2601) shown on hover. Positions, sizes and tilts live in css/about.css (.deco--<name>).
const ART = ['poster', 'cube', 'palette', 'macbook', 'stars', 'ipad'];

// Figma "Group 1410104442": 50px circle with a down arrow.
const DOWN_CIRCLE =
  '<svg width="51.5" height="51.5" viewBox="0 0 51.5 51.5" fill="none" aria-hidden="true" focusable="false">' +
  '<circle cx="25.75" cy="25.75" r="25" stroke="currentColor" stroke-width="1.5"/>' +
  '<path d="M26.5 12.4785C26.5 12.0643 26.1642 11.7285 25.75 11.7285C25.3358 11.7285 25 12.0643 25 12.4785L25.75 12.4785L26.5 12.4785ZM25.75 12.4785L25 12.4785L25 39.1792L25.75 39.1792L26.5 39.1792L26.5 12.4785L25.75 12.4785ZM25.2197 39.7095C25.5126 40.0024 25.9874 40.0024 26.2803 39.7095L31.0533 34.9366C31.3462 34.6437 31.3462 34.1688 31.0533 33.8759C30.7604 33.583 30.2855 33.583 29.9926 33.8759L25.75 38.1185L21.5074 33.8759C21.2145 33.583 20.7396 33.583 20.4467 33.8759C20.1538 34.1688 20.1538 34.6437 20.4467 34.9366L25.2197 39.7095Z" fill="currentColor"/>' +
  '</svg>';

function picture(file, className) {
  const img = el('img', { className, src: `${ILLUSTRATIONS}${file}`, alt: '', loading: 'lazy' });
  img.addEventListener('error', () => img.remove());
  return img;
}

/** Illustration that turns orange and floats while the pointer is over it. */
function deco(name) {
  return el(
    'div',
    { className: `deco deco--${name}`, 'aria-hidden': 'true' },
    el(
      'div',
      { className: 'deco__art' },
      picture(`about-${name}.svg`, 'deco__ink'),
      picture(`about-${name}-orange.svg`, 'deco__accent')
    )
  );
}

function renderTitle() {
  return el(
    'h1',
    { className: 'title-initial about__title' },
    el('span', { className: 'title-initial__cap' }, 'A'),
    el('span', { className: 'title-initial__rest' }, 'bout')
  );
}

/** Paragraphs split on blank lines; **text** turns bold (Figma bolds the name and the fields). */
function renderBio(bio) {
  const paragraphs = String(bio || '')
    .split(/\n\s*\n/)
    .map((text) => text.trim())
    .filter(Boolean);
  if (!paragraphs.length) return null;
  return el(
    'div',
    { className: 'about__bio' },
    paragraphs.map((text, i) => [
      el('p', null, parseEmphasis(text).map((run) => (run.bold ? el('strong', null, run.text) : run.text))),
      // phones: three illustrations under the first paragraph, three under the second (Quỳnh Anh,
      // Dec 16); elsewhere they stay around the bio (.about__art)
      i < 2 ? el('div', { className: 'about__artrow', 'aria-hidden': 'true' }, ART.slice(i * 3, i * 3 + 3).map(deco)) : null,
    ])
  );
}

// Phones: a service name or text never leaves one word alone on its last line (Quỳnh Anh's note,
// Dec 16): its last two words, three after "&" / "và" / "and", stay together. Computer unchanged.
const PHONE_CARDS = matchMedia('(max-width: 480px) and (hover: none), (max-width: 480px) and (pointer: coarse), (max-width: 480px) and (pointer: none)');
function glueTail(text) {
  if (!PHONE_CARDS.matches || !text) return text;
  const words = String(text).split(' ');
  if (words.length < 3) return text;
  const n = ['&', 'và', 'and'].includes(words[words.length - 3]) ? 3 : 2;
  if (words.slice(-n).join(' ').length > 14) return text; // a long tail would stretch the justified line above
  return [...words.slice(0, -n), words.slice(-n).join(' ')].join(' ');
}

// Vietnamese words of two syllables (and phrases) a service name never breaks inside, on phones.
const NAME_PHRASES = ['kỹ thuật số', 'mạng xã hội', 'thiết kế', 'in ấn', 'quảng cáo', 'thương hiệu', 'nhận diện', 'minh họa'];
function glueName(text) {
  // computer: the Vietnamese names wrap too, the English ones stay on one line
  if (!text || (!PHONE_CARDS.matches && document.documentElement.lang !== 'vi')) return text;
  let out = String(text);
  for (const p of NAME_PHRASES) {
    out = out.replace(new RegExp(p, 'gi'), (m) => m.replace(/ /g, ' '));
  }
  return out.replace(/ (&|và|and) /g, ' $1 ');
}

// Phones: a "Download Resume" pill under the bio, drawn like the Contact social buttons, its arrow
// pointing down (Quỳnh Anh's note, Dec 16). Same file as the header's Resume link. Computer: none.
const DOWN_ARROW =
  '<svg width="10" height="11" viewBox="0 0 10 11" fill="none" aria-hidden="true" focusable="false">' +
  '<path d="M5 0.5V10M5 10L1 6M5 10L9 6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>' +
  '</svg>';
function renderResumeButton(site) {
  if (!PHONE_CARDS.matches) return null;
  const href = resolveImage(site?.resume);
  if (!href) return null;
  const link = el(
    'a',
    /^https?:/i.test(href)
      ? { className: 'about__resume', href, target: '_blank', rel: 'noopener' }
      : { className: 'about__resume', href, download: true },
    el('span', null, document.documentElement.lang === 'vi' ? 'Tải CV' : 'Download Resume'),
    el('span', { className: 'about__resume-arrow', html: DOWN_ARROW })
  );
  link.addEventListener('touchstart', () => {}, { passive: true }); // iOS: :active, the orange tap state
  return el('div', { className: 'about__resumewrap' }, link);
}

// Computer and tablet: the orange email pill under the photo (Figma 5618:4119, Quỳnh Anh, Dec 21);
// opens a new mail. Phones: none (they have "Download Resume" and the Contact box).
function renderMailButton(site) {
  if (PHONE_CARDS.matches || !site?.email) return null;
  return el('a', { className: 'about__mail', href: `mailto:${site.email}` }, site.email);
}

// The four tags round the photo, shown while the pointer is over it (Quỳnh Anh, Dec 28): all at the
// same moment, a short fade and slide, always in the same places. Placed in css/about.css (.ptag--<key>). They repeat
// what the bio says, so screen readers skip them.
const PHOTO_TAGS = [
  { key: 'branding', text: 'Branding', text_vi: 'Thương hiệu' },
  { key: 'social', text: 'Social', text_vi: 'Mạng xã hội' },
  { key: 'print', text: 'Print', text_vi: 'In ấn' },
  { key: 'illustration', text: 'Illustration', text_vi: 'Minh họa' },
];

function renderPhoto(about, site) {
  const vi = document.documentElement.lang === 'vi';
  const photo = el(
    'div',
    { className: 'about__photo' },
    imageBox(about.photo, site.name ? `${t('photoOf')} ${site.name}` : '', { className: 'about__photo-img' }),
    el(
      'div',
      { className: 'about__ptags', 'aria-hidden': 'true' },
      PHOTO_TAGS.map((tag) => el('span', { className: `ptag ptag--${tag.key}` }, vi ? tag.text_vi : tag.text))
    )
  );
  // the whole photo is a link (hand cursor; no written note, Quỳnh Anh, Dec 28). Computer: a click
  // goes down to the service cards. Touch screens: a tap shows the tags.
  const hint = el('a', { className: 'about__hint', href: '#about-more', 'aria-label': vi ? 'Khám phá kỹ năng' : 'Explore my skills' });
  hint.addEventListener('click', (event) => {
    if (PHONE_CARDS.matches || matchMedia('(hover: none)').matches) event.preventDefault();
  });
  photo.append(hint);
  return photo;
}

/** A name like
 "Nhận diện thương hiệu (Brand Identity)" puts the English part in brackets on its own, smaller line. */
function renderServiceName(name) {
  const m = String(name || '').match(/^(.*?)\s*(\([^()]+\))$/);
  if (!m) return el('h2', { className: 'service__name' }, glueName(name));
  return el(
    'h2',
    { className: 'service__name service__name--split' },
    el('span', null, glueName(m[1])),
    el('span', { className: 'service__name-en' }, m[2])
  );
}

/** Service card (Figma 4010:2688): line icon on the left, name + description on the right.
 *  Hover: a very light float, no colour change (Quỳnh Anh's note). */
/** A service text, one block per line: each "\n" in data.json is where a phrase ends, so no phrase is
 *  cut in two on any screen (Quỳnh Anh, Dec 28). Without a "\n" the browser wraps it. */
function textLines(text) {
  const lines = String(text).split('\n');
  if (lines.length < 2) return glueTail(text);
  return lines.map((line, i) => el('span', { className: 'service__line' }, i < lines.length - 1 ? `${line} ` : line));
}

function renderService(service) {
  // the phone's column is wider than the computer's (in type sizes): it has its own, longer lines
  const text = (PHONE_CARDS.matches && service.description_phone) || service.description;
  return el(
    'li',
    { className: 'service' },
    service.icon ? imageBox(service.icon, '', { className: 'service__icon', fit: 'contain' }) : null,
    el(
      'div',
      { className: 'service__body' },
      renderServiceName(service.name),
      text ? el('p', { className: 'service__text' }, textLines(text)) : null
    )
  );
}

function renderProcess(steps) {
  const list = (Array.isArray(steps) ? steps : []).filter((s) => typeof s === 'string' && s.trim());
  if (!list.length) return null;
  return el(
    'section',
    { className: 'about__process page', 'aria-label': PROCESS_TITLE },
    el('h2', { className: 'process__title' }, PROCESS_TITLE),
    el(
      'ol',
      { className: 'process__steps' },
      list.map((step, i) =>
        el('li', { className: 'process__step' }, el('span', { className: 'process__num' }, String(i + 1)), step.trim())
      )
    )
  );
}

function renderTicker() {
  const group = () =>
    el(
      'div',
      { className: 'ticker__group' },
      Array.from({ length: TICKER_REPEAT }, () => el('span', { className: 'ticker__item' }, TICKER_TEXT))
    );
  return el(
    'div',
    { className: 'about__ticker ticker', role: 'img', 'aria-label': TICKER_TEXT },
    el('div', { className: 'ticker__track', 'aria-hidden': 'true' }, group(), group())
  );
}

function render(data, root, embedded = false) {
  const site = data.site || {};
  const about = data.about || {};
  if (!embedded) document.title = `About — ${site.name || 'Portfolio'}`;

  const services = (Array.isArray(about.services) ? about.services : []).filter((s) => s && s.name);
  const half = Math.ceil(services.length / 2);

  root.replaceChildren(
    el(
      'div',
      { className: 'about' },
      el(
        'div',
        { className: 'about__stage' },
        // computer: the two soft glows of Figma 4007:2450 (Dec 17); phones: two of their own (Dec 18,
        // css/about.css); none on tablets
        el(
          'div',
          { className: 'about__glow', 'aria-hidden': 'true' },
          el('span', { className: 'glow glow--a' }),
          el('span', { className: 'glow glow--b' })
        ),
        renderTitle(),
        // phones, English: the same words, set a little differently so the narrow column justifies
        // evenly (bio_phone, Quỳnh Anh, Dec 21); Vietnamese and the computer use the bio
        renderBio(PHONE_CARDS.matches && document.documentElement.lang !== 'vi' && about.bio_phone ? about.bio_phone : about.bio),
        renderResumeButton(site),
        renderPhoto(about, site),
        renderMailButton(site),
        el('a', {
          className: 'about__down',
          href: '#about-more',
          'aria-label': 'Xem tiếp',
          html: DOWN_CIRCLE,
        }),
        el('div', { className: 'about__art' }, ART.map(deco))
      ),
      // second screen (Quỳnh Anh's note): process, service cards and the ticker fit one screen
      el(
        'div',
        { className: 'about__more', id: 'about-more' },
        renderProcess(about.process),
        services.length
          ? el(
              'section',
              { className: 'about__services', 'aria-label': 'Services' },
              el('ul', { className: 'about__col' }, services.slice(0, half).map(renderService)),
              // middle column: the say-hi girl on top and, Figma 5511:5579 (Dec 15), "Take a look at my
              // work" at the bottom, on the line where the card columns end; bold and orange on hover
              // (arrow too), opens Works
              el(
                'div',
                { className: 'about__mid' },
                picture('about-say-hi.svg', 'about__hi'),
                el(
                  'a',
                  { className: 'about__works swap-host', href: embedded ? '#works' : worksUrl() },
                  swapText(WORKS_LINK_TEXT, 'bold', 'about__works-text'),
                  el('span', { className: 'about__works-arrow', 'aria-hidden': 'true', html: WORKS_ARROW })
                )
              ),
              el('ul', { className: 'about__col' }, services.slice(half).map(renderService))
            )
          : null,
        renderTicker()
      )
    )
  );
}

/** The first screen shrinks to fit the window; CSS needs the bio's height for that (about.css). */
function measureBio() {
  const about = document.querySelector('.about');
  const bio = document.querySelector('.about__bio');
  if (!about || !bio) return;
  const update = () => about.style.setProperty('--bio-h', `${Math.ceil(bio.offsetHeight)}px`);
  update();
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(bio);
  window.addEventListener('resize', update);
  document.fonts?.ready.then(update);
}

/** About and Contact share one page: while the contact section fills most of the screen the menu
 *  marks "Contact" and the header shows the social links instead of Resume (Contact frame). */
function trackContactInMenu() {
  const section = document.getElementById('contact');
  const about = document.querySelector('.site-header__nav a[href="about.html"]');
  const contact = document.querySelector('.site-header__nav a[href="about.html#contact"]');
  if (!section || !about || !contact) return;
  // The page is scaled with CSS zoom (js/fit.js) and Safari reports element rects in other units
  // than scrollY / innerHeight (see js/ui/glide.js). So measure the section against the page's own
  // rect (same units in every browser) and convert to scroll units before comparing.
  const page = document.documentElement;
  const update = () => {
    const pageRect = page.getBoundingClientRect();
    const k = pageRect.height > 0 ? page.scrollHeight / pageRect.height : 1;
    const sectionY = (section.getBoundingClientRect().top - pageRect.top) * k; // in scroll units
    const inContact = sectionY < window.scrollY + window.innerHeight / 2;
    const [on, off] = inContact ? [contact, about] : [about, contact];
    on.setAttribute('aria-current', 'page');
    off.removeAttribute('aria-current');
    document.getElementById('site-header')?.classList.toggle('is-contact', inContact);
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/** About + Contact into `root`; `embedded`: sections of the phone home page (Dec 16). */
export function mountAbout(data, root, { embedded = false } = {}) {
  render(data, root, embedded);
  root.append(renderContactSection(data.site || {}));
  measureBio();
}

// about.html only: the phone home page imports mountAbout without booting this page
if (document.body.classList.contains('page-about')) bootPage('about', (data, root) => {
  mountAbout(data, root);
  // arriving from another page's Contact link: the section exists only now, so scroll to it
  // (straight there: gliding down the whole page on arrival would only make the visitor wait)
  if (location.hash === '#contact') glideTo(document.getElementById('contact'), { instant: true });
  trackContactInMenu();
  // the down arrow and the menu's Contact link glide on this page (js/ui/glide.js)
  glideLinks('a[href^="#"], a[href^="about.html#"]');
});
