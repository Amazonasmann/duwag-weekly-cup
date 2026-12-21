// Runs locally and, installed under .github/cup/, in the public Pages repository.
import fs from 'node:fs';

export const assets=['app.js','view.js','style.css','logo.webp','racers.webp','trophy.webp','hero-winter.webp','hero-factory.webp','firs.webp',
  'BarlowCondensed-ExtraBold.ttf','BarlowCondensed-SemiBold.ttf','OFL.txt','.nojekyll'];

// Visitors load the preview images from this site, so opening a page contacts no YouTube server.
// A missing image never blocks the results. The page then shows its drawn placeholder.
export async function fetchThumbs(data,folder,{get=fetch,refresh=false}={}){
  fs.mkdirSync(folder,{recursive:true});
  const jobs=data.cups.flatMap(cup=>{
    const latest=Math.max(...cup.days.map(d=>d.day));
    return cup.days.flatMap(({video,day})=>[[video+'.jpg',video,['sddefault','hqdefault']],
      ...(day===latest?[[video+'-l.jpg',video,['maxresdefault','sddefault','hqdefault']]]:[])]);
  }).filter(([file,id])=>/^[\w-]{6,20}$/.test(id) && (refresh || !fs.existsSync(folder+file)));
  let saved=0;
  const load=async([file,id,sizes])=>{
    for(const size of sizes)try{
      const res=await get('https://i.ytimg.com/vi/'+id+'/'+size+'.jpg',{signal:AbortSignal.timeout(8000)});
      if(!res.ok)continue;
      const bytes=Buffer.from(await res.arrayBuffer());
      if(bytes.length<1000 || bytes.readUInt16BE(0)!==0xffd8)continue;
      fs.writeFileSync(folder+file,bytes);
      saved++;
      return;
    }catch{}
  };
  while(jobs.length)await Promise.all(jobs.splice(0,16).map(load));
  return saved;
}
