import { Explore } from '../site/explore.js';
/** React-rendered studio pages. Content is intentionally limited to known work and services. */
import { FaviconLinks } from '../site/favicon.js';
import React, { useEffect, useRef, useState } from 'react';
import { projects } from '../js/projects.js';
import { element as h } from '../site/links.js';
const links = [['Worlds', 'worlds.html'], ['Studio', 'studio.html'], ['Capabilities', 'capabilities.html']];
const card = (label, title, text, href, action = 'Explore') => ({ label, title, text, href, action });
// Resolve featured projects by stable identifier, not catalog position.
const project = slug => {
  const entry = projects.find(item => item.slug === slug);
  if (!entry) throw new Error(`Missing featured project: ${slug}`);
  return entry;
};
export const pages = {
  'worlds.html': {
    title: 'Worlds & work', number: '01', kicker: 'HIZAKI LABS / WORLDS',
    headline: ['Ideas become', 'experiences.'], intro: 'Games, tools and experiments. Explore the projects taking shape across Hizaki Labs.',
    section: 'Selected work', sectionNote: 'A selection from the project directory.',
    cards: [
      card('GAME / PROJECT', project('bb').title, project('bb').description, project('bb').url, 'Visit project ↗'),
      card('OPEN SOURCE / ENGINE', project('trauma').title, project('trauma').description, project('trauma').url, 'View repository ↗'),
      card('EDUCATION / WEBSITE', project('skillpath').title, project('skillpath').description, project('skillpath').url, 'Visit website ↗')
    ],
    callout: 'There is more to explore.', calloutText: 'Discover the full portfolio and repository directory, including projects whose details are still being verified.', action: 'Explore the portfolio', actionHref: 'index.html#portfolio'
  },
  'studio.html': {
    title: 'The studio', number: '02', kicker: 'HIZAKI LABS / THE STUDIO',
    headline: ['Curiosity,', 'made tangible.'], intro: 'Hizaki Labs brings technology, creative work and games together to turn ideas into experiences.',
    section: 'A multidisciplinary practice', sectionNote: 'Different disciplines. One creative spirit.',
    cards: [
      card('01 / PLAY', 'Games & interactive', 'From playful experiments to game development, we explore what makes an experience engaging.', 'worlds.html', 'Explore the work →'),
      card('02 / BUILD', 'Technology & tools', 'Digital products and practical tools designed around what people need to do.', 'all-projects.html', 'Browse projects →'),
      card('03 / CREATE', 'Creative production', 'Design, content and production bring ideas into focus across mediums.', 'capabilities.html', 'See capabilities →')
    ],
    callout: 'Have an idea?', calloutText: 'Tell us what you are making and where you would like to take it.', action: 'Start a conversation', actionHref: 'index.html#contact'
  },
  'capabilities.html': {
    title: 'Capabilities', number: '03', kicker: 'HIZAKI LABS / CAPABILITIES',
    headline: ['From first thought', 'to what’s next.'], intro: 'Creative and technical disciplines meet to help ideas find their form.',
    section: 'What we do', sectionNote: 'A flexible approach across ideas and mediums.',
    cards: [
      card('01 / INTERACTIVE', 'Games & experiences', 'Game development and interactive concepts for a range of genres and audiences.', 'worlds.html', 'See selected work →'),
      card('02 / DIGITAL', 'Web & technology', 'Web design, software and practical digital tools.', 'all-projects.html', 'Explore projects →'),
      card('03 / CREATIVE', 'Content & production', 'Creative production spanning design, video, music and content.', 'index.html#contact', 'Discuss a project →')
    ],
    callout: 'Let’s make something.', calloutText: 'Share your idea, your goals and what you need help with.', action: 'Get in touch', actionHref: 'index.html#contact'
  }
};
function Header({ current }) {
  return h('header', {className:'site-header'}, h('a', {className:'brand', href:'index.html', 'aria-label':'Hizaki Labs home'}, 'HIZAKI', h('span', null, 'LABS'), h('i', {'aria-hidden':true}, '✳')), h('nav', {'aria-label':'Main navigation'}, links.map(([title, url]) => h('a', {key:url, href:url, 'aria-current': current === url ? 'page' : undefined}, title)), h('a', {className:'nav-contact', href:'index.html#contact'}, 'Start a project ↗')));
}
function Footer() {
  return h('footer', {className:'site-footer'}, h('div', {className:'footer-top'}, h('div', null, h('p', {className:'eyebrow'}, 'HIZAKI LABS / BEYOND THE EXPECTED'), h('h2', null, 'Make room for', h('br'), 'the next idea.')), h('a', {className:'round-link', href:'index.html#contact', 'aria-label':'Contact Hizaki Labs'}, '↗')), h('div', {className:'footer-bottom'}, h('a', {href:'index.html'}, 'HIZAKI LABS'), h('nav', {'aria-label':'Footer navigation'}, h('a', {href:'index.html#portfolio'}, 'Portfolio'), h('a', {href:'privacy-policy.html'}, 'Privacy'), h('a', {href:'terms-of-service.html'}, 'Terms'), h('a', {href:'legal-notice.html'}, 'Legal')), h('span', null, 'TECHNOLOGY / CREATIVE / GAMES')));
}
// Progressive enhancement: the server-rendered cards remain usable if scripts fail.
export function Page({ page, path }) {
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useRef(null);
  useEffect(() => { setReady(true); }, []);
  // Keep each card's original number and visual identity after filtering.
  const indexedCards = page.cards.map((item, index) => ({item, index}));
  const visibleCards = path === 'worlds.html'
    ? indexedCards.filter(({item}) => `${item.title} ${item.text} ${item.label}`.toLowerCase().includes(query.trim().toLowerCase()))
    : indexedCards;
  return h('html', {lang:'en'}, h('head', null, h(FaviconLinks), h('meta', {charSet:'utf-8'}), h('meta', {name:'viewport',content:'width=device-width, initial-scale=1'}), h('meta', {name:'description', content:page.intro}), h('meta', {name:'theme-color',content:'#10152a'}), h('title', null, `${page.title} | Hizaki Labs`), h('link', {rel:'stylesheet',href:'/styles/expansion.css?v=hl-rebrand-2'}),h('link',{rel:'stylesheet',href:'/styles/cinematic.css?v=hl-rebrand-6'})), h('body', null,
    h('a', {className:'skip',href:'#content'}, 'Skip to content'), h(Header, {current:path}),
    h('main', {id:'content'}, h('section', {className:path === 'studio.html' ? 'hero hero--studio' : 'hero'}, h('div', {className:'hero-orbit', 'aria-hidden':true}, h('span',null,'✳')), h('div', {className:'hero-content'}, h('p', {className:'eyebrow'}, page.kicker), h('h1', null, page.headline[0], h('br'), h('em',null,page.headline[1])), h('p', {className:'hero-intro'}, page.intro), h('a', {className:'pill pill-light',href:'#discover'}, 'Discover more', h('span',{'aria-hidden':true},'↓'))), h('div', {className:'hero-bottom'}, h('span',null,'INDEPENDENT IDEAS / OPEN WORLDS'), h('span',null,`${page.number} / 03`))),
      h('section', {className:'content-section',id:'discover'}, h('div', {className:'section-heading'}, h('div',null,h('p',{className:'eyebrow'},`0${Number(page.number)} / DISCOVER`), h('h2',null,page.section, h('span',null,'.'))), h('p',null,page.sectionNote)), ready && path === 'worlds.html' && h('div', {className:'studio-search'}, h('label', {htmlFor:'studio-search-input'}, 'Search selected work'), h('div', {className:'studio-search-row'}, h('input', {id:'studio-search-input', ref:searchRef, type:'search', value:query, onChange: event => setQuery(event.target.value), placeholder:'Search by name or type'}), h('button', {type:'button', onClick: () => { setQuery(''); searchRef.current?.focus(); }, disabled: !query}, 'Clear')), h('p', {role:'status', 'aria-live':'polite'}, `${visibleCards.length} of ${page.cards.length} selected projects shown`)), visibleCards.length ? h('div',{className:'feature-grid'},visibleCards.map(({item,index:i}) => h('article',{className:`feature-card feature-${i+1}`, key:item.title},h('div',{className:'card-top'},h('span',null,item.label),h('span',{'aria-hidden':true},`0${i+1}`)),h('div',{className:'card-mark','aria-hidden':true}, i === 0 ? '✳' : i === 1 ? '◌' : '↗'), h('div',{className:'card-body'},h('h3',null,item.title),h('p',null,item.text),h('a',{href:item.href,...(item.href.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer','aria-label':`${item.action} ${item.title} (opens in a new tab)`}:{})},item.action))))) : h('div',{className:'studio-empty'},h('p',null,'No selected projects match your search. Try another term or clear the search.'),h('a',{href:'all-projects.html'},'Browse all projects ↗'))),
      h('section',{className:'callout'},h('p',{className:'eyebrow'},'THE NEXT CHAPTER / HIZAKI LABS'),h('h2',null,page.callout),h('p',null,page.calloutText),h('a',{className:'pill',href:page.actionHref},page.action,h('span',{'aria-hidden':true},'↗')))), h(Footer), h(Explore),h('script',{defer:true,src:'/js/experience.js?v=4'}),h('script', {type:'module', src:'/js/studio-app.js?v=skillpath-4'})));
}
