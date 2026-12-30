/* P453 durable Tafsir local-import queue. Its storage is private to Tafsir;
 * no Tilawa/updater access and no deletion of installed interpretation rows.
 * Stage input in bounded chunks, resume immutable file ranges on relaunch,
 * checkpoint only after caller's verified source-specific storage commit. */
((w)=>{
'use strict';if(w.__BASAIR_TAFSIR_IMPORT_QUEUE__)return;
const DB='basair-tafsir-local-import-v1',META='jobs',CHUNKS='chunks',MARKS='checkpoints',CHUNK=1024*1024,MAX=1024*1024*1024,MAXREAD=16*1024*1024,COPY_BATCH=8;
const delay=t=>new Promise(r=>w.setTimeout(r,t)),num=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
let db=null,job=null,loaded=null,handler=null,auditor=null,task=null,stageTask=null,pauseRequested=false,lastPaint=0;const chunkCache=new Map();let chunkReads=0,chunkHits=0,copyTransactions=0,copyBlobChunks=0,copyBufferedChunks=0,resumeReadTransactions=0;
function err(m){throw Error(m)}
function open(){if(db)return db;db=new Promise((ok,no)=>{let q=w.indexedDB.open(DB,1);q.onupgradeneeded=()=>{const d=q.result;for(const name of [META,CHUNKS,MARKS])if(!d.objectStoreNames.contains(name))d.createObjectStore(name,{keyPath:'id'})};q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();db=null};d.onclose=()=>{db=null};ok(d)};q.onerror=q.onblocked=()=>{db=null;no(q.error||Error('تعذر فتح مخزن الاستيراد'))}});return db}
async function tx(names,mode,fn){let d=await open(),t;try{t=d.transaction(names,mode)}catch(e){db=null;d=await open();t=d.transaction(names,mode)}
 return new Promise((ok,no)=>{let value;try{fn(t,x=>value=x)}catch(e){try{t.abort()}catch(_){}no(e);return}t.oncomplete=()=>ok(value);t.onerror=t.onabort=()=>no(t.error||Error('تعذر حفظ قائمة الاستيراد'))})}
const get=(store,key)=>tx([store],'readonly',(t,set)=>{const q=t.objectStore(store).get(key);q.onsuccess=()=>set(q.result)});
const persist=()=>tx([META],'readwrite',t=>t.objectStore(META).put({...job,id:'active'}));
function chunkKey(j,i,n){return j.token+':'+i+':'+n}
function markPrefix(j,i){return j.token+':'+i+':'}
function markKeys(j,i){const pre=markPrefix(j,i);return tx([MARKS],'readonly',(t,set)=>{const q=t.objectStore(MARKS).getAllKeys(IDBKeyRange.bound(pre,pre+'\uffff'));q.onsuccess=()=>set((q.result||[]).map(k=>String(k).slice(pre.length)))})}
function cleanup(j){const pre=j.token+':';return tx([CHUNKS,MARKS],'readwrite',t=>{for(const name of [CHUNKS,MARKS]){const q=t.objectStore(name).openKeyCursor(IDBKeyRange.bound(pre,pre+'\uffff'));q.onsuccess=()=>{const c=q.result;if(c){t.objectStore(name).delete(c.primaryKey);c.continue()}}}})}
function snapshot(){if(!job)return {phase:'idle',busy:!!stageTask||!!task};const items=job.items||[];return {phase:job.phase,busy:!!stageTask||!!task,stagedBytes:job.stagedBytes,totalBytes:job.totalBytes,totalUnits:items.length?items.reduce((n,i)=>n+(i.expected||0),0):null,verifiedUnits:items.reduce((n,i)=>n+(i.verified||0),0),files:job.files.length,items:items.map(({index,kind,status,expected,verified,failed,types,error,hintType})=>({index,kind,status,expected,verified,failed:failed||0,types:types||[],error:error||null,hintType:hintType||null})),itemIndex:job.itemIndex??0,currentType:job.currentType||null,currentSurah:job.currentSurah||null,error:job.error||null,totalFailed:items.reduce((n,i)=>n+(i.failed||0),0),interruptedCopy:job.phase==='copying'&&!stageTask,complete:job.phase==='complete'}}
function emit(force=false){const now=Date.now();if(!force&&now-lastPaint<200)return;lastPaint=now;try{w.dispatchEvent(new CustomEvent('basair:p453-import-progress',{detail:snapshot()}))}catch(_){}}
async function init(){if(!loaded)loaded=(async()=>{job=await get(META,'active')||null;if(job?.phase==='complete')void cleanup(job).catch(()=>{});emit(true);return snapshot()})().catch(e=>{loaded=null;throw e});return loaded}
async function cachedChunk(j,i,n){const key=chunkKey(j,i,n);if(chunkCache.has(key)){const v=chunkCache.get(key);chunkCache.delete(key);chunkCache.set(key,v);chunkHits++;return v}const row=await get(CHUNKS,key);chunkReads++;if(row?.data instanceof ArrayBuffer||row?.data instanceof w.Blob){chunkCache.set(key,row);while(chunkCache.size>2)chunkCache.delete(chunkCache.keys().next().value)}return row}
function virtual(j,index,start=0,len=j.files[index].size-start){if(!num(index,0,j.files.length-1)||!num(start,0,j.files[index].size)||!num(len,0,j.files[index].size-start))err('نطاق ملف غير صالح');
 return {size:len,name:j.files[index].name,type:'application/octet-stream',
 slice(a=0,b=len){if(!num(a,0,len)||!num(b,a,len))err('نطاق قراءة غير صالح');return virtual(j,index,start+a,b-a)},
 async arrayBuffer(){if(len>MAXREAD)err('يجب قراءة الحزمة تدريجيًا');const out=new Uint8Array(len);let pos=0;while(pos<len){const abs=start+pos,ci=Math.floor(abs/CHUNK),inChunk=abs%CHUNK,row=await cachedChunk(j,index,ci),need=Math.min(len-pos,CHUNK-inChunk);if(!row||!(row.data instanceof ArrayBuffer||row.data instanceof w.Blob)||inChunk+need>(row.data instanceof w.Blob?row.data.size:row.data.byteLength))err('النسخة المحلية غير مكتملة');const data=row.data instanceof w.Blob?new Uint8Array(await row.data.slice(inChunk,inChunk+need).arrayBuffer()):new Uint8Array(row.data,inChunk,need);out.set(data,pos);pos+=need}return out.buffer},
 async text(){return new TextDecoder('utf-8',{fatal:true}).decode(await this.arrayBuffer())},
 async asBlob(){const parts=[];let pos=0;while(pos<len){const abs=start+pos,ci=Math.floor(abs/CHUNK),inChunk=abs%CHUNK,row=await cachedChunk(j,index,ci),need=Math.min(len-pos,CHUNK-inChunk);
  if(!row||!(row.data instanceof ArrayBuffer||row.data instanceof w.Blob))err('النسخة المحلية غير مكتملة');
  const b=row.data instanceof w.Blob?row.data:new w.Blob([row.data]);if(inChunk+need>b.size)err('النسخة المحلية غير مكتملة');
  parts.push(b.slice(inChunk,inChunk+need));pos+=need;if(parts.length%16===0)await delay(0)
 }const b=new w.Blob(parts,{type:'application/vnd.basair.offline-package'});if(b.size!==len)err('حجم الملف غير مطابق');return b}}
}
const head=async f=>new TextDecoder().decode(await f.slice(0,Math.min(f.size,8)).arrayBuffer());
const u32=async(f,off)=>{if(off+4>f.size)err('ملف ناقص');return new DataView(await f.slice(off,off+4).arrayBuffer()).getUint32(0,true)};
async function describe(j,fi,offset,len,index){let f=virtual(j,fi,offset,len),magic=await head(f),expected=1,kind='legacy';if(magic==='BQREF001'||magic==='BQREF002'){let n=await u32(f,8);if(!num(n,2,8*1024*1024)||12+n+4>len)err('طول الفهرس غير صحيح');expected=await u32(f,12+n);if(!num(expected,114,114*12)||expected%114!==0)err('عدد السور غير صالح');kind='reference'}else if(magic==='BQMUY001'){expected=114;kind='muyassar'}else if(magic==='BQTALL01'||magic==='BQALL001')err('حزمة متداخلة غير صالحة');else if(magic==='BQAUCH01')kind='audio';else if(magic==='BQVP0001')kind='vector';else if(['BASMUS01','BQMEAN01','BQIRAB01'].includes(magic)||len===10399078)kind='device';return {index,fi,offset,len,kind,expected,verified:0,failed:0,status:'pending',types:[],hintType:({BASMUS01:'pages',BQMEAN01:'meanings',BQIRAB01:'irab',BQAUCH01:'audio',BQVP0001:'vector',BQMUY001:'muyassar',BQTAFS01:'concise'})[magic]||(len===10399078?'meanings':null)}}
async function plan(j){const items=[];for(let fi=0;fi<j.files.length;fi++){const f=virtual(j,fi),magic=await head(f);if(magic!=='BQTALL01'&&magic!=='BQALL001'){items.push(await describe(j,fi,0,f.size,items.length));continue}if(f.size<12)err('حزمة ناقصة');const n=await u32(f,8);if(!num(n,1,400)||items.length+n>400)err('عدد الحزم غير صالح');let off=12;for(let i=0;i<n;i++){let len=await u32(f,off);off+=4;if(!num(len,8,f.size-off))err('ملف ناقص');items.push(await describe(j,fi,off,len,items.length));off+=len}if(off!==f.size)err('بيانات زائدة')}if(!items.length||items.length>400)err('لا توجد ملفات مفهومة');return items}
function filesOK(files){return files?.length&&files.length<=114&&files.every(f=>f&&typeof f.slice==='function'&&num(f.size,1,MAX))&&files.reduce((n,f)=>n+f.size,0)<=MAX}
function sameBytes(a,b){if(!(a instanceof ArrayBuffer)||a.byteLength!==b.byteLength)return false;let aa=new Uint8Array(a),bb=new Uint8Array(b);for(let i=0;i<aa.length;i++)if(aa[i]!==bb[i])return false;return true}
async function stage(files){
 await init();if(!filesOK(files))err('عدد أو حجم الملفات غير مدعوم');if(stageTask||task)err('تجري عملية استيراد أخرى');
 if(job&&job.phase!=='copying'&&job.phase!=='complete')err('أكمل الحزمة المعلقة أو ألغ نسختها المؤقتة أولاً');
 chunkCache.clear();chunkReads=0;chunkHits=0;copyTransactions=0;copyBlobChunks=0;copyBufferedChunks=0;resumeReadTransactions=0;stageTask=(async()=>{
  if(job?.phase==='complete'){await cleanup(job);job=null}
  if(!job){const token=typeof w.crypto?.randomUUID==='function'?w.crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2);job={id:'active',token,phase:'copying',created:Date.now(),files:files.map(f=>({size:f.size,name:String(f.name||'حزمة').slice(0,120),done:0})),totalBytes:files.reduce((n,f)=>n+f.size,0),stagedBytes:0,items:[],error:null};await persist()}
  if(files.length!==job.files.length||files.some((f,i)=>f.size!==job.files[i].size))err('اختر نفس الملف لاستكمال النسخ، أو ألغ النسخة المؤقتة.');
  job.error=null;await persist();emit(true);
  for(let i=0;i<files.length;i++){const f=files[i],desc=job.files[i];
   // Re-selecting an interrupted file still checks EVERY staged byte.
   // Group existing 1-MiB keys in one readonly transaction per batch.
   for(let off=0;off<desc.done;){
    const ranges=[];for(let n=0;n<COPY_BATCH&&off<desc.done;n++){const len=Math.min(CHUNK,desc.size-off);ranges.push({off,len});off+=len}
    const rows=await tx([CHUNKS],'readonly',(t,set)=>{const store=t.objectStore(CHUNKS),requests=ranges.map(r=>store.get(chunkKey(job,i,Math.floor(r.off/CHUNK))));let pending=requests.length;for(const q of requests)q.onsuccess=()=>{if(--pending===0)set(requests.map(x=>x.result))}});resumeReadTransactions++;
    for(let n=0;n<ranges.length;n++){const r=ranges[n],old=rows[n],next=await f.slice(r.off,r.off+r.len).arrayBuffer(),prior=old?.data instanceof w.Blob?await old.data.arrayBuffer():old?.data;if(!sameBytes(prior,next))err('الملف المحدد لا يطابق الجزء المنسوخ')}
    await delay(0)
   }
   // Keep the original durable 1-MiB key scheme and commit progress atomically
   // with up to 8 MiB of chunks. Native File/Blob slices avoid a JS ArrayBuffer
   // allocation/copy for every chunk; non-Blob virtual sources retain the
   // bounded byte-copy fallback. All source-specific digest gates are intact.
   for(let off=desc.done;off<desc.size;){
    const parts=[];let bytes=0,blobCount=0,bufferCount=0;
    for(let n=0;n<COPY_BATCH&&off<desc.size;n++){
     const len=Math.min(CHUNK,desc.size-off),slice=f.slice(off,off+len);let data;
     if(slice instanceof w.Blob&&slice.size===len){data=slice;blobCount++}
     else{const buf=await slice.arrayBuffer();if(buf.byteLength!==len)err('تعذر قراءة الملف كاملاً');data=new w.Blob([buf]);bufferCount++}
     parts.push({id:chunkKey(job,i,Math.floor(off/CHUNK)),data});bytes+=len;off+=len
    }
    async function commit(batch){
     desc.done+=bytes;job.stagedBytes+=bytes;
     try{await tx([META,CHUNKS],'readwrite',t=>{const store=t.objectStore(CHUNKS);for(const part of batch)store.put(part);t.objectStore(META).put({...job,id:'active'})})}catch(e){desc.done-=bytes;job.stagedBytes-=bytes;throw e}
    }
    try{await commit(parts)}catch(e){
     // Some older WebViews may refuse File-backed Blob cloning. Retry only
     // that compatibility error with bounded detached Blob data, never quota
     // exhaustion or generic storage errors. The failed atomic cursor is reset.
     if(!blobCount||!['DataCloneError','NotReadableError'].includes(e?.name))throw e;
     const detached=[];
     for(const part of parts){const buf=await part.data.arrayBuffer();if(buf.byteLength!==part.data.size)err('تعذر قراءة الملف كاملاً');detached.push({id:part.id,data:new w.Blob([buf])})}
     await commit(detached);bufferCount+=blobCount;blobCount=0
    }
    copyTransactions++;copyBlobChunks+=blobCount;copyBufferedChunks+=bufferCount;emit();await delay(0)
   }
  }
  if(job.stagedBytes!==job.totalBytes)err('النسخة المحلية غير مكتملة');
  job.phase='ready';job.error=null;await persist();return snapshot()
 })();
 try{await stageTask} catch(e){job.error=String(e?.message||'تعذر النسخ').slice(0,240);job.phase='copying';await persist().catch(()=>{});throw e}
 finally{stageTask=null;emit(true)}
 void resume(false);return snapshot();
}
async function checkpoint(j,item,keys,k,type,s){if(typeof k!=='string'||k.length>150||keys.has(k))return;if(keys.size>=item.expected)err('تجاوز عدد السور في الحزمة');keys.add(k);item.verified=keys.size;j.currentType=String(type||'');j.currentSurah=num(s,1,114)?s:null;
 try{await tx([MARKS,META],'readwrite',t=>{t.objectStore(MARKS).put({id:markPrefix(j,item.index)+k});t.objectStore(META).put({...j,id:'active'})})}catch(e){keys.delete(k);item.verified=keys.size;throw e}emit()}
async function run(force){if(!handler||!auditor||!job||stageTask)return snapshot();if(job.phase==='copying'||job.phase==='complete'||job.phase==='paused'&&!force||job.phase==='error'&&!force)return snapshot();
 pauseRequested=false;job.phase='running';job.error=null;await persist();emit(true);
 try{
  if(!job.items.length){job.items=await plan(job);await persist();emit(true)}
  for(const item of job.items){
   if(pauseRequested)break;if(item.status==='done')continue;job.itemIndex=item.index;item.status='running';item.failed=0;const keys=new Set(await markKeys(job,item.index));item.verified=keys.size;await persist();emit(true);
   try{
    const f=virtual(job,item.fi,item.offset,item.len),r=await handler(f,item,{doneKeys:[...keys],shouldPause:()=>pauseRequested,checkpoint:(k,t,s)=>checkpoint(job,item,keys,k,t,s),progress:q=>{job.currentType=q?.type||null;job.currentSurah=q?.s||null;item.failed=q?.failed||0;emit()}});
    if(r?.paused||pauseRequested){item.status='pending';break}
    if(!r||!num(r.good,0,item.expected)||!num(r.duplicate,0,item.expected))err('نتيجة تحقق غير صالحة');
    item.deviceProof=r.deviceProof||item.deviceProof||null;item.types=Array.isArray(r.types)?r.types:[];item.surahs=Array.isArray(r.surahs)?r.surahs:[];
    if(['legacy','device','audio','vector'].includes(item.kind)&&r.good+r.duplicate===item.expected&&!keys.size)await checkpoint(job,item,keys,'verified-legacy',r.type||'legacy',0);
    if(r.good+r.duplicate!==item.expected||keys.size!==item.expected||r.failed){item.status='error';item.failed=Math.max(1,r.failed||item.expected-keys.size);item.error='بعض السور غير مطابقة أو تعذر حفظها'+(r.errors?.[0]?.kind?' ('+r.errors[0].kind+')':'')}
    else{item.status='done';item.failed=0;item.error=null}
   }catch(e){item.status='error';item.failed=Math.max(1,item.expected-item.verified);item.error=(e?.name==='QuotaExceededError'?'مساحة التخزين غير كافية. حرر مساحة ثم استأنف.':String(e?.name||'')+' '+String(e?.message||'تعذر حفظ الملف')).trim().slice(0,200);
    // Keep every successful checkpoint. A transient storage/permission
    // error can be retried; other independently verified child files can run.
   }
   await persist();emit(true);await delay(0)
  }
  if(pauseRequested){job.phase='paused';job.error=null;await persist();return snapshot()}
  // A final audit is authoritative, not just the queue's own counters.
  for(const item of job.items){if(item.status!=='done')continue;let ok=false;try{ok=await auditor(item)}catch(_){}if(!ok){item.status='error';item.failed=Math.max(1,item.expected-item.verified);item.error='لم يكتمل التحقق النهائي للملف'}}
  if(job.items.every(i=>i.status==='done'&&i.verified===i.expected)){job.phase='complete';job.currentType=null;job.currentSurah=null;job.error=null;await persist();await cleanup(job).catch(()=>{})}
  else{job.phase='error';job.error='المحتوى الموثق محفوظ. '+(job.items.find(i=>i.status==='error')?.error||'بقيت وحدات غير مكتملة؛ استأنف الاستيراد.');await persist()}
 }catch(e){job.phase='error';job.error=String(e?.message||'تعذر الاستيراد').slice(0,240);await persist().catch(()=>{})}
 return snapshot()
}
async function resume(force=false){await init();if(task)return task;if(!job||!handler||!auditor||stageTask)return snapshot();if(!['ready','running'].includes(job.phase)&&!(force&&['paused','error'].includes(job.phase)))return snapshot();task=run(force);try{return await task}finally{task=null;chunkCache.clear();emit(true)}}
function pause(){if(!task)return false;pauseRequested=true;emit(true);return true}
async function discard(){await init();if(stageTask||task)err('أوقف العملية قبل الإلغاء');if(!job)return false;const old=job;await tx([META],'readwrite',t=>t.objectStore(META).delete('active'));job=null;await cleanup(old);emit(true);return true}
function configure(h,a){handler=h;auditor=a;const wake=()=>{if(w.document?.visibilityState==='hidden')return;void init().then(async()=>{if(job?.phase==='error'&&/AbortError|InvalidStateError|transaction|تعذر حفظ قائمة الاستيراد|لم تكتمل جميع الحزم؛ المحتوى الموثق محفوظ/i.test(job.error||'')&&(job.autoRetries||0)<2){job.autoRetries=(job.autoRetries||0)+1;await persist();return resume(true)}return resume(false)}).catch(()=>{})};wake();w.addEventListener('pageshow',wake);w.document?.addEventListener('visibilitychange',wake)}
w.__BASAIR_TAFSIR_IMPORT_QUEUE__=Object.freeze({init,configure,stage,resume,pause,discard,status:snapshot,metrics:()=>({chunkReads,chunkHits,cachedChunks:chunkCache.size,copyTransactions,copyBlobChunks,copyBufferedChunks,resumeReadTransactions})});
})(window);

/* P449: direct native chooser compatible with V720 mode 0 + Basair accept token; bounded content-based import. */
/* P447: compact library with collapsed details and genuine progress.
 * P446: complete, verified reference library; portable individual/all imports.
 * P444: visual source distinction and consistent Basair cards; P442 mechanisms unchanged.
 * P442: compact Tafsir package center on independent P441 content delivery. Reuses the pinned P323 concise importer,
 * P434 exact Muyassar engine and P435 signed expanded catalog. No external
 * reference is presented as a downloadable verified book. */
((w,d)=>{
'use strict';if(w.__BASAIR_P437_PACKAGES__)return;
const E=id=>d.getElementById(id),O=()=>w.__BASAIR_P434_TAFSIR_OFFLINE__,X=()=>w.__BASAIR_P435_EXPANDED__,I=()=>w.__BASAIR_P323_IMPORT__,K=()=>w.__BASAIR_P323_KNOWLEDGE__,L=()=>w.__BASAIR_TAFSIR_STEP107__,S=()=>w.__BASAIR_TAFSIR_STEP2__;
const CONCISE_BYTES=3307450,CONCISE_RAW=3307442,CONCISE_SHA='cbee9dbda5dbbc89f2dfd5c1e7e8f8fab29471f5b65572d2a3faf4bf925b14e3',MAX=16*1024*1024,MAXBUNDLE=1024*1024*1024;
const SAFWA='safwat_al_tafasir';const REF=[['safwat_al_tafasir','صفوة التفاسير - محمد علي الصابوني'],['nasafi','مدارك التنزيل للنسفي'],['zubda','زبدة التفسير'],['tabari','تفسير الطبري'],['ibn_atiyya','المحرر الوجيز لابن عطية'],['shawkani','فتح القدير للشوكاني'],['saadi','تفسير السعدي'],['ibn_kathir','تفسير ابن كثير'],['baghawi','تفسير البغوي'],['qurtubi','تفسير القرطبي'],['jalalayn','تفسير الجلالين'],['tahrir','التحرير والتنوير'],['muharrar','التفسير المحرّر']];
const COUNTS=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
// In V720 the bundled Android WebChromeClient only accepts MODE_OPEN (0)
 // with the Basair proprietary accept marker; OPEN_MULTIPLE and ClipData are
 // explicitly rejected by native code. Browser file inputs may remain multiple.
const nativeSingle=!!(w.BasairNativeMushaf||w.BasairApp||w.BasairSpeech||/Android.*(?:; wv\)|Version\/4\.0)/i.test(w.navigator?.userAgent||'')&&(/\bwv\b/i.test(w.navigator?.userAgent||'')||w.location?.protocol==='file:'));
const pickerAccept='application/vnd.basair.offline-package,.basair';
const SEC={ayah:'تفسير الآيات',surah_intro:'مقدمة السورة',surah_thread:'خيط السورة'};
const num=n=>new Intl.NumberFormat('ar-u-nu-arab',{maximumFractionDigits:2}).format(n);
const size=n=>Number.isSafeInteger(n)&&n>=0?(n>=1048576?num(n/1048576)+' م.ب':num(n/1024)+' ك.ب'):'غير محدد';
const openNow=()=>!!E('v194T107LibraryCenter')?.classList.contains('show');
const delay=t=>new Promise(r=>w.setTimeout(r,t));
const sha=async a=>Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',a)),b=>b.toString(16).padStart(2,'0')).join('');
let libObserver=null,bodyObserver=null,refreshing=null,refreshAgain=false,busy=false,jobTicker=0,latest=null,conciseInstalled=false,expanded=null,message='',messageError=false,opened=false;
// P441: independently signed Basair expanded content feed; no comprehensive update calls.
let expandedCandidate=null,expandedCheckJob=null,expandedApplyJob=null;
let batchJob=null,referenceImporting=false;
let conciseCandidate=null,conciseCheckJob=null,conciseApplyJob=null;
let libraryPage='main',lastAutoCheck=0,autoJob=null,autoTimer=0,legacyContentWrite=false,deferredDrain=null;const DEFER_KEY='basair.tafsir.content.pending.v1';const AUTO_KEY='basair.tafsir.content.auto.v1',EXPANDED_AUTO_KEY='basair.tafsir.expanded.auto.v1',NOTICE_KEY='basair.tafsir.content.notice.v1';
function preference(k,fallback=''){try{return w.localStorage.getItem(k)??fallback}catch(_){return fallback}}
function setPreference(k,v){try{w.localStorage.setItem(k,v)}catch(_){}}
// P493: independent expanded auto-download defaults ON only with no explicit
// existing preference. Legacy off/on remains authoritative until the user
// changes an independent switch; concise retains its existing opt-in.
function autoEnabled(type='concise'){const old=preference(AUTO_KEY);if(type==='expanded'){const choice=preference(EXPANDED_AUTO_KEY);return choice===''?old!=='0':choice==='1'}return old==='1'}
function setAutoEnabled(type,on){if(type==='expanded'){setPreference(EXPANDED_AUTO_KEY,on?'1':'0');return}
 // Preserve inherited expanded choice before changing the legacy concise key.
 if(preference(EXPANDED_AUTO_KEY)==='')setPreference(EXPANDED_AUTO_KEY,autoEnabled('expanded')?'1':'0');
 setPreference(AUTO_KEY,on?'1':'0')
}
// Reference and Muyassar imports write their own stores; staging files writes
// only the import queue. Never block independent signed Basair downloads on
// copying, a paused/error receipt, reference import or its inventory checks.
function basairContentBlocked(){const legacy=I()?.status?.();return legacyContentWrite||(legacy?.busy&&legacy?.section==='tafsir')}
function pendingBasair(){try{const a=JSON.parse(preference(DEFER_KEY,'[]'));return new Set(Array.isArray(a)?a.filter(x=>x==='concise'||x==='expanded'):[])}catch(_){return new Set()}}
function setPendingBasair(type,on){const a=pendingBasair();if(on)a.add(type);else a.delete(type);setPreference(DEFER_KEY,JSON.stringify([...a]))}
function queueBasairManual(type){setPendingBasair(type,true);const msg='سيبدأ التنزيل تلقائيًا بعد اكتمال استيراد نفس المحتوى.';if(type==='concise')conciseUpdateState(msg,'بانتظار الاستيراد');else expandedUpdateState(msg,'بانتظار الاستيراد')}
async function drainPendingBasair(){if(deferredDrain)return deferredDrain;if(basairContentBlocked()||w.navigator.onLine===false||d.hidden)return;const pending=pendingBasair();if(!pending.size)return;deferredDrain=(async()=>{for(const type of pending){if(basairContentBlocked())break;if(type==='concise'){if(conciseCheckJob)await conciseCheckJob;if(!conciseCandidate)await checkConciseUpdate();if(conciseCandidate&&!basairContentBlocked())await conciseUpdateAction()}else{if(expandedCheckJob)await expandedCheckJob;if(!expandedCandidate)await checkExpandedUpdate();if(expandedCandidate&&!basairContentBlocked())await expandedUpdateAction()}}})();try{await deferredDrain}finally{deferredDrain=null}}

function paintBasairSummary(){const c=latest?.basair,e=expanded,n=Number(!!conciseCandidate)+Number(!!expandedCandidate);text('p457BasairSummary',(c&&Number.isSafeInteger(c.ayahs)?'المختصر '+num(c.ayahs)+' آية':'المختصر')+' · '+(e&&Number.isSafeInteger(e.installedAyahs)?'الموسّع '+num(e.installedAyahs)+' آية':'الموسّع'));const badge=E('p457BasairNotice');if(badge){if(badge.hidden!==(n===0))badge.hidden=n===0;text('p457BasairNotice',n===2?'تحديثان جديدان':'تحديث جديد')} }
function notifyOffer(){const hashes=[conciseCandidate?.digest,expandedCandidate?.digest].filter(Boolean).sort().join(':');if(!hashes||hashes===preference(NOTICE_KEY))return;setPreference(NOTICE_KEY,hashes);try{w.__BASAIR_TAFSIR_CORE__?.toast?.('تحديث جديد لتفسير بصائر القرآن في مكتبة التفاسير')}catch(_){} }
// A background discovery scan must not steal first paint/scroll time.
// Explicit library reads and manually requested downloads remain foreground.
let autoPending=false,autoIdleTimer=0,autoImportBusy=false;
const interactiveViewIds=['tilawaIndex','mushafReader','tafsirReader','tafsirIndex','h24Hub','hifz','quranLibrary'];
function updateAutoImportBusy(q){autoImportBusy=!!q?.busy||['ready','running'].includes(q?.phase)}
function readerBusy(){
 // Defers only automatic content discovery/start; explicit owner downloads,
 // existing installed units and native reading remain unchanged. Actual
 // navigation IDs are those used by the existing app-wide acceptance harness.
 if(autoImportBusy||I()?.status?.()?.busy||E('v211DownloadSheet')?.classList.contains('open'))return true;
 if(openNow())return false;
 return interactiveViewIds.some(id=>E(id)?.classList.contains('active'))
}
function deferAutomatic(){autoPending=true}
function wakeAutomaticWhenIdle(){if(!autoPending||readerBusy()||d.hidden||autoIdleTimer)return;autoIdleTimer=w.setTimeout(()=>{autoIdleTimer=0;if(autoPending&&!readerBusy()&&!d.hidden)void autoCheck(true)},180)}
async function autoCheck(force=false){
 if(w.navigator.onLine===false||d.hidden||batchJob)return;
 if(!force&&!autoPending&&Date.now()-lastAutoCheck<180000)return;
 if(readerBusy()){deferAutomatic();return}
 if(autoJob)return autoJob;
 autoPending=false;lastAutoCheck=Date.now();
 autoJob=(async()=>{await Promise.allSettled([checkConciseUpdate(true),checkExpandedUpdate(true)]);paintBasairSummary();notifyOffer();
 if(readerBusy()){deferAutomatic();return}
 if((autoEnabled('concise')||autoEnabled('expanded'))&&!basairContentBlocked()){
  if(autoEnabled('concise')&&conciseCandidate)await conciseUpdateAction();
  if(readerBusy()){deferAutomatic();return}
  if(autoEnabled('expanded')&&expandedCandidate&&!basairContentBlocked())await expandedUpdateAction();paintBasairSummary()
 }
 await drainPendingBasair()
 })();try{await autoJob}finally{autoJob=null;wakeAutomaticWhenIdle()}
}
function showLibraryPage(next){libraryPage=next;const box=E('p437Packages');if(!box)return;if(box.dataset.p457Page!==next)box.dataset.p457Page=next;for(const id of ['p457Main','p457ImportPage','p457BasairPage']){let x=E(id);if(x){const hide=id!==({main:'p457Main',import:'p457ImportPage',basair:'p457BasairPage'}[next]);if(x.hidden!==hide)x.hidden=hide}}const sc=E('v194T107LibraryScroll');if(sc)sc.scrollTop=0;if(next==='basair'){void refresh();void autoCheck(true)}else if(next==='import')drawDurableImport();paintBasairSummary()}
// The existing Tafsir native Back dispatcher activates this original close button.
w.addEventListener('click',e=>{if(libraryPage!=='main'&&openNow()&&e.target?.closest?.('#v194T107LibraryBack')){e.preventDefault();e.stopImmediatePropagation();showLibraryPage('main')}},true);
const Q=()=>w.__BASAIR_TAFSIR_IMPORT_QUEUE__,queueActive=()=>['ready','running'].includes(Q()?.status?.()?.phase),queuePending=()=>['ready','running','paused','error','copying'].includes(Q()?.status?.()?.phase);
const C=()=>w.__BASAIR_CONCISE_CONTENT__,R=()=>w.__BASAIR_REFERENCE_CONTENT__,refStates=new Map(),refJobs=new Set(),localUnknown=new Set();
function exactCount(x,max){return Number.isSafeInteger(x)&&x>=0&&x<=max}
function batchMetrics(o){return o&&exactCount(o.surahs,114)&&exactCount(o.downloadBytes,Number.MAX_SAFE_INTEGER)?(o.surahs===0&&o.downloadBytes===0?'فهرس فقط · دون تنزيل ملفات':num(o.surahs)+' سورة · '+size(o.downloadBytes)):'تفاصيل الدفعة غير متاحة'}
function batchProgress(prefix,done,total,doneSurahs,totalSurahs){
 const bar=E(prefix+'Progress'),coverage=E(prefix==='p442ConciseBatch'?'p437PkgConciseProgress':'p437PkgExpandedProgress'),known=exactCount(done,Number.MAX_SAFE_INTEGER)&&exactCount(total,Number.MAX_SAFE_INTEGER)&&done<=total&&total>0,knownSurahs=exactCount(doneSurahs,114)&&exactCount(totalSurahs,114)&&totalSurahs>0&&doneSurahs<=totalSurahs;
 if(bar){bar.hidden=!known;if(known)setProgress(bar.id,done,total)}if(coverage)coverage.hidden=known;
 const msg=(knownSurahs?num(doneSurahs)+' من '+num(totalSurahs)+' سورة · ':'')+(known?'حُفظ '+size(done)+' من '+size(total)+' · '+num(done/total*100)+'٪':total===0?'تحديث الفهرس دون ملفات جديدة':'التقدم غير محدد');
 text(prefix+'ProgressText',msg)
}
function clearBatchProgress(prefix){const b=E(prefix+'Progress'),c=E(prefix==='p442ConciseBatch'?'p437PkgConciseProgress':'p437PkgExpandedProgress');if(b)b.hidden=true;if(c)c.hidden=false;text(prefix+'ProgressText','')}
function batchControls(prefix){
 const bar=progress(prefix+'Progress');bar.hidden=true;return [bar,field('small',prefix+'ProgressText','p442BatchProgressText','')]
}
function validOffer(c){return !!c&&typeof c.available==='boolean'&&(!c.available||typeof c.digest==='string'&&/^[a-f0-9]{64}$/i.test(c.digest)&&exactCount(c.surahs,114)&&exactCount(c.downloadBytes,Number.MAX_SAFE_INTEGER))}
function currentConciseBadge(s=latest?.basair){
 if(conciseCandidate){paintBadge('p439ConciseBadge',conciseCandidate.surahs===0&&conciseCandidate.downloadBytes===0?'فهرس جديد':'تحديث متاح','warn');return}
 const known=!!s&&Number.isSafeInteger(s.ayahs)&&Number.isSafeInteger(s.surahs);
 paintBadge('p439ConciseBadge',known?(s.ayahs===6236?'محتوى محلي':'محتوى متاح جزئيًا'):'جارٍ الفحص',known?'ready':'muted')
}

function node(tag,cls,txt){const x=d.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x}
function button(label,fn,id){const b=node('button','p437PkgButton',label);b.type='button';if(id)b.id=id;b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();void fn()});return b}
function text(id,value){const x=E(id);if(x&&x.textContent!==value)x.textContent=value}
function toggle(id,disabled){const x=E(id);if(x){if(id==='p437PkgPick'){const input=E('p437PkgInput');if(input)input.disabled=!!disabled;x.setAttribute('aria-disabled',String(!!disabled));x.dataset.disabled=String(!!disabled)}else x.disabled=!!disabled}}
function state(){const p=S()?.state?.()||{};return {s:Number(p.s)||1,a:Number(p.a)||1}}
function openSource(type){const p=state();L()?.closeLibrary?.();if(type==='basair-expanded')w.__BASAIR_P436_SOURCE__?.openExpanded?.(p.s,p.a,'ayah');else if(typeof w.__BASAIR_P436_SOURCE__?.openSource==='function')w.__BASAIR_P436_SOURCE__.openSource(p.s,p.a,type);else if(type!=='zubda')S()?.open?.(p.s,p.a,type)}
function card(title,sub,kind){
 const n=node('article','p437PkgCard');n.dataset.source=kind;const head=node('header','p437PkgCardHead');head.append(node('b','',title),node('small','p437PkgSub',sub));n.append(head);return n
}
function group(title,sub,id){
 const n=field('section',id,'p439PkgGroup'),h=node('header','p439PkgGroupHead');
 h.append(node('b','',title),node('small','',sub));n.append(h);return n
}
function metrics(...xs){const a=node('div','p439PkgMetrics');a.append(...xs);return a}
function badge(id,label,state='muted'){const x=field('span',id,'p439PkgBadge',label);x.dataset.state=state;return x}
function paintBadge(id,label,state='muted'){text(id,label);const b=E(id);if(b&&b.dataset.state!==state)b.dataset.state=state}
function countField(id){return field('small',id,'','جارٍ التحقق…')}
function completeSurahs(p){
 const by=new Map();for(const x of p){if(x.section!=='ayah'||x.state!=='installed')continue;let set=by.get(x.surah);if(!set){set=new Set();by.set(x.surah,set)}for(let a=x.from;a<=x.to;a++)set.add(a)}
 let complete=0;for(const [surah,set] of by)if(set.size===COUNTS[surah-1])complete++;
 return {complete,withContent:by.size};
}
function updateExpandedBadge(){
 const s=expanded;
 if(expandedCandidate){paintBadge('p439ExpandedBadge',expandedCandidate.surahs===0&&expandedCandidate.downloadBytes===0?'فهرس جديد':'تحديث متاح','warn');return}
 if(!s||s.availability==='catalog-unavailable'){paintBadge('p439ExpandedBadge','غير متاح للفحص');return}
 if(s.availability==='pending'){paintBadge('p439ExpandedBadge','بانتظار المحتوى');return}
 if(s.installedPackages===s.approvedPackages&&s.approvedPackages>0){paintBadge('p439ExpandedBadge','الحزم المعتمدة مثبتة','ready');return}
 paintBadge('p439ExpandedBadge',s.installedPackages?'مثبت جزئيًا':'حزم متاحة','warn')
}
function actions(...xs){const a=node('div','p437PkgActions');a.append(...xs);return a}
function field(tag,id,cls,txt){const x=node(tag,cls,txt);x.id=id;return x}
function progress(id){const p=field('progress',id,'p437PkgProgress');p.max=1;p.value=0;p.setAttribute('aria-label','تقدّم التحقق والحفظ');return p}
function collapsible(title,id,cls='p437PkgDetails'){
 const outer=node('section',cls),contents=field('div',id,'p437PkgToggleContent');contents.hidden=true;
 const b=button(title==='ⓘ'?'ⓘ':title+' ▾',()=>{contents.hidden=!contents.hidden;b.setAttribute('aria-expanded',String(!contents.hidden));b.textContent=title==='ⓘ'?'ⓘ':title+(contents.hidden?' ▾':' ▴')});if(title==='ⓘ'){b.setAttribute('aria-label','تفاصيل الحزمة');b.title='تفاصيل الحزمة'}
 b.classList.add('p437PkgToggle');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',id);outer.append(b,contents);
 return {outer,contents}
}
function setProgress(id,value,max){const p=E(id);if(!p)return;p.max=Math.max(1,max||1);p.value=Math.min(p.max,Math.max(0,value||0))}
function result(txt,error=false){message=txt;messageError=error;const n=E('p437PkgMessage');if(n){if(n.textContent!==txt)n.textContent=txt;if(n.dataset.error!==String(error))n.dataset.error=String(error)}}
function refreshControls(){
 const q=latest?.muyassar||{},importState=I()?.status?.()||{},durable=Q()?.status?.()||{},isBusy=busy||q.running||q.importing||importState.busy||importState.phase==='paused'||durable.busy||queuePending();
 const pickBlocked=busy||q.running||q.importing||importState.busy||importState.phase==='paused'||durable.busy||queuePending()&&!(durable.phase==='copying'&&!durable.busy);
 toggle('p437PkgPick',pickBlocked||!!batchJob||refJobs.size>0||[...refStates.values()].some(x=>x.running)||!!conciseApplyJob||!!expandedApplyJob);toggle('p446BatchDownload',isBusy||!!batchJob||refJobs.size>0);toggle('p446BatchStop',!batchJob||!!batchJob?.stop);for(const b of ['p442ConciseUpdateButton','p438ExpandedUpdateButton']){if(batchJob)toggle(b,true)}toggle('p437PkgRefresh',busy);toggle('p437PkgAudit',busy||q.running||q.importing);toggle('p437PkgMuyDownload',isBusy||!!batchJob||q.verifiedSurahs===114);
 const pause=E('p437PkgMuyPause');if(pause)pause.hidden=!q.running;
 for(const b of E('p437PkgExpandedRows')?.querySelectorAll('button')||[])b.disabled=isBusy;
 for(const f of d.querySelectorAll('#p437Packages .p457RowImport input'))f.disabled=pickBlocked||!!batchJob||refJobs.size>0;
 const retry=E('p437PkgResume');if(retry)retry.hidden=!(durable.phase==='paused'||durable.phase==='error')&&(importState.phase!=='paused'||importState.busy||importState.section!=='tafsir');
 const qp=E('p453QueuePause'),qd=E('p453QueueDiscard');if(qp)qp.hidden=durable.phase!=='running';if(qd)qd.hidden=durable.busy||!['copying','paused','error'].includes(durable.phase);
}
function drawMuy(q){
 if(!q)return;(latest||(latest={})).muyassar=q;
 const status=q.inventoryKnown===false?'محفوظة محليًا · قيد التحقق':q.verifiedSurahs===114&&q.verifiedAyahs===6236?'مثبتة بالكامل ومطابقة':q.importing?'جارٍ فحص وحفظ الملف':q.running?'جارٍ التنزيل':q.paused?'متوقف مؤقتًا؛ استكمل من آخر سورة':q.failed?'تعذر '+num(q.failed)+' سورة؛ أعد المحاولة':q.verifiedSurahs?'محفوظة جزئيًا':'غير مثبتة';
 paintBadge('p439MuyBadge',status,q.failed?'warn':q.verifiedSurahs===114?'ready':'muted');
 text('p437PkgMuyStatus',q.legacyAyahs?'ذاكرة سابقة غير مدققة: '+num(q.legacyAyahs)+' آية':'');
 text('p437PkgMuyCount',num(q.verifiedAyahs||0)+' من '+num(6236)+' آية');
 text('p439MuySurahs',q.inventoryKnown===false?num(q.presentSurahs||0)+' / '+num(114)+' محفوظة · قيد التحقق':num(q.verifiedSurahs||0)+' من '+num(114)+' سورة');
 text('p437PkgMuySize','حجم المحتوى: '+(q.verifiedBytes>0?size(q.verifiedBytes)+' محفوظة من ':'')+size(q.totalBytes||O()?.packageBytes?.()?.payloadBytes));
 setProgress('p437PkgMuyProgress',q.verifiedAyahs,6236);
 const mb=E('p437PkgMuyDownload');if(mb){const label=q.verifiedSurahs===114?'مثبتة ومطابقة':q.running?'جارٍ التنزيل':q.failed?'إعادة المحاولة':q.verifiedSurahs?'استكمال التنزيل':'تنزيل الحزمة';mb.title=label;mb.setAttribute('aria-label',label);text(mb.id,q.verifiedSurahs===114?'مثبت':q.running?'جارٍ التنزيل':q.verifiedSurahs?'استكمال':'تنزيل');mb.dataset.p458State=q.verifiedSurahs===114?'installed':'download'}
 refreshControls()
}
function drawConcise(s){
 const known=!!s&&Number.isSafeInteger(s.ayahs)&&Number.isSafeInteger(s.surahs);
 currentConciseBadge(s);paintBasairSummary();
 text('p439ConciseAyahs',known?num(s.ayahs)+' من '+num(6236)+' آية':'الآيات غير محددة');
 text('p439ConciseSurahs',known?num(s.surahs)+' من '+num(114)+' سورة كاملة':'السور غير محددة');
 text('p439ConciseSize',(conciseInstalled?'ملف الاستعادة مطابق · ':'ملف الاستعادة اختياري · ')+size(CONCISE_BYTES)+' (حجم الملف)');
 setProgress('p437PkgConciseProgress',known?s.ayahs:0,6236)
}
function renderExpanded(s){
 expanded=s||null;paintBasairSummary();const list=E('p437PkgExpandedRows');if(!list)return;list.replaceChildren();
 const p=s?.packages||[],known=!!s&&s.availability!=='catalog-unavailable',approvedBytes=p.reduce((n,x)=>n+x.size,0),installedBytes=p.filter(x=>x.state==='installed').reduce((n,x)=>n+x.size,0),coverage=completeSurahs(p);
 updateExpandedBadge();
 text('p439ExpandedAyahs',known?num(s.installedAyahs)+' من '+num(6236)+' آية':'الآيات غير محددة');
 text('p439ExpandedSurahs',known?num(coverage.complete)+' من '+num(114)+' سورة كاملة':'السور غير محددة');
 text('p437PkgExpandedStatus',!known?'تعذر قراءة الفهرس المعتمد؛ لا نفترض أنه فارغ':s.availability==='pending'?'لا توجد مادة موسّعة معتمدة بعد':num(s.installedPackages)+' / '+num(s.approvedPackages)+' حزمة · '+num(s.approvedAyahs)+' آية معتمدة'+(coverage.withContent!==coverage.complete?' · '+num(coverage.withContent)+' سورة بها محتوى':''));
 text('p439ExpandedSize',known&&approvedBytes>0?'حجم الحزم: '+(installedBytes>0?size(installedBytes)+' مثبتة من ':'')+size(approvedBytes)+' معتمدة':'أحجام الحزم غير معلومة');
 setProgress('p437PkgExpandedProgress',known?s.installedAyahs:0,6236);
 for(const [key,label] of Object.entries(SEC)){
  const group=node('section','p437PkgSection');const sub=node('b','',label);const matches=p.filter(x=>x.section===key);group.append(sub,node('small','p437PkgSub',matches.length?num(matches.filter(x=>x.state==='installed').length)+' / '+num(matches.length)+' حزمة':'لا توجد حزمة معتمدة بعد'));
  if(matches.length){const {outer:det,contents:items}=collapsible('عرض الحزم ('+num(matches.length)+')','p437PkgExpanded-'+key);let offset=0;const more=button('عرض المزيد',appendPage);items.append(more);function appendPage(){for(const m of matches.slice(offset,offset+24)){const row=node('div','p437PkgEntry');const hasOlder=p.some(x=>x.state==='installed'&&x.section===m.section&&x.surah===m.surah&&x.from===m.from&&x.to===m.to&&x.revision<m.revision);row.append(node('b','', 'سورة '+num(m.surah)+' · '+num(m.from)+'–'+num(m.to)),node('small','p437PkgSub',m.version+' · '+size(m.size)+' · '+(m.state==='installed'?'مثبتة ومطابقة':m.state==='unverified'?'غير مطابقة':hasOlder?'تحديث متاح':'متاحة')));if(m.state!=='installed'&&m.assetPath)row.append(button(hasOlder?'تثبيت التحديث':'تثبيت من التحديث',()=>act(async()=>{const r=await X().installAsset(m.id);return r.duplicate?'موجودة مسبقًا':'تم التحقق من الحزمة وحفظها'})));if(m.state!=='installed'&&!m.assetPath)row.append(node('small','','تتطلب ملف الحزمة المعتمد من الجهاز'));items.insertBefore(row,more)}offset+=24;if(offset>=matches.length)more.remove();refreshControls()}appendPage();group.append(det)}
  list.append(group)
 }
 refreshControls()
}
async function drawConciseRevision(){
 try{const q=typeof C()?.status==='function'?await C().status():null,r=q?.catalogRevision??q?.revision;if(exactCount(r,1000000000)&&r>0)text('p442ConciseRevision','الفهرس المحلي: '+num(r));else text('p442ConciseRevision','')}catch(_){text('p442ConciseRevision','')}
}
function conciseUpdateState(msg,label,disabled=false){
 text('p442ConciseUpdateStatus',msg);text('p442ConciseUpdateButton',label);toggle('p442ConciseUpdateButton',disabled||!!batchJob);currentConciseBadge();paintBasairSummary()
}
async function checkConciseUpdate(background=false){
 if(conciseCheckJob){if(!background)void C()?.check?.().catch(()=>{});return conciseCheckJob}if(conciseApplyJob)return;
 const priorCandidate=conciseCandidate;conciseCandidate=null;clearBatchProgress('p442ConciseBatch');
 const api=C();
 if(typeof api?.check!=='function'||typeof api?.apply!=='function'){
  conciseUpdateState('لا توجد قناة تحديث مستقلة معتمدة للمختصر الآن؛ الحفظ المحلي باقٍ.','فحص السلامة');return
 }
 conciseUpdateState('جارٍ فحص تحديث المختصر…','جارٍ الفحص',true);
 conciseCheckJob=(async()=>{try{
  const c=await api.check(background?{background:true,shouldDefer:readerBusy}:{});if(!validOffer(c))throw Error('invalid verified result');
  if(c.available){conciseCandidate=c;conciseUpdateState('تحديث المختصر متاح · '+batchMetrics(c),c.downloadBytes===0?'اعتماد الفهرس':'تنزيل التحديث')}
  else{setPendingBasair('concise',false);conciseUpdateState('لا توجد دفعة مختصر معتمدة جديدة.','فحص التحديث')}
 }catch(e){if(e?.code==='BASAIR_READER_BUSY'){deferAutomatic();conciseCandidate=priorCandidate;if(priorCandidate)conciseUpdateState('تحديث المختصر متاح · '+batchMetrics(priorCandidate),priorCandidate.downloadBytes===0?'اعتماد الفهرس':'تنزيل التحديث');else conciseUpdateState('سيُستأنف الفحص بعد القراءة.','فحص التحديث')}else conciseUpdateState('تعذر فحص تحديث المختصر؛ المحتوى المحلي محفوظ.','إعادة الفحص')}})();
 try{await conciseCheckJob}finally{conciseCheckJob=null}
}
async function conciseUpdateAction(){
 if(basairContentBlocked()){queueBasairManual('concise');return}
 if(conciseApplyJob||conciseCheckJob)return;
 const api=C();
 if(typeof api?.check!=='function'||typeof api?.apply!=='function'){
  return act(async()=>{const r=await O()?.checkBasairParts?.();if(!r||r.error)throw Error('audit');conciseUpdateState('تطابق '+num(r.parts)+' جزءًا من الأرشيف المثبت؛ لا تثبيت لدفعة غير معتمدة.','فحص السلامة');return 'تم التحقق من '+num(r.rows)+' آية؛ لم يتغير المحتوى المحلي'})
 }
 if(!conciseCandidate)return checkConciseUpdate();
 const offered=conciseCandidate;
 conciseApplyJob=(async()=>{try{
  conciseUpdateState('جارٍ تنزيل تحديث المختصر والتحقق منه…','جارٍ التحديث',true);batchProgress('p442ConciseBatch',0,offered.downloadBytes,0,offered.surahs);
  const r=await api.apply(offered.digest,(done,total,ds,ts)=>{batchProgress('p442ConciseBatch',done,total,ds,ts);conciseUpdateState('جارٍ حفظ الدفعة المعتمدة…','جارٍ التحديث',true)});
  if(!r||typeof r!=='object')throw Error('unverified result');
  setPendingBasair('concise',false);conciseCandidate=null;clearBatchProgress('p442ConciseBatch');conciseUpdateState('اكتمل تحديث المختصر'+(exactCount(r.surahs??r.installed,114)?' · '+num(r.surahs??r.installed)+' سورة':'')+'.','فحص التحديث');await refresh()
 }catch(_){conciseCandidate=null;clearBatchProgress('p442ConciseBatch');conciseUpdateState('تعذر إكمال تحديث المختصر؛ ما حُفظ بقي محفوظًا.','إعادة الفحص');await refresh()}})();
 try{await conciseApplyJob}finally{conciseApplyJob=null}
}
function expandedUpdateState(message,label,disabled=false){
 text('p438ExpandedUpdateStatus',message);text('p438ExpandedUpdateButton',label);toggle('p438ExpandedUpdateButton',disabled||!!batchJob);updateExpandedBadge();paintBasairSummary()
}

async function checkExpandedUpdate(background=false){
 if(expandedCheckJob){if(!background)void X()?.checkContentUpdate?.().catch(()=>{});return expandedCheckJob}if(expandedApplyJob)return;
 const priorCandidate=expandedCandidate;expandedCandidate=null;clearBatchProgress('p442ExpandedBatch');expandedUpdateState('جارٍ فحص خادم تفسير بصائر…','جارٍ الفحص',true);
 expandedCheckJob=(async()=>{try{
 const c=await X().checkContentUpdate(background?{background:true,shouldDefer:readerBusy}:{});
 if(!validOffer(c))throw Error('بيانات الدفعة غير مطابقة');
 if(c.available){expandedCandidate=c;expandedUpdateState('تحديث الموسّع متاح · '+batchMetrics(c)+' · '+num(c.packages)+' حزمة',c.downloadBytes===0?'اعتماد الفهرس':'تنزيل التحديث')}
 else{setPendingBasair('expanded',false);expandedUpdateState('لا توجد دفعة موسّع معتمدة جديدة.','فحص التحديث')}
 }catch(e){if(e?.code==='BASAIR_READER_BUSY'){deferAutomatic();expandedCandidate=priorCandidate;if(priorCandidate)expandedUpdateState('تحديث الموسّع متاح · '+batchMetrics(priorCandidate)+' · '+num(priorCandidate.packages)+' حزمة',priorCandidate.downloadBytes===0?'اعتماد الفهرس':'تنزيل التحديث');else expandedUpdateState('سيُستأنف الفحص بعد القراءة.','فحص التحديث')}else expandedUpdateState('تعذر فحص خادم الموسّع: '+(e?.message||'أعد المحاولة')+'؛ المحتوى المثبت محفوظ.','إعادة الفحص')}})();
 try{await expandedCheckJob}finally{expandedCheckJob=null}
}
async function expandedUpdateAction(){
 if(basairContentBlocked()){queueBasairManual('expanded');return}
 if(expandedApplyJob||expandedCheckJob)return;if(!expandedCandidate)return checkExpandedUpdate();
 const offered=expandedCandidate;expandedApplyJob=(async()=>{try{
 expandedUpdateState('جارٍ تنزيل حزم التفسير والتحقق منها…','جارٍ التحديث',true);
 batchProgress('p442ExpandedBatch',0,offered.downloadBytes,0,offered.surahs);
 const r=await X().installContentUpdate(offered.digest,(done,total,doneSurahs,totalSurahs)=>{batchProgress('p442ExpandedBatch',done,total,doneSurahs,totalSurahs);expandedUpdateState('جارٍ حفظ الحزم المعتمدة والتحقق منها…','جارٍ التحديث',true)});
 setPendingBasair('expanded',false);expandedCandidate=null;clearBatchProgress('p442ExpandedBatch');if(r?.freshnessConfirmed===false)expandedUpdateState('اكتمل تنزيل الحزم المتحققة؛ أعد الفحص للتأكد من أحدث محتوى.','إعادة الفحص');else expandedUpdateState('اكتمل تحديث الموسّع · '+(exactCount(r.surahs,114)?num(r.surahs)+' سورة · ':'')+num(r.installed)+' حزمة.','فحص التحديث');await refresh()
 }catch(e){expandedCandidate=null;clearBatchProgress('p442ExpandedBatch');expandedUpdateState('تعذر إكمال التنزيل: '+(e?.message||'أعد المحاولة')+'؛ الحزم المكتملة محفوظة.','إعادة الفحص');await refresh()}})();
 try{await expandedApplyJob}finally{expandedApplyJob=null}
}

function drawRefs(other){
 for(const [key] of REF){if(key===SAFWA){text('p437PkgRef-'+key,'إذن الاستخدام قيد التحقق');continue}const q=other?.[key],rs=refStates.get(key);if(rs?.available===true||localUnknown.has(key))continue;
 text('p437PkgRef-'+key,key==='zubda'?'قراءة من المصدر · لا حزمة معتمدة':key==='muharrar'?'مرجع رسمي · تنزيل غير متاح':(q?.cachedAyahs?num(q.cachedAyahs)+' آية مخزنة · غير مدققة كحزمة':'مرجع عند الطلب · لا حزمة معتمدة'))}
}
function referenceState(key,q){
 // A source whose 114 surahs passed exact verification is complete, even while the shared import queue continues into another book.
 if(q?.phase==='import'&&q.inventoryKnown!==false&&q.verifiedSurahs===114&&q.verifiedAyahs===6236)q={...q,running:false,currentSurah:null,phase:'verified'};
 const row=E('p442RefRow-'+key),btn=E('p442RefDownload-'+key),pause=E('p442RefPause-'+key),pr=E('p442RefProgress-'+key);if(!row)return;
 if(key===SAFWA){refStates.delete(key);localUnknown.delete(key);text('p437PkgRef-'+key,'إذن الاستخدام قيد التحقق');text('p447RefInfo-'+key,'المؤلف: محمد علي الصابوني. أُدرج في الدليل؛ لا توجد حزمة مرخصة معتمدة للتنزيل أو الاستيراد حاليًا.');if(btn){btn.disabled=true;btn.hidden=false;btn.textContent='غير متاح';btn.dataset.p458State='unavailable';btn.title='إذن الاستخدام قيد التحقق'}if(pause)pause.hidden=true;if(pr)pr.hidden=true;return}
 const available=q?.available===true&&(!q.type||q.type===key)&&typeof R()?.download==='function';
 if(!available){
  refStates.delete(key);if(q?.catalogKnown===false)localUnknown.add(key);else localUnknown.delete(key);if(btn)btn.hidden=false;text('p447RefInfo-'+key,q?.catalogKnown===false?'لم يصل فهرس موثوق؛ افحص التحديثات عند الاتصال.':'لا توجد حزمة موثقة للتنزيل');toggle(btn?.id,true);if(btn){btn.title='لا حزمة معتمدة';btn.setAttribute('aria-label','لا حزمة معتمدة');text(btn.id,'غير متاح');btn.dataset.p458State='unavailable'};if(pause)pause.hidden=true;if(pr)pr.hidden=true;
  const destination=E('p442AvailableRefs');if(destination&&row.parentNode!==destination)destination.append(row);
  drawRefs(latest?.other);if(q?.presentSurahs>0)text('p437PkgRef-'+key,num(q.presentSurahs)+' سورة موجودة محليًا · لا حزمة جديدة معتمدة');else if(q?.catalogKnown===false)text('p437PkgRef-'+key,'لم يتوفر فهرس محلي');return
 }
 localUnknown.delete(key);refStates.set(key,q);const destination=E('p442AvailableRefs');if(destination&&row.parentNode!==destination)destination.append(row);
 let label=q.running?(q.phase==='import'?'جارٍ الاستيراد':'جارٍ التنزيل'):q.failed?'إعادة':q.paused?'استكمال':q.updateAvailable?'تحديث':q.verifiedSurahs===q.totalSurahs&&q.totalSurahs>0?'مثبتة':q.verifiedSurahs>0?'استكمال':'تنزيل';if(btn){btn.hidden=!!q.running;btn.setAttribute('aria-label',label+' '+(REF.find(x=>x[0]===key)?.[1]||''))}
 if(btn){btn.title=label;btn.setAttribute('aria-label',label+' '+(REF.find(x=>x[0]===key)?.[1]||''));text(btn.id,label==='مثبتة'?'مثبت':label==='تحديث'?'تحديث':label==='إعادة'?'إعادة':label==='استكمال'?'استكمال':'تنزيل');btn.dataset.p458State=label==='مثبتة'?'installed':label==='تحديث'?'update':'download'}toggle(btn?.id,!!q.running||!!batchJob||busy||queuePending()||refJobs.has(key)||q.verifiedSurahs===q.totalSurahs&&q.totalSurahs>0&&!q.updateAvailable);if(pause){pause.hidden=!(q.running&&q.phase!=='import'&&typeof R()?.pause==='function')}
 const knownSurahs=q.inventoryKnown!==false&&exactCount(q.verifiedSurahs,114)&&exactCount(q.totalSurahs,114)&&q.verifiedSurahs<=q.totalSurahs,knownAyahs=q.inventoryKnown!==false&&exactCount(q.verifiedAyahs,6236)&&exactCount(q.totalAyahs,6236)&&q.verifiedAyahs<=q.totalAyahs,knownBytes=q.inventoryKnown!==false&&exactCount(q.verifiedBytes,Number.MAX_SAFE_INTEGER)&&exactCount(q.totalBytes,Number.MAX_SAFE_INTEGER)&&q.totalBytes>0&&q.verifiedBytes<=q.totalBytes;
 const total=knownSurahs?num(q.verifiedSurahs)+' / '+num(q.totalSurahs)+' سورة':'السور غير محددة';
 const phase=q.phase==='import'?'جارٍ التحقق والحفظ':q.phase==='verify'?'جارٍ التحقق':q.phase==='save'?'جارٍ الحفظ':q.phase==='prepare'?'جارٍ التجهيز':'جارٍ التنزيل';
 const current=Number.isInteger(q.currentSurah)&&q.currentSurah>0&&q.currentSurah<=114?' · سورة '+num(q.currentSurah):'';
 let status=q.inventoryKnown===false?(q.lastVerifiedSurahs?('آخر تحقق '+num(q.lastVerifiedSurahs)+' / '+num(114)+' سورة · فحص محلي لاحق'):((q.presentSurahs||0)?num(q.presentSurahs)+' / '+num(114)+' محفوظة · جارٍ التحقق':'جارٍ فحص الموجود محليًا')):q.running?phase+current+' · '+total:q.failed?'تعذر التنزيل · '+total:q.paused?'متوقف مؤقتًا · '+total:q.updateAvailable?'تحديث متاح · '+num(q.previousSurahs||0)+' سورة من الإصدار السابق محفوظة · '+total:q.verifiedSurahs===q.totalSurahs&&q.totalSurahs>0?'مثبت بالكامل · '+total:q.verifiedSurahs>0?'مثبت جزئيًا · '+total:'غير مثبت · '+total;
 const bytesKnown=Number.isSafeInteger(q.transferTotal)&&q.transferTotal>0;
 // Download size is in details, preserving a one-line inventory.
 const details=[knownAyahs?num(q.verifiedAyahs)+' / '+num(q.totalAyahs)+' آية':'',knownBytes?'حجم المحتوى: '+(q.verifiedBytes>0?size(q.verifiedBytes)+' محفوظة من ':'')+size(q.totalBytes):'',Number.isSafeInteger(q.downloadBytes)&&q.downloadBytes>0?'حجم التنزيل المعتمد: '+size(q.downloadBytes):'',bytesKnown&&q.running?'نقل الدفعة الحالية'+': '+(q.transferBytes>0?size(q.transferBytes)+' من ':'')+size(q.transferTotal):'',q.updateAvailable&&q.previousSurahs>0?num(q.previousSurahs)+' سورة من الإصدار السابق محفوظة':'',q.version?'الإصدار: '+q.version:'',q.license?'الرخصة: '+q.license:'',q.attribution||''].filter(Boolean).join(' · ');
 text('p447RefInfo-'+key,details||'تفاصيل الحزمة قيد التحقق');
 text('p437PkgRef-'+key,status);
 if(pr){pr.hidden=!knownSurahs;if(q.running&&q.phase==='transfer'&&bytesKnown)setProgress(pr.id,q.transferBytes,q.transferTotal);else if(q.running&&Number.isSafeInteger(q.phaseTotal)&&q.phaseTotal>0)setProgress(pr.id,q.phaseDone,q.phaseTotal);else if(knownSurahs)setProgress(pr.id,q.verifiedSurahs,q.totalSurahs)}

}
let inventoryHydrating=null;
async function refreshReference(key,verifyRows=false){
 if(key===SAFWA){referenceState(key,null);return}
 try{const api=R(),q=typeof api?.localStatus==='function'?await api.localStatus(key,verifyRows):await api?.status?.(key);referenceState(key,q)}catch(_){referenceState(key,{catalogKnown:false})}
}
async function refreshReferences(){
 await Promise.all(REF.map(([key])=>refreshReference(key,false)));drawBatchAvailability();
 if(queuePending()||inventoryHydrating||!openNow())return;
 inventoryHydrating=(async()=>{for(const [key] of REF){if(queuePending()||!openNow())break;const q=refStates.get(key);if(q?.inventoryKnown===false)await refreshReference(key,true);await delay(0)}drawBatchAvailability()})();
 try{await inventoryHydrating}finally{inventoryHydrating=null}
}
function drawBatchAvailability(){const known=[...refStates.values()].filter(q=>q.available===true);const v=known.length;const pending=known.filter(q=>q.verifiedSurahs<q.totalSurahs).length;const suffix=v?' · '+num(v)+' حزمة مرجعية معتمدة':' · لا حزمة مرجعية إضافية معتمدة';text('p446BatchAvailability','الحزم الموثقة فقط'+suffix+(pending?' · '+num(pending)+' تحتاج تنزيلًا أو تحديثًا':''))}
async function batchDownload(){
 if(batchJob||busy||refJobs.size||queuePending())return;
 const job={stop:false,active:null,done:0,total:0,failed:0};batchJob=job;let stop=E('p446BatchStop');if(stop)stop.hidden=false;refreshControls();const pr=E('p446BatchProgress');if(pr)pr.hidden=false;
 const tasks=[];
 try{
  await checkConciseUpdate();await checkExpandedUpdate();await refreshReferences();if(conciseCandidate)tasks.push(['basair','المختصر',async()=>{await conciseUpdateAction();return !conciseCandidate&&!E('p442ConciseUpdateStatus')?.textContent.includes('تعذر')}]);
  if(expandedCandidate)tasks.push(['expanded','الموسّع',async()=>{await expandedUpdateAction();return !expandedCandidate&&!E('p438ExpandedUpdateStatus')?.textContent.includes('تعذر')}]);
  let m=latest?.muyassar;if(m&&m.verifiedSurahs<114)tasks.push(['muyassar','الميسر',()=>O().downloadMuyassar()]);
  for(const [key,label] of REF){const q=refStates.get(key);if(q?.available===true&&q.verifiedSurahs<q.totalSurahs)tasks.push([key,label,()=>R().download(key,q=>referenceState(key,q))])}
  job.total=tasks.length;if(!job.total){text('p446BatchStatus','الحزم المعتمدة المتاحة محدثة بالفعل.');return}
  setProgress('p446BatchProgress',0,job.total);
  for(const [key,label,run] of tasks){if(job.stop)break;job.active=key;text('p446BatchStatus','جارٍ تجهيز '+label+' · '+num(job.done)+' من '+num(job.total)+' مصدر');try{const ok=await run();if(ok===false){if(!job.stop)job.failed++;break}job.done++;setProgress('p446BatchProgress',job.done,job.total)}catch(_){job.failed++;break}finally{job.active=null}}
  text('p446BatchStatus',(job.stop?'توقف مؤقتًا':job.failed?'تعذر مصدر؛ أعد المحاولة':'اكتمل تنزيل المتاح')+' · '+num(job.done)+' من '+num(job.total)+' مصدر. الحفظ السابق باقٍ.');
 }catch(_){text('p446BatchStatus','تعذر فحص الحزم؛ المحتوى المحلي محفوظ.')}finally{batchJob=null;if(stop)stop.hidden=true;if(pr)pr.hidden=false;await refresh();refreshControls();for(const b of ['p442ConciseUpdateButton','p438ExpandedUpdateButton'])toggle(b,false)}
}
function stopBatch(){const j=batchJob;if(!j)return;j.stop=true;toggle('p446BatchStop',true);text('p446BatchStatus','جارٍ الإيقاف عند نقطة حفظ آمنة…');if(j.active==='muyassar')O()?.pause?.();else if(j.active&&j.active!=='basair'&&j.active!=='expanded')R()?.pause?.(j.active)}
async function downloadReference(key){
 if(key===SAFWA)return;
 const api=R(),state=refStates.get(key);if(batchJob||busy||queuePending()||refJobs.size||state?.available!==true||typeof api?.download!=='function')return;
 refJobs.add(key);referenceState(key,{...state,running:true});
 try{const r=await api.download(key,(done,total)=>{
  if(done&&typeof done==='object')referenceState(key,{...done,available:true});
  else if(exactCount(done,Number.MAX_SAFE_INTEGER)&&exactCount(total,Number.MAX_SAFE_INTEGER)&&total>0&&done<=total){const pr=E('p442RefProgress-'+key);if(pr){pr.hidden=false;setProgress(pr.id,done,total)}text('p437PkgRef-'+key,'جارٍ التنزيل: '+size(done)+' من '+size(total)+' · '+num(done/total*100)+'٪')}
 });if(r===false)result('بقيت الأجزاء المحفوظة؛ يمكن استكمال التنزيل.')
 }catch(_){result('تعذر تنزيل الحزمة؛ المحتوى المحفوظ باقٍ.',true)}finally{refJobs.delete(key);await refreshReference(key)}
}
async function pauseReference(key){try{if(typeof R()?.pause==='function')await R().pause(key)}catch(_){result('تعذر إيقاف التنزيل؛ أعد المحاولة.',true)}finally{await refreshReference(key)}}
function drawLegacyImport(){
 if(referenceImporting||queuePending()){drawDurableImport();return}const q=I()?.status?.();if(!q)return;
 const p=E('p437PkgImportProgress');if(!p)return;
 p.hidden=!(q.busy&&q.total>0&&q.section==='tafsir');if(!p.hidden)setProgress(p.id,q.done,q.total);
 if((q.busy||q.phase==='paused')&&q.section==='tafsir')text('p437PkgImportState',q.message||'جارٍ الاستيراد');
 else if(!busy)text('p437PkgImportState','');
 refreshControls()
}
async function refresh(){
 if(!openNow())return;
 if(refreshing){refreshAgain=true;return refreshing}
 refreshing=(async()=>{
  const settled=await Promise.allSettled([
   (async()=>{latest=await (O()?.localStatus?.(false)||O()?.status?.());if(latest){drawMuy(latest.muyassar);drawRefs(latest.other);drawConcise(latest.basair)}if(!queuePending()){const verified=await O()?.localStatus?.(true);if(verified){latest=verified;drawMuy(verified.muyassar);drawRefs(verified.other)}}})(),
   (async()=>{await refreshReferences()})(),
   (async()=>{conciseInstalled=!!(await K()?.loadTafsir?.())?.installed;drawConcise(latest?.basair);await drawConciseRevision()})(),
   (async()=>{renderExpanded(await X()?.status?.())})()
  ]);
  drawLegacyImport();if(settled.some(x=>x.status==='rejected')&&!queueActive()&&!Q()?.status?.()?.complete)result('تعذر قراءة حالة بعض الحزم؛ أعد الفحص. لم يتغير المحتوى المحفوظ.',true)
 })();try{await refreshing}finally{refreshing=null;if(refreshAgain){refreshAgain=false;w.setTimeout(()=>void refresh(),100)}}
}
async function act(fn){if(busy)return;busy=true;result('جارٍ التحقق…');refreshControls();try{const t=await fn();typeof t==='object'&&t?result(t.text,!!t.error):result(t||'اكتمل الفحص')}catch(_){result(I()?.status?.()?.phase==='paused'?'الاستيراد محفوظ؛ اضغط استئناف الاستيراد.':'تعذر إتمام العملية أو لم تطابق الحزمة مصدرها المعتمد. المحتوى المحفوظ لم يُحذف.',true)}finally{busy=false;if(!queueActive())await refresh();else drawDurableImport();refreshControls()}}
async function waitLegacy(start){
 let seen=false;start();
 for(let k=0;k<600;k++){
  const q=I()?.status?.()||{};drawLegacyImport();if(q.busy)seen=true;
  if(!q.busy&&seen){if(q.phase==='paused')throw Error('paused');if(q.phase!=='success'||q.section!=='tafsir')throw Error('not installed');return q.message}
  await delay(100)
 }
 throw Error('timeout')
}
async function conciseImport(file){
 const raw=file.size===CONCISE_RAW;
 if(!raw&&file.size!==CONCISE_BYTES)throw Error('size');
 if(!raw&&new TextDecoder().decode(await file.slice(0,8).arrayBuffer())!=='BQTAFS01')throw Error('magic');
 if(await sha(await file.slice(raw?0:8).arrayBuffer())!==CONCISE_SHA)throw Error('integrity');
 if(!I()?.status||I().status().busy||I().status().phase==='paused')throw Error('busy');
 w.__BASAIR_DOWNLOADS_V211__?.install?.();let inp=E('p323ImportInput');if(!inp){await delay(120);inp=E('p323ImportInput')}
 if(!inp||inp.disabled)throw Error('picker unavailable');
 // Dispatch the exact selected File through the shipped P323 import handler,
 // retaining its queue, proof checks, checkpointing and duplicate protection.
 // Android WebView must provide DataTransfer; otherwise preserve the native path.
 let dt;try{dt=new w.DataTransfer();dt.items.add(file instanceof w.File?file:new w.File([file],'basair.basairtafsir',{type:pickerAccept.split(',')[0]}));inp.files=dt.files}catch(_){w.__BASAIR_DOWNLOADS_V211__?.open?.();throw Error('use installed import center')}
 return waitLegacy(()=>inp.dispatchEvent(new Event('change',{bubbles:true})))
}

async function aggregateFiles(file){
 if(!file?.slice||!exactCount(file.size,MAXBUNDLE)||file.size<12)throw Error('بحجم غير مقبول');
 const read=async(off,n)=>{if(off+n>file.size)throw Error('ملف ناقص');return file.slice(off,off+n).arrayBuffer()};
 const count=new DataView(await read(8,4)).getUint32(0,true);if(count<1||count>400)throw Error('عدد الحزم غير صالح');
 let off=12,out=[];for(let i=0;i<count;i++){let n=new DataView(await read(off,4)).getUint32(0,true);off+=4;if(n<8||off+n>file.size)throw Error('ملف ناقص');let b=file.slice(off,off+n),h=new TextDecoder().decode(await b.slice(0,8).arrayBuffer());if(h==='BQTALL01')throw Error('لا يسمح بحزمة مجمعة داخل أخرى');out.push(b);off+=n}if(off!==file.size)throw Error('بيانات زائدة');return out
}
async function importOne(f){
 if(!f||f.size<=0||f.size>MAXBUNDLE)throw Error('size');const head=new TextDecoder().decode(await f.slice(0,8).arrayBuffer());
 if(head==='BQREF001'||head==='BQREF002'){
   if(typeof R()?.importBundle!=='function')throw Error('reference adapter unavailable');const pr=E('p437PkgImportProgress');if(pr)pr.hidden=false;let lastPaint=0,lastPhase='';
   try{let selected=f;if(f.size<=MAX){text('p437PkgImportState','جارٍ قراءة الحزمة من الجهاز…');const bytes=await f.arrayBuffer();if(bytes.byteLength!==f.size)throw Error('قراءة ناقصة');selected=new Blob([bytes],{type:'application/octet-stream'})}let r=await R().importBundle(selected,q=>{const now=performance.now();if(q.phase===lastPhase&&q.done<q.total&&now-lastPaint<1200)return;lastPhase=q.phase;lastPaint=now;const phase=q.phase==='save'?'جارٍ حفظ السور':'جارٍ التحقق من سلامة الملف';setProgress('p437PkgImportProgress',q.done,q.total);text('p437PkgImportState',phase+' · '+num(q.total?q.done/q.total*100:0)+'٪'+(q.phase==='save'?' · '+num(q.doneSurahs)+' من '+num(q.totalSurahs)+' سورة':''))});return {good:r.imported,duplicate:r.duplicate}}
   finally{if(pr)pr.hidden=true}
 }
 if(f.size>MAX||head==='BQTALL01')throw Error('format');
 if(head==='BQTAFS01'||f.size===CONCISE_RAW&&await sha(await f.arrayBuffer())===CONCISE_SHA){const msg=await conciseImport(f);return {good:msg?.includes('بالفعل')?0:1,duplicate:msg?.includes('بالفعل')?1:0}}
 let schema='';if(head!=='BQMUY001'){const j=JSON.parse(await f.text());schema=j?.schema||''}
 if(head==='BQMUY001'||schema==='basair-muyassar-surah-v1'){const r=await O().importMuyassar(f);return {good:r.imported,duplicate:r.duplicate}}
 if(schema==='basair-expanded-pack-v1'){const r=await X().importFile(f);return {good:r.duplicate?0:1,duplicate:r.duplicate?1:0}}
 throw Error('format')
}

async function durableImportOne(f,item,opts){
 const h=new TextDecoder().decode(await f.slice(0,Math.min(8,f.size)).arrayBuffer()),on=q=>opts.progress(q);
 if(item.kind==='vector'){
  const api=w.__BASAIR_P483_VECTOR_PACK__;if(!api?.install||!api.audit)throw Error('محرك الطبعة المتجهية غير جاهز');
  if(opts.shouldPause?.())return {paused:true};const proof=await api.install(await f.asBlob(),on,opts.shouldPause);
  if(proof?.paused)return {paused:true};if(!proof?.verified||!await api.audit(proof))throw Error('تعذر تأكيد الطبعة المتجهية');
  return {good:proof.already?0:1,duplicate:proof.already?1:0,deviceProof:proof}
 }
 if(item.kind==='audio'){
  const api=w.__BASAIR_P479_AUDIO__;if(!api?.install||!api?.audit)throw Error('محرك الصوت المستورد غير جاهز');
  if(opts.shouldPause?.())return {paused:true};const proof=await api.install(await f.asBlob(),on);
  if(!proof?.verified||!await api.audit(proof))throw Error('تعذر تأكيد الملف الصوتي');
  return {good:proof.already?0:1,duplicate:proof.already?1:0,deviceProof:proof}
 }
 if(item.kind==='device'){
  const api=I();if(typeof api?.installStaged!=='function'||typeof api?.auditStaged!=='function')throw Error('محرك استيراد الجهاز غير جاهز');
  if(opts.shouldPause?.())return {paused:true};
  const blob=await f.asBlob(),proof=await api.installStaged(blob,on);
  if(!proof?.verified||!await api.auditStaged(proof.section,proof.size))throw Error('تعذر التأكد من حفظ الحزمة');
  return {good:proof.already?0:1,duplicate:proof.already?1:0,deviceProof:proof}
 }
 if(h==='BQREF001'||h==='BQREF002'){
   const api=R();if(typeof api?.importStagedBundle!=='function')throw Error('محرك الاستيراد غير متاح');
   const r=await api.importStagedBundle(f,on,opts);return {good:r.imported,duplicate:r.duplicate,failed:r.failed,errors:r.errors,types:r.types,paused:r.paused};
 }
 if(h==='BQMUY001'){
   if(typeof O()?.importStagedMuyassar!=='function')throw Error('محرك الميسر غير متاح');
   const r=await O().importStagedMuyassar(f,on,opts);return {good:r.imported,duplicate:r.duplicate,failed:r.failed,types:r.types,surahs:r.surahs,paused:r.paused};
 }
 if(f.size>MAX)throw Error('حزمة غير معروفة');
 // The original single-surah JSON and concise/expanded paths remain supported.
 const bytes=await f.arrayBuffer(),blob=new Blob([bytes],{type:'application/octet-stream'});
 if(h!=='BQTAFS01'&&f.size!==CONCISE_RAW){let schema='';try{schema=JSON.parse(new TextDecoder().decode(bytes))?.schema||''}catch(_){}
   if(schema==='basair-muyassar-surah-v1'){const r=await O().importStagedMuyassar(blob,on,opts);return {good:r.imported,duplicate:r.duplicate,failed:r.failed,types:r.types,surahs:r.surahs,paused:r.paused}}
 }
 legacyContentWrite=true;try{await Promise.allSettled([conciseApplyJob,expandedApplyJob].filter(Boolean));return await importOne(blob)}finally{legacyContentWrite=false;w.setTimeout(()=>{void drainPendingBasair();if(autoEnabled('concise')||autoEnabled('expanded'))void autoCheck(true)},100)}
}
async function auditDurableItem(i){
 if(i.kind==='vector')return !!i.deviceProof?.verified&&await w.__BASAIR_P483_VECTOR_PACK__?.audit?.(i.deviceProof)===true;
 if(i.kind==='audio')return !!i.deviceProof?.verified&&await w.__BASAIR_P479_AUDIO__?.audit?.(i.deviceProof)===true;
 if(i.kind==='device'){const p=i.deviceProof;return !!p?.verified&&await I()?.auditStaged?.(p.section,p.size)===true}
 for(const t of i.types||[]){
   if(t==='muyassar'){
     if(i.expected===114){const s=await O()?.status?.();if(s?.muyassar?.verifiedSurahs!==114||s?.muyassar?.verifiedAyahs!==6236)return false}
     else{if(!i.surahs?.length)return false;for(const a of i.surahs){if(!(await O()?.readMuyassar?.(a))?.verified)return false}}
   }else{const s=await R()?.status?.(t);if(s?.verifiedSurahs!==114||s?.verifiedAyahs!==6236)return false}
 }
 return i.kind!=='reference'||(i.types?.length||0)*114===i.expected;
}
async function importLocal(files){
 const q=await Q().stage(files);
 return {text:'النسخة المحلية محفوظة؛ يُستأنف الحفظ تلقائيًا.',error:false};
}
let durableNoticeKey='';
function drawDurableImport(q=Q()?.status?.()){
 if(!q||q.phase==='idle')return;
 referenceImporting=['copying','ready','running'].includes(q.phase);text('p457ImportSummary',q.phase==='complete'?'اكتمل الاستيراد · '+num(q.verifiedUnits||0)+' وحدة':q.phase==='error'?'استيراد غير مكتمل · '+num(q.verifiedUnits||0)+' / '+num(q.totalUnits||0):q.phase==='running'?'جارٍ الاستيراد · '+num(Math.floor(100*(q.verifiedUnits||0)/Math.max(1,q.totalUnits||1)))+'٪':q.phase==='paused'?'متوقف مؤقتًا · قابل للاستئناف':q.phase==='copying'?'جارٍ نسخ الملف':q.phase==='ready'?'جاهز للاستيراد':'ملف واحد أو حزمة شاملة');
 const p=E('p437PkgImportProgress');if(!p)return;
 const sourceLabel=q.currentType==='muyassar'?'الميسر':REF.find(x=>x[0]===q.currentType)?.[1]||'';
 let detail='';
 if(q.phase==='copying'){
   p.hidden=false;setProgress(p.id,q.stagedBytes,q.totalBytes);
   detail=(q.interruptedCopy?'اختر الملف نفسه لاستئناف النسخ':'جارٍ نسخ الحزمة')+' · '+size(q.stagedBytes)+' / '+size(q.totalBytes);
 }else if(['ready','running','paused','error','complete'].includes(q.phase)){
   const total=q.totalUnits;const count=q.verifiedUnits||0;
   p.hidden=!Number.isSafeInteger(total)||total<1;if(!p.hidden)setProgress(p.id,count,total);
   detail=(q.phase==='ready'?'الحزمة جاهزة للحفظ':q.phase==='running'?'جارٍ التحقق والحفظ':q.phase==='paused'?'محفوظ للاستئناف':q.phase==='error'?'توقف جزء من الحزمة؛ أعد المحاولة': 'اكتملت جميع الحزم الموثقة')+
      (Number.isSafeInteger(total)?' · '+num(count)+' / '+num(total)+' · '+num(Math.floor(100*count/Math.max(1,total)))+'٪':'')+
      (sourceLabel&&q.phase==='running'?' · '+sourceLabel+(q.currentSurah?' · سورة '+num(q.currentSurah):''):'');
 }
 E('p437Packages')?.setAttribute('data-p456-phase',q.phase);text('p437PkgImportState',detail);
 // Persist the import receipt line; do not overwrite unrelated later user
 // actions (e.g. check an update) on every UI timer tick after completion.
 if(q.phase==='ready'||q.phase==='running'||q.phase==='copying'&&!q.interruptedCopy)durableNoticeKey='';
 const notice=q.phase==='complete'?'complete:'+q.verifiedUnits:q.phase==='error'?'error:'+q.error:q.phase==='copying'&&q.interruptedCopy&&q.error?'copy:'+q.error:'';
 if(notice&&notice!==durableNoticeKey){durableNoticeKey=notice;
   if(q.phase==='complete')result('اكتمل استيراد جميع الملفات: '+num(q.verifiedUnits)+' وحدة موثقة، والمحتوى متاح دون اتصال.');
   else result(q.error||'بقيت وحدات لم تكتمل؛ المحتوى المثبت محفوظ.',true);}

 refreshControls()
}
Q().configure(durableImportOne,auditDurableItem);
let inventoryRetryAt=0;function tickImport(){if(!openNow()){w.clearInterval(jobTicker);jobTicker=0;return}if(queuePending()||Q()?.status?.()?.phase==='complete')drawDurableImport();else drawLegacyImport();if(!queueActive()&&!refreshing&&(!latest||REF.some(([key])=>E('p437PkgRef-'+key)?.textContent==='جارٍ التحقق…'))&&Date.now()-inventoryRetryAt>3000){inventoryRetryAt=Date.now();void refresh()}}
function mount(){
 const sc=E('v194T107LibraryScroll');if(!sc||!openNow())return false;if(E('p437Packages'))return true;
 const lib=E('v194T107LibraryCenter');if(lib){lib.dataset.p439PackageOwner='1';const h=lib.querySelector('#v194T107LibraryHead>div');if(h&&!E('p439PkgHeaderSub'))h.append(field('small','p439PkgHeaderSub','','الحزم المثبتة تعمل دون اتصال'))}
 const box=field('section','p437Packages','p437PkgShelf');box.dir='rtl';
 const intro=node('header','p437PkgIntro'),inp=field('input','p437PkgInput');inp.type='file';inp.multiple=!nativeSingle;if(nativeSingle)inp.accept=pickerAccept;inp.setAttribute('aria-label',nativeSingle?'اختيار ملف حزمة من الجهاز':'اختيار ملف أو عدة حزم من الجهاز');
 const pick=field('label','p437PkgPick','p437PkgButton p449Picker');pick.htmlFor=inp.id;pick.append(node('span','', 'اختيار حزمة من الجهاز'),inp);
 // An explicit synchronous showPicker follows the same proven P323 bridge.
 // Older WebViews retain the direct native default action; no async callback.
 inp.addEventListener('click',e=>{e.stopPropagation();if(!e.isTrusted||inp.disabled)return;try{if(typeof inp.showPicker==='function'){inp.showPicker();e.preventDefault()}}catch(_){/* direct input default action remains */}});
 inp.addEventListener('change',()=>{const files=[...inp.files||[]];if(files.length)void act(()=>importLocal(files)).finally(()=>{inp.value=''});else inp.value=''});
 inp.addEventListener('cancel',()=>{if(!busy)result('لم يتم اختيار ملف؛ يمكنك إعادة فتح الاختيار.')});
 const hint=field('small','p449PickerHint','p437PkgSub',nativeSingle?'اختر حزمة واحدة أو ملف جميع التفاسير. يمكن اختيار حزمة أخرى بعد اكتمالها.':'اختر حزمة واحدة أو عدة حزم؛ يُحدد التفسير من محتوى الملف.');
 const retry=button('استئناف الاستيراد',()=>{if(['paused','error'].includes(Q()?.status?.()?.phase)){void Q().resume(true).catch(()=>result('تعذر استئناف الحزمة، والمحتوى المحفوظ باقٍ.',true));return}return act(async()=>{const b=E('p362ImportResume');if(!b||b.hidden)throw Error('not paused');return waitLegacy(()=>b.click())})},'p437PkgResume');retry.hidden=true;
 const refreshButton=button('فحص التحديثات',async()=>{if(!queuePending())try{await R()?.check?.()}catch(_){}void refresh();void checkConciseUpdate();void checkExpandedUpdate()},'p437PkgRefresh'),msg=field('div','p437PkgMessage','p437PkgMessage',message);msg.dataset.error=String(messageError);msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');const importProgress=progress('p437PkgImportProgress');importProgress.hidden=true;
 const bulk=button('تنزيل المتاح كله',batchDownload,'p446BatchDownload'),stop=button('إيقاف',stopBatch,'p446BatchStop');stop.hidden=true;const bp=progress('p446BatchProgress');bp.hidden=true;
 const qp=button('إيقاف مؤقت',()=>Q().pause(),'p453QueuePause'),qd=button('إلغاء النسخة المؤقتة',()=>{void Q().discard().then(()=>{text('p437PkgImportState','');result('أُلغيت النسخة المؤقتة فقط؛ المحتوى المثبت محفوظ.');durableNoticeKey='';refreshControls()}).catch(()=>result('تعذر إلغاء النسخة المؤقتة؛ المحتوى المثبت محفوظ.',true))},'p453QueueDiscard');qp.hidden=true;qd.hidden=true;
 intro.append(node('b','','استيراد الحزم تلقائيًا'),hint,actions(pick,retry,qp,qd),field('small','p437PkgImportState','p437PkgSub'),importProgress,msg);
 const basair=group('بصائر القرآن','المكتبة الخاصة بالتطبيق','p439BasairGroup');
 const settings=node('div','p457Settings');
 function independentAutoRow(type,id,label){const auto=button('',()=>{const enabled=!autoEnabled(type);setAutoEnabled(type,enabled);paint();if(enabled)void autoCheck(true)},id);auto.setAttribute('role','switch');auto.setAttribute('aria-label',label);function paint(){const enabled=autoEnabled(type);auto.setAttribute('aria-checked',String(enabled));auto.textContent=enabled?'مفعّل':'متوقف';auto.dataset.enabled=String(enabled)}paint();const row=node('div','p457Setting');row.append(node('span','',label),auto);return row}
 settings.append(independentAutoRow('concise','p457AutoDownload','تحميل تحديثات المختصر تلقائيًا'),independentAutoRow('expanded','p457ExpandedAutoDownload','تحميل تحديثات الموسّع تلقائيًا'),node('small','','يُفحص الخادم تلقائيًا عند الاتصال وفتح التطبيق. تنزيل الموسّع مستقل، وتبقى خياراتك السابقة محفوظة.'),refreshButton);basair.append(settings);
 const brand=basair.querySelector('.p439PkgGroupHead');const brandMark=node('span','p444BrandMark','ب');brandMark.setAttribute('aria-hidden','true');brand.prepend(brandMark);
 function basairHead(c,badgeId,mark){const h=c.querySelector('header'),i=node('span','p444EditionMark',mark);i.setAttribute('aria-hidden','true');h.prepend(i);h.append(badge(badgeId,'جارٍ الفحص'))}
 function editionUpdate(status,prefix,openLabel,type,action,actionId,details){const u=node('section','p444EditionUpdate'),[bar,summary]=batchControls(prefix);const a=actions(button('فتح',()=>openSource(type)),button('فحص التحديث',action,actionId),details.button);a.classList.add('p447MainActions');u.append(bar,summary,status,a,details.contents);return u}
 function moreDetails(title,id){const {outer,contents}=collapsible(title,id);const button=outer.firstChild;button.classList.remove('p437PkgToggle');button.classList.add('p447DetailsButton');return {contents,button}}
 const concise=card('المختصر','', 'basair');basairHead(concise,'p439ConciseBadge','خ');const concBar=progress('p437PkgConciseProgress');
 const concUpdate=field('small','p442ConciseUpdateStatus','p442Update','جارٍ التحقق…');concUpdate.setAttribute('role','status');concUpdate.setAttribute('aria-live','polite');
 const concDetails=moreDetails('تفاصيل','p447ConciseDetails');
 concDetails.contents.append(countField('p439ConciseSurahs'),field('small','p439ConciseSize','p439PkgSize'),field('small','p442ConciseRevision','p439PkgSize'));
 concise.append(metrics(countField('p439ConciseAyahs')),concBar,editionUpdate(concUpdate,'p442ConciseBatch','فتح المختصر','basair',conciseUpdateAction,'p442ConciseUpdateButton',concDetails));
 const expandedCard=card('الموسّع','', 'basair-expanded');basairHead(expandedCard,'p439ExpandedBadge','م');const expBar=progress('p437PkgExpandedProgress');
 const updateStatus=field('small','p438ExpandedUpdateStatus','p442Update','جاهز للفحص.');updateStatus.setAttribute('role','status');updateStatus.setAttribute('aria-live','polite');
 const expandedDetails=moreDetails('تفاصيل','p439ExpandedDetails');expandedDetails.contents.append(countField('p439ExpandedSurahs'),field('small','p437PkgExpandedStatus','p437PkgSub','جارٍ التحقق…'),field('small','p439ExpandedSize','p439PkgSize'),field('div','p437PkgExpandedRows','p437PkgExpandedRows'));
 expandedCard.append(metrics(countField('p439ExpandedAyahs')),expBar,editionUpdate(updateStatus,'p442ExpandedBatch','فتح الموسّع','basair-expanded',expandedUpdateAction,'p438ExpandedUpdateButton',expandedDetails));
 basair.append(concise,expandedCard);
 const other=group('التفاسير الأخرى','المصادر المرجعية','p439OtherGroup');
 function rowImport(key){const label=node('label','p437PkgButton p449Picker p457RowImport','استيراد');label.title='استيراد حزمة من الجهاز';const f=field('input','p457Import-'+key);f.type='file';f.multiple=!nativeSingle;if(nativeSingle)f.accept=pickerAccept;f.setAttribute('aria-label','استيراد حزمة '+key);f.addEventListener('click',e=>{e.stopPropagation();if(!e.isTrusted||f.disabled)return;try{if(typeof f.showPicker==='function'){f.showPicker();e.preventDefault()}}catch(_){}});f.addEventListener('change',()=>{const files=[...f.files||[]];if(files.length){showLibraryPage('import');void act(()=>importLocal(files)).finally(()=>{f.value=''})}});label.append(f);return label}
 const listControls=node('div','p457ListControls');listControls.append(field('small','p446BatchAvailability','p437PkgSub','جارٍ فحص الحزم المعتمدة…'),actions(bulk,stop),field('small','p446BatchStatus','p442Update',''),bp);other.append(listControls);
 const muy=card('التفسير الميسر','', 'muyassar');muy.classList.add('p447MuyRow');muy.querySelector('header').append(badge('p439MuyBadge','جارٍ الفحص'));
 const muyDetails=moreDetails('تفاصيل','p447MuyDetails');muyDetails.contents.append(countField('p437PkgMuyCount'),field('small','p437PkgMuyStatus','p437PkgSub'),field('small','p437PkgMuySize','p439PkgSize'));muy.append(countField('p439MuySurahs'),progress('p437PkgMuyProgress'),actions(button('تنزيل الحزمة',async()=>{if(w.navigator.onLine===false){result('لا يوجد اتصال؛ الحزم المحفوظة باقية.',true);return}try{const ok=await O().downloadMuyassar();result(ok?'الحزمة مكتملة ومطابقة':'تم حفظ الأجزاء المتاحة؛ يمكن استكمالها')}catch(_){result('تعذر التنزيل؛ حاول مجددًا',true)}await refresh()},'p437PkgMuyDownload'),button('إيقاف مؤقت',()=>O().pause(),'p437PkgMuyPause'),button('فتح',()=>openSource('muyassar')),muyDetails.button),muyDetails.contents);
 const muyRow=field('div','p457MuyRow','p442RefRow'),muyCopy=node('div','p442RefCopy');muyCopy.append(node('b','','التفسير الميسر'),E('p439MuySurahs')||muy.querySelector('#p439MuySurahs'));const muyActions=muy.querySelector('.p437PkgActions');const muyOpen=Array.from(muyActions.children).find(b=>b.textContent==='فتح');if(muyOpen)muyOpen.hidden=true;muyCopy.firstChild.addEventListener('click',()=>openSource('muyassar'));muyCopy.firstChild.setAttribute('role','button');muyCopy.firstChild.tabIndex=0;muyCopy.firstChild.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')openSource('muyassar')});muyActions.append(rowImport('muyassar'),muyDetails.button);muyDetails.button.classList.add('p457InfoIcon');muyRow.append(muyCopy,muyActions,muy.querySelector('#p437PkgMuyProgress'),muyDetails.contents);muyCopy.append(muy.querySelector('#p439MuyBadge'));muyCopy.classList.add('p458MuyCopy');
 const downloadable=field('div','p442AvailableRefs','p442RefList'),{outer:references,contents:refRows}=collapsible('مصادر مرجعية أخرى','p437PkgReferenceRows','p437PkgReferences');
 for(const [key,label] of REF){
  const row=field('div','p442RefRow-'+key,'p442RefRow');row.dataset.source=key;
  const copy=node('div','p442RefCopy');const title=node('b','',label);if(key!==SAFWA){title.setAttribute('role','button');title.tabIndex=0;title.addEventListener('click',()=>openSource(key));title.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')openSource(key)})}copy.append(title,field('small','p437PkgRef-'+key,'p437PkgSub','جارٍ التحقق…'));const info=moreDetails('تفاصيل','p447RefDetails-'+key);info.contents.append(field('small','p447RefInfo-'+key,'p439PkgSize','تفاصيل الحزمة غير متاحة'));info.contents.classList.add('p447RefDetails');
  const down=button('غير متاح',()=>downloadReference(key),'p442RefDownload-'+key);down.disabled=true;
  const pause=button('إيقاف',()=>pauseReference(key),'p442RefPause-'+key);pause.hidden=true;
  const pr=progress('p442RefProgress-'+key);pr.hidden=true;
  const op=button('فتح',()=>openSource(key),'p446RefOpen-'+key);op.hidden=true;if(key==='zubda')op.textContent='المصدر';info.button.classList.add('p457InfoIcon');row.append(copy,actions(down,pause,...(key===SAFWA?[]:[rowImport(key)]),op,info.button),pr,info.contents);downloadable.append(row)
 }
 other.append(muyRow,downloadable);const main=field('div','p457Main','p457Page'),importPage=field('div','p457ImportPage','p457Page'),basairPage=field('div','p457BasairPage','p457Page');
 const importTile=button('استيراد الحزم',()=>showLibraryPage('import'),'p457ImportTile');importTile.classList.add('p457Tile');importTile.replaceChildren(node('span','p457TileIcon','↥'),node('span','p457TileTitle','استيراد الحزم تلقائيًا'),field('small','p457ImportSummary','','ملف واحد أو حزمة شاملة'),node('span','p457Chevron','‹'));
 const basairTile=button('بصائر القرآن',()=>showLibraryPage('basair'),'p457BasairTile');basairTile.classList.add('p457Tile','p457BrandTile');const notice=field('span','p457BasairNotice','p457Notice','تحديث جديد');notice.hidden=true;basairTile.replaceChildren(node('span','p457TileIcon','ب'),node('span','p457TileTitle','تفسير بصائر القرآن'),field('small','p457BasairSummary','','المختصر · الموسّع'),notice,node('span','p457Chevron','‹'));
 main.append(importTile,basairTile,other);importPage.append(intro);basairPage.append(basair);box.append(main,importPage,basairPage);sc.prepend(box);showLibraryPage('main');sc.dataset.p437PackageOwner='1';
 refreshControls();drawDurableImport();w.setTimeout(()=>{if(openNow())void refresh()},0);return true
}
function observe(){
 const l=E('v194T107LibraryCenter');if(!l)return false;if(libObserver)return true;
 libObserver=new MutationObserver(()=>{if(openNow()){const newMount=!E('p437Packages');if(mount()&&(newMount||!opened)){opened=true;void refresh();void autoCheck();if(!jobTicker)jobTicker=w.setInterval(tickImport,200)}}else{opened=false;libraryPage='main';showLibraryPage('main');w.clearInterval(jobTicker);jobTicker=0}});
 libObserver.observe(l,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});
 if(openNow()){opened=mount();void refresh();void autoCheck();if(!jobTicker)jobTicker=w.setInterval(tickImport,200)}
 return true
}
function open(){if(!L()?.library?.())return false;observe();if(mount()&&!opened){opened=true;void refresh();void autoCheck()}return true}
w.addEventListener('basair:p447-reference-progress',e=>{if(openNow()&&e.detail?.type)referenceState(e.detail.type,{...refStates.get(e.detail.type),...e.detail})});
w.addEventListener('basair:p446-reference-catalog-changed',()=>{if(openNow())void refreshReferences()});
w.addEventListener('basair:p446-reference-book-changed',e=>{if(openNow()&&!queuePending()&&!referenceImporting&&!busy&&e.detail?.type&&!refStates.get(e.detail.type)?.running)void refreshReference(e.detail.type)});
let muyPaintAt=0,muyImportShown=false;w.addEventListener('basair:p434-tafsir-progress',e=>{if(openNow()){const q=e.detail;if(queueActive()&&q?.importing){drawMuy(q);drawDurableImport();return}if(referenceImporting&&q?.importing){const now=performance.now();if(muyImportShown&&q.verifiedSurahs<114&&now-muyPaintAt<1200)return;muyImportShown=true;muyPaintAt=now;drawMuy(q);const p=E('p437PkgImportProgress');if(p){p.hidden=false;setProgress(p.id,q.verifiedSurahs,114)}text('p437PkgImportState','جارٍ التحقق من حزمة الميسر وحفظها · '+num(q.verifiedSurahs||0)+' / '+num(114)+' سورة')}else{muyImportShown=false;drawMuy(q)}}});
w.addEventListener('basair-package-import-committed',()=>{if(openNow()&&!queueActive())void refresh()});
let lastDurablePhase='idle';w.addEventListener('basair:p453-import-progress',e=>{const q=e.detail;updateAutoImportBusy(q);if(openNow())drawDurableImport(q);const changed=lastDurablePhase!==q?.phase;lastDurablePhase=q?.phase||'idle';if(changed&&['complete','error','paused'].includes(lastDurablePhase)&&openNow())void refresh();if(!autoImportBusy)wakeAutomaticWhenIdle()});
function paintGeneralImport(q){
 // P459 owns the unified visible queue once its genuine chooser is mounted.
 // The old P456 row is hidden there. Retain the original fallback for older
 // or failed overlays, but avoid repeated status snapshots and hidden writes.
 const host=E('p323OfflineImport');if(!host||!E('v211DownloadSheet')?.classList.contains('open')||w.__BASAIR_P459_GENERAL__&&E('p459SmartInput'))return;
 if(q===undefined)q=Q()?.status?.();
 let row=E('p456GeneralTafsirImport');if(!row){row=field('section','p456GeneralTafsirImport','p456GeneralTafsirImport');const title=node('b','','التفسير — استيراد محلي'),state=field('small','p456GeneralState',''),pr=progress('p456GeneralProgress'),go=button('المكتبة',()=>{const sheet=E('v211DownloadSheet');if(sheet?.classList.contains('open')){w.__BASAIR_DOWNLOADS_V211__?.close?.()}open()},'p456GeneralLibrary'),pa=button('إيقاف',()=>Q()?.pause?.(),'p456GeneralPause'),re=button('استئناف',()=>Q()?.resume?.(true),'p456GeneralResume');row.append(title,state,pr,actions(go,pa,re));host.append(row)}
 const total=q?.phase==='copying'?q.totalBytes:q?.totalUnits,done=q?.phase==='copying'?q.stagedBytes:q?.verifiedUnits,known=Number.isSafeInteger(total)&&total>0;
 const phase=q?.phase||'idle',source=q?.currentType==='muyassar'?'الميسر':REF.find(x=>x[0]===q?.currentType)?.[1]||'';
 text('p456GeneralState',(phase==='running'?'جارٍ التحقق والحفظ':phase==='copying'?(q.interruptedCopy?'النسخ متوقف؛ اختر الملف نفسه في المكتبة':'جارٍ نسخ الحزمة'):phase==='paused'?'متوقف مؤقتًا':phase==='error'?'بقيت وحدات غير مكتملة':phase==='complete'?'اكتملت الوحدات الموثقة':phase==='ready'?'جاهز للحفظ':'اختر ملفًا من مكتبة التفاسير')+(known?' · '+num(done||0)+' / '+num(total)+' · '+num(Math.floor(100*(done||0)/total))+'٪':'')+(source&&phase==='running'?' · '+source:''));
 const pr=E('p456GeneralProgress');if(pr){pr.hidden=!known;if(known)setProgress(pr.id,done,total)}
 E('p456GeneralPause').hidden=phase!=='running';E('p456GeneralResume').hidden=!['paused','error'].includes(phase);
}
w.addEventListener('basair:p453-import-progress',e=>paintGeneralImport(e.detail));
function generalTick(){if(d.hidden)return;paintGeneralImport();if(autoPending)wakeAutomaticWhenIdle()}
let generalTimer=w.setInterval(generalTick,800);w.addEventListener('pagehide',()=>w.clearInterval(generalTimer));w.addEventListener('pageshow',()=>{w.clearInterval(generalTimer);generalTimer=w.setInterval(generalTick,800)});
if(!observe()&&d.body){bodyObserver=new MutationObserver(()=>{if(observe())bodyObserver.disconnect()});bodyObserver.observe(d.body,{childList:true})}
// Observe only the reader/index shell, never every row mutation.
const autoReadObserver=new MutationObserver(wakeAutomaticWhenIdle);
// Home/interactive shell changes wake deferred discovery when the owner
// returns to a quiet view; no whole-body or reader-row observer.
for(const id of ['home',...interactiveViewIds,'v194T107LibraryCenter','v211DownloadSheet']){const e=E(id);if(e)autoReadObserver.observe(e,{attributes:true,attributeFilter:['class']})}
updateAutoImportBusy(Q()?.status?.());
w.addEventListener('basair-package-import-committed',wakeAutomaticWhenIdle);
// When the stock download sheet is mounted later, the existing bounded
// fallback poll can wake deferred work after closing. No content snapshot
// or hidden repaint is needed; avoid a new body-wide observer.
const autoWake=()=>{if(!d.hidden){void autoCheck();void drainPendingBasair()}};w.addEventListener('online',()=>void autoCheck(true));w.addEventListener('pageshow',autoWake);d.addEventListener('visibilitychange',autoWake);autoTimer=w.setInterval(autoWake,180000);w.setTimeout(autoWake,3500);
w.__BASAIR_P437_PACKAGES__=Object.freeze({open,refresh,status:()=>({busy:busy||queueActive()||!!Q()?.status?.()?.busy,durable:Q()?.status?.(),pickerMode:nativeSingle?'android-single':'browser-multiple',conciseInstalled,muyassar:latest?.muyassar||null,expanded:expanded?.availability||'',expandedBatch:expandedCandidate?{surahs:expandedCandidate.surahs,bytes:expandedCandidate.downloadBytes}:null,conciseBatch:conciseCandidate?{surahs:conciseCandidate.surahs,bytes:conciseCandidate.downloadBytes}:null,message,messageError})});
})(window,document);
