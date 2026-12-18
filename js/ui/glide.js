// Smooth scrolling to a section, the same in every browser (Quỳnh Anh's note: the About page's
// down arrow must glide, not jump).
//
// Why not just `scroll-behavior: smooth` + an anchor link: the pages are scaled with CSS zoom
// (js/fit.js), and browsers disagree about zoom — Chrome reports element positions in screen
// pixels, Safari (older WebKit zoom) in unzoomed page pixels — so the browser's own anchor jump can
// land in the wrong place or skip the animation. Here the target is measured and converted to
// scroll units first, then the page is animated frame by frame.

const DURATION_MS = 800;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2); // ease-in-out cubic
const PHONE = matchMedia('(max-width: 480px) and (hover: none), (max-width: 480px) and (pointer: coarse), (max-width: 480px) and (pointer: none)');

/** Phones: after landing, keep `target` in place for a moment while late pictures load above. */
let settleRun = 0;
function settle(target, n, run = ++settleRun) {
  if (run !== settleRun) return; // the visitor scrolled: the page is theirs
  const to = scrollTopFor(target);
  if (Math.abs(to - window.scrollY) >= 1) window.scrollTo({ top: to, behavior: 'instant' });
  if (n < 8) setTimeout(() => settle(target, n + 1, run), 120);
}

/** Scroll units per getBoundingClientRect unit (1 in Chrome, the zoom factor in Safari). */
function rectToScroll() {
  const root = document.documentElement;
  const rectHeight = root.getBoundingClientRect().height;
  return rectHeight > 0 ? root.scrollHeight / rectHeight : 1;
}

/** Scroll position that puts `target` right under the sticky header. */
export function scrollTopFor(target) {
  const k = rectToScroll();
  const header = document.getElementById('site-header');
  let headerBottom = header ? header.getBoundingClientRect().bottom : 0;
  // phones: a section's own scroll-margin-top wins (Contact tucks its top padding under the
  // header, so the title sits right below it and nothing of About shows; Dec 16)
  const margin = PHONE.matches ? parseFloat(getComputedStyle(target).scrollMarginTop) || 0 : 0;
  if (margin > 0) headerBottom = margin;
  const offset = (target.getBoundingClientRect().top - Math.max(0, headerBottom)) * k;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return Math.min(max, Math.max(0, window.scrollY + offset));
}

let frame = 0;

/** Glide to `target`; `instant` jumps (page arrival, reduced motion). */
export function glideTo(target, { instant = false } = {}) {
  if (!target) return;
  cancelAnimationFrame(frame);
  const to = scrollTopFor(target);
  const from = window.scrollY;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (instant || reduced || Math.abs(to - from) < 2) {
    window.scrollTo({ top: to, behavior: 'instant' });
    if (PHONE.matches) settle(target, 0);
    return;
  }
  const start = performance.now();
  // phones: pictures above load while the page glides and push the target down, so the aim is
  // measured again every frame and the glide lands on it (Quỳnh Anh's note, Dec 16). Computer unchanged.
  const track = PHONE.matches;
  let aim = to;
  const step = (now) => {
    const t = Math.min(1, (now - start) / DURATION_MS);
    if (track) aim = scrollTopFor(target);
    window.scrollTo({ top: from + (aim - from) * ease(t), behavior: 'instant' });
    if (t < 1) frame = requestAnimationFrame(step);
    else {
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      if (track) settle(target, 0);
    }
  };
  frame = requestAnimationFrame(step);
  // a wheel / touch from the visitor takes over at once
  // (a wheel the page has already taken for a glide of its own, the computer home page stepping
  // between Home and Works, Dec 18, does not)
  const stop = (event) => {
    if (event?.defaultPrevented) return;
    cancelAnimationFrame(frame);
    settleRun++;
    window.removeEventListener('wheel', stop);
    window.removeEventListener('touchstart', stop);
  };
  window.addEventListener('wheel', stop, { passive: true });
  window.addEventListener('touchstart', stop, { passive: true });
}

/** Make links to `#id` on this page glide instead of jumping. */
export function glideLinks(selector) {
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.(selector);
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const url = new URL(link.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return; // another page: normal navigation
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    history.replaceState(null, '', url.hash);
    glideTo(target);
  });
}
