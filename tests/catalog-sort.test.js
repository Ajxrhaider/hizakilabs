/** Sorting is deterministic, preserves the original input, and composes with search. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sortProjects } from '../site/catalog.js';
import { projects, filterProjects } from '../js/projects.js';

test('project sorting does not change the shared catalog', () => {
  const input = [{title:'Zebra'}, {title:'alpha 10'}, {title:'Alpha 2'}];
  assert.deepEqual(sortProjects(input, 'az').map(item => item.title), ['Alpha 2', 'alpha 10', 'Zebra']);
  assert.deepEqual(sortProjects(input, 'za').map(item => item.title), ['Zebra', 'alpha 10', 'Alpha 2']);
  assert.deepEqual(sortProjects(input, 'featured'), input);
  assert.deepEqual(input.map(item => item.title), ['Zebra', 'alpha 10', 'Alpha 2']);
  const filtered = filterProjects(projects, 'resumeaudit', 'n-z');
  assert.deepEqual(sortProjects(filtered, 'az').map(item => item.slug), ['resumeaudit']);
});
