/** Bundle browser React and render portable fallback documents from the same components. */
import { writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { renderPages } from '../studio/render.js';

await build({ entryPoints: ['studio/client.js'], bundle: true, minify: true, format: 'esm', platform: 'browser', target: ['es2020'], outfile: 'js/studio-app.js', define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'inline' });
for (const [path, html] of Object.entries(renderPages())) await writeFile(new URL(`../${path}`, import.meta.url), html);
