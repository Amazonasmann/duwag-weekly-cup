// Shared by the static GitHub Pages export and the interactive browser view.
export const cupPath=(number,de)=>'cup-'+String(number).padStart(3,'0')+(de?'-de':'')+'.html';

function replays(d,de,withWinner=false){
  return `<div class="replays"><b>${de?'Tag':'Day'} ${d.day}${d.winter?' · '+(de?d.winter.de:d.winter.name):''}</b>
    ${withWinner?`<span>${d.rows[0].name}</span>`:''}
    <a class="replay" href="https://www.youtube.com/watch?v=${d.video}" target="_blank" rel="noopener">▶ YouTube</a>
    ${(d.shorts||[]).map((id,i)=>`<a class="replay" href="https://www.youtube.com/shorts/${id}" target="_blank" rel="noopener">Short${i?i+1:''} ↗</a>`).join('')}</div>`;
}

export function archiveView(data,de){
  const t=(en,ger)=>de?ger:en;
  return `<section class="hero"><div class="wrap archive-head"><div class="series"><span class="checkered"></span>Duwag Weekly Cup</div>
    <h1>${t('Cup <em>Archive</em>','Cup-<em>Archiv</em>')}</h1></div></section>
    <section class="wrap weeks">${data.cups.map(c=>{
      const leader=c.standings[0], done=c.days.length===7;
      return `<article class="panel week"><div class="week-title"><h2><a href="${cupPath(c.number,de)}">Cup #${String(c.number).padStart(3,'0')}</a></h2>
        <span class="count">${c.days.length} / 7 ${t('race days','Renntage')}</span></div>
        <p>${done?'Champion':t('Leader','In Führung')} · <strong>${leader.name}</strong> · ${leader.pts} ${t('pts','Punkte')}</p>
        ${c.days.map(d=>replays(d,de,true)).join('')}
        <a class="results" href="${cupPath(c.number,de)}">${t('Standings & race results','Tabelle und Rennergebnisse')} →</a></article>`;
    }).join('') || `<div class="panel empty"><h2>${t('The first Cup starts soon','Der erste Cup startet bald')}</h2>
      <a class="results" href="${de?'de.html':'./'}">${t('Meet the racers','Zum Starterfeld')} →</a></div>`}</section>`;
}

export function cupView(data, selected, de) {
  const t = (en, german) => de ? german : en;
  const num = n => String(n).padStart(3, '0');
  const days = [1,2,3,4,5,6,7];
  const dayText = n => t('Day ', 'Tag ') + n;
  const time = (ms,hall) => ms == null ? (hall?t('Out · Hall ','Aus · Halle ')+hall:'—') : Math.floor(ms/60000) + ':' + String(Math.floor(ms/1000)%60).padStart(2,'0') + '.' + String(ms%1000).padStart(3,'0');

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
      const subtitle=d?.winter?`<small>${t(d.winter.name,d.winter.de).replace('Weihnachtswerkstatt','Weihnachts&shy;werkstatt')}</small>`:'';
      return d ? `<button class="fixture ready" data-day="${n}"><span class="play" aria-hidden="true">≡</span><b>${label}${subtitle}</b><span class="winner">${icon(d.rows[0].name)}${d.rows[0].name}</span><span class="arrow">›</span></button>` :
        `<div class="fixture"><span class="pending"></span><b>${label}</b><span>${t('Upcoming','Ausstehend')}</span></div>`;
    }).join('')}</div>
    <div class="guide"><h3>${t('How the marble race works','So läuft das Murmelrennen')}</h3>
    <p class="fine">${cup.days.some(d=>d.winter)?t('In Winter Express, all twelve marbles restart every race. Red lift doors mark elimination from that race. All twelve places count toward the daily result. The daily order decides the Cup points.',
    'Im Winter Express starten alle zwölf Murmeln in jedem Rennen neu. Rote Aufzugstüren zeigen das Aus für dieses Rennen. Alle zwölf Plätze zählen für die Tageswertung. Die Tagesplatzierung bestimmt die Cup-Punkte.'):t('Twelve jelly marbles race through ten factory obstacle courses per day. Soft body physics lets them bounce, stretch and squeeze through narrow gaps. The daily standings decide how many Cup points each marble earns. The highest total after seven days wins.',
    'Zwölf Murmeln treten an jedem Renntag auf zehn Hindernisbahnen an. Die Physiksimulation lässt sie abprallen, sich verformen und durch enge Lücken quetschen. Die Tageswertung bestimmt die Cup-Punkte. Nach sieben Tagen gewinnt die Murmel mit den meisten Punkten.')}</p>
    ${cup.days.length?`<h3>${t('Tournament replays','Turniere auf YouTube')}</h3>
    ${cup.days.map(d=>replays(d,de)).join('')}`:''}</div>`;
  }
  const cup = data.cups.find(c=>c.number===selected) || data.cups[0] || {number:1,days:[],standings:[]};
    // The feed may confirm an earlier day later. Only feature a published
    // replay in the selected Cup, including its independently verified Short.
    const latest = cup.days.reduce((last,d)=>!last||d.day>last.day?d:last,null);
    const winter = latest?.winter;
    const replayTitle = latest && (winter
      ? dayText(latest.day)+' · '+t(winter.name,winter.de)
      : t('Watch Day '+latest.day,'Tag '+latest.day+' ansehen'));
    const featured = latest ? `<div class="featured">
      <a href="https://www.youtube.com/watch?v=${latest.video}" target="_blank" rel="noopener" aria-label="${replayTitle} · ${t('Watch on YouTube','Auf YouTube ansehen')}">
        <svg width="15" height="16" viewBox="0 0 15 16" aria-hidden="true"><path fill="currentColor" d="M1 1L14 8 1 15Z"/></svg>${replayTitle}</a>
      ${latest.shorts?.length?`<a href="https://www.youtube.com/shorts/${latest.shorts[0]}" target="_blank" rel="noopener">Short ↗</a>`:''}
    </div>` : '';
    const leader = cup.standings[0];
    const options = data.cups.map(c=>`<option value="${c.number}" ${c===cup?'selected':''}>Cup #${num(c.number)}</option>`).join('');
    const markup = `<section class="hero${winter?' winter':''}"><div class="wrap stage">
    <div class="scene" aria-hidden="true">${icon('Mochi','pink')}${icon('Bolt','yellow')}${icon('Bubbles','blue')}</div>
    <div class="headline"><div class="series">${winter?`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <path d="M12 1V23M9 3L12 6 15 3M9 21L12 18 15 21M2.5 6.5L21.5 17.5M2.7 10L6.8 9 5.7 4.9M18.3 19.1L17.2 15 21.3 14M2.5 17.5L21.5 6.5M2.7 14L6.8 15 5.7 19.1M18.3 4.9L17.2 9 21.3 10"/></svg>Winter Express`:'<span class="checkered"></span> Duwag Races'}</div>
    <h1><span class="sr">Duwag </span>Weekly <em>Cup</em></h1>
    <div class="facts">${t('12 marbles','12 Murmeln')} <i></i> ${t('7 race days','7 Renntage')} <i></i> ${t('1 champion','1 Champion')}</div>
    ${featured}
    </div></div></section>
    <div class="wrap"><div class="strip">${options && data.cups.length>1 ? `<select id="cup" aria-label="Cup">${options}</select>` : `<strong>Cup #${num(cup.number)}</strong>`}
    <div class="progress">${days.map(day=>`<i class="${cup.days.some(d=>d.day===day)?'done':''}"></i>`).join('')}</div>
    <a class="status" href="#days">${leader?`${cup.days.length===7?'Champion':t('Leader','In Führung')} &nbsp;${icon(leader.name)}<b>${leader.name}</b>`:t('Awaiting Day 1','Start mit Tag 1')}<span aria-hidden="true">↓</span></a></div>
    <div class="layout"><section>${standings()}</section><aside id="days">${schedule()}</aside></div></div>`;
  return { markup, cup, t, icon, watch, time, num, dayText };
}
