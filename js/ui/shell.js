// Shared shell: DOM helper, header, banners, fatal panel, boot sequence.
import { loadData, DataError } from '../core/data.js';
import { validateData, resolveImage } from '../core/model.js';
import { loadProjects } from '../core/projects.js?v=20261215m';
import { LANG, LANGS, localize, t } from '../core/i18n.js?v=20261218a';

const GENERIC_ERROR = 'Đã có lỗi khi hiển thị trang. Mở Console để xem chi tiết.';

/** Tiny DOM helper. attrs: className, dataset, html (trusted static markup only),
 *  on<Event> handlers, boolean/string attributes; null/undefined/false are skipped.
 *  Children: strings, Nodes, arrays (flattened), null/false skipped. */
export function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'className') node.className = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key === 'html') node.innerHTML = value;
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else node.setAttribute(key, value === true ? '' : String(value));
  }
  const append = (child) => {
    if (Array.isArray(child)) child.forEach(append);
    else if (child !== null && child !== undefined && child !== false) {
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
  };
  children.forEach(append);
  return node;
}

/** Grey placeholder box; shows the image when the path resolves and the file loads. */
export function imageBox(path, alt, { className = '', fit = 'cover', loading = 'lazy' } = {}) {
  const box = el('div', {
    className: ['img-box', fit === 'contain' ? 'img-box--contain' : '', className].filter(Boolean).join(' '),
  });
  const src = resolveImage(path);
  if (src) {
    const img = el('img', { src, alt: alt || '', loading });
    img.addEventListener('error', () => img.remove());
    box.append(img);
  }
  return box;
}

/** Text that turns bold (or italic) on hover without a jump: two copies cross-fade (base.css
 *  .swap). The hovered ancestor needs the class "swap-host". style: 'bold' | 'italic'. */
export function swapText(text, style = 'bold', className = '') {
  return el(
    'span',
    { className: ['swap', `swap--${style}`, className].filter(Boolean).join(' ') },
    el('span', { className: 'swap__rest' }, text),
    el('span', { className: 'swap__hover', 'aria-hidden': 'true' }, text)
  );
}

const DOWNLOAD_ICON =
  '<svg width="24" height="24" viewBox="0 0 25 25" fill="none" aria-hidden="true" focusable="false">' +
  '<circle cx="12.5" cy="12.5" r="12" stroke="currentColor"/>' +
  '<path d="M13 6.12875C13 5.85261 12.7761 5.62875 12.5 5.62875C12.2239 5.62875 12 5.85261 12 6.12875L12.5 6.12875L13 6.12875ZM12.5 6.12875L12 6.12875L12 18.9451L12.5 18.9451L13 18.9451L13 6.12875L12.5 6.12875ZM12.1464 19.2986C12.3417 19.4939 12.6583 19.4939 12.8536 19.2986L16.0355 16.1166C16.2308 15.9214 16.2308 15.6048 16.0355 15.4095C15.8403 15.2143 15.5237 15.2143 15.3284 15.4095L12.5 18.238L9.67157 15.4095C9.47631 15.2143 9.15973 15.2143 8.96447 15.4095C8.7692 15.6048 8.7692 15.9214 8.96447 16.1166L12.1464 19.2986Z" fill="currentColor"/>' +
  '</svg>';

const MENU_ICON =
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' +
  '<path d="M3 7h18M3 12h18M3 17h18" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>';

// Diagonal arrow after each social link (Figma "Arrow 3": a 12.7px arrow turned -45deg in a 9px box).
const DIAGONAL_ARROW =
  '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" focusable="false">' +
  '<path d="M0.146447 9.14645C-0.0488155 9.34171 -0.0488155 9.65829 0.146447 9.85355C0.341709 10.0488 0.658291 10.0488 0.853553 9.85355L0.5 9.5L0.146447 9.14645ZM0.5 9.5L0.853553 9.85355L9.85355 0.853554L9.5 0.5L9.14645 0.146447L0.146447 9.14645L0.5 9.5ZM10 0.5C10 0.223858 9.77614 1.13817e-07 9.5 -1.2624e-08L5 3.87771e-07C4.72386 2.19184e-07 4.5 0.223858 4.5 0.5C4.5 0.776143 4.72386 1 5 1L9 1L9 5C9 5.27614 9.22386 5.5 9.5 5.5C9.77614 5.5 10 5.27614 10 5L10 0.5Z" fill="currentColor"/>' +
  '</svg>';

/** Social links as on the Contact page (Figma 4007:2363): NAME + diagonal arrow, one per line.
 *  Entries without a url render as plain text so Quỳnh Anh can fill them in later. */
export function renderSocial(social, className = '') {
  const items = (Array.isArray(social) ? social : []).filter((s) => s && s.name);
  if (!items.length) return null;
  return el(
    'ul',
    { className: ['social-list', className].filter(Boolean).join(' '), 'aria-label': 'Social' },
    items.map((s) => {
      const arrow = el('span', { className: 'social__arrow', 'aria-hidden': 'true', html: DIAGONAL_ARROW });
      const label = swapText(s.name, 'bold', 'social__name');
      const url = typeof s.url === 'string' ? s.url.trim() : '';
      return el(
        'li',
        null,
        url
          ? el('a', { className: 'social swap-host', href: url, target: '_blank', rel: 'noopener' }, label, arrow)
          : el('span', { className: 'social swap-host', 'data-nolink': '' }, label, arrow)
      );
    })
  );
}

const MENU = [
  { page: 'works', label: t('works'), href: 'works.html' },
  { page: 'about', label: t('about'), href: 'about.html' },
  { page: 'contact', label: t('contact'), href: 'about.html#contact' }, // About and Contact are one page
];

/** EN / VI in the top-right corner, next to Resume (Quỳnh Anh's request, Dec 15): menu size and colour,
 *  the current language bold black, the other one a link to this same page in that language (it is
 *  remembered for the rest of the visit, js/core/i18n.js), bold and orange on hover. */
function renderLangSwitch() {
  const items = LANGS.map((lang) => {
    const label = lang.toUpperCase();
    if (lang === LANG) return el('span', { className: 'lang-switch__item is-current', 'aria-current': 'true' }, label);
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    return el(
      'a',
      { className: 'lang-switch__item swap-host', href: url.pathname + url.search + url.hash, hreflang: lang, lang },
      swapText(label, 'bold')
    );
  });
  return el(
    'div',
    { className: 'lang-switch', role: 'group', 'aria-label': t('langLabel') },
    items[0],
    el('span', { className: 'lang-switch__sep', 'aria-hidden': 'true' }, '/'),
    items[1]
  );
}

/** Header: menu (left), "QA" logo (center), Resume download (right).
 *  It stays the same while scrolling (Quỳnh Anh's note, Nov 7: no swap at the end of a page). */
export function renderHeader(root, site, activePage) {
  if (!root) return;
  const s = site || {};
  root.classList.add('site-header');

  const nav = el(
    'nav',
    { className: 'site-header__nav', id: 'site-nav', 'aria-label': 'Menu chính' },
    MENU.map((item) =>
      el('a', { className: 'swap-host', href: item.href, 'aria-current': item.page === activePage ? 'page' : null }, swapText(item.label))
    )
  );

  const toggle = el('button', {
    className: 'site-header__toggle',
    type: 'button',
    'aria-label': 'Menu',
    'aria-expanded': 'false',
    'aria-controls': 'site-nav',
    html: MENU_ICON,
  });
  toggle.addEventListener('click', () => {
    const open = !root.classList.contains('is-menu-open');
    root.classList.toggle('is-menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  const logo = el(
    'a',
    { className: 'logo', href: 'index.html', 'aria-label': 'QA — trang chủ' },
    el('span', { className: 'logo__q', 'aria-hidden': 'true' }, 'Q'),
    el('span', { className: 'logo__a', 'aria-hidden': 'true' }, 'A')
  );

  const resumeHref = resolveImage(s.resume);
  const resume = resumeHref
    ? el(
        'a',
        /^https?:/i.test(resumeHref)
          ? { className: 'resume swap-host', href: resumeHref, target: '_blank', rel: 'noopener' } // a link (Google Drive): opens it in a new tab
          : { className: 'resume swap-host', href: resumeHref, download: true }, // a file of the site: downloads it
        el('span', { className: 'resume__icon', html: DOWNLOAD_ICON }),
        swapText(t('resume'), 'bold', 'resume__label')
      )
    : null;

  root.replaceChildren(
    el(
      'div',
      { className: 'site-header__bar page' },
      el('div', { className: 'site-header__left' }, toggle, nav),
      logo,
      // About + Contact page: while the contact section fills the screen, Resume gives way to the
      // social links, as in the Contact frame (Figma 4007:2348); about.js sets .is-contact
      el(
        'div',
        { className: 'site-header__right' },
        // EN / VI, then Resume (or, in the contact view, the social links) at the right edge, on one
        // line (Quỳnh Anh's note, Dec 15: the switch left of Resume, at the same place on every page)
        renderLangSwitch(),
        el(
          'div',
          { className: 'site-header__slot' },
          resume,
          activePage === 'about' ? renderSocial(s.social, 'site-header__social') : null
        )
      )
    )
  );
}

/** Replace #app with a centered Vietnamese message panel. */
export function renderFatal(message) {
  const app = document.getElementById('app');
  if (!app) return;
  app.replaceChildren(
    el(
      'section',
      { className: 'fatal', role: 'alert' },
      el(
        'div',
        { className: 'fatal__panel' },
        el('h1', { className: 'fatal__title' }, 'Không hiển thị được trang'),
        el('p', { className: 'fatal__message' }, message)
      )
    )
  );
}

/** Dismissible banner listing data warnings; nothing when the list is empty. */
export function renderWarnings(warnings) {
  document.querySelector('.warn-banner')?.remove();
  const list = Array.isArray(warnings) ? warnings.filter(Boolean) : [];
  if (!list.length) return;
  const banner = el(
    'div',
    { className: 'warn-banner', role: 'status' },
    el(
      'div',
      { className: 'warn-banner__inner' },
      el(
        'div',
        { className: 'warn-banner__body' },
        el('strong', null, 'Dữ liệu (data.json hoặc file dự án) có vấn đề nhỏ:'),
        el('ul', null, list.map((w) => el('li', null, w)))
      ),
      el('button', {
        className: 'warn-banner__close',
        type: 'button',
        'aria-label': 'Đóng thông báo',
        onClick: () => banner.remove(),
        html: '&times;',
      })
    )
  );
  document.body.prepend(banner);
}

/** Load + validate data, render header/banners, then hand control to the page.
 *  projects: true also loads every project file (projects/index.json, js/core/projects.js). */
export async function bootPage(page, render, { header = true, projects = false } = {}) {
  try {
    document.body.dataset.page = page;
    const raw = await loadData();
    const loaded = projects ? await loadProjects() : { projects: [], warnings: [] };
    // English or Vietnamese: each "x_vi" field takes the place of "x" on the Vietnamese site
    const { data, warnings } = validateData(localize({ ...raw, projects: loaded.projects }));
    if (header) renderHeader(document.getElementById('site-header'), data.site, page);
    renderWarnings([...loaded.warnings, ...warnings]);
    render(data, document.getElementById('app'));
  } catch (err) {
    if (err instanceof DataError) {
      renderFatal(err.userMessage);
    } else {
      console.error(err);
      renderFatal(GENERIC_ERROR);
    }
  }
}
