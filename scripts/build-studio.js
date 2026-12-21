/** Render React pages to portable static documents during the Node build. */
import { writeFile } from 'node:fs/promises';
import { renderPages } from '../studio/pages.js';
for (const [path, html] of Object.entries(renderPages())) await writeFile(new URL(`../${path}`, import.meta.url), html);
