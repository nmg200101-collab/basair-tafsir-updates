/* Digital audio word rendering and normal follow only. No replacement of reader, Quran data, audio,
   bundled scripts, or saved state. Exact selection is taken from the native owner. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P345_CUE__)return;
 const E=id=>d.getElementById(id), clock=()=>performance.now(), mode=()=>w.__BASAIR_P316_SHADE__?.status()?.mode;
 const state=()=>w.__BASAIR_B345_SEQUENCE__?.state;
 const accepted=atob('AAEBAQEBAQEBAQEBAQEBAQEBAQAAAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQABAQEBAQEBAQEBAQEBAQEBAQEBAQEAAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQABAQEBAQEBAQEBAQEBAQEBAQABAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAAEBAAEBAQABAQEBAQEAAQEBAQEBAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAAEBAQEBAQABAAEBAQEBAQEBAQEAAQABAQEBAAEAAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEAAQEAAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEAAQEBAQEBAQEBAQEBAQEBAQEAAQEBAQEAAQEBAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEAAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQ==');
 const reduce=w.matchMedia('(prefers-reduced-motion: reduce)');
 const stats={cues:0,steps:0,cancelled:0,maxStep:0,reversalsDropped:0,rebases:0,primes:0};
 let lease=null,cue=null,raf=0,blocked=0,key='',gesture=null,aa=null,watch=null,lastSource=0;
 const style=d.createElement('style');
 style.textContent=`
 #mushafReader .p346FirstCue{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;
   z-index:39!important;pointer-events:none!important;overflow:hidden!important;contain:strict!important}
 #mushafReader .p346FirstCue rect{fill:#e1a31b!important;fill-opacity:.52!important;stroke:#aa6c04!important;stroke-opacity:.70!important;stroke-width:.18!important}
 body.night #mushafReader .p346FirstCue rect{fill:#ffcf54!important;fill-opacity:.62!important;stroke:#ffdf89!important}

 #mushafReader [data-p345-first] .p316Shade rect[data-word]{fill-opacity:0!important;stroke-opacity:0!important}
 `;d.head.append(style);
 function cueScope(){
  const s=state(),b=d.body,r=E('mushafReader');
  return !d.hidden&&r?.classList.contains('active')&&s?.running&&s.mode==='audio'&&
    ['normal','zoom'].includes(s.scaleMode)&&
    b?.matches('.reader-active.stableDigital:not(.h25-hifz,.h90-review,.h100-teacher)') ? s:null;
 }
 function scope(){
  const s=cueScope();
  if(s?.scaleMode==='normal'&&d.body.getAttribute('data-b345-sequence-surface')==='normal')return s;
  if(s?.scaleMode==='zoom'&&E('b274LargeTextHost')?.querySelector('.b345ZoomPage'))return s;
  return null;
 }
 function readyCard(p,s){
  if(s.scaleMode==='normal'){
   const card=E('b345NormalStack')?.querySelector('.b345ExactPage[data-b345-page="'+p+'"][data-b345-ready="1"]:not(.r33PrintShell)');
   const inProgress=E('b345NormalStack')?.querySelector('.b345ExactPage[data-b345-page="'+p+'"]:not(.r33PrintShell)');
   const base=E('stableDigitalHost');
   if(card?.querySelector('.quranWord[data-wordpos]'))return card;
   if(inProgress?.querySelector('.quranWord[data-wordpos]'))return inProgress;
   return Number(base?.dataset.b327Page)===p&&base.getClientRects().length?base:null;
  }
  const h=E('b274LargeTextHost');
  return h?.querySelector('.b345ZoomPage[data-b345-page="'+p+'"],.b345ZoomPage[data-page="'+p+'"]')||
    (+h?.dataset.b274Page===p?h:null);
 }
 function clear(){
  if(cue){cue.n?.classList.remove('p345FirstWord');cue.card.removeAttribute('data-p345-first');cue.svg?.remove();cue=null}
 }
 const roughLength=n=>Math.max(1,String(n.dataset.word||n.textContent||'').replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\sـ٠-٩0-9]/g,'').length);
 let picks=null,lastPaint=0, visual=null;
 function publishVisual(v){
  const changed=visual?.mark!==v?.mark||visual?.card!==v?.card||visual?.word!==v?.word;
  visual=v;
  if(changed)w.__BASAIR_P399_DIGITAL_INK__?.refreshAudio?.();
 }
 function exactFraction(s,a){
  if(!a||a.readyState<2||a.seeking||s.audioEnding||!a.currentSrc||
     !Number.isFinite(a.duration)||a.duration<=0||!Number.isFinite(a.currentTime))return NaN;
  const input=s.exactAudioSources?.[s.exactAudioSourceIndex-1];
  if(!input)return NaN;
  if(a.currentSrc.startsWith('blob:')){
   if(a.src!==a.currentSrc||!s.audioPlaying)return NaN;
  }else try{
   if(new URL(input,d.baseURI).href!==new URL(a.currentSrc,d.baseURI).href||a.src!==a.currentSrc)return NaN;
  }catch(_){return NaN}
  return Math.max(0,Math.min(1,a.currentTime/a.duration));
 }
 function sourceTarget(s,a,p){
  const special=w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample({s,a,p});
  if(special)return special;
  return w.__BASAIR_P259_CLOCK__?.target(s,a)||w.__BASAIR_P400_ALAFASY__?.target(s,a,p)||null;
 }
 function preview(s,card){
  // Stage only the first real verse from the same accepted page index used
  // by the verified Maher clock. This is a cue, not an inferred timeline.
  const p=Number(s.page),first=Number(w.BASAIR_PAGE_RANGES?.[p-1]?.[0]);
  if(!aa||!card||s.specialReciter||s.paused||!s.audioEnding||aa.seeking||
     s.audioPage!==s.page||aa.currentTime>.09||accepted.charCodeAt(p-1)!==1||!first||
     (E('sequenceReciterV17')?.value||w.localStorage.getItem('v170Reciter'))!=='maher')return null;
  const src=aa.getAttribute('src')||'';
  const suffix='/data/Maher_AlMuaiqly_64kbps/PageMp3s/Page'+String(p).padStart(3,'0')+'.mp3';
  if(src!=='https://www.everyayah.com'+suffix&&src!=='https://everyayah.com'+suffix&&
     !(src.startsWith('blob:')&&w.__BASAIR_V180_TEST__?.peek?.(p,'maher')===src))return null;
  const n=card.querySelector('.quranWord[data-g="'+first+'"][data-wordpos="1"][data-s][data-selectayah]');
  return n?{s:Number(n.dataset.s),a:Number(n.dataset.selectayah),f:0,prime:true}:null;
 }
 function resolve(s,card){
  if(s.exactAyahAudio&&s.exactAyahPage===s.page){
    const f=exactFraction(s,aa);
    // The transport has already committed the destination verse. Anchor to
    // its first word while the new clip loads, not the stale media time.
    const waiting=!Number.isFinite(f)&&!s.paused&&(s.audioEnding||!s.audioPlaying);
    return {s:s.exactAyahSurah,a:s.exactAyah,f,waiting};
  }
  if(!aa||aa.seeking||aa.ended||s.audioPage!==s.page)return {gap:true};
  // Metadata can validate the page/source before the WebView starts sound.
  // Prime the first word for that verified source while playback is pending.
  // Do not infer any timestamp for recordings whose clock cannot validate.
  const priming=s.audioEnding&&aa.currentTime<.04;
  if(aa.readyState<1||aa.src!==aa.currentSrc&&!priming)return preview(s,card)||{gap:true};
  const clockState=s.audioEnding?{...s,audioEnding:false}:s;
  const sample=priming?{src:aa.src,currentSrc:aa.currentSrc,duration:aa.duration,currentTime:0,readyState:2,seeking:false}:aa;
  const actual=sourceTarget(clockState,sample,+s.page);
  if(actual?.gap)return {gap:true};
  if(!actual||actual.page!=null&&+actual.page!==+s.page)return preview(s,card)||null;
  return actual;
 }
 function paint(s){
  if(!s||!['word','ayah'].includes(mode())||d.body.classList.contains('bq942-guide-off')||
     ['data-bq916-shade','data-bq945-shade'].some(k=>d.documentElement.getAttribute(k)==='off')||
     w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.().enabled===false){key='';picks=null;clear();publishVisual(null);return}
  const p=+s.page,card=readyCard(p,s),t=resolve(s,card);
  if(!t||t.gap){key='';picks=null;clear();publishVisual(t?.gap?{card,mark:'gap',words:[],word:null}:null);return}
  const ss=+t.s,a=+t.a;
  if(!Number.isInteger(p)||p<1||p>604||!Number.isInteger(ss)||ss<1||ss>114||!Number.isInteger(a)||a<1||a>286)return;
  const mark=[s.generation,p,ss,a,s.exactPlaybackToken,s.scaleMode].join(':');
  if(mark!==key||picks?.card!==card){key=mark;clear();picks=null;lastSource=clock()}
  if(!card){publishVisual(null);return}
  if(!picks||!picks.take[0]?.isConnected){
    const seen=new Set(),take=[...card.querySelectorAll('.quranWord[data-wordpos][data-s="'+ss+'"][data-selectayah="'+a+'"]')]
      .sort((x,y)=>+x.dataset.wordpos-+y.dataset.wordpos).filter(n=>{const i=+n.dataset.wordpos;if(!i||seen.has(i)||!/[\u0621-\u064a\u0671]/.test(n.textContent))return false;seen.add(i);return true});
    const weights=take.map(roughLength),total=weights.reduce((x,y)=>x+y,0);
    picks={card,take,weights,total};
  }
  const {take,weights,total}=picks;
  let n=Number.isFinite(t.f)?take.at(-1):t.waiting&&+take[0]?.dataset.wordpos===1?take[0]:null,sum=0;
  if(Number.isFinite(t.f)&&n)for(let i=0;i<take.length;i++)if((sum+=weights[i])>total*Math.max(0,Math.min(1,t.f))){n=take[i];break}
  // The verse is source-backed; the within-verse word remains a text-weighted
  // estimate, not an independent media timestamp. Never retain old colors.
  const shown=mode()==='word'?n:null;
  publishVisual({card,mark,words:take,word:shown,line:n||take[0]||null});
  if(!shown){clear();return}
  if(cue?.n===n&&cue.svg.isConnected&&cue.width===card.offsetWidth&&cue.height===card.offsetHeight)return;
  const b=n.getBoundingClientRect(),h=card.getBoundingClientRect();
  const sx=h.width/card.offsetWidth,sy=h.height/card.offsetHeight,cw=card.clientWidth*sx,ch=card.clientHeight*sy;
  if(!(b.width>1&&b.height>1&&cw>0&&ch>0))return;
  const ns='http://www.w3.org/2000/svg';
  if(!cue){
    const svg=d.createElementNS(ns,'svg'),nr=d.createElementNS(ns,'rect');
    svg.classList.add('p346FirstCue');svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');
    svg.append(nr);card.append(svg);card.setAttribute('data-p345-first','');
    cue={n:null,card,svg,nr,released:false};stats.cues++;if(t.prime)stats.primes++;
  }
  const x=(b.left-h.left-card.clientLeft*sx)/cw*100,y=(b.top-h.top-card.clientTop*sy)/ch*100;
  cue.n?.classList.remove('p345FirstWord');n.classList.add('p345FirstWord');cue.n=n;cue.width=card.offsetWidth;cue.height=card.offsetHeight;
  for(const [k,v] of Object.entries({x,y,width:b.width/cw*100,height:b.height/ch*100,rx:.6,ry:.34,'data-word':n.dataset.wordpos,'data-s':ss,'data-a':a}))cue.nr.setAttribute(k,String(v));
  lastPaint=clock();
 }
 function remove(){
  const x=lease;lease=null;if(!x)return;
  if(Object.getOwnPropertyDescriptor(x.r,'scrollTop')?.set===x.set){
   if(x.prev)Object.defineProperty(x.r,'scrollTop',x.prev);else delete x.r.scrollTop;
  }
 }
 function attach(s){
  const h=s?.scaleMode==='zoom'?E('b274LargeTextHost'):null;
  const r=h?.dataset.b345ScrollOwner==='host'?h:E('mushafReader');
  if(!s||reduce.matches||!r){remove();return}
  if(lease?.r===r&&Object.getOwnPropertyDescriptor(r,'scrollTop')?.set===lease.set)return;
  remove();
  const prev=Object.getOwnPropertyDescriptor(r,'scrollTop');
  let base=null;
  for(let x=Object.getPrototypeOf(r);x&&!base;x=Object.getPrototypeOf(x))base=Object.getOwnPropertyDescriptor(x,'scrollTop');
  const native=prev||base;
  if(!native?.set||!native.get||prev&&!prev.configurable)return;
  function geometry(card,y){
   return card?.isConnected?y+card.getBoundingClientRect().top-r.getBoundingClientRect().top:NaN;
  }
  const card=readyCard(s.page,s);
  const x={r,prev,native,want:null,at:clock(),v:0,p:s.page,g:s.generation,card,base:geometry(card,native.get.call(r))};
  x.set=function(v){
   const st=scope(),y=native.get.call(r),at=clock(),dest=+v;
   if(this!==r||!st||!Number.isFinite(dest)||st.surfaceBusy||st.userScrolling||at<blocked||
      st.paused||d.hidden||reduce.matches||
      st.manualHoldPage===st.page&&at<st.manualHoldUntil){
     x.want=null;x.v=0;
     const res=native.set.call(this,v);if(st){x.card=readyCard(st.page,st);x.base=geometry(x.card,native.get.call(r))}return res
   }
   // Card removal rebases scroll coordinates, not the reading position.
   const base=geometry(x.card,y),shift=base-x.base,same=Number.isFinite(shift);
   if(same&&shift<-18&&Math.abs(Math.max(0,y+shift)-dest)<=4){
    x.want=null;x.v=0;x.p=st.page;x.g=st.generation;x.card=readyCard(st.page,st);x.base=geometry(x.card,y);stats.rebases++;return native.set.call(this,v)
   }
   x.card=readyCard(st.page,st);x.base=geometry(x.card,y);
   const reset=st.generation!==x.g||st.page!==x.p;
   if(reset){x.want=null;x.v=0;x.g=st.generation;x.p=st.page}
   // A same-page exact verse change emits a one-off placement before its
   // recording starts. Wait for the real follow clock instead of moving
   // toward that interim target and reversing when the new audio continues.
   if(st.exactAyahAudio&&st.audioEnding){x.want=null;x.v=0;return}
   // Neither the reading-margin correction nor a stale clock may reverse
   // an automatic transition. A new manual position uses the native writer.
   if(dest<y-.5){x.want=null;x.v=0;stats.reversalsDropped++;return}
   x.want=Math.max(0,dest);
  };
  Object.defineProperty(r,'scrollTop',{configurable:true,get:native.get,set:x.set});lease=x;
 }
 function sharedDigital(x,s,y,target){
  const api=w.__BASAIR_P387_READING_LINE__, n=visual?.line, card=readyCard(s.page,s);
  if(!api||!n?.isConnected||visual.card!==card||!x.r.contains(n)||
     aa?.paused||aa?.ended||aa?.seeking||s.audioEnding)return null;
  const key=visual.mark;
  if(!x.readLine||x.readLine.key!==key||x.readLine.n!==n||clock()-x.readLine.at>=70){
   const box=x.r.getBoundingClientRect(), row=n.getBoundingClientRect();
   const top=api.sticky(x.r,box,row)?.bottom??box.top+(x.r.clientTop||0);
   let ceiling,soft;
   if(row.width>1&&row.height>3&&box.bottom-top>60){
    const pad=Math.min(64,(box.bottom-top)*.2,Math.max(12,row.height*1.5));
    const origin=y+row.top-top; // absolute line position, invariant under scroll
    const hardPad=Math.min(pad*.70,Math.max(6,origin-4));
    ceiling=origin-hardPad-1;soft=pad*.75;
   }
   x.readLine={key,n,at:clock(),ceiling,soft};
  }
  const {ceiling,soft}=x.readLine;
  if(!Number.isFinite(ceiling))return null;
  // Match the visual safety band to the line height while easing near it.
  // Never reposition backward or interfere with touch, seek or page handoff.
  const start=ceiling-soft;
  const allowed=target>start?ceiling-soft*Math.exp(-(target-start)/soft):target;
  return {target:Math.max(y,Math.min(target,allowed,ceiling))};
 }
 function step(s){
  const x=lease;
  if(!x||x.want==null)return;
  if(x.p!==s.page||x.g!==s.generation||s.paused||s.surfaceBusy||s.userScrolling||clock()<blocked||
     (s.manualHoldPage===s.page&&clock()<s.manualHoldUntil)){x.want=null;x.v=0;return}
  // The native shade still owns the safe two-line margin.
  const at=clock(),dt=Math.max(8,Math.min(32,at-x.at));x.at=at;
  const y=x.native.get.call(x.r), limit=Math.max(0,x.r.scrollHeight-x.r.clientHeight);
  const target=Math.min(limit,x.want), line=sharedDigital(x,s,y,target);
  const allowed=line?.target??w.__BASAIR_P316_SHADE__?.cap(x.r,target)??target,diff=allowed-y;
  if(diff<1.4){x.v=0;return}
  const desired=Math.max(-.65,Math.min(.65,diff/105));
  x.v+=(desired-x.v)*Math.min(1,dt/55);
  if(Math.sign(x.v)!==Math.sign(diff))x.v=0;
  const move=Math.sign(diff)*Math.min(Math.abs(diff),Math.max(1,Math.abs(x.v)*dt));
  x.native.set.call(x.r,y+move);stats.steps++;stats.maxStep=Math.max(stats.maxStep,Math.abs(x.native.get.call(x.r)-y));
 }
 function update(){
  const s=scope();attach(s);if(clock()-lastPaint>18)paint(cueScope());if(s)step(s);
 }
 function queue(){if(!raf)raf=w.requestAnimationFrame(()=>{raf=0;update();if(cueScope())queue()})}
 function paintNow(){source();paint(cueScope());queue()}
 function selectionCommitted(){if(lease){lease.want=null;lease.v=0;lease.readLine=null;}paintNow()}
 function source(){
  const a=E('tilawaAudio');if(a===aa)return;
  watch?.disconnect();aa=a;if(!a)return;
  watch=new MutationObserver(()=>{const s=cueScope();if(s)paint(s);queue()});
  watch.observe(a,{attributes:true,attributeFilter:['src']});
 }
 const op={capture:true,passive:true};
 function gestureStart(e){
  if(!e.target?.closest?.('#mushafReader'))return;
  gesture={x:e.clientX??e.touches?.[0]?.clientX,y:e.clientY??e.touches?.[0]?.clientY,
    word:!!e.target.closest('.quranWord,.ayahMedallion,[data-selectayah]'),drag:false};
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
   blocked=clock()+50;if(lease){lease.want=null;lease.v=0;}queueMicrotask(paintNow);
  }
  gesture=null;
 }
 for(const t of ['pointerup','touchend','pointercancel','touchcancel'])w.addEventListener(t,gestureEnd,op);
 w.addEventListener('wheel',e=>{if(e.target?.closest?.('#mushafReader'))blocked=clock()+230},op);
 d.addEventListener('click',e=>{if(e.target?.closest?.('#mushafReader [data-selectayah],#sequenceAudioV10,#sequenceAudioV178'))queueMicrotask(paintNow)},op);
 for(const t of ['play','loadstart','loadedmetadata','loadeddata','canplay','playing','seeking','seeked','emptied'])d.addEventListener(t,e=>{
  if(e.target===E('tilawaAudio')){paintNow();queueMicrotask(paintNow)}
 },true);
 new MutationObserver(()=>{source();queue()}).observe(d.body,{attributes:true,attributeFilter:['class','data-b345-sequence-surface']});
 d.addEventListener('visibilitychange',()=>{if(d.hidden){remove();clear();publishVisual(null)}else queue()});
 w.addEventListener('pagehide',()=>{remove();clear();publishVisual(null);watch?.disconnect()});
 w.addEventListener('pageshow',()=>{aa=null;source();queue()});
 source();queue();
 w.__BASAIR_P350_CUE__=w.__BASAIR_P347_CUE__=w.__BASAIR_P346_CUE__=w.__BASAIR_P345_CUE__=Object.freeze({selectionCommitted,visual:()=>visual,ownsVisualRail:(r,s)=>lease?.r===r&&lease.readLine?.n===visual?.line&&Number.isFinite(lease.readLine?.ceiling)&&clock()-lease.readLine.at<150&&!aa?.paused&&!aa?.seeking&&!s?.audioEnding,status:()=>({...stats,active:!!scope(),cue:!!cue&&!cue.released,sourceAge:clock()-lastSource})});
})(window,document);
