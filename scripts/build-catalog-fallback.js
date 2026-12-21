/** Generate accessible no-JS project cards and the supplied repository directory. */
import { readFile, writeFile } from 'node:fs/promises';
import { projects, repositoryNames } from '../js/projects.js';
const path = new URL('../index.html', import.meta.url);
let html = await readFile(path, 'utf8');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
function replaceBlock(start, end, content) {
  const from = html.indexOf(start), to = html.indexOf(end);
  if (from < 0 || to < from) throw new Error(`Missing markers: ${start}`);
  html = html.slice(0, from) + `${start}\n${content}\n                    ${end}` + html.slice(to + end.length);
}
const cards = projects.map(project => {
  const url = new URL(project.url);
  if (url.protocol !== 'https:' || !(/^[a-z0-9-]+\.hizakilabs\.com$/.test(url.hostname) || url.hostname === 'github.com')) throw new Error(`Invalid URL: ${project.url}`);
  if (project.repository && !/^https:\/\/github\.com\/Ajxrhaider\/[A-Za-z0-9-]+$/.test(project.repository)) throw new Error(`Invalid repository URL: ${project.repository}`);
  const repo = project.repository ? ` <a href="${escape(project.repository)}" target="_blank" rel="noopener noreferrer">GitHub ↗<span class="sr-only"> (opens in a new tab)</span></a>` : '';
  return `                        <article class="work-card"><span class="work-card__label">HIZAKI LABS / PROJECT</span><h4>${escape(project.title)}</h4><p>${escape(project.description || 'Project details are awaiting verification.')}</p><div class="work-card__links"><a href="${escape(project.url)}" target="_blank" rel="noopener noreferrer">${url.hostname === 'github.com' ? 'View repository' : 'View project'} ↗<span class="sr-only"> (opens in a new tab)</span></a>${repo}</div></article>`;
});
// Native disclosures preserve access to every link when JavaScript is disabled.
replaceBlock('<!-- catalog-fallback:start -->', '<!-- catalog-fallback:end -->', `                    <div class="work-grid work-fallback">\n${cards.slice(0, 6).join('\n')}\n                    </div>\n                    <a class="catalog-toggle catalog-toggle--dark" href="all-projects.html">View all projects</a>`);
const repos = repositoryNames.map(name => {
  if (!/^[A-Za-z0-9-]+$/.test(name)) throw new Error(`Invalid repository: ${name}`);
  return `                        <li><a href="https://github.com/Ajxrhaider/${name}" target="_blank" rel="noopener noreferrer">${name} ↗<span class="sr-only"> (opens in a new tab)</span></a></li>`;
});
replaceBlock('<!-- repositories:start -->', '<!-- repositories:end -->', `                    <ul class="repository-list">\n${repos.slice(0, 8).join('\n')}\n                    </ul>\n                    <details class="catalog-disclosure"><summary>Show all repositories</summary><ul class="repository-list">\n${repos.slice(8).join('\n')}\n                    </ul></details>`);
await writeFile(path, html);

// A separate static directory keeps the initial HTML to six cards even without CSS or JS.
const directory = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Browse all Hizaki Labs projects.">
  <title>All projects | Hizaki Labs</title>
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="styles/studio.css?v=catalog-2026-12">
</head>
<body>
  <header class="directory-header"><a href="index.html#portfolio">← Back to Hizaki Labs</a></header>
  <main class="directory-main work-index">
    <p class="work-kicker">HIZAKI LABS / SELECTED WORK</p>
    <h1>All projects</h1>
    <p>Browse the complete project directory.</p>
    <div class="work-grid work-fallback">
${cards.join('\n')}
    </div>
  </main>
</body>
</html>
`;
await writeFile(new URL('../all-projects.html', import.meta.url), directory);
