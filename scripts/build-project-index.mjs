// Rebuild projects/index.json from the files in projects/.
// Every projects/<id>.json is a project, except index.json and files whose name starts with "_"
// (templates / drafts). Order: the file's "order" number, then the file name.
// Runs automatically on GitHub (.github/workflows/project-index.yml); locally: npm run index
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sortProjectIds, INDEX_FILE, PROJECTS_DIR } from '../js/core/projects.js';

const root = fileURLToPath(new URL('../', import.meta.url));

export function scanProjects(dir = `${root}${PROJECTS_DIR}`) {
  const entries = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith('.json') || name === 'index.json' || name.startsWith('_') || name.startsWith('.')) continue;
    const id = name.slice(0, -'.json'.length);
    let order;
    try {
      order = JSON.parse(readFileSync(`${dir}/${name}`, 'utf8')).order;
    } catch {
      // a file with a JSON mistake is still listed: the site then names it in its warning banner
    }
    entries.push({ id, order });
  }
  return sortProjectIds(entries);
}

export function indexContent(ids) {
  return `${JSON.stringify({ _note: 'Tự động tạo từ các file trong thư mục projects/. Không cần sửa tay.', projects: ids }, null, 2)}\n`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const ids = scanProjects();
  writeFileSync(`${root}${INDEX_FILE}`, indexContent(ids));
  console.log(`${INDEX_FILE}: ${ids.length} projects`);
}
