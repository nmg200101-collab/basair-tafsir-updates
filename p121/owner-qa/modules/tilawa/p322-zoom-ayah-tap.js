/* P322 — use the exact existing audio-ayah selection on genuine printed zoom taps. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P322_ZOOM_AYAH__)return;
 const C=w.__BASAIR_B345_SEQUENCE__,R=w.__BASAIR_PRINT_ZOOM_FOLLOW_R51__;
 if(!C?.state||typeof C._test?.startExactAyahAudio!=='function'||!R?.active)return;
 const E=id=>d.getElementById(id);
 const excluded='button,input,select,textarea,a,[role="button"],header,.readerDock,#b300WordMeaningOverlay';
 const sheets=['quranSearchSheet','navSheet','sequenceSheetV10','readerMoreSheet','ayahSideRail'];
 const metrics={accepted:0,moved:0,misses:0,last:null};
 let down=null;
 function enabled(){
  const s=C.state;
  return s.running&&s.mode==='audio'&&s.scaleMode==='zoom'&&s.surfaceKind==='raster-print-zoom'&&!s.paused&&!s.surfaceBusy&&!d.hidden&&
   R.active()&&R.scale()>100&&E('mushafReader')?.classList.contains('active')&&
   !d.body.matches('.stableDigital,.h25-hifz,.h90-review,.h100-teacher')&&!sheets.some(id=>{
    const n=E(id);return n&&(n.classList.contains('open')||n.getAttribute('aria-hidden')==='false')
   });
 }
 function atPoint(pt,stage) {
  const x=pt.clientX,y=pt.clientY,front=d.elementFromPoint(x,y);
  if(!front||!stage.contains(front)||front.closest(excluded))return null;
  const rect=stage.getBoundingClientRect();
  let winner=null,area=Infinity;
  const own=front.closest('[data-s][data-selectayah]');
  const ws=Number(own?.dataset.s),wa=Number(own?.dataset.selectayah);
  for(const n of stage.querySelectorAll('.ayahHitLayer .ayahHit[data-s][data-selectayah]')){
   const r=n.getBoundingClientRect(),a=Number(n.dataset.selectayah),s=Number(n.dataset.s);
   if(!a||!s||r.width<2||r.height<2||x<r.left||x>r.right||y<r.top||y>r.bottom)continue;
   const score=r.width*r.height-(s===ws&&a===wa?1e7:0);
   if(score>=area)continue;
   area=score;winner={a,s,progress:Math.max(0,Math.min(1,((r.top+r.bottom)/2-rect.top)/rect.height))};
  }
  return winner;
 }
 function begin(e,p=e,id=e.pointerId){
  if(e.type==='touchstart'&&e.touches.length!==1){down=null;return}
  if(e.isPrimary===false){down=null;return}
  down=null;
  if(!enabled()||e.button>0||e.target?.closest?.(excluded))return;
  const stage=e.target?.closest?.('#printEditionViewport #mushafText.localRasterPage .localPageStage');
  if(!stage)return;
  const page=Number(stage.querySelector(':scope>img[data-mushaf-page]')?.dataset.mushafPage),s=C.state;
  if(!page||page!==s.page)return;
  const hit=atPoint(p,stage);
  if(!hit){metrics.misses++;return}
  down={hit,stage,page,gen:s.generation,printRetargets:s.printRetargets,specialRetargets:s.specialRetargets,scale:R.scale(),edition:R.edition(),id,x:p.clientX,y:p.clientY,at:performance.now()};
 }
 function move(e,p=e,id=e.pointerId){
  if(e.type==='touchmove'&&e.touches.length!==1){down=null;return}
  if(down&&down.id===id&&distance(down,p)>100){down=null;metrics.moved++}
 }
 function distance(q,p){return (q.x-p.clientX)**2+(q.y-p.clientY)**2}
 function end(e,p=e,id=e.pointerId){
  const q=down;down=null;
  if(!q||q.id!==id||distance(q,p)>100||performance.now()-q.at>425||!enabled()||e.target?.closest?.(excluded))return;
  const s=C.state;
  if(s.generation!==q.gen||s.page!==q.page||R.scale()!==q.scale||R.edition()!==q.edition||!q.stage.isConnected)return;
  // Start-geometry is authoritative; the reading surface may move slightly
  // beneath a stationary finger between its down and up events.
  const front=d.elementFromPoint(p.clientX,p.clientY);
  if(!front||!q.stage.contains(front)||front.closest(excluded))return;
  if((s.printRetargets!==q.printRetargets||s.specialRetargets!==q.specialRetargets)&&
     Number(w.selectedSurah)===q.hit.s&&Number(w.selectedTilawaAyah)===q.hit.a)return;
  const timed=s.rasterTimedFollow;
  if(!s.specialReciter)s.rasterTimedFollow=false;
  if(!C._test.startExactAyahAudio(q.hit.s,q.hit.a,q.page,q.hit.progress)){s.rasterTimedFollow=timed;return}
  if(!s.specialReciter)s.rasterExactFollow=true;
  s.printRetargets++;s.lastReason='zoom-print-ayah-retarget';
  s.userScrolling=false;s.manualHoldPage=0;s.manualHoldUntil=0;
  R.resetSession?.('p322-exact-ayah-tap');
  metrics.accepted++;metrics.last={page:q.page,s:q.hit.s,a:q.hit.a};
 }
 const opt={capture:true,passive:true};
 if(w.PointerEvent){
  for(const [n,f] of [['pointerdown',begin],['pointermove',move],['pointerup',end],['pointercancel',()=>{down=null}]])w.addEventListener(n,f,opt);
 }else{
  for(const [n,f] of [['touchstart',begin],['touchmove',move],['touchend',end]])w.addEventListener(n,e=>{
   const p=e.changedTouches[0];if(p)f(e,p,p.identifier)
  },opt);
  w.addEventListener('touchcancel',()=>{down=null},opt);
 }
 w.addEventListener('blur',()=>{down=null},opt);
 w.__BASAIR_P322_ZOOM_AYAH__=Object.freeze({status:()=>({...metrics})});
})(window,document);
