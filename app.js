import { cupView,archiveView,cupPath } from './view.js';
const $ = s => document.querySelector(s);
const app = $('#app'), dialog = $('#detail');
const de = document.documentElement.lang === 'de';
const page=document.body.dataset.page;
let data, selected=Number(page)||undefined, cup, snapshot, activeDay, race, t, icon, watch, time, num, dayText;
function render(){
  if(page==='archive'){app.innerHTML=archiveView(data,de);return}
  if(selected && !data.cups.some(c=>c.number===selected)){location.replace(de?'archiv.html':'archive.html');return}
  const view = cupView(data,selected,de);
  ({cup,t,icon,watch,time,num,dayText}=view);
  app.innerHTML=view.markup;
  $('#cup')?.addEventListener('change',e=>{location.href=cupPath(Number(e.target.value),de)});
}
function modal(html){
  $('#body').innerHTML=html;
  $('.close').setAttribute('aria-label',t('Close','Schließen'));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
function rules(){
  modal(`<h2 id="modalName">${t('Scoring','Punktesystem')}</h2>
  <p>${t('Each day, 12 marbles compete in a tournament. Race points decide the daily order. The daily order then awards Cup points using the same scale.','Jeden Tag fahren 12 Murmeln in einem Turnier um Punkte. Die Rennpunkte ergeben die Tageswertung. Für die Platzierung in der Tageswertung gibt es nach derselben Skala Cup-Punkte.')}</p>
  <div class="points">${data.points.map((p,i)=>`<div>#${i+1}<b>${p}</b></div>`).join('')}</div>
  <p>${t('After seven days the most Cup points win. Ties are broken by day wins, then race wins, then race podiums, then alphabetical order.','Nach sieben Tagen gewinnt die Murmel mit den meisten Cup-Punkten. Bei Gleichstand zählen zuerst Tagessiege, dann Rennsiege, dann Podestplätze in den Rennen und zuletzt der Name in alphabetischer Reihenfolge.')}</p>`);
}
function details(){
  const d=activeDay, r=d.races[race];
  const rows=r?r.finish.map(([name,ms,pts,hall])=>({name,score:time(ms,hall),pts})):d.rows;
  modal(`<h2 id="modalName">Cup #${num(cup.number)} · ${dayText(d.day)}</h2>
  ${d.winter?`<p>Winter Express · ${t(d.winter.name,d.winter.de)}</p>`:''}
  <div class="chooser"><label>${t('Results','Ergebnisse')} <select id="race">
  <option value="-1">${t('Day results','Tageswertung')}</option>
  ${d.races.map((_,i)=>`<option value="${i}" ${i===race?'selected':''}>${t('Race','Rennen')} ${i+1}</option>`).join('')}</select></label>
  ${watch(d,r?.start)}</div>
  <table><thead><tr><th>#</th><th>${t('Racer','Murmel')}</th><th>${r?t('Time','Zeit'):t('Race pts','Rennpkt.')}</th><th>${r?t('Points','Punkte'):t('Cup pts','Cuppkt.')}</th></tr></thead>
  <tbody>${rows.map((entry,i)=>`<tr class="pos${i+1}"><td><b>${i+1}</b></td><th scope="row">${icon(entry.name)}${entry.name}</th><td>${entry.score??'–'}</td><td class="pts">${entry.pts}</td></tr>`).join('')}</tbody></table>`);
  $('#race').onchange=e=>{race=Number(e.target.value);details();$('#race').focus()};
}
app.addEventListener('click',e=>{
  if(!t)return load();
  if(e.target.closest('[data-rules]'))rules();
  const day=e.target.closest('[data-day]');
  if(day){activeDay=cup.days.find(d=>d.day===Number(day.dataset.day));race=-1;details()}
  if(e.target.closest('[data-retry]'))load();
});
dialog.addEventListener('click',e=>{if(e.target!==dialog)return;
  const box=dialog.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();
});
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
    // Keep the last published HTML available while the connection recovers.
  }
}
load();
setInterval(()=>{if(!document.hidden)load()}, 30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
