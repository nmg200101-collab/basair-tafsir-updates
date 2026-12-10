/* P315: reconnect the existing R51 printed-zoom controller to the native
 * viewport when the audio page advances but its painted raster does not.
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
  return s===C.state&&s.running&&s.mode==='audio'&&s.scaleMode==='zoom'&&s.surfaceKind==='raster-print-zoom'&&allowed();
 }
 function eligible(q){
  const s=C.state;
  return job===q&&scope(s)&&s.generation===q.gen&&s.page===q.page&&selected()===q.page&&edition()===q.edition&&R.scale()===q.scale&&!s.paused&&!s.userScrolling;
 }
 function recover(s){
  const pg=Number(s.page),painted=N();
  if(!painted||pg===painted||!Number.isInteger(pg)||pg<1||pg>604||selected()!==pg)return;
  if(job?.gen===s.generation&&job.page===pg&&job.edition===edition()&&job.scale===R.scale())return;
  const q=job={page:pg,gen:s.generation,edition:edition(),scale:R.scale()};
  metrics.requests++;metrics.page=pg;metrics.last='checking';
  setTimeout(async()=>{
   try{
    if(!eligible(q)){if(job===q)job=null;return;}
    if(N()===q.page){metrics.retained++;return;}
    const expected=w.__BASAIR_P230_RESOURCES__?.restartProof?.(q.page)?.sourceHash;
    if(!expected)return;
    let raw=await w.__BASAIR_P244_OFFLINE__?.readSaved?.(q.page);
    if(!(raw instanceof Blob)&&eligible(q)&&w.navigator.onLine&&typeof w.basairPack?.downloadPage==='function'){
     metrics.online++;const fetched=await w.basairPack.downloadPage(q.page);raw=fetched instanceof Blob?fetched:fetched?.blob;
    }
    if(!(raw instanceof Blob)||!eligible(q)){
     if(job===q&&s.paused)job=null;metrics.last='source-pending';return;
    }
    const digest=Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await raw.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
    if(digest!==expected){metrics.hashRejected++;metrics.last='source-mismatch';return;}
    if(!eligible(q)||N()===q.page){if(job===q&&s.paused)job=null;return;}
    const bypass=s.b330Bypass;
    try{
     // Equivalent to the working static-reader dispatch. Bypass only the
     // synchronous redirect which sends this page back to the running controller.
     s.b330Bypass=true;w.pageBusy=false;w.openPage(q.page);metrics.recovered++;metrics.last='native-open';
    }finally{s.b330Bypass=bypass;}
   }catch(_){metrics.failures++;metrics.last='native-open-failed';}
  },100);
 }
 R.maintain=function(page,progress,s){
  if(!scope(s)){if(job&&!C.state.running)job=null;return baseMaintain.apply(this,arguments);}
  const actual=N();
  if(actual&&actual!==Number(page)){if(!s.paused&&!s.userScrolling)recover(s);return true;}
  if(job?.page===Number(page)&&metrics.last==='native-open'&&art()?.complete){
   metrics.rendered++;metrics.last='ready';
  }
  return baseMaintain.apply(this,arguments);
 };
 R.follow=function(progress,s){
  const session=s||C.state;
  if(scope(session)&&N()!==session.page){metrics.guards++;return false;}
  return baseFollow.apply(this,arguments);
 };
 w.__BASAIR_P315_ZOOM__=Object.freeze({status:()=>({...metrics})});
})(window,document);
