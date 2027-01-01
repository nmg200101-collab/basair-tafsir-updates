/* Basair: one exact start anchor for a native silent-follow session.
   No new playback, permanent geometry overrides, or competing motion timer. */
(function(w,d){
 'use strict';
 const name='__BASAIR_P313_SILENT_ANCHOR__';
 if(d.currentScript?.dataset.basairP121!=='tilawa'||w[name])return;
 const E=id=>d.getElementById(id), now=()=>w.performance.now();
 const C=()=>w.__BASAIR_B345_SEQUENCE__;
 const status={done:0,s:null,a:null,page:null,kind:null,progress:0,miss:0,pausedZoom:0,staleStops:0,verifiedStops:0,staleZoomTurns:0};
 let booted=null,pending=null,raf=0,pre=null,didPause=false,lastSilent=null,stopJob=null,zoomJob=null;
 const silentButton='#sequenceSilent,#sequenceSilentV10,#sequenceSilentV177,#sequenceSilentV178,#sequenceSilentB336,#sequenceSilentB337,#sequenceSilentB338,#sequenceSilentB339,#sequenceSilentB340,#sequenceSilentB345,[data-b345-sequence="silent"]';
 const rscope=b=>b?.classList.contains('reader-active')&&!b.matches('.h25-hifz,.h90-review,.h100-teacher');
 const page=()=>Number(E('readerPageInput')?.value||w.currentPage)||0;
 const selected=()=>{
  const s=Number(w.selectedSurah)||0,a=Number(w.selectedTilawaAyah)||0;
  let g=0;
  try{if(s&&a&&typeof w.globalFor==='function')g=Number(w.globalFor(s,a))||0}catch(_){}
  return {page:page(),s,a,g};
 };
 const key=t=>t?.page+':'+t?.s+':'+t?.a;
 const selector=t=>'[data-s="'+t.s+'"][data-selectayah="'+t.a+'"]';
 function capture(ev){
  if(!rscope(d.body)||C()?.state?.running||!ev.target?.closest?.(silentButton))return;
  const x=selected();if(x.page&&x.s&&x.a)pre={target:x,at:now()};
 }
 function selectPending(s){
  const x=(pre&&now()-pre.at<900&&pre.target.page===s.page?pre.target:selected());
  pre=null;if(x.page!==s.page||!x.s||!x.a||x.s>114||s.page<1||s.page>604)return null;
  return {generation:s.generation,target:x,limit:now()+2300,userMoved:false};
 }
 function valid(q,s){
  return q===pending&&!q.userMoved&&rscope(d.body)&&s?.running&&s.mode==='silent'&&s.generation===q.generation&&s.page===q.target.page&&now()<q.limit;
 }
 function anchorPrint(c,s,t){
  const sel='[data-b345-page="'+t.page+'"]',stack=E('b345NormalStack');
  const card=stack?.querySelector('.r33PrintShell'+sel)||stack?.querySelector('.r33PrintShell[data-r33-print-page="'+t.page+'"]');
  const first=card?.querySelector('.ayahHit'+selector(t)),reader=E('mushafReader');
  if(!first||card.getAttribute('data-b345-ready')!=='1'||!reader)return false;
  const b=card.getBoundingClientRect(),a=first.getBoundingClientRect();
  const next=card.nextElementSibling?.getBoundingClientRect(),span=next&&next.top>b.top?next.top-b.top:b.height;
  if(!(a.height>0&&span>0&&reader.clientHeight>0))return false;
  const progress=Math.max(0,Math.min(.95,(a.top-b.top-reader.clientHeight*.20)/span));
  return c.retargetPrintAyah({...t,progress})===true?'print':false;
 }
 function anchorZoom(c,s,t){
  const api=w.__BASAIR_PRINT_ZOOM_FOLLOW_R51__;
  if(!api?.active?.()||s.surfaceKind!=='raster-print-zoom')return false;
  const vp=E('printEditionViewport'),stage=vp?.querySelector('.localPageStage');
  if(Number(stage?.querySelector('img[data-mushaf-page]')?.dataset.mushafPage)!==t.page)return false;
  const gs=api.modelForPage(t.page);
  const i=gs.findIndex(x=>x.s===t.s&&x.a===t.a);
  if(i<0)return false;
  const weights=gs.map(g=>Math.max(80,Number(g.weight)||0)),total=weights.reduce((x,y)=>x+y,0);
  const prior=weights.slice(0,i).reduce((x,y)=>x+y,0);
  const p=(prior+Math.min(3,weights[i]*.05))/total;
  if(!(p>=0&&p<1))return false;
  const choice=api.candidate(p,s);
  if(!choice||choice.s!==t.s||choice.a!==t.a)return false;
  s.progress=p;s.pageStartAt=now()-p*s.selectedDurationMs;
  api.follow(p,s,true);
  return 'print-zoom';
 }
 function anchorDigital(c,s,t){
  if(!d.body.classList.contains('stableDigital'))return false;
  const host=E(s.scaleMode==='zoom'?'b274LargeTextHost':'b345NormalStack');
  if(!host?.querySelector('[data-b345-page="'+t.page+'"] '+selector(t)))return false;
  return c.retargetDigitalAyah(t)===true?'digital':false;
 }
 function startFrame(){
  raf=0;const q=pending,c=C(),s=c?.state;
  if(!q)return;
  if(!valid(q,s)){pending=null;status.miss++;return}
  if(!(s.selectedDurationMs>0&&s.pageStartAt>0)||s.surfaceBusy||s.paused){raf=w.requestAnimationFrame(startFrame);return}
  const t=q.target;
  let k=false;
  if(d.body.classList.contains('stableDigital'))k=anchorDigital(c,s,t);
  else if(s.scaleMode==='normal')k=anchorPrint(c,s,t);
  else if(s.scaleMode==='zoom')k=anchorZoom(c,s,t);
  if(!k){raf=w.requestAnimationFrame(startFrame);return}
  pending=null;status.done++;status.s=t.s;status.a=t.a;status.page=t.page;status.kind=k;status.progress=s.progress;
 }
 function nativeAt(r,p){
  const i=r?.querySelector('.localPageStage>img[data-mushaf-page]');
  const b=i?.getBoundingClientRect();
  return !!(Number(i?.dataset.mushafPage)===p&&i.complete&&i.naturalWidth>0&&b?.height>0);
 }
 const print=()=>d.body?.getAttribute('data-v144-print')||'';
 const scale=()=>Number(w.__BASAIR_B330_ZOOM__?.scale?.())||100;
 function checkStop(q){
  if(stopJob!==q)return;
  const c=C(),s=c?.state,r=E('mushafReader');
  if(!rscope(d.body)||!s||s.running||s.generation!==q.gen||s.page!==q.page||
     page()!==q.page||print()!==q.edition||scale()!==q.scale||!r?.classList.contains('active')||d.hidden){stopJob=null;return}
  if(nativeAt(r,q.page)){status.verifiedStops++;stopJob=null;return}
  if(now()>q.deadline){stopJob=null;return}
  if(w.__BASAIR_P259_STATIC_STOP__?.owns(q.page)){w.setTimeout(()=>checkStop(q),90);return}
  if(!q.fixed&&now()-q.at>=260){
   q.fixed=true;
   // Only repair a stale static surface after the native stop has completed.
   // Use the existing reader navigation, with its current edition and zoom.
   if(typeof c.releaseStaticPrint==='function'&&s.printStaticHeld)c.releaseStaticPrint();
   try{
    w.readerMode='page';w.pageBusy=false;
    w.openPage(q.page);status.staleStops++;
   }catch(_){}
  }
  w.setTimeout(()=>checkStop(q),75)
 }
 function finishSilent(s){
  const last=lastSilent;lastSilent=null;
  if(!last||s.running||s.generation!==last.generation+1||
     !['user-stop','api-stop'].includes(s.lastReason)||!last.raster||s.page!==last.page||!rscope(d.body))return;
  const t=now();const q=stopJob={gen:s.generation,page:s.page,edition:last.edition,at:t,deadline:t+2800,fixed:false,scale:last.scale};
  w.setTimeout(()=>checkStop(q),95)
 }
 function currentRasterPage(){
  return Number(E('printEditionViewport')?.querySelector('.localPageStage>img[data-mushaf-page]')?.dataset.mushafPage)||0;
 }
 function zoomStill(q){
  const s=C()?.state;
  return zoomJob===q&&rscope(d.body)&&s?.running&&!s.paused&&!s.userScrolling&&s.mode==='silent'&&s.generation===q.gen&&s.page===q.page&&s.scaleMode==='zoom'&&s.surfaceKind==='raster-print-zoom'&&print()===q.edition&&page()===q.page&&!d.hidden;
 }
 function planZoomTurn(s){
  if(s.scaleMode!=='zoom'||s.surfaceKind!=='raster-print-zoom')return;
  if(currentRasterPage()===s.page||zoomJob?.page===s.page&&zoomJob.gen===s.generation)return;
  const q=zoomJob={page:s.page,gen:s.generation,edition:print()};
  w.setTimeout(async()=>{
   try{
    if(!zoomStill(q)||currentRasterPage()===q.page)return;
    // Keep the already painted page if the requested local source is missing.
    const raw=await w.__BASAIR_P244_OFFLINE__?.readSaved?.(q.page);
    const expected=w.__BASAIR_P230_RESOURCES__?.restartProof?.(q.page)?.sourceHash;
    if(!(raw instanceof Blob)||!expected||!zoomStill(q))return;
    const digest=Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await raw.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
    if(digest!==expected||!zoomStill(q)||currentRasterPage()===q.page)return;
    const v=C().state,prior=v.b330Bypass;
    try{v.b330Bypass=true;w.pageBusy=false;w.openPage(q.page);status.staleZoomTurns++}
    finally{v.b330Bypass=prior}
   }catch(_){}
  },280)
 }
 function observe(){
  const s=C()?.state;if(!s)return;
  if(!s.running||s.mode!=='silent'||!rscope(d.body)){
   finishSilent(s);zoomJob=null;pending=null;didPause=false;if(raf)w.cancelAnimationFrame(raf);raf=0;
   return;
  }
  const isRaster=!d.body.classList.contains('stableDigital')&&['original','tajwid','blue','muallam'].includes(print());
  // R99 P315 owns normal print-zoom recovery when installed. Only use the legacy one-shot as a compatibility fallback.
  if(!w.__BASAIR_P315_ZOOM__?.ownsSilentZoom&&lastSilent?.generation===s.generation&&lastSilent.page!==s.page)planZoomTurn(s);
  lastSilent={generation:s.generation,page:s.page,edition:print(),raster:isRaster,scale:scale()};
  if(booted!==s.generation){
   booted=s.generation;didPause=false;pending=selectPending(s);
   if(pending&&!raf)raf=w.requestAnimationFrame(startFrame);
  }
  if(s.paused&&!didPause&&s.scaleMode==='zoom'&&s.surfaceKind==='raster-print-zoom'){
   const vp=E('printEditionViewport');
   if(vp){vp.scrollTo({left:vp.scrollLeft,top:vp.scrollTop,behavior:'auto'});status.pausedZoom++}
  }
  didPause=!!s.paused;
 }
 w.addEventListener('pointerdown',capture,true);
 w.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' ')capture(ev)},true);
 w.addEventListener('pointerdown',ev=>{
  stopJob=null;
  if(pending&&ev.target?.closest?.('.localPageStage,.r33PrintShell,#b274LargeTextHost')&&!ev.target?.closest?.('button,select,input'))pending.userMoved=true;
 },true);
 const observer=new MutationObserver(observe);
 observer.observe(d.body,{attributes:true,attributeFilter:['data-b345-sequence-surface','class']});
 const pill=E('sequenceStatusPill'),r=E('mushafReader');
 if(pill)observer.observe(pill,{subtree:true,childList:true,characterData:true});
 if(r)observer.observe(r,{subtree:true,childList:true});
 const mini=E('sequenceMiniPause');if(mini)observer.observe(mini,{childList:true,subtree:true,characterData:true});
 w[name]=Object.freeze({status:()=>({...status})});
 observe();
})(window,document);
