/* Exact source companion point catalog. Coordinates are verse-number marker
 * top-left template matches, NOT word rectangles or entire verse rectangles.
 * No synthetic hit boxes or fabricated word timings. Explicit consumers only. */
(function(w){
 'use strict';
 if(w.__BASAIR_P228_SOURCE_POINTS__)return;
 const hex=/^[a-f0-9]{40}$/;
 function parse(csv,index){
  if(typeof csv!=='string'||index?.gitBlob!=='da56f872caad0c01a3c4326e13ba7a0fa2a7b29d'||index.pageCount!==604||index.pointCount!==6236||!Array.isArray(index.pages)||index.pages.length!==604)return null;
  const rows=csv.trim().split(/\r?\n/);
  if(rows.shift()!=='aya_id,page,x,y'||rows.length!==6236)return null;
  const byPage=Array.from({length:604},()=>[]),byId=new Map(),byVerse=new Map();
  let previous=1;
  for(let i=0;i<rows.length;i++){
   if(!/^\d+,\d+,\d+,\d+$/.test(rows[i]))return null;
   const [id,page,x,y]=rows[i].split(',').map(Number);
   if(id!==i+1||page<previous||page>604||x>=(page<=2?843:807)||y>=(page<=2?1140:1205))return null;
   previous=page;byPage[page-1].push({id,page,x,y});
  }
  for(let p=1;p<=604;p++){
   const m=index.pages[p-1],a=byPage[p-1];
   if(m.page!==p||!a.length||m.range[0]!==a[0].id||m.range[1]!==a[a.length-1].id)return null;
   let j=0;
   for(const s of m.surahs){
    for(let v=s.first;v<=s.last;v++){
     const point=a[j++];if(!point||byVerse.has(s.number+':'+v))return null;
     Object.assign(point,{surah:s.number,ayah:v});
     Object.freeze(point);byId.set(point.id,point);byVerse.set(s.number+':'+v,point);
    }
   }
   if(j!==a.length)return null;Object.freeze(a);
  }
  if(byId.size!==6236||byVerse.size!==6236)return null;
  return Object.freeze({page:p=>byPage[p-1]||[],byId:id=>byId.get(id)||null,byVerse:(s,a)=>byVerse.get(s+':'+a)||null,metadata:p=>index.pages[p-1]||null});
 }
 function project(point,profile){
  if(!point||!profile||!Array.isArray(profile.crop)||profile.crop.length!==4||!Number.isFinite(profile.scale)||profile.scale<=0)return null;
  const [x0,y0,x1,y1]=profile.crop;
  if(point.x<x0||point.y<y0||point.x>=x1||point.y>=y1)return null;
  const x=profile.x+(point.x-x0)*profile.scale,y=profile.y+(point.y-y0)*profile.scale;
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>=profile.width||y>=profile.height)return null;
  return {id:point.id,page:point.page,surah:point.surah,ayah:point.ayah,x,y,kind:'source-ayah-marker-origin'};
 }
 w.__BASAIR_P228_SOURCE_POINTS__=Object.freeze({parse,project});
})(window);
