/* Coordinate pointer/wheel lifecycle with the existing B345 session only.
 * No programmatic scroll, page selection, clock, or alternate renderer. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P398_FOLLOW_INPUT__)return;
 let ticket=null, timeout=0;
 const stats={wheelStarts:0,wheelEnds:0,superseded:0};
 const ctl=()=>w.__BASAIR_B345_SEQUENCE__;
 const now=()=>w.performance.now();
 function token(s){
  return [s.starts,s.generation,s.surfaceToken,s.page,s.scaleMode,s.mode,
    s.exactPlaybackToken,s.digitalRetargets,s.printRetargets].join(':');
 }
 function clear(){
  if(timeout)w.clearTimeout(timeout);
  timeout=0;ticket=null;
 }
 function wheels(e){
  const r=e.target?.closest?.('#mushafReader');
  const c=ctl(),s=c?.state;
  if(!r?.classList.contains('active')||!s?.running||d.hidden||!s.userScrolling||
     !d.body.classList.contains('reader-active')||e.ctrlKey||e.deltaY===0||
     e.target.closest('button,input,select,a,[role="dialog"],.readerUtilitySheet,.sequenceSheetV10'))return;
  const k=token(s);
  if(!ticket||ticket.s!==s||ticket.k!==k){clear();ticket={s,k,r};stats.wheelStarts++}
  const saved=ticket;
  if(timeout)w.clearTimeout(timeout);
  timeout=w.setTimeout(()=>{
   if(ticket!==saved)return;
   clear();
   if(!s.running||s!==ctl()?.state||k!==token(s)||!r.isConnected||d.hidden||
      !s.userScrolling||s.manualHoldPage!==s.page||s.manualHoldUntil!==Infinity){
    stats.superseded++;return;
   }
   // Native has pointer-up, but wheel gestures have no pointer-up.
   // The same release restores the corresponding audio or silent anchor.
   if(typeof c._test?.userEnd==='function'){
    c._test.userEnd();
    // Wheel bursts have already finished; do not add a full touch hold.
    if(s.manualHoldPage===s.page&&!s.userScrolling)s.manualHoldUntil=Math.min(s.manualHoldUntil,now()+420);
    stats.wheelEnds++;
   }
  },170);
 }
 // Window capture sees B345's earlier capture listener, then queues one
 // release. A fresh physical gesture always invalidates a previous wheel.
 w.addEventListener('wheel',wheels,{capture:true,passive:true});
 for(const type of ['pointerdown','touchstart','pointercancel','touchcancel','pagehide','blur'])
  w.addEventListener(type,clear,{capture:true,passive:true});
 d.addEventListener('visibilitychange',()=>{if(d.hidden)clear()});
 w.__BASAIR_P398_FOLLOW_INPUT__=Object.freeze({status:()=>({...stats,pending:!!ticket})});
})(window,document);
