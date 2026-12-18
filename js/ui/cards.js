// Project cards in a sideways row, shared by the Works page and the "More work" list at the end
// of each project page (styles: css/cards.css).
import { el, imageBox, swapText } from './shell.js?v=20261218b';
import { cardShape, formatMeta } from '../core/model.js';
import { projectUrl } from '../core/url.js';
import { t } from '../core/i18n.js?v=20261218b';

// Quỳnh Anh's note: no category name above the thumbnails.
// shape: square on Works and in "More work" (cardShape); "wide" / "landscape" are kept in cards.css.
export function renderCard(project, index, shape = cardShape(index)) {
  return el(
    'a',
    { className: 'card swap-host', href: projectUrl(project.id) },
    imageBox(project.cover, project.project || '', {
      className: `card__image card__image--${shape}`,
    }),
    // hover: the name turns italic (and orange), year / company bold, both cross-faded
    el('h3', { className: 'card__name' }, swapText(project.project || '', 'italic', 'swap--line')),
    el('p', { className: 'card__meta' }, swapText(formatMeta(project), 'bold', 'swap--line'))
  );
}

/** For a page without vertical scroll (Works): a plain mouse wheel over the row moves it sideways. */
export function scrollSidewaysOnWheel(row) {
  row.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return; // pinch, trackpad swipe
      if (row.scrollWidth <= row.clientWidth) return;
      // computer home page, Works under Home (Dec 18): once the page has scrolled down to Works, a
      // wheel upward goes back up to Home instead of moving the row
      if (event.deltaY < 0 && window.scrollY > 0) return;
      event.preventDefault();
      row.scrollLeft += event.deltaY;
    },
    { passive: false }
  );
}

// Figma 4007:2446: the 36px circle with the down arrow, turned to point sideways in CSS.
const ROW_ARROW =
  '<svg width="37.5" height="37.5" viewBox="0 0 37.5 37.5" fill="none" aria-hidden="true" focusable="false">' +
  '<circle cx="18.75" cy="18.75" r="18" stroke="currentColor" stroke-width="1.5"/>' +
  '<path d="M19.5 9.19531C19.5 8.7811 19.1642 8.44531 18.75 8.44531C18.3358 8.44531 18 8.7811 18 9.19531L18.75 9.19531L19.5 9.19531ZM18.75 9.19531L18 9.19531L18 28.4198L18.75 28.4198L19.5 28.4198L19.5 9.19531L18.75 9.19531ZM18.2197 28.9501C18.5126 29.243 18.9874 29.243 19.2803 28.9501L24.0533 24.1772C24.3462 23.8843 24.3462 23.4094 24.0533 23.1165C23.7604 22.8236 23.2855 22.8236 22.9926 23.1165L18.75 27.3591L14.5074 23.1165C14.2145 22.8236 13.7396 22.8236 13.4467 23.1165C13.1538 23.4094 13.1538 23.8843 13.4467 24.1772L18.2197 28.9501Z" fill="currentColor"/>' +
  '</svg>';

/** Prev / next on either side of the row, level with the middle of the pictures (Quỳnh Anh
 *  chose this layout, Nov 7: "phương án B"). The one that can't go further fades out. Each click
 *  pages the row by most of a view. */
export function renderArrows(row, wrap) {
  const button = (dir, label) =>
    el('button', { className: `row-nav__btn row-nav__btn--${dir}`, type: 'button', 'aria-label': label, html: ROW_ARROW });
  const prev = button('prev', t('prevProject'));
  const next = button('next', t('nextProject'));
  const page = (sign) => row.scrollBy({ left: sign * row.clientWidth * 0.9, behavior: 'smooth' });
  prev.addEventListener('click', () => page(-1));
  next.addEventListener('click', () => page(1));
  const nav = el('div', { className: 'row-nav' }, prev, next);

  // level with the middle of the first (square) picture; measured, because the card size depends
  // on the room the row gets. Rects are in screen pixels, styles in page pixels: divide by the
  // page zoom (js/fit.js), read off the wrapper's own size so any zoom implementation works.
  const place = () => {
    const image = row.querySelector('.card__image');
    if (!image || !wrap.offsetHeight) return;
    const box = wrap.getBoundingClientRect();
    const scale = box.height / wrap.offsetHeight || 1;
    const img = image.getBoundingClientRect();
    nav.style.setProperty('--nav-top', `${(img.top + img.height / 2 - box.top) / scale}px`);
  };

  const update = () => {
    const max = row.scrollWidth - row.clientWidth;
    const atEnd = row.scrollLeft >= max - 1;
    prev.disabled = row.scrollLeft <= 1;
    next.disabled = atEnd;
    nav.hidden = max <= 1; // everything fits: no arrows
    wrap.classList.toggle('is-end', atEnd); // the right-edge fade lifts off the last card
    place();
  };
  row.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(wrap);
  return { node: nav, update };
}
