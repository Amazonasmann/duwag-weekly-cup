// Installed under .github/cup/ in the public Pages repository.
import fs from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import {renderPages} from './cup-html.mjs';
import {decodeQueue,publicIds,mergeReleases,pending} from './cup-cloud.mjs';
import {CHANNEL} from './cup-metadata.mjs';
import {assets,fetchThumbs} from './cup-assets.mjs';

const original=JSON.parse(fs.readFileSync('standings.json','utf8'));
const event=process.env.GITHUB_EVENT_NAME;
let queue;
try { queue=pending(decodeQueue(process.env.QUEUE),original); }
catch { throw Error('Cannot read staged results'); }
delete process.env.QUEUE;
const due=Math.min(...queue.flatMap(q=>{
  const known=original.cups.find(c=>c.number===q.number)?.days.find(d=>d.video===q.day.video);
  return known?q.day.shorts.filter(id=>!known.shorts.includes(id)).map(id=>q.shortAt[id]):[q.mainAt];
}));
const scheduled=event==='schedule';
if(scheduled && due-Date.now()>420000)process.exit(0);
if(scheduled && due>Date.now())await wait(due-Date.now());
let data=original;
if(event==='workflow_dispatch' || due<=Date.now()){
  const end=Date.now()+(scheduled?75000:0);
  do{
    const url='https://www.youtube.com/feeds/videos.xml?channel_id='+CHANNEL;
    const res=await fetch(url,{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});
    if(!res.ok)throw Error('Channel feed HTTP '+res.status);
    const ids=publicIds(await res.text(),CHANNEL);
    console.log('Verified public feed entries:',ids.size);
    if(event==='workflow_dispatch' && original.cups.length && !original.cups.some(c=>c.days.some(d=>ids.has(d.video))))
      throw Error('No matches against live standings');
    data=mergeReleases(data,queue,ids,Date.now());
    if(!pending(queue,data).length || Date.now()>=end || JSON.stringify(data)!==JSON.stringify(original))break;
    await wait(15000);
  }while(Date.now()<end);
}
const changed=JSON.stringify(data)!==JSON.stringify(original);
if(scheduled && !changed)process.exit(0);
const pages=renderPages(data);
fs.mkdirSync('_site',{recursive:true});
for(const [file,text] of Object.entries(pages)){
  if(!/^(?:standings\.json|sitemap\.xml|(?:index|de|archive|archiv|cup-\d{3,}(?:-de)?)\.html)$/.test(file))throw Error('Unexpected public path');
  fs.writeFileSync('_site/'+file,text);
  if(changed)fs.writeFileSync(file,text);
}
for(const file of assets){
  fs.copyFileSync(file,'_site/'+file);
}
console.log('Preview images:',await fetchThumbs(data,'_site/thumbs/'));
console.log('Public days:',data.cups.flatMap(c=>c.days).length);
fs.appendFileSync(process.env.GITHUB_OUTPUT,'publish=true\nchanged='+changed+'\n');
