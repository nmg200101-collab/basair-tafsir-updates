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

