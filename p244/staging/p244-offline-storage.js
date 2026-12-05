/* Basair local edition storage. Derived pages are tied to a verified signed source and
 * written only after their native renderer has accepted both source and decoration. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P244_OFFLINE__)return;
 const NAME='basair:p244:offline-edition:v1',RENDER='render',STATUS='status',KEY='p243-generic-green-v1';
 let dbPromise=null,sourceDbPromise=null,enabled=true,busy=false,aborted=false,controller=null,queued=0,button,notice,stop;
 let detail='',message='',storage='unknown',count=0,reads=0,writes=0,failed=0;
 const E=id=>d.getElementById(id);
 const sha=async b=>Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await b.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
 const hex=h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h);
 function db(){
  if(!enabled)return Promise.reject(Error('storage unavailable'));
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
   const t=x.transaction(table,mode),q=operation(t.objectStore(table));let value;
   q.onsuccess=()=>{value=q.result};
   q.onerror=()=>reject(q.error||Error('storage unavailable'));
   t.oncomplete=()=>resolve(value);
   t.onabort=t.onerror=()=>reject(t.error||Error('storage unavailable'))
  })
 }
 function version(k){return KEY+'|'+k}
 async function get(k){
  try{
   const row=await transaction(RENDER,'readonly',s=>s.get(version(k)));
   if(!row)return null;
   if(!(row.blob instanceof Blob)||row.blob.type!=='image/png'||row.blob.size>3000000||!hex(row.sha256)||await sha(row.blob)!==row.sha256){
    await transaction(RENDER,'readwrite',s=>s.delete(version(k)));return null
   }
   reads++;return {blob:row.blob,asset:{status:'reviewed',sha256:row.sha256}}
  }catch(_){failed++;return null}
 }
 async function put(k,blob,hash){
  if(!(blob instanceof Blob)||blob.type!=='image/png'||blob.size>3000000||!hex(hash))return false;
  try{await transaction(RENDER,'readwrite',s=>s.put({blob,sha256:hash},version(k)));writes++;return true}
  catch(_){failed++;return false}
 }
 async function validBlob(b,h){return b instanceof Blob&&b.size>=10000&&b.size<4000000&&hex(h)&&await sha(b)===h}
 function abort(){aborted=true;controller?.abort()}
 async function downloadSource(page,hash){
  const leaf='/kfgqpc/hafs-wasat/'+page+'.jpg';
  const urls=['https://raw.githubusercontent.com/QuranHub/quran-pages-images/main'+leaf,'https://cdn.jsdelivr.net/gh/QuranHub/quran-pages-images@main'+leaf];
  let failure=Error('page-unavailable');
  for(const url of urls){
   if(aborted)throw Error('stopped');
   controller=new w.AbortController();const timer=w.setTimeout(()=>controller?.abort(),25000);
   try{
    const r=await w.fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal});
    if(!r.ok)throw Error('page-unavailable');
    const b=await r.blob();
    if(!await validBlob(b,hash))throw Error('page-integrity');
    return b
   }catch(e){failure=e}
   finally{w.clearTimeout(timer);controller=null}
  }
  throw failure
 }
 async function pin(){
  if(busy)return false;
  busy=true;aborted=false;count=0;detail='';message='جارٍ فحص ملفات الطبعة…';paint();
  try{
   try{storage=await Promise.race([w.navigator.storage?.persist?.(),new Promise(r=>w.setTimeout(()=>r(false),1500))])===true?'persistent':'local'}catch(_){storage='local'}
   const api=w.__BASAIR_P230_RESOURCES__;
   if(typeof api?.pin!=='function')throw Error('missing-deferred-pin');
   const b=await api.pin();
   if(b?.pages?.length!==604)throw Error('bad-index');
   const words=w.__BASAIR_P228_SOURCE_WORD_CATALOG__;
   if(words?.pages?.length!==604)throw Error('bad-index');
   for(const row of words.pages){
    if(aborted)throw Error('stopped');
    const page=row.page,hash=row.sourceSha256;
    if(page!==count+1||!hex(hash))throw Error('bad-index');
    let local=await transaction('pages','readonly',s=>s.get(page));
    if(!await validBlob(local,hash)){
     const verified=await downloadSource(page,hash);
     if(aborted)throw Error('stopped');
     await transaction('pages','readwrite',s=>s.put(verified,page));
     local=await transaction('pages','readonly',s=>s.get(page));
     if(!await validBlob(local,hash))throw Error('storage-unavailable')
    }
    count++;message='تم التحقق من '+count+' من ٦٠٤ صفحات';paint()
   }
   // No success announcement before rereading every page from device storage.
   // No permanent promise if storage is cleared by Android or by the owner.
   await transaction(STATUS,'readwrite',s=>s.put({count,at:Date.now()},'verified'));
   message='تم حفظ ٦٠٤ صفحات والتحقق منها للاستخدام دون إنترنت';return true;
  }catch(e){
   detail=String(e?.message||e).slice(0,150);
   if(aborted)message='توقف الحفظ؛ الصفحات التي حُفظت تبقى على الجهاز';
   else if(String(e?.message).includes('integrity'))message='توقّف التثبيت: تعذّر توثيق الصفحة '+(count+1)+'؛ لن تُحفظ نسخة غير مطابقة';
   else message='لم يكتمل التثبيت عند الصفحة '+(count+1)+'؛ تحقق من الاتصال والمساحة المتاحة';
   return false;
  }finally{busy=false;aborted=false;paint()}
 }
 function paint(){
  if(!button)return;
  button.disabled=busy;stop.hidden=!busy;
  if(notice.textContent!==message)notice.textContent=message;
 }
 function mount(){
  queued=0;const rail=E('v14PrintQuick'),edition=E('p228NativeEdition');if(!rail||!edition)return;
  let band=E('p244OfflineInstall');
  if(!band){
   band=d.createElement('div');band.id='p244OfflineInstall';band.dir='rtl';
   band.style.cssText='margin:8px 0;padding:7px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;max-width:100%;box-sizing:border-box';
   button=d.createElement('button');button.type='button';button.textContent='تثبيت الطبعة دون إنترنت';
   button.title='يفضّل استخدام Wi-Fi عند تنزيل الصفحات المتبقية';button.addEventListener('click',pin);
   stop=d.createElement('button');stop.type='button';stop.hidden=true;stop.textContent='إيقاف';stop.addEventListener('click',abort);
   notice=d.createElement('small');notice.setAttribute('role','status');
   notice.style.cssText='display:block;flex:1 1 100%;min-width:0;';
   button.style.minHeight=stop.style.minHeight='44px';band.append(button,stop,notice);rail.append(band);paint()
  }
 }
 function queue(){if(!queued)queued=w.requestAnimationFrame(mount)}
 const observer=new w.MutationObserver(articles=>{if(articles.some(r=>!E('p244OfflineInstall')?.contains(r.target)))queue()});
 function init(){
  if(!w.indexedDB||!w.crypto?.subtle)enabled=false;
  observer.observe(d.body,{childList:true,subtree:true});queue()
 }
 w.__BASAIR_P244_OFFLINE__=Object.freeze({get,put,pin,abort,status:()=>({storage,count,busy,reads,writes,failed,message,detail})});
 if(d.body)init();else d.addEventListener('DOMContentLoaded',init,{once:true})
})(window,document);
