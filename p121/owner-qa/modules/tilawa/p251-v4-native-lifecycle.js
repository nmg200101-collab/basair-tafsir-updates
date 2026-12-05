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
  const staticReader=c?.r.classList.contains('active')&&
   d.body.classList.contains('reader-active')&&!d.body.classList.contains('reader-continuous')&&
   !w.__BASAIR_B345_SEQUENCE__?.state?.running&&!w.__BASAIR_P213_FOLLOW__?.status()&&
   !d.hidden;
  surface.handoff?.(staticReader?c.r:null,current,p);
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
 const stats={samples:0,leases:0,capped:0,released:0,paintGaps:0,recovered:0,foreign:0,sharedPulses:0,exact:0,approximate:0,glideFrames:0,backwardFiltered:0,exactHeldWrites:0,exactHandoffs:0};
 let exactHold=null,lease=null,raf=0,retry=0,manualUntil=0,lastSampleAt=-Infinity,installed=true;
 const el=k=>d.getElementById(k);
 const state=()=>w.__BASAIR_B345_SEQUENCE__?.state;
 const now=()=>w.performance?.now?.()??Date.now();
 function owner(r,s){
  const b=d.body;
  if(!r?.isConnected||!b?.classList.contains('reader-active')||excluded.some(k=>b.classList.contains(k)))return '';
  if(b.classList.contains('stableDigital')){
   let font=b.getAttribute('data-rc19-font')||'';try{if(!font)font=w.localStorage.getItem('stableFont')||''}catch(_){}
   if(!font||font==='original')return '';
   if(s?.scaleMode==='zoom')return r.id==='b274LargeTextHost'&&r.getAttribute('data-b345-scroll-owner')==='host'?'digital:zoom:'+font:'';
   return r.id==='mushafReader'&&r.classList.contains('active')?'digital:normal:'+font:'';
  }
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
     q.generation!==s.generation||q.page!==s.page||q.owner!==owner(r,s)||!q.card.isConnected||now()>h.until){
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
  if(owner(r,s).startsWith('digital:')){
   const digital=paintedHit(card,'.b441FollowAyah[data-s][data-selectayah]',exact);
   if(digital)return {...digital,marker:'digital-hit'};
   const word=paintedHit(card,'.b441FollowWord[data-s][data-selectayah]',exact);
   return word?{...word,marker:'digital-word'}:null;
  }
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
  exactHold=null;if(!lease)return;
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
    stamp(s)===q.ayah&&q.card.isConnected&&q.source===(a.currentSrc||a.src);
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
     if(!q.node.isConnected||q.node.hidden||!q.node.classList.contains(liveMark[q.marker])){
      // Native R95 removes the old mark before acknowledging the next one.
      // Keep the known ceiling across a short same-page paint gap rather
      // than accepting an unbounded full-page clock write mid-handoff.
      if(!painting(q)){disarm();return base.set.call(this,request)}
      queue();
     }
     const wanted=Number(request),current=Number(base.get.call(this));
     if(Number.isFinite(wanted)&&Number.isFinite(current)&&current-q.ceiling<=recoverWindow){
      const ceiling=Math.max(q.ceiling,current-recoverStep);
      if(wanted>ceiling+.2){if(ceiling<current)stats.recovered++;stats.capped++;}
      const dest=Math.min(wanted,ceiling);
      if(ceiling<current-.5){resetGlide();return base.set.call(this,dest)}
      if(glide.active&&dest<current-12)resetGlide();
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
   if(same(old,r,s,a)&&old.card===card&&painting(old))return;
   disarm();return
  }
  if(!Number.isFinite(view.top)||view.height<80||band.bottom-band.top>view.height-inset*2){disarm();return}
  const padTop=view.top+(r.clientTop||0)+inset;
  const gap=band.top-padTop;
  if(gap>(old?.card===card?release:engage)||gap<-recoverWindow||band.top>view.bottom){disarm();clear(r);return}
  stats.samples++;
  if(old&&old.r!==r)disarm();
  if(!arm(r,(bridge==='incoming'||same(old,r,s,a))&&old?.card===card)){
   disarm();
   // A pre-existing P970 pulse lasts 64 ms. Try once after that pulse
   // without stacking on top of or disabling its own native guard.
   if(!retry&&!fromRetry)retry=w.setTimeout(()=>{retry=0;sample(true)},80);
   return
  }
  const ceiling=Math.max(0,Math.floor(Number(r.scrollTop)+gap));
  if(!Number.isFinite(ceiling)){disarm();return}
  // A genuine painted band moved down and removed a ceiling that held
  // the reader. Pace only that release, leaving P250's other writes alone.
  if(same(old,r,s,a)&&old.card===card&&ceiling-old.ceiling>catchUp&&Number(r.scrollTop)<=old.ceiling+2&&
     Number(s.lastFollowScrollTop)>Number(r.scrollTop)+catchUp){
   glide.active=true;
   if(glide.r!==r){glide.r=r;glide.pos=Number(r.scrollTop);glide.at=now()-16;}
  }
  if(bridge==='incoming'){
   exactHold=null;resetGlide();glide.active=true;
   glide.r=r;glide.pos=Number(r.scrollTop);glide.at=now()-16;stats.exactHandoffs++;
  }
  lease={r,s,audio:a,card,owner:owner(r,s),page:s.page,ayah:stamp(s),generation:s.generation,source:a.currentSrc||a.src,ceiling,kind:band.kind,node:band.node,marker:band.marker};
  stats[band.kind]++;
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
