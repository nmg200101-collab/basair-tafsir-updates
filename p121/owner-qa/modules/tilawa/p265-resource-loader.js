/* P262: signed local edition data, plus verified deferred data, never executes remotely fetched JavaScript.
   Signed small OTA pins the exact immutable Seq155 bytes. Completed verified
   resources persist in a separate cache; no user or native page data is touched. */
(function(w,d){
 'use strict';
 if(d.currentScript?.dataset.basairP121!=='tilawa'||w.__BASAIR_P230_RESOURCES__)return;
 const ROOT='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/e91cb6d330ae3eb72c8f6a975cd45505acbf15ae/p121/owner-qa/';
 const INDEX=Object.freeze({"p228-delivery-catalog.js":{"path":"modules/tilawa/p228-delivery-catalog.js","size":3188700,"sha256":"9a8937ec4a25c856906278ab00590a06d0b7cdc2b4eec26e72363b0a8084e59a"},"p228-data-opening-1-blue.png.js":{"path":"modules/tilawa/p228-data-opening-1-blue.png.js","size":1343110,"sha256":"e4812420966a2d69af0a43667e1fb997dc28cb30a4bb71a7eccaede04cb5d93f"},"p228-data-opening-1-brown.png.js":{"path":"modules/tilawa/p228-data-opening-1-brown.png.js","size":1341315,"sha256":"a0773d77d6f48b808bdf737feeb4b370defca8f194369ac9968c62b5214dbe8c"},"p228-data-opening-1-green.png.js":{"path":"modules/tilawa/p228-data-opening-1-green.png.js","size":1371243,"sha256":"1d8bf87e4aeceea2e7dc02c03378d7d2a90c91469c31602c3d713567eca35d2b"},"p228-data-opening-2-blue.png.js":{"path":"modules/tilawa/p228-data-opening-2-blue.png.js","size":1391082,"sha256":"6699a7e59de9b83077317aa316f75687e42159bec40d9aa1f0d9e428a5c70e5b"},"p228-data-opening-2-brown.png.js":{"path":"modules/tilawa/p228-data-opening-2-brown.png.js","size":1389195,"sha256":"50bb90f5aeec8fd7fb559bf611b0216221b13828b6950ef21bfe3326ae38ee3f"},"p228-data-opening-2-green.png.js":{"path":"modules/tilawa/p228-data-opening-2-green.png.js","size":1420823,"sha256":"236552f9e8fb2a3c4a2bf9eb3127b4cc617da1a3869b5bbf017a22832ee61820"},"p228-data-ordinary-blank-blue.png.js":{"path":"modules/tilawa/p228-data-ordinary-blank-blue.png.js","size":225263,"sha256":"fe1c7f6dd7dde2e371e7c8108cfca6faecd64b4b5ed39ba784e355b9f09da708"},"p228-data-ordinary-blank-brown.png.js":{"path":"modules/tilawa/p228-data-ordinary-blank-brown.png.js","size":224344,"sha256":"0d8dc2dc79157770fb4e951b352fa05b43ae64d754bff2d1c2f6f041a60d91a3"},"p228-data-ordinary-blank-green.png.js":{"path":"modules/tilawa/p228-data-ordinary-blank-green.png.js","size":225316,"sha256":"e7a8d1d4d97ab3184be2855fe86e760a7cd7f90eb558ebf2719f1308a0e9c73a"},"p228-delivery-bundle.js":{"path":"modules/tilawa/p228-delivery-bundle.js","size":858099,"sha256":"97df05e013f068287d88e736560f4b6005fca5f303a9f328cd1bd2f5b5476e91"}});
 const bundled=Object.freeze({
  'p228-delivery-catalog.js':'modules/tilawa/p262-local-catalog.json',
  'p228-delivery-bundle.js':'modules/tilawa/p262-local-bundle.json',
  'p228-data-opening-1-green.png.js':'modules/tilawa/p262-local-opening-1.json',
  'p228-data-opening-2-green.png.js':'modules/tilawa/p262-local-opening-2.json',
  'p228-data-ordinary-blank-green.png.js':'modules/tilawa/p262-local-ordinary.json'
 });
 const verifiedLocal=new Set();
 let prepareJob=null, bundleJob=null;
 const DB='basair:p230:verified-resources:v1', decoder=new TextDecoder('utf-8',{fatal:true}),pending=new Map(),memory=new Map();
 const state={phase:'idle',file:'',received:0,total:0,error:'',attempt:0,networkRequests:0,cacheHits:0,installedHits:0};
 let dbPromise=null;
 function emit(){w.dispatchEvent(new CustomEvent('basair-p230-resources',{detail:{...state}}))}
 function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore('verified');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error('cache blocked'))}).catch(e=>{dbPromise=null;throw e});return dbPromise}
 async function cacheGet(k){try{const x=await db();return await new Promise((resolve,reject)=>{const r=x.transaction('verified','readonly').objectStore('verified').get(k);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error)})}catch(_){return null}}
 async function cachePut(k,bytes){try{const x=await db();await new Promise((resolve,reject)=>{let t;try{t=x.transaction('verified','readwrite',{durability:'strict'})}catch(_){t=x.transaction('verified','readwrite')}t.objectStore('verified').put(bytes,k);t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)})}catch(_){}}
 async function valid(bytes,a){if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==a.size)return false;const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');return hash===a.sha256}
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function download(a,name){
  const ctrl=new AbortController();let timer=null,reader=null,got=0,parts=[];
  function arm(ms){clearTimeout(timer);timer=setTimeout(()=>ctrl.abort(),ms)}
  try{
   arm(45000);state.networkRequests++;state.file=name;state.received=0;state.total=a.size;emit();
   const res=await fetch(ROOT+a.path,{mode:'cors',credentials:'omit',redirect:'error',cache:'no-store',signal:ctrl.signal});
   if(!res.ok)throw Error('HTTP '+res.status);
   if(res.body?.getReader){
    reader=res.body.getReader();
    for(;;){arm(45000);const r=await reader.read();if(r.done)break;got+=r.value.byteLength;if(got>a.size)throw Error('resource exceeds signed size');parts.push(r.value);state.received=got;emit()}
    const out=new Uint8Array(got);let pos=0;for(const p of parts){out.set(p,pos);pos+=p.byteLength}return out.buffer
   }
   arm(180000);const out=await res.arrayBuffer();state.received=out.byteLength;emit();return out
  }finally{clearTimeout(timer);if(reader)try{reader.releaseLock()}catch(_){}}
 }
 let installedJob=null;
 function installed(){
  // V695 exposes individual readAsset calls, each cloning the complete
  // signed state from disk. Read the five fixed aliases in one readonly
  // request instead. No manifest activation is changed; every returned
  // byte still has to match its independently pinned SHA-256.
  if(installedJob)return installedJob;
  installedJob=new Promise(resolve=>{
   try{
    const q=indexedDB.open('basair:p121:universal:db',1);
    q.onupgradeneeded=()=>q.transaction.abort();
    q.onerror=q.onblocked=()=>resolve(null);
    q.onsuccess=()=>{
     const base=q.result;
     try{
      const r=base.transaction('meta','readonly').objectStore('meta').get('state');
      r.onerror=()=>{base.close();resolve(null)};
      r.onsuccess=()=>{
       base.close();
       const files=r.result?.active?.tilawa?.files,out={};
       if(!files){resolve(null);return}
       for(const path of Object.values(bundled))if(files[path] instanceof ArrayBuffer)out[path]=files[path];
       resolve(out)
      }
     }catch(_){base.close();resolve(null)}
    };
   }catch(_){resolve(null)}
  });
  return installedJob
 }
 const localPending=new Map();
 function local(name){
  const a=INDEX[name],path=bundled[name];
  if(memory.has(name))return Promise.resolve(memory.get(name));
  if(!a)return Promise.resolve(null);
  if(localPending.has(name))return localPending.get(name);
  const job=(async()=>{
   const pack=path?await installed():null, raw=pack?.[path];
   if(await valid(raw,a)){
    verifiedLocal.add(name);memory.set(name,raw);state.installedHits++;state.phase='ready';state.error='';emit();return raw;
   }
   const cached=await cacheGet(a.sha256);
   if(await valid(cached,a)){
    verifiedLocal.add(name);state.cacheHits++;memory.set(name,cached);state.phase='ready';state.error='';emit();return cached;
   }
   return null;
  })().finally(()=>localPending.delete(name));
  localPending.set(name,job);return job
 }
 async function bytes(name){
  const a=INDEX[name];if(!a)throw Error('unknown signed resource');
  if(memory.has(name))return memory.get(name);
  if(pending.has(name))return pending.get(name);
  const job=(async()=>{
   const available=await local(name);
   if(available)return available;
   const path=bundled[name];
   if(path&&w.BasairUniversalOTA?.readAsset){
    let fallback=null;
    try{fallback=await w.BasairUniversalOTA.readAsset('tilawa',path)}catch(_){}
    if(await valid(fallback,a)){
     verifiedLocal.add(name);memory.set(name,fallback);state.installedHits++;state.phase='ready';state.error='';emit();return fallback;
    }
   }
   if(w.navigator.onLine===false){state.phase='network-error';state.error='offline-unavailable';emit();throw Error('resource-network: offline-unavailable')}
   let last;
   for(let attempt=1;attempt<=3;attempt++){
    state.attempt=attempt;state.phase='downloading';state.error='';emit();
    try{const raw=await download(a,name);if(!await valid(raw,a))throw Error('signed resource hash mismatch');await cachePut(a.sha256,raw);memory.set(name,raw);state.phase='ready';state.error='';emit();return raw}
    catch(e){last=e;state.error=String(e?.message||e);state.phase='retrying';emit();if(attempt<3)await sleep(attempt*1000)}
   }
   state.phase='network-error';emit();throw Error('resource-network: '+String(last?.message||last));
  })();pending.set(name,job);try{return await job}finally{pending.delete(name);emit()}
 }
 function parseJSON(raw,key){
  const s=decoder.decode(raw),prefix='(function(w){"use strict";w.'+key+'=',suffix=';})(window);\n';
  if(!s.startsWith(prefix)||!s.endsWith(suffix))throw Error('signed data wrapper mismatch');
  return JSON.parse(s.slice(prefix.length,-suffix.length))
 }
 function prepare(){
  if(!prepareJob)prepareJob=loadCatalog().catch(e=>{prepareJob=null;throw e});
  return prepareJob
 }
 function prepareBundle(){
  if(!bundleJob)bundleJob=(async()=>{
   const bundle=parseJSON(await bytes('p228-delivery-bundle.js'),'__BASAIR_P228_DELIVERY_BUNDLE__');
   if(bundle?.schema!=='p228-complete-edition-v1'||bundle.status!=='reviewed'||bundle.pages?.length!==604)throw Error('signed bundle schema mismatch');
   return bundle;
  })().catch(e=>{bundleJob=null;throw e});
  return bundleJob;
 }
 async function loadCatalog(){
  const bundleJob=prepareBundle();
  // The compact page recipe can warm actual pages before the word map is
  // parsed and the full native input/recitation surface attaches.
  const [bundle,rawCatalog]=await Promise.all([bundleJob,bytes('p228-delivery-catalog.js')]);
  const catalog=parseJSON(rawCatalog,'__BASAIR_P228_SOURCE_WORD_CATALOG__');
  if(catalog?.schema!=='p228-source-word-catalog-v1'||catalog.pages?.length!==604)throw Error('signed catalog schema mismatch');
  w.__BASAIR_P228_SOURCE_WORD_CATALOG__=catalog;w.__BASAIR_P228_DELIVERY_BUNDLE__=bundle;return bundle
 }
 async function decodeImage(name){
  if(!/^(opening-[12]|ordinary-blank)-(green|blue|brown)\.png$/.test(name))throw Error('invalid image name');
  const raw=decoder.decode(await bytes('p228-data-'+name+'.js'));
  const prefix='(function(w){"use strict";const store=w.__BASAIR_P228_IMAGE_DATA__||(w.__BASAIR_P228_IMAGE_DATA__=Object.create(null));store['+JSON.stringify(name)+']=';const suffix=';})(window);\n';
  if(!raw.startsWith(prefix)||!raw.endsWith(suffix))throw Error('signed image wrapper mismatch');
  const s=JSON.parse(raw.slice(prefix.length,-suffix.length));if(typeof s!=='string'||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))throw Error('invalid image encoding');
  const binary=atob(s),out=new Uint8Array(binary.length);for(let i=0;i<out.length;i++)out[i]=binary.charCodeAt(i);
  return new Blob([out],{type:'image/png'})
 }
 const images=new Map();
 function image(entry){
  const name=entry.path;
  if(images.has(name))return images.get(name);
  const job=decodeImage(name).catch(err=>{if(images.get(name)===job)images.delete(name);throw err});
  images.set(name,job);
  if(images.size>4)images.delete(images.keys().next().value);
  return job;
 }
 const pageAsset=(page,palette)=>image({path:(page<=2?'opening-'+page:'ordinary-blank')+'-'+palette+'.png'});
 const required=page=>['p228-delivery-catalog.js','p228-delivery-bundle.js','p228-data-'+(page<=2?'opening-'+page:'ordinary-blank')+'-green.png.js'];
 async function localPageAsset(page){
  if(!pageOK(page))return null;
  const name=(page<=2?'opening-'+page:'ordinary-blank')+'-green.png';
  const pinned=await local('p228-data-'+name+'.js');
  return pinned?image({path:name}):null;
 }
 const pageOK=page=>Number.isInteger(page)&&page>=1&&page<=604;
 async function localReady(page){
  if(!pageOK(page))return false;
  for(const n of required(page)){
   if(verifiedLocal.has(n))continue;
   const a=INDEX[n];if(!await valid(await cacheGet(a.sha256),a))return false;
   verifiedLocal.add(n)
  }
  return true
 }
 async function ensureLocal(page){
  if(!pageOK(page))return false;
  for(const n of required(page)){
   if(verifiedLocal.has(n))continue;
   const a=INDEX[n];
   if(await valid(await cacheGet(a.sha256),a)){verifiedLocal.add(n);continue}
   // Only commit already verified in-process bytes. Never fetch a new
   // resource to fix disk persistence, or install unvisited page artwork.
   const raw=memory.get(n);
   if(!raw)return false;
   await cachePut(a.sha256,raw);
   if(!await valid(await cacheGet(a.sha256),a))return false;
   verifiedLocal.add(n)
  }
  return true
 }
 w.__BASAIR_P230_RESOURCES__=Object.freeze({prepare,prepareBundle,image,pageAsset,localPageAsset,ensureLocal,localReady,status:()=>({...state,pending:pending.size,verified:memory.size})});
})(window,document);

