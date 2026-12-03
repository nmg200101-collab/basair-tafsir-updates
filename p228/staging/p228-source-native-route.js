/* P228 source-specific page-range routing, reversible and edition-scoped.
 * Native digital and old print page ranges remain unchanged outside active skin.
 * No automatic installation; caller must verify actual native array contract.
 */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P228_SOURCE_ROUTE__)return;
 let catalog=null,undo=[],installed=false;
 function active(){
  const b=d.body,r=d.getElementById('mushafReader');
  if(!installed||!b?.classList.contains('reader-active')||b.classList.contains('stableDigital')||!['green','blue','brown'].includes(r?.getAttribute('data-p228-skin'))||['h25-hifz','h90-review','h100-teacher'].some(c=>b.classList.contains(c)))return false;
  try{return w.localStorage.getItem('stableFont')==='original'&&['original','muallam'].includes(w.localStorage.getItem('v129PrintMode'))}catch(_){return false}
 }
 function verify(c){
  if(c?.schema!=='p228-source-word-catalog-v1'||c.wordCount!==77432||c.pages?.length!==604)return false;
  let next=1;for(let i=0;i<604;i++){const p=c.pages[i],r=p.ayahRange;if(p.page!==i+1||!Array.isArray(r)||r[0]!==next||!Number.isInteger(r[1])||r[1]<r[0])return false;next=r[1]+1}
  return next===6237;
 }
 function uninstall(){installed=false;for(const f of undo.reverse())f();undo=[];catalog=null}
 function install(c){
  if(installed)return c===catalog;
  if(!verify(c)||!Array.isArray(w.BASAIR_PAGE_RANGES)||w.BASAIR_PAGE_RANGES.length!==604)return false;
  // Native LOCAL_PAGE_RANGES is private. Only touch the exported shared array.
  // QA must independently verify the private reader observes this same object.
  const arrays=[w.BASAIR_PAGE_RANGES];
  // Only exact complete numeric arrays; never partially patch an unknown source.
  for(const a of arrays)if(a.length!==604||a.some((r,i)=>!Array.isArray(r)||r.length!==2||!r.every(Number.isInteger)||!Object.getOwnPropertyDescriptor(a,String(i))?.configurable))return false;
  catalog=c;
  try{
   for(const a of arrays)for(let i=0;i<604;i++){
    const desc=Object.getOwnPropertyDescriptor(a,String(i)),old=desc.value,source=Object.freeze([...c.pages[i].ayahRange]);
    if(old[0]===source[0]&&old[1]===source[1])continue;
    Object.defineProperty(a,String(i),{configurable:true,enumerable:desc.enumerable,get:()=>active()?source:old});
    undo.push(()=>Object.defineProperty(a,String(i),desc));
   }
   installed=true;return true;
  }catch(_){uninstall();return false}
 }
 function pageFor(id){if(!catalog||!Number.isInteger(id)||id<1||id>6236)return null;let l=0,r=603;while(l<=r){const m=(l+r)>>1,[a,b]=catalog.pages[m].ayahRange;if(id<a)r=m-1;else if(id>b)l=m+1;else return m+1}return null}
 // Reconstruct only native-word identities from existing native layout markup
 // on neighbouring pages; no external text replaces native Quran metadata.
 async function buildNativeWords(page,entry){
  if(!active()||!entry||entry.page!==page||typeof w.__BASAIR_V160_TEST__?.digitalHTML!=='function')return null;
  const wanted=new Set(entry.words.map(r=>r[0])),found=new Map(),selector='.quranWord[data-s][data-selectayah][data-wordpos][data-word]';
  for(const p of [page,Math.max(1,page-1),Math.min(604,page+1)]){
   if(found.size===wanted.size)break;
   const html=await Promise.resolve(w.__BASAIR_V160_TEST__.digitalHTML(p));if(!active()||typeof html!=='string')return null;
   const holder=d.createElement('div');holder.innerHTML=html;
   for(const n of holder.querySelectorAll(selector)){const k=[n.dataset.s,n.dataset.selectayah,n.dataset.wordpos].join(':');if(!wanted.has(k))continue;if(found.has(k)&&found.get(k).dataset.word!==n.dataset.word)return null;found.set(k,n)}
  }
  if(found.size!==wanted.size)return null;
  return entry.words.map(([k])=>found.get(k));
 }
 w.__BASAIR_P228_SOURCE_ROUTE__=Object.freeze({install,uninstall,active,pageFor,buildNativeWords,status:()=>({installed,active:active(),patched:undo.length})});
})(window,document);
