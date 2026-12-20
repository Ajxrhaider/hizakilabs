/** Catalog regression tests prevent omissions, duplicates and unsafe link drift. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projects, filterProjects } from '../js/projects.js';

test('contains the 28 requested unique HTTPS project URLs', () => {
  const expected = 'why gcc ccai co cover ec reword ea fc if jb logic mp meals os pastt ri rw resumeaudit rgt rpt s17s sr te th tk wt xg'.split(' ').map(slug => `https://${slug}.hizakilabs.com/`).sort();
  assert.deepEqual(projects.map(project => project.url).sort(), expected);
  assert.equal(new Set(projects.map(project => project.url)).size, 28);
  assert.ok(projects.every(project => project.verified === false));
});
test('search and alphabetical filters combine correctly', () => {
  assert.equal(filterProjects(projects, '', 'all').length, 28);
  assert.deepEqual(filterProjects(projects, 'resumeaudit', 'n-z').map(item => item.slug), ['resumeaudit']);
  assert.equal(filterProjects(projects, 'resumeaudit', 'a-m').length, 0);
  assert.equal(filterProjects(projects, 'not-a-project', 'all').length, 0);
});
