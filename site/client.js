/** Hydrate matching pre-rendered pages without relying on a CDN. */
import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Portfolio, PortfolioBoundary } from './portfolio.js';
import { Page, paths } from './pages.js';
const segments = decodeURI(location.pathname).split('/').filter(Boolean);
const last = segments.at(-1);
const raw = ['outnow', 'outofpucket', 'uv-oc', 'out now'].includes(last) ? `${last}/index.html` : (last === 'index.html' && segments.length > 1 ? (['outnow', 'outofpucket', 'uv-oc', 'out now'].includes(segments.at(-2)) ? `${segments.at(-2)}/index.html` : segments.at(-2)) : last);
const path = paths.includes(raw) ? raw : `${raw}.html`;
if (paths.includes(path)) hydrateRoot(document, React.createElement(Page, {path}));

// The homepage remains usable without this module or if React rendering fails.
const mount = document.getElementById('portfolio-react');
if (mount) {
  const fallback = document.getElementById('project-fallback');
  createRoot(mount).render(React.createElement(PortfolioBoundary, {mount, fallback}, React.createElement(Portfolio, {mount, fallback})));
}
