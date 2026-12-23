/** Emit directory indexes for clean URLs on static hosts; keep .html aliases intact. */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const names = ['home','all-projects','privacy-policy','terms-of-service','legal-notice','cook','track','wait','worlds','studio','capabilities','links','labs-links','john-hizaki'];
for (const name of names) {
  const target = new URL(`../${name}/`, import.meta.url);
  await mkdir(target, {recursive:true});
  await writeFile(new URL('index.html', target), await readFile(new URL(`../${name}.html`, import.meta.url)));
}
