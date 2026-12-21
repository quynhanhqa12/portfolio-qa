// Even justified paragraphs (Quỳnh Anh, Dec 18). Body text is justified on every page, web and
// phones. The browser fills each line as full as it can and only then stretches its spaces, so
// in a narrow column (no word is ever broken with a hyphen, as she asked) a line that cannot take
// the next long word ends up with spaces two or three times too wide. Here the line breaks of
// each paragraph are chosen together, the way a layout program does it: among every way to break
// the paragraph into lines, the one whose spaces stay closest to a normal space on every line,
// with no word alone on the last line. Each line is then laid out justified edge to edge. Letter
// spacing and the words themselves are never touched. The original text is kept and laid out
// again whenever the paragraph's width changes or a font arrives.

const SELECTOR = ['.about__bio p', '.works__intro', '.pband__text--para', '.pflow__text', '.pm__text--para'].join(',');

const EVEN = 1.45; // spaces at most this many times a normal space (and no tighter than its inverse)
const CUTS = [0, 0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08]; // narrower measures tried, of the width
const TIGHT = 0.85; // a space may shrink to 85% of normal on a line, no further
const DASH = /[\u2014\u2013]/;
const SPACE = /[  \t\n]/;

/** The words of a paragraph, each with where it starts and ends in the DOM and its width, and the
 *  number of line breaks written after it (Figma line breaks, kept where white-space shows them). */
function words(p, keepBreaks, scale) {
  const out = [];
  const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
  let cur = null;
  let lastNode = null;
  let lastEnd = 0;
  let joined = false; // the next word follows a dash with no space: a place to break, not a space
  let glued = false;
  while (walk.nextNode()) {
    const node = walk.currentNode;
    const text = node.data;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (SPACE.test(ch)) {
        if (cur) {
          cur.endNode = lastNode;
          cur.endOff = lastEnd;
          out.push(cur);
          cur = null;
        }
        joined = false;
        glued = ch === '\u00a0'; // a no-break space: the next word stays on this line
        if (ch === '\n' && keepBreaks && out.length) out[out.length - 1].breaks += 1;
      } else {
        if (!cur) cur = { startNode: node, startOff: i, breaks: 0, joined, glued };
        glued = false;
        joined = false;
        lastNode = node;
        lastEnd = i + 1;
        // a line may end after a dash (em or en) that has no space after it, as the browser does;
        // never after a hyphen, which would break a word (she asked for none)
        if (DASH.test(ch) && i + 1 < text.length && !SPACE.test(text[i + 1])) {
          cur.endNode = node;
          cur.endOff = i + 1;
          out.push(cur);
          cur = null;
          joined = true;
        }
      }
    }
  }
  if (cur) {
    cur.endNode = lastNode;
    cur.endOff = lastEnd;
    out.push(cur);
  }
  // the phone pages keep the last three words together (project.js glueTail): the line breaking
  // here keeps the last line from holding one word, so those are plain spaces again
  if (p.closest('.pm')) for (const w of out.slice(-2)) w.glued = false;
  const range = document.createRange();
  for (const w of out) {
    range.setStart(w.startNode, w.startOff);
    range.setEnd(w.endNode, w.endOff);
    let width = 0;
    for (const r of range.getClientRects()) width += r.width;
    w.width = width / scale;
    w.text = range.toString();
  }
  return out;
}

// breaks that read well (Quỳnh Anh, Dec 18: "cắt xuống dòng tách phải hợp lí về ý nghĩa"): a line
// should not end on a word that leads into the next one (an article, a preposition, a conjunction,
// "của", "và", "các" …); after a comma, a full stop or a dash is the best place to go to the next line
const LEADS = new Set(
  ('a an the of to and or but nor with for in on at by from into onto as than that this these those its their our your his her my ' +
    'is are was were be been who which while so if via per each every both such ' +
    'của và các những với cho trong một là để mà thì như được có từ theo về khi này nên hay hoặc cùng tại bởi vì do trên dưới sự việc')
    .split(' ')
);
const bare = (text) => text.toLowerCase().replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '');
function breakCost(last, next) {
  if (/[,.;:!?\u2014\u2013)”"]$/.test(last.text)) return 0;
  let c = 2; // in the middle of a phrase
  if (LEADS.has(bare(last.text))) c += 10; // "… the" \n "app": the reader is left hanging
  if (next && /^[A-ZĐ]/.test(next.text) && /^[A-ZĐ]/.test(last.text)) c += 10; // a name split in two (Lunar \n New Year)
  return c;
}

/** Line breaks for one run of words (between written line breaks): the set whose stretched
 *  spaces stay closest to normal, the widest one counting most; no single word on the last line
 *  when it can be helped. Returns the index of the first word of each line. */
function breakLines(ws, width, space, glue = true) {
  const n = ws.length;
  const cost = new Array(n + 1).fill(Infinity);
  const from = new Array(n + 1).fill(0);
  cost[0] = 0;
  for (let j = 1; j <= n; j++) {
    let sum = 0;
    let gaps = 0;
    for (let i = j - 1; i >= 0; i--) {
      sum += ws[i].width;
      if (i < j - 1 && !ws[i + 1].joined) gaps += 1; // a space between word i and the next
      // a line fits when its spaces need not shrink below TIGHT of a normal space
      if (sum + gaps * space * TIGHT > width + 0.5 && gaps > 0) break; // (a lone long word may)
      let c;
      if (j === n) {
        // the last line keeps normal spaces, so it must fit as it is; one word alone is poor
        if (sum + gaps * space > width + 0.5) continue;
        c = gaps === 0 && i > 0 ? 400 : 0;
      } else if (gaps === 0) {
        c = 1e6; // a single word cannot be justified
      } else {
        const ratio = (width - sum) / (gaps * space); // how wide each space becomes
        c = (Math.max(ratio, 1 / ratio) - 1) ** 3 * 100;
        c += breakCost(ws[j - 1], ws[j]);
        if (glue && ws[j].glued) c += 1000; // inside "app icon", "Lunar New Year" …: only when nothing else will do
      }
      if (cost[i] + c < cost[j]) {
        cost[j] = cost[i] + c;
        from[j] = i;
      }
    }
  }
  const starts = [];
  for (let j = n; j > 0; j = from[j]) starts.unshift(from[j]);
  return starts;
}

// a desktop paragraph centred on the page (on the pictures around it), not set in a column beside one
function isCentred(p) {
  if (!p.classList.contains('pband__text--para') || p.closest('.pm')) return false;
  const box = p.getBoundingClientRect();
  const page = p.closest('.pband')?.getBoundingClientRect();
  return !!page && Math.abs(box.left + box.width / 2 - (page.left + page.width / 2)) < page.width * 0.03;
}

const originals = new WeakMap();

function prepare(p) {
  if (!p.isConnected) return null;
  // start again from the paragraph as written
  if (originals.has(p)) p.replaceChildren(...originals.get(p).map((node) => node.cloneNode(true)));
  // no-break spaces stay: they mark words that belong together ("app icon"), see words()
  else originals.set(p, [...p.childNodes].map((node) => node.cloneNode(true)));
  delete p.dataset.justify;
  if (!p.getClientRects().length) return null;
  const cs = getComputedStyle(p);
  if (cs.textAlign !== 'justify') return null;

  p.style.paddingRight = '';
  p.style.paddingLeft = '';
  const full = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  // a normal space in this paragraph's own font, measured in place ("x x" less "xx")
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;word-spacing:inherit;letter-spacing:inherit';
  probe.textContent = 'x x';
  p.append(probe);
  // on screen sizes include any transform (a reveal animation that scales the page in): undone here
  const scale = p.getBoundingClientRect().width / p.offsetWidth || 1;
  const withSpace = probe.getBoundingClientRect().width;
  probe.textContent = 'xx';
  const space = (withSpace - probe.getBoundingClientRect().width) / scale;
  probe.remove();
  const keepBreaks = /pre/.test(cs.whiteSpace);
  const all = words(p, keepBreaks, scale);
  if (all.length < 2 || full <= 0 || space <= 0) return null;

  // runs of words between written line breaks, each broken into lines; returns the lines and
  // how even they came out: the widest (or tightest) space, in normal spaces
  const plan = (width) => {
    const lines = [];
    let start = 0;
    for (let k = 0; k < all.length; k++) {
      if (all[k].breaks === 0 && k < all.length - 1) continue;
      const run = all.slice(start, k + 1);
      const starts = breakLines(run, width, space);
      starts.forEach((s, idx) => {
        const end = idx + 1 < starts.length ? starts[idx + 1] - 1 : run.length - 1;
        const isLast = idx === starts.length - 1;
        let sum = 0;
        let gaps = 0;
        for (let w = s; w <= end; w++) {
          sum += run[w].width;
          if (w > s && !run[w].joined) gaps += 1;
        }
        lines.push({
          first: all[start + s],
          last: all[start + end],
          gaps,
          sum,
          justify: !isLast,
          blankAfter: isLast ? Math.max(0, all[k].breaks - 1) : 0,
        });
      });
      start = k + 1;
    }
    let worst = 1;
    for (const line of lines) {
      if (line.gaps < 1) continue;
      if (!line.justify) {
        if (line.sum + line.gaps * space > width + 0.5) worst = Math.max(worst, 9); // overflows
        continue;
      }
      const ratio = (width - line.sum) / (line.gaps * space);
      line.ratio = ratio;
      worst = Math.max(worst, ratio, 1 / ratio);
    }
    const lone = lines.some((line, i) => !line.justify && line.gaps === 0 && line.first === line.last && i > 0 && lines[i - 1].justify);
    return { lines, worst, lone };
  };

  return { p, cs, full, space, plan };
}

// the full width first; when its spaces cannot be kept even, a slightly narrower measure (she
// allowed scaling the width), the least narrowing that does it; when none gets there, the most
// even one, each 1% of narrowing counting as a tenth of a space so that nothing is narrowed for
// little. Several paragraphs of one block (the About bio) share one measure: judged together, by
// the least even of them, so their edges stay in line (Quỳnh Anh, Dec 21)
function pick(ctxs, cuts = CUTS) {
  const score = (t, cut) => t.worst + (t.lone ? 1 : 0) + cut * 10;
  let best = null;
  for (const cut of cuts) {
    const plans = ctxs.map((c) => c.plan(c.full * (1 - cut)));
    const tried = { plans, cut, worst: Math.max(...plans.map((t) => t.worst)), lone: plans.some((t) => t.lone) };
    if (tried.worst <= EVEN && !tried.lone) return tried;
    if (!best || score(tried, cut) < score(best, best.cut)) best = tried;
  }
  return best;
}

// phones: the bio's paragraphs sit apart, between rows of drawings: each is laid out on its own
const PHONE = matchMedia('(max-width: 480px) and (hover: none), (max-width: 480px) and (pointer: coarse), (max-width: 480px) and (pointer: none)');

function layout(p) {
  const bio = PHONE.matches ? null : p.closest('.about__bio');
  const ctxs = (bio ? [...bio.querySelectorAll('p')] : [p]).map(prepare).filter(Boolean);
  if (!ctxs.length) return;
  const best = pick(ctxs);
  ctxs.forEach((c, i) => apply(c, best.plans[i], best.cut, bio ? true : isCentred(c.p)));
}

function apply({ p, cs, full, space }, best, bestCut, centred) {
  const { lines, worst } = best;
  if (bestCut) {
    // a narrower measure keeps a centred paragraph centred (Quỳnh Anh, Dec 18: the first paragraph of
    // every project sits on the centre of the picture above it, and so do the Tet 2026 ones below
    // the pictures): the space is shared by both sides; a paragraph in a column keeps its left edge
    const cut = full * bestCut;
    if (centred) {
      p.style.paddingLeft = `${parseFloat(cs.paddingLeft) + cut / 2}px`;
      p.style.paddingRight = `${parseFloat(cs.paddingRight) + cut / 2}px`;
    } else p.style.paddingRight = `${parseFloat(cs.paddingRight) + cut}px`;
  }

  // each line in a block of its own, justified edge to edge (the last line of a run left as is);
  // a copy of the words of the line, bold and links included, then the paragraph is rebuilt
  const range = document.createRange();
  const boxes = [];
  for (const line of lines) {
    range.setStart(line.first.startNode, line.first.startOff);
    range.setEnd(line.last.endNode, line.last.endOff);
    const box = document.createElement('span');
    box.className = 'jline';
    box.style.cssText = `display:block;white-space:nowrap;text-align:justify;text-align-last:${line.justify && line.gaps > 0 ? 'justify' : 'auto'}`;
    // justifying only ever widens spaces: a line set a little tight gets them narrowed here
    if (line.ratio < 1) box.style.wordSpacing = `${((line.ratio - 1) * space - 0.1).toFixed(2)}px`;
    // a line wholly inside one bold run (or link) copies as bare text: the elements round it, up to
    // the paragraph, are put back round the copy (Dec 21: the Vietnamese About bio lost its bold)
    let copy = range.cloneContents();
    let up = range.commonAncestorContainer;
    if (up.nodeType === Node.TEXT_NODE) up = up.parentNode;
    while (up && up !== p) {
      const wrap = up.cloneNode(false);
      wrap.append(copy);
      copy = wrap;
      up = up.parentNode;
    }
    box.append(copy);
    // a space at the end (hidden, as at the end of any line) so copied text and screen readers keep
    // the words of two lines apart
    if (line !== lines[lines.length - 1]) box.append(' ');
    boxes.push(box);
    for (let b = 0; b < line.blankAfter; b++) {
      const blank = document.createElement('span');
      blank.className = 'jline';
      blank.style.cssText = 'display:block;height:1lh';
      boxes.push(blank);
    }
  }
  p.replaceChildren(...boxes);
  p.dataset.justify = worst.toFixed(2);
}

// the border box: laying the text out again does not change its width, so no loop
const widths = new WeakMap();
const resized = new ResizeObserver((entries) => {
  for (const entry of entries) {
    const w = Math.round(entry.borderBoxSize?.[0]?.inlineSize ?? entry.target.getBoundingClientRect().width);
    if (widths.get(entry.target) === w) continue;
    widths.set(entry.target, w);
    layout(entry.target);
  }
});

const seen = new WeakSet();
function scan() {
  document.querySelectorAll(SELECTOR).forEach((p) => {
    if (seen.has(p)) return;
    seen.add(p);
    resized.observe(p, { box: 'border-box' }); // fires once on observe: the first layout
  });
}

let pending = false;
new MutationObserver(() => {
  if (pending) return;
  pending = true;
  setTimeout(() => {
    pending = false;
    scan();
  });
}).observe(document.documentElement, { childList: true, subtree: true });

// a font arriving changes every word's width without changing the box: lay out again
const relayoutAll = () => document.querySelectorAll(SELECTOR).forEach(layout);
document.fonts?.ready.then(relayoutAll);
document.fonts?.addEventListener('loadingdone', relayoutAll);
scan();
