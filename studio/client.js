/** Hydrate the server-rendered React document while retaining an HTML fallback. */
import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { Page, pages } from './pages.js';

const parts = window.location.pathname.split('/').filter(Boolean);
const last = parts.at(-1) === 'index.html' ? parts.at(-2) : parts.at(-1);
const path = last && !last.endsWith('.html') ? `${last}.html` : last;
if (Object.hasOwn(pages, path)) {
  hydrateRoot(document, React.createElement(Page, { page: pages[path], path }));
}
