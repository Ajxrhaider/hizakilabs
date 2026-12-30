import { Explore } from './explore.js';
/** Data-driven editorial pages rendered and hydrated with React. */
import { FaviconLinks } from './favicon.js';
import React from 'react';
import { element as h } from './links.js';
export const editorialPaths = ['cook.html', 'track.html', 'wait.html'];
const navigation = [['Home','index.html'], ['Content','cook.html'], ['Portfolio','index.html#portfolio'], ['Contact','index.html#contact']];
const data = {
  'cook.html': {title:'Content & Creations', description:'Explore Hizaki Labs music, podcasts and video channels.', kicker:'CONTENT & CREATIONS', headline:'Ideas with ', emphasis:'volume.', intro:'Podcasts, music and videos from across the Hizaki Labs universe. Pick a channel and explore.', actions:[['Explore channels ↓','#channels'], ['Explore projects ↗','index.html#portfolio']], section:'More from the studio.', sectionIntro:'Different interests, one creative space. Find the conversations, games and sounds that interest you.', cards:[
    ['PODCAST / SPOTIFY','Parody Radio','Tune in for insights, discussions, and entertainment on various topics.','Listen on Spotify ↗','https://open.spotify.com/show/5kWl29kyLskkNsVgwmkfQ0'],
    ['VIDEO / GAMING','Gaming channel','Gaming adventures, reviews, and gameplay videos.','Watch on YouTube ↗','https://www.youtube.com/@Ajxrhaider'],
    ['VIDEO / TECHNOLOGY','Tech & coding','Explore videos about technology, coding and creative work.','Watch on YouTube ↗','https://www.youtube.com/@Asura.j'],
    ['MUSIC / ELECTRONIC','Sound in motion.','Discover original electronic music and releases from John Hizaki.','Listen on Spotify ↗','https://open.spotify.com/artist/3k6Cy1fgDhQtNqc8AmayGD']
  ]},
  'track.html': {title:'Music', description:'Discover music from Hizaki Labs.', kicker:'MUSIC', headline:'Find your ', emphasis:'frequency.', intro:'Explore music and releases from John Hizaki.', actions:[['Explore Overclock ↗','outnow/index.html'],['Artist on Spotify ↗','https://open.spotify.com/artist/3k6Cy1fgDhQtNqc8AmayGD']]},
  'wait.html': {title:'Future Ventures', description:'Explore future ventures from Hizaki Labs.', kicker:'FUTURE VENTURES', headline:'What comes ', emphasis:'next.', intro:'Exploring what comes next in games, AI, custom computing and 3D modeling.', actions:[['Explore projects ↗','index.html#portfolio'],['Get in touch ↗','index.html#contact']], section:'Built on curiosity.', sectionIntro:'Explore the areas we’re looking toward.', cards:[['01 / GAMES','Game development','New interactive ideas and experiences across genres.'],['02 / TECHNOLOGY','AI & custom computing','Exploring intelligent tools and bespoke PC building services.'],['03 / VISUALS','3D modeling','Exploring three-dimensional forms and digital visuals.']]}
};
function Link({href, children, className}) {
  const external = href.startsWith('https://');
  return h('a',{href,className,...(external ? {target:'_blank',rel:'noopener noreferrer'}:{})},children,external && h('span',{className:'sr-only'},' (opens in a new tab)'));
}
export function Editorial({path}) {
  const page = data[path];
  return h('html',{lang:'en'},h('head',null,h(FaviconLinks),h('meta',{charSet:'utf-8'}),h('meta',{name:'viewport',content:'width=device-width, initial-scale=1'}),h('meta',{name:'description',content:page.description}),h('meta',{name:'theme-color',content:'#6366f1'}),h('title',null,`${page.title} | Hizaki Labs`),h('link',{rel:'stylesheet',href:'/styles/editorial.css'}),h('link',{rel:'stylesheet',href:'/styles/cinematic.css?v=hl-rebrand-6'})),
    h('body',null,h('a',{className:'skip',href:'#main'},'Skip to content'),h('header',{className:'site-header'},h('div',{className:'wrap'},h('a',{className:'brand',href:'index.html'},'Hizaki Labs'),h('nav',{className:'site-nav','aria-label':'Main navigation'},navigation.map(([label,href])=>h('a',{key:href,href,...(href===path?{'aria-current':'page'}:{})},label))))),
      h('main',{id:'main'},h('section',{className:'page-hero'},h('div',{className:'wrap'},h('p',{className:'eyebrow'},`HIZAKI LABS / ${page.kicker}`),h('h1',null,page.headline,h('em',null,page.emphasis)),h('p',null,page.intro),h('div',{className:'hero-links'},page.actions.map(([label,href],i)=>h(Link,{key:href,href,className:i?'button button--outline':'button'},label))))),
        page.cards && h('section',{id:path==='cook.html'?'channels':undefined,className:'section'},h('div',{className:'wrap'},h('div',{className:'section-heading'},h('div',null,h('p',{className:'eyebrow'},path==='cook.html'?'01 / LISTEN, WATCH, DISCOVER':'THE NEXT FRONTIER'),h('h2',null,page.section)),h('p',null,page.sectionIntro)),h('div',{className:'cards'},page.cards.map(([label,title,text,action,href],i)=>h('article',{className:`card${path==='cook.html' && (i===0||i===3)?' card--feature':''}`,key:title},h('p',{className:'eyebrow'},label),h('h3',null,title),h('p',null,text),href && h(Link,{className:'button',href},action)))))),
        path==='cook.html' && h('section',{className:'section'},h('div',{className:'wrap callout'},h('p',{className:'eyebrow',style:{color:'#4f46e5'}},'02 / CREATE TOGETHER'),h('h2',null,'Have an idea?'),h('p',null,'Whether it starts with a question, a project, or a collaboration, let’s start a conversation.'),h(Link,{className:'button',href:'index.html#contact'},'Get in touch ↗')))),
      h('footer',{className:'site-footer'},h('div',{className:'wrap'},h('div',null,h('strong',null,'Hizaki Labs'),h('br'),'Technology / creativity / games'),h('nav',{'aria-label':'Footer navigation'},[['Home','index.html'],['Portfolio','index.html#portfolio'],['Legal','legal-notice.html'],['Privacy','privacy-policy.html'],['Terms','terms-of-service.html']].map(([label,href])=>h('a',{href,key:href},label))))),h(Explore),h('script',{defer:true,src:'/js/experience.js?v=3'}),h('script',{type:'module',src:'/js/site-app.js?v=hl-rebrand-3'})));
}
