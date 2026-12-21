/** Shared React components for the full project directory and legal documents. */
import React, { useEffect, useState } from 'react';
import { projects, filterProjects } from '../js/projects.js';
import legalContent from './legal-content.json' with { type: 'json' };
import { Editorial, editorialPaths } from './editorial.js';
import { Music, musicPaths } from './music.js';
const h = React.createElement;
export const paths = ['home.html', 'all-projects.html', ...Object.keys(legalContent), ...editorialPaths, ...musicPaths];

function Head({ title, description, styles }) {
  return h('head', null,
    h('meta', {charSet:'utf-8'}), h('meta', {name:'viewport', content:'width=device-width, initial-scale=1'}),
    h('title', null, `${title} | Hizaki Labs`), h('meta', {name:'description', content:description}),
    styles.map(href => h('link', {key:href, rel:'stylesheet', href})));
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
  useEffect(() => setReady(true), []);
  const results = filterProjects(projects, query, range);
  return h('html', {lang:'en'}, h(Head, {title:'All projects', description:'Browse all Hizaki Labs projects.', styles:['style.css','styles/studio.css?v=catalog-2026-12','styles/site-react.css']}),
    h('body', null, h('a', {className:'directory-skip', href:'#main'}, 'Skip to content'),
      h('header', {className:'directory-header'}, h('a', {href:'index.html#portfolio'}, '← Back to Hizaki Labs')),
      h('main', {id:'main', className:'directory-main work-index'}, h('p', {className:'work-kicker'}, 'HIZAKI LABS / SELECTED WORK'), h('h1', null, 'All projects'), h('p', null, 'Browse the complete project directory.'),
        ready && h('div', {className:'directory-tools'}, h('label', {htmlFor:'directory-search'}, 'Search projects'),
          h('div', {className:'directory-tools__row'}, h('input', {id:'directory-search', type:'search', value:query, placeholder:'Search names, descriptions or addresses', onChange:e => setQuery(e.target.value)}),
            h('button', {type:'button', onClick:() => {setQuery(''); setRange('all');}, disabled:!query && range === 'all'}, 'Reset')),
          h('div', {className:'directory-tools__filters', role:'group', 'aria-label':'Filter by project name'}, [['all','All'],['a-m','A–M'],['n-z','N–Z']].map(([value,label]) => h('button', {key:value,type:'button','aria-pressed':range === value,onClick:() => setRange(value)}, label))),
          h('p', {role:'status','aria-live':'polite'}, `${results.length} ${results.length === 1 ? 'project' : 'projects'} shown`)),
        results.length ? h('div', {className:'work-grid work-fallback'}, results.map(project => h(ProjectCard, {key:project.slug, project}))) : h('p', {className:'directory-empty'}, 'No projects found. Try another search or reset the filters.')),
      h('script', {type:'module',src:'js/site-app.js'})));
}
function Legal({ path }) {
  const page = legalContent[path];
  const [year, setYear] = useState('');
  useEffect(() => setYear(String(new Date().getFullYear())), []);
  const navigation = [['Home','index.html#home'],['Services','index.html#services'],['Portfolio','index.html#portfolio'],['About','index.html#about'],['Contact','index.html#contact']];
  return h('html',{lang:'en'},h(Head,{title:page.title, description:page.description,styles:['styles/global.css','styles/components.css','styles/layout.css','style.css']}),
    h('body',{className:'legal-page antialiased font-inter text-gray-800 bg-gray-50 scroll-smooth'},
      h('a',{className:'legal-skip skip-link',href:'#main'},'Skip to content'),
      h('header',{className:'c-header'},h('div',{className:'container flex justify-between items-center'},h('a',{href:'index.html#home',className:'c-logo'},'Hizaki Labs'),h('nav',{className:'c-nav c-nav--desktop','aria-label':'Main navigation'},navigation.map(([text,href])=>h('a',{className:'c-nav__link',href,key:href},text))))),
      h('main',{id:'main',role:'main',className:'py-24'},h('div',{className:'container'},h('h1',{className:'s-section-title text-center'},page.title),h('section',{className:'bg-white rounded-xl shadow-lg p-10 space-y-6'},page.sections.map(section=>h('div',{key:section.title},h('h2',{className:'text-2xl font-semibold mb-3'},section.title),h('p',{className:'text-gray-700'},section.text)))))),
      h('footer',{className:'c-footer'},h('div',{className:'container'},h('div',{className:'c-footer__content'},h('div',{className:'c-footer__branding'},h('h3',{className:'c-footer__logo'},'Hizaki Labs'),h('p',{className:'c-footer__tagline'},'Innovation & Expertise')),h('nav',{className:'c-footer__nav','aria-label':'Footer navigation'},[['Home','index.html'],['Portfolio','index.html#portfolio'],['Legal Notice','legal-notice.html'],['Privacy Policy','privacy-policy.html'],['Terms of Service','terms-of-service.html']].filter(([,href])=>href!==path).map(([text,href])=>h('a',{href,key:href},text)))),h('div',{className:'c-footer__bottom'},'© ',h('span',{id:'currentYear'},year),' Hizaki Labs. All rights reserved.'))),
      h('script',{type:'module',src:'js/site-app.js'})));
}
// Replace the old, non-functional PHP fragment with a usable legacy entry point.
function LegacyHome() {
  return h('html',{lang:'en'},h(Head,{title:'Welcome',description:'Explore Hizaki Labs.',styles:['styles/editorial.css']}),h('body',null,h('a',{className:'skip',href:'#main'},'Skip to content'),h('main',{id:'main'},h('section',{className:'page-hero'},h('div',{className:'wrap'},h('p',{className:'eyebrow'},'HIZAKI LABS'),h('h1',null,'Welcome ',h('em',null,'back.')),h('p',null,'Explore the studio, projects and creative work at Hizaki Labs.'),h('a',{className:'button',href:'index.html'},'Visit the homepage ↗')))),h('script',{type:'module',src:'js/site-app.js'})));
}
/** Render only known routes; no runtime data is interpreted as markup. */
export function Page({ path }) { return path === 'home.html' ? h(LegacyHome) : path === 'all-projects.html' ? h(Directory) : editorialPaths.includes(path) ? h(Editorial,{path}) : musicPaths.includes(path) ? h(Music,{path}) : h(Legal,{path}); }
