/** Progressive enhancement for the shared portfolio/selected-work catalog. */
import { projects, filterProjects } from './projects.js?v=catalog-2026-12';

const grid = document.querySelector('#project-grid');
const search = document.querySelector('#project-search');
const count = document.querySelector('#project-count');
const filters = [...document.querySelectorAll('[data-range]')];
const views = [...document.querySelectorAll('[data-view]')];
const reset = document.querySelector('#project-reset');
const toggle = document.querySelector('#project-toggle');
const fallback = document.querySelector('#project-fallback');
const initialCount = 6;
let expanded = false;
let range = 'all';

function externalLink(url, label, accessibleLabel) {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = label;
  link.setAttribute('aria-label', `${accessibleLabel} (opens in a new tab)`);
  return link;
}

function render() {
  const matches = filterProjects(projects, search.value, range);
  const visible = expanded ? matches : matches.slice(0, initialCount);
  count.textContent = matches.length > visible.length
    ? `${visible.length} of ${matches.length} projects shown`
    : `${matches.length} ${matches.length === 1 ? 'project' : 'projects'} shown`;
  if (toggle) {
    toggle.hidden = matches.length <= initialCount;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Show fewer projects' : `Show all ${matches.length} projects`;
  }
  grid.replaceChildren();
  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'work-empty';
    empty.textContent = 'No projects match your search. Try another name or clear the filter.';
    grid.append(empty);
    return;
  }
  visible.forEach(project => {
    const card = document.createElement('article');
    card.className = 'work-card';
    const label = document.createElement('span');
    label.className = 'work-card__label';
    label.textContent = 'HIZAKI LABS / PROJECT';
    const title = document.createElement('h4');
    title.textContent = project.title;
    const description = document.createElement('p');
    description.textContent = project.description || 'Project details are awaiting verification.';
    const details = document.createElement('details');
    details.className = 'work-card__details';
    const summary = document.createElement('summary');
    summary.textContent = 'Project details';
    const address = document.createElement('p');
    address.textContent = project.url;
    details.append(summary, address);
    const links = document.createElement('div');
    links.className = 'work-card__links';
    const isRepository = project.url.startsWith('https://github.com/');
    links.append(externalLink(project.url, isRepository ? 'View repository ↗' : 'View project ↗', `View ${project.title}`));
    if (project.repository) links.append(externalLink(project.repository, 'GitHub ↗', `View ${project.title} on GitHub`));
    card.append(label, title, description, details, links);
    grid.append(card);
  });
}
if (grid && search && count) {
  document.querySelector('.work-toolbar').hidden = false;
  // Filtering always searches the entire catalog, then returns to the first page.
  search.addEventListener('input', () => { expanded = false; render(); });
  toggle?.addEventListener('click', () => { expanded = !expanded; render(); });
  reset?.addEventListener('click', () => {
    search.value = '';
    expanded = false;
    range = 'all';
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.range === 'all')));
    render();
    search.focus();
  });
  filters.forEach(button => button.addEventListener('click', () => {
    range = button.dataset.range;
    expanded = false;
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    render();
  }));
  views.forEach(button => button.addEventListener('click', () => {
    grid.classList.toggle('work-grid--list', button.dataset.view === 'list');
    views.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }));
  render();
  // Keep the server-rendered catalog until enhancement has completed successfully.
  if (fallback) fallback.hidden = true;
}
