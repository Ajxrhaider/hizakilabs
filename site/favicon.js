/** Shared, root-relative icon links work on clean routes and legacy HTML URLs. */
import React from 'react';
export function FaviconLinks() {
  return React.createElement(React.Fragment, null,
    React.createElement('link', {rel:'icon', href:'/favicon.ico?v=2', type:'image/x-icon'}),
    React.createElement('link', {rel:'icon', href:'/images/favicon-32.png?v=2', type:'image/png', sizes:'32x32'}),
    React.createElement('link', {rel:'apple-touch-icon', href:'/images/apple-touch-icon.png?v=2', sizes:'180x180'}),
    React.createElement('link', {rel:'manifest', href:'/site.webmanifest'}));
}
