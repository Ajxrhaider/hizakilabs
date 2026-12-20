/** Regenerate the no-JavaScript link list from the canonical project data. */
import { readFile, writeFile } from 'node:fs/promises';
import { projects } from '../js/projects.js';
const path = new URL('../index.html', import.meta.url);
const html = await readFile(path, 'utf8');
const start = '<!-- catalog-fallback:start -->';
const end = '<!-- catalog-fallback:end -->';
if (!html.includes(start) || !html.includes(end)) throw new Error('Catalog fallback markers missing');
const list = projects.map(({ slug, url }) => {
  // Restrict generated attributes to the catalog's known HTTPS domain.
  if (!/^[a-z0-9-]+$/.test(slug) || url !== `https://${slug}.hizakilabs.com/`) throw new Error(`Invalid project URL: ${url}`);
  return `                        <li><a href="${url}" target="_blank" rel="noopener noreferrer">${slug}.hizakilabs.com <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a></li>`;
}).join('\n');
const fallback = `${start}\n                    <ul class="work-fallback">\n${list}\n                    </ul>\n                    ${end}`;
await writeFile(path, html.slice(0, html.indexOf(start)) + fallback + html.slice(html.indexOf(end) + end.length));
