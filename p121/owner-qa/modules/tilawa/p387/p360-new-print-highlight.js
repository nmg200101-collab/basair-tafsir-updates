/* One HTML paint layer for New Original follow on WebView. Verified runtime
 * geometry only. No writes to audio, scrolling, preferences or package data. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P360_NEW_PRINT_SHADE__)return;
 const E=id=>d.getElementById(id),safe=(n,a,b)=>Number.isSafeInteger(+n)&&+n>=a&&+n<=b;
 const stat={painted:0,cleared:0,verifiedPreview:0};let geometry=null;let owner=null,key='',timer=0,reason='idle',targetKey='';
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
 // The warm raster is already source-verified by the native local-edition
 // surface. Map the same certified word rows before interactive hits attach.
 // No default/old image, unchecked geometry or another page is eligible.
 function previewRows(card,img,p,t,committed){
  if(!img?.complete||img.naturalWidth<100||!visible(img))return [];
  const row=w.__BASAIR_P228_DELIVERY_BUNDLE__?.pages?.[p-1],f=row?.profile;
  const cat=w.__BASAIR_P228_SOURCE_WORD_CATALOG__?.pages?.[p-1];
  const proof=w.__BASAIR_P230_RESOURCES__?.restartProof?.(p);
  if(row?.page!==p||cat?.page!==p||!f||f.status!=='reviewed'||f.marginalMarksPreserved!==true||
     !/^[0-9a-f]{64}$/.test(row.sourceHash||'')||row.sourceHash!==proof?.sourceHash||
     row.sourceHash!==f.sourceSha256||img.naturalWidth!==f.width||img.naturalHeight!==f.height)return [];
  if(committed){
   const raw=card.querySelector(':scope>img[data-mushaf-page="'+p+'"]');
   const verified=w.__BASAIR_P228_V4_SURFACE__?.wordProjection?.(raw);
   if(verified?.page!==p||verified.sha!==row.sourceHash)return [];
  }else if(Number(img.dataset.p234Page)!==p)return [];
  if(geometry?.p!==p||geometry.cat!==cat||geometry.f!==f){
   const all=w.__BASAIR_P228_EXACT_AYAHS__?.prepare?.(cat,f,row.sourceHash);
   geometry={p,cat,f,all};
  }
  if(!geometry.all)return [];
  const css=w.getComputedStyle(img);
  if(!['contain','fill'].includes(css.objectFit)||!['50% 50%','center center'].includes(css.objectPosition))return [];
  const a=img.getBoundingClientRect(),b=card.getBoundingClientRect();
  const fw=card.clientWidth*(b.width/card.offsetWidth),fh=card.clientHeight*(b.height/card.offsetHeight);
  if(!(fw>40&&fh>40&&a.width>30&&a.height>30))return [];
  const fit=w.__BASAIR_P228_V4_SURFACE__?.fit?.(f.width,f.height,a.width,a.height,css.objectFit);
  if(!fit)return [];
  const left=a.left+fit.x-b.left-card.clientLeft*(b.width/card.offsetWidth);
  const top=a.top+fit.y-b.top-card.clientTop*(b.height/card.offsetHeight);
  const out=[];
  for(const q of geometry.all){
   if(q.s!==Number(t.s)||q.a!==Number(t.a))continue;
   const [x,y,l,h]=q.rect;
   if(![x,y,l,h].every(Number.isFinite)||x<0||y<0||l<=0||h<=0||x+l>1||y+h>1)return [];
   out.push([(left+x*fit.width)/fw*100,(top+y*fit.height)/fh*100,l*fit.width/fw*100,h*fit.height/fh*100].map(v=>Math.round(v*1000)/1000));
  }
  return out;
 }
 function readTarget(s,a,p,card){
  if(s.mode==='audio'){
   if(!a||Number(s.audioPage)!==p||a.ended||a.seeking||a.readyState<2||!a.currentSrc||a.currentSrc!==a.src||
      s.audioEnding||a.paused&&!s.paused)return null;
   const q=w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample({s,a,p})||w.__BASAIR_P259_CLOCK__?.target(s,a);
   if(q?.gap)return null;
   if(q&&(q.page==null||Number(q.page)===p))return q;
   if(s.exactAyahAudio&&Number(s.exactAyahPage)===p)return {s:s.exactAyahSurah,a:s.exactAyah};
   // A viewport position or stale DOM mark is not audio timing.
   return null;
  }
  if(s.surfaceBusy)return null;
  const marks=new Map();
  for(const n of card.querySelectorAll('.ayahHit.b441FollowHit[data-s][data-selectayah]')){
   const su=+n.dataset.s,ay=+n.dataset.selectayah;
   if(safe(su,1,114)&&safe(ay,1,286))marks.set(su+':'+ay,{s:su,a:ay});
  }
  return marks.size===1?marks.values().next().value:null;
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
  const img=card?.querySelector(':scope>.p228V4NativeSurface');
  const ready=visible(img)&&img.complete&&img.naturalWidth>=100;
  const warm=s.mode==='audio'&&s.scaleMode==='zoom'&&card?.querySelector(':scope>.p234VerifiedPage:not(.p234VerifiedTrim)');
  if(!visible(card)||!ready&&!warm)return clear('awaiting-art');
  const t=readTarget(s,E('tilawaAudio'),p,card);
  if(!t||!safe(t.s,1,114)||!safe(t.a,1,286))return clear('awaiting-ayah');
  let rects=ready?rows(card,t,img):[];
  if(!rects.length&&s.mode==='audio'&&s.scaleMode==='zoom'){
   rects=previewRows(card,ready?img:warm,p,t,ready);
   if(rects.length&&targetKey!==p+':'+t.s+':'+t.a)stat.verifiedPreview++;
  }
  if(!rects.length)return clear('no-exact-geometry');
  paint(card,p,t,rects);
 }
 function once(){try{check()}catch(_){clear('failed-safe')}}
 function run(){once();timer=w.setTimeout(run,w.__BASAIR_B345_SEQUENCE__?.state?.running?85:450)}
 // Warm-surface events only affect New Original in zoom. Keep the
 // legacy media hooks intact for all existing modes.
 function zoomPreviewActive(){
  const r=E('mushafReader'),st=w.__BASAIR_B345_SEQUENCE__?.state;
  return !!(st?.running&&st.mode==='audio'&&st.scaleMode==='zoom'&&r?.matches('.active[data-p228-skin][data-p233-edition]')&&
      d.body?.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)'));
 }
 const media=['playing','loadeddata','seeking','seeked','pause','ended','emptied'];
 for(const e of media)d.addEventListener(e,x=>{if(x.target===E('tilawaAudio'))queueMicrotask(once)},true);
 d.addEventListener('timeupdate',x=>{if(x.target===E('tilawaAudio')&&zoomPreviewActive())refresh()},true);
 const surfaceNodes='.p228V4NativeSurface,.p234VerifiedPage:not(.p234VerifiedTrim),.p228ExactAyahHit';
 let queued=false;
 function refresh(){
  if(queued||!zoomPreviewActive())return;
  queued=true;queueMicrotask(()=>{queued=false;once()});
 }
 function waitForArt(p,valid){
  if(!zoomPreviewActive()||isOff(d.body))return Promise.resolve();
  const deadline=performance.now()+2000;
  return new Promise(resolve=>{
   const step=()=>{
    if(!valid()||!zoomPreviewActive()||d.hidden||performance.now()>=deadline)return resolve();
    const box=E('mushafReader')?.querySelector('#printEditionViewport[data-b313-active="1"] .localPageStage:has(>img[data-mushaf-page="'+p+'"])');
    const live=box?.querySelector(':scope>.p228V4NativeSurface');
    const warm=box?.querySelector(':scope>.p234VerifiedPage:not(.p234VerifiedTrim)');
    if(visible(box)&&((visible(live)&&live.complete&&live.naturalWidth>=100)||
       (visible(warm)&&warm.complete&&warm.naturalWidth>=100&&Number(warm.dataset.p234Page)===p)))return resolve();
    w.setTimeout(step,25);
   };
   step();
  });
 }
 function watch(){
  const r=E('mushafReader');if(!r)return;
  const obs=new MutationObserver(records=>{
   if(zoomPreviewActive()&&records.some(m=>[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&(n.matches(surfaceNodes)||n.matches('.localPageStage,.r33PrintShell')&&n.querySelector(surfaceNodes)))))refresh();
  });
  obs.observe(r,{childList:true,subtree:true});
  r.addEventListener('load',e=>{if(e.target.matches?.(surfaceNodes))refresh()},true);
 }
 if(E('mushafReader'))watch();else d.addEventListener('DOMContentLoaded',watch,{once:true});
 d.addEventListener('visibilitychange',once);
 w.addEventListener('pagehide',()=>{w.clearTimeout(timer);E('mushafReader')?.removeAttribute('data-p362-print-shade');clear('idle')});
 w.addEventListener('pageshow',e=>{if(e.persisted){w.clearTimeout(timer);run()}});
 w.__BASAIR_P360_NEW_PRINT_SHADE__=Object.freeze({waitForArt,audioFrame:()=>{if(zoomPreviewActive())once()},status:()=>({...stat,reason,ayah:targetKey})});
 run();
})(window,document);
