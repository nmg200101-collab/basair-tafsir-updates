/* One HTML paint layer for New Original follow on WebView. Verified runtime
 * geometry only. No writes to audio, scrolling, preferences or package data. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P360_NEW_PRINT_SHADE__)return;
 const E=id=>d.getElementById(id),safe=(n,a,b)=>Number.isSafeInteger(+n)&&+n>=a&&+n<=b;
 const stat={painted:0,cleared:0};let owner=null,key='',timer=0,reason='idle',targetKey='';
 const css=d.createElement('style');css.textContent=`
 /* The native hit layer remains interactive and measurable while this
    controller is the only paint owner. Opacity never changes hit geometry. */
 #mushafReader#mushafReader:is([data-p362-print-shade],:has(>#p359StartFace)) .ayahHitLayer{opacity:0!important;transition:none!important}
 #mushafReader#mushafReader:is([data-p362-print-shade],:has(>#p359StartFace)) :is(.p316Shade,.p359Shade,.p258SteadyShade,.p346FirstCue,.bq916-reading-line,.bq942-guide){visibility:hidden!important;opacity:0!important}
 #mushafReader#mushafReader:is([data-p362-print-shade],:has(>#p359StartFace)) .ayahHit:is(.b441FollowHit,.bq972-shade-hold,.bq968-selected-ayah,.p257OutgoingShade){background:transparent!important;background-color:transparent!important;border-color:transparent!important;box-shadow:none!important;outline:none!important;text-shadow:none!important;transition:none!important}
  #mushafReader .p360AyahPaint{position:absolute!important;inset:0!important;display:block!important;z-index:44!important;overflow:hidden!important;pointer-events:none!important;border:0!important;margin:0!important;padding:0!important;opacity:1!important;visibility:visible!important;isolation:isolate}
 #mushafReader .p360AyahPaint>i{position:absolute!important;display:block!important;border-radius:5px!important;box-sizing:border-box!important;background-color:rgba(17,148,118,.32)!important;border:1px solid rgba(9,104,81,.58)!important;pointer-events:none!important;opacity:1!important;visibility:visible!important}
 body:is(.night,.dark) #mushafReader .p360AyahPaint>i{background-color:rgba(92,225,178,.38)!important;border-color:rgba(150,248,210,.7)!important}`;
 d.head.append(css);
 function clear(r){reason=r;targetKey='';key='';if(!owner)return;owner.card.removeAttribute('data-p360-ayah-owner');owner.layer.remove();owner=null;stat.cleared++}
 function visible(n){
  if(!n?.isConnected)return false;
  const st=w.getComputedStyle(n);
  return st.display!=='none'&&st.visibility==='visible'&&Number(st.opacity)>.5;
 }
 const isOff=b=>b.classList.contains('bq942-guide-off')||
  ['data-bq916-shade','data-bq945-shade'].some(k=>d.documentElement.getAttribute(k)==='off')||
  w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.()?.enabled===false;
 function rows(card,t,img){
  const h=img.getBoundingClientRect(),b=card.getBoundingClientRect();
  const ratioX=b.width/card.offsetWidth,ratioY=b.height/card.offsetHeight;
  const fw=card.clientWidth*ratioX,fh=card.clientHeight*ratioY;
  if(!(fw>40&&fh>40&&h.width>30&&h.height>30))return [];
  const left=b.left+card.clientLeft*ratioX,top=b.top+card.clientTop*ratioY;
  const boxes=[];
  for(const n of card.querySelectorAll('.p228ExactAyahHit[data-s="'+t.s+'"][data-selectayah="'+t.a+'"]')){
   const v=n.getBoundingClientRect(),l=Math.max(h.left,v.left),r=Math.min(h.right,v.right),y=Math.max(h.top,v.top),z=Math.min(h.bottom,v.bottom);
   if(r-l<1||z-y<1)continue;
   boxes.push([(l-left)/fw*100,(y-top)/fh*100,(r-l)/fw*100,(z-y)/fh*100].map(v=>Math.round(v*1000)/1000));
  }
  return boxes;
 }
 function readTarget(s,a,p,card){
  if(s.mode==='audio'){
   // When a real selected-ayah clip is committed, show that ayah while
   // the file is loading. Do not pick timing from the outgoing source.
   if(s.exactAyahAudio&&Number(s.exactAyahPage)===p&&
      safe(s.exactAyahSurah,1,114)&&safe(s.exactAyah,1,286))
    return {s:+s.exactAyahSurah,a:+s.exactAyah,page:p};
   if(!a||Number(s.audioPage)!==p||a.ended||a.seeking||a.readyState<2||!a.currentSrc||
      s.audioEnding||a.paused&&!s.paused)return null;
   const q=w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample({s,a,p})||w.__BASAIR_P259_CLOCK__?.target(s,a)||w.__BASAIR_P400_ALAFASY__?.target(s,a,p);
   if(q?.gap)return null;
   if(q&&(q.page==null||Number(q.page)===p))return q;
   // A viewport position or stale DOM mark is not audio timing.
   return null;
  }
  if(s.surfaceBusy)return null;
  const marks=new Map();
  for(const n of card?.querySelectorAll('.ayahHit.b441FollowHit[data-s][data-selectayah]')||[]){
   const su=+n.dataset.s,ay=+n.dataset.selectayah;
   if(safe(su,1,114)&&safe(ay,1,286))marks.set(su+':'+ay,{s:su,a:ay});
  }
  if(marks.size===1)return marks.values().next().value;
  // Native follow can paint on the outgoing node during a same-page redraw.
  // Resolve its current timed mark against exact hits on the replacement card.
  const m=/^(\d+):(\d+):(\d+)$/.exec(w.__BASAIR_R93_FOLLOW_HIGHLIGHT__?.status?.().key||'');
  if(m&&+m[1]===p&&safe(m[2],1,114)&&safe(m[3],1,286))return {s:+m[2],a:+m[3]};
  if(s.scaleMode==='zoom'){
   const q=w.__BASAIR_PRINT_ZOOM_FOLLOW_R51__?.candidate(s.progress,s);
   if(+q?.page===p&&safe(q.s,1,114)&&safe(q.a,1,286))return q;
  }
  return null;
 }
 function paint(card,p,t,boxes){
  const stamp=p+':'+t.s+':'+t.a, k=stamp+'@'+JSON.stringify(boxes);
  if(owner?.card===card&&owner.layer.isConnected&&k===key){reason='painted';return}
  if(owner?.card!==card||!owner?.layer.isConnected){
   clear('new-card');const layer=d.createElement('div');layer.setAttribute('aria-hidden','true');layer.className='p360AyahPaint';card.append(layer);owner={card,layer};
  }
  const frag=d.createDocumentFragment();for(const [left,top,width,height] of boxes){
   const i=d.createElement('i');Object.assign(i.style,{left:left+'%',top:top+'%',width:width+'%',height:height+'%'});frag.append(i);
  }
  owner.layer.replaceChildren(frag);owner.layer.dataset.ayah=stamp;card.setAttribute('data-p360-ayah-owner','');
  key=k;targetKey=stamp;stat.painted++;reason='painted';
 }
 function check(){
  const r=E('mushafReader'),b=d.body,s=w.__BASAIR_B345_SEQUENCE__?.state,p=+s?.page;
  const owns=r?.matches('.active[data-p228-skin][data-p233-edition]')&&s?.running&&b?.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)');
  r?.toggleAttribute('data-p362-print-shade',!!owns);
  if(!r?.matches('#mushafReader.active[data-p228-skin][data-p233-edition]')||!s?.running||!safe(p,1,604)||
     !b?.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)')||d.hidden||isOff(b))return clear('inactive');
  if(E('p359StartFace'))return clear('start-face');
  let card=null;
  if(s.scaleMode==='zoom')card=r.querySelector('#printEditionViewport[data-b313-active="1"] .localPageStage:has(>img[data-mushaf-page="'+p+'"])');
  else if(s.scaleMode==='normal')card=r.querySelector('#b345NormalStack .r33PrintShell[data-b345-ready="1"][data-print-edition="original"][data-r33-print-page="'+p+'"]');
  const arts=card?.querySelectorAll(':scope>.p228V4NativeSurface,:scope>.p234VerifiedPage[data-p234-page="'+p+'"]:not(.p234VerifiedTrim)');
  const img=[...(arts||[])].find(i=>i.complete&&i.naturalWidth>=100&&visible(i));
  if(!visible(card)||!visible(img)||!img.complete||img.naturalWidth<100)return clear('awaiting-art');
  const t=readTarget(s,E('tilawaAudio'),p,card);
  if(!t||!safe(t.s,1,114)||!safe(t.a,1,286))return clear('awaiting-ayah');
  const rects=rows(card,t,img);if(!rects.length)return clear('no-exact-geometry');
  paint(card,p,t,rects);
 }
 function once(){try{check()}catch(_){clear('failed-safe')}}
 function run(){once();timer=w.setTimeout(run,w.__BASAIR_B345_SEQUENCE__?.state?.running?85:450)}
 for(const e of ['playing','loadeddata','seeking','seeked','pause','ended','emptied'])d.addEventListener(e,x=>{if(x.target===E('tilawaAudio'))queueMicrotask(once)},true);
 d.addEventListener('visibilitychange',once);
 w.addEventListener('pagehide',()=>{w.clearTimeout(timer);E('mushafReader')?.removeAttribute('data-p362-print-shade');clear('idle')});
 w.addEventListener('pageshow',e=>{if(e.persisted){w.clearTimeout(timer);run()}});
 // This is the existing B345 face-readiness hook, not another audio
 // controller. The caller owns cancel, source identity, and playback.
 function waitForArt(page, valid){
  const r=E('mushafReader'),v=E('printEditionViewport');
  const owns=()=>r?.matches('.active[data-p228-skin][data-p233-edition]')&&
   d.body.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)')&&
   w.__BASAIR_B345_SEQUENCE__?.state?.scaleMode==='zoom';
  if(!owns()||!v||!safe(page,1,604)||typeof valid!=='function')return Promise.resolve(false);
  return new Promise(resolve=>{
   let done=false,raf=0,obs=null,tr=0;
   const finish=ok=>{if(done)return;done=true;obs?.disconnect();w.clearTimeout(tr);w.cancelAnimationFrame(raf);
    d.removeEventListener('visibilitychange',check);v.removeEventListener('load',request,true);resolve(ok)};
   function check(){
    if(!valid()||!owns()||d.hidden)return finish(false);
    const c=v.querySelector('.localPageStage:has(>img[data-mushaf-page="'+page+'"])');
    const im=c?.querySelector(':scope>.p228V4NativeSurface');
    if(visible(c)&&visible(im)&&im.complete&&im.naturalWidth>=100&&c.querySelector('.p228ExactAyahHit'))
     finish(true);
   }
   function request(){if(!raf&&!done)raf=w.requestAnimationFrame(()=>{raf=0;check()})}
   obs=new MutationObserver(request);obs.observe(v,{childList:true,subtree:true,attributes:true,attributeFilter:['src','data-b313-active','data-mushaf-page']});
   d.addEventListener('visibilitychange',check);v.addEventListener('load',request,true);
   tr=w.setTimeout(()=>finish(false),1600);
   check();
  });
 }
 w.__BASAIR_P360_NEW_PRINT_SHADE__=Object.freeze({waitForArt,target:readTarget,status:()=>({...stat,reason,ayah:targetKey})});
 run();
})(window,document);
