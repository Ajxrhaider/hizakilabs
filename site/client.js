/** Hydrate matching pre-rendered pages without relying on a CDN. */
import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { Page, paths } from './pages.js';
const segments = decodeURI(location.pathname).split('/').filter(Boolean);
const last = segments.at(-1);
const raw = ['outnow', 'outofpucket', 'uv-oc', 'out now'].includes(last) ? `${last}/index.html` : (last === 'index.html' && segments.length > 1 ? (['outnow', 'outofpucket', 'uv-oc', 'out now'].includes(segments.at(-2)) ? `${segments.at(-2)}/index.html` : segments.at(-2)) : last);
const path = paths.includes(raw) ? raw : `${raw}.html`;
if (paths.includes(path)) hydrateRoot(document, React.createElement(Page, {path}));
