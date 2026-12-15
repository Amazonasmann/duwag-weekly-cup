const $ = s => document.querySelector(s);
const app = $('#app'), dialog = $('#detail');
let de = (localStorage.getItem('cup-lang') || navigator.language).startsWith('de');
const t = (en, german) => de ? german : en;
const num = n => String(n).padStart(3, '0');
const days = [1,2,3,4,5,6,7];
const dayText = n => t('Day ', 'Tag ') + n;
const time = ms => ms == null ? '—' : Math.floor(ms/60000) + ':' + String(Math.floor(ms/1000)%60).padStart(2,'0') + '.' + String(ms%1000).padStart(3,'0');
let data, selected, cup, snapshot, activeDay, race;
const icon = (name, cls='') => {
  const i = data.racers.indexOf(name);
  return `<i aria-hidden="true" class="ball ${cls}" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*50}%"></i>`;
};
const watch = (d,seconds=0) => `<a class="watch" href="https://youtu.be/${d.video}?t=${seconds}" target="_blank" rel="noopener">▶ &nbsp;${t('Watch on YouTube','Auf YouTube ansehen')}</a>`;
function standings() {
  const started = cup.days.length > 0;
  const rows = started ? cup.standings : [...data.racers].sort().map(name=>({name}));
  const labels = [t('Day wins','Tagessiege'),t('Race wins','Rennsiege'),t('Podiums','Podien')];
  const short = de ? ['TS','RS','P'] : ['DW','RW','P'];
  return `<div class="section-title"><h2>${started?t('Standings','Gesamtwertung'):t('Starting grid','Starterfeld')}</h2>
  <button class="rules" data-rules>ⓘ &nbsp;${t('Scoring','Punktesystem')}</button></div>
  ${!started?`<p class="notice">${t('The grid is alphabetical until the first tournament goes public.','Bis zur Veröffentlichung des ersten Turniers ist das Starterfeld alphabetisch sortiert.')}</p>`:''}
  <div class="panel board"><table>
  <thead><tr><th>#</th><th>${t('Racer','Murmel')}</th>${labels.map((l,i)=>`<th class="stat" aria-label="${l}"><span>${l}</span><abbr title="${l}">${short[i]}</abbr></th>`).join('')}<th>${t('Points','Punkte')}</th></tr></thead>
  <tbody>${rows.map((r,i)=>`<tr class="${started?'pos'+(i+1):''}"><td><b>${started?i+1:'–'}</b></td><th scope="row">${icon(r.name)}${r.name}</th>
  <td class="stat">${r.cups??'–'}</td><td class="stat">${r.wins??'–'}</td><td class="stat">${r.pod??'–'}</td><td class="pts">${r.pts??'–'}</td></tr>`).join('')}</tbody></table></div>
  <p class="legend">${labels.map((l,i)=>`<b>${short[i]}</b> ${l}`).join(' · ')}</p>`;
}
function schedule(){
  return `<div class="section-title"><h2>${t('Race days','Renntage')}</h2><span class="count">${cup.days.length} / 7</span></div>
  <div class="panel schedule">${days.map(n=>{
    const d = cup.days.find(row=>row.day===n);
    const label = n===7 ? t('Day 7 · Final','Tag 7 · Finale') : dayText(n);
    return d ? `<button class="fixture ready" data-day="${n}"><span class="play">▶</span><b>${label}</b><span class="winner">${icon(d.rows[0].name)}${d.rows[0].name}</span><span class="arrow">›</span></button>` :
      `<div class="fixture"><span class="pending"></span><b>${label}</b><span>${t('Upcoming','Ausstehend')}</span></div>`;
  }).join('')}</div>
  <p class="fine">${t('Only public tournament videos count. Open a race day for results and replays.','Nur öffentliche Turniervideos zählen. Öffne einen Renntag für Ergebnisse und Wiederholungen.')}</p>`;
}
function render(){
  document.documentElement.lang = de?'de':'en';
  $('#lang').textContent = de?'EN':'DE';
  $('#lang').setAttribute('aria-label',de?'Switch to English':'Auf Deutsch wechseln');
  cup = data.cups.find(c=>c.number===selected) || data.cups[0] || {number:1,days:[],standings:[]};
  const leader = cup.standings[0];
  const options = data.cups.map(c=>`<option value="${c.number}" ${c===cup?'selected':''}>Cup #${num(c.number)}</option>`).join('');
  app.innerHTML = `<section class="hero"><div class="wrap stage">
  <div class="scene" aria-hidden="true">${icon('Mochi','pink')}${icon('Bolt','yellow')}${icon('Bubbles','blue')}</div>
  <div class="headline"><div class="series"><span class="checkered"></span> Duwag Races</div>
  <h1>Weekly <em>Cup</em></h1>
  <div class="facts">${t('12 marbles','12 Murmeln')} <i></i> ${t('7 race days','7 Renntage')} <i></i> ${t('1 champion','1 Champion')}</div>
  </div></div></section>
  <div class="wrap"><div class="strip">${options && data.cups.length>1 ? `<select id="cup" aria-label="Cup">${options}</select>` : `<strong>Cup #${num(cup.number)}</strong>`}
  <div class="progress">${days.map(day=>`<i class="${cup.days.some(d=>d.day===day)?'done':''}"></i>`).join('')}</div>
  <a class="status" href="#days">${leader?`${cup.days.length===7?'Champion':t('Leader','In Führung')} &nbsp;${icon(leader.name)}<b>${leader.name}</b>`:t('Awaiting Day 1','Start mit Tag 1')}<span aria-hidden="true">↓</span></a></div>
  <div class="layout"><section>${standings()}</section><aside id="days">${schedule()}</aside></div></div>`;
  $('#cup')?.addEventListener('change',e=>{selected=Number(e.target.value);render()});
}
function modal(html){
  $('#body').innerHTML=html;
  $('.close').setAttribute('aria-label',t('Close','Schließen'));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
function rules(){
  modal(`<h2 id="modalName">${t('Scoring','Punktesystem')}</h2>
  <p>${t('Each day, 12 marbles compete in 10 races. Race points decide the daily order. The daily order then awards Cup points using the same scale.','Jeden Tag fahren 12 Murmeln in 10 Rennen um Punkte. Die Rennpunkte ergeben die Tageswertung. Für die Platzierung in der Tageswertung gibt es nach derselben Skala Cup-Punkte.')}</p>
  <div class="points">${data.points.map((p,i)=>`<div>#${i+1}<b>${p}</b></div>`).join('')}</div>
  <p>${t('After seven days the most Cup points win. Ties are broken by day wins, then race wins, then race podiums, then alphabetical order.','Nach sieben Tagen gewinnt die Murmel mit den meisten Cup-Punkten. Bei Gleichstand zählen zuerst Tagessiege, dann Rennsiege, dann Podestplätze in den Rennen und zuletzt der Name in alphabetischer Reihenfolge.')}</p>`);
}
function details(){
  const d=activeDay, r=d.races[race];
  const rows=r?r.finish.map(([name,ms,pts])=>({name,score:time(ms),pts})):d.rows;
  modal(`<h2 id="modalName">Cup #${num(cup.number)} · ${dayText(d.day)}</h2>
  <div class="chooser"><label>${t('Results','Ergebnisse')} <select id="race">
  <option value="-1">${t('Day results','Tageswertung')}</option>
  ${d.races.map((_,i)=>`<option value="${i}" ${i===race?'selected':''}>${t('Race','Rennen')} ${i+1}</option>`).join('')}</select></label>
  ${watch(d,r?.start)}</div>
  <table><thead><tr><th>#</th><th>${t('Racer','Murmel')}</th><th>${r?t('Time','Zeit'):t('Race pts','Rennpkt.')}</th><th>${r?t('Points','Punkte'):t('Cup pts','Cuppkt.')}</th></tr></thead>
  <tbody>${rows.map((entry,i)=>`<tr class="pos${i+1}"><td><b>${i+1}</b></td><th scope="row">${icon(entry.name)}${entry.name}</th><td>${entry.score??'–'}</td><td class="pts">${entry.pts}</td></tr>`).join('')}</tbody></table>`);
  $('#race').onchange=e=>{race=Number(e.target.value);details();$('#race').focus()};
}
app.addEventListener('click',e=>{
  if(e.target.closest('[data-rules]'))rules();
  const day=e.target.closest('[data-day]');
  if(day){activeDay=cup.days.find(d=>d.day===Number(day.dataset.day));race=-1;details()}
  if(e.target.closest('[data-retry]'))load();
});
dialog.addEventListener('click',e=>{if(e.target!==dialog)return;
  const box=dialog.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();
});
$('#lang').onclick=()=>{de=!de;localStorage.setItem('cup-lang',de?'de':'en');if(data)render();else load()};
async function load(){
  try{
    const res=await fetch('./standings.json',{cache:'no-store'});
    if(!res.ok)throw Error();
    const raw=await res.text();
    if(raw===snapshot)return;
    data=JSON.parse(raw);
    if(dialog.open)dialog.close();
    render();snapshot=raw;
  }catch{
    if(!snapshot)app.innerHTML=`<div class="wrap error"><h2>${t('Standings unavailable','Tabelle nicht verfügbar')}</h2><button class="rules" data-retry>${t('Retry','Erneut versuchen')}</button></div>`;
  }
}
load();
setInterval(()=>{if(!document.hidden)load()}, 120000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
