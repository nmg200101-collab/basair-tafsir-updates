/* BASAIR P369 — prevent the generic digital frame from showing on printed
 * follow cards, and retain the last verified art until the next art paints. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P369_PRINT_FACE__)return;
 const style=d.createElement('style');
 style.id='p369PrintFrameIsolation';
 style.textContent=`
  #mushafReader #b345NormalStack > .r33PrintShell[data-print-edition="original"] > .stableFrame {
   display:none!important;visibility:hidden!important;opacity:0!important
  }
  #mushafReader:has(>.p369PrintFaceHold) #b345NormalStack>.r33PrintShell[data-print-edition="original"]>.r33PrintImage {
   opacity:0!important
  }
 `;
 (d.head||d.documentElement).append(style);
 const E=id=>d.getElementById(id),stat={captured:0,covered:0,released:0,timeout:0};
 let version=null,old=null,cover=null,raf=0,watched=null,observer=null,until=0;
 const stack=()=>E('b345NormalStack');
 const active=(r,s)=>r?.matches('.active[data-p228-skin][data-p233-edition]')&&
   s?.running&&s.scaleMode==='normal'&&s.printEditionAtStart==='original'&&d.body.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)')&&!d.hidden;
 const usable=n=>n?.isConnected&&n.getBoundingClientRect().width>0&&
  w.getComputedStyle(n).visibility==='visible'&&+w.getComputedStyle(n).opacity>.9;
 const png=n=>usable(n)&&n.complete&&n.naturalWidth>0;
 const card=(p)=>stack()?.querySelector(':scope>.r33PrintShell[data-print-edition="original"][data-r33-print-page="'+p+'"]');
 function view(r){
  const x=r.getBoundingClientRect(),dock=E('mushafDock')?.getBoundingClientRect();
  const top=Math.max(0,x.top),left=Math.max(0,x.left),bottom=Math.min(w.innerHeight,x.bottom,dock?.top>top+140?dock.top:Infinity),right=Math.min(w.innerWidth,x.right);
  return {top,left,bottom,right,width:right-left,height:bottom-top};
 }
 const scope=()=>[w.localStorage.getItem('basair.p228.skin'),w.localStorage.getItem('basair.p228.palette'),w.localStorage.getItem('basair:p243:frame-color:v1')].join(':');
 function snapshot(page,base,trim,held,v){
  const layers=base?[base,trim].filter(png):[...held.querySelectorAll(':scope>canvas')].filter(n=>n.width>0&&n.height>0&&usable(n));
  if(!layers.length)return null;
  const root=d.createElement('div');root.className='p369PrintFaceHold';root.dataset.fromPage=String(page);root.setAttribute('aria-hidden','true');
  root.style.cssText='position:fixed!important;overflow:hidden!important;pointer-events:none!important;z-index:1500!important;contain:paint!important;margin:0!important;padding:0!important;border:0!important;background:#f8f5ec';
  Object.assign(root.style,{top:v.top+'px',left:v.left+'px',width:v.width+'px',height:v.height+'px'});
  for(const n of layers){
   const b=n.getBoundingClientRect(),c=w.getComputedStyle(n),out=d.createElement('canvas');
   if(b.width<1||b.height<1)continue;
   const z=Math.min(1.5,w.devicePixelRatio||1,Math.sqrt(760000/(b.width*b.height)));
   out.width=Math.max(1,Math.round(b.width*z));out.height=Math.max(1,Math.round(b.height*z));
   const ctx=out.getContext('2d');if(!ctx)continue;
   const nw=n.naturalWidth||n.width,nh=n.naturalHeight||n.height;
   const k=c.objectFit==='contain'?Math.min(out.width/nw,out.height/nh):null,x=k?nw*k:out.width,y=k?nh*k:out.height;
   try{ctx.drawImage(n,(out.width-x)/2,(out.height-y)/2,x,y)}catch(_){continue}
   out.style.cssText='position:absolute!important;display:block!important;pointer-events:none!important;max-width:none!important;max-height:none!important;';
   Object.assign(out.style,{left:b.left-v.left+'px',top:((base? v.top:b.top)-v.top)+'px',width:b.width+'px',height:b.height+'px',filter:c.filter,clipPath:c.clipPath,maskImage:c.maskImage,maskSize:c.maskSize,maskPosition:c.maskPosition,maskRepeat:c.maskRepeat});
   root.append(out);
  }
  if(!root.firstChild)return null;
  stat.captured++;return {page,root,width:v.width,height:v.height,scope:scope()};
 }
 function clear(timed=false){
  if(cover){cover.remove();cover=null;stat[timed?'timeout':'released']++}
  old=null;until=0;
 }
 function measure(){
  const r=E('mushafReader'),s=w.__BASAIR_B345_SEQUENCE__?.state;
  if(!active(r,s)||s.userScrolling||s.paused){version=null;clear();return}
  if(s.generation!==version){clear();version=s.generation}
  const p=Number(s.page),v=view(r),face=card(p)?.querySelector(':scope>.p228V4NativeSurface');
  if(v.height<140||v.width<140){clear();return}
  if(old&&(old.scope!==scope()||Math.abs(v.width-old.width)>2||Math.abs(v.height-old.height)>2)){clear()}
  const b=png(face)&&face.getBoundingClientRect();
  const present=b&&Math.min(v.bottom,b.bottom)-Math.max(v.top,b.top)>=Math.min(140,v.height*.35);
  if(present){
   if(cover)clear();
   if(!old||old.page!==p)old=snapshot(p,face,face.parentElement.querySelector(':scope>.p233EditionTrim'),null,v);
   return;
  }
  const held=r.querySelector('#p359StartFace[data-page="'+p+'"],.p257StartCover[data-page="'+p+'"]');
  if(held&&(!old||old.page!==p))old=snapshot(p,null,null,held,v);
  if(!old||old.page+1!==p){if(cover)clear();return}
  if(!until)until=performance.now()+2200;
  if(performance.now()>until){clear(true);return}
  if(!cover&&!r.querySelector('#p359StartFace,.p257StartCover')){cover=old.root;r.append(cover);stat.covered++}
 }
 function pulse(){
  raf=0;measure();
  if(w.__BASAIR_B345_SEQUENCE__?.state?.running&&!d.hidden)raf=w.requestAnimationFrame(pulse);
 }
 function queue(){if(!raf&&w.__BASAIR_B345_SEQUENCE__?.state?.running)raf=w.requestAnimationFrame(pulse)}
 function bind(){
  const r=E('mushafReader');if(!r||watched===r)return;
  watched=r;observer=new MutationObserver(()=>{measure();queue()});
  observer.observe(r,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-b345-ready','data-p228-skin','data-p233-edition']});
  r.addEventListener('load',queue,true);
 }
 bind();
 d.addEventListener('DOMContentLoaded',bind,{once:true});
 for(const e of ['pagehide','resize'])w.addEventListener(e,()=>clear());
 d.addEventListener('visibilitychange',()=>{if(d.hidden)clear()});
 w.addEventListener('pointerdown',()=>clear(),{capture:true,passive:true});
 w.__BASAIR_P369_PRINT_FACE__=Object.freeze({status:()=>({installed:style.isConnected,...stat,active:!!cover})});
})(window,document);
