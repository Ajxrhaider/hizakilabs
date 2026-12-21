/** Render the identical React component tree used by the browser. */
import React from 'react';
import { renderToString } from 'react-dom/server';
import { Page, paths } from './pages.js';
export function renderPages() {
  return Object.fromEntries(paths.map(path => [path, '<!doctype html>\n' + renderToString(React.createElement(Page, {path})) + '\n']));
}
