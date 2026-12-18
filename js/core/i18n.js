// English / Tiếng Việt (Quỳnh Anh's request, Dec 15).
//
// The site is written in English; every Vietnamese text sits next to its English one:
//   - in data.json and projects/*.json: a field with "_vi" after its name, e.g.
//     "intro": "Below are selected projects…",  "intro_vi": "Dưới đây là những dự án…"
//     (also "text_vi" / "runs_vi" on the text blocks of a project page);
//   - the fixed words of the pages (menu, buttons…): UI below.
// A field without its "_vi" twin stays in English on the Vietnamese site. So do the big display
// titles (Welcome to Art space of…, Works, About, Contact, More work, the ticker): their fonts
// have no Vietnamese accents, and Quỳnh Anh chose to keep them as in the Figma design.
//
// The language comes from ?lang=vi / ?lang=en in the address (that also remembers it), else the
// choice made earlier in this visit (this tab), else English: every new visit, phone or computer,
// starts in English and the visitor can switch to Vietnamese (Quỳnh Anh, Dec 18; until then the
// choice was kept on the device for good). No DOM work here apart from <html lang>.

const KEY = 'qa-lang';
export const LANGS = ['en', 'vi'];
// the visit's choice: sessionStorage, gone once the tab is closed
const store = () => window.sessionStorage;

function readLang() {
  let lang = null;
  try {
    lang = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(lang)) store().setItem(KEY, lang);
    else lang = store().getItem(KEY);
    localStorage.removeItem(KEY); // the choice kept on the device before Dec 18
  } catch {
    // private mode / no storage: English unless the address says otherwise
  }
  return LANGS.includes(lang) ? lang : 'en';
}

export const LANG = typeof location === 'undefined' ? 'en' : readLang();
if (typeof document !== 'undefined') document.documentElement.lang = LANG;

/** Switch language: remember it and reload the page in that language (same place in the page). */
export function setLang(lang) {
  if (!LANGS.includes(lang) || lang === LANG) return;
  try {
    store().setItem(KEY, lang);
  } catch {
    // no storage: the address below still carries it
  }
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  location.replace(url.toString());
}

/** A copy of data.json / a project file in the current language: on the Vietnamese site every
 *  "x_vi" replaces its "x"; the "_vi" fields themselves are dropped either way. */
export function localize(value, lang = LANG) {
  if (Array.isArray(value)) return value.map((v) => localize(v, lang));
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [key, v] of Object.entries(value)) {
    if (key.endsWith('_vi')) continue;
    const vi = value[`${key}_vi`];
    const useVi = lang === "vi" && vi !== undefined && vi !== null && vi !== "";
    out[key] = localize(useVi ? vi : v, lang);
    // the English text stays at hand (name_en ...) for the few places that keep English on both sites
    if (useVi && typeof v === "string") out[`${key}_en`] = v;
  }
  return out;
}

// The fixed words of the pages. Written for a Vietnamese reader, not word for word.
const UI = {
  // the header menu and Resume stay in English on both sites (Quỳnh Anh's note, Dec 15)
  works: { en: 'Works', vi: 'Works' },
  about: { en: 'About', vi: 'About' },
  contact: { en: 'Contact', vi: 'Contact' },
  resume: { en: 'Resume', vi: 'Resume' },
  langLabel: { en: 'Language', vi: 'Ngôn ngữ' },
  all: { en: 'All', vi: 'Tất cả' },
  processTitle: { en: 'Design Approach process', vi: 'Quy trình thiết kế' },
  worksLink: { en: 'Take a look at my work', vi: 'Xem các dự án của tôi' },
  contactLead: { en: "Let's start your project today. Drop me a line.", vi: 'Liên hệ qua email với tôi nhé!' },
  phoneLead: { en: 'Or send me a quick message', vi: 'Hoặc nhắn tin cho tôi' },
  textTo: { en: 'Send a text message to', vi: 'Nhắn tin tới số' },
  copyEmail: { en: 'Copy email', vi: 'Sao chép email' },
  copyPhone: { en: 'Copy phone number', vi: 'Sao chép số điện thoại' },
  copied: { en: 'Copied!', vi: 'Đã sao chép!' },
  rights: { en: 'All rights reserved', vi: 'All rights reserved' }, // the footer stays in English (Dec 15)
  available: { en: 'Available for work', vi: 'Available for work' },
  viewWorks: { en: 'View works', vi: 'Xem các dự án' },
  emptyCategory: { en: 'No projects in this category yet.', vi: 'Chưa có dự án nào trong mảng này.' },
  filterLabel: { en: 'Filter projects by category', vi: 'Lọc dự án theo mảng' },
  prevProject: { en: 'Previous projects', vi: 'Dự án trước' },
  nextProject: { en: 'Next projects', vi: 'Dự án tiếp theo' },
  photoOf: { en: 'Photo of', vi: 'Ảnh của' },
};

/** A fixed word of the page in the current language (the key itself if it is missing). */
export function t(key) {
  const entry = UI[key];
  return entry ? entry[LANG] || entry.en : key;
}
