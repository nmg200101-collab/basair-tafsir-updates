/* P315: reconnect the existing R51 printed-zoom controller to the native
 * viewport when an audio or silent page advances but its painted raster does not.
 * Keep the existing audio/timing, R51 viewport follow, page assets and controls. */
(function(w,d){
 'use strict';
 if(d.currentScript?.dataset.basairP121!=='tilawa'||w.__BASAIR_P315_ZOOM__)return;
 const R=w.__BASAIR_PRINT_ZOOM_FOLLOW_R51__,C=w.__BASAIR_B345_SEQUENCE__;
 if(!R||!C?.state||typeof R.maintain!=='function'||typeof R.follow!=='function')return;
 const baseMaintain=R.maintain,baseFollow=R.follow;
 const E=(name)=>d.getElementById(name);
 const vpn=()=>E('printEditionViewport');
 const art=()=>vpn()?.querySelector('.localPageStage>img[data-mushaf-page]');
 const N=()=>Number(art()?.dataset.mushafPage)||0;
 const selected=()=>Number(E('readerPageInput')?.value)||0;
 const edition=()=>E('mushafReader')?.hasAttribute('data-p228-skin')?'new':R.edition();
 const metrics={requests:0,recovered:0,retained:0,hashRejected:0,rendered:0,online:0,guards:0,failures:0,page:0,last:''};
 let job=null;
 const allowed=()=>d.body?.classList.contains('v132TilawaSession')&&!d.body.matches('.stableDigital,.h25-hifz,.h90-review,.h100-teacher')&&E('mushafReader')?.classList.contains('active')&&!d.hidden&&R.active();
 function scope(s){
  return s===C.state&&s.running&&(s.mode==='audio'||s.mode==='silent')&&s.scaleMode==='zoom'&&s.surfaceKind==='raster-print-zoom'&&allowed();
 }
 const ready=p=>{const im=art();return N()===Number(p)&&!!im?.complete&&im.naturalWidth>0};
 function same(q,s){return q?.gen===s.generation&&q.page===Number(s.page)&&q.mode===s.mode&&q.edition===edition()&&q.scale===R.scale()}
 function eligible(q){
  const s=C.state;
  return job===q&&scope(s)&&same(q,s)&&selected()===q.page&&!s.paused&&!s.userScrolling;
 }
 // R99: the existing R51 native-raster repair is shared by audio/silent.
 // One in-flight repair per page/edition/scale; retries are driven ONLY by
 // B345's existing maintain call. No new follow clock, interval or overlay.
 function recover(s){
  const pg=Number(s.page);
  if(!Number.isInteger(pg)||pg<1||pg>604||selected()!==pg)return;
  if(!same(job,s))job={page:pg,gen:s.generation,mode:s.mode,edition:edition(),scale:R.scale(),tries:0,busy:false,nextAt:0,firstAt:Date.now(),blocked:false,opened:false};
  const q=job,now=Date.now();
  // Same-page marker may still be decoding. Let the real owner finish first.
  if(ready(pg)||!eligible(q)||q.blocked||q.busy||q.tries>=4||now<q.nextAt||(N()===pg&&now-q.firstAt<650))return;
  q.busy=true;q.tries++;metrics.requests++;metrics.page=pg;metrics.last='checking';
  setTimeout(async()=>{
   try{
    if(!eligible(q)){if(job===q)job=null;return;}
    if(ready(q.page)){metrics.retained++;return;}
    const expected=w.__BASAIR_P230_RESOURCES__?.restartProof?.(q.page)?.sourceHash;
    if(!expected){metrics.last='proof-pending';return}
    let raw=await w.__BASAIR_P244_OFFLINE__?.readSaved?.(q.page);
    if(!(raw instanceof Blob)&&eligible(q)&&w.navigator.onLine&&typeof w.basairPack?.downloadPage==='function'){
     metrics.online++;const fetched=await w.basairPack.downloadPage(q.page);raw=fetched instanceof Blob?fetched:fetched?.blob;
    }
    if(!(raw instanceof Blob)||!eligible(q)){metrics.last='source-pending';return;}
    const digest=Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await raw.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
    if(digest!==expected){metrics.hashRejected++;metrics.last='source-mismatch';q.blocked=true;return;}
    if(!eligible(q)||ready(q.page))return;
    const state=C.state,bypass=state.b330Bypass;
    try{
     // Same verified native owner as standard static reader; no audio call.
     state.b330Bypass=true;w.pageBusy=false;w.openPage(q.page);metrics.recovered++;q.opened=true;metrics.last='native-open';
    }finally{state.b330Bypass=bypass;}
   }catch(_){metrics.failures++;metrics.last='native-open-failed';}
   finally{
    q.busy=false;
    q.nextAt=Date.now()+(q.opened?900:[180,400,850,1200][Math.min(q.tries-1,3)]);
   }
  },100);
 }
 R.maintain=function(page,progress,s){
  if(!scope(s)){job=null;return baseMaintain.apply(this,arguments);}
  if(!same(job,s))job=null;
  if(s.paused||s.userScrolling){
   // Pending promises re-check job identity; no asynchronous jump while user
   // is paused/dragging. A later maintain can resume a bounded retry.
   job=null;return ready(page)?baseMaintain.apply(this,arguments):true;
  }
  if(!ready(page)){recover(s);return true;}
  if(job?.page===Number(page)&&job.opened){metrics.rendered++;metrics.last='ready';}
  job=null;
  return baseMaintain.apply(this,arguments);
 };
 R.follow=function(progress,s){
  const session=s||C.state;
  if(scope(session)&&!ready(session.page)){metrics.guards++;return false;}
  return baseFollow.apply(this,arguments);
 };
 w.__BASAIR_P315_ZOOM__=Object.freeze({ownsSilentZoom:true,status:()=>({...metrics,mode:job?.mode||null,attempts:job?.tries||0,pending:!!job?.busy})});
})(window,document);
