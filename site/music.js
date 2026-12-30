import { Explore } from './explore.js';
/** Album landing pages share original artwork and platform URLs across routes. */
import { FaviconLinks } from './favicon.js';
import React from 'react';
import albums from './music-content.json' with {type:'json'};
import { element as h } from './links.js';
export const musicPaths=Object.keys(albums);
export function Music({path}) {
  const album=albums[path];
  return h('html',{lang:'en'},h('head',null,h(FaviconLinks),h('meta',{charSet:'utf-8'}),h('meta',{name:'viewport',content:'width=device-width, initial-scale=1'}),h('meta',{name:'description',content:`Listen to ${album.title} by ${album.artist}.`}),h('meta',{name:'theme-color',content:'#10152a'}),h('title',null,`${album.title} | ${album.artist} | Hizaki Labs`),h('link',{rel:'stylesheet',href:'../styles/music.css'}),h('link',{rel:'stylesheet',href:'/styles/cinematic.css?v=hl-rebrand-6'})),
    h('body',null,h('a',{className:'music-skip',href:'#main'},'Skip to content'),h('header',null,h('a',{href:'../track.html'},'← Music at Hizaki Labs')),h('main',{id:'main'},h('img',{src:album.image,alt:`${album.title} album artwork`,width:'320',height:'320'}),h('p',{className:'music-kicker'},'LISTEN / JOHN HIZAKI'),h('h1',null,album.title),h('p',{className:'music-artist'},album.artist),h('p',null,'Choose a platform to listen.'),h('div',{className:'music-links'},album.links.map(link=>h('a',{href:link.url,key:link.name,target:'_blank',rel:'noopener noreferrer'},h('span',null,link.name),h('span',{'aria-hidden':true},'↗'),h('span',{className:'sr-only'},' (opens in a new tab)'))))),h('footer',null,h('a',{href:'../index.html'},'Hizaki Labs')),h(Explore),h('script',{defer:true,src:'/js/experience.js?v=3'}),h('script',{type:'module',src:'../js/site-app.js?v=hl-rebrand-3'})));
}
