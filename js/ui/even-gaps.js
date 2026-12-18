// Even space above and below the texts between pictures (Quỳnh Anh, Dec 18: "khoảng cách giữa
// ảnh - text - ảnh phải bằng nhau ở tất cả dự án"). On the computer layout a project page places
// every block at its Figma position, but a paragraph's height depends on the language and on how
// its lines break, so the space left above it and the space left below it differ (17px above,
// 119px below the first paragraph of Tendoo Icons). For each body paragraph that sits between
// pictures (not beside one, not on one), this measures the free space above and below it and
// moves it down or up so that both are the same. Nothing else moves. Phones stack their blocks
// with even margins in css/project.css and are left alone here.

const TEXTS = '.pband__text--para';
// what a paragraph keeps its distance from: the pictures and labels of the bands, the other texts
const OBSTACLES = '.pband__art .pblock, .pband__text, .pband__link';

const shifts = new WeakMap(); // the shift applied to each paragraph, in CSS px

function visible(node) {
  return node.getClientRects().length > 0;
}

function even() {
  const texts = [...document.querySelectorAll(TEXTS)].filter((t) => visible(t) && !t.closest('.pm'));
  if (!texts.length) return;
  const obstacles = [...document.querySelectorAll(OBSTACLES)].filter(visible);
  for (const text of texts) {
    const shift = shifts.get(text) || 0;
    const box = text.getBoundingClientRect();
    const scale = box.width / text.offsetWidth || 1; // on screen px per CSS px (a scaled preview)
    // where the paragraph sits without the shift
    const top = box.top - shift * scale;
    const bottom = box.bottom - shift * scale;
    let above = -Infinity;
    let below = Infinity;
    let beside = false;
    for (const other of obstacles) {
      if (other === text || text.contains(other) || other.contains(text)) continue;
      const r = other.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const otherShift = (shifts.get(other) || 0) * scale;
      const oTop = r.top - otherShift;
      const oBottom = r.bottom - otherShift;
      if (r.left >= box.right - 4 || r.right <= box.left + 4) {
        // not over or under it: beside it at the same height means a text in a column
        if (oTop < bottom - 4 && oBottom > top + 4 && other.matches('.pband__art .pblock')) beside = true;
        continue;
      }
      if (oBottom <= top + 4) above = Math.max(above, oBottom);
      else if (oTop >= bottom - 4) below = Math.min(below, oTop);
      else beside = true; // on a picture or a panel: keeps its place
    }
    let next = 0;
    if (!beside && above > -Infinity && below < Infinity) {
      next = ((below - bottom) - (top - above)) / 2 / scale;
      if (Math.abs(next) < 0.5) next = 0;
    }
    if (next !== shift) {
      shifts.set(text, next);
      text.style.translate = next ? `0 ${next.toFixed(1)}px` : '';
    }
  }
}

let timer = 0;
function soon() {
  clearTimeout(timer);
  timer = setTimeout(even, 60);
}

// a paragraph's height changes when its lines are laid out again (js/ui/justify.js, a font
// arriving, the language): measure again; moving it does not change its size, so no loop
const sized = new ResizeObserver(soon);
const seen = new WeakSet();
new MutationObserver(() => {
  document.querySelectorAll(TEXTS).forEach((text) => {
    if (seen.has(text)) return;
    seen.add(text);
    sized.observe(text);
  });
  soon();
}).observe(document.documentElement, { childList: true, subtree: true });
addEventListener('resize', soon);
addEventListener('load', soon);
document.fonts?.ready.then(soon);
