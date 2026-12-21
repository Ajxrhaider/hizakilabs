/** Hydrate the server-rendered React document while retaining an HTML fallback. */
import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { Page, pages } from './pages.js';

const path = window.location.pathname.split('/').pop();
if (Object.hasOwn(pages, path)) {
  hydrateRoot(document, React.createElement(Page, { page: pages[path], path }));
}
