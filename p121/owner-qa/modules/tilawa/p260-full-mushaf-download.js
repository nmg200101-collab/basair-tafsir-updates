/* P260: verified bulk installer for the same native store the printed reader opens. */
(function(w,d){
 'use strict';
 if(d.currentScript?.dataset.basairP121!=='tilawa'||w.__BASAIR_P260_PACK__)return;
 const TOTAL=604, DB='basair-mushaf-pack-v2-original', STORE='pages';
 const REV='9661ebcedfbac858f1e3b33e9b66be235b200014', MARK='basair:p260:pack:'+REV;
 const ROOTS=['https://raw.githubusercontent.com/QuranHub/quran-pages-images/'+REV,
  'https://cdn.jsdelivr.net/gh/QuranHub/quran-pages-images@'+REV];
 const E=id=>d.getElementById(id), n=x=>String(x).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[+c]);
 const cancel=()=>new DOMException('Paused','AbortError');
 let dbPromise, run=null, count=0, phase='inspect', pendingCount=null, lastError='', epoch=0;
 function db(){
  if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
   const req=w.indexedDB.open(DB,1);let settled=false;
   const timer=w.setTimeout(()=>fail(Error('storage')),6000);
   function fail(err){if(settled)return;settled=true;w.clearTimeout(timer);reject(err||Error('storage'))}
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};
   req.onblocked=()=>fail(Error('storage'));req.onerror=()=>fail(req.error);
   req.onsuccess=()=>{const x=req.result;if(settled){x.close();return}settled=true;w.clearTimeout(timer);
    x.onversionchange=()=>{x.close();dbPromise=null};resolve(x)};
  }).catch(e=>{dbPromise=null;throw e});
  return dbPromise
 }
 async function access(mode,task){
  const x=await db();
  return new Promise((resolve,reject)=>{
   let t, r;
   try{
    if(mode==='readwrite'){try{t=x.transaction(STORE,mode,{durability:'strict'})}catch(_){t=x.transaction(STORE,mode)}}
    else t=x.transaction(STORE,mode);
    r=task(t.objectStore(STORE));
   }catch(e){reject(e);return}
   t.oncomplete=()=>resolve(r.result);
   t.onabort=t.onerror=()=>reject(r.error||t.error||Error('storage'));
  })
 }
 const keys=async()=>new Set((await access('readonly',s=>s.getAllKeys())).filter(k=>Number.isInteger(k)&&k>=1&&k<=TOTAL));
 const read=p=>access('readonly',s=>s.get(p));
 const write=(p,blob)=>access('readwrite',s=>s.put(blob,p));
 function numKeys(){return keys().then(s=>s.size)}
 function marked(){try{return w.localStorage.getItem(MARK)==='1'}catch(_){return false}}
 function mark(ok){try{if(ok)w.localStorage.setItem(MARK,'1');else w.localStorage.removeItem(MARK)}catch(_){}}
 function busy(){return !!run}
 function render(){
  const card=E('packCard'), status=E('packStatus'), bar=E('packProgress'), btn=E('packDownload'), stop=E('packPause');
  if(!card||!status||!bar||!btn||!stop)return;
  card.classList.toggle('done',phase==='done');card.classList.toggle('downloading',busy());
  bar.value=count;
  status.setAttribute('role','status');
  const progress=n(count)+' / ٦٠٤ صفحة محفوظة';
  const text={
   inspect:'جارٍ فحص التخزين…', ready:progress, resources:'جارٍ تجهيز ملفات الطبعة…',
   fetch:'جارٍ التنزيل · '+progress, done:'✓ ٦٠٤ صفحة جاهزة دون إنترنت',
   verify:'جارٍ التحقق من الصفحات المحفوظة…',
   paused:'التنزيل متوقف مؤقتًا · '+progress,
   network:'لم يكتمل التنزيل من المصدر · '+progress,
   storage:'تعذّر الحفظ على الجهاز. تحقق من المساحة المتاحة.',
   offline:'لا يوجد اتصال. يمكنك استكمال التنزيل لاحقًا.',
   stopping:'جارٍ إيقاف التنزيل…'};
  status.textContent=text[phase]||progress;
  btn.disabled=busy()||phase==='done'||phase==='inspect';
  btn.textContent=phase==='done'?'✓ المصحف محفوظ بالكامل':busy()?'جارٍ التنزيل…':
    count===TOTAL?'التحقق من النسخة المحفوظة':count?'استكمال تنزيل المصحف':'تنزيل المصحف كاملًا';
  stop.disabled=!busy()||!!run?.stop;stop.classList.toggle('hidden',!busy());
  stop.textContent='إيقاف مؤقت';
  const hint=card.querySelector('.packHint');
  if(hint)hint.textContent='تُحفظ صفحات الطبعة الأصلية والجديدة على الجهاز. يمكنك استكمال التنزيل لاحقًا. أصوات القراء تُنزّل بشكل منفصل.';
 }
 function reconcile(){
  if(run)return Promise.resolve(count);
  if(pendingCount)return pendingCount;
  const id=epoch;
  pendingCount=numKeys().then(k=>{
   if(id!==epoch||run)return count;
   count=k;
   if(marked()&&k===TOTAL)phase='done';
   else if(phase==='done'||phase==='inspect')phase='ready';
   render();return count;
  }).catch(()=>{if(id===epoch&&!run){phase='storage';render()}return count})
    .finally(()=>{pendingCount=null});
  return pendingCount
 }
 async function valid(b,hash){
  if(!(b instanceof Blob)||b.size<10000||b.size>=4000000||!/^[0-9a-f]{64}$/.test(hash))return false;
  const sha=new Uint8Array(await w.crypto.subtle.digest('SHA-256',await b.arrayBuffer()));
  return Array.from(sha,x=>x.toString(16).padStart(2,'0')).join('')===hash
 }
 async function fetchOne(url,r){
  if(r.stop)throw cancel();
  const c=new AbortController();r.controllers.add(c);
  let timer, body;
  const arm=ms=>{w.clearTimeout(timer);timer=w.setTimeout(()=>c.abort(),ms)};
  try{
   arm(15000);
   const response=await w.fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',signal:c.signal});
   if(!response.ok)throw Error('http '+response.status);
   if(response.body?.getReader){
    const chunks=[];let size=0;
    body=response.body.getReader();
    for(;;){
     arm(18000);const item=await body.read();if(item.done)break;
     size+=item.value.byteLength;if(size>=4000000)throw Error('size');chunks.push(item.value)
    }
    return new Blob(chunks,{type:'image/jpeg'});
   }
   arm(90000);
   return new Blob([await response.arrayBuffer()],{type:'image/jpeg'});
  }finally{
   w.clearTimeout(timer);r.controllers.delete(c);
   if(body){try{body.releaseLock()}catch(_){}}
   c.abort()
  }
 }
 async function fetchVerified(p,hash,r){
  for(const root of ROOTS){
   if(r.stop)throw cancel();
   try{
    const b=await fetchOne(root+'/kfgqpc/hafs-wasat/'+p+'.jpg',r);
    if(await valid(b,hash))return b
   }catch(e){if(r.stop)throw cancel()}
  }
  throw Error('network')
 }
 async function edition(){
  let api=w.__BASAIR_P230_RESOURCES__;
  for(let i=0;!api&&i<30;i++){
   await new Promise(resolve=>w.setTimeout(resolve,100));api=w.__BASAIR_P230_RESOURCES__
  }
  if(!api)throw Error('resources');
  await api.prepare();
  // The ordinary page rail is shared by pages 3–604. The two opening
  // pages each require a distinct verified asset. Other palettes tint green.
  for(const p of [1,2,3])if(!await api.ensureLocal(p)){
   await api.pageAsset(p,'green');
   if(!await api.ensureLocal(p))throw Error('storage');
  }
  const list=w.__BASAIR_P228_SOURCE_WORD_CATALOG__?.pages;
  if(list?.length!==TOTAL||list.some((x,i)=>x.page!==i+1||!/^[0-9a-f]{64}$/.test(x.sourceSha256)))throw Error('resources');
  return list
 }
 async function install(r){
  try{
   const old=await keys();count=old.size;render();
   if(r.stop)throw cancel();
   if(!w.crypto?.subtle)throw Error('storage');
   phase='resources';render();
   const catalog=await Promise.race([edition(),r.cancelled]);
   if(r.stop)throw cancel();
   const pages=[...old,...Array.from({length:TOTAL},(_,i)=>i+1).filter(p=>!old.has(p))];
   let index=0, validCount=0, consecutiveFailures=0, failed=[];
   phase='fetch';render();
   async function lane(){
    while(!r.stop&&!r.fatal&&consecutiveFailures<4&&index<pages.length){
     const p=pages[index++], h=catalog[p-1].sourceSha256;
     let okay=false;
     try{
      if(old.has(p)){
       okay=await valid(await read(p),h);
       if(!okay){count--;render()}
      }
     }catch(e){r.fatal=e;break}
     if(!okay){
      try{
       if(w.navigator.onLine===false)throw Error('offline');
       const data=await fetchVerified(p,h,r);if(r.stop)break;
       try{await write(p,data)}catch(e){r.fatal=e;break}
       count++
      }catch(e){
       if(r.stop)break;
       lastError=String(e?.message||e);failed.push(p);consecutiveFailures++;render();continue
      }
     }
     validCount++;consecutiveFailures=0;render()
    }
   }
   await Promise.all(Array.from({length:4},lane));
   if(r.stop)throw cancel();
   if(r.fatal)throw r.fatal;
   // Retry only isolated misses after a successful pass through the source.
   if(index===pages.length&&failed.length&&failed.length<=12&&consecutiveFailures<4){
    const retry=failed.slice();failed=[];consecutiveFailures=0;
    pages.splice(0,pages.length,...retry);index=0;
    for(const p of retry)old.delete(p);
    await Promise.all(Array.from({length:Math.min(4,pages.length)},lane));
   }
   if(r.stop)throw cancel();
   if(r.fatal)throw r.fatal;
   if(validCount!==TOTAL||failed.length)throw Error(w.navigator.onLine===false?'offline':'network');
   phase='verify';render();
   if(await numKeys()!==TOTAL)throw Error('storage');
   count=TOTAL;mark(true);phase='done';w.toast?.('اكتمل تنزيل المصحف وأصبح جاهزًا دون إنترنت');
   return true;
  }catch(e){
   lastError=String(e?.message||e);
   if(r.stop)phase='paused';
   else if(w.navigator.onLine===false||lastError==='offline')phase='offline';
   else if(['network','resources'].includes(lastError)||lastError.startsWith('resource-network:'))phase='network';
   else phase='storage';
   if(phase!=='paused')w.toast?.(phase==='storage'?'تعذّر حفظ حزمة المصحف. تحقق من المساحة المتاحة.':'لم يكتمل التنزيل. الصفحات المحفوظة لا تحتاج إلى إعادة التنزيل.');
   return false;
  }finally{
   if(run===r){run=null;w.packDownloading=false;render()}
  }
 }
 function start(){
  if(run||phase==='done')return run?.job||Promise.resolve(phase==='done');
  ++epoch;mark(false);
  const r={stop:false,controllers:new Set(),fatal:null};
  r.cancelled=new Promise((_,reject)=>{r.interrupt=()=>reject(cancel())});
  r.cancelled.catch(()=>{});
  run=r;w.packDownloading=true;phase='verify';lastError='';render();
  try{w.navigator.storage?.persist?.().catch(()=>{})}catch(_){}
  return r.job=install(r);
 }
 function pause(){
  if(!run||run.stop)return;run.stop=true;phase='stopping';render();
  run.interrupt();for(const c of run.controllers)c.abort()
 }
 function mount(){
  const btn=E('packDownload'),stop=E('packPause');if(!btn||!stop)return;
  // These are the original elements reparented by the Downloads library.
  btn.onclick=start;stop.onclick=pause;render();reconcile()
 }
 w.downloadMushafPack=start;w.stopPackDownload=pause;w.refreshPackStatus=reconcile;
 w.__BASAIR_P260_PACK__=Object.freeze({start,pause,state:()=>({phase,count,running:busy(),lastError})});
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})(window,document);
