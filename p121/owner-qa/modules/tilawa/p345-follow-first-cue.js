/* Digital normal follow only. No replacement of reader, Quran data, audio,
   bundled scripts, or saved state. Exact selection is taken from the native owner. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P345_CUE__)return;
 const E=id=>d.getElementById(id), clock=()=>performance.now(), mode=()=>w.__BASAIR_P316_SHADE__?.status()?.mode;
 const state=()=>w.__BASAIR_B345_SEQUENCE__?.state;
 const reduce=w.matchMedia('(prefers-reduced-motion: reduce)');
 const stats={cues:0,steps:0,cancelled:0,maxStep:0};
 let lease=null,cue=null,raf=0,blocked=0,key='',gesture=null,aa=null,watch=null,lastSource=0;
 const style=d.createElement('style');
 style.textContent=`
 #mushafReader [data-p345-first] .quranWord.p345FirstWord{
   background-color:rgba(225,163,27,.49)!important;
   outline:1px solid rgba(170,108,4,.45)!important;outline-offset:-1px!important;
   border-radius:3px!important
 }
 #mushafReader [data-p345-first] .p316Shade rect[data-word]{fill-opacity:0!important;stroke-opacity:0!important}
 `;d.head.append(style);
 function scope(){
  const s=state(),b=d.body,r=E('mushafReader');
  return !d.hidden&&r?.classList.contains('active')&&s?.running&&s.mode==='audio'&&s.scaleMode==='normal'&&
    b?.matches('.reader-active.stableDigital[data-b345-sequence-surface="normal"]:not(.h25-hifz,.h90-review,.h100-teacher)') ? s:null;
 }
 const readyCard=p=>E('b345NormalStack')?.querySelector('.b345ExactPage[data-b345-page="'+p+'"][data-b345-ready="1"]:not(.r33PrintShell)');
 function clear(){
  if(cue){cue.n.classList.remove('p345FirstWord');cue.card.removeAttribute('data-p345-first');cue=null}
 }
 function paint(s){
  if(!s||!s.exactAyahAudio||s.exactAyahPage!==s.page||mode()!=='word'||d.body.classList.contains('bq942-guide-off')||
     ['data-bq916-shade','data-bq945-shade'].some(k=>d.documentElement.getAttribute(k)==='off')||
     w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.().enabled===false){key='';clear();return}
  const p=+s.page,ss=+s.exactAyahSurah,a=+s.exactAyah;
  if(!Number.isInteger(p)||p<1||p>604||!Number.isInteger(ss)||ss<1||ss>114||!Number.isInteger(a)||a<1||a>286)return;
  const mark=[s.generation,p,ss,a,s.exactPlaybackToken].join(':');
  if(mark!==key){key=mark;clear();lastSource=clock()}
  if(cue?.released)return;
  const card=readyCard(p), words=card?.querySelectorAll('.quranWord[data-wordpos][data-s="'+ss+'"][data-selectayah="'+a+'"]');
  if(!words?.length)return;
  if(!cue){
    const n=[...words].reduce((x,n)=>+n.dataset.wordpos<+x.dataset.wordpos?n:x);
    n.classList.add('p345FirstWord');card.setAttribute('data-p345-first','');
    cue={n,card,released:false};stats.cues++;
  }
  // Keep the first cue until the established engine paints the current verse;
  // verify overlap with a word of this verse rather than reusing a stale rect.
  const rect=card.querySelector('.p316Shade rect[data-word]')?.getBoundingClientRect();
  if(rect&&!aa?.paused&&!aa?.seeking&&!s.audioEnding&&aa?.currentTime>.045){
   const owned=[...words].some(n=>{const b=n.getBoundingClientRect();
     return Math.min(b.right,rect.right)-Math.max(b.left,rect.left)>=Math.min(b.width,rect.width)*.65&&
       Math.min(b.bottom,rect.bottom)-Math.max(b.top,rect.top)>=Math.min(b.height,rect.height)*.65});
   if(owned){cue.n.classList.remove('p345FirstWord');card.removeAttribute('data-p345-first');cue.released=true}
  }
 }
 function remove(){
  const x=lease;lease=null;if(!x)return;
  if(Object.getOwnPropertyDescriptor(x.r,'scrollTop')?.set===x.set){
   if(x.prev)Object.defineProperty(x.r,'scrollTop',x.prev);else delete x.r.scrollTop;
  }
 }
 function attach(s){
  const r=E('mushafReader');
  if(!s||reduce.matches||!r){remove();return}
  if(lease?.r===r&&Object.getOwnPropertyDescriptor(r,'scrollTop')?.set===lease.set)return;
  remove();
  const prev=Object.getOwnPropertyDescriptor(r,'scrollTop');
  let base=null;
  for(let x=Object.getPrototypeOf(r);x&&!base;x=Object.getPrototypeOf(x))base=Object.getOwnPropertyDescriptor(x,'scrollTop');
  const native=prev||base;
  if(!native?.set||!native.get||prev&&!prev.configurable)return;
  const x={r,prev,native,want:null,at:clock(),v:0,p:s.page,g:s.generation};
  x.set=function(v){
   const st=scope(),y=native.get.call(r),at=clock(),dest=+v;
   if(this!==r||!st||!Number.isFinite(dest)||st.surfaceBusy||st.userScrolling||at<blocked||
      st.paused||d.hidden||reduce.matches||
      st.manualHoldPage===st.page&&st.manualHoldUntil===Infinity){x.want=null;x.v=0;return native.set.call(this,v)}
   if(st.generation!==x.g||st.page!==x.p){x.want=null;x.v=0;x.g=st.generation;x.p=st.page}
   // A same-page exact verse change emits a one-off placement before its
   // recording starts. Wait for the real follow clock instead of moving
   // toward that interim target and reversing when the new audio continues.
   if(st.exactAyahAudio&&st.audioEnding){x.want=null;x.v=0;return}
   // Leave tiny protective backward corrections to the shared reading margin
   // instead of counter-scrolling against the forward audio-follow writer.
   if(dest<y-.5&&dest>=y-8.25&&x.want!=null&&x.want>=y)return;
   x.want=Math.max(0,dest);
  };
  Object.defineProperty(r,'scrollTop',{configurable:true,get:native.get,set:x.set});lease=x;
 }
 function step(s){
  const x=lease;
  if(!x||x.want==null)return;
  if(x.p!==s.page||x.g!==s.generation||s.paused||s.surfaceBusy||s.userScrolling||clock()<blocked){x.want=null;x.v=0;return}
  // The native shade still owns the safe two-line margin.
  const at=clock(),dt=Math.max(8,Math.min(32,at-x.at));x.at=at;
  const y=x.native.get.call(x.r), limit=Math.max(0,x.r.scrollHeight-x.r.clientHeight);
  const target=Math.min(limit,x.want), allowed=w.__BASAIR_P316_SHADE__?.cap(x.r,target)??target,diff=allowed-y;
  if(Math.abs(diff)<1.4){x.v=0;return}
  const desired=Math.max(-.65,Math.min(.65,diff/105));
  x.v+=(desired-x.v)*Math.min(1,dt/55);
  if(Math.sign(x.v)!==Math.sign(diff))x.v=0;
  const move=Math.sign(diff)*Math.min(Math.abs(diff),Math.max(1,Math.abs(x.v)*dt));
  x.native.set.call(x.r,y+move);stats.steps++;stats.maxStep=Math.max(stats.maxStep,Math.abs(x.native.get.call(x.r)-y));
 }
 function update(){
  const s=scope();attach(s);paint(s);if(s)step(s);
 }
 function queue(){if(!raf)raf=w.requestAnimationFrame(()=>{raf=0;update();if(scope())queue()})}
 function source(){
  const a=E('tilawaAudio');if(a===aa)return;
  watch?.disconnect();aa=a;if(!a)return;
  watch=new MutationObserver(()=>{const s=scope();if(s)paint(s);queue()});
  watch.observe(a,{attributes:true,attributeFilter:['src']});
 }
 const op={capture:true,passive:true};
 function gestureStart(e){
  if(!e.target?.closest?.('#mushafReader'))return;
  gesture={x:e.clientX??e.touches?.[0]?.clientX,y:e.clientY??e.touches?.[0]?.clientY,
    word:!!e.target.closest('.b345ExactPage .quranWord'),drag:false};
 }
 function gestureMove(e){
  if(!gesture)return;
  const x=e.clientX??e.touches?.[0]?.clientX,y=e.clientY??e.touches?.[0]?.clientY;
  if(Math.hypot(x-gesture.x,y-gesture.y)>7){gesture.drag=true;blocked=clock()+200;if(lease){lease.want=null;lease.v=0;}stats.cancelled++}
 }
 for(const t of ['pointerdown','touchstart'])w.addEventListener(t,gestureStart,op);
 for(const t of ['pointermove','touchmove'])w.addEventListener(t,gestureMove,op);
 function gestureEnd(e){
  if(gesture?.word&&!gesture.drag&&(e.type==='touchend'||e.type==='pointerup')){
   blocked=clock()+50;if(lease){lease.want=null;lease.v=0;}
  }
  gesture=null;
 }
 for(const t of ['pointerup','touchend','pointercancel','touchcancel'])w.addEventListener(t,gestureEnd,op);
 w.addEventListener('wheel',e=>{if(e.target?.closest?.('#mushafReader'))blocked=clock()+230},op);
 for(const t of ['loadstart','playing','seeking','seeked','emptied'])d.addEventListener(t,e=>{
  if(e.target===E('tilawaAudio')){source();queueMicrotask(()=>paint(scope()));queue()}
 },true);
 new MutationObserver(()=>{source();queue()}).observe(d.body,{attributes:true,attributeFilter:['class','data-b345-sequence-surface']});
 d.addEventListener('visibilitychange',()=>{if(d.hidden){remove();clear()}else queue()});
 w.addEventListener('pagehide',()=>{remove();clear();watch?.disconnect()});
 w.addEventListener('pageshow',()=>{aa=null;source();queue()});
 source();queue();
 w.__BASAIR_P345_CUE__=Object.freeze({status:()=>({...stats,active:!!scope(),cue:!!cue&&!cue.released,sourceAge:clock()-lastSource})});
})(window,document);
