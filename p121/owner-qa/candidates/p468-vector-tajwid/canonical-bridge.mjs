const key=(s,a,i)=>s+':'+a+':'+i, ay=x=>x.split(':').slice(0,2).join(':');
/* All page maps are reconciled by page and canonical word identity; special
  compound only: 15:7 vector1 → canonical1 and2, other vector digits +1.
  Never invent a Quran word or claim word timing for a compound mismatch. */
export function bridge(page,canon){
 const q=canon.words, map=new Map(), reverse=new Map(), consumed=new Set();
 for(const v of page.words){const k=key(v.surah,v.ayah,v.word);let ks=[k];
  if(v.surah===15&&v.ayah===7){ks=v.word===1?['15:7:1','15:7:2']:[key(15,7,v.word+1)]}
  if(ks.some(x=>typeof q[x]!=='string'||consumed.has(x)))throw Error('canonical word mismatch '+k);
  for(const x of ks){consumed.add(x);reverse.set(x,v.index)}
  map.set(v.index,{vectorKey:k,canonicalKeys:ks,canonicalText:ks.map(x=>q[x]).join(' ')});
 }
 if(consumed.size!==Object.keys(q).length||Object.keys(q).some(x=>!consumed.has(x)))throw Error('canonical coverage mismatch');
 const canonAy=new Set(Object.keys(q).map(ay)),pageAy=new Set(page.ayahKeys().map(x=>x.join(':')));
 if(canonAy.size!==pageAy.size||[...canonAy].some(x=>!pageAy.has(x)))throw Error('ayah coverage mismatch');
 return {map,reverse,canonAy,legacySafeAyahs:new Set(canon.legacySafeAyahs||[])};
}
/** The audio target only uses word identity if the owner has genuine timing
  proof and the source word count agrees. Otherwise illuminate the ayah. */
export function projectFollow(bridge,target){
 if(!target||!bridge.canonAy.has(target.ayah))return null;
 if(target.ayah==='15:7'||(target.legacy&& !bridge.legacySafeAyahs.has(target.ayah))||!target.word||(target.mode==='audio'&&target.wordTimingVerified!==true))return {kind:'ayah',target:target.ayah};
 const index=bridge.reverse.get(target.word);
 if(index===undefined||ay(target.word)!==target.ayah)return {kind:'ayah',target:target.ayah};
 return {kind:'word',target:bridge.map.get(index).vectorKey,index};
}
