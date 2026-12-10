/* P321 — a word popup must not remain in front of a Tilawa control sheet. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P321_SHEETS__)return;
 const ids=['quranSearchSheet','navSheet','sequenceSheetV10','readerMoreSheet','ayahSideRail'];
 const entry='#dockSearch,#dockIndex,#dockSequence,#dockTools,#ayahSideHandle,#dockBack,#dockTafsirStable';
 const excluded=['h25-hifz','h90-review','h100-teacher'];
 const E=id=>d.getElementById(id);let closes=0,queued=false,gesture=null,blocked=0;
 function reader(){return d.body?.classList.contains('reader-active')&&!excluded.some(x=>d.body.classList.contains(x))}
 function opened(){return ids.some(id=>{const n=E(id);return n?.classList.contains('open')||n?.getAttribute('aria-hidden')==='false'})}
 function close(){
  const n=E('b300WordMeaningOverlay');
  if(!reader()||!n?.classList.contains('show'))return;
  const b=w.__BASAIR_WORD_MEANING_B227__;
  if(typeof b?.close!=='function')return;
  b.close();closes++
 }
 function sync(){
  queued=false;
  installGuard();
  const active=reader()&&opened();
  d.body?.toggleAttribute('data-p321-modal-owner',active);
  d.body?.toggleAttribute('data-p321-search-owner',!!(active&&E('quranSearchSheet')?.classList.contains('open')));
  if(active)close()
 }
 function queue(){if(!queued){queued=true;queueMicrotask(sync)}}
 function handle(e){if(reader()&&e.target?.closest?.(entry))close();queue()}
 // R33 maps coordinates against the print under a global pointer listener.
 // A tool covering those coordinates is not an ayah tap.
 const isPrint=e=>!!e.target?.closest?.('#b345NormalStack .r33PrintShell')&&!opened();
 const fingerprint=e=>e.pointerId??e.changedTouches?.[0]?.identifier??e.touches?.[0]?.identifier??0;
 function beginGesture(e){
  const s=w.__BASAIR_B345_SEQUENCE__?.state;
  gesture=reader()&&s?.running&&!d.body.classList.contains('stableDigital')?
   {id:fingerprint(e),bh:!isPrint(e),gen:s.generation,at:performance.now()}:null;
 }
 function endGesture(e){
  const q=gesture;
  if(!q||q.id!==fingerprint(e))return;
  q.bh=q.bh||!isPrint(e);q.at=performance.now();
  w.setTimeout(()=>{if(gesture===q)gesture=null},650)
 }
 function blocksRetarget(s){
  const q=gesture;
  if(s?.running&&!d.body.classList.contains('stableDigital')&&
     (opened()||q?.bh&&s.generation===q.gen&&performance.now()-q.at<650)){
   blocked++;return true
  }
  return false
 }
 function installGuard(){
  const c=w.__BASAIR_B345_SEQUENCE__,orig=c?.retargetPrintAyah;
  if(typeof orig!=='function'||orig.__p321GestureGuard)return;
  const patched=function(){if(blocksRetarget(c.state))return false;return orig.apply(this,arguments)};
  patched.__p321GestureGuard=true;c.retargetPrintAyah=patched
 }
 w.addEventListener(w.PointerEvent?'pointerdown':'touchstart',e=>{installGuard();beginGesture(e)},{capture:true,passive:true});
 w.addEventListener(w.PointerEvent?'pointerup':'touchend',endGesture,{capture:true,passive:true});
 w.addEventListener(w.PointerEvent?'pointercancel':'touchcancel',()=>{gesture=null},{capture:true,passive:true});
 for(const ev of ['pointerdown','click'])d.addEventListener(ev,handle,true);
 const mo=new MutationObserver(queue);
 for(const id of ids.concat('b300WordMeaningOverlay')) {
  const n=E(id);if(n)mo.observe(n,{attributes:true,attributeFilter:['class','aria-hidden']});
 }
 if(d.body)mo.observe(d.body,{attributes:true,attributeFilter:['class']});
 // Guard late-completing meaning results during the same paint; leave the
 // normal popup enabled again immediately after the sheet closes.
 const style=d.createElement('style');
 style.textContent=`
 body[data-p321-modal-owner] #b300WordMeaningOverlay{visibility:hidden!important;pointer-events:none!important}
 body[data-p321-search-owner] header.top{visibility:hidden!important;pointer-events:none!important}
 body[data-p321-search-owner] #quranSearchSheet.open{z-index:25090!important}
 `;
 d.head.append(style);sync();
 w.__BASAIR_P321_SHEETS__=Object.freeze({blocksRetarget,status:()=>({closes,blocked,active:!!d.body?.hasAttribute('data-p321-modal-owner')})});
})(window,document);
