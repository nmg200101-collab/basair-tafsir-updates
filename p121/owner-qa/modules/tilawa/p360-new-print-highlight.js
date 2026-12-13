/* One HTML paint layer for New Original follow on WebView. Verified runtime
 * geometry only. No writes to audio, scrolling, preferences or package data. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P360_NEW_PRINT_SHADE__)return;
 const E=id=>d.getElementById(id),safe=(n,a,b)=>Number.isSafeInteger(+n)&&+n>=a&&+n<=b;
 const stat={painted:0,cleared:0};let owner=null,key='',timer=0,reason='idle',targetKey='';
 const css=d.createElement('style');css.textContent=`
 #mushafReader [data-p360-ayah-owner]>.p316Shade,
 #mushafReader [data-p360-ayah-owner]>.p359Shade,
 #mushafReader [data-p360-ayah-owner] .p258SteadyShade{display:none!important}
 #mushafReader [data-p360-ayah-owner] .ayahHit.b441FollowHit,
 #mushafReader [data-p360-ayah-owner] .ayahHit.bq972-shade-hold{background:transparent!important;box-shadow:none!important;outline:none!important}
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
 function readTarget(s,a,p,card,viewport){
  if(s.mode==='audio'){
   if(!a||Number(s.audioPage)!==p||a.ended)return null;
   if(s.exactAyahAudio&&Number(s.exactAyahPage)===p)return {s:s.exactAyahSurah,a:s.exactAyah};
   if(a.seeking||a.readyState<2||!a.currentSrc||a.paused&&!s.paused)return null;
   const q=w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample({s,a,p})||w.__BASAIR_P259_CLOCK__?.target(s,a);
   if(q?.gap)return null;
   if(q&&(q.page==null||Number(q.page)===p))return q;
   // Match the existing ayah guide only when a verified recording clock
   // is unavailable; never infer a word or an ayah from elapsed time here.
  }
  if(s.surfaceBusy)return null;
  // The legacy guide can be attached to the previous HTML hit style;
  // its identity is still useful, but the paint uses only reviewed exact hits.
  const selector=':is(.b441FollowHit,.bq972-shade-hold,.p258SteadyShade)[data-s][data-selectayah]';
  for(const n of card.querySelectorAll(selector)){
    const su=+n.dataset.s,ay=+n.dataset.selectayah;
    if(safe(su,1,114)&&safe(ay,1,286)&&card.querySelector('.p228ExactAyahHit[data-s="'+su+'"][data-selectayah="'+ay+'"]'))return {s:su,a:ay};
  }
  // On un-timed whole-page recordings the legacy guide may not exist
  // until the first scroll tick. Use a reading-position guide, not an
  // estimated match to the recording. At the page head use its exact first ayah.
  const focus=viewport?.getBoundingClientRect(),hits=[...card.querySelectorAll('.p228ExactAyahHit[data-s][data-selectayah][data-g]')];
  if(!focus||!hits.length||s.mode==='audio'&&(!a||a.paused||s.audioEnding))return null;
  const first=Number(w.BASAIR_PAGE_RANGES?.[p-1]?.[0]);
  let hit;
  if(Number(s.progress)<=.025&&Number.isInteger(first))hit=hits.find(n=>Number(n.dataset.g)===first);
  if(!hit){
   const anchor=focus.top+Math.min(120,focus.height*.21);
   const seen=hits.map(n=>({n,b:n.getBoundingClientRect()})).filter(o=>o.b.width>2&&o.b.height>2&&o.b.bottom>focus.top&&o.b.top<focus.bottom);
   seen.sort((a,b)=>Math.abs((a.b.top+a.b.bottom)/2-anchor)-Math.abs((b.b.top+b.b.bottom)/2-anchor));
   hit=seen[0]?.n;
  }
  return hit?{s:+hit.dataset.s,a:+hit.dataset.selectayah,kind:'viewport-guide'}:null;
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
  if(!r?.matches('#mushafReader.active[data-p228-skin][data-p233-edition]')||!s?.running||!safe(p,1,604)||
     !b?.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)')||d.hidden||isOff(b))return clear('inactive');
  if(E('p359StartFace'))return clear('start-face');
  let card=null;
  if(s.scaleMode==='zoom')card=r.querySelector('#printEditionViewport[data-b313-active="1"] .localPageStage:has(>img[data-mushaf-page="'+p+'"])');
  else if(s.scaleMode==='normal')card=r.querySelector('#b345NormalStack .r33PrintShell[data-b345-ready="1"][data-print-edition="original"][data-r33-print-page="'+p+'"]');
  const img=card?.querySelector(':scope>.p228V4NativeSurface');
  if(!visible(card)||!visible(img)||!img.complete||img.naturalWidth<100)return clear('awaiting-art');
  const t=readTarget(s,E('tilawaAudio'),p,card,s.scaleMode==='zoom'?E('printEditionViewport'):r);
  if(!t||!safe(t.s,1,114)||!safe(t.a,1,286))return clear('awaiting-ayah');
  const rects=rows(card,t,img);if(!rects.length)return clear('no-exact-geometry');
  paint(card,p,t,rects);
 }
 function once(){try{check()}catch(_){clear('failed-safe')}}
 function run(){once();timer=w.setTimeout(run,w.__BASAIR_B345_SEQUENCE__?.state?.running?85:450)}
 for(const e of ['playing','loadeddata','seeked','pause','ended','emptied'])d.addEventListener(e,x=>{if(x.target===E('tilawaAudio'))queueMicrotask(once)},true);
 d.addEventListener('visibilitychange',once);
 w.addEventListener('pagehide',()=>{w.clearTimeout(timer);clear('idle')});
 w.addEventListener('pageshow',e=>{if(e.persisted){w.clearTimeout(timer);run()}});
 w.__BASAIR_P360_NEW_PRINT_SHADE__=Object.freeze({status:()=>({...stat,reason,ayah:targetKey})});
 run();
})(window,document);
