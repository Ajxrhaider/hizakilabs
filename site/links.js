/** Keep old page identifiers in data while emitting clean, root-relative public links. */
import React from 'react';
const pages = new Set(['home','all-projects','privacy-policy','terms-of-service','legal-notice','cook','track','wait','worlds','studio','capabilities']);
export function cleanHref(href) {
  if (typeof href !== 'string') return href;
  const value = href.replace(/^\.\.\//, '');
  if (value === 'index.html') return '/';
  if (value.startsWith('index.html#')) return `/${value.slice('index.html'.length)}`;
  const music = value.match(/^(outnow|outofpucket|uv-oc)\/index\.html(#[\w-]+)?$/);
  if (music) return `/${music[1]}/${music[2] || ''}`;
  const match = value.match(/^([\w-]+)\.html(#[\w-]+)?$/);
  return match && pages.has(match[1]) ? `/${match[1]}/${match[2] || ''}` : href;
}
export function element(type, props, ...children) {
  if (type === 'a' && props?.href) props = {...props, href:cleanHref(props.href)};
  return React.createElement(type, props, ...children);
}
