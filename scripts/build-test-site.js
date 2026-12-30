/** Build a public-only, test-subdomain copy. Never package repository secrets. */
import { copyFile, lstat, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const pages = ['home', 'all-projects', 'privacy-policy', 'terms-of-service', 'legal-notice', 'cook', 'track', 'wait', 'worlds', 'studio', 'capabilities', 'links', 'labs-links', 'john-hizaki'];
// Explicit allowlist: add assets here deliberately, rather than exposing the repository.
export const publicFiles = Object.freeze([
  'index.html', 'style.css', 'script.js', 'favicon.ico', 'favicon-hizaki-rebrand.ico', 'site.webmanifest',
  ...pages.flatMap(page => [`${page}.html`, `${page}/index.html`]),
  ...['tailwind', 'studio', 'site-react', 'editorial', 'expansion', 'legal', 'music', 'link-hubs', 'cinematic'].map(name => `styles/${name}.css`),
  'js/site-app.js', 'js/studio-app.js', 'js/experience.js',
  ...['icon-512.png', 'icon-192.png', 'favicon-32.png', 'apple-touch-icon.png', 'hizaki-rebrand-icon-512.png', 'hizaki-rebrand-icon-192.png', 'hizaki-rebrand-favicon-32.png', 'hizaki-rebrand-apple-touch-icon.png', 'hizaki-rebrand-wide.png', 'john-hizaki-rebrand.png', 'Hizaki Labs wide 2.png', 'UNdervolt - Overclock.webp'].map(name => `images/${name}`),
  ...['outnow', 'outofpucket', 'uv-oc', 'out now'].flatMap(name => [
    `${name}/index.html`, `${name}/images/${name === 'outofpucket' ? 'outofpucket.png' : 'UNdervolt - Overclock.png'}`
  ])
]);

/** Destination must be an empty directory, so the build cannot erase user files. */
export async function buildTestSite(destination) {
  return buildPublicSite(destination, false);
}

/** Production must be explicitly selected; staging remains the default. */
export async function buildProductionSite(destination) {
  return buildPublicSite(destination, true);
}

async function buildPublicSite(destination, production) {
  await mkdir(destination, { recursive: true });
  if ((await readdir(destination)).length) throw new Error('Public-site destination must be empty.');
  for (const file of publicFiles) {
    const source = join(root, file);
    if (!(await lstat(source)).isFile()) throw new Error(`Missing regular public file: ${file}`);
    const target = join(destination, file);
    await mkdir(dirname(target), { recursive: true });
    if (file === 'index.html' && !production) {
      const html = await readFile(source, 'utf8');
      const form = /<form id="contact-form"[\s\S]*?<\/form>/g;
      if ([...html.matchAll(form)].length !== 1 || !html.includes('<meta name="robots" content="index, follow">')) throw new Error('Homepage markup changed; review test safety before deployment.');
      const safe = html.replace(form, '<p class="text-center font-semibold">The contact form is disabled on this test copy. Please use the live website to get in touch.</p>')
        .replace('<meta name="robots" content="index, follow">', '<meta name="robots" content="noindex, nofollow">');
      await writeFile(target, safe);
    } else await copyFile(source, target);
  }
  if (production) {
    // Production uses the checked-in crawl policy and sitemap.
    for (const file of ['robots.txt', 'sitemap.xml']) await copyFile(join(root, file), join(destination, file));
  } else {
    // Crawl directives are advisory, not access control. Restrict test access at the host if needed.
    await writeFile(join(destination, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // This fixed ignored directory is generated afresh; deployments never use the repository root.
  const target = join(root, 'build/afeeshost-test');
  await rm(target, { recursive: true, force: true });
  await buildTestSite(target);
  console.log('Built the test-only static site in build/afeeshost-test');
}
