// Shared by the static GitHub Pages export and the interactive browser view.
export const cupPath=(number,de)=>'cup-'+String(number).padStart(3,'0')+(de?'-de':'')+'.html';
const DAYS=[1,2,3,4,5,6,7];
const MONTHS={en:['January','February','March','April','May','June','July','August','September','October','November','December'],
  de:['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember']};
const WEEKDAYS={en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],de:['So','Mo','Di','Mi','Do','Fr','Sa']};
const PLAY='<svg viewBox="0 0 68 48" aria-hidden="true"><rect width="68" height="48" rx="13" fill="#f3202c"/><path d="M27 13.5v21L45.5 24Z" fill="#fff"/></svg>';
const FLAKE='<svg class="flake" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 1V23M9 3L12 6 15 3M9 21L12 18 15 21M2.5 6.5L21.5 17.5M2.7 10L6.8 9 5.7 4.9M18.3 19.1L17.2 15 21.3 14M2.5 17.5L21.5 6.5M2.7 14L6.8 15 5.7 19.1M18.3 4.9L17.2 9 21.3 10"/></svg>';

// Lets the browser keep the published HTML when it already shows the same data.
export function revision(data){
  let h=5381;
  for(const c of JSON.stringify(data))h=(h*33^c.codePointAt(0))>>>0;
  return h.toString(36);
}

// Written out by hand so that Node and every browser produce the same text.
function dayDate(cup,day){
  if(!cup.start)return;
  const d=new Date(cup.start+'T12:00:00Z');
  d.setUTCDate(d.getUTCDate()+day-1);
  return {d:d.getUTCDate(),m:d.getUTCMonth(),y:d.getUTCFullYear(),w:d.getUTCDay()};
}
export function weekDates(cup,de){
  const a=dayDate(cup,1),b=dayDate(cup,7);
  if(!a)return '';
  const month=x=>MONTHS[de?'de':'en'][x.m], day=x=>x.d+(de?'.':'');
  if(a.y!==b.y)return `${day(a)} ${month(a)} ${a.y} – ${day(b)} ${month(b)} ${b.y}`;
  return a.m===b.m ? `${day(a)}–${day(b)} ${month(b)} ${b.y}` : `${day(a)} ${month(a)} – ${day(b)} ${month(b)} ${b.y}`;
}
function shortDate(cup,day,de){
  const x=dayDate(cup,day);
  return x ? WEEKDAYS[de?'de':'en'][x.w]+(de?`, ${x.d}.${x.m+1}.`:`, ${x.d} ${MONTHS.en[x.m].slice(0,3)}`) : '';
}

function kit(data,de){
  const t=(en,ger)=>de?ger:en;
  const num=n=>String(n).padStart(3,'0');
  const icon=(name,cls='')=>{
    const i=data.racers.indexOf(name);
    return `<i aria-hidden="true" class="ball ${cls}" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*50}%"></i>`;
  };
  const dayText=n=>t('Day ','Tag ')+n;
  const url=(d,seconds)=>'https://www.youtube.com/watch?v='+d.video+(seconds?'&amp;t='+seconds+'s':'');
  const theme=d=>d.winter?t(d.winter.name,d.winter.de):'';
  // The named link carries the label. The picture repeats its target for pointer users only.
  const title=(d,text=dayText(d.day))=>`<b><a href="${url(d)}" target="_blank" rel="noopener" aria-label="${text}${d.winter?' · '+theme(d):''} · ${t('Watch on YouTube','Auf YouTube ansehen')}">${PLAY}${text}</a></b>`;
  const video=(d,big)=>`<a class="thumb" href="${url(d)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
    <span class="blank">${d.day}</span><img src="thumbs/${d.video}${big?'-l':''}.jpg" alt="" width="640" height="360" loading="lazy" onerror="this.remove()"></a>`;
  const status=cup=>cup.days.length===7?'Champion':cup.days.length?t('In the lead','In Führung'):'';
  return {t,num,icon,dayText,url,theme,title,video,status};
}

// One finished or running week with all of its videos in a single row.
function weekPanel(cup,data,de,level='h2'){
  const {t,num,icon,title,video,status,theme}=kit(data,de), leader=cup.standings[0];
  return `<article class="week"><header><div><${level}><a href="${cupPath(cup.number,de)}">Cup #${num(cup.number)}</a></${level}>
    <p>${[weekDates(cup,de),cup.days.some(d=>d.winter)?'Winter Express':'',cup.days.length<7?t(`${cup.days.length} of 7 race days`,`${cup.days.length} von 7 Renntagen`):''].filter(Boolean).join(' · ')}</p></div>
    <div class="lead">${icon(leader.name)}<span>${status(cup)}<b>${leader.name}</b></span><span>${t('Points','Punkte')}<b>${leader.pts}</b></span></div>
    <a class="button" href="${cupPath(cup.number,de)}">${t('Open week','Woche öffnen')}</a></header>
    <ol class="reel">${cup.days.map(d=>`<li>${video(d)}${title(d)}<span>${d.rows[0].name}</span>${d.winter?`<small>${theme(d)}</small>`:''}</li>`).join('')}</ol></article>`;
}

export function archiveView(data,de){
  const {t}=kit(data,de);
  return `<div class="art" aria-hidden="true"></div>
    <section class="wrap hero small"><h1>${t('All race weeks','Alle Rennwochen')}</h1>
    <p>${t('Every Weekly Cup with its seven race videos, daily winners and the final table.','Jeder Weekly Cup mit seinen sieben Rennvideos, den Tagessiegern und der Endtabelle.')}</p></section>
    <section class="wrap weeks">${data.cups.map(c=>weekPanel(c,data,de)).join('') || `<div class="week empty"><h2>${t('The first Cup starts soon','Der erste Cup startet bald')}</h2>
      <a class="button" href="${de?'de.html':'./'}">${t('Meet the racers','Zum Starterfeld')}</a></div>`}</section>`;
}

export function cupView(data,selected,de){
  const k=kit(data,de), {t,num,icon,dayText,url,theme,title,video,status}=k;
  const time=(ms,hall)=>ms==null?(hall?t('Out · Hall ','Aus · Halle ')+hall:'—'):Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
  const watch=(d,seconds=0)=>`<a class="button gold" href="${url(d,seconds)}" target="_blank" rel="noopener">${seconds?t('Watch this race','Dieses Rennen ansehen'):t('Watch on YouTube','Auf YouTube ansehen')}</a>`;
  const cup=data.cups.find(c=>c.number===selected)||data.cups[0]||{number:1,days:[],standings:[]};
  const at=data.cups.indexOf(cup), newer=data.cups[at-1], older=at<0?undefined:data.cups[at+1];
  const started=cup.days.length>0, done=cup.days.length===7, leader=cup.standings[0];
  // The feed may confirm an earlier day later. Only feature a published race of this Cup.
  const latest=cup.days.reduce((last,d)=>!last||d.day>last.day?d:last,null);
  const winter=cup.days.some(d=>d.winter);
  // Both the browser and Pages can derive the format from released races alone.
  const single=started && cup.days.every(d=>d.winter && d.races.length===1);
  const dayName=n=>n===7?t('Day 7 · Final','Tag 7 · Finale'):dayText(n);

  const hero=`<div class="art" aria-hidden="true"></div>
  <section class="wrap hero"><p class="series">${winter?FLAKE+' Winter Express':'Duwag Races'}</p>
    <h1><span class="sr">Duwag </span>Weekly Cup <span class="no">#${num(cup.number)}</span></h1>
    <p>${[weekDates(cup,de),started&&!done?t(`Day ${latest.day} of 7`,`Tag ${latest.day} von 7`):''].filter(Boolean).join(' · ')||t('12 marbles, 7 race days, 1 champion','12 Murmeln, 7 Renntage, 1 Champion')}</p>
    ${leader?`<p class="lead">${icon(leader.name)}<span>${status(cup)}<b>${leader.name}</b></span><span>${t('Points','Punkte')}<b>${leader.pts}</b></span></p>`:''}
    <div class="featured">${latest?`<a class="button gold" href="${url(latest)}" target="_blank" rel="noopener">
      ${latest.winter?dayText(latest.day)+' · '+theme(latest):latest.day===7?t('Watch the final','Finale ansehen'):t('Watch Day '+latest.day,'Tag '+latest.day+' ansehen')}</a>
      <a class="button" href="#standings">${t('Standings','Zur Tabelle')}</a>`:`<a class="button gold" href="#standings">${t('Meet the racers','Zum Starterfeld')}</a>`}</div>
  </section>`;

  const step=(c,label,arrow)=>c?`<a class="button" href="${cupPath(c.number,de)}">${arrow==='‹'?'‹ ':''}${label}${arrow==='›'?' ›':''}</a>`:'';
  const rail=data.cups.length?`<nav class="wrap rail" aria-label="${t('Race weeks','Rennwochen')}">
    <div class="bar"><h2>${t('Race weeks','Rennwochen')}</h2><div>${step(newer,t('Newer','Neuere'),'‹')}${step(older,t('Older','Ältere'),'›')}<a class="button" href="${de?'archiv.html':'archive.html'}">${t('All weeks','Alle Wochen')}</a></div></div>
    <ul>${data.cups.map(c=>`<li><a href="${cupPath(c.number,de)}"${c===cup?' aria-current="true"':''}>${icon(c.standings[0].name)}
      <span><b>Cup #${num(c.number)}</b>${weekDates(c,de)?`<small>${weekDates(c,de)}</small>`:''}<small>${c.days.length===7?'Champion '+c.standings[0].name:t(`Running · Day ${Math.max(...c.days.map(d=>d.day))} of 7`,`Läuft · Tag ${Math.max(...c.days.map(d=>d.day))} von 7`)}</small></span></a></li>`).join('')}
      ${data.cups.length===1?`<li class="next"><span>${done?t('The next Cup will appear here. This week stays available.','Hier erscheint der nächste Cup. Diese Woche bleibt abrufbar.'):t('Past weeks will collect here.','Hier sammeln sich die vergangenen Wochen.')}</span></li>`:''}</ul></nav>`:'';

  const card=n=>{
    const d=cup.days.find(row=>row.day===n), big=d&&d===latest;
    if(!d)return `<li class="race soon"><span class="thumb"><span class="blank" aria-hidden="true">${n}</span></span><div><b>${dayName(n)}</b><small>${[shortDate(cup,n,de),t('Upcoming','Ausstehend')].filter(Boolean).join(' · ')}</small></div></li>`;
    const results=`<button type="button" data-day="${n}" aria-label="${t('Results','Ergebnisse')} ${dayText(n)}">${t('Results','Ergebnisse')}</button>`;
    const short=single && d.shorts[0];
    return `<li class="race${big?' big':''}">${video(d,big)}<div>${title(d,dayName(n))}<small>${[shortDate(cup,n,de),theme(d)].filter(Boolean).join(' · ')}</small>
      <span class="winner">${icon(d.rows[0].name)}${d.rows[0].name}</span>
      ${short?`<div class="race-links">${results}<a href="https://www.youtube.com/shorts/${short}" target="_blank" rel="noopener" aria-label="Short · ${dayText(n)}">Short</a></div>`:results}</div></li>`;
  };
  const videos=started?`<section class="wrap" id="days"><div class="bar"><h2>${t('Watch the races','Die Rennen auf YouTube')}</h2><span>${t(`${cup.days.length} of 7 race days`,`${cup.days.length} von 7 Renntagen`)}</span></div>
    <ol class="races">${[latest.day,...DAYS.filter(n=>n!==latest.day)].map(card).join('')}</ol></section>`:'';

  const rows=started?cup.standings:[...data.racers].sort().map(name=>({name}));
  const labels=[[t('Day wins','Tagessiege'),t('DW','TS'),'cups'],[t('Race wins','Rennsiege'),t('RW','RS'),'wins'],[t('Podiums','Podien'),'P','pod']]
    .filter(([,,key])=>!single || key!=='wins');
  const place=(name,n)=>{
    const p=1+(cup.days.find(d=>d.day===n)?.rows.findIndex(r=>r.name===name)??-1);
    return `<td class="day">${p?`<span class="p${p}">${p}</span>`:'·'}</td>`;
  };
  const table=`<section id="standings"><div class="bar"><h2>${started?t('Standings','Gesamtwertung'):t('Starting grid','Starterfeld')}</h2>
      <button type="button" class="button" data-rules>${t('How scoring works','Punktesystem')}</button></div>
    ${started?'':`<p class="note">${t('The grid is alphabetical until the first tournament goes public.','Bis zur Veröffentlichung des ersten Turniers ist das Starterfeld alphabetisch sortiert.')}</p>`}
    <div class="board"><table><thead><tr><th>#</th><th>${t('Racer','Murmel')}</th>${started?DAYS.map(n=>`<th class="day"><abbr title="${t('Place on Day ','Platz an Tag ')+n}">${t('D','T')}${n}</abbr></th>`).join(''):''}
      ${labels.map(([l,s])=>`<th class="stat" aria-label="${l}"><span>${l}</span><abbr title="${l}">${s}</abbr></th>`).join('')}<th>${t('Points','Punkte')}</th></tr></thead>
    <tbody>${rows.map((r,i)=>`<tr class="${started?'pos'+(i+1):''}"><td><b>${started?i+1:'–'}</b></td><th scope="row">${icon(r.name)}${r.name}</th>${started?DAYS.map(n=>place(r.name,n)).join(''):''}
      ${labels.map(([,,key])=>`<td class="stat">${r[key]??'–'}</td>`).join('')}<td class="pts">${r.pts??'–'}</td></tr>`).join('')}</tbody></table></div>
    <p class="legend">${labels.map(([l,s])=>`<b>${s}</b> ${l}`).join(' · ')}</p></section>`;

  const second=cup.standings[1], gap=second?leader.pts-second.pts:0;
  const side=`<aside>${leader?`<div class="champ">${icon(leader.name)}<div><span>${status(cup)}</span><strong>${leader.name}</strong>
      <p>${gap?t(`${gap} ${gap===1?'point':'points'} ahead of ${second.name}`,`${gap} ${gap===1?'Punkt':'Punkte'} vor ${second.name}`):t(`Level on points with ${second.name}`,`Punktgleich mit ${second.name}`)}</p></div></div>`:''}
    <div class="guide"><h3>${t('How the marble race works','So läuft das Murmelrennen')}</h3>
    <p>${single?t('One race a day. Twelve marbles start, but only six reach the fifth hall. Each marble earns Cup points for its place. The highest total after seven days wins.',
      'Jeden Tag gibt es ein Rennen. Zwölf Murmeln starten, nur sechs erreichen die fünfte Halle. Die Platzierung bestimmt die Cup-Punkte. Wer nach sieben Tagen die meisten Punkte hat, gewinnt.')
      :winter?t('In Winter Express, all twelve marbles restart every race. Red lift doors mark elimination from that race. All twelve places count toward the daily result. The daily order decides the Cup points.',
      'Im Winter Express starten alle zwölf Murmeln in jedem Rennen neu. Rote Aufzugstüren zeigen das Aus für dieses Rennen. Alle zwölf Plätze zählen für die Tageswertung. Die Tagesplatzierung bestimmt die Cup-Punkte.')
      :t('Twelve jelly marbles race through ten factory obstacle courses per day. Soft body physics lets them bounce, stretch and squeeze through narrow gaps. The daily standings decide how many Cup points each marble earns. The highest total after seven days wins.',
      'Zwölf Murmeln treten an jedem Renntag auf zehn Hindernisbahnen an. Die Physiksimulation lässt sie abprallen, sich verformen und durch enge Lücken quetschen. Die Tageswertung bestimmt die Cup-Punkte. Nach sieben Tagen gewinnt die Murmel mit den meisten Punkten.')}</p></div></aside>`;

  const others=data.cups.filter(c=>c!==cup).slice(0,3);
  const more=others.length?`<section class="wrap weeks"><div class="bar"><h2>${t('More race weeks','Weitere Rennwochen')}</h2></div>${others.map(c=>weekPanel(c,data,de,'h3')).join('')}</section>`:'';
  return {markup:`${hero}${rail}${videos}<div class="wrap layout">${table}${side}</div>${more}`,cup,single,t,icon,watch,time,num,dayText,theme};
}
