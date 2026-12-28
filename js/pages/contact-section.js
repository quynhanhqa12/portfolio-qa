import { el, renderSocial, swapText } from '../ui/shell.js?v=20261228b';
import { formatHanoiTime, msUntilNextMinute } from '../core/clock.js';
import { t } from '../core/i18n.js?v=20261228b';

// the phone query of contact.css
const PHONE = window.matchMedia(
  '(max-width: 480px) and (hover: none), (max-width: 480px) and (pointer: coarse), (max-width: 480px) and (pointer: none)'
).matches;

const ILLUSTRATIONS = 'assets/illustrations/';

// Contact section (Figma 4007:2348), shown at the end of the About page: About and Contact are one
// scrolling page (Quỳnh Anh's note, Nov 7). It fills one screen under the sticky header; the
// header itself never changes, so the social links (top right of the Contact frame) sit in the
// section, level with the title.

// Line illustrations around the box (Figma 4007:2349, 4007:2384, 4007:2388). Each girl and the
// prop next to her (chat bubble, envelope) were one drawing in Figma; they are split so every
// piece turns orange and floats on its own (Quỳnh Anh's note, Nov 7). Each has an orange copy.
// Positions live in css/contact.css (.deco--<name>).
const ART = ['point-girl', 'bubble', 'think-girl', 'envelope', 'click'];

// The "scroll down" circle arrow (Figma "Group 1410104444", 50px).
// Copy icon (two overlapping rounded squares, line style as the other icons) and its "done" tick.
const COPY_ICON =
  '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<rect x="8.75" y="8.75" width="12" height="12" rx="2.5"/>' +
  '<path d="M15.25 8.75V5.75a2.5 2.5 0 0 0-2.5-2.5h-7a2.5 2.5 0 0 0-2.5 2.5v7a2.5 2.5 0 0 0 2.5 2.5h3"/>' +
  '</svg>';
const CHECK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M4.5 12.75l5 5 10-11"/>' +
  '</svg>';

/** Puts text on the clipboard (the async API on https; the old textarea way as a fallback). */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = el('textarea', { readonly: '', style: 'position:fixed;top:0;left:0;opacity:0' });
    area.value = text;
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

/** The copy icon with its "Copied!" bubble; the bubble is a polite live region for screen readers. */
function copyMark() {
  return el(
    'span',
    { className: 'copy-mark' },
    el('span', { className: 'copy-mark__icon copy-mark__icon--copy', html: COPY_ICON }),
    el('span', { className: 'copy-mark__icon copy-mark__icon--done', html: CHECK_ICON }),
    el('span', { className: 'copy-mark__tip', role: 'status', 'aria-live': 'polite' })
  );
}

/** Wires a control: a click copies the text, the icon turns into a tick and "Copied!" shows. */
function onCopy(control, text) {
  let timer = 0;
  control.addEventListener('click', async (event) => {
    event.preventDefault();
    if (!(await copyText(text))) return;
    const tip = control.querySelector('.copy-mark__tip');
    if (tip) tip.textContent = t('copied');
    control.classList.add('is-copied');
    clearTimeout(timer);
    timer = setTimeout(() => {
      control.classList.remove('is-copied');
      if (tip) tip.textContent = '';
    }, 1600);
  });
  return control;
}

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

function deco(name) {
  return el(
    'div',
    { className: `deco deco--${name}`, 'aria-hidden': 'true' },
    el(
      'div',
      { className: 'deco__art' },
      picture(`contact-${name}.svg`, 'deco__ink'),
      picture(`contact-${name}-orange.svg`, 'deco__accent')
    )
  );
}

function renderTitle() {
  return el(
    'h2',
    { className: 'title-initial contact__title' },
    el('span', { className: 'title-initial__cap' }, 'C'),
    el('span', { className: 'title-initial__rest' }, 'ontact')
  );
}

function renderStage(site) {
  // "… today. Drop me a line.": on phones the second sentence starts a new line (Dec 16)
  const [first, ...rest] = t('contactLead').split(/(?<=\.)\s+/);
  const lead = el(
    'span',
    { className: 'contact__lead' },
    rest.length ? [first, el("br", { className: "contact__br" }), ` ${rest.join(" ")}`] : first
  );
  const email = site.email
    ? el('span', { className: 'contact__email' }, el('span', { className: 'contact__address' }, site.email, copyMark()))
    : null;
  return el(
    'div',
    { className: 'contact__stage' },
    el('span', { className: 'contact__down', 'aria-hidden': 'true', html: DOWN_CIRCLE }),
    // Quynh Anh's note (Dec 15): the whole box copies the address, to paste into Gmail or Zalo;
    // hover turns its border, the address and the copy icon orange
    site.email
      ? onCopy(
          el('button', { className: 'contact__box', type: 'button', 'aria-label': `${t('copyEmail')} ${site.email}` }, lead, email),
          site.email
        )
      : el('div', { className: 'contact__box' }, lead),
    renderPhone(site.phone),
    el('div', { className: 'contact__art' }, ART.map(deco)),
    PHONE ? renderAvailable(site) : null
  );
}

/** Figma 5511:5588, under the box: "Or send me a quick message" and the phone number; the number
 *  floats up a little, turns bold and orange on hover (as the email box) and opens a new text message (sms:) to it. */
function renderPhone(phone) {
  const shown = typeof phone === 'string' ? phone.trim() : '';
  const digits = shown.replace(/[^\d+]/g, '');
  if (!digits) return null;
  // Vietnamese numbers start with 0 at home; +84 works from any phone
  const intl = digits.startsWith('+') ? digits : digits.startsWith('0') ? `+84${digits.slice(1)}` : digits;
  return el(
    'p',
    { className: 'contact__phone' },
    el('span', { className: 'contact__phone-lead' }, t('phoneLead')),
    el(
      'a',
      { className: 'contact__tel swap-host', href: `sms:${intl}`, 'aria-label': `${t('textTo')} ${shown}` },
      swapText(shown, 'bold')
    ),
    // copy icon after the number (Dec 15): the number as written, ready to paste into Zalo
    onCopy(
      el('button', { className: 'contact__copy-tel', type: 'button', 'aria-label': `${t('copyPhone')} ${shown}` }, copyMark()),
      shown
    )
  );
}

function renderFooter(site) {
  const clock = el('p', { className: 'contact__clock' });
  const tick = () => {
    const time = formatHanoiTime(new Date());
    clock.textContent = site.location ? `${site.location} — ${time}` : time;
  };
  tick();
  // Re-arm after every tick so the clock realigns with the minute boundary
  // (timers can fire early/late; sleeping laptops and throttled tabs shift the phase).
  const schedule = () =>
    setTimeout(() => {
      tick();
      schedule();
    }, msUntilNextMinute(Date.now()));
  schedule();

  return el(
    'footer',
    { className: 'contact__footer page' },
    // short, like taliacollis.com (Quỳnh Anh, Dec 21): "© 2026 Quynh Anh Vu", same type as before
    el('p', { className: 'contact__copy' }, `© ${new Date().getFullYear()} Quynh Anh Vu`),
    clock,
    PHONE ? null : renderAvailable(site) || el('div')
  );
}

/** "● Available for work": the footer's right end; on phones it stands above the social links,
 *  under the drawing (Quỳnh Anh, Dec 28). */
function renderAvailable(site) {
  if (site.availableForWork !== true) return null;
  return el('p', { className: 'contact__available' }, el('span', { 'aria-hidden': 'true' }, '●'), ` ${t('available')}`);
}

/** The whole contact section; id="contact" so the menu's Contact link lands here. */
export function renderContactSection(site) {
  const social = renderSocial(site.social, 'contact__social');
  // iOS Safari applies :active (the orange tap state of the social buttons, contact.css) only
  // when the element listens to touches
  social?.addEventListener('touchstart', () => {}, { passive: true });
  return el(
    'section',
    { className: 'contact', id: 'contact', 'aria-label': 'Contact' },
    // computer: the three soft glows of Figma 4007:2348 (Dec 17); hidden on phones and tablets
    el('div', { className: 'contact__glow', 'aria-hidden': 'true' }, ['a', 'b', 'c'].map((k) => el('span', { className: `glow glow--${k}` }))),
    social ? el('div', { className: 'contact__links page' }, social) : null,
    el('div', { className: 'contact__main' }, renderTitle(), renderStage(site)),
    renderFooter(site)
  );
}
