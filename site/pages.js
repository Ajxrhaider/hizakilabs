import { Explore } from './explore.js';
/** Shared React components for the full project directory and legal documents. */
import { FaviconLinks } from './favicon.js';
import React, { useEffect, useRef, useState } from 'react';
import { projects, filterProjects } from '../js/projects.js';
import { sortProjects } from './catalog.js';
import legalContent from './legal-content.json' with { type: 'json' };
import { Editorial, editorialPaths } from './editorial.js';
import { Music, musicPaths } from './music.js';
import { LinkHub, hubPaths } from './link-hubs.js';
import { element as h } from './links.js';
export const paths = ['home.html', 'all-projects.html', ...Object.keys(legalContent), ...editorialPaths, ...musicPaths, ...hubPaths];

function Head({ title, description, styles }) {
  return h('head', null,
    h(FaviconLinks), h('meta', {charSet:'utf-8'}), h('meta', {name:'viewport', content:'width=device-width, initial-scale=1'}),
    h('title', null, `${title} | Hizaki Labs`), h('meta', {name:'description', content:description}),
    styles.map(href => h('link', {key:href, rel:'stylesheet', href:`/${href}`})), h('link', {rel:'stylesheet', href:'/styles/cinematic.css?v=hl-rebrand-6'}));
}
function ProjectCard({ project }) {
  const links = [[project.url, project.url.startsWith('https://github.com/') ? 'View repository' : 'View project']];
  if (project.repository) links.push([project.repository, 'GitHub']);
  return h('article', {className:'work-card'}, h('span', {className:'work-card__label'}, 'HIZAKI LABS / PROJECT'),
    h('h4', null, project.title), h('p', null, project.description || 'Project details are awaiting verification.'),
    h('div', {className:'work-card__links'}, links.map(([url, label]) => h('a', {key:url, href:url, target:'_blank', rel:'noopener noreferrer'}, `${label} ↗`, h('span', {className:'sr-only'}, ' (opens in a new tab)')))));
}
function Directory() {
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState('');
  const [range, setRange] = useState('all');
  const [order, setOrder] = useState('featured');
  const searchRef = useRef(null);
  useEffect(() => setReady(true), []);
  const results = sortProjects(filterProjects(projects, query, range), order);
  function reset() { setQuery(''); setRange('all'); setOrder('featured'); searchRef.current?.focus(); }
  return h('html', {lang:'en'}, h(Head, {title:'All projects', description:'Browse all Hizaki Labs projects.', styles:['style.css','styles/studio.css?v=hl-rebrand-4','styles/site-react.css?v=directory-sort-1']}),
    h('body', null, h('a', {className:'directory-skip', href:'#main'}, 'Skip to content'),
      h('header', {className:'directory-header'}, h('a', {href:'index.html#portfolio'}, '← Back to Hizaki Labs')),
      h('main', {id:'main', className:'directory-main work-index'}, h('p', {className:'work-kicker'}, 'HIZAKI LABS / SELECTED WORK'), h('h1', null, 'All projects'), h('p', null, 'Browse the complete project directory.'),
        ready && h('div', {className:'directory-tools'}, h('label', {htmlFor:'directory-search'}, 'Search projects'),
          h('p', {id:'directory-search-hint'}, 'Use multiple words to narrow your results.'),
          h('div', {className:'directory-tools__row'}, h('input', {id:'directory-search', ref:searchRef, type:'search', value:query, 'aria-describedby':'directory-search-hint', placeholder:'Search names, descriptions or addresses', onChange:e => setQuery(e.target.value)}),
            h('button', {type:'button', onClick:reset, disabled:!query && range === 'all' && order === 'featured'}, 'Reset')),
          h('div', {className:'directory-tools__filters', role:'group', 'aria-label':'Filter by project name'}, [['all','All'],['a-m','A–M'],['n-z','N–Z']].map(([value,label]) => h('button', {key:value,type:'button','aria-pressed':range === value,onClick:() => setRange(value)}, label))),
          h('div', {className:'directory-tools__sort'}, h('label', {htmlFor:'directory-sort'}, 'Sort projects'), h('select', {id:'directory-sort',value:order,onChange:e => setOrder(e.target.value)}, h('option',{value:'featured'},'Original order'), h('option',{value:'az'},'Name: A to Z'), h('option',{value:'za'},'Name: Z to A'))),
          h('p', {role:'status','aria-live':'polite'}, `${results.length} ${results.length === 1 ? 'project' : 'projects'} shown`)),
        results.length ? h('div', {className:'work-grid work-fallback'}, results.map(project => h(ProjectCard, {key:project.slug, project}))) : h('p', {className:'directory-empty'}, 'No projects found. Try another search or reset the filters.')),
      h(Explore),h('script',{defer:true,src:'/js/experience.js?v=3'}),h('script', {type:'module',src:'/js/site-app.js?v=hl-rebrand-3'})));
}
// Legal text remains editable content, not a substitute for jurisdiction-specific review.
function Legal({ path }) {
  const page = legalContent[path];
  const [year, setYear] = useState('');
  useEffect(() => setYear(String(new Date().getFullYear())), []);
  const policies = [['Legal notice','legal-notice.html'],['Privacy policy','privacy-policy.html'],['Terms of service','terms-of-service.html']];
  const sectionId = index => `section-${index + 1}`;
  return h('html',{lang:'en'}, h(Head,{title:page.title,description:page.description,styles:['styles/legal.css']}),
    h('body',{className:'legal-document'}, h('a',{className:'legal-skip',href:'#main'},'Skip to content'),
      h('header',{className:'legal-header'}, h('a',{className:'legal-brand',href:'index.html'},h('img',{src:'/images/hizaki-rebrand-icon-512.png',width:42,height:42,alt:''}),h('span',null,'HIZAKI LABS')), h('nav',{'aria-label':'Main navigation'},h('a',{href:'index.html#portfolio'},'Portfolio'),h('a',{href:'studio.html'},'Studio'),h('a',{href:'index.html#contact'},'Contact'))),
      h('main',{id:'main'},h('section',{className:'legal-hero'},h('p',{className:'legal-eyebrow'},'HIZAKI LABS / INFORMATION'),h('h1',null,page.title),h('p',null,'A clear overview of the policies and information for this website.')),
        h('div',{className:'legal-layout'},h('aside',{className:'legal-aside'},h('p',{className:'legal-eyebrow'},'ON THIS PAGE'),h('nav',{'aria-label':'On this page'},page.sections.map((section,index)=>h('a',{href:`#${sectionId(index)}`,key:section.title},section.title))),h('p',{className:'legal-aside-title'},'MORE INFORMATION'),h('nav',{'aria-label':'Legal documents'},policies.map(([label,href])=>h('a',{href,key:href,'aria-current':href===path?'page':undefined},label)))),
          h('article',{className:'legal-content'},page.sections.map((section,index)=>h('section',{id:sectionId(index),key:section.title},h('p',{className:'legal-number'},String(index+1).padStart(2,'0')),h('div',null,h('h2',null,section.title),h('p',null,section.text)))),h('div',{className:'legal-contact'},h('h2',null,'Questions?'),h('p',null,'Get in touch with Hizaki Labs about this page.'),h('a',{href:'index.html#contact'},'Contact us ↗'))))),
      h('footer',{className:'legal-footer'},h('a',{href:'index.html'},'HIZAKI LABS'),h('span',null,'© ',h('span',{id:'currentYear'},year),' Hizaki Labs'),h('nav',{'aria-label':'Footer navigation'},policies.map(([label,href])=>h('a',{href,key:href},label)))),h(Explore),h('script',{defer:true,src:'/js/experience.js?v=3'}),h('script',{type:'module',src:'/js/site-app.js?v=hl-rebrand-3'})));
}
// Replace the old, non-functional PHP fragment with a usable legacy entry point.
function LegacyHome() {
  return h('html',{lang:'en'},h(Head,{title:'Welcome',description:'Explore Hizaki Labs.',styles:['styles/editorial.css']}),h('body',null,h('a',{className:'skip',href:'#main'},'Skip to content'),h('main',{id:'main'},h('section',{className:'page-hero'},h('div',{className:'wrap'},h('p',{className:'eyebrow'},'HIZAKI LABS'),h('h1',null,'Welcome ',h('em',null,'back.')),h('p',null,'Explore the studio, projects and creative work at Hizaki Labs.'),h('a',{className:'button',href:'index.html'},'Visit the homepage ↗')))),h(Explore),h('script',{defer:true,src:'/js/experience.js?v=3'}),h('script',{type:'module',src:'/js/site-app.js?v=hl-rebrand-3'})));
}
/** Render only known routes; no runtime data is interpreted as markup. */
export function Page({ path }) { return hubPaths.includes(path) ? h(LinkHub,{path}) : path === 'home.html' ? h(LegacyHome) : path === 'all-projects.html' ? h(Directory) : editorialPaths.includes(path) ? h(Editorial,{path}) : musicPaths.includes(path) ? h(Music,{path}) : h(Legal,{path}); }
