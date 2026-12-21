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
replaceBlock('<!-- catalog-fallback:start -->', '<!-- catalog-fallback:end -->', `                    <div class="work-grid work-fallback">\n${cards.slice(0, 6).join('\n')}\n                    </div>\n                    <details class="catalog-disclosure catalog-disclosure--dark"><summary>Show all projects</summary><div class="work-grid work-fallback">\n${cards.slice(6).join('\n')}\n                    </div></details>`);
const repos = repositoryNames.map(name => {
  if (!/^[A-Za-z0-9-]+$/.test(name)) throw new Error(`Invalid repository: ${name}`);
  return `                        <li><a href="https://github.com/Ajxrhaider/${name}" target="_blank" rel="noopener noreferrer">${name} ↗<span class="sr-only"> (opens in a new tab)</span></a></li>`;
});
replaceBlock('<!-- repositories:start -->', '<!-- repositories:end -->', `                    <ul class="repository-list">\n${repos.slice(0, 6).join('\n')}\n                    </ul>\n                    <details class="catalog-disclosure"><summary>Show all repositories</summary><ul class="repository-list">\n${repos.slice(6).join('\n')}\n                    </ul></details>`);
await writeFile(path, html);
