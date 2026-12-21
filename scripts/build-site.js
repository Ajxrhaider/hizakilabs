/** Compile browser React and pre-render documents for Node and static hosts. */
import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
import { renderPages } from '../site/render.js';
await build({entryPoints:['site/client.js'],bundle:true,minify:true,format:'esm',platform:'browser',target:['es2020'],outfile:'js/site-app.js',define:{'process.env.NODE_ENV':'"production"'},legalComments:'inline'});
for (const [path, html] of Object.entries(renderPages())) await writeFile(new URL(`../${path}`, import.meta.url), html);
