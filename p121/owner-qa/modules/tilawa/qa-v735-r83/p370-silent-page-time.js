/* Follow settings: one saved page rate across legacy control mirrors.
 * Native B345 still owns the clock, progress, hold/pause and page turns. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P401_SILENT_RATE__)return;
 const E=id=>d.getElementById(id),now=()=>performance.now();
 const controls=['sequenceSpeedV10','v180ReaderSpeed','pageSpeed','overlayPageSpeed'];
 const KEY='basair:tilawa:page-rate:v2', valid=new Set(['0.25','0.33','0.5','0.75','1','1.5','2','3','4','6','8.57','12']);
 const normal=x=>{const n=String(Number(x));return valid.has(n)?n:null};
 const items={restored:0,retryAhead:0,transitions:0};
 function load(k){try{return w.localStorage.getItem(k)}catch(_){return ''}}
 function write(k,v){try{if(load(k)!==v)w.localStorage.setItem(k,v)}catch(_){}}
 function olderRate(){try{return normal(JSON.parse(load('v180:state')||'null')?.speed)}catch(_){return null}}
 let rate=normal(load(KEY))||normal(load('v170Speed'))||olderRate(),reader=null, warm=null, lastTurn=null, lastSelection=null;
 function sync(){
  const master=E(controls[0]);if(!master)return;
  rate=rate||normal(master.value)||'0.5';
  write(KEY,rate);write('v170Speed',rate);
  for(const id of controls){
   const e=E(id);if(!e||e.value===rate)continue;
   const opt=[...e.options].find(o=>normal(o.value)===rate);
   if(opt)e.value=opt.value;
  }
  const label=master.closest('label');
  const head=label?.querySelector(':scope>span');
  if(head&&head.textContent!=='زمن الصفحة')head.textContent='زمن الصفحة';
 }
 function changed(e){
  const source=e.target;
  if(!controls.includes(source?.id)||source.tagName!=='SELECT')return;
  const v=normal(source.value);
  if(!v)return;
  rate=v;sync();
  // Some older page controls persist their own value again in their
  // handlers. Reconcile at the end of this same real input event.
  queueMicrotask(sync);
 }
 for(const type of ['input','change'])d.addEventListener(type,changed,true);
 const start='#sequenceSilent,#sequenceSilentV10,#sequenceSilentV177,#sequenceSilentV178,#sequenceSilentB336,#sequenceSilentB337,#sequenceSilentB338,#sequenceSilentB339,#sequenceSilentB340,#sequenceSilentB345,[data-b345-sequence="silent"]';
 for(const type of ['pointerdown','touchstart','keydown'])w.addEventListener(type,e=>{if(e.target?.closest?.(start))sync()},{capture:true,passive:true});
 function observe(){
  if(d.hidden)return;
  const c=w.__BASAIR_B345_SEQUENCE__,s=c?.state,master=E(controls[0]);
  // The observed rate belongs to silent follow. No 175ms storage/DOM
  // reconciliation while the reader is closed or a different mode is running.
  if(!s?.running||s.mode!=='silent'||!d.body?.classList.contains('reader-active')){
   reader=null;lastTurn=null;lastSelection=null;warm=null;return
  }
  if(master&&(normal(master.value)!==rate||load('v170Speed')!==rate)){sync();items.restored++}
  // If the guarded native page turn is still waiting for its successor,
  // ask that same preloader to retry once on this page. Do not jump,
  // alter ready flags, bypass the end-page timer, or open a blank page.
  if(reader!==s||lastTurn?.g!==s.generation){reader=s;lastTurn={g:s.generation,p:s.page,n:s.printRetargets};lastSelection=null;}
  if(lastTurn.p!==s.page){lastTurn.p=s.page;items.transitions++}
  if(lastTurn.n!==s.printRetargets){
   lastTurn.n=s.printRetargets;
   const g=Number(w.selectedGlobal);
   if(Number.isInteger(g)&&g>=1&&g<=6236)lastSelection={page:+s.page,g,gen:s.generation,until:now()+650};
  }
  if(s.paused||s.userScrolling||s.surfaceBusy||s.normalTransitionPending||s.normalPreloadPending||s.scaleMode!=='normal'||s.page>=604||s.progress<.89||
     w.__BASAIR_P380_FOLLOW_DURATION__?.status?.()?.mode==='page')return;
  const next=Number(s.page)+1;
  if(E('b345NormalStack')?.querySelector(':scope>[data-b345-page="'+next+'"][data-b345-ready="1"]'))return;
  if(warm?.page===next&&warm.g===s.generation)return;
  if(typeof c._test?.preloadNormalAhead!=='function')return;
  warm={page:next,g:s.generation};items.retryAhead++;
  Promise.resolve(c._test.preloadNormalAhead(next,s.surfaceToken,1)).catch(()=>{});
 }
 function recentAyah(p,s){
  return lastSelection?.page===p&&lastSelection.gen===s?.generation&&now()<lastSelection.until?lastSelection.g:0;
 }
 // Independently synchronize when the original settings sheet opens.
 const sheet=E('sequenceSheetV10');
 if(sheet&&typeof MutationObserver==='function')new MutationObserver(()=>{if(sheet.classList.contains('open'))sync()}).observe(sheet,{attributes:true,attributeFilter:['class']});
 sync();d.addEventListener('DOMContentLoaded',sync,{once:true});
 w.addEventListener('pageshow',sync);d.addEventListener('visibilitychange',()=>{if(!d.hidden)sync()});
 w.setInterval(observe,175);
 w.__BASAIR_P401_SILENT_RATE__=w.__BASAIR_P370_PAGE_TIME__=Object.freeze({installed:true,recentAyah,status:()=>({rate,...items})});
})(window,document);
