import { Explore } from './explore.js';
/** Link-in-bio hubs: curated from the owner's public Linktree and website. */
import React, {useEffect, useState} from 'react';
import {FaviconLinks} from './favicon.js';
const h = React.createElement;
const social = [
  ['Gaming on YouTube','https://www.youtube.com/channel/UC7AxjbfzPFxy48B4q3GrxlA','Videos & playthroughs'],
  ['Twitch','https://www.twitch.tv/john_hizaki','Live streams'],
  ['Kick','https://kick.com/john-hizaki','Live streams'],
  ['TikTok','https://tiktok.com/@john_hizaki','Short-form content'],
  ['Instagram','https://instagram.com/asura_java','Photos & updates'],
  ['X','https://x.com/asura_java','Updates & conversation'],
  ['Threads','https://www.threads.com/@asura_java','Follow along'],
  ['Facebook','https://www.facebook.com/asurajava','Connect on Facebook'],
  ['Telegram','https://t.me/asurajava','Connect on Telegram'],
  ['Discord','https://discord.gg/R3YqfNEFJb','Join the community'],
  ['WhatsApp','https://api.whatsapp.com/send?phone=2349047287304','Start a conversation'],
  ['Email John','mailto:john@hizakilabs.com','Get in touch']
];
const work = [
  ['Hizaki Labs','/','Technology & creative work'],
  ['Explore the worlds','/worlds/','Projects and creative universes'],
  ['All projects','/all-projects/','Browse the full directory'],
  ['Hizaki Labs on YouTube','https://youtube.com/@Asura.j','Technology & creative content'],
  ['GitHub','https://github.com/Ajxrhaider','Code & repositories'],
  ['Contact Hizaki Labs','/#contact','Start a conversation']
];
const music = [
  ['Music by John Hizaki','/track/','Explore releases'],
  ['Spotify','https://open.spotify.com/artist/3k6Cy1fgDhQtNqc8AmayGD','Listen to the artist'],
  ['Podcast','https://open.spotify.com/show/5kWl29kyLskkNsVgwmkfQ0?si=c826f7587da242cd','Listen on Spotify']
];
const hubs = {
  'links.html': {title:'Everything in one place.', label:'THE LINK HUB', name:'John Hizaki', intro:'Technology, creativity, music and the communities around them.', image:'/images/john-hizaki-rebrand.png', groups:[['Explore Hizaki Labs',work],['Creator & community',social],['Music & audio',music]]},
  'labs-links.html': {title:'Make something meaningful.', label:'HIZAKI LABS / CONNECT', name:'Hizaki Labs', intro:'Explore our work, discover the studio and find the right way to connect.', image:'/images/hizaki-rebrand-icon-512.png', groups:[['Work & technology',work],['More ways to connect', [['LinkedIn','https://linkedin.com/in/john-hizaki-32ba3b3b2','Professional profile'],['X','https://x.com/asura_java','Updates & conversation'],['Instagram','https://instagram.com/asura_java','Photos & updates']]]]},
  'john-hizaki.html': {title:'Create. Play. Connect.', label:'JOHN HIZAKI / CONNECT', name:'John Hizaki', intro:'Streams, stories, music and the places we can hang out.', image:'/images/john-hizaki-rebrand.png', groups:[['Watch & connect',social],['Music & audio',music],['Explore the work',work.slice(0,2)]]}
};
export const hubPaths = Object.keys(hubs);
function Share() {
  const [ready,setReady] = useState(false); const [message,setMessage] = useState('');
  useEffect(() => setReady(true), []);
  async function share() {
    try {
      if (navigator.share) { await navigator.share({title:document.title,url:location.href}); return; }
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(location.href); setMessage('Link copied.'); return; }
      setMessage('Copy the address from your browser to share this page.');
    } catch (error) { if (error.name !== 'AbortError') setMessage('Copy the address from your browser to share this page.'); }
  }
  return ready ? h('div',{className:'hub-share'},h('button',{type:'button',onClick:share},'Share this page ↗'),h('span',{role:'status','aria-live':'polite'},message)) : null;
}
// Media loads only after a visitor explicitly opts in to the third-party player.
function MusicPreview() {
  const [loaded,setLoaded] = useState(false); const [ready,setReady] = useState(false);
  useEffect(()=>setReady(true),[]);
  return h('section',{className:'hub-preview','aria-labelledby':'music-preview-title'},h('div',null,h('p',{className:'hub-eyebrow'},'LISTEN / JOHN HIZAKI'),h('h2',{id:'music-preview-title'},'Music, right here.'),h('p',null,'Preview the artist on Spotify without leaving this page. Loading the player connects to Spotify.'),ready && !loaded && h('button',{type:'button',onClick:()=>setLoaded(true)},'Load Spotify player')),loaded ? h('iframe',{title:'John Hizaki on Spotify',src:'https://open.spotify.com/embed/artist/3k6Cy1fgDhQtNqc8AmayGD',width:'100%',height:'352',loading:'lazy',allow:'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'}) : h('a',{href:'https://open.spotify.com/artist/3k6Cy1fgDhQtNqc8AmayGD',target:'_blank',rel:'noopener noreferrer'},'Open Spotify ↗ (opens in a new tab)'));
}
export function LinkHub({path}) {
  const page = hubs[path];
  const nav = [['/links/','All links','links.html'],['/labs-links/','Hizaki Labs','labs-links.html'],['/john-hizaki/','John Hizaki','john-hizaki.html']];
  return h('html',{lang:'en'},h('head',null,h(FaviconLinks),h('meta',{charSet:'utf-8'}),h('meta',{name:'viewport',content:'width=device-width, initial-scale=1'}),h('title',null,`${page.name} links | Hizaki Labs`),h('meta',{name:'description',content:page.intro}),h('meta',{name:'theme-color',content:'#111329'}),h('link',{rel:'stylesheet',href:'/styles/link-hubs.css'}),h('link',{rel:'stylesheet',href:'/styles/cinematic.css?v=hl-rebrand-6'})),
    h('body',{className:'hub-page'},h('a',{className:'hub-skip',href:'#main'},'Skip to content'),
      h('header',{className:'hub-header'},h('a',{className:'hub-brand',href:'/'},h('img',{src:'/images/hizaki-rebrand-icon-512.png',alt:'',width:34,height:34}),'HIZAKI LABS'),h('a',{href:'/'},'Visit the website ↗')),
      h('main',{id:'main',className:'hub-main'},h('div',{className:'hub-topline'},h('span',null,page.label),h(Share)),
        h('section',{className:'hub-hero'},h('div',null,h('p',{className:'hub-eyebrow'},'A LITTLE CORNER OF THE INTERNET'),h('h1',null,page.title),h('p',{className:'hub-intro'},page.intro)),h('img',{className:'hub-avatar',src:page.image,alt:`${page.name} profile`,width:180,height:180})),
        h('nav',{className:'hub-nav','aria-label':'Choose a link hub'},nav.map(([href,label,key])=>h('a',{href,key,'aria-current':key===path?'page':undefined},label))),
        h('div',{className:'hub-groups'},page.groups.map(([title,links],index)=>h('section',{className:'hub-group',key:title},h('div',{className:'hub-group-heading'},h('span',null,String(index+1).padStart(2,'0')),h('h2',null,title),h('span',null,`${links.length} LINKS`)),h('div',{className:'hub-grid'},links.map(([label,url,description])=>h('a',{className:'hub-card',href:url,key:url,...(url.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer'}:{})},h('span',{className:'hub-card-icon','aria-hidden':'true'},label.slice(0,1)),h('span',{className:'hub-card-text'},h('strong',null,label),h('small',null,description)),h('span',{'aria-hidden':'true'},'↗'),url.startsWith('https:')&&h('span',{className:'hub-sr'},' (opens in a new tab)'))))))),
        path !== 'labs-links.html' && h(MusicPreview),
        h('aside',{className:'hub-callout'},h('p',null,'THERE’S MORE TO EXPLORE'),h('h2',null,'Ideas in motion.'),h('span',null,'See the projects, worlds and stories behind the links.'),h('a',{href:'/worlds/'},'Explore the worlds ↗'))),
      h('footer',{className:'hub-footer'},h('a',{href:'/'},'HIZAKI LABS'),h('span',null,'Technology. Creativity. Community.'),h('a',{href:'/privacy-policy/'},'Privacy')),
      h(Explore),h('script',{defer:true,src:'/js/experience.js?v=3'}),h('script',{type:'module',src:'/js/site-app.js?v=hl-rebrand-3'})));
}
