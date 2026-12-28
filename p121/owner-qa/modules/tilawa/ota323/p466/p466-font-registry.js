/* P465 local Quran-facing font registry. No network font requests, no replacement of published page art. */
(function(w,d){
'use strict';
if(d.currentScript?.dataset.basairP121!=='tilawa'||w.__BASAIR_P465_FONTS__)return;
const defs=[
 {id:'uthmani',family:'BasairUthmanicHafs',label:'العثماني – حفص V3 (مجمع الملك فهد)',coverage:'official unmodified Quran face'},
 {id:'digital',family:'Noto Naskh Arabic',label:'النسخ',coverage:'verified fallback'},
 {id:'ruqaa',family:'Aref Ruqaa',label:'الرقعة',coverage:'original offline Aref; unsupported Quran words use complete verified Naskh fallback'},
 {id:'amiri',family:'Amiri Quran',label:'الأميري القرآني',coverage:'quran marks'},
 {id:'kufi',family:'Noto Kufi Arabic',label:'الكوفي',coverage:'quran marks'}
];
const state=new Map(),jobs=new Map(),name=x=>String(x||'').replace(/^['"]|['"]$/g,'').toLowerCase();
const localFont=(family)=>[...(d.fonts||[])].filter(f=>name(f.family)===name(family)).at(-1);
function announce(){w.dispatchEvent(new CustomEvent('basair-p465-fonts',{detail:status()}))}
function status(){const rows=defs.map(x=>({...x,state:state.get(x.id)||'waiting'}));return {rows,ready:rows.filter(x=>x.state==='ready').length,total:rows.length,uthmaniBundled:state.get('uthmani')==='ready',traditionalBundled:false,ruqaaBundled:state.get('ruqaa')==='ready'}}
function ensure(id){const def=defs.find(x=>x.id===id);if(!def)return Promise.resolve(false);if(jobs.has(id))return jobs.get(id);
 const face=localFont(def.family);if(!face){state.set(id,'missing');announce();return Promise.resolve(false)}
 state.set(id,'loading');const job=face.load().then(f=>{const ok=f.status==='loaded'&&name(f.family)===name(def.family);state.set(id,ok?'ready':'failed');announce();return ok},()=>{state.set(id,'failed');announce();return false});jobs.set(id,job);return job
}
function preload(){const current=localStorage.getItem('stableFont')||'uthmani';const preferred=defs.some(x=>x.id===current)?current:'digital';return ensure(preferred).then(()=>Promise.all(defs.filter(x=>x.id!==preferred).map(x=>ensure(x.id))))}
function note(e){const b=e?.target?.closest?.('[data-stfont],[data-v181font],[data-final-font]');if(!b)return;const id=b.dataset.stfont||b.dataset.v181font||b.dataset.finalFont;if(defs.some(x=>x.id===id))ensure(id)}
d.addEventListener('pointerdown',note,{passive:true,capture:true});d.addEventListener('focusin',note,true);
w.__BASAIR_P465_FONTS__=Object.freeze({version:466,status,ensure,preload});
preload();
})(window,document);

