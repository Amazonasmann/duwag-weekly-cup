// Shared by the static GitHub Pages export and the interactive browser view.
export function cupView(data, selected, de) {
  const t = (en, german) => de ? german : en;
  const num = n => String(n).padStart(3, '0');
  const days = [1,2,3,4,5,6,7];
  const dayText = n => t('Day ', 'Tag ') + n;
  const time = ms => ms == null ? '—' : Math.floor(ms/60000) + ':' + String(Math.floor(ms/1000)%60).padStart(2,'0') + '.' + String(ms%1000).padStart(3,'0');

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
      return d ? `<button class="fixture ready" data-day="${n}"><span class="play" aria-hidden="true">≡</span><b>${label}</b><span class="winner">${icon(d.rows[0].name)}${d.rows[0].name}</span><span class="arrow">›</span></button>` :
        `<div class="fixture"><span class="pending"></span><b>${label}</b><span>${t('Upcoming','Ausstehend')}</span></div>`;
    }).join('')}</div>
    <p class="fine">${t('Only public tournament videos count. Open a race day for results and replays.','Nur öffentliche Turniervideos zählen. Öffne einen Renntag für Ergebnisse und Wiederholungen.')}</p>
    <div class="guide"><h3>${t('How the marble race works','So läuft das Murmelrennen')}</h3>
    <p class="fine">${t('Twelve jelly marbles race through ten factory obstacle courses per day. Soft body physics lets them bounce, stretch and squeeze through narrow gaps. The daily standings decide how many Cup points each marble earns. The highest total after seven days wins.',
    'Zwölf Murmeln treten an jedem Renntag auf zehn Hindernisbahnen an. Die Physiksimulation lässt sie abprallen, sich verformen und durch enge Lücken quetschen. Die Tageswertung bestimmt die Cup-Punkte. Nach sieben Tagen gewinnt die Murmel mit den meisten Punkten.')}</p>
    ${cup.days.length?`<h3>${t('Tournament replays','Turniere auf YouTube')}</h3>
    ${cup.days.map(d=>`<a class="replay" href="https://www.youtube.com/watch?v=${d.video}">${dayText(d.day)} · ${t('Marble race tournament','Murmelrennen')} #${num(cup.number)} ↗</a>`).join('')}`:''}</div>`;
  }
  const cup = data.cups.find(c=>c.number===selected) || data.cups[0] || {number:1,days:[],standings:[]};
    const leader = cup.standings[0];
    const options = data.cups.map(c=>`<option value="${c.number}" ${c===cup?'selected':''}>Cup #${num(c.number)}</option>`).join('');
    const markup = `<section class="hero"><div class="wrap stage">
    <div class="scene" aria-hidden="true">${icon('Mochi','pink')}${icon('Bolt','yellow')}${icon('Bubbles','blue')}</div>
    <div class="headline"><div class="series"><span class="checkered"></span> Duwag Races</div>
    <h1><span class="sr">Duwag </span>Weekly <em>Cup</em></h1>
    <div class="facts">${t('12 marbles','12 Murmeln')} <i></i> ${t('7 race days','7 Renntage')} <i></i> ${t('1 champion','1 Champion')}</div>
    </div></div></section>
    <div class="wrap"><div class="strip">${options && data.cups.length>1 ? `<select id="cup" aria-label="Cup">${options}</select>` : `<strong>Cup #${num(cup.number)}</strong>`}
    <div class="progress">${days.map(day=>`<i class="${cup.days.some(d=>d.day===day)?'done':''}"></i>`).join('')}</div>
    <a class="status" href="#days">${leader?`${cup.days.length===7?'Champion':t('Leader','In Führung')} &nbsp;${icon(leader.name)}<b>${leader.name}</b>`:t('Awaiting Day 1','Start mit Tag 1')}<span aria-hidden="true">↓</span></a></div>
    <div class="layout"><section>${standings()}</section><aside id="days">${schedule()}</aside></div></div>`;
  return { markup, cup, t, icon, watch, time, num, dayText };
}
