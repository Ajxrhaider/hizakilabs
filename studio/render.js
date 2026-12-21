/** Generate the same React tree used by the browser for reliable hydration. */
import React from 'react';
import { renderToString } from 'react-dom/server';
import { Page, pages } from './pages.js';

export function renderPages() {
  return Object.fromEntries(Object.entries(pages).map(([path, page]) => [path, '<!doctype html>\n' + renderToString(React.createElement(Page, { page, path })) + '\n']));
}
