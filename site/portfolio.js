/** React enhancement for the homepage catalog; the static fallback remains independent. */
import React, { useEffect, useRef, useState } from 'react';
import { projects, filterProjects } from '../js/projects.js';
const h = React.createElement;
const initialCount = 6;

function ProjectCard({ project }) {
  const link = (url, label, description) => h('a', {href:url, target:'_blank', rel:'noopener noreferrer', 'aria-label':`${description} (opens in a new tab)`}, label);
  return h('article', {className:'work-card'}, h('span', {className:'work-card__label'}, 'HIZAKI LABS / PROJECT'),
    h('h4', null, project.title), h('p', null, project.description || 'Project details are awaiting verification.'),
    h('details', {className:'work-card__details'}, h('summary', null, 'Project details'), h('p', null, project.url)),
    h('div', {className:'work-card__links'}, link(project.url, project.url.startsWith('https://github.com/') ? 'View repository ↗' : 'View project ↗', `View ${project.title}`),
      project.repository && link(project.repository, 'GitHub ↗', `View ${project.title} on GitHub`)));
}

export function Portfolio({ mount, fallback }) {
  const [query, setQuery] = useState('');
  const [range, setRange] = useState('all');
  const [view, setView] = useState('grid');
  const [expanded, setExpanded] = useState(false);
  const searchRef = useRef(null);
  const matches = filterProjects(projects, query, range);
  const visible = expanded ? matches : matches.slice(0, initialCount);
  const count = matches.length > visible.length ? `${visible.length} of ${matches.length} projects shown` : `${matches.length} ${matches.length === 1 ? 'project' : 'projects'} shown`;

  // Switch only after React has rendered; blocked scripts still leave six usable cards.
  useEffect(() => { if (fallback) fallback.hidden = true; mount.hidden = false; return () => { if (fallback) fallback.hidden = false; mount.hidden = true; }; }, [mount, fallback]);
  function reset() { setQuery(''); setRange('all'); setExpanded(false); searchRef.current?.focus(); }
  return h(React.Fragment, null,
    h('div', {className:'work-toolbar'},
      h('label', {className:'work-search'}, h('span', null, 'Search projects'), h('input', {id:'project-search', ref:searchRef, type:'search', placeholder:'Search by project or domain', autoComplete:'off', value:query, onChange:e => {setQuery(e.target.value); setExpanded(false);}})),
      h('fieldset', {className:'work-filters'}, h('legend', null, 'Browse by name'), [['all','All projects'], ['a-m','A–M'], ['n-z','N–Z']].map(([value,label]) => h('button', {key:value,type:'button','data-range':value,'aria-pressed':range === value,onClick:() => {setRange(value); setExpanded(false);}},label))),
      h('button', {className:'work-reset',id:'project-reset',type:'button',onClick:reset}, 'Reset search & filters'),
      h('div', {className:'work-view',role:'group','aria-label':'Display layout'}, [['grid','Grid'],['list','List']].map(([value,label]) => h('button', {key:value,type:'button','data-view':value,'aria-pressed':view === value,onClick:() => setView(value)},label)))),
    h('p', {id:'project-count',className:'work-count',role:'status','aria-live':'polite'},count),
    h('div', {id:'project-grid',className:`work-grid${view === 'list' ? ' work-grid--list' : ''}`}, visible.length ? visible.map(project => h(ProjectCard,{key:project.slug,project})) : h('p',{className:'work-empty'},'No projects match your search. Try another name or clear the filter.')),
    h('button', {id:'project-toggle',className:'catalog-toggle catalog-toggle--dark',type:'button','aria-controls':'project-grid','aria-expanded':expanded,hidden:matches.length <= initialCount,onClick:() => setExpanded(!expanded)},expanded ? 'Show fewer projects' : `Show all ${matches.length} projects`),
    h('a', {className:'catalog-toggle catalog-toggle--dark catalog-full-link',href:'/all-projects/'},'Open full project directory'));
}

/** Restore fallback if a React rendering error occurs after initialization. */
export class PortfolioBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed:false }; }
  static getDerivedStateFromError() { return {failed:true}; }
  componentDidCatch() { this.props.mount.hidden = true; if (this.props.fallback) this.props.fallback.hidden = false; }
  render() { return this.state.failed ? null : this.props.children; }
}
