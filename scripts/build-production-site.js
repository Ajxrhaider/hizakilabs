/** Build the production public allowlist locally; this script never deploys it. */
import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildProductionSite } from './build-test-site.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const target = join(root, 'build/afeeshost-production');
await rm(target, {recursive: true, force: true});
await buildProductionSite(target);
console.log('Built production public files in build/afeeshost-production; nothing was deployed.');
