/* P228 V4 native lifecycle — verified page assets only. No automatic start
 * until the caller provides its approved source/asset catalog and provider.
 * The existing native renderer retains all page, scroll and playback ownership. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P228_V4_LIFECYCLE__)return;
 const sel='img[data-mushaf-page],.r33PrintShell[data-print-edition="original"]>img.r33PrintImage';
 const paletteNames=['green','blue','brown'];
 const positive=n=>Number.isInteger(n)&&n>=1&&n<=604;
 const hashOK=h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h);
 let catalog=new Map(),provider=null,observer=null,queued=false,running=false,serial=0,continuityStyle=null;
 const live=new Map(),pending=new Map(),failed=new WeakMap(),retries=new WeakMap(),retryTimers=new Set(),networkFailed=new Map();
 const retryLimit=5,composed=new Map();
 const stats={mounted:0,restored:0,failures:0,skipped:0,layoutRetries:0,renderCacheHits:0,scans:0,mutationBatches:0,relevantBatches:0,skippedBatches:0};
 const recentFailures=[],readingDisk=new Map(),previewChecked=new WeakMap();
 function cacheKey(e,composer=w.__BASAIR_P228_V4_COMPOSER__){
  const recipe=typeof composer?.REVISION==='string'?composer.REVISION:(composer?.revision||'p243-generic-green');
  return recipe+'|'+key(e.page,e.palette)+'|'+e.sourceHash+'|'+e.asset.sha256;
 }
 function getComposed(k){
  if(composed.has(k))return Promise.resolve(composed.get(k));
  const store=w.__BASAIR_P244_OFFLINE__;
  if(!store)return Promise.resolve(null);
  if(!readingDisk.has(k)){
   const job=store.get(k).then(row=>{
    if(row){composed.set(k,row);if(composed.size>12)composed.delete(composed.keys().next().value)}
    return row
   }).finally(()=>readingDisk.delete(k));
   readingDisk.set(k,job)
  }
  return readingDisk.get(k)
 }
 function pageOf(img){return Number(img.getAttribute('data-mushaf-page')||img.parentElement?.getAttribute('data-r33-print-page'))}
 function context(){
  const r=d.getElementById('mushafReader'),b=d.body,color=r?.getAttribute('data-p228-skin');
  if(!running||!r||!b?.classList.contains('reader-active')||b.classList.contains('stableDigital')||!paletteNames.includes(color)||['h25-hifz','h90-review','h100-teacher'].some(c=>b.classList.contains(c)))return null;
  try{if(w.localStorage.getItem('stableFont')!=='original'||!['original','muallam'].includes(w.localStorage.getItem('v129PrintMode')))return null}catch(_){return null}
  return {r,color:'green'};
 }
 // Actual hafs-wasat raster ranges differ from V695 native hit identities on
 // 36 pages identified by the source companion CSV. See p228-source-page-boundaries-580-604.json.
 // No bypass or synthetic review flag: these need real source-specific maps.
 const incompatiblePages=new Set([120,121,122,123,144,145,531,532,533,534,564,565,567,568,569,570,575,576,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600]);
 function nativePageIdentityCompatible(page){return positive(page)&&!incompatiblePages.has(page)}
 function validEntry(e){
  const p=e?.profile,a=e?.asset;
  return !!(positive(e?.page)&&(nativePageIdentityCompatible(e.page)||w.__BASAIR_P228_SOURCE_ROUTE__?.status().installed===true)&&paletteNames.includes(e.palette)&&p?.status==='reviewed'&&p.marginalMarksPreserved===true&&hashOK(e.sourceHash)&&a?.status==='reviewed'&&hashOK(a.sha256)&&typeof e.path==='string'&&e.path.length>0&&(!e.compose||(p.sourceSha256===e.sourceHash&&a.palette===e.palette&&a.width===725&&a.height===1234&&e.meta?.page===e.page)));
 }
 function key(page,color){return page+':'+color}
 function source(img){return img.currentSrc||img.src}
 function eligible(img,c){
  return !!(c&&img.isConnected&&c.r.contains(img)&&img.matches(sel)&&img.complete&&img.naturalWidth>0&&img.offsetWidth>0&&img.offsetHeight>0&&positive(pageOf(img)));
 }
 function signature(img,c){return key(pageOf(img),c.color)+'|'+source(img)}
 function restore(img){
  if(!live.has(img))return;
  live.delete(img);w.__BASAIR_P228_V4_SURFACE__?.restore(img);stats.restored++;
 }
 async function attach(img,c,e,sig){
  const generation=serial;pending.set(img,sig);
  try{
   if(!nativePageIdentityCompatible(e.page)&&!w.__BASAIR_P228_SOURCE_ROUTE__?.active())throw Error('source-specific route not active');
   let blob,asset=e.asset,render=null;
   const opened=img.parentElement?.matches('.localPageStage');
   let original=null;
   if(e.compose){
    const composer=w.__BASAIR_P228_V4_COMPOSER__;
    if(!composer)throw Error('composer missing');
    // The approved source hash identifies the exact page even when native navigation renews its blob URL.
    // The surface adapter still checks the current raster and the derived image before every attach.
    const k=cacheKey(e,composer);
    const cached=await getComposed(k);
    if(cached){
     blob=cached.blob;asset=cached.asset;stats.renderCacheHits++;
     render={key:k,blob,sha256:asset.sha256,cached:cached.committed!==false};
    }else{
     const inputs=await Promise.all([w.fetch(source(img)).then(r=>r.blob()),provider(e)]);
     original=inputs[0];
     blob=await composer.compose({original,template:inputs[1],profile:e.profile,meta:e.meta,asset:e.asset,palette:e.palette});
     if(!blob)throw Error('composition rejected');
     const sha256=Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
     asset={status:'reviewed',sha256};
     render={key:k,blob,sha256};
     composed.set(k,{blob,asset,committed:false});if(composed.size>12)composed.delete(composed.keys().next().value);
    }
   }else blob=await provider(e);
   const now=context();
   if(generation!==serial||!eligible(img,now)||signature(img,now)!==sig)return;
   if(!blob)throw Error('missing approved asset');
   const wordCatalog=w.__BASAIR_P228_SOURCE_WORD_CATALOG__;
   // Production candidate requires source geometry when the catalog is present.
   // Old QA callers with no catalog keep the previous explicitly tested route.
   const wordGeometry=wordCatalog?.pages?.[e.page-1];
   if(wordCatalog&&(wordCatalog.schema!=='p228-source-word-catalog-v1'||wordGeometry?.page!==e.page||wordGeometry.sourceSha256!==e.sourceHash))throw Error('source word catalog identity mismatch');
   const ok=await w.__BASAIR_P228_V4_SURFACE__.mount(img,{profile:e.profile,asset,sourceHash:e.sourceHash,blob,wordGeometry,trimDecoration:true,ordinary:e.compose,sourceRouteRequired:!nativePageIdentityCompatible(e.page),page:e.page,stillCurrent:()=>{const c=context();return generation===serial&&eligible(img,c)&&signature(img,c)===sig}});
   if(!ok)throw Error(w.__BASAIR_P228_V4_SURFACE__.failure?.(img)||'surface refused');
   const after=context();
   if(generation!==serial||!eligible(img,after)||signature(img,after)!==sig){w.__BASAIR_P228_V4_SURFACE__.restore(img);return}
   retries.delete(img);networkFailed.delete(img);live.set(img,sig);stats.mounted++;
   if(opened){
    // The adapted renderer has accepted both exact signed page identities.
    // Start the transaction now; later turns do not cancel it.
    const src=source(img),storage=w.__BASAIR_P244_OFFLINE__;
    if(storage)void Promise.resolve(original||w.fetch(src).then(r=>r.blob())).then(verified=>
     storage.savePage(e.page,e.sourceHash,verified,render)).then(ok=>{
      if(ok&&render&&composed.get(render.key)?.asset.sha256===render.sha256)composed.get(render.key).committed=true;
     }).catch(()=>{});
   }
  }catch(err){
   const reason=String(err?.message||err),now=context();
   if(generation!==serial||!eligible(img,now)||signature(img,now)!==sig)return;
   // A native renderer may finish layout after the first image load event.
   // Retry only known layout failures, never a hash, source, or identity rejection.
   const prev=retries.get(img),attempt=prev?.sig===sig?prev.attempt+1:1;
   if(reason.startsWith('layout: ')&&attempt<=retryLimit){
    const delay=100*Math.pow(2,attempt-1);
    retries.set(img,{sig,attempt,until:Date.now()+delay});stats.layoutRetries++;
    const timer=w.setTimeout(()=>{retryTimers.delete(timer);if(generation===serial)queue()},delay);
    retryTimers.add(timer);return;
   }
   if(reason.startsWith('resource-network: '))networkFailed.set(img,sig);
   failed.set(img,sig);stats.failures++;recentFailures.push({page:pageOf(img),palette:c.color,reason,connected:img.isConnected,routeActive:!!w.__BASAIR_P228_SOURCE_ROUTE__?.active(),attempt});if(recentFailures.length>12)recentFailures.shift()
  }
  finally{pending.delete(img);queue()}
 }
 function scan(){
  stats.scans++;
  const c=context();
  for(const [img,sig] of networkFailed)if(!eligible(img,c)||signature(img,c)!==sig)networkFailed.delete(img);
  for(const [img,sig] of live){
   if(!eligible(img,c)||signature(img,c)!==sig||!img.parentElement?.querySelector('.p228V4NativeSurface'))restore(img);
  }
  if(!c)return;
  for(const img of c.r.querySelectorAll(sel)){
   if(!eligible(img,c)||live.has(img)||pending.has(img))continue;
   const row=catalog.get(key(pageOf(img),c.color)),sig=signature(img,c);
   const e=row?.compose&&row.page===3?{...row,profile:{...row.profile,approvedReference:true}}:row;
   if(!e||failed.get(img)===sig)continue;
   const retry=retries.get(img);if(retry?.sig===sig&&Date.now()<retry.until)continue;
   attach(img,c,e,sig);
  }
 }
 function paintCached(){
  const c=context(),surface=w.__BASAIR_P228_V4_SURFACE__;
  if(!surface)return;
  const im=c?.r.querySelector('.localPageStage img[data-mushaf-page]');
  const p=pageOfSafe(im);
  const current=im&&positive(p)&&(nativePageIdentityCompatible(p)||w.__BASAIR_P228_SOURCE_ROUTE__?.active())?im:null;
  const frozen=c?.r.querySelector('#b345NormalStack[data-r39-static-print]');
  if(frozen){surface.handoff?.(null,null,0);return;}
  const staticReader=c?.r.classList.contains('active')&&
   d.body.classList.contains('reader-active')&&!d.body.classList.contains('reader-continuous')&&
   !w.__BASAIR_B345_SEQUENCE__?.state?.running&&!w.__BASAIR_P213_FOLLOW__?.status()&&
   !d.hidden;
  surface.handoff?.(staticReader?c.r:null,current,p);
  if(staticReader&&current)w.__BASAIR_P257_CONTINUITY__?.remember(c.r,current);
  if(surface.preview(current,p)||!current)return;
  const e=catalog.get(key(p,c.color));
  if(!e?.compose||current.parentElement?.querySelector('.p228V4NativeSurface'))return;
  const cache=cacheKey(e),token=serial;
  if(previewChecked.get(current)===cache)return;
  previewChecked.set(current,cache);
  getComposed(cache).then(row=>{
   if(!row||row.committed===false||token!==serial||!running)return;
   return surface.prime(p,row.blob,e.profile).then(()=>{
    const active=context(),node=active?.r.querySelector('.localPageStage img[data-mushaf-page]');
    if(token===serial&&pageOfSafe(node)===p)surface.preview(node,p);
   })
  }).catch(()=>{});
 }
 function pageOfSafe(im){return im?pageOf(im):0}
 function queue(){if(!running||queued)return;queued=true;w.requestAnimationFrame(()=>{queued=false;if(running){paintCached();scan()}})}
 // B345 writes the same status/text nodes and guide classes at frame rate.
 // Those records do not change any verified raster. Ignore them rather than
 // forcing layout or re-scanning every loaded card during each scroll tick.
 const structural='#mushafReader,#mushafPage,#pageReading,#b345NormalStack,.localPageStage,.r33PrintShell,.pageDownloadPlaceholder,'+sel;
 const lane='.localPageStage,.r33PrintShell';
 const layers='.ayahHitLayer,.stableWordLayer';
 function relevantBatch(records){
  const r=d.getElementById('mushafReader');
  for(const m of records){
   const t=m.target;
   if(m.type==='attributes'){
    if(t===d.body&&(m.attributeName==='class'||m.attributeName==='data-b345-sequence-surface'))return true;
    if(t===r&&(m.attributeName==='class'||m.attributeName==='data-p228-skin'))return true;
    if(!r?.contains(t))continue;
    if(t.matches(sel)||t.matches('.r33PrintShell,.localPageStage,#mushafPage,#pageReading,#b345NormalStack'))return true;
    continue
   }
   const inLane=t.nodeType===1&&r?.contains(t)&&t.matches(lane);
   for(const group of [m.addedNodes,m.removedNodes])for(const n of group){
    if(n.nodeType===1&&(n.matches(structural)||n.querySelector(structural)||inLane&&n.matches(layers)))return true;
   }
  }
  return false
 }
 function changes(records){
  stats.mutationBatches++;
  if(!relevantBatch(records)){stats.skippedBatches++;return}
  stats.relevantBatches++;
  // The P248 handoff must still run before the browser can paint a removed
  // static page. Follow itself stays on the normal rAF queue.
  if(!w.__BASAIR_B345_SEQUENCE__?.state?.running&&!w.__BASAIR_P213_FOLLOW__?.status())paintCached();
  queue();
 }
 function imageLoaded(event){
  if(event.target?.matches?.(sel))queue()
 }
 function stop(){
  running=false;serial++;continuityStyle?.remove();continuityStyle=null;w.__BASAIR_P228_V4_SURFACE__?.clearPreviews();observer?.disconnect();observer=null;
  for(const timer of retryTimers)w.clearTimeout(timer);retryTimers.clear();networkFailed.clear();
  d.removeEventListener('load',imageLoaded,true);d.removeEventListener('visibilitychange',queue);w.removeEventListener('resize',queue);
  for(const img of [...live.keys()])restore(img);catalog.clear();composed.clear();provider=null;
 }
 function start(entries,load){
  if(running||!w.__BASAIR_P228_V4_SURFACE__||!Array.isArray(entries)||!entries.length||typeof load!=='function'||!d.body)return false;
  const next=new Map();
  for(const e of entries){if(!validEntry(e)||next.has(key(e.page,e.palette)))return false;next.set(key(e.page,e.palette),e)}
  catalog=next;provider=load;running=true;serial++;
  continuityStyle=d.createElement('style');
  continuityStyle.textContent='body.reader-active:not(.reader-continuous) #mushafReader[data-p228-skin] #mushafPage:is(.page-enter-next,.page-enter-prev):has(.localPageStage>img[data-mushaf-page]){animation:none!important}';
  (d.head||d.documentElement).append(continuityStyle);
  observer=new w.MutationObserver(changes);observer.observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src','class','data-p228-skin','data-mushaf-page','data-r33-print-page','data-image-ready','data-b345-ready','data-b345-sequence-surface']});
  d.addEventListener('load',imageLoaded,true);d.addEventListener('visibilitychange',queue);w.addEventListener('resize',queue);queue();return true;
 }
 w.__BASAIR_P228_V4_LIFECYCLE__=Object.freeze({start,stop,scan,retryNetwork:()=>{for(const [img,sig] of networkFailed){if(failed.get(img)===sig)failed.delete(img)}networkFailed.clear();queue()},nativePageIdentityCompatible,status:()=>({...stats,running,live:live.size,pending:pending.size,approved:catalog.size,recentFailures:recentFailures.slice()})});
})(window,document);

/* P252, route-aware coordinated viewport-only protection and audio-follow pacing.
 * B345 remains the only clock/navigation/scroll target owner. Observe the
 * actual current-page hit/guide; never derive an ayah from page audio.
 * The native accessor is leased only near the top edge, on one reader
 * instance. Never patch a prototype, own an animation, or start audio. */
(function(w,d){
 'use strict';
 const API='__BASAIR_P250_READING_LINE__';
 if(w[API])return;
 const inset=28,engage=84,release=110,paintGapMs=120,recoverWindow=160,recoverStep=20;
 // Hands off to B345 for the destination and cadence. Only interpolate jumps
 // it requests inside the same rendered page; no scroll animation/timer.
 const initialRate=.105,maxRate=.48,accel=.0028,catchUp=9,frameLimit=34;
 const glide={r:null,active:false,at:-Infinity,pos:NaN,carry:0,velocity:0};
 const resetGlide=()=>Object.assign(glide,{r:null,active:false,at:-Infinity,pos:NaN,carry:0,velocity:0});
 function paced(r,here,dest){
  const t=now(),delta=dest-here,elapsed=t-glide.at;
  const contiguous=glide.r===r&&Math.abs(here-glide.pos)<=1.25&&elapsed<=92;
  if(!contiguous){glide.velocity=0;glide.carry=0;}
  if(delta<=0){if(delta<-.8)stats.backwardFiltered++;glide.velocity=0;glide.carry=0;glide.at=t;glide.pos=here;glide.r=r;return here}
  if(delta<=.8){resetGlide();return dest}
  if(contiguous&&elapsed<4)return here;
  const dt=contiguous?Math.min(frameLimit,elapsed):16;
  const v=Math.min(maxRate,Math.max(initialRate,glide.velocity+accel*dt),Math.sqrt(2*accel*delta));
  const budget=v*dt+glide.carry,step=Math.min(delta,Math.floor(budget));
  const y=here+step;glide.r=r;glide.at=t;glide.pos=y;
  glide.velocity=step>=delta?0:v;glide.carry=step>=delta?0:budget-step;if(step>=delta)glide.active=false;
  if(step<delta)stats.glideFrames++;
  return y;
 }

 const liveMark={
  'native-hit':'b441FollowHit','retained-hit':'bq972-shade-hold','modern-guide':'bq963-fallback','legacy-guide':'bq942-guide','digital-hit':'b441FollowAyah','digital-word':'b441FollowWord'
 };
 const excluded=['h25-hifz','h90-review','h100-teacher'];
 const events=['timeupdate','playing','loadedmetadata','seeked','seeking','pause','ended','emptied'];
 const keys=new Set(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ']);
 const own=new WeakMap(),cleanup=new WeakMap();
 const stats={samples:0,leases:0,capped:0,released:0,paintGaps:0,recovered:0,foreign:0,sharedPulses:0,exact:0,approximate:0,glideFrames:0,backwardFiltered:0,exactHeldWrites:0,exactHandoffs:0,staleGuideRelease:0};
 let exactHold=null,lease=null,raf=0,retry=0,manualUntil=0,lastSampleAt=-Infinity,installed=true;
 // A fallback guide can remain painted at a fixed page coordinate while
 // audible media and the native requested position both advance. Treat it
 // as stale only when it actually pins the reader, not just on a long ayah.
 // Exact/current ayah hits remain protected, regardless of their duration.
 let stale=null;
 function assessFallback(q,s,ceiling,node,marker,approx) {
  const a=q?.audio,t=now(),clock=Number(a?.currentTime),position=Number(q?.r.scrollTop);
  if(!q||!approx||q.ayah||!node||!Number.isFinite(ceiling)||!Number.isFinite(clock)){
   stale=null;return false;
  }
  const comparable=same(q,q.r,s,a)&&stale?.card===q.card&&stale.node===node&&stale.marker===marker&&
    Math.abs(ceiling-stale.cap)<=3&&clock>=stale.clock;
  if(!comparable){
   stale={card:q.card,node,marker,cap:ceiling,clock,at:t,pinnedAt:0,mediaAt:clock,released:false};return false;
  }
  if(stale.released)return true;
  const backedUp=position>=ceiling-3&&position<=ceiling+recoverWindow&&Number(s.lastFollowScrollTop)>ceiling+10;
  if(!backedUp){stale.pinnedAt=0;stale.mediaAt=clock;return false;}
  if(!stale.pinnedAt){stale.pinnedAt=t;stale.mediaAt=clock;return false;}
  if(t-stale.pinnedAt<680||clock-stale.mediaAt<.45)return false;
  stale.released=true;stats.staleGuideRelease++;return true;
 }
 const el=k=>d.getElementById(k);
 const state=()=>w.__BASAIR_B345_SEQUENCE__?.state;
 const now=()=>w.performance?.now?.()??Date.now();
 function owner(r,s){
  const b=d.body;
  if(!r?.isConnected||!b?.classList.contains('reader-active')||excluded.some(k=>b.classList.contains(k)))return '';
  if(b.classList.contains('stableDigital'))return '';
  if(s?.scaleMode!=='normal'||r.id!=='mushafReader'||!r.classList.contains('active')||
     b.getAttribute('data-b345-sequence-surface')!=='normal')return '';
  const ed=s.printEditionAtStart;
  if(!['original','blue','tajwid'].includes(ed))return '';
  if(ed==='original'&&r.hasAttribute('data-p228-skin')&&r.hasAttribute('data-p233-edition'))return 'print:new-original';
  return 'print:'+ed;
 }
 function route(r,s){
  return !!(owner(r,s)&&s?.running&&s.mode==='audio'&&!s.surfaceBusy&&!s.paused&&
   !s.userScrolling&&(s.manualHoldPage!==s.page||now()>=s.manualHoldUntil)&&now()>=manualUntil&&!d.hidden);
 }
 function reader(s){
  return s?.scaleMode==='zoom'&&d.body.classList.contains('stableDigital')?el('b274LargeTextHost'):el('mushafReader');
 }
 function committedCard(r,s,p){
  const kind=owner(r,s),host=s.scaleMode==='zoom'?r:el('b345NormalStack');
  if(!kind||!host)return null;
  const card=kind.startsWith('digital:')?host.querySelector('.b345ExactPage[data-b345-page="'+p+'"][data-b345-ready="1"],.b345ZoomPage[data-b345-page="'+p+'"]'):
   host.querySelector('.r33PrintShell[data-print-edition="'+(kind==='print:new-original'?'original':kind.slice(6))+'"][data-r33-print-page="'+p+'"][data-b345-ready="1"]');
  if(!card||!r.contains(card))return null;
  if(kind.startsWith('digital:'))return card.querySelector('.quranWord[data-selectayah],.v160Ayah[data-selectayah]')?card:null;
  const image=card.querySelector(kind==='print:new-original'?':scope > .p228V4NativeSurface':':scope > .r33PrintImage');
  return image?.complete&&image.naturalWidth?card:null;
 }
 function valid(r,s,a){return route(r,s)&&!s.audioEnding&&a&&!a.paused&&!a.ended&&!a.seeking}
 // The native event sequence briefly reports no duration between two exact
 // verse files. Keep just the same-page viewport steady, never pause or
 // retime audio. A real seek/gesture/page change is always native.
 function terminal(a){return a&&Number.isFinite(a.duration)&&a.duration>0&&a.currentTime>=a.duration-.16}
 function observeExactEnd(q,s,a){
  if(exactHold||!q?.ayah||!route(q.r,s)||!same(q,q.r,s,a)||!terminal(a)||a.seeking)return;
  exactHold={q,until:now()+620,advances:Number(s.exactAyahAdvances)||0};
 }
 function exactBridge(r,s,a){
  const h=exactHold,q=h?.q;
  if(!q)return '';
  if(!route(r,s)||!shadeFlags()||q.r!==r||q.audio!==a||q.s!==s||a.seeking||
     q.generation!==s.generation||q.page!==s.page||q.owner!==owner(r,s)||q.retarget!==(Number(s.printRetargets)||0)||!q.card.isConnected||now()>h.until){
   exactHold=null;return ''
  }
  const target=stamp(s),count=Number(s.exactAyahAdvances)||0;
  if(target===q.ayah&&count===h.advances&&q.source===(a.currentSrc||a.src))return 'terminal';
  if(target&&target!==q.ayah&&count===h.advances+1)return 'incoming';
  exactHold=null;return '';

 }
 function stamp(s){return s.exactAyahAudio&&s.exactAyahPage===s.page?s.exactAyahSurah+':'+s.exactAyah:''}
 function shadeFlags(){
  return !d.body.classList.contains('bq942-guide-off')&&d.documentElement.getAttribute('data-bq916-shade')!=='off'&&
   d.documentElement.getAttribute('data-bq945-shade')!=='off';
 }
 function shadeOn(){return shadeFlags()&&w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.().enabled!==false}
 function rect(node){
  if(!node?.isConnected||node.hidden)return null;
  const css=w.getComputedStyle(node);
  if(css.display==='none'||css.visibility!=='visible'||Number(css.opacity)===0)return null;
  const b=node.getBoundingClientRect();
  return b.width>0&&b.height>0&&Number.isFinite(b.top)&&Number.isFinite(b.bottom)?b:null;
 }
 function paintedHit(card,selector,exact){
  const matches=Array.from(card.querySelectorAll(selector));
  const id=n=>{
   const surah=Number(n.getAttribute('data-s')),ayah=Number(n.getAttribute('data-selectayah'));
   return Number.isInteger(surah)&&surah>=1&&surah<=114&&Number.isInteger(ayah)&&ayah>=1&&ayah<=286?surah+':'+ayah:''
  };
  const group=matches.map(n=>({key:id(n),node:n,box:rect(n)})).filter(m=>m.key&&m.box&&(!exact||m.key===exact));
  // R95 paints one ayah group. An ambiguous set is not a safe anchor.
  if(!group.length||group.some(m=>m.key!==group[0].key))return null;
  return {top:Math.min(...group.map(x=>x.box.top)),bottom:Math.max(...group.map(x=>x.box.bottom)),
   kind:exact?'exact':'approximate',node:group[0].node};
 }
 function readingRect(card,s,r){
  const exact=stamp(s);
  const native=paintedHit(card,'.ayahHit.b441FollowHit[data-s][data-selectayah]',exact);
  if(native)return {...native,marker:'native-hit'};
  const held=paintedHit(card,'.ayahHit.bq972-shade-hold[data-s][data-selectayah]',exact);
  if(held)return {...held,marker:'retained-hit'};
  // QA050 hides the legacy P942 band where the modern shade is active.
  // Use only actually painted guides, and never read an audio position as
  // ayah timing. A regular R95 rendered hit is still only approximate.
  for(const [sel,marker] of [
   [':scope > .bq916-reading-line.bq963-fallback[data-bq963-accuracy="approximate"]','modern-guide'],
   [':scope > .bq942-guide','legacy-guide']
  ]){
   const node=card.querySelector(sel),q=rect(node);
   if(q)return {top:q.top,bottom:q.bottom,kind:'approximate',marker,node};
  }
  return null;
 }
 function clear(n){
  const rec=own.get(n);if(!rec)return;
  const dsc=Object.getOwnPropertyDescriptor(n,'scrollTop');
  if(dsc?.get===rec.get&&dsc.set===rec.set)delete n.scrollTop;
 }
 function disarm(){
  exactHold=null;stale=null;if(!lease)return;
  const r=lease.r;lease=null;resetGlide();stats.released++;clear(r);
  // If a legacy pulse currently wraps ours, its saved descriptor can
  // be restored after this stop. Clean up only ours after the pulse,
  // never while a new active lease uses the same reader.
  if(own.has(r)&&Object.hasOwn(r,'scrollTop')&&!cleanup.has(r)){
   cleanup.set(r,w.setTimeout(()=>{
    cleanup.delete(r);if(lease?.r!==r)clear(r);
   },95));
  }
 }
 function same(q,r,s,a){
  return q?.r===r&&q.owner===owner(r,s)&&q.s===s&&q.audio===a&&s.generation===q.generation&&s.page===q.page&&
    stamp(s)===q.ayah&&q.card.isConnected&&q.source===(a.currentSrc||a.src)&&q.retarget===(Number(s.printRetargets)||0);
 }
 function painting(q){
  if(q.missingAt==null){q.missingAt=now();stats.paintGaps++}
  return now()-q.missingAt<=paintGapMs;
 }
 function accessor(r){
  for(let p=Object.getPrototypeOf(r);p;p=Object.getPrototypeOf(p)){
   const t=Object.getOwnPropertyDescriptor(p,'scrollTop');
   if(typeof t?.get==='function'&&typeof t.set==='function')return t;
  }
  return null;
 }
 function arm(r,retain){
  const previous=Object.getOwnPropertyDescriptor(r,'scrollTop');
  let rec=own.get(r);
  if(previous){
   // Never stack over another module's temporary or native write owner.
   if(rec&&previous.get===rec.get&&previous.set===rec.set)return true;
   stats.foreign++;
   // P970 snapshots the older getter/setter, wraps it for a short pulse,
   // then restores it. Keep the valid active lease underneath rather
   // than dropping its cap for the duration of each audio pulse.
   if(rec&&retain){stats.sharedPulses++;return true}
   return false;
  }
  const base=accessor(r);if(!base)return false;
  if(!rec){
   rec={
    get(){return base.get.call(this)},
    set(request){
     let q=lease;const s=state();
     if(q?.r!==this)return base.set.call(this,request);
     observeExactEnd(q,s,q.audio);
     const bridge=exactBridge(this,s,q.audio);
     if(bridge){
      if(bridge==='incoming'&&valid(this,s,q.audio))sample(false,true);
      q=lease;
      if(exactHold){stats.exactHeldWrites++;return}
      if(q?.r!==this)return base.set.call(this,request);
     }
     // Every hold is tied to the exact old page/card and audio session.
     if(!valid(this,s,q.audio)||!shadeFlags()||!same(q,this,s,q.audio)){
      disarm();return base.set.call(this,request);
     }
     if(q.node&&(!q.node.isConnected||q.node.hidden||!q.node.classList.contains(liveMark[q.marker]))){
      // Native R95 removes the old mark before acknowledging the next one.
      // Keep the known ceiling across a short same-page paint gap rather
      // than accepting an unbounded full-page clock write mid-handoff.
      if(!painting(q)){if(q.ayah){disarm();return base.set.call(this,request)}q.ceiling=Infinity;}
      queue();
     }
     const wanted=Number(request),current=Number(base.get.call(this));
     if(Number.isFinite(wanted)&&Number.isFinite(current)&&current-q.ceiling<=recoverWindow){
      const ceiling=Math.max(q.ceiling,current-recoverStep);
      if(wanted>ceiling+.2){if(ceiling<current)stats.recovered++;stats.capped++;}
      const dest=Math.min(wanted,ceiling);
      // A guessed band may hold forward motion briefly, but must not send
      // a reader backwards when the target itself is not reversing.
      if(!q.ayah&&q.kind==='approximate'&&dest<current-.5&&wanted>=current)return;
      if(ceiling<current-.5){resetGlide();return base.set.call(this,dest)}
      if(glide.active&&dest<current-12)resetGlide();
      if(!glide.active&&dest-current>14&&!q.ayah){
       glide.active=true;glide.r=this;glide.pos=current;glide.at=now()-16;
      }
      if(glide.active){
       const next=paced(this,current,dest);
       if(Math.abs(next-current)>.2)base.set.call(this,next);
       return;
      }
      return base.set.call(this,dest);
     }
     return base.set.call(this,request);
    }
   };
   own.set(r,rec);
  }
  try{Object.defineProperty(r,'scrollTop',{...rec,configurable:true});stats.leases++;return true}catch(_){return false}
 }
 function sample(fromRetry=false,fromBridge=false){
  if(!fromBridge)raf=0;if(!installed)return;
  lastSampleAt=now();
  const s=state(),r=reader(s),a=el('tilawaAudio'),old=lease;
  const bridge=exactBridge(r,s,a);
  if(bridge==='terminal'||(bridge==='incoming'&&!valid(r,s,a)))return;
  if(!valid(r,s,a)||!shadeOn()){disarm();if(r)clear(r);return}
  const p=Number(s.page);
  if(!Number.isInteger(p)||p<1||p>604){disarm();return}
  const card=committedCard(r,s,p);
  if(!card){disarm();return}
  const band=readingRect(card,s,r),view=r.getBoundingClientRect();
  if(bridge==='incoming'&&band?.kind!=='exact')return;
  if(!band){
   if(same(old,r,s,a)&&old.card===card&&old.node&&painting(old))return;
   if(stamp(s)){disarm();return}
  }
  if(!Number.isFinite(view.top)||view.height<80){disarm();return}
  const padTop=view.top+(r.clientTop||0)+inset;
  const gap=band?band.top-padTop:Infinity;
  const fit=!!(band&&band.bottom-band.top<=view.height-inset*2&&
    gap<=((old?.card===card)?release:engage)&&gap>=-recoverWindow&&band.top<=view.bottom);
  stats.samples++;
  if(old&&old.r!==r)disarm();
  if(!arm(r,(bridge==='incoming'||same(old,r,s,a))&&old?.card===card)){
   disarm();
   // A pre-existing P970 pulse lasts 64 ms. Try once after that pulse
   // without stacking on top of or disabling its own native guard.
   if(!retry&&!fromRetry)retry=w.setTimeout(()=>{retry=0;sample(true)},80);
   return
  }
  let ceiling=fit?Math.max(0,Math.floor(Number(r.scrollTop)+gap)):Infinity;
  // Do not diagnose a stale guide using an outgoing card's state.
  const sameCard=old?.card===card&&same(old,r,s,a);
  if(assessFallback(sameCard?old:null,s,ceiling,band?.node,band?.marker,band?.kind==='approximate'))ceiling=Infinity;
  // A genuine painted band moved down and removed a ceiling that held
  // the reader. Pace only that release, leaving P250's other writes alone.
  if(same(old,r,s,a)&&old.card===card&&ceiling-old.ceiling>catchUp&&Number.isFinite(old.ceiling)&&Number(r.scrollTop)<=old.ceiling+2&&
     Number(s.lastFollowScrollTop)>Number(r.scrollTop)+catchUp){
   glide.active=true;
   if(glide.r!==r){glide.r=r;glide.pos=Number(r.scrollTop);glide.at=now()-16;}
  }
  if(bridge==='incoming'){
   exactHold=null;resetGlide();glide.active=true;
   glide.r=r;glide.pos=Number(r.scrollTop);glide.at=now()-16;stats.exactHandoffs++;
  }
  lease={r,s,audio:a,card,owner:owner(r,s),page:s.page,ayah:stamp(s),generation:s.generation,source:a.currentSrc||a.src,ceiling,kind:band?.kind||'unmarked',node:band?.node,marker:band?.marker,retarget:Number(s.printRetargets)||0};
  if(band)stats[band.kind]++;
 }
 function queue(){
  if(installed&&!raf)raf=w.requestAnimationFrame(()=>sample());
 }
 function media(e){
  if(e.target?.id!=='tilawaAudio')return;
  if(['timeupdate','pause','ended'].includes(e.type))observeExactEnd(lease,state(),e.target);
  if(!['timeupdate','loadedmetadata','playing','seeked'].includes(e.type)&&
     (e.type==='seeking'||!exactBridge(reader(state()),state(),e.target)))disarm();
  if(['timeupdate','loadedmetadata','playing','seeked'].includes(e.type))queue();
 }
 function scroll(e){
  // Absolute ceiling is invariant under scroll; timeupdate refreshes the
  // moving guide. Between audio events only probe approach to the edge,
  // at no more than 10 Hz (avoid undoing P249's low-latency scan work).
  if(e.target===reader(state())&&!lease&&now()-lastSampleAt>=100)queue()
 }
 function gesture(e){
  if(!e.target?.closest?.('#mushafReader'))return;
  if(e.type==='keydown'&&!keys.has(e.key))return;
  if(e.type==='pointerdown'&&e.target?.closest?.('button,input,select,a'))return;
  manualUntil=now()+(e.type==='pointerdown'?500:1300);
  disarm();
 }
 function visibility(){if(d.hidden)disarm();else queue()}
 const gestures=['pointerdown','touchmove','wheel','keydown'];
 for(const k of events)d.addEventListener(k,media,true);
 for(const k of gestures)d.addEventListener(k,gesture,{capture:true,passive:true});
 d.addEventListener('scroll',scroll,{capture:true,passive:true});
 d.addEventListener('visibilitychange',visibility);
 w.addEventListener('resize',queue,{passive:true});
 w.addEventListener('pagehide',disarm);
 function stop(){
  installed=false;
  if(raf)w.cancelAnimationFrame(raf);if(retry)w.clearTimeout(retry);raf=retry=0;
  for(const k of events)d.removeEventListener(k,media,true);
  for(const k of gestures)d.removeEventListener(k,gesture,true);
  d.removeEventListener('scroll',scroll,true);
  d.removeEventListener('visibilitychange',visibility);
  w.removeEventListener('resize',queue);
  w.removeEventListener('pagehide',disarm);
  disarm();for(const id of ['mushafReader','b274LargeTextHost']){const r=el(id);if(r)clear(r);}
 }
 w[API]=Object.freeze({status:()=>({...stats,active:!!lease,page:lease?.page??null,kind:lease?.kind??null,marker:lease?.marker??null,inset}),stop});
})(window,document);

/* One verified upcoming ayah, and one audio retarget per physical tap.
   B345 owns source selection, playback, verse order and scrolling. */
(function(w,d){
 'use strict';
 const key='__BASAIR_P253_TRANSITION__';
 if(w[key])return;
 const counts={warmed:0,used:0,duplicateTap:0,misses:0,wellFormed:0,candidateNext:0,zoomRetargets:0,terminal:0,digitalTouches:0,maherWarm:0,maherUsed:0,maherTimeout:0,manualPacedFrames:0};
 const node=()=>d.getElementById('tilawaAudio');
 const engine=()=>w.__BASAIR_B345_SEQUENCE__;
 const time=()=>w.performance.now();
 let binding=null,prepared=null,activeURL='',tap=null,attempted=null;
 const ahead=new Map();
 function eligible(s){
  const b=d.body,cl=b?.classList;
  return !!(s?.running&&s.mode==='audio'&&cl?.contains('reader-active')&&
    !cl.contains('h25-hifz')&&!cl.contains('h90-review')&&!cl.contains('h100-teacher')&&!d.hidden);
 }
 function same(a,s){return a&&a.state===s&&a.page===s.page&&a.gen===s.generation;}
 function forget(){
  if(!prepared)return;
  const p=prepared;prepared=null;
  p.abort.abort(); if(p.blob)w.URL.revokeObjectURL(p.blob);
 }
 function revokePrevious(){
  if(activeURL){w.URL.revokeObjectURL(activeURL);activeURL=''}
 }
 function srcSafe(value){
  try{
   const u=new w.URL(value);
   return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&
    ['everyayah.com','www.everyayah.com'].includes(u.hostname)&&
    /^\/data\/[^/]+\/\d{6}\.mp3$/.test(u.pathname)&&!u.search&&!u.hash?u.href:'';
  }catch(_){return ''}
 }
 function positionAfter(s,from=null){
  let su=Number(from?.su??s.exactAyahSurah),a=Number(from?.a??s.exactAyah),g;
  if(!Number.isInteger(su)||!Number.isInteger(a)||!(su>0&&su<=114&&a>0))return null;
  const cat=w.LOCAL_QURAN||w.Q;
  let length=Number(cat?.[su-1]?.count||cat?.[su-1]?.ayahs?.length);
  if(!length)return null;
  if(a<length)a++;else if(su<114){su++;a=1}else return null;
  try{
   g=Number(w.globalFor?.(su,a)||cat?.[su-1]?.ayahs?.[a-1]?.g);
   const host=d.getElementById(s.scaleMode==='zoom'&&d.body.classList.contains('stableDigital')?'b274LargeTextHost':'b345NormalStack');
   const key='[data-s="'+su+'"][data-selectayah="'+a+'"]';
   const sameCard=host?.querySelector('[data-b345-page="'+s.page+'"] '+key+', [data-r33-print-page="'+s.page+'"] '+key);
   const printed=w.__BASAIR_PRINT_ZOOM_FOLLOW_R51__;
   if(!sameCard&&!(s.scaleMode==='zoom'&&printed?.active?.()&&printed.visualRange(s.page,su,a))){
    if(!g||Number(w.pageForGlobal?.(g))!==Number(s.page))return null;
   }
  }catch(_){return null}
  return {su,a};
 }
 function newMaher(s){
  if(!eligible(s)||s.specialReciter||d.body.classList.contains('stableDigital'))return false;
  const r=d.getElementById('mushafReader');
  if(!r?.hasAttribute('data-p228-skin')||!r.hasAttribute('data-p233-edition'))return false;
  try{return (d.getElementById('sequenceReciterV17')?.value||w.localStorage?.getItem('v170Reciter'))==='maher'}catch(_){return false}
 }
 function disposeAhead(p){
  if(!p)return;
  if(ahead.get(p.url)===p)ahead.delete(p.url);
  p.abort.abort();if(p.blob)w.URL.revokeObjectURL(p.blob);
 }
 function clearAhead(){for(const p of ahead.values())disposeAhead(p)}
 async function loadBlob(p,ttl,valid){
  const limit=p.limit||2*1024*1024;
  const timer=w.setTimeout(()=>p.abort.abort(),ttl);
  try{
   const result=await w.fetch(p.url,{mode:'cors',credentials:'omit',cache:'force-cache',signal:p.abort.signal,redirect:'error'});
   const type=(result.headers.get('content-type')||'').split(';')[0].toLowerCase().trim();
   const length=Number(result.headers.get('content-length'));
   if(result.status!==200||!['audio/mpeg','audio/mp3','application/octet-stream'].includes(type)||length>limit||!result.body)throw Error();
   const reader=result.body.getReader();let size=0;const data=[];
   for(;;){
    const {value,done}=await reader.read();if(done)break;
    size+=value.byteLength;if(size>limit){await reader.cancel();throw Error()}data.push(value);
   }
   if(!valid()||!size||p.abort.signal.aborted)return '';
   const blob=new w.Blob(data,{type:'audio/mpeg'});
   const first=new Uint8Array(await blob.slice(0,3).arrayBuffer());
   if(!((first[0]===73&&first[1]===68&&first[2]===51)||(first[0]===255&&(first[1]&224)===224)))throw Error();
   return valid()&&!p.abort.signal.aborted?w.URL.createObjectURL(blob):'';
  } finally {w.clearTimeout(timer)}
 }
 function warmAhead(c,s,n){
  const urls=new Map();
  for(let k=0;k<2&&n;k++,n=positionAfter(s,n)){
   const url=srcSafe(c._test?.exactAyahUrls?.(n.su,n.a)?.[0]);
   if(url&&/\/data\/(?:MaherAlMuaiqly128kbps|Maher_AlMuaiqly_64kbps)\//.test(url))urls.set(url,n);
  }
  for(const item of ahead.values())if(!same(item,s)||!urls.has(item.url))disposeAhead(item);
  for(const [url,ref] of urls){
   if(ahead.has(url))continue;
   const p={state:s,page:s.page,gen:s.generation,su:ref.su,a:ref.a,url,abort:new w.AbortController(),blob:''};
   const valid=()=>ahead.get(url)===p&&same(p,s)&&newMaher(s)&&s.exactAyahAudio;
   ahead.set(url,p);
   // Slow delivery can exceed the existing six-second deadline; use a
   // measured bounded window and only one extra verified upcoming ayah.
   void loadBlob(p,13000,valid).then(blob=>{
    if(!blob)return;
    if(!valid()){w.URL.revokeObjectURL(blob);return}
    p.blob=blob;counts.maherWarm++;
   }).catch(()=>{if(ahead.get(url)===p)counts.maherTimeout++});
  }
 }
 let nextPageClip=null;
 function discardPageClip(){
  const q=nextPageClip;if(!q)return;nextPageClip=null;
  q.abort.abort();if(q.blob)w.URL.revokeObjectURL(q.blob);
 }
 function warmPageClip(s,a){
  if(!newMaher(s)||s.scaleMode!=='normal'||s.paused||s.userScrolling||!a||a.readyState<2||s.page>=604)return;
  const current=s.page,next=current+1;
  if(nextPageClip&&!((s.page===nextPageClip.from||s.page===nextPageClip.to)&&s.generation===nextPageClip.gen))discardPageClip();
  if(nextPageClip)return;
  const r=d.getElementById('mushafReader');
  const ready=r?.querySelector('#b345NormalStack .r33PrintShell[data-r33-print-page="'+next+'"][data-b345-ready="1"]');
  if(!ready)return;
  // Do not compete with short intra-page verse lookahead. For exact audio
  // start only once the actual last verse begins; for ordinary page audio
  // use a bounded near-end window. B345 chooses the actual incoming source.
  if(s.exactAyahAudio){
   const layer=r.querySelector('#b345NormalStack .r33PrintShell[data-r33-print-page="'+current+'"] .ayahHitLayer');
   const hits=layer?.querySelectorAll('.ayahHit[data-s][data-selectayah]');
   const tail=hits?.[hits.length-1];
   if(tail?.dataset.s!==String(s.exactAyahSurah)||tail?.dataset.selectayah!==String(s.exactAyah))return;
  } else if(!Number.isFinite(a.duration)||a.duration-a.currentTime>10||a.currentTime<1)return;
  let url='';
  try{
   const raw=w.__BASAIR_V180_TEST__?.packUrl?.('maher',next),u=new w.URL(raw);
   if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&
     ['everyayah.com','www.everyayah.com'].includes(u.hostname)&&
     u.pathname==='/data/Maher_AlMuaiqly_64kbps/PageMp3s/Page'+String(next).padStart(3,'0')+'.mp3')url=u.href;
  }catch(_){}
  if(!url)return;
  const q=nextPageClip={from:current,to:next,gen:s.generation,url,blob:'',limit:4*1024*1024,abort:new w.AbortController()};
  const valid=()=>nextPageClip===q&&newMaher(s)&&s.scaleMode==='normal'&&s.generation===q.gen&&(s.page===q.from||s.page===q.to);
  void loadBlob(q,15000,valid).then(b=>{
   if(!b)return;
   if(valid())q.blob=b;else w.URL.revokeObjectURL(b);
  }).catch(()=>{});
 }
 async function prewarm(){
  const c=engine(),s=c?.state;
  if(!eligible(s)||!newMaher(s)||s.scaleMode!=='normal'||nextPageClip&&(nextPageClip.gen!==s.generation||![nextPageClip.from,nextPageClip.to].includes(s.page)))discardPageClip();
  warmPageClip(s,node());
  if(!eligible(s)||s.paused||!s.exactAyahAudio||s.exactAyahPage!==s.page||!w.fetch||!w.AbortController){forget();clearAhead();return}
  const n=positionAfter(s);
  if(newMaher(s)){forget();warmAhead(c,s,n);return}
  clearAhead();
  const url=n&&srcSafe(c._test?.exactAyahUrls?.(n.su,n.a)?.[0]);
  if(n)counts.candidateNext++;if(!url){forget();return}counts.wellFormed++;
  if(same(prepared,s)&&prepared.url===url||same(attempted,s)&&attempted.url===url&&attempted.token===s.exactPlaybackToken)return;
  forget();
  const p={state:s,page:s.page,gen:s.generation,su:n.su,a:n.a,url,abort:new w.AbortController(),blob:''};
  prepared=p;attempted={...p,token:s.exactPlaybackToken};
  const valid=()=>prepared===p&&eligible(s)&&same(p,s);
  try{
   const blob=await loadBlob(p,6500,valid);
   if(!blob)return;
   if(!valid()){w.URL.revokeObjectURL(blob);return}
   p.blob=blob;counts.warmed++;
  }catch(_){if(prepared===p){forget();counts.misses++}}
 }
 function hookSource(a,c){
  if(Object.getOwnPropertyDescriptor(a,'src'))return null;
  let p=Object.getPrototypeOf(a),src=null;
  for(;p&&!src;p=Object.getPrototypeOf(p))src=Object.getOwnPropertyDescriptor(p,'src');
  if(!src?.get||!src.set)return null;
  const set=function(value){
   const s=c.state,enhanced=newMaher(s),q=enhanced?ahead.get(value):prepared;
   const n=nextPageClip;
   if(n&&s.page===n.to&&s.audioPage===n.to){
    if(n.blob&&enhanced&&!s.exactAyahAudio&&s.scaleMode==='normal'&&s.generation===n.gen&&value===n.url){
     const old=activeURL,b=n.blob;
     try{src.set.call(this,b)}catch(_){discardPageClip();return src.set.call(this,value)}
     n.blob='';discardPageClip();activeURL=b;if(old)w.URL.revokeObjectURL(old);
     counts.pageAudioUsed=(counts.pageAudioUsed||0)+1;return;
    }
    // On an already local blob, a still-pending fetch, or any other source
    // allow native playback immediately; no waiting or alternate listener.
    discardPageClip();
   }
   if(q?.blob&&eligible(s)&&s.exactAyahAudio&&s.exactAyahSurah===q.su&&s.exactAyah===q.a&&same(q,s)&&value===q.url){
    const old=activeURL,b=q.blob;
    try{src.set.call(this,b)}catch(_){if(enhanced)disposeAhead(q);else forget();return src.set.call(this,value)}
    q.blob='';if(enhanced){disposeAhead(q);counts.maherUsed++;}else forget();activeURL=b;if(old)w.URL.revokeObjectURL(old);counts.used++;return;
   }
   const result=src.set.call(this,value);revokePrevious();
   // An in-flight prefetch may describe this destination or a previous
   // generation. Do not substitute it belatedly after native play started.
   if(enhanced){disposeAhead(q);}else clearAhead();forget();return result;
  };
  Object.defineProperty(a,'src',{configurable:true,enumerable:src.enumerable,get:src.get,set});
  return set;
 }
 let manualLease=null;
 const motion={sessions:0,frames:0,changes:0,holds:0,unknown:0};
 w.__BASAIR_P256_FOLLOW__=Object.freeze({status:()=>({...motion,active:!!manualLease?.visual})});
 const bounded=(n,min,max)=>Math.max(min,Math.min(max,n));
 function armVisual(q,s,a,native){
  if(manualLease!==q||q.visual||!q.readyAt||time()-q.readyAt<230||!s.exactAyahAudio||s.exactAyahPage!==q.page)return false;
  if(q.timer)w.clearTimeout(q.timer);q.timer=0;
  q.visual=true;motion.sessions++;
  q.raf=w.requestAnimationFrame(t=>visualFrame(q,s,a,native,t));return true;
 }
 function followGeometry(q,s,here){
  const r=q.r,card=q.card,view=r.getBoundingClientRect(),cr=card.getBoundingClientRect();
  const su=s.exactAyahSurah,ay=s.exactAyah;
  const layer=card.querySelector('.ayahHitLayer');
  if(!layer||!(cr.height>0)||view.height<85)return null;
  const key=su+':'+ay,width=cr.width,height=cr.height;
  let cache=q.geometry;
  if(!cache||cache.layer!==layer||cache.key!==key||cache.width!==width||cache.height!==height){
   const selector='.ayahHit[data-s="'+su+'"][data-selectayah="'+ay+'"]';
   const boxes=[...layer.querySelectorAll(selector)].map(n=>n.getBoundingClientRect()).filter(b=>b.width>0&&b.height>0);
   if(!boxes.length)return null;
   cache=q.geometry={layer,key,width,height,top:Math.min(...boxes.map(b=>b.top))-cr.top,bottom:Math.max(...boxes.map(b=>b.bottom))-cr.top};
  }
  const dock=d.getElementById('mushafDock')?.getBoundingClientRect();
  const usable=Math.min(r.clientHeight,dock?.height>0&&dock.top>view.top+128?dock.top-view.top-12:r.clientHeight);
  const origin=cr.top-view.top+here-r.clientTop;
  const top=origin+cache.top,bottom=origin+cache.bottom;
  const lo=Math.max(0,bottom-usable+28),hi=Math.max(0,top-32),fits=lo<=hi;
  if(fits){
   if(!Number.isFinite(q.reference))q.reference=bounded(top-here,48,Math.max(48,usable*.48));
   const start=bounded(top-q.reference,lo,hi);
   const end=bounded(bottom-q.reference+Math.min(12,usable*.025),start,hi);
   return {key,start,end,lo,hi};
  }
  // A long verse can span more than one viewport. Move through its
  // verified hit bounds at the fraction of its actual recording.
  return {key,start:hi,end:Math.max(hi,lo),lo:hi,hi:Math.max(hi,lo)};
 }
 function reownExact(q,native){
  if(manualLease!==q||Object.getOwnPropertyDescriptor(q.r,'scrollTop')?.set===q.set)return;
  // The legacy short visibility pulse can restore a previous descriptor
  // after the tap. Recover this same scoped owner once the pulse is gone.
  if(w.__BASAIR_P970_NATURAL_FOLLOW__?.status?.().temporaryBridge)return;
  try{Object.defineProperty(q.r,'scrollTop',{configurable:true,enumerable:native.enumerable,get:native.get,set:q.set})}catch(_){}
 }
 function visualFrame(q,s,a,native,t){
  q.raf=0;
  if(manualLease!==q)return;
  if(!eligible(s)||s.surfaceBusy||s.scaleMode!=='normal'||s.page!==q.page||s.generation!==q.gen||
     !q.card.isConnected||!q.r.contains(q.card)||!q.r.hasAttribute('data-p228-skin')||!q.r.hasAttribute('data-p233-edition')||
     !s.exactAyahAudio||s.exactAyahPage!==s.page||a.seeking||s.userScrolling){
   restoreManual(q);return;
  }
  reownExact(q,native);
  q.raf=w.requestAnimationFrame(next=>visualFrame(q,s,a,native,next));
  const dt=q.tick?bounded(t-q.tick,4,22):16;q.tick=t;
  if(s.paused||s.audioEnding||a.paused||a.ended||a.readyState<2||!Number.isFinite(a.duration)||a.duration<=0){
   motion.holds++;q.velocity=0;return;
  }
  const here=Number(native.get.call(q.r)),g=followGeometry(q,s,here);
  if(!g){motion.unknown++;if(!q.missingSince)q.missingSince=t;if(t-q.missingSince>900)restoreManual(q);return}
  q.missingSince=0;
  if(q.verse!==g.key){
   if(q.verse)motion.changes++;
   q.verse=g.key;q.floor=here;q.fraction=0;
  }
  const f=bounded(a.currentTime/a.duration,0,1);
  q.fraction=Math.max(q.fraction,f);
  // Never chase a resetting page clock or an approximate guide. Only
  // exact media + exact cached verse geometry can move this viewport.
  const planned=g.start+(g.end-g.start)*q.fraction;
  const target=bounded(Math.max(q.floor,planned),g.lo,g.hi);
  const wanted=bounded(target,0,Math.max(0,q.r.scrollHeight-q.r.clientHeight));
  const delta=wanted-here;
  if(Math.abs(delta)<1){q.velocity=0;q.carry=0;return}
  const rate=Math.min(.25,Math.max(.055,Math.abs(delta)*.003));
  q.velocity=Math.min(rate,(q.velocity||0)+.002*dt);
  const pixels=q.velocity*dt+(q.carry||0),step=Math.min(Math.abs(delta),Math.floor(pixels));
  q.carry=pixels-Math.floor(pixels);
  if(step>=1){
   native.set.call(q.r,here+Math.sign(delta)*step);
   motion.frames++;
  }
 }

 function restoreManual(q=manualLease){
  if(!q)return;
  if(manualLease===q)manualLease=null;
  if(q.raf)w.cancelAnimationFrame(q.raf);q.raf=0;
  if(q.timer)w.clearTimeout(q.timer);q.timer=0;
  const name='scrollTop';
  function release(){if(!manualLease&&Object.getOwnPropertyDescriptor(q.r,name)?.set===q.set)delete q.r[name]}
  release();
  if(Object.hasOwn(q.r,name)&&!manualLease)w.setTimeout(release,95);
 }
 function scopedPrint(s,r){
  return eligible(s)&&s.scaleMode==='normal'&&!s.paused&&!s.surfaceBusy&&
   !d.body.classList.contains('stableDigital')&&r?.hasAttribute('data-p228-skin')&&
   r.hasAttribute('data-p233-edition')&&r.querySelector('#b345NormalStack .r33PrintShell[data-b345-ready="1"]');
 }
 function tappedGeometry(r,s,target,position){
  const card=r.querySelector('#b345NormalStack .r33PrintShell[data-r33-print-page="'+s.page+'"]');
  // The verified skin can arrive a frame after B345's exact hit shell.
  // Keep the anchor tied to that shell, not to a replaceable bitmap node.
  if(!card?.isConnected||card.getAttribute('data-b345-ready')!=='1')return null;
  const su=Number(target.s),ay=Number(target.a);
  if(!Number.isInteger(su)||su<1||su>114||!Number.isInteger(ay)||ay<1||ay>286)return null;
  const selector='.ayahHit[data-s="'+su+'"][data-selectayah="'+ay+'"]';
  const boxes=[...card.querySelectorAll(selector)].map(n=>n.getBoundingClientRect()).filter(b=>b.width>0&&b.height>0);
  if(!boxes.length)return null;
  const view=r.getBoundingClientRect(),touchY=Number(w.event?.clientY),dock=d.getElementById('mushafDock')?.getBoundingClientRect();
  const picked=boxes.find(b=>b.top<=touchY&&touchY<=b.bottom)||
     boxes.find(b=>b.top>=view.top+26&&b.bottom<=view.bottom-26)||boxes[0];
  const top=view.top+34,bottom=Math.min(view.bottom-30,dock?.height>0&&dock.top>view.top+100?dock.top-10:view.bottom-30);
  if(bottom<=top)return null;
  const delta=picked.top<top?picked.top-top:picked.bottom>bottom?picked.bottom-bottom:0;
  return {su,ay,card,anchor:Math.max(0,Math.min(r.scrollHeight-r.clientHeight,position+delta))};
 }
 function wrapPrint(c){
  const original=c.retargetPrintAyah;if(typeof original!=='function')return;
  c.retargetPrintAyah=function(target){
   const s=c.state,r=d.getElementById('mushafReader'),a=node();
   w.__BASAIR_P258_FOLLOW__?.beforeRetarget();
   restoreManual();
   if(!target||Number(target.page||s.page)!==s.page||!scopedPrint(s,r)||!a||s.specialReciter||
    Object.getOwnPropertyDescriptor(r,'scrollTop')?.configurable===false||w.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    return original.apply(this,arguments);
   }
   let proto=Object.getPrototypeOf(r),native=null;
   for(;proto&&!native;proto=Object.getPrototypeOf(proto))native=Object.getOwnPropertyDescriptor(proto,'scrollTop');
   if(!native?.get||!native.set)return original.apply(this,arguments);
   const position=Number(native.get.call(r)), line=tappedGeometry(r,s,target,position);
   if(!line)return original.apply(this,arguments);
   const q={r,card:line.card,visual:false,raf:0,page:s.page,gen:s.generation,begin:time(),at:-Infinity,set:null,moves:0,readyAt:0,token:s.exactPlaybackToken,dir:0,againstSince:0};
   q.set=function(raw){
    const now=time(),current=Number(native.get.call(this)),nativeTarget=Number(raw);
    if(manualLease!==q||!eligible(s)||s.paused&&!q.visual||s.scaleMode!=='normal'||s.page!==q.page||
      s.generation!==q.gen||!r.contains(line.card)||!r.hasAttribute('data-p228-skin')){
     restoreManual(q);return native.set.call(this,raw);
    }
    if(q.visual){
     if(s.exactAyahAudio&&s.exactAyahPage===s.page&&r.hasAttribute('data-p233-edition')&&!a.seeking)return;
     restoreManual(q);return native.set.call(this,raw);
    }
    const exact=s.exactAyahSurah===line.su&&s.exactAyah===line.ay&&s.exactAyahPage===q.page;
    if(!q.readyAt&&exact&&s.exactPlaybackToken!==q.token&&!s.audioEnding&&!a.paused&&a.readyState>=2&&!a.seeking)q.readyAt=now;
    // Do not follow the old clip's page-wide clock while the selected
    // recording is loading. Keep a visibly tapped line where it was.
    const held=!q.readyAt||now-q.readyAt<230;
    if(!held&&armVisual(q,s,a,native))return;
    const dest=held?line.anchor:nativeTarget,delta=dest-current;
    if(!Number.isFinite(delta))return;
    if(Math.abs(delta)<=1){
     if(!held&&q.readyAt&&now-q.readyAt>=360)restoreManual(q);
     return;
    }
    if(now-q.at<10)return;
    const sign=Math.sign(delta);
    if(!held&&q.dir&&q.dir!==sign){
     if(!q.againstSince)q.againstSince=now;
     if(now-q.againstSince<280)return;
     q.moves=0;
    } else q.againstSince=0;
    q.dir=sign;q.at=now;q.moves++;counts.manualPacedFrames++;
    const step=Math.min(Math.abs(delta),Math.min(13,2+q.moves*.9));
    native.set.call(this,current+sign*step);
   };
   try{Object.defineProperty(r,'scrollTop',{configurable:true,enumerable:native.enumerable,get:native.get,set:q.set});manualLease=q}
   catch(_){return original.apply(this,arguments);}
   let ok;try{ok=original.apply(this,arguments)}finally{if(!ok)restoreManual(q);}
   if(ok&&newMaher(s)&&s.exactAyahAudio&&s.exactAyahPage===s.page){
    // Start verified next-ayah fetches when B345 accepts the tap, not only
    // after the selected recording begins (it can be short after a slow start).
    warmAhead(c,s,positionAfter(s));
   }
   if(ok){
    function confirm(){
     if(manualLease!==q||q.visual)return;
     if(!eligible(s)||s.page!==q.page||s.generation!==q.gen||s.scaleMode!=='normal'||time()-q.begin>12000){restoreManual(q);return}
     if(!q.readyAt&&s.exactAyahSurah===line.su&&s.exactAyah===line.ay&&s.exactAyahPage===q.page&&
       s.exactPlaybackToken!==q.token&&!s.audioEnding&&!a.paused&&a.readyState>=2&&!a.seeking)q.readyAt=time();
     reownExact(q,native);
     if(!armVisual(q,s,a,native))q.timer=w.setTimeout(confirm,40);
    }
    q.timer=w.setTimeout(confirm,40);
   }
   return ok;
  };
 }
 function eventPoint(ev){return ev.changedTouches?.[0]||ev.touches?.[0]||ev}
 function nearest(ev){return ev.target?.closest?.('#mushafReader [data-s][data-selectayah],#b274LargeTextHost [data-s][data-selectayah]')}
 function pointerDown(ev){
  if(!manualLease?.visual||ev.target?.closest?.('#mushafReader')&&!ev.target.closest('button,input,select,a'))restoreManual();tap=null;const s=engine()?.state,n=nearest(ev),p=eventPoint(ev);
  if(!eligible(s)||s.paused||!n||ev.isPrimary===false)return;
  const digital=d.body.classList.contains('stableDigital');
  const zoom=!digital&&s.scaleMode==='zoom'&&n.matches('.ayahHit')&&!!n.closest('#printEditionViewport');
  if(!digital&&!zoom)return;
  // After B345 records pointerdown, retain that exact ayah before a follow
  // frame can move the next line underneath the same screen coordinate.
  // Only take ownership where B345 actually recognized a digital ayah.
  const digitalOwned=digital&&!!s.digitalTapDown&&n.isConnected&&!!n.closest('#b345NormalStack,#b274LargeTextHost');
  if(digitalOwned){s.digitalTapDown=null;counts.digitalTouches++;}
  tap={state:s,gen:s.generation,before:Number(zoom?s.printRetargets:s.digitalRetargets)||0,
      su:Number(n.dataset.s),a:Number(n.dataset.selectayah),x:p.clientX,y:p.clientY,ended:0,
      originalPage:s.page,id:ev.pointerId??p.identifier,zoom,digitalOwned,n};
 }
 function pointerEnd(ev){
  const c=engine(),s=c?.state,p=eventPoint(ev),t=tap;
  if(!t||t.state!==s||t.gen!==s.generation||t.id!==(ev.pointerId??p.identifier)||
   Math.hypot(p.clientX-t.x,p.clientY-t.y)>18){tap=null;return}
  if(t.zoom){
   const vp=t.n.closest('#printEditionViewport'),stage=t.n.closest('.localPageStage'),box=vp?.getBoundingClientRect();
   if(t.originalPage!==s.page||!t.n.isConnected||!box||!stage||p.clientX<box.left||p.clientX>box.right||p.clientY<box.top||p.clientY>box.bottom||
      !c.retargetDigitalAyah({s:t.su,a:t.a,page:s.page,g:Number(t.n.dataset.g)||0})){tap=null;return}
  }
  if(t.digitalOwned){
   const card=t.n.closest('[data-b345-page]'),pg=Number(card?.dataset.b345Page)||s.page;
   if(!t.n.isConnected||!card||!eligible(s)||s.page!==t.originalPage||
      !c.retargetDigitalAyah({s:t.su,a:t.a,page:pg,g:Number(t.n.dataset.g)||0})){tap=null;return}
  }
  if(Number(t.zoom?s.printRetargets:s.digitalRetargets)!==t.before+1||
     Number(w.selectedSurah)!==t.su||Number(w.selectedTilawaAyah)!==t.a){tap=null;return}
  t.page=s.page;t.ended=time();
 }
 function wrapDigital(c){
  const orig=c.retargetDigitalAyah;
  if(typeof orig!=='function')return null;
  const wrapped=function(target){
   const t=tap,s=c.state;
   const ev=w.event,matchingClick=ev?.type==='click'&&ev.detail>0&&t&&Math.hypot(ev.clientX-t.x,ev.clientY-t.y)<=22;
   const matchingTarget=Number(target?.page||s.page)===t?.page&&Number(target?.s)===t?.su&&Number(target?.a)===t?.a;
   if(t?.ended&&time()-t.ended<1700&&eligible(s)&&!s.paused&&same(t,s)&&
       (matchingClick||matchingTarget)&&Number(t.zoom?s.printRetargets:s.digitalRetargets)===t.before+1){
    // The synthetic click can land on a neighboring line after follow
    // moved the viewport. Keep P942's shade attached to the actual touch.
    if(target&&matchingClick&&!matchingTarget){target.page=t.page;target.s=t.su;target.a=t.a;target.g=Number(t.n.dataset.g)||0;}
    tap=null;counts.duplicateTap++;return true;
   }
   if(target&&eligible(s)&&!s.paused&&!s.surfaceBusy&&s.scaleMode==='zoom'&&!d.body.classList.contains('stableDigital')&&
    !s.specialReciter&&Number(target.page||s.page)===s.page){
    const ruler=w.__BASAIR_PRINT_ZOOM_FOLLOW_R51__,su=Number(target.s),ay=Number(target.a);
    if(ruler?.active?.()&&ruler.visualRange(s.page,su,ay)&&c._test?.exactAyahUrls?.(su,ay)?.length){
     const wasTimed=s.rasterTimedFollow;
     s.rasterTimedFollow=false;
     if(c._test.startExactAyahAudio?.(su,ay,s.page,Number(target.progress)||0)){
      s.rasterExactFollow=true;
      s.userScrolling=false;s.manualHoldPage=0;s.manualHoldUntil=0;s.printRetargets++;
      ruler.resetSession?.('exact-ayah-retarget');counts.zoomRetargets++;
      return true;
     }
     s.rasterTimedFollow=wasTimed;
    }
   }
   return orig.apply(this,arguments);
  };
  c.retargetDigitalAyah=wrapped;return {orig,wrapped};
 }
 function clearTap(){tap=null}
 const down=w.PointerEvent?'pointerdown':'touchstart',up=w.PointerEvent?'pointerup':'touchend',cancel=w.PointerEvent?'pointercancel':'touchcancel';
 function cleanupAudio(){
  forget();const s=engine()?.state;if(!newMaher(s)||!s?.exactAyahAudio)clearAhead();
  const a=binding?.a;if(a&&!String(a.getAttribute('src')||'').startsWith('blob:'))revokePrevious();
 }
 function ended(e){
  const c=engine(),s=c?.state,a=e.currentTarget,g=s?.generation,t=s?.exactPlaybackToken;
  if(!eligible(s)||s.paused||s.page!==604||s.exactAyahAudio||s.specialReciter)return;
  // Let B345's native ended listener make its repeat decision first.
  Promise.resolve().then(()=>{
   if(!eligible(s)||s.generation!==g||s.exactPlaybackToken!==t||s.page!==604||!s.audioEnding||
      !a.ended||a.seeking||s.exactAyahAudio||s.specialReciter)return;
   const repeat=c._test?.b107RepeatSetting?.(), count=c._test?.b107RepeatState?.();
   if(!repeat||repeat.infinite||count?.pending||(Number(count?.completed)||0)+1<repeat.count)return;
   counts.terminal++;c.stop('quran-end');
  });
 }
 w.__BASAIR_P257_MOTION_HANDOFF__=()=>restoreManual();
 function visibility(){if(d.hidden){restoreManual();forget();clearAhead();discardPageClip();clearTap()}}
 function install(){
  const a=node(),c=engine();if(!a||!c?.state?.installed)return false;
  if(binding)return binding.a===a&&binding.c===c;
  const set=hookSource(a,c),digital=wrapDigital(c);wrapPrint(c);
  binding={a,c,set,digital};
  a.addEventListener('playing',prewarm);a.addEventListener('timeupdate',prewarm);a.addEventListener('ended',ended);a.addEventListener('emptied',cleanupAudio);
  w.addEventListener(down,pointerDown,{capture:true,passive:true});w.addEventListener(up,pointerEnd,{capture:true,passive:true});
  w.addEventListener(cancel,clearTap,{capture:true,passive:true});
  d.addEventListener('visibilitychange',visibility);w.addEventListener('resize',()=>restoreManual(),{passive:true});w.addEventListener('wheel',()=>restoreManual(),{capture:true,passive:true});w.addEventListener('touchmove',()=>restoreManual(),{capture:true,passive:true});
  return true;
 }
 w[key]=Object.freeze({install,status:()=>({installed:!!binding,...counts})});
 if(!install())d.addEventListener('DOMContentLoaded',install,{once:true});
})(window,document);

/* Visual leases only during a verified new-print start/automatic page edge.
 * B345 owns playback, exact ayah order, page order, timers and stop/repeat. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P257_CONTINUITY__)return;
 const reader=()=>d.getElementById('mushafReader'),engine=()=>w.__BASAIR_B345_SEQUENCE__,audio=()=>d.getElementById('tilawaAudio');
 const time=()=>performance.now(),readStyle=n=>w.getComputedStyle(n);
 const nativeAccessor=r=>{for(let p=Object.getPrototypeOf(r);p;p=Object.getPrototypeOf(p)){const x=Object.getOwnPropertyDescriptor(p,'scrollTop');if(x?.get&&x.set)return x}return null};
 const card=(r,p)=>r.querySelector('#b345NormalStack .r33PrintShell[data-r33-print-page="'+p+'"][data-print-edition="original"]');
 const viewNode=(c)=>c?.querySelector(':scope>.p228V4NativeSurface');
 const visible=n=>!!n?.complete&&n.naturalWidth>0&&readStyle(n).visibility==='visible'&&n.getBoundingClientRect().width>0;
 const limit=(v,max)=>Math.max(0,Math.min(max,v));
 const reduced=()=>w.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const stats={snapshots:0,starts:0,startFrames:0,startCommits:0,startTimeouts:0,edges:0,moved:0,edgeCommits:0,edgeTimeouts:0,shadeMoves:0};
 let last=null,cover=null,edge=null,live=false,sty=null,nearRaf=0;
 function route(r,s){
  const b=d.body;
  return !!r?.isConnected&&r.classList.contains('active')&&r.hasAttribute('data-p228-skin')&&r.hasAttribute('data-p233-edition')&&
   b?.classList.contains('reader-active')&&!b.classList.contains('stableDigital')&&!b.classList.contains('h25-hifz')&&
   !b.classList.contains('h90-review')&&!b.classList.contains('h100-teacher')&&(!s||s.running&&s.scaleMode==='normal'&&
   s.printEditionAtStart==='original'&&!s.specialReciter)&&!d.hidden;
 }
 function pct(){return w.__BASAIR_B330_ZOOM__?.scale?.()??100}
 function box(n){const r=n.getBoundingClientRect();return {top:r.top,left:r.left,width:r.width,height:r.height,bottom:r.bottom,right:r.right}}
 function remember(r,img){
  if(!route(r)||!img?.isConnected||engine()?.state?.running||pct()!==100)return;
  const p=Number(img.dataset.mushafPage),raster=viewNode(img.parentElement);
  if(!(p>=1&&p<=604)||!visible(raster))return;
  const v=box(r),layers=[raster,img.parentElement.querySelector(':scope>.p233EditionTrim')].filter(visible).map(im=>{
   const b=box(im),style=readStyle(im);
   return {left:b.left-v.left,top:b.top-v.top,width:b.width,height:b.height,image:im,
    fit:style.objectFit,filter:style.filter,clip:style.clipPath,mask:style.maskImage||style.webkitMaskImage,opacity:style.opacity}
  });
  if(layers.length){last={r,p,layers,w:v.width,h:v.height,background:readStyle(r).backgroundColor};stats.snapshots++}
 }
 function releaseStart(ok=false){
  const h=cover;if(!h)return;cover=null;
  if(h.raf)w.cancelAnimationFrame(h.raf);h.el.remove();if(ok)stats.startCommits++;
 }
 function startCover(r,s,p){
  const old=last;if(cover||!old||old.r!==r||old.p!==p||!route(r,s)||s.page!==p||s.starts===old.used)return;
  const v=box(r);if(Math.abs(v.width-old.w)>3||v.height<120)return;
  old.used=s.starts;
  const el=d.createElement('div');el.className='p257StartCover';el.setAttribute('aria-hidden','true');el.dataset.page=String(p);
  el.style.cssText='position:fixed!important;z-index:10!important;overflow:hidden!important;pointer-events:none!important;box-sizing:border-box!important;contain:paint!important;';
  Object.assign(el.style,{top:v.top+'px',left:v.left+'px',width:v.width+'px',height:v.height+'px',background:old.background});
  for(const l of old.layers){
   const img=l.image;if(!img.complete||!img.naturalWidth||l.width<1||l.height<1)continue;
   const n=d.createElement('canvas'),density=Math.min(2,w.devicePixelRatio||1,Math.sqrt(1250000/(l.width*l.height)));
   n.width=Math.max(1,Math.round(l.width*density));n.height=Math.max(1,Math.round(l.height*density));
   const ctx=n.getContext('2d');
   if(!ctx)continue;
   try{
    const fit=l.fit==='contain'?Math.min(n.width/img.naturalWidth,n.height/img.naturalHeight):
     l.fit==='cover'?Math.max(n.width/img.naturalWidth,n.height/img.naturalHeight):null;
    const width=fit===null?n.width:img.naturalWidth*fit,height=fit===null?n.height:img.naturalHeight*fit;
    ctx.drawImage(img,(n.width-width)/2,(n.height-height)/2,width,height);
   }catch(_){continue}
   n.style.cssText='position:absolute!important;display:block!important;transition:none!important;animation:none!important;pointer-events:none!important;max-width:none!important;max-height:none!important;';
   Object.assign(n.style,{top:l.top+'px',left:l.left+'px',width:l.width+'px',height:l.height+'px',filter:l.filter,opacity:l.opacity,clipPath:l.clip});
   if(l.mask&&l.mask!=='none'){n.style.maskImage=l.mask;n.style.maskSize='100% 100%';n.style.maskRepeat='no-repeat'}
   el.append(n);
  }
  if(!el.firstChild)return;
  // Attach to the fixed reader layer (not the replaceable native page).
  r.append(el);stats.starts++;
  const h=cover={r,s,p,g:s.generation,el,at:time(),raf:0,commit:0};
  function verify(t){
   h.raf=0;if(cover!==h)return;
   if(!route(r,s)||s.generation!==h.g||s.page!==p){releaseStart();return}
   if(t-h.at>2800){stats.startTimeouts++;releaseStart();return}
   const ready=visible(viewNode(card(r,p)));
   h.commit=ready?h.commit+1:0;
   if(h.commit>=2){releaseStart(true);return}
   stats.startFrames++;h.raf=w.requestAnimationFrame(verify);
  }
  h.raf=w.requestAnimationFrame(verify);
 }
 function releaseEdge(ok=false){
  const q=edge;if(!q)return;edge=null;
  if(q.raf)w.cancelAnimationFrame(q.raf);
  for(const n of q.held)n.classList.remove('p257OutgoingShade');
  q.incoming?.removeAttribute('data-p257-shade-pending');
  const undo=()=>{if(edge?.r===q.r)return;if(Object.getOwnPropertyDescriptor(q.r,'scrollTop')?.set!==q.set)return;
   if(q.prior)Object.defineProperty(q.r,'scrollTop',q.prior);else delete q.r.scrollTop};
  undo();if(Object.getOwnPropertyDescriptor(q.r,'scrollTop')?.set!==q.prior?.set)w.setTimeout(undo,80);
  if(ok)stats.edgeCommits++;
 }
 function pageOffset(r,c,native){return c.getBoundingClientRect().top-r.getBoundingClientRect().top+native.get.call(r)-r.clientTop}
 function enabledShade(){
  return d.documentElement.getAttribute('data-bq916-shade')!=='off'&&d.documentElement.getAttribute('data-bq945-shade')!=='off'&&
   w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.().enabled!==false;
 }
 function pulse(q,t){
  q.raf=0;if(edge!==q)return;
  const {s,r,old,gen,native}=q;
  if(!route(r,s)||!old.isConnected||s.generation!==gen||s.userScrolling||audio()?.seeking||s.page<q.p||s.page>q.next){releaseEdge();return}
  if((!q.moveAt&&t-q.at>2800)||t-q.at>8500){stats.edgeTimeouts++;releaseEdge();return}
  q.raf=w.requestAnimationFrame(v=>pulse(q,v));
  if(!enabledShade()&&q.held.length){for(const n of q.held)n.classList.remove('p257OutgoingShade');q.held=[]}
  const next=card(r,q.next);
  const incomingReady=s.audioPage===q.next&&audio()?.src!==q.source&&!s.audioEnding&&audio()?.readyState>=2;
  if(next!==q.incoming){q.incoming?.removeAttribute('data-p257-shade-pending');q.incoming=next;if(next&&!incomingReady)next.setAttribute('data-p257-shade-pending','1')}
  if(incomingReady&&q.incoming?.hasAttribute('data-p257-shade-pending')){
   q.incoming.removeAttribute('data-p257-shade-pending');
   if(enabledShade())w.__BASAIR_R93_FOLLOW_HIGHLIGHT__?.refresh?.();
  }
  if(s.page!==q.next||!next||s.paused)return;
  // Do not traverse an unloaded card. Fall back to the native already decoded
  // page if the verified decorative layer is still late after a bounded wait.
  if(!visible(viewNode(next))&&!(t-q.at>950&&visible(next.querySelector(':scope>.r33PrintImage'))))return;
  if(!q.moveAt){q.moveAt=t;q.duration=Math.min(690,Math.max(390,Math.abs(next.getBoundingClientRect().top-r.getBoundingClientRect().top)*1.7));}
  const dt=q.last?Math.min(24,Math.max(0,t-q.last)):0;q.last=t;
  q.elapsed+=dt;
  const f=Math.min(1,q.elapsed/q.duration),ease=f*f*(3-2*f);
  const oldBase=pageOffset(r,old,native),dest=pageOffset(r,next,native);
  let y=oldBase+q.local+(dest-oldBase-q.local)*ease,close=false;
  if(f>=1&&incomingReady){
   // Native playback may have advanced during the visual page move.
   // Join that valid position gradually; do not append a last-frame jump.
   const here=Math.max(dest,native.get.call(r)),target=w.__BASAIR_P258_FOLLOW__?.projected(r,s,audio(),next,native)??Number(s.lastFollowScrollTop);
   const safe=Number.isFinite(target)&&target>=dest&&target<=dest+Math.min(130,next.offsetHeight*.22)?target:dest;
   y=Math.max(here,Math.min(safe,here+Math.min(6,.255*Math.max(12,dt))));
   close=safe-y<=2;
  }
  native.set.call(r,limit(y,r.scrollHeight-r.clientHeight));stats.moved++;
  if(f>=.48&&q.held.length){for(const n of q.held)n.classList.remove('p257OutgoingShade');q.held=[];stats.shadeMoves++}
  if(f>=1&&incomingReady&&close)releaseEdge(true);
 }
 function armEdge(a0){
  const r=reader(),c=engine(),s=c?.state,a=audio();
  if(edge||a0!==a||!route(r,s)||!s||s.mode!=='audio'||s.paused||s.surfaceBusy||s.userScrolling||s.page>=604||reduced()||
     s.manualHoldPage===s.page&&time()<s.manualHoldUntil)return;
  const p=s.page,old=card(r,p);
  if(!old||!viewNode(old)?.complete||!viewNode(old)?.naturalWidth)return;
  const pref=c._test?.b107RepeatSetting?.(),rep=c._test?.b107RepeatState?.();
  if(!pref||pref.mode!=='page'||pref.infinite||rep?.pending||!s.exactAyahAudio&&(Number(rep?.completed||0)+1)<pref.count)return;
  if(s.exactAyahAudio){
   const layer=old.querySelector('.ayahHitLayer'),last=[...(layer?.querySelectorAll('.ayahHit[data-s][data-selectayah]')||[])].at(-1);
   if(last?.dataset.s!==String(s.exactAyahSurah)||last?.dataset.selectayah!==String(s.exactAyah))return;
  }
  releaseEdge();
  w.__BASAIR_P258_FOLLOW__?.release();
  w.__BASAIR_P257_MOTION_HANDOFF__?.();
  const native=nativeAccessor(r),prior=Object.getOwnPropertyDescriptor(r,'scrollTop');
  if(!native||prior&&!prior.configurable)return;
  const q={r,s,old,p,next:p+1,incoming:card(r,p+1),gen:s.generation,native,prior,source:a.src,at:time(),moveAt:0,last:0,elapsed:0,held:[],set:null,raf:0};
  q.local=native.get.call(r)-pageOffset(r,old,native);
  if(enabledShade()){
   q.held=[...old.querySelectorAll('.ayahHit.b441FollowHit,.ayahHit.bq972-shade-hold')];
   for(const n of q.held)n.classList.add('p257OutgoingShade');
  }
  q.set=function(y){
   if(edge!==q||!route(r,s)||s.generation!==q.gen||!old.isConnected||s.page<q.p||s.page>q.next||s.userScrolling){
    releaseEdge();return (prior?.set||native.set).call(this,y);
   }
   // When B345 trims preceding cards, keep the same outgoing frame in
   // screen coordinates until the first paced move. Never jump to y=0.
   if(!q.moveAt)native.set.call(r,limit(pageOffset(r,old,native)+q.local,r.scrollHeight-r.clientHeight));
  };
  try{Object.defineProperty(r,'scrollTop',{get:native.get,set:q.set,enumerable:false,configurable:true})}
  catch(_){for(const n of q.held)n.classList.remove('p257OutgoingShade');return}
  edge=q;q.incoming?.setAttribute('data-p257-shade-pending','1');stats.edges++;q.raf=w.requestAnimationFrame(t=>pulse(q,t));
 }
 function onEnd(ev){if(ev.target===audio())armEdge(ev.target)}
 function nearEnd(ev){
  const a=audio(),s=engine()?.state;
  if(ev.target!==a||nearRaf||edge||!route(reader(),s)||s.mode!=='audio'||s.audioEnding||s.paused||a.seeking||
    !Number.isFinite(a.duration)||a.duration<=0||a.duration-a.currentTime>1.25)return;
  const p=s.page,g=s.generation,src=a.src,until=time()+2100;
  function check(t){
   nearRaf=0;
   if(edge||s.page!==p||s.generation!==g||t>until||a.src!==src||a.paused&&!a.ended||a.seeking||!route(reader(),s))return;
   if(a.duration-a.currentTime<.24){armEdge(a);return}
   nearRaf=w.requestAnimationFrame(check);
  }
  nearRaf=w.requestAnimationFrame(check);
 }
 function scopesChanged(ev){
  if(ev?.type==='pointerdown'&&!ev.target?.closest?.('#mushafReader .r33PrintShell,#mushafReader [data-r33-print-page]'))return;
  releaseStart();releaseEdge();
 }
 function install(){
  const print=w.__BASAIR_PRINT_FOLLOW_100__;
  if(live||!print?.appendNormalPage)return;
  const original=print.appendNormalPage;
  print.appendNormalPage=function(p,t,stack,s){
   if(Number(p)===s?.page&&!s.normalTransitionPending&&s.lastReason?.startsWith('start-'))startCover(reader(),s,p);
   return original.apply(this,arguments);
  };
  sty=d.createElement('style');sty.textContent='#mushafReader #b345NormalStack .ayahHit.p257OutgoingShade:not(.b441FollowHit){background:rgba(24,150,126,.11)!important;box-shadow:inset 0 0 0 1.5px rgba(19,126,107,.42)!important;border-radius:7px!important;transition:none!important} #mushafReader #b345NormalStack .r33PrintShell[data-p257-shade-pending] :is(.b441FollowHit,.bq972-shade-hold,.bq963-fallback,.bq942-guide){visibility:hidden!important}';
  (d.head||d.documentElement).append(sty);
  d.addEventListener('ended',onEnd,true);d.addEventListener('timeupdate',nearEnd,true);
  w.addEventListener('pointerdown',scopesChanged,{capture:true,passive:true});w.addEventListener('wheel',scopesChanged,{capture:true,passive:true});w.addEventListener('touchmove',scopesChanged,{capture:true,passive:true});w.addEventListener('resize',scopesChanged,{passive:true});
  w.addEventListener('pagehide',scopesChanged);d.addEventListener('visibilitychange',()=>{if(d.hidden)scopesChanged()});
  live=true;
 }
 w.__BASAIR_P257_CONTINUITY__=Object.freeze({remember,stopMotion:()=>{releaseStart();releaseEdge()},status:()=>({...stats,live,cover:cover?.p??null,edge:edge?.p??null})});
 install();if(!live)d.addEventListener('DOMContentLoaded',install,{once:true});
})(window,document);

/* Stable viewport and verified highlight for the new normal print.
 * Stock controls, page identity, media and recitation sequence remain B345's. */
(function(w,d){
'use strict';
const key='__BASAIR_P258_FOLLOW__';if(w[key])return;
const r0=()=>d.getElementById('mushafReader'),ctl=()=>w.__BASAIR_B345_SEQUENCE__,a0=()=>d.getElementById('tilawaAudio');
const ct=(r,p)=>r?.querySelector('#b345NormalStack>.r33PrintShell[data-r33-print-page="'+p+'"][data-b345-ready="1"]');
const now=()=>performance.now(),lohi=(v,l,h)=>Math.max(l,Math.min(h,v)),id=n=>n.dataset.s+':'+n.dataset.selectayah;
let motion=null,shine=null,raf=0,blocked=0,on=false,freeze=null;
const stats={steps:0,peak:0,shade:0,shadeHolds:0,stops:0,stopPage:0,restores:0};
function localized(r){return r?.isConnected&&r.classList.contains('active')&&r.hasAttribute('data-p228-skin')&&r.hasAttribute('data-p233-edition')&&d.body.classList.contains('reader-active')&&!d.body.classList.contains('stableDigital')}
function active(r,s){return localized(r)&&s?.running&&s.mode==='audio'&&s.scaleMode==='normal'&&s.printEditionAtStart==='original'&&!s.specialReciter&&!d.hidden}
function access(r){for(let p=Object.getPrototypeOf(r);p;p=Object.getPrototypeOf(p)){const x=Object.getOwnPropertyDescriptor(p,'scrollTop');if(x?.get&&x.set)return x}return null}
function unlease(){
 const q=motion;if(!q)return;motion=null;
 const put=()=>{if(motion?.r===q.r||Object.getOwnPropertyDescriptor(q.r,'scrollTop')?.set!==q.set)return;
  if(q.prior)Object.defineProperty(q.r,'scrollTop',q.prior);else delete q.r.scrollTop;};
 put();w.setTimeout(put,82);
}
function lease(r,s,card){
 const native=access(r),prior=Object.getOwnPropertyDescriptor(r,'scrollTop');
 if(!native||prior&&!prior.configurable)return null;
 const q={r,s,card,native,prior,p:s.page,g:s.generation,y:native.get.call(r),t:0,v:0,phase:0,source:'',set:null};
 q.set=function(v){
  if(motion===q&&active(r,s)&&s.page===q.p&&s.generation===q.g&&!s.exactAyahAudio&&!s.userScrolling)return;
  if(motion===q)unlease();(prior?.set||native.set).call(r,v);
 };
 try{Object.defineProperty(r,'scrollTop',{configurable:true,enumerable:native.enumerable,get:native.get,set:q.set})}catch(_){return null}
 motion=q;return q;
}
function clearShade(){
 if(!shine)return;
 for(const n of shine.nodes)n.remove();
 shine.r.removeAttribute('data-p258-shade');
 shine=null;
}
function shadeAllowed(){
 const root=d.documentElement;
 return root.getAttribute('data-bq916-shade')!=='off'&&root.getAttribute('data-bq945-shade')!=='off'&&
 !d.body.classList.contains('bq942-guide-off')&&w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.().enabled!==false;
}
function shadeUpdate(r,s,a,card,t){
 if(!shadeAllowed()||!card){clearShade();return}
 const previous=shine;
 // While a recording is being replaced keep the last acknowledged native
 // shade. The entering page may not borrow the previous recording's clock.
 if(s.audioEnding||a.seeking||a.ended||a.readyState<2){
  if(previous?.r===r&&previous.card?.isConnected){stats.shadeHolds++;return}
  clearShade();return;
 }
 if(previous?.r===r&&previous.card===card&&previous.g===s.generation&&previous.at+50>t)return;
 let nodes=[];
 if(s.exactAyahAudio){
  if(s.exactAyahPage!==s.page)return;
  nodes=[...card.querySelectorAll('.ayahHit[data-s="'+s.exactAyahSurah+'"][data-selectayah="'+s.exactAyah+'"]')];
 }else{
  const candidates=[...card.querySelectorAll('.ayahHit.b441FollowHit[data-s][data-selectayah]')];
  if(candidates.length){
   const stamp=id(candidates[0]);if(candidates.every(n=>id(n)===stamp))nodes=candidates;
  }
 }
 if(previous)previous.at=t;
 if(!nodes.length){
  // Native hit layers can be rebound between paint frames.
  if(previous?.r===r&&previous.card===card&&previous.nodes.some(n=>n.isConnected)){stats.shadeHolds++;return}
  clearShade();return;
 }
 const stamp=id(nodes[0]),row=card.getBoundingClientRect();
 if(!(row.width>0&&row.height>0))return;
 const rects=nodes.map(n=>n.getBoundingClientRect()).filter(b=>b.width>1&&b.height>1);
 if(!rects.length)return;
 const positions=rects.map(b=>[(b.left-row.left)/row.width,(b.top-row.top)/row.height,b.width/row.width,b.height/row.height]);
 const order=positions.map(a=>a.map(v=>Math.round(v*800)).join(',')).join(';');
 if(previous?.card===card&&previous.stamp===stamp&&previous.order===order)return;
 const made=[],[ss,aa]=stamp.split(':');
 for(const [x,y,wid,h] of positions){
  const n=d.createElement('i');n.className='p258SteadyShade';n.dataset.s=ss;n.dataset.selectayah=aa;n.setAttribute('aria-hidden','true');
  Object.assign(n.style,{left:x*100+'%',top:y*100+'%',width:wid*100+'%',height:h*100+'%'});
  made.push(n);
 }
 if(!made.length)return;
 // Use the already verified hit rectangles. The new layer is inert and
 // survives an asynchronous rebinding of the tapped/native hit nodes.
 for(const n of previous?.nodes||[])n.remove();
 const f=d.createDocumentFragment();for(const n of made)f.append(n);card.append(f);
 r.setAttribute('data-p258-shade','1');shine={r,card,g:s.generation,stamp,order,nodes:made,at:t};stats.shade++;
}
function projected(r,s,a,card,native,phase){
 if(!card||!Number.isFinite(a?.duration)||a.duration<=0)return null;
 const here=native.get.call(r),view=r.getBoundingClientRect(),row=card.getBoundingClientRect();
 const base=row.top-view.top+here-r.clientTop,next=ct(r,s.page+1);
 const max=next?r.scrollHeight-r.clientHeight:Math.max(base,base+row.height-r.clientHeight);
 const f=Number.isFinite(phase)?phase:lohi(a.currentTime/a.duration,0,1);
 const safeSpan=Math.max(0,row.height-Math.min(r.clientHeight*.16,row.height*.22));
 const lead=Math.min(28,r.clientHeight*.043)*Math.min(1,f*15);
 return lohi(base+safeSpan*f-lead,0,Math.max(0,max));
}
function animate(t){
 raf=0;
 const r=r0(),s=ctl()?.state,a=a0();
 if(!active(r,s)||!a){unlease();clearShade();return}
 raf=w.requestAnimationFrame(animate);
 const card=ct(r,s.page);
 shadeUpdate(r,s,a,card,t);
 const edge=w.__BASAIR_P257_CONTINUITY__?.status()?.edge;
 if(!card||s.surfaceBusy||s.exactAyahAudio||s.userScrolling||t<blocked||s.manualHoldPage===s.page&&t<s.manualHoldUntil||
    edge!=null||w.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
  unlease();return;
 }
 if(motion&&(motion.p!==s.page||motion.g!==s.generation||motion.card!==card))unlease();
 const q=motion||lease(r,s,card);if(!q)return;
 const dt=q.t?lohi(t-q.t,4,22):16;q.t=t;
 if(s.paused||s.audioEnding||a.seeking||a.paused||a.ended||a.readyState<2||!Number.isFinite(a.duration)||a.duration<=0){q.v=0;return}
 const src=a.currentSrc||a.src;
 if(q.source!==src){q.source=src;q.phase=0;}
 const here=q.native.get.call(r);
 const phase=lohi(a.currentTime/a.duration,0,1);
 // In a full-page recording only the media's progress is exact. Keep
 // enough of the current page visible up to the separately paced page edge.
 q.phase=Math.max(q.phase,phase);
 let wanted=projected(r,s,a,card,q.native,q.phase);
 if(shine?.card===card&&shine.nodes.length){
  const key=id(shine.nodes[0]);
  if(q.shadeKey!==key){q.shadeKey=key;q.shadeHeldAt=0;}
  const bottom=Math.max(...shine.nodes.filter(n=>n.isConnected).map(n=>n.getBoundingClientRect().bottom));
  if(Number.isFinite(bottom)){
   const rail=here+Math.max(0,bottom-r.getBoundingClientRect().top-6);
   if(wanted>rail){if(!q.shadeHeldAt)q.shadeHeldAt=t;if(t-q.shadeHeldAt<520)wanted=rail;}
  }
 }
 let diff=wanted-q.y;
 if(Math.abs(here-q.y)>7){q.y=here;q.v=0;diff=wanted-here;}
 const speed=Math.min(.29,Math.max(.035,Math.abs(diff)*.0035));
 if(diff<=.35){q.v=0;return}
 q.v=Math.min(speed,q.v+.0028*dt);
 const before=here;q.y+=Math.min(diff,q.v*dt);
 q.native.set.call(r,q.y);
 const step=Math.abs(q.native.get.call(r)-before);if(step>0){stats.steps++;stats.peak=Math.max(stats.peak,step)}
}
function kick(){if(!raf&&active(r0(),ctl()?.state))raf=w.requestAnimationFrame(animate)}
function gesture(ev){
 if(!ev.target?.closest?.('#mushafReader')||ev.target.closest('button,input,select,a'))return;
 blocked=now()+(ev.type==='pointerdown'?320:1050);unlease();
}
function pick(r,p){
 const v=r.getBoundingClientRect(),dock=d.getElementById('mushafDock')?.getBoundingClientRect();
 const bottom=dock?.top>v.top+100?Math.min(v.bottom,dock.top):v.bottom;
 const rows=[...r.querySelectorAll('#b345NormalStack>.r33PrintShell[data-b345-ready="1"][data-print-edition="original"]')].map(n=>{
  const b=n.getBoundingClientRect(),im=n.querySelector(':scope>.p228V4NativeSurface');
  return {el:n,p:+n.dataset.r33PrintPage,top:b.top-v.top,visible:Math.max(0,Math.min(b.bottom,bottom)-Math.max(b.top,v.top)),ready:im?.complete&&im.naturalWidth};
 }).filter(x=>x.visible>2&&x.ready).sort((a,b)=>b.visible-a.visible);
 if(!rows.length)return null;
 const exact=rows.find(x=>x.p===p);
 return exact&&rows[0].visible-exact.visible<42?exact:rows[0];
}
function prepareFreeze(print,orig,r,c,p,edition,args){
 const s=c?.state;
 const shot=pick(r,p),native=access(r);
 if(!shot||!native)return orig.apply(print,args);
 unlease();clearShade();w.__BASAIR_P257_CONTINUITY__?.stopMotion?.();
 w.__BASAIR_P257_MOTION_HANDOFF__?.();
 const result=orig.call(print,shot.p,edition);
 if(result===false)return false;
 if(s)s.page=shot.p;
 // Do not repaint the original start page. R33's current mounted stack,
 // title and saved location all use the same visible card.
 const commit=()=>{
  if(s?.running||!print.frozenActive()||!shot.el.isConnected||!localized(r))return;
  const y=native.get.call(r)+shot.el.getBoundingClientRect().top-r.getBoundingClientRect().top-shot.top;
  if(Math.abs(y-native.get.call(r))>.7){native.set.call(r,y);stats.restores++}
  w.currentPage=shot.p;w.readerMode='page';w.pageBusy=false;
  try{w.localStorage.setItem('basair:lastPage',String(shot.p));const n=d.getElementById('readerPageInput');if(n)n.value=shot.p}catch(_){}
 };
 try{if(shot.p!==Number(p))w.setPageChrome?.(shot.p,[])}catch(_){}
 freeze={r,p:shot.p};stats.stops++;stats.stopPage=shot.p;
 commit();
 w.requestAnimationFrame(()=>{if(freeze?.r===r&&freeze.p===shot.p)commit()});
 return result;
}
function install(){
 if(on)return;
 const print=w.__BASAIR_PRINT_FOLLOW_100__;
 if(!print||typeof print.appendNormalPage!=='function'||typeof print.freezeAfterStop!=='function')return;
 const orig=print.freezeAfterStop,append=print.appendNormalPage,thaw=print.thawStatic;
 if(typeof thaw==='function')print.thawStatic=function(){
  const r=r0(),s=ctl()?.state,ev=w.event;
  const arrow=ev?.target?.closest?.('#prevPage,#nextPage');
  const leaving=!!arrow&&localized(r)&&!s?.running&&print.frozenActive();
  const p=Number(freeze?.p||s?.page||w.currentPage),direction=arrow?.id==='prevPage'?1:-1;
  const out=thaw.apply(this,arguments);freeze=null;
  if(leaving&&p>=1&&p<=604&&p+direction>=1&&p+direction<=604){
   // On a frozen print the legacy capture handler can consume the arrow
   // while thawing. Let its normal click run first, then route the same
   // explicit arrow only if the page still has not changed.
   w.setTimeout(()=>{
    const input=d.getElementById('readerPageInput');
    if((!s||!s.running)&&localized(r)&&Number(w.currentPage)===p&&Number(input?.value)===p&&!print.frozenActive())w.openPage?.(p+direction);
   },ev.type==='click'?0:350);
  }
  return out;
 };
 print.freezeAfterStop=function(p,k){
  const r=r0();
  if(!localized(r)||k!=='original')return orig.apply(this,arguments);
  return prepareFreeze(this,orig,r,ctl(),p,k,arguments);
 };
 print.appendNormalPage=function(){
  const out=append.apply(this,arguments);freeze=null;kick();return out;
 };
 const css=d.createElement('style');css.textContent=`
 #mushafReader[data-p258-shade] #b345NormalStack .r33PrintShell :is(.ayahHit.b441FollowHit,.ayahHit.bq972-shade-hold,.ayahHit.bq968-selected-ayah,.p257OutgoingShade):not(.p258SteadyShade) {
 background:transparent!important;box-shadow:none!important;outline:none!important;transition:none!important}
 #mushafReader[data-p258-shade] #b345NormalStack .r33PrintShell :is(.bq963-fallback,.bq942-guide){opacity:0!important}
 html:not([data-bq916-shade="off"]):not([data-bq945-shade="off"]) body.reader-active:not(.bq942-guide-off)
 #mushafReader[data-p258-shade] #b345NormalStack .r33PrintShell>.p258SteadyShade {
 position:absolute!important;display:block!important;z-index:7!important;pointer-events:none!important;
 background:rgba(var(--bq942-rgb,24,150,126),var(--bq942-strength,.18))!important;box-shadow:inset 0 0 0 1.5px rgba(var(--bq942-rgb,19,126,107),.48)!important;
 border-radius:6px!important;transition:none!important;visibility:visible!important}
 `;
 (d.head||d.documentElement).append(css);
 for(const e of ['playing','timeupdate','loadedmetadata','seeked'])d.addEventListener(e,ev=>{if(ev.target===a0())kick()},true);
 for(const e of ['pointerdown','touchmove','wheel'])w.addEventListener(e,gesture,{capture:true,passive:true});
 w.addEventListener('resize',()=>{unlease();clearShade();},{passive:true});
 w.addEventListener('pagehide',()=>{unlease();clearShade()});
 on=true;
}
w[key]=Object.freeze({release:unlease,projected,beforeRetarget:()=>{unlease();blocked=now()+130},status:()=>({...stats,motion:motion?.p??null,highlight:shine?.nodes[0]?id(shine.nodes[0]):null,on})});
install();if(!on)d.addEventListener('DOMContentLoaded',install,{once:true});
})(window,document);
