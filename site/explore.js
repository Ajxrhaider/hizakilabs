/** A progressively enhanced site navigator: links remain in the document. */
import React from 'react';
const h = React.createElement;
export function Explore() {
  return h('div',{className:'explore-shell',hidden:true},
    h('button',{className:'explore-launch',type:'button','aria-haspopup':'dialog','aria-controls':'explore-dialog'},'Explore ',h('span',{'aria-hidden':true},'⌕')),
    h('dialog',{className:'explore-dialog',id:'explore-dialog','aria-labelledby':'explore-title'},
      h('div',{className:'explore-top'},h('div',null,h('p',{className:'explore-kicker'},'HIZAKI LABS / QUICK NAVIGATION'),h('h2',{id:'explore-title'},'Where to next?')),h('button',{type:'button',className:'explore-close','aria-label':'Close navigation'},'×')),
      h('label',{htmlFor:'explore-search'},'Find a page'),h('input',{id:'explore-search',type:'search',placeholder:'Search pages',autoComplete:'off'}),
      h('p',{className:'explore-count',role:'status','aria-live':'polite'}),
      h('nav',{'aria-label':'Quick navigation'},h('ul',{className:'explore-list'},[
        ['Home','/','Studio overview'],['Worlds','/worlds/','Projects and experiences'],['Studio','/studio/','About the studio'],['Capabilities','/capabilities/','What we do'],['All projects','/all-projects/','Browse the directory'],['Content','/cook/','Watch and listen'],['Music','/track/','Releases and artists'],['Future ventures','/wait/','Ideas in development'],['Contact','/#contact','Start a conversation'],['All links','/links/','Community and social links'],['Privacy','/privacy-policy/','Privacy information']
      ].map(([name,url,description])=>h('li',{key:url},h('a',{href:url},h('strong',null,name),h('span',null,description),h('b',{'aria-hidden':true},'↗')))))),
      h('p',{className:'explore-empty',hidden:true},'No pages found. Try another search.')));
}
