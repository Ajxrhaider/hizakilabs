/** Vercel serves only the curated static package; previews cannot submit real forms. */
import { rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildProductionSite, buildTestSite } from './build-test-site.js';

const root = fileURLToPath(new URL('../', import.meta.url));

/** Destination must be empty; unknown and preview environments default to the safe test package. */
export async function buildVercelSite(destination, environment) {
  if (environment === 'production') return buildProductionSite(destination);
  return buildTestSite(destination);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // This fixed generated directory is ignored by Git and never the repository root.
  const target = join(root, 'build/vercel');
  await rm(target, {recursive:true, force:true});
  await buildVercelSite(target, process.env.VERCEL_ENV);
  console.log(`Built curated ${process.env.VERCEL_ENV === 'production' ? 'production' : 'test'} package for Vercel.`);
}
