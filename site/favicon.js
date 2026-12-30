/** Shared, root-relative icon links work on clean routes and legacy HTML URLs. */
import React from 'react';
export function FaviconLinks() {
  return React.createElement(React.Fragment, null,
    React.createElement('link', {rel:'icon', href:'/favicon-hizaki-rebrand.ico', type:'image/x-icon'}),
    React.createElement('link', {rel:'icon', href:'/images/hizaki-rebrand-favicon-32.png', type:'image/png', sizes:'32x32'}),
    React.createElement('link', {rel:'apple-touch-icon', href:'/images/hizaki-rebrand-apple-touch-icon.png', sizes:'180x180'}),
    React.createElement('link', {rel:'manifest', href:'/site.webmanifest?v=hl-rebrand-3'}));
}
