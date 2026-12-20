/** Progressive catalog interactions: no remote image or metadata dependencies. */
import { projects, filterProjects } from './projects.js';

const grid = document.querySelector('#project-grid');
const search = document.querySelector('#project-search');
const count = document.querySelector('#project-count');
const filters = [...document.querySelectorAll('[data-range]')];
const views = [...document.querySelectorAll('[data-view]')];
const reset = document.querySelector('#project-reset');
let range = 'all';

function render() {
  const matches = filterProjects(projects, search.value, range);
  count.textContent = `${matches.length} ${matches.length === 1 ? 'project' : 'projects'} shown`;
  grid.replaceChildren();
  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'work-empty';
    empty.textContent = 'No projects match your search. Try another name or clear the filter.';
    grid.append(empty);
    return;
  }
  matches.forEach((project, index) => {
    const card = document.createElement('article');
    card.className = 'work-card';
    const number = document.createElement('span');
    number.className = 'work-card__number';
    number.textContent = String(index + 1).padStart(2, '0');
    const label = document.createElement('span');
    label.className = 'work-card__label';
    label.textContent = 'HIZAKI LABS PROJECT';
    const title = document.createElement('h4');
    title.textContent = project.title;
    const address = document.createElement('p');
    address.textContent = `${project.slug}.hizakilabs.com`;
    const link = document.createElement('a');
    link.href = project.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `Visit ${project.slug}.hizakilabs.com (opens in a new tab)`);
    link.textContent = 'Visit project ↗';
    const details = document.createElement('details');
    details.className = 'work-card__details';
    const summary = document.createElement('summary');
    summary.textContent = 'Project details';
    const note = document.createElement('p');
    note.textContent = 'Project name and description are awaiting verification. Open the project to learn more.';
    details.append(summary, note);
    card.append(number, label, title, address, details, link);
    grid.append(card);
  });
}
if (grid && search && count) {
  document.querySelector('.work-toolbar').hidden = false;
  search.addEventListener('input', render);
  reset?.addEventListener('click', () => {
    search.value = '';
    range = 'all';
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.range === 'all')));
    render();
    search.focus();
  });
  filters.forEach(button => button.addEventListener('click', () => {
    range = button.dataset.range;
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    render();
  }));
  views.forEach(button => button.addEventListener('click', () => {
    grid.classList.toggle('work-grid--list', button.dataset.view === 'list');
    views.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }));
  render();
}
