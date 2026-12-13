/* Keep the already verified New Original face visible for the initial WebView handoff.
 * No audio, time, verse state, download, or renderer replacement. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P359_START_FACE__)return;
const E=id=>d.getElementById(id), ctl=()=>w.__BASAIR_B345_SEQUENCE__;
const stats={captures:0,shown:0,committed:0,cancelled:0,timeout:0,shaded:0};
const match='#sequenceAudioV10,#sequenceAudioV178,#sequenceSilentV10,#sequenceSilentV178';
let ticket=null,cover=null,frame=0,sheetTimer=0;
const v=n=>n?.getBoundingClientRect();
function active(r){
 return r?.matches('#mushafReader.active[data-p228-skin]')&&d.body.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)')&&!d.hidden;
}
function visible(n){
 if(!n?.isConnected||!n.complete||n.naturalWidth<100)return false;
 const b=v(n),s=w.getComputedStyle(n);return b.width>40&&b.height>40&&s.display!=='none'&&s.visibility==='visible'&&+s.opacity>=.95;
}
function printStage(r,p){
 const prior=r.querySelector('#pageReading .localPageStage>img[data-mushaf-page="'+p+'"]');
 if(prior)return prior.parentElement;
 return r.querySelector('#b345NormalStack[data-r39-static-print] .r33PrintShell[data-r33-print-page="'+p+'"]');
}
function face(stage){
 const n=stage?.querySelector(':scope>.p228V4NativeSurface,:scope>.p234VerifiedPage:not(.p234VerifiedTrim)');
 return visible(n)?n:null;
}
function capture(){
 const r=E('mushafReader'),s=ctl()?.state,p=+E('readerPageInput')?.value;
 if(!active(r)||!s||s.running||!Number.isInteger(p)||p<1||p>604)return;
 const stage=printStage(r,p),im=face(stage),rr=v(r),dr=v(E('mushafDock'));
 if(!im||rr.width<140||rr.height<140)return;
 const screen={left:Math.max(0,rr.left),top:Math.max(0,rr.top),right:Math.min(w.innerWidth,rr.right),
  bottom:Math.min(w.innerHeight,rr.bottom,dr?.top>rr.top+110?dr.top:Infinity)};
 if(screen.bottom-screen.top<120)return;
 const el=d.createElement('div');
 el.id='p359StartFace';el.dataset.page=String(p);el.setAttribute('aria-hidden','true');
 el.style.cssText='position:fixed!important;z-index:48!important;overflow:hidden!important;pointer-events:none!important;contain:paint!important;box-sizing:border-box!important;border:0!important;margin:0!important;padding:0!important;';
 Object.assign(el.style,{left:screen.left+'px',top:screen.top+'px',width:screen.right-screen.left+'px',height:screen.bottom-screen.top+'px',background:w.getComputedStyle(r).backgroundColor});
 const layers=[im,stage.querySelector(':scope>.p233EditionTrim,:scope>.p234VerifiedTrim')].filter(visible);
 for(const l of layers){
  const b=v(l), sty=w.getComputedStyle(l),c=d.createElement('canvas');
  const scale=Math.min(1.5,w.devicePixelRatio||1,Math.sqrt(720000/(b.width*b.height)));
  c.width=Math.max(1,Math.round(b.width*scale));c.height=Math.max(1,Math.round(b.height*scale));
  const ctx=c.getContext('2d');if(!ctx)continue;
  try{
   const ratio=sty.objectFit==='fill'?0:Math.min(c.width/l.naturalWidth,c.height/l.naturalHeight);
   const cw=ratio?l.naturalWidth*ratio:c.width,ch=ratio?l.naturalHeight*ratio:c.height;
   ctx.drawImage(l,(c.width-cw)/2,(c.height-ch)/2,cw,ch);
  }catch(_){continue}
  c.style.cssText='position:absolute!important;display:block!important;max-width:none!important;max-height:none!important;pointer-events:none!important;border:0!important;margin:0!important;';
  Object.assign(c.style,{left:b.left-screen.left+'px',top:b.top-screen.top+'px',width:b.width+'px',height:b.height+'px',filter:sty.filter,clipPath:sty.clipPath,maskImage:sty.maskImage,maskRepeat:sty.maskRepeat,maskSize:sty.maskSize,maskPosition:sty.maskPosition});
  el.append(c);
 }
 if(!el.firstChild)return;
 const hitBoxes=new Map();
 for(const n of stage.querySelectorAll('.p228ExactAyahHit[data-s][data-selectayah]')){
  const b=v(n),st=w.getComputedStyle(n),su=+n.dataset.s,ay=+n.dataset.selectayah;
  if(st.visibility!=='visible'||b.width<2||b.height<2||!Number.isInteger(su)||!Number.isInteger(ay)||su<1||su>114||ay<1||ay>286)continue;
  const key=su+':'+ay,parts=hitBoxes.get(key)||[];
  parts.push([b.left-screen.left,b.top-screen.top,b.width,b.height]);hitBoxes.set(key,parts);
 }
 const ink=d.createElement('div');ink.style.cssText='position:absolute!important;inset:0!important;pointer-events:none!important;display:block!important';
 el.append(ink);
 stats.captures++;ticket={r,s,p,el,ink,hitBoxes,mark:'',starts:s.starts,until:performance.now()+45000,ready:0,stopAt:0};
}
function clear(reason){
 if(cover){
  cover.el.remove();
  if(reason==='ready')stats.committed++;else if(reason!=='timeout')stats.cancelled++;
  cover=null;
 }
 ticket=null;if(frame){w.cancelAnimationFrame(frame);frame=0}
}
function target(t){
 if(t.s.scaleMode==='zoom'){
  const ob=t.r.querySelector('#printEditionViewport[data-b313-active="1"] .localPageStage>img[data-mushaf-page="'+t.p+'"]');return ob?.parentElement;
 }
 return t.r.querySelector('#b345NormalStack .r33PrintShell[data-r33-print-page="'+t.p+'"][data-b345-ready="1"]');
}
function real(t){
 const c=target(t),im=face(c);if(!im||!im.classList.contains('p228V4NativeSurface'))return false;
 const b=v(im),r=v(t.r),dck=v(E('mushafDock'));
 const top=Math.max(0,r.top),bottom=Math.min(w.innerHeight,r.bottom,dck?.top>top+90?dck.top:Infinity);
 const overlap=Math.min(bottom,b.bottom)-Math.max(top,b.top);
 return overlap>=Math.min((bottom-top)*.65,b.height*.70,230);
}
function shadeCover(t){
 const a=E('tilawaAudio'),s=t.s,html=d.documentElement;
 let verse=null;
 if(s.mode==='audio'&&!d.body.classList.contains('bq942-guide-off')&&
    html.getAttribute('data-bq916-shade')!=='off'&&html.getAttribute('data-bq945-shade')!=='off'&&
    w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.().enabled!==false){
  if(s.exactAyahAudio&&Number(s.exactAyahPage)===t.p)verse={s:s.exactAyahSurah,a:s.exactAyah};
  else if(a&&s.audioPage===t.p&&!a.seeking&&!a.ended&&a.readyState>=2){
   const q=w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample({s,a,p:t.p})||w.__BASAIR_P259_CLOCK__?.target(s,a);
   if(q&&!q.gap&&(q.page==null||+q.page===t.p))verse=q;
   else if(!q&&!a.paused&&!s.surfaceBusy){
    // Readers without a verified verse clock already use the native page guide.
    // Mirror that guide only, on the same verified static verse coordinates.
    const n=target(t)?.querySelector('.b441FollowHit[data-s][data-selectayah]');
    if(n)verse={s:+n.dataset.s,a:+n.dataset.selectayah};
   }
  }
 }
 const key=verse?verse.s+':'+verse.a:'';
 if(key===t.mark)return;t.mark=key;t.ink.replaceChildren();
 for(const [x,y,w0,h] of t.hitBoxes.get(key)||[]){
  const r=d.createElement('span');r.style.cssText='position:absolute!important;display:block!important;pointer-events:none!important;background:rgba(38,164,134,.30)!important;border-radius:5px;border:1px solid rgba(18,108,89,.43);box-sizing:border-box';
  Object.assign(r.style,{left:x+'px',top:y+'px',width:w0+'px',height:h+'px'});t.ink.append(r);stats.shaded++;
 }
}
function tick(now){
 frame=0;
 const t=cover||ticket;if(!t)return;
 if(!active(t.r)||ctl()?.state!==t.s){clear('inactive');return}
 if(!cover){
  if(t.s.running&&t.s.starts!==t.starts&&+t.s.page===t.p){
   t.gen=t.s.generation;t.since=now;t.r.append(t.el);stats.shown++;cover=t;
  }else if(now>t.until||t.s.running){clear('stale');return}
 } else {
  if(t.s.generation!==t.gen||+t.s.page!==t.p){clear('changed');return}
  if(!t.s.running&&!t.stopAt){clear('stopped');return}
  if(t.stopAt){
   if(face(printStage(t.r,t.p))||now>t.stopAt+2200){clear('timeout');return}
  }else{
   shadeCover(t);t.ready=real(t)?t.ready+1:0;
   if(t.ready>=3){clear('ready');return}
   if(now-t.since>8500){
    stats.timeout++;t.stopAt=now;
    if(typeof ctl()?.stop==='function')ctl().stop('p359-start-no-verified-face');
    if(typeof w.toast==='function')w.toast('تعذّر تجهيز عرض الطبعة الجديدة. جرّب المتابعة بعد ظهور الصفحة.');
    // Stop may bump generation; we no longer own the transition after it returns.
    t.gen=t.s.generation;
   }
  }
 }
 frame=w.requestAnimationFrame(tick);
}
function queue(){if(ticket&&!frame)frame=w.requestAnimationFrame(tick)}
function observeSheet(){
 const sheet=E('sequenceSheetV10');
 const shown=sheet&&(sheet.classList.contains('open')||sheet.getAttribute('aria-hidden')==='false');
 if(shown){
  if(!ticket)capture();
  if(!sheetTimer)sheetTimer=w.setInterval(()=>{
   if(!ticket&&!ctl()?.state?.running)capture();
   if(ctl()?.state?.running)queue();
  },130);
 }else{
  if(sheetTimer){w.clearInterval(sheetTimer);sheetTimer=0}
  if(ticket&&ctl()?.state?.running)queue();
  else if(ticket)ticket.until=performance.now()+450;
 }
}
const sheetObserver=new MutationObserver(observeSheet);
function installObserver(){
 const n=E('sequenceSheetV10');if(!n)return false;
 sheetObserver.observe(n,{attributes:true,attributeFilter:['aria-hidden','class']});
 observeSheet();return true;
}
if(!installObserver()){
 const wait=new MutationObserver(()=>{if(installObserver())wait.disconnect()});
 wait.observe(d.body,{childList:true,subtree:true});
}
w.addEventListener('pointerdown',e=>{if(e.target?.closest?.(match))capture()},{capture:true,passive:true});
w.addEventListener('touchstart',e=>{if(!ticket&&e.target?.closest?.(match))capture()},{capture:true,passive:true});
w.addEventListener('click',e=>{
 if(!e.target?.closest?.(match))return;
 if(!ticket||performance.now()>ticket.until)capture();
 queue();
},{capture:true,passive:true});
for(const k of ['resize','pagehide'])w.addEventListener(k,()=>clear(k),{passive:true});
d.addEventListener('visibilitychange',()=>{if(d.hidden)clear('hidden')});
w.__BASAIR_P359_START_FACE__=Object.freeze({status:()=>({...stats,active:!!cover,page:cover?.p??null})});
})(window,document);
