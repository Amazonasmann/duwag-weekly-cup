import fs from 'node:fs';
import { site } from './cup-metadata.mjs';
import { cupView,archiveView,cupPath,revision,weekDates } from '../../view.js';

export function renderPages(data) {
  const pages = { 'standings.json': JSON.stringify(data)+'\n', 'index.html': renderPage(data), 'de.html': renderPage(data,true) };
  pages['archive.html']=renderPage(data,false,'archive');
  pages['archiv.html']=renderPage(data,true,'archive');
  for(const cup of data.cups)for(const de of [false,true]){
    pages[cupPath(cup.number,de)]=renderPage(data,de,cup.number);
  }
  const html=Object.keys(pages).filter(p=>p.endsWith('.html'));
  pages['sitemap.xml']='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    html.map(p=>'  <url><loc>'+site+(p==='index.html'?'':p)+'</loc></url>').join('\n')+'\n</urlset>\n';
  return pages;
}

export function renderPage(data, de = false, page='home') {
  const template = fs.readFileSync(new URL('./cup-template.html', import.meta.url), 'utf8');
  const lang = de ? 'de' : 'en';
  const archive=page==='archive', single=typeof page==='number';
  const route=ger=>archive?(ger?'archiv.html':'archive.html'):single?cupPath(page,ger):ger?'de.html':'';
  const url=site+route(de);
  const title = archive ? (de?'Cup-Archiv und Videos | Duwag Weekly Cup':'Cup Archive & Replays | Duwag Weekly Cup') :
    (de ? 'Murmelrennen – Tabelle und Ergebnisse | Duwag Weekly Cup'
    : 'Marble Race Standings & Results | Duwag Weekly Cup')+(single?' #'+String(page).padStart(3,'0'):'');
  const dates=single?weekDates(data.cups.find(c=>c.number===page)??{},de):'';
  const description = (dates?dates+'. ':'')+(archive ? (de?'Alle Wochen im Überblick mit Ergebnissen, Tagessiegen und Videos des Duwag Weekly Cup.':'Browse Duwag Weekly Cup standings, daily winners and race videos by week.') : de
    ? 'Verfolge die Murmelrennen des Duwag Weekly Cup mit zwölf Murmeln, sieben Renntagen, Gesamtwertung, Einzelzeiten und Wiederholungen auf YouTube.'
    : 'Follow 12 jelly marbles through seven days of racing in the Duwag Weekly Cup. Check Cup standings, daily results, finish times and race replays.');
  const markup = archive ? archiveView(data,de) : cupView(data,single?page:undefined,de).markup;
  const home=de?'./de.html':'./';
  const fields = {
    lang, url, title, description, site, content: markup, stats:de?'Aufrufe':'Page views',
    home,page,rev:revision(data),enUrl:site+route(false),deUrl:site+route(true),
    navUrl:archive?home:(de?'archiv.html':'archive.html'),
    navLabel:archive?(de?'Aktuelle Woche':'Latest week'):(de?'Alle Wochen':'All weeks'),
    archiveUrl:de?'archiv.html':'archive.html', archiveLabel:de?'Alle Rennwochen':'All race weeks',
    seasonLabel:de?'Winterlook mit Schnee':'Winter look with snow',
    alternate: './'+route(!de), other: de ? 'en':'de', label: de?'EN':'DE',
    switch: de ? 'Switch to English' : 'Auf Deutsch wechseln',
    structured: JSON.stringify({
      '@context': 'https://schema.org', '@type':'WebPage', name:title, description, url,
      inLanguage: lang, image:site+'trophy.webp',
      publisher:{'@type':'Organization', name:'Duwag Simulations', url:'https://www.youtube.com/@DuwagSimulations', logo:site+'logo.webp'}
    })
  };
  return template.replace(/{{(\w+)}}/g, (_, key) => fields[key]);
}
