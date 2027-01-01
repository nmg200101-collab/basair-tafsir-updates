/* Basair local edition storage. Derived pages are tied to a verified signed source and
 * written only after their native renderer has accepted both source and decoration. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P244_OFFLINE__)return;
 const NAME='basair:p244:offline-edition:v1',RENDER='render',STATUS='status',KEY='p243-generic-green-v1';
 let dbPromise=null,sourceDbPromise=null,queued=0,currentStatus,checkEpoch=0,lastProbe='';
 let localCheck=null,reads=0,writes=0,failed=0,sourceRepairs=0,permissionsRequested=false;
 const jobs=new Map(),confirmed=new Map(),retries=new Map(),verified=new WeakMap(),artJobs=new Map();
 // Derived art is a recreatable cache, never the user's downloaded source
 // pages. Keep recent verified PNGs within explicit disk and memory budgets.
 const MEM_ROWS=8,MEM_BYTES=12*1024*1024,DISK_ROWS=48,DISK_BYTES=40*1024*1024,MAX_PNG_BYTES=3000000,BULK_MAX_BYTES=604*MAX_PNG_BYTES,BULK_FALLBACK_BYTES=768*1024*1024,STORAGE_RESERVE=64*1024*1024,LRU='p426-render-lru:v1';
 // Persistent selected-palette preparation is opt-in through the user's
 // approved automatic preparation policy. Never duplicate orientation art.
 function bulkPalette(){try{const p=w.localStorage.getItem('basair:p429:prep-palette');return /^(green|blue|brown)$/.test(p)?p:null}catch(_){return null}}
 let activeBulkKeys=null,activeBulkPalette=null;
 function selectPreparationKeys(p,keys){const set=new Set(keys.map(version));if(activeBulkPalette!==p||!activeBulkKeys||set.size!==activeBulkKeys.size||[...set].some(k=>!activeBulkKeys.has(k))){activeBulkPalette=p;activeBulkKeys=set;capacityProbe=null;cacheStats.bulkBytes=null}}
 function bulkKey(k,p){return !!p&&(activeBulkKeys&&activeBulkPalette===p?activeBulkKeys.has(k.startsWith(KEY+'|')?k:version(k)):k.includes(':'+p+'|'))}
 const receiptKey=k=>'p454:render-proof:'+version(k);
 function commitRendered(k,blob,hash,at){
  return db().then(x=>new Promise((resolve,reject)=>{
   let t;try{t=x.transaction([RENDER,STATUS],'readwrite',{durability:'strict'})}catch(_){t=x.transaction([RENDER,STATUS],'readwrite')}
   t.objectStore(RENDER).put({blob,sha256:hash,at},version(k));
   t.objectStore(STATUS).put({size:blob.size,sha256:hash,at},receiptKey(k));
   t.oncomplete=()=>resolve(true);t.onerror=t.onabort=()=>reject(t.error||Error('render commit failed'));
  }))
 }
 function removeRendered(k){return db().then(x=>new Promise((resolve,reject)=>{
  const t=x.transaction([RENDER,STATUS],'readwrite');t.objectStore(RENDER).delete(version(k));t.objectStore(STATUS).delete(receiptKey(k));
  t.oncomplete=resolve;t.onerror=t.onabort=()=>reject(t.error);
 }))}
 const readJobs=new Map(),renderCache=new Map(),renderWork=new Map(),nativeReads=new Map(),sourceJobs=new Map(),sourceCache=new Map(),touches=new Map();
 let renderBytes=0,sourceBytes=0,maintenanceTimer=0,maintenanceJob=null,maintenanceAgain=false;
 const cacheStats={memoryHits:0,joinedReads:0,joinedRenders:0,sourceHits:0,sourceRequests:0,sourceJoined:0,duplicateWrites:0,resumeSkips:0,evicted:0,diskRows:null,diskBytes:null,bulkBytes:null,bulkRows:0,bulkPalette:null,storageBlocked:false};
 const E=id=>d.getElementById(id);
 function sha(b){
  if(!(b instanceof Blob))return Promise.reject(Error('invalid blob'));
  let job=verified.get(b);
  if(!job){job=(async()=>Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await b.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join(''))();verified.set(b,job);job.catch(()=>{if(verified.get(b)===job)verified.delete(b)})}
  return job
 }
 const hex=h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h);
 function db(){
  if(!w.indexedDB||!w.crypto?.subtle)return Promise.reject(Error('storage unavailable'));
  if(dbPromise)return dbPromise;
  dbPromise=new Promise((resolve,reject)=>{
   const q=w.indexedDB.open(NAME,1);
   q.onupgradeneeded=()=>{q.result.createObjectStore(RENDER);q.result.createObjectStore(STATUS)};
   q.onsuccess=()=>{const x=q.result;x.onversionchange=()=>{x.close();dbPromise=null};resolve(x)};
   q.onerror=()=>reject(q.error||Error('storage unavailable'));
   q.onblocked=()=>reject(Error('storage busy'))
  }).catch(e=>{dbPromise=null;throw e});
  return dbPromise
 }
 function sourceDb(){
  if(!w.indexedDB||!w.crypto?.subtle)return Promise.reject(Error('storage unavailable'));
  // V695's renderer uses this exact native store. Its helper functions are private.
  if(sourceDbPromise)return sourceDbPromise;
  sourceDbPromise=new Promise((resolve,reject)=>{
   const q=w.indexedDB.open('basair-mushaf-pack-v2-original',1);
   q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('pages'))q.result.createObjectStore('pages')};
   q.onsuccess=()=>{const x=q.result;x.onversionchange=()=>{x.close();sourceDbPromise=null};resolve(x)};
   q.onerror=()=>reject(q.error||Error('source-storage-unavailable'));
   q.onblocked=()=>reject(Error('source-storage-busy'));
  }).catch(e=>{sourceDbPromise=null;throw e});
  return sourceDbPromise
 }
 async function transaction(table,mode,operation){
  const x=await (table==='pages'?sourceDb():db());
  return new Promise((resolve,reject)=>{
   let t;
   try{t=mode==='readwrite'?x.transaction(table,mode,{durability:'strict'}):x.transaction(table,mode)}catch(_){t=x.transaction(table,mode)}
   const q=operation(t.objectStore(table));let value;
   q.onsuccess=()=>{value=q.result};
   q.onerror=()=>reject(q.error||Error('storage unavailable'));
   t.oncomplete=()=>resolve(value);
   t.onabort=t.onerror=()=>reject(t.error||Error('storage unavailable'))
  })
 }
 function version(k){return KEY+'|'+k}
 function validKey(k){return typeof k==='string'&&k.length>2&&k.length<=270}
 function cacheKey(page,palette,sourceHash,assetHash){
  const composer=w.__BASAIR_P228_V4_COMPOSER__,recipe=composer?.revisionFor?.(page)||(typeof composer?.REVISION==='string'?composer.REVISION:(composer?.revision||'p243-generic-green'));
  return recipe+'|'+page+':'+palette+'|'+sourceHash+'|'+assetHash
 }
 function touch(k){
  const id=version(k);touches.delete(id);touches.set(id,Date.now());if(touches.size>128)touches.delete(touches.keys().next().value);
  scheduleMaintenance()
 }
 function remember(k,row){
  const old=renderCache.get(k);if(old){renderBytes-=old.blob.size;renderCache.delete(k)}
  renderCache.set(k,row);renderBytes+=row.blob.size;
  while(renderCache.size>MEM_ROWS||renderBytes>MEM_BYTES){const first=renderCache.keys().next().value,q=renderCache.get(first);renderCache.delete(first);renderBytes-=q.blob.size}
  return row
 }
 function evictMemory(k){const q=renderCache.get(k);if(q){renderBytes-=q.blob.size;renderCache.delete(k)}}
 function safeRow(row){return row?.blob instanceof Blob&&row.blob.type==='image/png'&&row.blob.size>0&&row.blob.size<=3000000&&hex(row.sha256)}
 function scheduleMaintenance(){
  if(maintenanceJob){maintenanceAgain=true;return}
  if(maintenanceTimer)return;
  maintenanceTimer=w.setTimeout(()=>{maintenanceTimer=0;maintain().catch(()=>{})},bulkPalette()?120000:1800)
 }
 async function maintain(){
  if(maintenanceJob)return maintenanceJob;
  const job=(async()=>{
   const x=await db();
   return new Promise((resolve,reject)=>{
    const palette=bulkPalette(),removed=[];const t=x.transaction([RENDER,STATUS],'readwrite'),render=t.objectStore(RENDER),meta=t.objectStore(STATUS),q=meta.get(LRU);
    q.onerror=()=>reject(q.error);t.onerror=t.onabort=()=>reject(t.error);t.oncomplete=()=>{for(const k of removed)w.dispatchEvent(new CustomEvent('basair-p429-evict',{detail:k}));resolve()};
    q.onsuccess=()=>{
     const old=new Map(Array.isArray(q.result)?q.result.filter(r=>Array.isArray(r)&&typeof r[0]==='string'&&Number.isFinite(r[1])):[]);
     const rows=[],cursor=render.openCursor();
     cursor.onerror=()=>reject(cursor.error);
     cursor.onsuccess=()=>{
      const c=cursor.result;
      if(c){
       // Do not touch unknown namespaces or any user/source data store.
       if(typeof c.key==='string'&&c.key.startsWith(KEY+'|')){
        if(!safeRow(c.value)){c.delete();meta.delete('p454:render-proof:'+c.key);removed.push(c.key.slice(KEY.length+1));evictMemory(c.key.slice(KEY.length+1));cacheStats.evicted++}
        else rows.push({key:c.key,bytes:c.value.blob.size,at:Math.max(old.get(c.key)||0,touches.get(c.key)||0,Number(c.value.at)||0)})
       }
       c.continue();return
      }
      rows.sort((a,b)=>Number(bulkKey(b.key,palette))-Number(bulkKey(a.key,palette))||b.at-a.at);let bytes=0,bulkBytes=0,bulkCount=0,regularCount=0;const kept=[];
      for(const r of rows){
       const bulk=bulkKey(r.key,palette),fits=bulk?bulkCount<604:regularCount<DISK_ROWS&&bytes-bulkBytes+r.bytes<=DISK_BYTES;
       if(fits){kept.push([r.key,r.at]);bytes+=r.bytes;if(bulk){bulkCount++;bulkBytes+=r.bytes}else regularCount++}
       else{render.delete(r.key);meta.delete('p454:render-proof:'+r.key);removed.push(r.key.slice(KEY.length+1));touches.delete(r.key);evictMemory(r.key.slice(KEY.length+1));cacheStats.evicted++}
      }
      meta.put(kept,LRU);cacheStats.diskRows=kept.length;cacheStats.diskBytes=bytes;cacheStats.bulkBytes=bulkBytes;cacheStats.bulkRows=bulkCount;cacheStats.bulkPalette=palette;
     }
    }
   })
  })();
  maintenanceJob=job;
  try{return await job}finally{if(maintenanceJob===job)maintenanceJob=null;if(maintenanceAgain){maintenanceAgain=false;scheduleMaintenance()}}
 }
 // A selected-palette atlas has at most 604 verified PNGs (max 3 MB each).
 // Existing committed rows are retained even when available quota shrinks.
 // Compute additional budget from origin quota minus all origin usage and
 // reserve; unknown quota uses the prior conservative 768 MiB ceiling.
 function preparationBudget(retained,estimate,remaining=604,batch=2){
  retained=Math.max(0,Number(retained)||0);
  const measured=Number.isFinite(estimate?.quota)&&Number.isFinite(estimate?.usage)&&estimate.quota>=0&&estimate.usage>=0;
  const free=measured?Math.max(0,estimate.quota-estimate.usage-STORAGE_RESERVE):Math.max(0,BULK_FALLBACK_BYTES-retained);
  const limit=Math.min(BULK_MAX_BYTES,retained+free),required=Math.min(remaining,batch)*MAX_PNG_BYTES;
  return {retained,limit,remainingBytes:Math.max(0,limit-retained),required,measured,ok:required===0||limit-retained>=required};
 }
 let capacityProbe=null;
 async function preparationCapacity(remaining,batch=2){
  const palette=bulkPalette();
  if(cacheStats.bulkBytes==null||cacheStats.bulkPalette!==palette)await maintain();
  const retained=cacheStats.bulkBytes||0,now=Date.now();
  if(!capacityProbe||capacityProbe.palette!==palette||now-capacityProbe.at>=5000||retained<capacityProbe.retained){
   const estimate=await w.navigator.storage?.estimate?.().catch(()=>null);
   capacityProbe={at:now,palette,retained,estimate}
  }
  const old=capacityProbe.estimate,estimate=old&&{quota:old.quota,usage:old.usage+Math.max(0,retained-capacityProbe.retained)};
  const q=preparationBudget(retained,estimate,remaining,batch);
  return {...q,ok:q.ok&&!cacheStats.storageBlocked}
 }
 function resetPreparationStorage(){cacheStats.storageBlocked=false;capacityProbe=null}
 async function get(k){
  if(!validKey(k))return null;
  if(renderCache.has(k)){cacheStats.memoryHits++;const row=remember(k,renderCache.get(k));touch(k);return row}
  if(readJobs.has(k)){cacheStats.joinedReads++;return readJobs.get(k)}
  const job=(async()=>{
   try{
    const row=await transaction(RENDER,'readonly',s=>s.get(version(k)));
    if(!row)return null;
    if(!safeRow(row)||await sha(row.blob)!==row.sha256){
     await removeRendered(k);w.dispatchEvent(new CustomEvent('basair-p429-evict',{detail:k}));return null
    }
    reads++;touch(k);return remember(k,{blob:row.blob,asset:{status:'reviewed',sha256:row.sha256},committed:true})
   }catch(_){failed++;return null}
  })().finally(()=>{if(readJobs.get(k)===job)readJobs.delete(k)});
  readJobs.set(k,job);return job
 }
 async function put(k,blob,hash){
  if(!(blob instanceof Blob)||blob.type!=='image/png'||blob.size>3000000||!hex(hash))return false;
  try{
   if(await sha(blob)!==hash)return false;
   const prior=renderCache.get(k)||await get(k);
   if(prior?.asset.sha256===hash){cacheStats.duplicateWrites++;touch(k);return true}
   const at=Date.now();await commitRendered(k,blob,hash,at);
   writes++;if(cacheStats.bulkBytes!=null&&cacheStats.bulkPalette===bulkPalette()&&bulkKey(k,cacheStats.bulkPalette)){
    cacheStats.bulkBytes+=blob.size-(prior?.blob?.size||0);if(!prior)cacheStats.bulkRows++;
   }remember(k,{blob,asset:{status:'reviewed',sha256:hash},committed:true});touch(k);return true
  }catch(err){if(err?.name==='QuotaExceededError'){cacheStats.storageBlocked=true}failed++;return false}
 }
 // Only callers using the signed source/template composer may persist.
 function saveRendered(key,blob,hash){
  requestPersistence();if(!validKey(key)||!hex(hash)||!(blob instanceof Blob))return Promise.resolve(false);
  const prior=artJobs.get(key);
  if(prior?.hash===hash)return prior.job;
  const job=put(key,blob,hash).finally(()=>{if(artJobs.get(key)?.job===job)artJobs.delete(key)});
  artJobs.set(key,{hash,job});return job;
 }
 // Portrait and landscape may prepare the same signed recipe concurrently.
 // Join only that exact key; failed/abandoned work is never cached.
 function coalesceRender(key,work){
  if(!validKey(key)||typeof work!=='function')return Promise.resolve(null);
  if(renderWork.has(key)){cacheStats.joinedRenders++;return renderWork.get(key)}
  const job=Promise.resolve().then(work).finally(()=>{if(renderWork.get(key)===job)renderWork.delete(key)});
  renderWork.set(key,job);return job
 }
 // A blob URL identifies immutable bytes within this document. Reuse that
 // verified source across compose, mount and save, but never retain mutable
 // HTTP URLs after their in-flight request. The mount still checks its
 // actual currentSrc and independently signed source hash before painting.
 function sourceFor(src){
  if(typeof src!=='string'||!src)return Promise.reject(Error('missing source'));
  if(sourceCache.has(src)){const q=sourceCache.get(src);sourceCache.delete(src);sourceCache.set(src,q);cacheStats.sourceHits++;return Promise.resolve(q)}
  if(sourceJobs.has(src)){cacheStats.sourceJoined++;return sourceJobs.get(src)}
  cacheStats.sourceRequests++;
  const job=w.fetch(src).then(r=>{if(!r.ok)throw Error('source unavailable');return r.blob()}).then(b=>{
   if(src.startsWith('blob:')&&b instanceof Blob&&b.size<4000000){
    sourceCache.set(src,b);sourceBytes+=b.size;
    while(sourceCache.size>4||sourceBytes>12*1024*1024){const k=sourceCache.keys().next().value,q=sourceCache.get(k);sourceCache.delete(k);sourceBytes-=q.size}
   }
   return b
  }).finally(()=>{if(sourceJobs.get(src)===job)sourceJobs.delete(src)});
  sourceJobs.set(src,job);return job
 }
 async function validBlob(b,h){
  return b instanceof Blob&&b.size>=10000&&b.size<4000000&&hex(h)&&await sha(b)===h
 }
 const RESUME='basair:p266:last-verified-raster:v1',limitFor=p=>p<=2?1200000:950000;
 let resumeTicket=0,resumeWriting=0,resumeReading=0,resumePending=null,resumeKnown='';
 async function readResume(page,key,expected=null){
  try{
   const resumeLimit=limitFor(page),text=w.localStorage.getItem(RESUME);
   if(!text||text.length>4*Math.ceil(resumeLimit/3)+750)return null;
   const r=JSON.parse(text);
   if(!r||r.p!==page||r.key!==key||!hex(r.sha)||expected&&r.sha!==expected||
      typeof r.bytes!=='string'||r.bytes.length>4*Math.ceil(resumeLimit/3))return null;
   let bytes;
   if(typeof Uint8Array.fromBase64==='function')bytes=Uint8Array.fromBase64(r.bytes);
   else{const raw=w.atob(r.bytes);bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)}
   if(bytes.length<1024||bytes.length>resumeLimit)return null;
   const b=new w.Blob([bytes],{type:'image/png'});
   if(await sha(b)!==r.sha)return null;
   resumeReading++;resumeKnown=page+'|'+key+'|'+r.sha;return {blob:b,asset:{status:'reviewed',sha256:r.sha}}
  }catch(_){return null}
 }
 function flushResume(){
  const row=resumePending;if(!row||row.token!==resumeTicket||currentPage()!==row.p)return;
  resumePending=null;
  try{w.localStorage.setItem(RESUME,row.record);resumeWriting++;resumeKnown=row.identity}catch(_){} // Bounded optional cache; never clears user files.
 }
 function saveResume(p,key,blob,hash){
  if(!Number.isInteger(p)||p<1||p>604||typeof key!=='string'||key.length>260||
     !(blob instanceof w.Blob)||blob.type!=='image/png'||blob.size<1024||blob.size>limitFor(p)||!hex(hash))return;
  const identity=p+'|'+key+'|'+hash;if(resumeKnown===identity){cacheStats.resumeSkips++;return}
  const token=++resumeTicket;resumePending=null;
  // Prepare the verified bytes now. Idle time was previously used to begin
  // the conversion; a quick close could preserve the previous page instead.
  void blob.arrayBuffer().then(buffer=>{
   if(token!==resumeTicket||currentPage()!==p)return;
   const raw=new Uint8Array(buffer);let bytes;
   if(typeof raw.toBase64==='function')bytes=raw.toBase64();
   else{let b='';for(let i=0;i<raw.length;i+=0x4000)b+=String.fromCharCode.apply(null,raw.subarray(i,i+0x4000));bytes=w.btoa(b)}
   if(token!==resumeTicket||currentPage()!==p)return;
   resumePending={token,p,identity,record:JSON.stringify({p,key,sha:hash,bytes})};
   // The page is already on screen and this is a single bounded record.
   flushResume();
  }).catch(()=>{});
 }
 d.addEventListener('visibilitychange',()=>{if(d.hidden)flushResume()});
 w.addEventListener('pagehide',flushResume);
 // Only prior cryptographically committed cache keys are candidates. The
 // real reader still verifies every row it opens; never recreate the image
 // just because the application or module version changed.
 async function preparedInventory(){
  const source=await transaction('pages','readonly',s=>s.getAllKeys()).catch(()=>[]);
  const keys=await transaction(RENDER,'readonly',s=>s.getAllKeys()).catch(()=>[]);
  const proofs=await transaction(STATUS,'readonly',s=>s.getAllKeys()).catch(()=>[]);
  const proofSet=new Set(proofs.filter(k=>typeof k==='string'&&k.startsWith('p454:render-proof:')).map(k=>k.slice('p454:render-proof:'.length)));
  const render=keys.filter(k=>typeof k==='string'&&k.startsWith(KEY+'|'));
  return {source:source.filter(p=>Number.isInteger(p)&&p>=1&&p<=604),render:render.map(k=>k.slice(KEY.length+1)),renderReceipts:render.filter(k=>proofSet.has(k)).map(k=>k.slice(KEY.length+1)),native:w.basairNativePackStatus?.()||{}};
 }
 function requestPersistence(){
  if(permissionsRequested)return;
  permissionsRequested=true;
  Promise.resolve().then(()=>w.navigator.storage?.persist?.()).catch(()=>{});
 }
 const nativeOnlyJobs=new Map(),verifiedSourceJobs=new Map(),sourceProofMemory=new Map();
 function readNativePage(page){
  if(!w.basairNativePackStatus?.().available||!Number.isInteger(page)||page<1||page>604)return Promise.resolve(null);
  if(nativeOnlyJobs.has(page))return nativeOnlyJobs.get(page);
  const controller=typeof w.AbortController==='function'?new w.AbortController():null;
  const job=(async()=>{
   const timer=w.setTimeout(()=>controller?.abort(),12000);
   try{const response=await w.fetch('https://basair-offline.invalid/mushaf/'+page,{cache:'no-store',...(controller?{signal:controller.signal}:{})});
    const blob=response.ok?await response.blob():null;return blob instanceof Blob&&blob.size>0?blob:null;
   }finally{w.clearTimeout(timer)}
  })().finally(()=>nativeOnlyJobs.delete(page));nativeOnlyJobs.set(page,job);return job
 }
 function readSource(page){
  if(nativeReads.has(page))return nativeReads.get(page);
  const job=transaction('pages','readonly',s=>s.get(page)).then(b=>b instanceof Blob?b:readNativePage(page)).finally(()=>{if(nativeReads.get(page)===job)nativeReads.delete(page)});
  nativeReads.set(page,job);return job
 }
 // The native package is a separate local source. If an older IDB page is
 // incompatible, verify the native bytes instead of declaring that page dead.
 function readVerifiedSource(page,hash){
  const key=page+'|'+hash;
  const hit=sourceProofMemory.get(key);if(hit){sourceProofMemory.delete(key);sourceProofMemory.set(key,hit);return Promise.resolve({blob:hit,reason:'verified'})}
  if(verifiedSourceJobs.has(key))return verifiedSourceJobs.get(key);
  const job=(async()=>{
   let raw=await transaction('pages','readonly',s=>s.get(page)).catch(()=>null);
   const check=async b=>b instanceof Blob&&await sha(b)===hash;
   let valid=await check(raw);
   if(!valid&&w.basairNativePackStatus?.().available){const native=await readNativePage(page);if(await check(native)){raw=native;valid=true}else if(native instanceof Blob)raw=native;}
   if(!valid)return {blob:null,reason:raw instanceof Blob?'invalid':'missing'};
   sourceProofMemory.set(key,raw);while(sourceProofMemory.size>6)sourceProofMemory.delete(sourceProofMemory.keys().next().value);
   return {blob:raw,reason:'verified'}
  })().finally(()=>verifiedSourceJobs.delete(key));verifiedSourceJobs.set(key,job);return job
 }
 w.addEventListener('basair-package-import-committed',()=>sourceProofMemory.clear());
 async function savePage(page,hash,source,render=null){
  if(!Number.isInteger(page)||page<1||page>604||!hex(hash))return false;
  const id=page+'|'+hash,identity=id+'|'+(render?.key||'opening');
  if(confirmed.get(id)===identity)return true;
  if(jobs.has(identity))return jobs.get(identity);
  const job=(async()=>{
   try{
    let local=await readSource(page);
    if(!await validBlob(local,hash)){
     if(!await validBlob(source,hash))throw Error('rendered source hash mismatch');
     await transaction('pages','readwrite',s=>s.put(source,page));
     nativeReads.delete(page);
     local=await readSource(page);
     if(!await validBlob(local,hash))throw Error('page commit not verified');
     sourceRepairs++;
    }
    if(render&&!render.cached){
     if(!await saveRendered(render.key,render.blob,render.sha256))throw Error('render commit failed');
    }
    const api=w.__BASAIR_P230_RESOURCES__;
    if(!await (api?.ensureLocal?.(page)??api?.localReady?.(page)))throw Error('edition data not committed');
    confirmed.set(id,identity);retries.delete(identity);return true
   }catch(_){failed++;return false}
  })();
  jobs.set(identity,job);
  job.then(ok=>{
   jobs.delete(identity);lastProbe='';queue();
   // WebView can transiently deny writes when switching activities; retry only
   // while reading that page, never download anything in this path.
   const n=retries.get(identity)||0;
   if(!ok&&n<1&&currentPage()===page){
    retries.set(identity,n+1);
    w.setTimeout(()=>{if(currentPage()===page)savePage(page,hash,source,render)},500);
   }
  });
  requestPersistence();
  return job
 }
 function currentPage(){
  const r=E('mushafReader');
  if(!r?.classList.contains('active')||!r.hasAttribute('data-p233-edition'))return 0;
  return Number(r.querySelector('.localPageStage img[data-mushaf-page]')?.dataset.mushafPage)||0
 }
 const number=n=>String(n).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[Number(c)]);
 async function verifyCurrent(){
  if(!currentStatus)return;
  const p=currentPage(),row=w.__BASAIR_P228_SOURCE_WORD_CATALOG__?.pages?.[p-1];
  // A page id alone is not evidence of a successful download. Also read its bytes and required edition data.
  const node=E('mushafReader')?.querySelector('.localPageStage img[data-mushaf-page]');
  const key=[p,row?.sourceSha256||'',node?.src||'',w.navigator.onLine].join('|');
  if(lastProbe===key)return;
  lastProbe=key;const ticket=++checkEpoch;
  if(!p||!row){currentStatus.textContent='';return}
  currentStatus.textContent='جارٍ التحقق من حفظ الصفحة '+number(p)+'…';
  try{
   const blob=await readSource(p);
   const good=await validBlob(blob,row.sourceSha256)&&await w.__BASAIR_P230_RESOURCES__?.localReady?.(p);
   if(ticket!==checkEpoch||p!==currentPage())return;
   localCheck={page:p,ready:!!good};
   currentStatus.textContent=good?'الصفحة '+number(p)+' محفوظة وتعمل دون إنترنت':'الصفحة '+number(p)+' ستُحفظ تلقائيًا عند فتحها مع اتصال بالإنترنت';
  }catch(_){
   if(ticket!==checkEpoch||p!==currentPage())return;
   localCheck={page:p,ready:false};currentStatus.textContent='تعذّر التحقق من تخزين الصفحة '+number(p)+' على الهاتف';
  }
 }
 function mount(){
  queued=0;const rail=E('v14PrintQuick'),edition=E('p228NativeEdition');if(!rail||!edition)return;
  let band=E('p245LocalPageStatus');
  if(!band){
   E('p244OfflineInstall')?.remove();
   band=d.createElement('small');band.id='p245LocalPageStatus';band.dir='rtl';
   band.setAttribute('role','status');band.style.cssText='display:block;margin:8px 0;';rail.append(band);lastProbe='';
  }
  currentStatus=band;
  verifyCurrent()
 }
 function queue(){if(!queued)queued=w.requestAnimationFrame(mount)}
 const observer=new w.MutationObserver(articles=>{if(articles.some(r=>!E('p245LocalPageStatus')?.contains(r.target)))queue()});
 function init(){
  observer.observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src','data-mushaf-page','data-p233-edition']});
  w.addEventListener('online',()=>{lastProbe='';queue()});w.addEventListener('offline',()=>{lastProbe='';queue()});
  w.addEventListener('basair-p230-resources',()=>{lastProbe='';queue()});queue()
 }
 w.__BASAIR_P244_OFFLINE__=Object.freeze({get,savePage,saveRendered,readResume,saveResume,cacheKey,coalesceRender,sourceFor,digest:sha,readSaved:async page=>{if(!Number.isInteger(page)||page<1||page>604)return null;const h=w.__BASAIR_P230_RESOURCES__?.restartProof?.(page)?.sourceHash;return h?(await readVerifiedSource(page,h)).blob:readSource(page)},preparedInventory,bulkPalette,maintain,selectPreparationKeys,readVerifiedSource,preparationCapacity,resetPreparationStorage,status:()=>({reads,writes,resumeReading,resumeWriting,failed,sourceRepairs,saved:confirmed.size,savedPages:[...confirmed.keys()].map(id=>Number(id.split('|',1)[0])),pending:jobs.size,localCheck,cache:{...cacheStats,memoryRows:renderCache.size,memoryBytes:renderBytes,sourceRows:sourceCache.size,sourceBytes,pendingRenders:renderWork.size}})});
 if(d.body)init();else d.addEventListener('DOMContentLoaded',init,{once:true})
})(window,document);

/* P465: resumable source + verified recipe preparation for installed content. Immutable source
 * data is not copied per viewport; original and digital are validated in-place.
 * Native import has its own persistent Android job. This foreground coordinator
 * never claims to execute when Android suspends its WebView. */
(function(w,d){
'use strict';
if(w.__BASAIR_P429_PREP__)return;
const N=604,E=id=>d.getElementById(id), LS='basair:p429:prep-enabled';
const modes=['original','new-original','digital'];
const label={digital:'الخطوط الآلية',original:'الطبعة الأصلية','new-original':'الطبعة الأصلية الجديدة'};
const rows=new Map(), failed=new Map(),preparedKeys=new Map(),recoveryHints=new Map(),attempts=new Map(),transientStreak=new Map(),retryAt=new Map(),transientPages=new Map();const recipeProofJobs=new Map(),warmAttempts=new Set();let sourceFingerprint='',inventoryDone=false,hydratedPalette='',hydrating=false,sourceKnown=false,sourceNative=false,sourcePages=new Set(),nextInventory=0;const deadline=(job,ms)=>new Promise((resolve,reject)=>{const t=w.setTimeout(()=>resolve(null),ms);Promise.resolve(job).then(resolve,reject).finally(()=>w.clearTimeout(t))});
 const checkpoint='basair:p429:prep-checkpoint:v1';let hints={},checkpointTimer=0;function flushCheckpoint(){clearTimeout(checkpointTimer);checkpointTimer=0;try{localStorage.setItem(checkpoint,JSON.stringify(hints))}catch(_){}}function queueCheckpoint(){if(!checkpointTimer)checkpointTimer=w.setTimeout(flushCheckpoint,600)}
 try{hints=JSON.parse(localStorage.getItem(checkpoint)||'{}')||{}}catch(_){}
 // Digital checkpoints follow the bundled layout manifest, not the APK
 // build number; V719 legacy checkpoints migrate only against exact manifest.
 const V719_LAYOUT='6bbfe1b2448e7ca551bae5e96af0bb9d0ae0355616287164edaeacea552717dc';
 const V719_DIGITAL='719|1.0.0-v719|2026-12-25|B327LayoutBridge/1.1.0';
 let layoutIdentity='',layoutProbe=null,digitalHydrated='';
 function digitalIdentity(){return layoutIdentity}
 async function ensureDigitalIdentity(){
  if(layoutIdentity)return layoutIdentity;
  if(layoutProbe)return layoutProbe;
  layoutProbe=(async()=>{try{
   const bridge=w.__BASAIR_B327_LAYOUT_BRIDGE__;if(!bridge?.version)return '';
   const r=await fetch('exact-layout-604/manifest.json',{cache:'no-store'});if(!r.ok)return '';
   const bytes=await r.arrayBuffer(),j=JSON.parse(new TextDecoder().decode(bytes));
   if(j.pages!==N||!Array.isArray(j.manifest)||j.manifest.length!==N||j.manifest.some((x,i)=>x.page!==i+1||!(/^[a-f0-9]{64}$/).test(x.sha256)))return '';
   const h=Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
   layoutIdentity='layout-manifest:'+h+'|'+bridge.version;return layoutIdentity
  }catch(_){return ''}finally{layoutProbe=null}})();return layoutProbe;
 }
 function hydrateDigital(){const id=digitalIdentity();if(!id||digitalHydrated===id)return;digitalHydrated=id;const q=hints.digital;
  const compatible=q?.layoutIdentity===id||(q?.layoutIdentity===V719_DIGITAL&&id==='layout-manifest:'+V719_LAYOUT+'|B327LayoutBridge/1.1.0');
  if(!compatible)return;for(const n of Array.isArray(q.verified)?q.verified:[])if(Number.isInteger(n)&&n>=1&&n<=N)record('digital').add(n);
  if(record('digital').size){saveCheckpoint('digital',q?.last||current())}
  if(record('digital').size===N){editionStates.set('digital','complete');passed.add('digital')}}
 function saveCheckpoint(k,p){try{const r=hints[k]||(hints[k]={});r.last=p;const same=k==='digital'?(!!digitalIdentity()&&r.layoutIdentity===digitalIdentity()):!sourceFingerprint||r.sourceFingerprint===sourceFingerprint||(!r.sourceFingerprint&&r.base===718&&sourceFingerprint===LEGACY_P429_SOURCE_PROOF);r.verified=[...new Set([...(same&&Array.isArray(r.verified)?r.verified:[]),...record(k)])].filter(n=>!errors(k).has(n));r.schema=1;if(k==='digital'){const id=digitalIdentity();if(id)r.layoutIdentity=id;else delete r.layoutIdentity}if(sourceFingerprint&&k!=='digital')r.sourceFingerprint=sourceFingerprint;delete r.base;queueCheckpoint()}catch(_){}}
 // Checkpoints are hints, not proof. Existing digital maps are validated in place;
 // original and generated data keep their recipe/source hash keys across any app update.
 const LEGACY_P429_SOURCE_PROOF='9dda4c1c9ff5309f35d1ece05d7c21bd99f1fce4e93c140ca4f2f59dc8020d15';
 async function hydratePrior(){
  const store=w.__BASAIR_P244_OFFLINE__,res=w.__BASAIR_P230_RESOURCES__;
  if(!store?.preparedInventory||!res?.restartProof)return false;
  const inv=await store.preparedInventory();sourcePages=new Set(inv.source);sourceNative=!!inv.native?.available;sourceKnown=true;
  let proofs=Array.from({length:N},(_,i)=>res.restartProof(i+1));
  if(proofs.some(p=>!p?.sourceHash)){await res.prepareBundle?.();proofs=Array.from({length:N},(_,i)=>res.restartProof(i+1))}
  if(proofs.some(p=>!p?.sourceHash))return false;
  const bytes=new TextEncoder().encode(proofs.map(p=>p.sourceHash+':'+p.width+':'+p.height).join('|'));
  const fingerprint=Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
  if(sourceFingerprint&&sourceFingerprint!==fingerprint){for(const k of [...rows.keys()])if(k!=='digital'){rows.delete(k);errors(k).clear();passed.delete(k)}preparedKeys.clear()}
  sourceFingerprint=fingerprint;
  const prior=hints.original;
  const compatible=prior?.sourceFingerprint===sourceFingerprint||(!prior?.sourceFingerprint&&prior?.base===718&&sourceFingerprint===LEGACY_P429_SOURCE_PROOF);
  const existing=sourcePages,cached=new Set(inv.render);
  const native=sourceNative;
  for(const p of record('original'))if(!native&&!existing.has(p)){record('original').delete(p);passed.delete('original')}
  // Native verified imported packs have already passed all-page verification.
  // A legacy checkpoint is accepted only for the exact signed P429 catalogue.
  const old=compatible&&Array.isArray(prior?.verified)?prior.verified:[];
  for(const p of old)if(Number.isInteger(p)&&p>=1&&p<=N&&(native||existing.has(p)))record('original').add(p);
  // Reconcile exact durable recipe/source/asset keys against the verified
  // checkpoint. No stale palette or missing row is reported as prepared.
  const pal=palette(),k='new-original:'+pal,q=hints[k];
  const keep=q?.sourceFingerprint===sourceFingerprint||(!q?.sourceFingerprint&&q?.base===718&&sourceFingerprint===LEGACY_P429_SOURCE_PROOF);
  const bundle=await res.prepareBundle();
  if(!bundle?.pages)return false;
  for(const n of record(k))if(!record('original').has(n)){record(k).delete(n);passed.delete(k)}
  const exact=bundle.pages.filter(item=>item.compose&&item.assets?.[pal]?.sha256).map(item=>store.cacheKey(item.page,pal,item.sourceHash,item.assets[pal].sha256));store.selectPreparationKeys?.(pal,exact);
  // Existing PNGs remain usable. Ready means a verified source and signed
  // recipe, not a duplicate full-resolution image of the same source.
  if(record('original').size)await res.prepare();
  for(const p of record('original'))if(await verifyRecipe(p,pal,bundle,proofs[p-1]))record(k).add(p);
  for(const [id,pair] of preparedKeys){if(pair[0]===k&&!cached.has(id))preparedKeys.delete(id)}
  // Orphaned but genuinely committed exact recipe rows (e.g. write finished
  // after an earlier timeout) are prioritized, then verified by store.get().
  // Never report a derived key alone as an actually prepared page.
  const verifiedHints=new Set(keep&&Array.isArray(q?.verified)?q.verified:[]),durableReceipts=new Set(inv.renderReceipts||[]);
  const recovery=[];
  for(let p=1;p<=N;p++){
   const item=bundle.pages[p-1],a=item?.assets?.[pal];if(item?.page!==p||!a?.sha256||item.sourceHash!==proofs[p-1].sourceHash)continue;
   if(!item.compose)continue;
   const id=store.cacheKey(p,pal,proofs[p-1].sourceHash,a.sha256);
   if(cached.has(id)){
    if((verifiedHints.has(p)||durableReceipts.has(id))&&record(k).has(p)){preparedKeys.set(id,[k,p])}
    else recovery.push(p)
   }
  }
  recoveryHints.set(k,recovery);
  if(record('original').size)saveCheckpoint('original',prior?.last||current());
  if(record(k).size)saveCheckpoint(k,q?.last||current());
  hydratedPalette=pal;return true;
 }
 async function ensureInventory(){if(hydrating)return;hydrating=true;try{inventoryDone=(await hydratePrior())===true}catch(_){inventoryDone=false}finally{hydrating=false;render()}}
 let timer=0,inflight=false,lastInput=0,mode=null,state='waiting',selected=localStorage.getItem('basair:p454:prep-priority')||null,panelOpen=false,epoch=0;const passed=new Set(),editionStates=new Map();
let enabled=localStorage.getItem(LS)!=='off';
function key(k){return k==='new-original'?k+':'+palette():k}
function palette(){const p=localStorage.getItem('basair.p228.palette');return /^(green|blue|brown)$/.test(p)?p:'green'}
function active(){if(d.body?.classList.contains('stableDigital')||!['original','muallam'].includes(localStorage.getItem('stableFont')||'original'))return 'digital';return localStorage.getItem('basair.p228.skin')==='on'?'new-original':'original'}
function record(k){if(!rows.has(k))rows.set(k,new Set());return rows.get(k)}
function errors(k){if(!failed.has(k))failed.set(k,new Set());return failed.get(k)}
function current(){let n=Number(E('readerPageInput')?.value||localStorage.getItem('basair:lastPage'));return Number.isInteger(n)&&n>=1&&n<=N?n:1}
function wanted(k,exclude=new Set()){const set=record(k),bad=errors(k),p=current(),available=n=>k==='digital'||sourceNative||sourcePages.has(n);for(const n of [p,p+1,p-1,p+2,p-2])if(n>=1&&n<=N&&!set.has(n)&&!bad.has(n)&&!exclude.has(n)&&available(n))return n;
 // Resume verified prior disk rows ahead of never-prepared pages; the
 // checkpoint is only a priority hint for mutable imported/derived bytes.
 for(const n of recoveryHints.get(k)||[])if(!set.has(n)&&!bad.has(n)&&!exclude.has(n)&&available(n))return n;
 const q=hints[k];if(Array.isArray(q?.verified))for(const n of q.verified)if(Number.isInteger(n)&&n>=1&&n<=N&&!set.has(n)&&!bad.has(n)&&!exclude.has(n)&&available(n))return n;
 const last=Number(q?.last)||0;for(let i=1;i<=N;i++){const n=(last+i-1)%N+1;if(!set.has(n)&&!bad.has(n)&&!exclude.has(n)&&available(n))return n}return null}
function editionStatus(m){const k=key(m),prepared=record(k).size,failed=errors(k).size,warmed=m==='new-original'?[...preparedKeys.values()].filter(x=>x[0]===k).length:null;return {mode:m,key:k,prepared,warmed,total:N,failed,available:m==='digital'?N:sourceKnown?(sourceNative?N:sourcePages.size):null,percent:Math.floor(prepared*100/N),state:prepared===N?'complete':!enabled?'paused':editionStates.get(k)||'waiting'}}
function status(){const m=mode||active(),x=editionStatus(m),editions=modes.map(editionStatus),installed=!sourceKnown||sourceNative||sourcePages.size>0,eligible=editions.filter(q=>q.mode==='digital'||installed),prepared=eligible.reduce((n,q)=>n+q.prepared,0),total=eligible.length*N;
 const overall={prepared,total,percent:Math.floor(prepared*100/total),state:prepared===total?'complete':!enabled?'paused':eligible.some(q=>q.state==='preparing'||q.state==='waiting')?'preparing':eligible.some(q=>q.state==='storage')?'storage':eligible.some(q=>q.state==='missing')?'missing':eligible.some(q=>q.state==='retry')?'retry':'waiting',sourceKnown,sourceInstalled:installed,sourcePages:sourceNative?N:sourcePages.size};
 return {...x,coordinatorState:state,enabled,backgroundAwaitingAndroid:d.hidden&&!inflight,backgroundGuaranteed:false,inflight,activeEdition:editionStatus(active()),editions,overall}}
function readerActive(){return d.body?.classList.contains('reader-active')&&E('mushafReader')?.classList.contains('active')&&!d.hidden}
function canWarm(){return !w.navigator.scheduling?.isInputPending?.()&&(!readerActive()||performance.now()-lastInput>=1800)&&!w.__BASAIR_P213_FOLLOW__?.status?.()}
 function canRun(){if(!enabled||inflight||(!d.hidden&&performance.now()-lastInput<250)||w.navigator.scheduling?.isInputPending?.())return false;
  if(!readerActive()||panelOpen)return true;
  return performance.now()-lastInput>=1200&&!w.__BASAIR_P414_CURL__?.status?.()?.active&&!(w.__BASAIR_P412_SPREAD__?.routeStatus?.()??w.__BASAIR_P412_SPREAD__?.status?.())?.pending&&!w.__BASAIR_B345_SEQUENCE__?.state?.running&&!w.__BASAIR_P213_FOLLOW__?.status?.();
 }
async function verifyRecipe(p,pal,bundle,proof){
 const res=w.__BASAIR_P230_RESOURCES__,store=w.__BASAIR_P244_OFFLINE__,item=bundle?.pages?.[p-1],asset=item?.assets?.[pal];
 if(!res||!store||!proof||item?.page!==p||item.sourceHash!==proof.sourceHash||!asset?.sha256)return false;
 const id=asset.path+'|'+asset.sha256;
 if(!recipeProofJobs.has(id))recipeProofJobs.set(id,(async()=>{try{const art=await res.image(asset);return art instanceof Blob&&await store.digest(art)===asset.sha256}catch(_){return false}})());
 const ok=await recipeProofJobs.get(id);if(!ok)recipeProofJobs.delete(id);return ok
 }
 async function prepare(m,p,k){
 const store=w.__BASAIR_P244_OFFLINE__,res=w.__BASAIR_P230_RESOURCES__;
 if(m==='digital'){const api=w.__BASAIR_B327_LAYOUT_BRIDGE__;if(!api?.load)return null;const map=await api.load(p);return !!(map&&Number(map.page)===p&&Array.isArray(map.lines))}
 if(!store||!res?.restartProof)return null;const proof=res.restartProof(p);if(!proof)return null;
 if(!record('original').has(p)){
 const source=await store.readVerifiedSource(p,proof.sourceHash);if(!source.blob)return source.reason==='invalid'?'invalid':null;
 }
 if(m==='original')return true;
 // The source is independently verified, recipe unchanged; only
 // a nearby visual cache is optionally warmed using the old compositor.
 await res.prepare();const bundle=await res.prepareBundle(),pal=k.split(':')[1];
 return await verifyRecipe(p,pal,bundle,proof)?true:null
 }
 async function prepareWarmRaster(m,p,k){
 const store=w.__BASAIR_P244_OFFLINE__, res=w.__BASAIR_P230_RESOURCES__;
 if(m==='digital'){const api=w.__BASAIR_B327_LAYOUT_BRIDGE__;if(!api?.load)return null;const map=await api.load(p);return !!(map&&Number(map.page)===p&&Array.isArray(map.lines))}
 if(!store||!res?.restartProof)return null;let proof=res.restartProof(p);if(!proof){await res.prepareBundle?.();proof=res.restartProof(p)}if(!proof)return null;
 // Read installed raw data only; large print package is an explicit import.
 // On an unchanged, already verified original, a durable signed-key cache
 // row can be reused without reading and hashing the same source twice.
 if(m==='original'){const q=await store.readVerifiedSource(p,proof.sourceHash);return q.blob?true:q.reason==='invalid'?'invalid':null}
 const pal=k.split(':')[1], bundle=await res.prepareBundle(), item=bundle?.pages?.[p-1], asset=item?.assets?.[pal];
 if(item?.page!==p||item.sourceHash!==proof.sourceHash||!asset?.sha256)return false;
 const id=store.cacheKey(p,pal,proof.sourceHash,asset.sha256);
 const cached=item.compose?await store.get(id):null;
 if(cached?.committed&&record('original').has(p)){preparedKeys.set(id,[k,p]);return true}
 const source=await store.readVerifiedSource(p,proof.sourceHash),original=source.blob;if(!(original instanceof Blob))return source.reason==='invalid'?'invalid':null;
 if(!item.compose){const art=await res.image(asset);return art instanceof Blob?await store.digest(art)===asset.sha256:null}
 if(cached?.committed){preparedKeys.set(id,[k,p]);return true}
 // Use the actual composed PNG in the existing canonical cache. No extra
 // orientation-specific copies. Green uses existing signed worker first.
 if(pal==='green'){
  w.__BASAIR_P427_WORKER_PRIME__?.();
  const worker=w.__BASAIR_P427_PAGE_WORKER__;
  if(worker){const blob=await worker.compose(p,original,proof.sourceHash,asset.sha256,{preparedMiss:!cached,background:true}).catch(()=>null);
   if(blob instanceof Blob&&await store.saveRendered(id,blob,await store.digest(blob))){preparedKeys.set(id,[k,p]);return true}if(store.status().cache.storageBlocked)return 'storage'}
 }
 // Non-worker palette fallback runs one at a time only after reading input is idle.
 if(d.body?.classList.contains('reader-active')&&!d.hidden&&performance.now()-lastInput<1600)return 'defer';
 const composer=w.__BASAIR_P228_V4_COMPOSER__;
 if(!composer?.compose)return null;
 const row=await store.coalesceRender(id,async()=>{
  const template=await res.image(asset);
  if(!(template instanceof Blob)||await store.digest(template)!==asset.sha256)return null;
  const blob=await composer.compose({original,template,profile:p===3?{...item.profile,approvedReference:true}:item.profile,meta:item.meta,asset,palette:pal});
  return blob instanceof Blob?{blob,asset:{status:'reviewed',sha256:await store.digest(blob)},committed:false,prepared:true}:null;
 });
 const blob=row?.blob;if(!(blob instanceof Blob))return null;
 const ok=await store.saveRendered(id,blob,await store.digest(blob));if(ok){preparedKeys.set(id,[k,p]);return true}return store.status().cache.storageBlocked?'storage':null
}
function schedule(ms=60){clearTimeout(timer);if(enabled)timer=w.setTimeout(run,d.hidden?Math.max(ms,120):ms)}

// Original source first, then shared signed recipes. Explicit priority remains; digital gets a bounded turn.
let turn=0;
function nextMode(){
 const allowed=m=>modes.includes(m)&&!passed.has(key(m))&&(m==='digital'?!!w.__BASAIR_B327_LAYOUT_BRIDGE__:inventoryDone);
 if(selected&&allowed(selected)){if(selected!=='digital'&&++turn%8===0&&allowed('digital'))return 'digital';return selected}
 if(++turn%8===0&&allowed('digital'))return 'digital';
 for(const m of ['original','new-original','digital'])if(allowed(m))return m;
 return null
}
function blockedMode(m,k,status){state=status;editionStates.set(k,status);passed.add(k);if(selected===m&&status==='complete'){selected=null;try{localStorage.removeItem('basair:p454:prep-priority')}catch(_){}}}
async function run(){
 if(!canRun()){schedule(180);return}
 let m=null,k=null,delay=60;
 inflight=true;
 try{
  await ensureDigitalIdentity();hydrateDigital();
  for(const [id,at] of retryAt)if(Date.now()>=at){retryAt.delete(id);if(editionStates.get(id)==='storage')w.__BASAIR_P244_OFFLINE__?.resetPreparationStorage?.();transientStreak.delete(id);for(const n of transientPages.get(id)||[])errors(id).delete(n);transientPages.delete(id);passed.delete(id);editionStates.set(id,'waiting')}
  if(!inventoryDone&&Date.now()>=nextInventory&&w.__BASAIR_P244_OFFLINE__&&w.__BASAIR_P230_RESOURCES__){
   nextInventory=Date.now()+5000;await ensureInventory()
  }
  if(sourceKnown&&!sourceNative&&!sourcePages.size){for(const x of ['original','new-original'])blockedMode(x,key(x),'missing')}
  if(inventoryDone&&hydratedPalette!==palette()){inventoryDone=false;nextInventory=0;passed.delete(key('new-original'))}
  m=nextMode();if(!m){delay=5000;return}
  k=key(m);mode=m;
  const p=wanted(k);
  if(!p){
   if(m==='new-original')await deadline(w.__BASAIR_P244_OFFLINE__?.maintain?.().catch(()=>{}),12000);
   if(transientPages.get(k)?.size&&record(k).size!==N){retryAt.set(k,Date.now()+30000);blockedMode(m,k,'retry')}else blockedMode(m,k,record(k).size===N?'complete':'missing');delay=20;return
  }
  if(m==='new-original'){try{localStorage.setItem('basair:p429:prep-palette',palette())}catch(_){}}
// Storage capacity applies only to derived raster warming.
  const reader=readerActive(),greenWorker=m==='new-original'&&k.endsWith(':green')&&!!w.__BASAIR_P427_PAGE_WORKER__,quiet=!reader||panelOpen||performance.now()-lastInput>1800;
  // The Android bridge has a bounded serial native reader. Avoid four
  // simultaneous native page requests and leave UI interactions time to run.
  const batch=new Set([p]),limit=m==='new-original'?4:m==='original'&&sourceNative?2:4;
  for(let i=1;i<limit;i++){const n=wanted(k,batch);if(!n)break;batch.add(n)}
  state='preparing';editionStates.set(k,state);render();const token=epoch;
  const results=await Promise.all([...batch].map(async n=>{try{return [n,await prepare(m,n,k)]}catch(_){return [n,null]}}));
  if(token===epoch){
   let last=0,originalLast=0,transient=0,deferred=false,storage=false;
   for(const [n,result] of results){
    const id=k+':'+n;
    if(result===true){record(k).add(n);attempts.delete(id);last=n;if(m==='new-original'&&!record('original').has(n)){record('original').add(n);originalLast=n}}
    else if(result===false||result==='invalid'){errors(k).add(n);attempts.delete(id)}
    else if(result==='storage'){storage=true}
    else if(result==='defer'){deferred=true}
    else{transient++;if(!transientPages.has(k))transientPages.set(k,new Set());transientPages.get(k).add(n);const tries=(attempts.get(id)||0)+1;attempts.set(id,tries);if(tries>=2){errors(k).add(n);attempts.delete(id)}}
   }
   if(last)saveCheckpoint(k,last);if(originalLast)saveCheckpoint('original',originalLast);
 // Warm only nearby pages of the actively selected edition. This optional
 // cache does not affect ready counts; the original renderer stays unchanged.
 if(m==='new-original'&&quiet&&active()==='new-original'&&canWarm()){
 const near=[current(),current()+1,current()-1,current()+2,current()-2].find(n=>n>=3&&n<=N&&record(k).has(n)&&!warmAttempts.has(k+':'+n)&&![...preparedKeys.values()].some(x=>x[0]===k&&x[1]===n));
 if(near){warmAttempts.add(k+':'+near);try{const cap=await w.__BASAIR_P244_OFFLINE__.preparationCapacity(1,1);if(cap?.ok)await prepareWarmRaster(m,near,k)}catch(_){}}
 }
   const streak=last||!transient?0:(transientStreak.get(k)||0)+transient;transientStreak.set(k,streak);
   if(record(k).size===N){blockedMode(m,k,'complete')}
   else if(storage){blockedMode(m,k,'storage');retryAt.set(k,Date.now()+60000)}
   else if(streak>=4){retryAt.set(k,Date.now()+30000);blockedMode(m,k,'retry');for(const id of attempts.keys())if(id.startsWith(k+':'))attempts.delete(id)}
   else editionStates.set(k,'waiting');
   if(deferred)delay=500;
  }
  if(delay!==500)delay=reader?60:10;
 }catch(_){if(k){editionStates.set(k,'waiting')}delay=500}
 finally{inflight=false;render();if(enabled&&(modes.some(x=>!passed.has(key(x)))||!inventoryDone))schedule(delay);else if(enabled&&retryAt.size)schedule(Math.max(200,Math.min(...retryAt.values())-Date.now()))}
}
function el(tag,txt){const x=d.createElement(tag);if(txt)x.textContent=txt;return x}
function action(txt,fn){const x=el('button',txt);x.type='button';x.className='btn';x.onclick=fn;return x}
function resetPass(k){if(k!=='digital'){inventoryDone=false;nextInventory=0}w.__BASAIR_P244_OFFLINE__?.resetPreparationStorage?.();retryAt.delete(k);transientStreak.delete(k);transientPages.delete(k);for(const id of attempts.keys())if(id.startsWith(k+':'))attempts.delete(id);errors(k).clear();passed.delete(k);editionStates.set(k,'waiting');epoch++;state='waiting';schedule(30)}
function retryAll(){w.__BASAIR_P244_OFFLINE__?.resetPreparationStorage?.();attempts.clear();retryAt.clear();transientStreak.clear();transientPages.clear();nextInventory=0;for(const m of modes){const k=key(m);errors(k).clear();passed.delete(k);editionStates.set(k,'waiting')}epoch++;inventoryDone=false;state='waiting';schedule(30)}
function toggle(){enabled=!enabled;localStorage.setItem(LS,enabled?'on':'off');epoch++;state=enabled?'waiting':'paused';if(enabled)retryAll();else clearTimeout(timer);render()}
// The native Back route has a scoped P433 owner. Keep panel visibility
// and close semantics here, without competing one-time wrappers.
function openPanel(){if(panelOpen)return;panelOpen=true;render();w.__BASAIR_P433_PREP_BACK__?.opened?.()}
function closePanel(){if(!panelOpen)return false;panelOpen=false;render();w.__BASAIR_P433_PREP_BACK__?.closed?.();return true}
w.addEventListener('keydown',e=>{if(!w.__BASAIR_P439_BACK__&&panelOpen&&['Escape','BrowserBack','GoBack'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();closePanel()}},true);
function mount(){
 if(!d.body)return;
 E('p429PrepareBand')?.remove();
 let pane=E('p429PreparePanel');
 if(!pane){pane=el('div');pane.id='p429PreparePanel';pane.dir='rtl';pane.setAttribute('role','dialog');pane.setAttribute('aria-modal','true');pane.hidden=true;pane.style.cssText='position:fixed;z-index:10001;inset:15% 12px auto;max-height:72%;overflow:auto;background:#fffef8;color:#21493e;border:1px solid #9ab8ad;border-radius:12px;padding:14px;box-shadow:0 4px 24px #0004';d.body.append(pane);}
 const tools=E('p430PrepareSlot')||E('v175ToolGroups')||E('p423DisplayGroup')||E('readerOverlay');if(tools){let b=E('p429PrepareTool');if(!b){b=action('تهيئة المصحف',openPanel);b.id='p429PrepareTool'}if(b.parentElement!==tools)tools.append(b)}
}
function render(){
 mount();const s=status(),pane=E('p429PreparePanel');if(!pane)return;
 const button=E('p429PrepareTool'),overall=s.overall,short=overall.state==='complete'?'تم التهيئة':overall.state==='paused'?'متوقفة':overall.state==='storage'?'التخزين منخفض':overall.state==='missing'?'غير مكتملة':overall.state==='retry'?'إعادة المحاولة تلقائيًا':overall.state==='waiting'?'بانتظار التهيئة':'جاري التهيئة';
 if(button){const txt='تهيئة التطبيق '+overall.percent+'%';if(button.textContent!==txt)button.textContent=txt;const aria=txt+'؛ '+short+'؛ التفاصيل';if(button.getAttribute('aria-label')!==aria)button.setAttribute('aria-label',aria)}
 pane.hidden=!panelOpen;if(panelOpen)pane.setAttribute('open','');else{pane.removeAttribute('open');pane.replaceChildren();return}
 // Do not replace an active button under a finger; status updates in-place.
 if(!pane.firstChild){
  const title=el('h3','تهيئة التطبيق');const progress=el('p');progress.id='p433PrepOverallDetail';const body=el('div');body.id='p429PrepareRows';
  const fonts=el('small');fonts.id='p465PrepFonts';pane.append(title,progress,fonts,body,action('استئناف / إعادة المحاولة',()=>{enabled=true;localStorage.setItem(LS,'on');retryAll();render()}),action('إيقاف / تشغيل التهيئة',toggle),action('العودة',closePanel));
 }
 const container=E('p429PrepareRows');if(!container)return;
  const fontLine=E('p465PrepFonts'),fontStatus=w.__BASAIR_P465_FONTS__?.status?.();if(fontLine&&fontStatus){fontLine.textContent='الخطوط المحلية: '+fontStatus.ready+'/'+fontStatus.total+' · العثماني: حفص V3 من مجمع الملك فهد؛ الرقعة والتقليدي حسب الخط المتاح بالجهاز.';}const detail=E('p433PrepOverallDetail');if(detail)detail.textContent='المحتوى المثبت: '+overall.prepared+'/'+overall.total+' ('+overall.percent+'%)';
 if(!container.firstChild){for(const m of modes){const row=el('p'),t=el('span');t.dataset.mode=m;row.append(t,action('تهيئة',()=>{selected=m;localStorage.setItem('basair:p454:prep-priority',m);mode=m;enabled=true;localStorage.setItem(LS,'on');resetPass(key(m));render()}));container.append(row)}container.append(el('small'))}
 for(const m of modes){const q=editionStatus(m),word=q.state==='complete'?'تم التهيئة':q.state==='paused'?'متوقفة':q.state==='missing'?'غير مكتملة':q.state==='storage'?'التخزين منخفض':q.state==='retry'?'تعذر الوصول مؤقتًا':q.state==='preparing'?'جاري التهيئة':'بانتظار التهيئة';const node=container.querySelector('[data-mode="'+m+'"]'),txt=label[m]+' — '+word+' '+q.prepared+'/'+N+' ('+q.percent+'%) '+(m!=='digital'&&q.available!==null&&q.available<N?' · المتاح '+q.available+'/'+N:'')+(m==='new-original'?' · جاهزية المصدر والإطار، صور مجهزة '+q.warmed:'')+' ';if(node.textContent!==txt)node.textContent=txt}
 container.lastChild.textContent=sourceKnown&&!sourceNative&&!sourcePages.size?'الخطوط الآلية مدمجة؛ ثبّت حزمة المصحف لتهيئة الطبعتين الأصلية والجديدة. النسبة العامة للمحتوى المثبت فقط.':overall.state==='storage'?'مساحة التخزين منخفضة؛ استأنف بعد إخلاء مساحة.':s.editions.some(q=>q.state==='retry')?'تعذر الوصول لبعض الصفحات مؤقتًا. ستعاد المحاولة تلقائيًا.':overall.state==='missing'?'بعض الصفحات غير متوفرة؛ استورد حزمة المصحف ثم أعد المحاولة.':overall.state==='paused'?'التهيئة متوقفة مؤقتًا.':'تستمر التهيئة في الخلفية عند سماح أندرويد؛ وتستأنف تلقائيًا عند فتح التطبيق. لا تكرار للحزم.';
}
w.__BASAIR_P429_PREP__=Object.freeze({version:466,status,resume:retryAll,show:openPanel,close:closePanel,isOpen:()=>panelOpen});
for(const e of ['pointerdown','touchstart','keydown','wheel'])d.addEventListener(e,()=>{lastInput=performance.now()},{passive:true,capture:true});
d.addEventListener('visibilitychange',()=>{if(d.hidden)flushCheckpoint();if(!d.hidden&&enabled&&editionStates.get(key('new-original'))==='storage')resetPass(key('new-original'));schedule(50)});
w.addEventListener('pageshow',()=>schedule(50));
w.addEventListener('pagehide',()=>{flushCheckpoint();clearTimeout(timer)});
w.addEventListener('basair-p429-evict',e=>{const q=preparedKeys.get(e.detail);if(q){preparedKeys.delete(e.detail);render()}});
w.addEventListener('online',retryAll);w.addEventListener('basair-p465-fonts',render);
w.addEventListener('basair-package-import-committed',()=>{
 // Locate and verify new source bytes, not a stale prior import checkpoint.
 // The digital layout and user data remain untouched.
 for(const k of new Set([...rows.keys(),...Object.keys(hints)]))if(k!=='digital'){rows.delete(k);delete hints[k];passed.delete(k);errors(k).clear()}
 preparedKeys.clear();warmAttempts.clear();sourceFingerprint='';hydratedPalette='';sourceKnown=false;sourceNative=false;sourcePages.clear();flushCheckpoint();retryAll()
 });
function start(){ensureDigitalIdentity().then(()=>{hydrateDigital();render()});render();schedule(250);let poll=0,prior=active(),native=!!w.basairNativePackStatus?.().available;w.setInterval(()=>{if(d.hidden)return;mount();if(!enabled&&(!inventoryDone||hydratedPalette!==palette())&&!inflight&&!hydrating&&w.__BASAIR_P244_OFFLINE__&&w.__BASAIR_P230_RESOURCES__){ensureInventory()}const a=active(),n=!!w.basairNativePackStatus?.().available;if(a!==prior){prior=a;render();if(!inflight)schedule(30)}if(hydratedPalette&&hydratedPalette!==palette()&&!inflight&&!hydrating){inventoryDone=false;passed.delete(key('new-original'));render();schedule(30)}if(n!==native){retryAll()}native=n;if(++poll%3===0&&panelOpen)render();if(poll%15===0&&enabled&&sourceKnown&&!sourceNative&&sourcePages.size<N&&!inflight){w.__BASAIR_P244_OFFLINE__?.preparedInventory?.().then(q=>{if(q.native?.available||q.source.length!==sourcePages.size||q.source.some(n=>!sourcePages.has(n)))retryAll()}).catch(()=>{})}},800)}
if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);

