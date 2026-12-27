import {cupView,archiveView,revision} from './view.js';
const $=s=>document.querySelector(s);
const app=$('#app'), dialog=$('#detail'), root=document.documentElement;
const de=root.lang==='de', page=document.body.dataset.page;
let data, snapshot, view, activeDay, race=-1;
// Video descriptions link to ?yt=<cup>-<day>. Open that week, even after a newer Cup has started.
const linked=page==='home' && /^(\d{3,5})-[1-7]$/.exec(new URLSearchParams(location.search).get('yt'))?.[1];
let selected=Number(page)||Number(linked)||undefined;

function render(){
  if(typeof selected==='number' && !data.cups.some(c=>c.number===selected)){
    if(page!=='home'){location.replace(de?'archiv.html':'archive.html');return}
    selected=undefined;
  }
  if(page!=='archive')view=cupView(data,selected,de);
  const shown=page==='home' && selected && selected!==data.cups[0]?.number ? selected : '';
  const rev=revision(data)+shown;
  if(app.dataset.rev===rev)return;
  const scroll=$('.rail ul')?.scrollLeft;
  app.innerHTML=page==='archive'?archiveView(data,de):view.markup;
  app.dataset.rev=rev;
  if(scroll)$('.rail ul').scrollLeft=scroll;
  else showWeek();
}
function showWeek(){
  const current=$('.rail [aria-current]'), list=current?.closest('ul');
  if(list)list.scrollLeft=current.offsetLeft-list.offsetLeft-list.clientWidth/2+current.clientWidth/2;
}
function modal(html){
  $('#body').innerHTML=html;
  $('.close').setAttribute('aria-label',view.t('Close','Schließen'));
  if(!dialog.open)dialog.showModal();
}
function rules(){
  const {t,single}=view;
  modal(`<h2 id="modalName">${t('How scoring works','Punktesystem')}</h2>
  <p>${single?t('One race decides each day’s result. All twelve places count, including those of eliminated marbles. The final awards the same points as every other race.',
    'Ein Rennen entscheidet über den Tagessieg. Alle zwölf Plätze zählen, auch die der ausgeschiedenen Murmeln. Im Finale gibt es genauso viele Punkte wie an den anderen Tagen.')
    :t('Each day, 12 marbles compete in a tournament. Race points decide the daily order. The daily order then awards Cup points using the same scale.','Jeden Tag fahren 12 Murmeln in einem Turnier um Punkte. Die Rennpunkte ergeben die Tageswertung. Für die Platzierung in der Tageswertung gibt es nach derselben Skala Cup-Punkte.')}</p>
  <div class="points">${data.points.map((p,i)=>`<div>#${i+1}<b>${p}</b></div>`).join('')}</div>
  <p>${single?t('The highest total after seven days wins. Ties are broken by day wins, then podiums, then alphabetical order.',
    'Nach sieben Tagen gewinnt die Murmel mit den meisten Cup-Punkten. Bei Gleichstand zählen zuerst Tagessiege, dann Podestplätze und zuletzt die alphabetische Reihenfolge der Namen.')
    :t('After seven days the most Cup points win. Ties are broken by day wins, then race wins, then race podiums, then alphabetical order.','Nach sieben Tagen gewinnt die Murmel mit den meisten Cup-Punkten. Bei Gleichstand zählen zuerst Tagessiege, dann Rennsiege, dann Podestplätze in den Rennen und zuletzt der Name in alphabetischer Reihenfolge.')}</p>`);
}
function details(){
  const {cup,single,t,icon,watch,time,num,dayText,theme}=view, d=activeDay, r=d.races[single?0:race];
  const rows=r?r.finish.map(([name,ms,pts,hall])=>({name,score:time(ms,hall),pts})):d.rows;
  modal(`<h2 id="modalName">Cup #${num(cup.number)} · ${dayText(d.day)}</h2>
  ${d.winter?`<p>Winter Express · ${theme(d)}</p>`:''}
  ${!single && d.races.length?`<div class="chips" role="group" aria-label="${t('Results','Ergebnisse')}">${[-1,...d.races.keys()].map(i=>
    `<button type="button" data-race="${i}" aria-pressed="${i===race}"${i<0?'':` aria-label="${t('Race','Rennen')} ${i+1}"`}>${i<0?t('Day results','Tageswertung'):i+1}</button>`).join('')}</div>`:''}
  <div class="bar"><h3>${r&&!single?t('Race','Rennen')+' '+(race+1):t('Day results','Tageswertung')}</h3>${watch(d,r?.start)}</div>
  <table><thead><tr><th>#</th><th>${t('Racer','Murmel')}</th><th>${r?t('Time','Zeit'):t('Race pts','Rennpkt.')}</th><th>${r?t('Points','Punkte'):t('Cup pts','Cuppkt.')}</th></tr></thead>
  <tbody>${rows.map((entry,i)=>`<tr class="pos${i+1}"><td><b>${i+1}</b></td><th scope="row">${icon(entry.name)}${entry.name}</th><td>${entry.score??'–'}</td><td class="pts">${entry.pts}</td></tr>`).join('')}</tbody></table>`);
}
app.addEventListener('click',e=>{
  if(!view)return;
  if(e.target.closest('[data-rules]'))rules();
  const day=e.target.closest('[data-day]');
  if(day){activeDay=view.cup.days.find(d=>d.day===Number(day.dataset.day));race=-1;details();dialog.scrollTop=0}
});
dialog.addEventListener('click',e=>{
  const chip=e.target.closest('[data-race]');
  if(chip){race=Number(chip.dataset.race);details();$(`[data-race="${race}"]`).focus();return}
  if(e.target!==dialog)return;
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
    if(snapshot && dialog.open)dialog.close();
    render();snapshot=raw;
  }catch{
    // Keep the last published HTML available while the connection recovers.
  }
}
showWeek();
load();
setInterval(()=>{if(!document.hidden)load()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});

// Winter look: animated snow behind the content. The head script picks the season before the first paint.
const canvas=$('#snow'), pen=canvas.getContext('2d'), still=matchMedia('(prefers-reduced-motion: reduce)');
let flakes=[], width, height, frame, last, scrolled=scrollY;
const crystal=document.createElement('canvas');
{
  crystal.width=crystal.height=48;
  const c=crystal.getContext('2d');
  c.translate(24,24);c.strokeStyle='#eaf8ff';c.lineWidth=2.4;c.lineCap='round';
  for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-21);c.moveTo(-6,-18);c.lineTo(0,-12);c.lineTo(6,-18);c.moveTo(-4,-10);c.lineTo(0,-6);c.lineTo(4,-10);c.stroke()}
}
function fit(){
  const ratio=Math.min(devicePixelRatio||1,2);
  // Mobile browsers resize while their address bar moves. Keep the flakes where they are.
  const fresh=width!==innerWidth||!flakes.length;
  width=innerWidth;height=innerHeight;
  canvas.width=width*ratio;canvas.height=height*ratio;
  pen.setTransform(ratio,0,0,ratio,0,0);
  if(fresh)flakes=Array.from({length:Math.min(150,Math.round(width*height/9000)+24)},()=>{
    const near=Math.random()**2;
    return {x:Math.random()*width,y:Math.random()*height,near,size:1+near*3.2,fall:18+near*46,sway:Math.random()*7,spin:Math.random()*6,star:near>.55};
  });
}
function draw(now){
  const dt=Math.min(.05,(now-(last??now))/1000), shift=scrollY-scrolled;
  last=now;scrolled=scrollY;
  pen.clearRect(0,0,width,height);
  pen.fillStyle='#e6f6ff';
  for(const f of flakes){
    f.y+=f.fall*dt-shift*(.15+f.near*.35);f.x+=Math.sin(now/1700+f.sway)*(5+f.near*13)*dt;f.spin+=dt*.5;
    const span=height+30;
    f.y=((f.y+15)%span+span)%span-15;
    f.x=((f.x+15)%(width+30)+width+30)%(width+30)-15;
    pen.globalAlpha=.25+f.near*.5;
    if(f.star){const s=f.size*4.4;pen.save();pen.translate(f.x,f.y);pen.rotate(f.spin);pen.drawImage(crystal,-s/2,-s/2,s,s);pen.restore()}
    else{pen.beginPath();pen.arc(f.x,f.y,f.size,0,7);pen.fill()}
  }
  frame=still.matches?0:requestAnimationFrame(draw);
}
function season(){
  cancelAnimationFrame(frame);
  const on=root.dataset.season==='winter';
  $('#season').setAttribute('aria-pressed',on);
  $('meta[name=theme-color]').content=on?'#081130':'#0c1415';
  last=undefined;
  if(on && !document.hidden){fit();frame=requestAnimationFrame(draw)}
}
$('#season').addEventListener('click',()=>{
  const next=root.dataset.season==='winter'?'factory':'winter';
  root.dataset.season=next;
  // Only remember a deviation, so the default can still change with the calendar.
  try{next===window.defaultSeason()?localStorage.removeItem('duwag-weekly-cup.season'):localStorage.setItem('duwag-weekly-cup.season',next)}catch{}
  season();
});
addEventListener('resize',()=>{if(root.dataset.season==='winter'){fit();if(still.matches)draw(performance.now())}});
document.addEventListener('visibilitychange',season);
still.addEventListener('change',season);
season();
