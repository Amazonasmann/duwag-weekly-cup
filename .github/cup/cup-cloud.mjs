import { gunzipSync } from 'node:zlib';
import { standings } from './cup-scoring.mjs';

export function decodeQueue(value){
  if(!value)return [];
  return JSON.parse(gunzipSync(Buffer.from(value,'base64'),{maxOutputLength:1e6}));
}

export function publicIds(xml,channel){
  if(!xml.includes('<feed ') || !xml.includes('</feed>'))throw Error('Invalid public YouTube feed');
  const found=new Set();
  for(const [,entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)){
    const id=entry.match(/<yt:videoId>([a-zA-Z0-9_-]{11})<\/yt:videoId>/)?.[1];
    if(id && entry.includes('<yt:channelId>'+channel+'</yt:channelId>'))found.add(id);
  }
  if(!found.size)throw Error('No matching public videos. Retaining last published state.');
  return found;
}

// Only add items confirmed by the channel feed. Its finite history cannot
// establish that an older video has been withdrawn.
export function mergeReleases(data,queue,ids,now){
  const out=structuredClone(data);
  for(const {number,start,mainAt,shortAt,day} of queue){
    if(!(mainAt<=now) || !ids.has(day.video))continue;
    let cup=out.cups.find(c=>c.number===number);
    if(!cup){cup={number,...(start?{start}:{}),days:[],standings:[]};out.cups.push(cup)}
    let entry=cup.days.find(d=>d.day===day.day);
    if(entry && entry.video!==day.video)throw Error('Cup day already assigned');
    if(!entry){
      entry={...day,shorts:[]};
      cup.days.push(entry);
      cup.standings=standings(cup.days);
    }
    for(const id of day.shorts){
      if(shortAt[id]<=now && ids.has(id) && !entry.shorts.includes(id))entry.shorts.push(id);
    }
  }
  out.cups.sort((a,b)=>b.number-a.number);
  return out;
}

export function pending(queue,data){
  return queue.filter(({number,day})=>{
    const entry=data.cups.find(c=>c.number===number)?.days.find(d=>d.video===day.video);
    return !entry || day.shorts.some(id=>!entry.shorts.includes(id));
  });
}
