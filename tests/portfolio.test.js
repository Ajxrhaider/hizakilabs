/** Catalog tests cover the unified selection, original domains and supplied repositories. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { projects, filterProjects, repositoryNames } from '../js/projects.js';

test('retains original domains and includes all real selected works exactly once', () => {
  const expected = 'why gcc ccai co cover ec reword ea fc if jb logic mp meals os pastt ri rw resumeaudit rgt rpt s17s sr te th tk wt xg'.split(' ').map(slug => `https://${slug}.hizakilabs.com/`);
  for (const url of expected) assert.ok(projects.some(project => project.url === url), url);
  for (const slug of ['bb', 'skillpath', 'autotest', 'trauma', 'resumeaudit']) assert.equal(projects.filter(project => project.slug === slug).length, 1);
  assert.equal(new Set(projects.map(project => project.url)).size, 32);
  assert.equal(projects.find(project => project.slug === 'skillpath').url, 'https://skillpathschools.com/');
  assert.ok(!projects.some(project => /svg\.hizakilabs\.com|github\.com\/Ajxrhaider\/SVG/i.test(`${project.url} ${project.repository || ''}`)));
  assert.equal(projects.find(project => project.slug === 'bb').repository, 'https://github.com/Ajxrhaider/Brick-Breaker');
  assert.ok(repositoryNames.includes('why-tho'));
  assert.equal(repositoryNames.length, 26);
  assert.equal(new Set(repositoryNames).size, 26);
});
test('search and alphabetical filters combine correctly', () => {
  assert.equal(filterProjects(projects, '', 'all').length, 32);
  assert.deepEqual(filterProjects(projects, 'resumeaudit', 'n-z').map(item => item.slug), ['resumeaudit']);
  assert.equal(filterProjects(projects, 'resumeaudit', 'a-m').length, 0);
  assert.deepEqual(filterProjects(projects, 'brick breaker', 'a-m').map(item => item.slug), ['bb']);
  assert.deepEqual(filterProjects(projects, '  GAME   github  ', 'n-z').map(item => item.slug), ['trauma']);
  assert.equal(filterProjects(projects, 'game nonexistent', 'all').length, 0);
  assert.equal(filterProjects(projects, '   ', 'all').length, 32);
  assert.equal(filterProjects(projects, 'not-a-project', 'all').length, 0);
});

// The initial document must not rely on CSS or disclosure support to limit cards.
test('static home contains six cards and the directory retains every project', async () => {
  const home = new JSDOM(await readFile(new URL('../index.html', import.meta.url), 'utf8')).window.document;
  const directory = new JSDOM(await readFile(new URL('../all-projects.html', import.meta.url), 'utf8')).window.document;
  assert.equal(home.querySelectorAll('#projects .work-card').length, 6);
  assert.equal(home.querySelector('#project-fallback a[href="/all-projects/"]').textContent, 'View all projects');
  assert.equal(directory.querySelectorAll('.work-card').length, projects.length);
});
