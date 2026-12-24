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
 const MEM_ROWS=8,MEM_BYTES=12*1024*1024,DISK_ROWS=48,DISK_BYTES=40*1024*1024,LRU='p426-render-lru:v1';
 const readJobs=new Map(),renderCache=new Map(),renderWork=new Map(),nativeReads=new Map(),sourceJobs=new Map(),sourceCache=new Map(),touches=new Map();
 let renderBytes=0,sourceBytes=0,maintenanceTimer=0,maintenanceJob=null,maintenanceAgain=false;
 const cacheStats={memoryHits:0,joinedReads:0,joinedRenders:0,sourceHits:0,sourceRequests:0,sourceJoined:0,duplicateWrites:0,resumeSkips:0,evicted:0,diskRows:null,diskBytes:null};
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
  maintenanceTimer=w.setTimeout(()=>{maintenanceTimer=0;maintain().catch(()=>{})},1800)
 }
 async function maintain(){
  if(maintenanceJob)return maintenanceJob;
  const job=(async()=>{
   const x=await db();
   return new Promise((resolve,reject)=>{
    const t=x.transaction([RENDER,STATUS],'readwrite'),render=t.objectStore(RENDER),meta=t.objectStore(STATUS),q=meta.get(LRU);
    q.onerror=()=>reject(q.error);t.onerror=t.onabort=()=>reject(t.error);t.oncomplete=resolve;
    q.onsuccess=()=>{
     const old=new Map(Array.isArray(q.result)?q.result.filter(r=>Array.isArray(r)&&typeof r[0]==='string'&&Number.isFinite(r[1])):[]);
     const rows=[],cursor=render.openCursor();
     cursor.onerror=()=>reject(cursor.error);
     cursor.onsuccess=()=>{
      const c=cursor.result;
      if(c){
       // Do not touch unknown namespaces or any user/source data store.
       if(typeof c.key==='string'&&c.key.startsWith(KEY+'|')){
        if(!safeRow(c.value)){c.delete();evictMemory(c.key.slice(KEY.length+1));cacheStats.evicted++}
        else rows.push({key:c.key,bytes:c.value.blob.size,at:Math.max(old.get(c.key)||0,touches.get(c.key)||0,Number(c.value.at)||0)})
       }
       c.continue();return
      }
      rows.sort((a,b)=>b.at-a.at);let bytes=0;const kept=[];
      for(const r of rows){
       if(kept.length<DISK_ROWS&&bytes+r.bytes<=DISK_BYTES){kept.push([r.key,r.at]);bytes+=r.bytes}
       else{render.delete(r.key);touches.delete(r.key);evictMemory(r.key.slice(KEY.length+1));cacheStats.evicted++}
      }
      meta.put(kept,LRU);cacheStats.diskRows=kept.length;cacheStats.diskBytes=bytes;
     }
    }
   })
  })();
  maintenanceJob=job;
  try{return await job}finally{if(maintenanceJob===job)maintenanceJob=null;if(maintenanceAgain){maintenanceAgain=false;scheduleMaintenance()}}
 }
 async function get(k){
  if(!validKey(k))return null;
  if(renderCache.has(k)){cacheStats.memoryHits++;const row=remember(k,renderCache.get(k));touch(k);return row}
  if(readJobs.has(k)){cacheStats.joinedReads++;return readJobs.get(k)}
  const job=(async()=>{
   try{
    const row=await transaction(RENDER,'readonly',s=>s.get(version(k)));
    if(!row)return null;
    if(!safeRow(row)||await sha(row.blob)!==row.sha256){
     await transaction(RENDER,'readwrite',s=>s.delete(version(k)));return null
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
   const at=Date.now();await transaction(RENDER,'readwrite',s=>s.put({blob,sha256:hash,at},version(k)));
   writes++;remember(k,{blob,asset:{status:'reviewed',sha256:hash},committed:true});touch(k);return true
  }catch(_){failed++;return false}
 }
 // Only callers using the signed source/template composer may persist.
 function saveRendered(key,blob,hash){
  if(!validKey(key)||!hex(hash)||!(blob instanceof Blob))return Promise.resolve(false);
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
 function requestPersistence(){
  if(permissionsRequested)return;
  permissionsRequested=true;
  Promise.resolve().then(()=>w.navigator.storage?.persist?.()).catch(()=>{});
 }
 function readSource(page){
  if(nativeReads.has(page))return nativeReads.get(page);
  const job=transaction('pages','readonly',s=>s.get(page)).finally(()=>{if(nativeReads.get(page)===job)nativeReads.delete(page)});
  nativeReads.set(page,job);return job
 }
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
 w.__BASAIR_P244_OFFLINE__=Object.freeze({get,savePage,saveRendered,readResume,saveResume,cacheKey,coalesceRender,sourceFor,digest:sha,readSaved:async page=>Number.isInteger(page)&&page>=1&&page<=604?readSource(page):null,status:()=>({reads,writes,resumeReading,resumeWriting,failed,sourceRepairs,saved:confirmed.size,savedPages:[...confirmed.keys()].map(id=>Number(id.split('|',1)[0])),pending:jobs.size,localCheck,cache:{...cacheStats,memoryRows:renderCache.size,memoryBytes:renderBytes,sourceRows:sourceCache.size,sourceBytes,pendingRenders:renderWork.size}})});
 if(d.body)init();else d.addEventListener('DOMContentLoaded',init,{once:true})
})(window,document);
