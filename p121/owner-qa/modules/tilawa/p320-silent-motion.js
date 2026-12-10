/* P320 — pace the first automatic movements of fast silent digital zoom.
   No timelines, selection, navigation, audio, or native prototypes change. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P320_SILENT_MOTION__)return;
 const stats={leases:0,capped:0,peakWrite:0,released:0};let mark=null,lease=null,raf=0;
 const now=()=>performance.now(),state=()=>w.__BASAIR_B345_SEQUENCE__?.state;
 function eligible(s){
  const b=d.body;
  return !!(s?.running&&s.mode==='silent'&&s.scaleMode==='zoom'&&s.selectedDurationMs>0&&s.selectedDurationMs<=7000&&
   b?.classList.contains('reader-active')&&b.classList.contains('stableDigital')&&
   !['h25-hifz','h90-review','h100-teacher'].some(x=>b.classList.contains(x))&&!d.hidden)
 }
 function manual(s){return s.paused||s.userScrolling||(Number(s.manualHoldPage)===Number(s.page)&&now()<Number(s.manualHoldUntil))}
 function same(q,s){return q?.s===s&&q?.g===s.generation&&q?.p===s.page}
 function release(){
  const q=lease;lease=null;if(!q)return;
  if(Object.getOwnPropertyDescriptor(q.el,'scrollTop')?.set===q.set)delete q.el.scrollTop;
  stats.released++
 }
 function native(el){for(let p=Object.getPrototypeOf(el);p;p=Object.getPrototypeOf(p)){
  const x=Object.getOwnPropertyDescriptor(p,'scrollTop');if(x?.get&&x.set)return x
 }return null}
 function pulse(){
  raf=0;const s=state(),t=now();
  if(!eligible(s)){if(mark)mark.done=true;release();resume(false);return}
  if(!mark||mark.s!==s||mark.g!==s.generation){
   release();mark={s,g:s.generation,p:s.page,at:t,done:false}
  }
  // Native startup briefly holds its chosen anchor. Install during that
  // hold so the first subsequent automatic write cannot jump; the setter
  // remains a passthrough while the hold is active. Real gestures release it.
  if(!same(mark,s)||s.paused){mark.done=true;release();resume(false);return}
  if(mark.done){resume(false);return}
  const el=d.getElementById('b274LargeTextHost');
  if(el&&el.getAttribute('data-b345-scroll-owner')==='host'&&!lease&&
     !Object.hasOwn(el,'scrollTop')){
   const base=native(el);
   if(base){
    const q={s,g:s.generation,p:s.page,el,at:t,base,frame:-1,frameY:null,y:null,lastWrite:t,get:null,set:null};
    q.get=function(){return base.get.call(this)};
    q.set=function(request){
     const s0=state(),to=Number(request),y=base.get.call(this);
     if(lease!==q||!same(q,s0)||!eligible(s0)||manual(s0)||this!==el||!Number.isFinite(to)){return base.set.call(this,request)}
     if(s0.surfaceBusy){return base.set.call(this,request)}
     if(to<y-5){mark.done=true;release();return base.set.call(this,request)}
     if(q.frameY==null||now()-q.lastWrite>55){q.frameY=y;q.lastWrite=now()}
     const target=Math.min(to,q.frameY+(to-y>80?24:18));
     if(target<to-.5)stats.capped++;
     stats.peakWrite=Math.max(stats.peakWrite,Math.max(0,target-y));q.y=to;
     return base.set.call(this,target)
    };
    try{Object.defineProperty(el,'scrollTop',{configurable:true,get:q.get,set:q.set});lease=q;stats.leases++}catch(_){}
   }
  }
  if(lease){lease.frameY=lease.base.get.call(lease.el);lease.lastWrite=t}
  if(t-mark.at>1250&&(!lease||lease.y==null||Math.abs(lease.y-lease.frameY)<7)){
    mark.done=true;release()
  }
  resume(!mark.done)
 }
 let timer=0;
 function resume(active){
  if(raf||timer)return;
  if(active)raf=w.requestAnimationFrame(pulse);else timer=w.setTimeout(()=>{timer=0;pulse()},120)
 }
 function stopByGesture(e){
  if(!lease||!e.target?.closest?.('#b274LargeTextHost,#mushafReader'))return;
  if(e.target.closest('button,a,input,select'))return;
  if(mark)mark.done=true;release()
 }
 for(const t of ['pointerdown','touchstart','wheel'])d.addEventListener(t,stopByGesture,{capture:true,passive:true});
 d.addEventListener('visibilitychange',()=>{if(d.hidden){if(mark)mark.done=true;release()}});
 w.addEventListener('pagehide',()=>{w.clearTimeout(timer);if(raf)w.cancelAnimationFrame(raf);raf=timer=0;release()});
 w.addEventListener('pageshow',e=>{if(e.persisted)pulse()});
 w.__BASAIR_P320_SILENT_MOTION__=Object.freeze({status:()=>({...stats,active:!!lease,page:lease?.p??null})});
 pulse();
})(window,document);
