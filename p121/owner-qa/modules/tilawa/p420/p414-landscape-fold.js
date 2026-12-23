/* Landscape QA: gesture-driven paper fold. Canonical navigation remains with P412. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P414_CURL__)return;
 const root=()=>d.getElementById('basairP412Spread');
 const minmax=(a,b,n)=>Math.max(a,Math.min(b,n));
 const elm=(name,cls)=>{const e=d.createElement(name);if(cls)e.className=cls;return e};
 const N=8;
 let drag=null,anim=0,commit=0,mounted=null,autoTurns=0;
 const paper=elm('style');paper.textContent=`
 #basairP412Spread .p412-spread{touch-action:pan-y;overscroll-behavior-x:contain}
 .p414-book-stage{position:absolute;inset:0;z-index:4;perspective:1000px;pointer-events:none;touch-action:none;isolation:isolate;overflow:hidden}
 .p414-book-scene{position:absolute;inset:0;transform-style:preserve-3d;pointer-events:none}
 .p414-book-strip{position:absolute;top:0;transform-style:preserve-3d;pointer-events:none}
 .p414-book-face,.p414-book-back{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:#fff7e5}
 .p414-book-back{transform:rotateY(180deg);background:#f0e2bc}
 .p414-book-face>.p412-leaf,.p414-book-back>.p412-leaf,.p414-book-reveal>.p412-leaf{position:absolute!important;top:0;max-width:none!important;min-width:0!important;margin:0!important;box-shadow:none!important}
 .p414-book-ink{position:absolute;inset:0;pointer-events:none;background:#442303;opacity:0}
 .p414-book-reveal{position:absolute;top:0;background:linear-gradient(90deg,#dcc99b,#f6eaca 45%,#fff7e5);box-shadow:inset 0 0 13px #5c421d44;opacity:0;overflow:hidden}
 .p414-curling{user-select:none;-webkit-user-select:none}
 `;
 (d.head||d.documentElement).append(paper);
 function reset(){
  w.cancelAnimationFrame(anim);anim=0;
  const q=drag;drag=null;if(!q)return;
  const {book,ptr,face}=q;
  w.clearTimeout(q.finishTimer);q.stage?.remove();
  q.resolve?.();
  if(q.oldPos!=null)book.style.position=q.oldPos;
  book.classList.remove('p414-curling');
  if(face)face.style.visibility=q.oldVisibility;
  if(ptr!=null)try{if(book.hasPointerCapture(ptr))book.releasePointerCapture(ptr)}catch(_){}
 }
 function button(overlay,dir){
  return overlay.querySelector(dir===1?'#p412Next':'#p412Prev');
 }
 function cloneFace(leaf){
  const x=leaf.cloneNode(true);x.removeAttribute('aria-label');x.removeAttribute('id');
  for(const y of x.querySelectorAll('[id],a,button,[tabindex],input')){
   y.removeAttribute('id');y.removeAttribute('href');y.setAttribute('tabindex','-1');
  }
  return x;
 }
 function startFold(q){
  const f=q.face.getBoundingClientRect(),b=q.book.getBoundingClientRect();
  if(f.width<60||f.height<60)return false;
  q.width=f.width;q.sign=q.dir===1?-1:1;
  q.hinge=(q.sign<0?f.right:f.left)-b.left;
  q.oldPos=q.book.style.position;q.oldVisibility=q.face.style.visibility;
  if(w.getComputedStyle(q.book).position==='static')q.book.style.position='relative';
  q.book.classList.add('p414-curling');
  const stage=q.stage=elm('div','p414-book-stage');
  stage.setAttribute('aria-hidden','true');
  const reveal=q.reveal=elm('div','p414-book-reveal'),scene=elm('div','p414-book-scene');
  const x=(f.left-b.left),y=f.top-b.top,h=f.height;
  Object.assign(reveal.style,{left:x+'px',top:y+'px',width:f.width+'px',height:h+'px'});
  const width=f.width/N;
  // Only use actual verified warmed raster pages as the reverse/reveal.
  // If unavailable (including data saver), never substitute a different edition.
  const upcoming=q.upcoming||w.__BASAIR_P412_SPREAD__?.previewLeaves?.(q.dir);
  const under=upcoming?.find(n=>n.dataset.side===q.face.dataset.side);
  const reverse=upcoming?.find(n=>n.dataset.side!==q.face.dataset.side);
  const rasterReady=n=>!!n?.querySelector('img')?.naturalWidth;
  q.realReveal=rasterReady(under);q.realReverse=rasterReady(reverse);
  if(q.realReveal){const clone=cloneFace(under);Object.assign(clone.style,{width:f.width+'px',height:h+'px',left:'0px'});reveal.append(clone)}
  q.slices=[];
  for(let i=0;i<N;i++){
   const strip=elm('div','p414-book-strip'),front=elm('div','p414-book-face'),back=elm('div','p414-book-back');
   const clone=cloneFace(q.face),shade=elm('div','p414-book-ink'),reverseShade=elm('div','p414-book-ink');
   Object.assign(strip.style,{width:(width+.6)+'px',height:h+'px',top:y+'px',transformOrigin:q.sign<0?'100% 50%':'0% 50%'});
   clone.style.width=f.width+'px';clone.style.height=h+'px';clone.style.left=(-width*(q.sign<0?(N-i-1):i))+'px';
   front.append(clone,shade);
   if(q.realReverse){const other=cloneFace(reverse);Object.assign(other.style,{width:f.width+'px',height:h+'px',left:(-width*(q.sign<0?i:N-i-1))+'px'});back.append(other)}
   back.append(reverseShade);strip.append(front,back);scene.append(strip);
   q.slices.push({strip,shade,reverseShade});
  }
  stage.append(reveal,scene);q.book.append(stage);q.face.style.visibility='hidden';
  return true;
 }
 function draw(q,p){
  q.p=minmax(0,1,p);
  if(!q.stage&&q.p>0&&!startFold(q))return false;
  if(!q.stage)return true;
  q.stage.dataset.progress=q.p.toFixed(4);
  q.reveal.style.opacity=q.realReveal?'1':String(Math.min(.92,q.p*2));
  const dx=q.width/N,target=Math.PI*q.p;let x=0,z=0;
  q.slices.forEach(({strip,shade,reverseShade},i)=>{
   const a=target+Math.sin(Math.PI*q.p)*(.37*(i/(N-1)-.5));
   strip.style.left=(q.hinge+q.sign*x+(q.sign<0?-(dx+.6):0))+'px';
   strip.style.transform='translateZ('+z+'px) rotateY('+(-q.sign*a)+'rad)';
   strip.style.zIndex=String(i+1);
   shade.style.opacity=String(Math.min(.23,Math.abs(Math.sin(a))*.21));
   reverseShade.style.opacity=String(Math.min(.22,Math.abs(Math.sin(a))*.18+.03));
   x+=dx*Math.cos(a);z+=dx*Math.sin(a);
  });
  return true;
 }
 function pick(q,e){
  if(e.pointerId!==q.ptr||q.settling)return false;
  const dx=(e.clientX-q.x)*q.dir, dy=e.clientY-q.y;
  if(!q.stage&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)*1.2){reset();return false;}
  if(dx<0&&!q.stage)return false;
  const newProgress=minmax(0,1,dx/(q.face.clientWidth*.97));
  if(newProgress<.018&&!q.stage)return false;
  const dt=e.timeStamp-q.lastT;
  if(dt>0&&dt<120)q.v=(e.clientX-q.lastX)*q.dir/dt;else q.v=0;
  if(Math.abs(e.clientX-q.lastX)>.1){q.lastX=e.clientX;q.lastT=e.timeStamp;}
  if(!draw(q,newProgress)){reset();return false;}
  try{if(!q.book.hasPointerCapture(e.pointerId))q.book.setPointerCapture(e.pointerId)}catch(_){}
  return true;
 }
 function release(q,e,cancelled){
  if(!q||q.settling||e.pointerId!==q.ptr)return;
  if(!q.stage){reset();return;}
  const move=(e.clientX-q.x)*q.dir;
  const fast=e.timeStamp-q.lastT<105&&q.v>.48&&move>Math.min(53,q.width*.2);
  const shouldTurn=!cancelled&&(q.p>=.44||fast);
  q.settling=true;
  const dest=shouldTurn?1:0,from=q.p,t=performance.now(),duration=reduce()?0:minmax(135,285,Math.abs(dest-from)*300);
  function frame(now){
   if(drag!==q)return;
   if(q.overlay.hidden||!q.face.isConnected||!q.book.isConnected){reset();return;}
   const p=duration?minmax(0,1,(now-t)/duration):1,blend=1-Math.pow(1-p,3);
   draw(q,from+(dest-from)*blend);
   if(p<1){anim=w.requestAnimationFrame(frame);return;}
   const nav=button(q.overlay,q.dir);
   if(shouldTurn&&nav&&!nav.disabled&&nav.isConnected&&!q.overlay.hidden){
    // Keep the turned silhouette until the verified spread replaces it.
    if(q.ptr!=null)try{if(q.book.hasPointerCapture(q.ptr))q.book.releasePointerCapture(q.ptr)}catch(_){}
    q.ptr=null;q.stage.dataset.awaitingSpread='1';commit++;
    q.finishTimer=w.setTimeout(()=>{if(drag===q)reset()},7800);
    nav.click();
   }else reset();
  }
  anim=w.requestAnimationFrame(frame);
 }
 function reduce(){return w.matchMedia('(prefers-reduced-motion: reduce)').matches}
 function bind(book){
  if(mounted===book)return;reset();mounted=book;
  book.addEventListener('pointerdown',e=>{
   const overlay=root();if(!overlay||overlay.hidden||drag||!e.isPrimary||e.button!==0)return;
   const st=w.__BASAIR_P412_SPREAD__?.status?.();if(st?.pending)return;
   const face=e.target.closest?.('.p412-leaf');if(!book.contains(face)||!face)return;
   const r=face.getBoundingClientRect(),side=face.dataset.side,dir=side==='left'?1:side==='right'?-1:0;
   if(!dir||!button(overlay,dir)||button(overlay,dir).disabled)return;
   const edge=Math.max(24,r.width*.35);
   if(dir===1?e.clientX>r.left+edge:e.clientX<r.right-edge)return;
   drag={overlay,book,face,dir,ptr:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastT:e.timeStamp,v:0,p:0};
  });
  book.addEventListener('pointermove',e=>{if(drag&&pick(drag,e)&&e.cancelable)e.preventDefault();},{passive:false});
  book.addEventListener('pointerup',e=>release(drag,e,false));
  book.addEventListener('pointercancel',e=>release(drag,e,true));
  book.addEventListener('lostpointercapture',e=>{if(e.target===book&&drag&&!drag.settling&&drag.ptr===e.pointerId)reset();});
  w.addEventListener('pointerup',e=>{if(drag&&!drag.stage&&drag.ptr===e.pointerId)reset();});
 }
 function watch(){
  const x=root(),book=x?.querySelector('.p412-spread');
  if(drag&&(drag.overlay.hidden||!drag.face.isConnected))reset();
  if(book)bind(book);
 }
 let observer=null;
 function observeSpread(){const x=root();if(!x||observer)return;observer=new MutationObserver(watch);observer.observe(x,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});watch();}
 d.addEventListener('basair:p412-spread-mounted',observeSpread);observeSpread();
 w.addEventListener('resize',()=>{if(drag)reset()},{passive:true});
 w.addEventListener('pagehide',reset);

 function automatic(book,upcoming){
  const overlay=root(),face=book?.querySelector(':scope>.p412-leaf[data-side="left"]');
  if(!overlay||overlay.hidden||!face||reduce()||drag)return Promise.resolve();
  return new Promise(resolve=>{
   const q=drag={overlay,book,face,dir:1,ptr:null,settling:true,resolve,upcoming};const start=performance.now();
   function tick(now){
    if(drag!==q)return;
    if(overlay.hidden||!face.isConnected){reset();return}
    const session=w.__BASAIR_P415_LANDSCAPE_FOLLOW__?.session?.();
    if(!session){reset();return}
    if(session.paused){q.pausedAt??=now;anim=w.requestAnimationFrame(tick);return}
    if(q.pausedAt!=null){q.pauseTotal=(q.pauseTotal||0)+(now-q.pausedAt);q.pausedAt=null}
    const x=minmax(0,1,(now-start-(q.pauseTotal||0))/360);if(!draw(q,1-(1-x)**2)){reset();return}
    if(x<1)anim=w.requestAnimationFrame(tick);else{autoTurns++;reset()}
   }
   anim=w.requestAnimationFrame(tick);
  });
 }
 w.__BASAIR_P414_CURL__=Object.freeze({automatic,status:()=>({active:!!drag?.stage,progress:drag?.p||0,direction:drag?.dir||0,commits:commit,autoTurns,realReveal:!!drag?.realReveal,realReverse:!!drag?.realReverse})});
 watch();
})(window,document);

