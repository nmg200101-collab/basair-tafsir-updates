/* P226 precise ayah recordings; source paths and special timing ports audited from V695. */
(function(root){
 'use strict';
 if(root.__BASAIR_P226_EXACT__)return;
 const PATHS=Object.freeze({alafasy:['Alafasy_64kbps','Alafasy_128kbps'],husary:['Husary_64kbps','Husary_128kbps'],minshawy:['Minshawy_Murattal_128kbps','Menshawi_32kbps'],abdulbasit:['Abdul_Basit_Murattal_64kbps','Abdul_Basit_Murattal_192kbps'],sudais:['Abdurrahmaan_As-Sudais_64kbps','Abdurrahmaan_As-Sudais_192kbps'],maher:['Maher_AlMuaiqly_64kbps','MaherAlMuaiqly128kbps'],shuraym:['Saood_ash-Shuraym_64kbps','Saood_ash-Shuraym_128kbps']});
 const pad=n=>String(n).padStart(3,'0');
 function create({catalog,ranges,specialProvider}){
  if(!Array.isArray(catalog)||catalog.length!==114||!Array.isArray(ranges)||ranges.length!==604)throw Error('verified Quran catalog unavailable');
  function target(s,a){
   if(!Number.isInteger(s)||!Number.isInteger(a)||s<1||s>114||a<1)return null;
   const item=catalog[s-1]?.ayahs?.[a-1],g=Number(item?.g);
   if(!Number.isInteger(g)||g<1||g>6236||Number(item.n)!==a)return null;
   const i=ranges.findIndex(r=>Array.isArray(r)&&Number(r[0])<=g&&Number(r[1])>=g);
   return i<0?null:{s,a,g,page:i+1}
  }
  function next(t){return target(t.s,t.a+1)}
  function supports(k){return Object.prototype.hasOwnProperty.call(PATHS,k)||k==='arkani'&&typeof specialProvider?.arkaniTiming==='function'&&typeof specialProvider?.arkaniTrackUrl==='function'||k==='minshawy_teacher'&&typeof specialProvider?.teacherAyahUrl==='function'}
  async function resolve({target:t,reciter}){
   const verified=target(t?.s,t?.a);if(!verified||verified.g!==t.g||verified.page!==t.page||!supports(reciter))throw Error('unsupported exact recording');
   let sources,start=0,end=null;
   if(reciter==='arkani'){
    const map=await specialProvider.arkaniTiming(t.s),row=map?.[t.a];start=Number(row?.start);end=Number(row?.end);
    if(!Number.isFinite(start)||start<0||!Number.isFinite(end)||end<=start)throw Error('missing verified ayah timestamp');
    sources=[specialProvider.arkaniTrackUrl(t.s)];
   }else if(reciter==='minshawy_teacher')sources=[specialProvider.teacherAyahUrl(t.s,t.a)];
   else sources=PATHS[reciter].map(p=>'https://everyayah.com/data/'+encodeURI(p)+'/'+pad(t.s)+pad(t.a)+'.mp3');
   if(!sources.every(x=>typeof x==='string'&&x.trim()))throw Error('exact recording source missing');
   return {page:t.page,scope:'ayah',target:{...t},index:0,initial:start,segments:[{sources,start,end}]}
  }
  return Object.freeze({target,next,supports,resolve});
 }
 root.__BASAIR_P226_EXACT__=Object.freeze({create});
})(typeof window!=='undefined'?window:globalThis);
