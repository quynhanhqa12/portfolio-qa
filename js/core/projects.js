// Projects live one per file: projects/<id>.json (the file name is the project id).
// projects/index.json lists them in display order; it is rebuilt automatically by
// scripts/build-project-index.mjs (a GitHub Action runs it on every push that touches projects/),
// so adding, editing or removing a project file is all it takes. No DOM here (unit-tested).
import { parseJson, jsonErrorMessageVi } from './json-error.js';

export const PROJECTS_DIR = 'projects';
export const INDEX_FILE = `${PROJECTS_DIR}/index.json`;

/** Display order: a numeric "order" first (smallest first), then the file name. */
export function sortProjectIds(entries) {
  const key = (e) => (typeof e.order === 'number' && Number.isFinite(e.order) ? e.order : Infinity);
  return entries
    .slice()
    .sort((a, b) => key(a) - key(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((e) => e.id);
}

/** One project file as the pages use it: id from the file name; "project" is the card name. */
export function projectFromFile(id, file) {
  const src = file && typeof file === 'object' && !Array.isArray(file) ? file : {};
  const name = [src.name, src.title, src.project].find((v) => typeof v === 'string' && v.trim());
  // the Vietnamese card name (name_vi), picked up by localize() on the Vietnamese site
  const nameVi = [src.name_vi, src.title_vi, src.project_vi].find((v) => typeof v === "string" && v.trim());
  return { ...src, id, project: name ? name.trim() : id, ...(nameVi ? { project_vi: nameVi.trim() } : {}) };
}

async function fetchJson(fetchFn, url) {
  const response = await fetchFn(url, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Không tải được file ${url} (mã lỗi ${response.status}).`);
  const result = parseJson(await response.text());
  if (!result.ok) throw new Error(`File ${url}: ${jsonErrorMessageVi(result)}`);
  return result.data;
}

/** Load the list, then every project file. A file that is missing or not valid JSON is skipped
 *  with a warning (shown at the top of the page) so the other projects still show. */
export async function loadProjects(fetchFn = (...args) => globalThis.fetch(...args)) {
  const warnings = [];
  let ids = [];
  try {
    const index = await fetchJson(fetchFn, INDEX_FILE);
    ids = (Array.isArray(index?.projects) ? index.projects : []).filter((id) => typeof id === 'string' && id);
  } catch (err) {
    warnings.push(`Không đọc được danh sách dự án (${INDEX_FILE}). ${err.message}`);
    return { projects: [], warnings };
  }
  const results = await Promise.allSettled(ids.map((id) => fetchJson(fetchFn, `${PROJECTS_DIR}/${id}.json`)));
  const projects = [];
  results.forEach((result, i) => {
    if (result.status === 'fulfilled') projects.push(projectFromFile(ids[i], result.value));
    else warnings.push(`Đã bỏ qua dự án "${ids[i]}": ${result.reason.message.replace(/^Không tải được file /, 'không tải được file ')}`);
  });
  return { projects, warnings };
}

/** "More work" at the end of a project: every other project, starting with the one after `id`
 *  and wrapping round to the start of the list. */
export function projectsAfter(projects, id) {
  const list = Array.isArray(projects) ? projects : [];
  const i = list.findIndex((p) => p.id === id);
  if (i < 0) return [];
  return [...list.slice(i + 1), ...list.slice(0, i)];
}
