/* P446: verified complete reference bundle import, independent book updates,
   resumable collective downloads and exact signed offline lookup.
 * P442: independently signed, source-specific offline reference packages.
   No catalog entry means no available full-book download.
   Existing on-demand reader and Muyassar package remain independent. */
((w)=>{
'use strict';if(w.__BASAIR_REFERENCE_CONTENT__)return;
const ROOT='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/content/tafsir-references/',PUB='MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAyXkxNwLNb5VBj2+tMN6/LEj7JyAQ+jyuaxPajj6iAoItN2JLqyu9JBVsesMkQLxwv78MtDJFH1dX+ZAAFNw0Q2d5CBxlhz06kugb7aTQaXcKIPXHAZ7jyo+uH95vWT1uhQqRTH8nAXjq6Z/rxJQJLZ72MYR8NapMTmZys4qlhwCXo6AyB0yBhzpAiMERAy3OIUH4lUXz+EDKnMhpBDPLzwkGAT8pfJ/TFA/wX1ld0Pn16zzUMEXOR3kAbKa3N0bJqs6B+Hlvrd2QwYt2PNDEFdvLKx5R1unkNGWVb8ky/Hs6DW137ONjY5w3luJPpV/sdtRZSOPQwKit6fLbSSCCEICY9BxELcAB4NrA1QTjS6qsA6KPrmhB6+70wnaFgsYdr3mev3bafWFS4mFpKu4WmklQFTZSGCDwfBoQnw3ruAa3sdyURV++0N1wxlT9qVO+VSFNLLrPOnjbYSsjBmCwDNfEVXWB1vnxkEGtDeeW3X29AYOCPQ8/QoXELBdAOa5lAgMBAAE=',MAX=8*1024*1024,DB='basair-reference-catalog-v1',STORE='meta';
const N=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const refs={nasafi:{title:'مدارك التنزيل للنسفي',key:'tafsir-book-26',provider:'Quranpedia',url:'https://quranpedia.net/book/26'},shawkani:{title:'فتح القدير للشوكاني',key:'tafsir-book-343',provider:'Quranpedia',url:'https://quranpedia.net/book/343'},tabari:{title:'تفسير الطبري',key:'tafsir-book-4',provider:'Quranpedia',url:'https://quranpedia.net/book/4'},ibn_atiyya:{title:'المحرر الوجيز لابن عطية',key:'tafsir-book-350',provider:'Quranpedia',url:'https://quranpedia.net/book/350'},saadi:{title:'تفسير السعدي',key:'arabic_saadi',provider:'QuranEnc',url:'https://quranenc.com/ar/browse/arabic_saadi/'},ibn_kathir:{title:'تفسير ابن كثير',key:'ar-tafsir-ibn-kathir',provider:'QUL',url:'https://qul.tarteel.ai/resources/tafsir/tafsir-ibn-kathir-arabic'},baghawi:{title:'تفسير البغوي',key:'ar-tafsir-al-baghawi',provider:'QUL',url:'https://qul.tarteel.ai/resources/tafsir/tafseer-al-baghawi'},qurtubi:{title:'تفسير القرطبي',key:'ar-tafseer-al-qurtubi',provider:'QUL',url:'https://qul.tarteel.ai/resources/tafsir/tafseer-al-qurtubi'},jalalayn:{title:'تفسير الجلالين',key:'ar-tafsir-al-jalalayn',provider:'QUL',url:'https://qul.tarteel.ai/resources/tafsir/tafsir-jalalayn-arabic'},tahrir:{title:'التحرير والتنوير',key:'ar-tafseer-tahrir-al-tanwir',provider:'QUL',url:'https://qul.tarteel.ai/resources/tafsir/tafsir-al-tahrir-wa-al-tanwir'},muharrar:{title:'التفسير المحرر',key:'dorar-muharrar',provider:'Dorar',url:'https://dorar.net/tafseer/'}};
const variants={ibn_kathir:{title:'تفسير ابن كثير',provider:'Quranpedia',key:'tafsir-book-331',url:'https://quranpedia.net/book/331'},baghawi:{title:'تفسير البغوي',provider:'Quranpedia',key:'tafsir-book-2',url:'https://quranpedia.net/book/2'},qurtubi:{title:'تفسير القرطبي',provider:'Quranpedia',key:'tafsir-book-366',url:'https://quranpedia.net/book/366'}};
function bookRef(b){const primary=refs[b?.type],secondary=variants[b?.type];return primary?.url===b?.sourceUrl?primary:secondary?.url===b?.sourceUrl?secondary:null}
const keys=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x)),int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b,hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),slug=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/.test(x),txt=(x,m=300)=>typeof x==='string'&&x.trim().length>0&&x.length<=m,fail=x=>{throw Error(x)},parse=x=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(x)),sha=async x=>Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',x)),y=>y.toString(16).padStart(2,'0')).join(''),encode=x=>new TextEncoder().encode(x);
let local=null,loadJob=null,checkJob=null,lastCheck=0,run=new Map(),writeBusy=false,history=null;const inventory=new Map();
function decode(s,max){if(typeof s!=='string'||s.length>Math.ceil(max*4/3)+4||!(/^[A-Za-z0-9+/]+={0,2}$/).test(s))fail('غلاف غير صالح');let b=Uint8Array.from(atob(s),x=>x.charCodeAt(0));if(b.length>max)fail('حجم غير صالح');return b.buffer}
const dbConnections=new Map();
function open(name,store,key){let prior=dbConnections.get(name);if(prior)return prior;const pending=new Promise((ok,no)=>{const q=w.indexedDB.open(name,1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains(store))q.result.createObjectStore(store,{keyPath:key})};q.onsuccess=()=>{const db=q.result;db.onversionchange=()=>{if(dbConnections.get(name)===pending)dbConnections.delete(name);db.close()};db.onclose=()=>{if(dbConnections.get(name)===pending)dbConnections.delete(name)};ok(db)};q.onerror=()=>{if(dbConnections.get(name)===pending)dbConnections.delete(name);no(q.error)}});dbConnections.set(name,pending);return pending}
async function tx(name,store,key,mode,fn){let d=await open(name,store,key),t;try{t=d.transaction(store,mode)}catch(e){if(e?.name!=='InvalidStateError')throw e;dbConnections.delete(name);d=await open(name,store,key);t=d.transaction(store,mode)}
 return new Promise((ok,no)=>{let out;try{fn(t.objectStore(store),x=>out=x)}catch(e){try{t.abort()}catch(_){}no(e);return}t.oncomplete=()=>ok(out);t.onabort=t.onerror=()=>no(t.error||Error('تعذر الحفظ'))})}
const allMeta=()=>tx(DB,STORE,'id','readonly',(st,set)=>{const q=st.getAll();q.onsuccess=()=>set(q.result)});
const archiveCatalog=c=>tx(DB,STORE,'id','readwrite',(st,set)=>{const q=st.put({id:'history:'+c.digest,raw:c.raw});q.onsuccess=()=>set(true)});
const getCatalog=()=>tx(DB,STORE,'id','readonly',(s,set)=>{const r=s.get('catalog');r.onsuccess=()=>set(r.result)}),putCatalog=raw=>tx(DB,STORE,'id','readwrite',(s,set)=>{const r=s.put({id:'catalog',raw});r.onsuccess=()=>set(true)});
const getRow=(type,s)=>tx('basair-tafsir-library-v2','surahs','k','readonly',(st,set)=>{const q=st.get(type+':'+s);q.onsuccess=()=>set(q.result)});
const getKeys=type=>tx('basair-tafsir-library-v2','surahs','k','readonly',(st,set)=>{const q=st.getAllKeys(IDBKeyRange.bound(type+':',type+':\uffff'));q.onsuccess=()=>set(q.result||[])});
const putRow=row=>tx('basair-tafsir-library-v2','surahs','k','readwrite',(st,set)=>{const q=st.put(row);q.onsuccess=()=>set(true)});
async function fetchBytes(url,max,want,signal){let control=new AbortController(),timer=setTimeout(()=>control.abort(),30000),abort=()=>control.abort();signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
 try{const r=await w.fetch(url,{cache:'no-store',credentials:'omit',redirect:'error',signal:control.signal});if(!r.ok){const e=Error('تعذر وصول الملف ('+r.status+')');e.httpStatus=r.status;throw e}const len=r.headers.get('content-length');if(len!==null&&Number(len)>max)fail('حجم غير صالح');
 if(!r.body?.getReader){const b=await r.arrayBuffer();if(b.byteLength>max||want!==undefined&&b.byteLength!==want)fail('حجم غير مطابق');return b}
 const reader=r.body.getReader(),chunks=[];let n=0;try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>max){await reader.cancel();fail('حجم غير صالح')}chunks.push(value)}}finally{reader.releaseLock()}if(want!==undefined&&n!==want)fail('حجم غير مطابق');const b=new Uint8Array(n);let j=0;for(const a of chunks){b.set(a,j);j+=a.length}return b.buffer
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}}
async function verify(raw){const e=parse(raw);if(!keys(e,['payload','signature']))fail('فهرس غير صالح');let p=decode(e.payload,MAX),sig=decode(e.signature,1024),pub=await w.crypto.subtle.importKey('spki',decode(PUB,2048),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);if(!await w.crypto.subtle.verify('RSASSA-PKCS1-v1_5',pub,sig,p))fail('رفض توقيع فهرس التفاسير');let j=parse(p);if(!keys(j,['schema','revision','books'])||j.schema!=='basair-reference-pack-catalog-v1'||!int(j.revision,1,1e9)||!Array.isArray(j.books)||j.books.length>Object.keys(refs).length)fail('فهرس غير صالح');let seen=new Set();
 for(const b of j.books){if(!keys(b,['type','version','license','attribution','sourceUrl','surahs'])||!Object.hasOwn(refs,b.type)||seen.has(b.type)||!slug(b.version)||!txt(b.license,500)||!txt(b.attribution,500)||!bookRef(b)||!Array.isArray(b.surahs)||b.surahs.length!==114)fail('حزمة كتاب غير معتمدة');seen.add(b.type);
 for(let i=0;i<114;i++){let x=b.surahs[i];if(!keys(x,['s','ayahs','size','sha256','textSha256','path'])||x.s!==i+1||x.ayahs!==N[i]||!int(x.size,2,MAX)||!hash(x.sha256)||!hash(x.textSha256)||x.path!==b.type+'/'+b.version+'/'+String(i+1).padStart(3,'0')+'.json')fail('نطاق أو بصمة حزمة غير صالح')}}
 return {...j,raw,digest:await sha(p)}
}
async function cached(){if(local)return local;if(loadJob)return loadJob;loadJob=(async()=>{let c=await getCatalog();if(c)local=await verify(c.raw);return local})();try{return await loadJob}finally{loadJob=null}}
async function check(){if(checkJob)return checkJob;if(writeBusy)return cached();lastCheck=Date.now();checkJob=(async()=>{let prior=await cached(),n=await verify(await fetchBytes(ROOT+'feed.json',MAX));if(prior&&(n.revision<prior.revision||n.revision===prior.revision&&n.digest!==prior.digest))fail('رفض فهرس أقدم أو معدل دون رفع مراجعة');if(prior&&n.digest!==prior.digest){await archiveCatalog(prior);history=null;inventory.clear()}await putCatalog(n.raw);local=n;if(!prior||prior.digest!==n.digest)emit('catalog-changed',{revision:n.revision});return n})();try{return await checkJob}finally{checkJob=null}}
async function validRow(b,x,row){return row?.k===b.type+':'+x.s&&row.provider===bookRef(b)?.provider&&row.sourceKey===bookRef(b)?.key&&row.p442ReferenceProof?.sha256===x.sha256&&Array.isArray(row.ayahs)&&row.ayahs.length===x.ayahs&&await sha(encode(JSON.stringify(row.ayahs)))===x.textSha256}

function emit(event,detail){try{w.dispatchEvent(new CustomEvent('basair:p446-reference-'+event,{detail}))}catch(_){}}
async function histories(){if(history)return history;let rs=await allMeta(),out=[];for(const x of rs)if(x.id.startsWith('history:'))try{out.push(await verify(x.raw))}catch(_){}history=out.sort((a,b)=>b.revision-a.revision);return history}
async function findBook(type){let j=await cached();if(checkJob||!lastCheck||Date.now()-lastCheck>300000)try{j=await check()}catch(_){}return j?.books.find(x=>x.type===type)||null}
function baseStatus(b){return {available:true,type:b.type,label:refs[b.type].title,version:b.version,license:b.license,attribution:b.attribution,sourceUrl:b.sourceUrl,verifiedSurahs:0,verifiedAyahs:0,totalSurahs:114,totalAyahs:6236,verifiedBytes:0,totalBytes:b.surahs.reduce((n,x)=>n+x.size,0),previousSurahs:0,updateAvailable:false,running:false,paused:false,failed:0}}
function stamp(b){return (local?.digest||'')+'|'+b.type+'|'+b.version+'|'+b.sourceUrl}
function remember(b,q){inventory.set(b.type,{stamp:stamp(b),at:Date.now(),value:{...q}});return q}
async function scan(b){const memo=inventory.get(b.type);if(memo?.stamp===stamp(b)&&Date.now()-memo.at<30000)return {...memo.value};let q=baseStatus(b),present=new Set(await getKeys(b.type));for(const x of b.surahs){if(!present.has(b.type+':'+x.s))continue;const row=await getRow(b.type,x.s);if(await validRow(b,x,row)){q.verifiedSurahs++;q.verifiedAyahs+=x.ayahs;q.verifiedBytes+=x.size}else if(row?.p442ReferenceProof){for(const c of await histories()){let old=c.books.find(k=>k.type===b.type);if(old&&await validRow(old,old.surahs[x.s-1],row)){q.previousSurahs++;break}}}}q.updateAvailable=q.previousSurahs>0;return remember(b,q)}
function progressState(q,job){return {...q,running:!!job?.running,paused:!!job?.paused,failed:job?.failed||0}}
async function status(type){if(!Object.hasOwn(refs,type))return null;const b=await findBook(type);return b?progressState(await scan(b),run.get(type)):null}
async function sources(){let j=await cached();if(checkJob||!lastCheck||Date.now()-lastCheck>300000)try{j=await check()}catch(_){}return Object.entries(refs).map(([type,r])=>{let b=j?.books.find(x=>x.type===type);let active=b?bookRef(b):r;return {type,label:active.title,provider:active.provider,sourceKey:active.key,sourceUrl:active.url,available:!!b,version:b?.version||null,license:b?.license||null,attribution:b?.attribution||null}})}
async function getAyah(type,s,a){if(!Object.hasOwn(refs,type)||!int(s,1,114)||!int(a,1,N[s-1]))return null;const row=await getRow(type,s);if(!row?.p442ReferenceProof)return null;let c=await cached();for(const j of [c,...await histories()]){const b=j?.books.find(x=>x.type===type);if(b&&await validRow(b,b.surahs[s-1],row))return {body:row.ayahs[a-1],type:b.type,surah:s,ayah:a,source:bookRef(b).title,provider:bookRef(b).provider,sourceKey:bookRef(b).key,version:b.version,license:b.license,attribution:b.attribution}}return null}
async function validatePack(book,x,raw){if(raw.byteLength!==x.size||await sha(raw)!==x.sha256)fail('رفض بصمة الملف');const pack=parse(raw);if(!keys(pack,['schema','source','version','surah','ayahs'])||pack.schema!=='basair-reference-surah-v1'||pack.source!==book.type||pack.version!==book.version||pack.surah!==x.s||!Array.isArray(pack.ayahs)||pack.ayahs.length!==x.ayahs||!pack.ayahs.every(t=>txt(t,240000))||await sha(encode(JSON.stringify(pack.ayahs)))!==x.textSha256)fail('محتوى غير مطابق للمصدر أو الآيات');return pack}
async function savePack(book,x,pack){const r=bookRef(book);await putRow({k:book.type+':'+x.s,type:book.type,s:x.s,source:r.title,provider:r.provider,sourceKey:r.key,sourceRevision:book.version,upstream:book.sourceUrl,attribution:book.attribution,license:book.license,saved:Date.now(),ayahs:pack.ayahs,p442ReferenceProof:{sha256:x.sha256,textSha256:x.textSha256}});inventory.delete(book.type);emit('book-changed',{type:book.type,s:x.s})}
function advance(q,x){q.verifiedSurahs++;q.verifiedAyahs+=x.ayahs;q.verifiedBytes+=x.size}
async function download(type,progress){if(!Object.hasOwn(refs,type)||writeBusy||Array.from(run.values()).some(j=>j.running))return false;let j=await check(),book=j.books.find(x=>x.type===type);if(!book||writeBusy||Array.from(run.values()).some(j=>j.running))return false;
 const job={running:true,paused:false,failed:0,controller:new AbortController()};run.set(type,job);let q=baseStatus(book);
 try{q=await scan(book);progress?.(progressState(q,job));if(q.verifiedSurahs===114)return true;
 if(bookRef(book)?.provider==='Quranpedia'&&typeof w.DecompressionStream==='function'){
  const portable=await fetchPortableWithSplit(ROOT+'bundles/'+type+'-'+book.version+'.bqref002',Math.min(MAXBUNDLE,q.totalBytes+10*1024*1024),job.controller.signal,(done,total)=>progress?.({...progressState(q,job),phase:'transfer',transferBytes:done,transferTotal:total}));
  if(portable){
   if(job.paused)return false;
   const r=await importComplete(portable,u=>{const verified=u.phase==='save';try{progress?.({...progressState(q,job),phase:u.phase,phaseDone:u.done,phaseTotal:u.total,phaseSurahs:u.doneSurahs,phaseTotalSurahs:u.totalSurahs,...(verified?{verifiedSurahs:u.doneSurahs,verifiedBytes:u.done}:{} )})}catch(_){}},{type,digest:j.digest,job});
   return !!r&&!job.paused
  }
 }
 for(const x of book.surahs){if(job.paused)break;let existing=await getRow(type,x.s);if(await validRow(book,x,existing))continue;const raw=await fetchApprovedShard(book,x,job.controller.signal),pack=await validatePack(book,x,raw);if(job.paused)break;
 await savePack(book,x,pack);advance(q,x);try{progress?.(progressState(q,job))}catch(_){}}
 if(!job.paused&&q.verifiedSurahs===114){q.previousSurahs=0;q.updateAvailable=false;remember(book,q)}return !job.paused
 }catch(e){if(!job.paused)job.failed++;if(job.paused)return false;throw e}finally{job.running=false;try{progress?.(progressState(await scan(book),job))}catch(_){}}}
function pause(type){let job=run.get(type);if(!job?.running)return false;job.paused=true;job.controller.abort();return true}
/* BQREF001: 8 ASCII bytes, u32LE signed-envelope length, envelope UTF-8,
   u32LE count, each [u16LE book index, u16LE s, u32LE size, exact raw pack].
   Repeated or partial book records, trailing bytes, unsigned/tampered envelopes,
   downgraded revisions and mismatched source/size/hash are refused. Entire file
   is validated before any catalog or book write. File slices bound memory to a
   single surah. Completed shard checkpoints survive reload; reimport skips them. */
const MAXBUNDLE=1024*1024*1024;
async function fetchPortable(url,max,signal,onProgress,min=16){
 const control=new AbortController(),abort=()=>control.abort(),chunks=[];let timer,n=0;
 const arm=()=>{clearTimeout(timer);timer=setTimeout(abort,45000)};signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();arm();
 try{const r=await w.fetch(url,{cache:'no-store',credentials:'omit',redirect:'error',signal:control.signal});if(!r.ok){const e=Error('تعذر وصول الحزمة ('+r.status+')');e.httpStatus=r.status;throw e}
  const h=r.headers.get('content-length'),enc=r.headers.get('content-encoding'),total=h!==null&&(!enc||enc==='identity')&&int(Number(h),1,max)?Number(h):null;if(h!==null&&Number(h)>max)fail('حجم الحزمة غير صالح');
  if(!r.body?.getReader)fail('تنزيل الحزمة المتكاملة يحتاج دعم تدفق الملفات');
  const reader=r.body.getReader();try{for(;;){const {done,value}=await reader.read();if(done)break;arm();n+=value.byteLength;if(n>max){await reader.cancel();fail('تجاوز حجم الحزمة المسموح')}chunks.push(value);try{onProgress?.(n,total)}catch(_){}}}finally{reader.releaseLock()}
  if(n<min||total!==null&&total!==n)fail('الحزمة لم تكتمل');return new Blob(chunks,{type:'application/octet-stream'})
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
}
/* P446R1: transport-only manifest for bounded fixed-name binary pieces of
   BQREF002; no identity/license trust from the unsigned transport metadata.
   Only full + manifest HTTP 404 permits the existing per-surah route. Every
   assembled container still passes the signed exact selected-book importer. */
async function fetchPortableWithSplit(url,max,signal,onProgress){
 try{return await fetchPortable(url,max,signal,onProgress)}
 catch(e){if(e?.httpStatus!==404||signal?.aborted)throw e}
 let meta;
 try{meta=parse(await fetchBytes(url+'.parts.json',16384,undefined,signal))}
 catch(e){if(e?.httpStatus===404&&!signal?.aborted)return null;throw e}
 const PART_MAX=2*1024*1024;
 if(!keys(meta,['schema','count','size','sha256','parts'])||meta.schema!=='basair-reference-bundle-parts-v1'||!int(meta.count,1,12)||!int(meta.size,16,Math.min(max,12*PART_MAX))||!hash(meta.sha256)||!Array.isArray(meta.parts)||meta.parts.length!==meta.count)fail('بيانات أجزاء الحزمة غير صالحة');
 let sum=0;for(const part of meta.parts){if(!keys(part,['size','sha256'])||!int(part.size,1,PART_MAX)||!hash(part.sha256))fail('جزء حزمة غير صالح');sum+=part.size}
 if(sum!==meta.size)fail('حجم أجزاء الحزمة غير مطابق');
 let done=0,chunks=[];
 for(let i=0;i<meta.count;i++){
  if(signal?.aborted)throw new DOMException('Download aborted','AbortError');
  const x=meta.parts[i],offset=done;
  const blob=await fetchPortable(url+'.part'+(i+1),x.size,signal,n=>onProgress?.(offset+n,meta.size),1);
  if(blob.size!==x.size||await sha(await blob.arrayBuffer())!==x.sha256)fail('رفض بصمة جزء الحزمة');
  chunks.push(blob);done+=blob.size;
 }
 if(signal?.aborted)throw new DOMException('Download aborted','AbortError');
 const complete=new Blob(chunks,{type:'application/octet-stream'});
 if(complete.size!==meta.size||await sha(await complete.arrayBuffer())!==meta.sha256)fail('رفض بصمة الحزمة المجمعة');
 try{onProgress?.(complete.size,complete.size)}catch(_){}
 return complete
}
async function fetchApprovedShard(book,x,signal){
 if(bookRef(book)?.provider==='Quranpedia'&&typeof w.DecompressionStream==='function'){
  let compressed;try{compressed=await fetchBytes(ROOT+x.path+'.gz',MAX,undefined,signal)}catch(e){if(e?.httpStatus!==404||signal?.aborted)throw e}
  if(compressed)return inflateRaw(compressed,x.size);
 }
 return fetchBytes(ROOT+x.path,x.size,x.size,signal)
}
async function inflateBounded(file,rec){
 const raw=await readSlice(file,rec.off,rec.stored);
 return rec.gzip?inflateRaw(raw,rec.x.size):raw
}
async function inflateRaw(raw,expected){
 if(typeof w.DecompressionStream!=='function')fail('لا يدعم هذا الجهاز الحزمة المضغوطة؛ اختر الحزمة العادية');
 if(!int(expected,2,MAX)||raw.byteLength>MAX)fail('حجم مضغوط غير صالح');
 let reader;try{reader=new Blob([raw]).stream().pipeThrough(new w.DecompressionStream('gzip')).getReader()}catch(_){fail('تعذر فتح الحزمة المضغوطة')}
 const out=new Uint8Array(expected);let off=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(off+value.length>out.length){await reader.cancel();fail('رفض تضخم الحزمة المضغوطة')}out.set(value,off);off+=value.length}}finally{reader.releaseLock()}
 if(off!==out.length)fail('حجم مفكوك غير مطابق');return out.buffer
}
async function readSlice(file,off,n){if(!int(off,0,file.size)||!int(n,0,MAX)||off+n>file.size)fail('ملف ناقص');return file.slice(off,off+n).arrayBuffer()}
async function u32(file,off){return new DataView(await readSlice(file,off,4)).getUint32(0,true)}
async function importComplete(file,progress,expected=null){if(writeBusy||Array.from(run.values()).some(x=>x.running&&x!==expected?.job))fail('عملية حفظ جارية');if(!file?.slice||!int(file.size,16,MAXBUNDLE))fail('حجم الحزمة غير مقبول');writeBusy=true;
 try{if(checkJob)try{await checkJob}catch(_){}let off=0;const magic=new TextDecoder().decode(await readSlice(file,off,8));off+=8;if(magic!=='BQREF001'&&magic!=='BQREF002')fail('نوع الحزمة غير صالح');const gzip=magic==='BQREF002';if(gzip&&typeof w.DecompressionStream!=='function')fail('لا يدعم الجهاز هذه الحزمة؛ استخدم النسخة العادية');
 const n=await u32(file,off);off+=4;if(!int(n,2,MAX))fail('حجم الفهرس غير صالح');const raw=await readSlice(file,off,n);off+=n;const incoming=await verify(raw),prior=await cached();if(expected&&incoming.digest!==expected.digest)fail('فهرس الحزمة لا يطابق التحديث المعتمد');
 if(prior&&(incoming.revision<prior.revision||incoming.revision===prior.revision&&incoming.digest!==prior.digest))fail('الفهرس أقدم أو متعارض؛ استخدم الحزمة الأحدث');
 const count=await u32(file,off);off+=4;if(!int(count,114,Object.keys(refs).length*114)||count%114!==0)fail('عدد الحزم غير صالح');
 const records=[],seen=new Map();let bytes=0;
 for(let k=0;k<count;k++){let h=new DataView(await readSlice(file,off,gzip?12:8));off+=gzip?12:8;let bi=h.getUint16(0,true),s=h.getUint16(2,true),len=h.getUint32(4,true),stored=gzip?h.getUint32(8,true):len,book=incoming.books[bi];if(!book||!int(s,1,114))fail('مصدر أو سورة غير معتمدة');let x=book.surahs[s-1],set=seen.get(bi)||new Set();if(set.has(s)||len!==x.size||!int(stored,1,MAX)||off+stored>file.size)fail('حزمة مكررة أو غير مطابقة');set.add(s);seen.set(bi,set);records.push({book,x,off,stored,gzip});bytes+=len;off+=stored}
 if(off!==file.size||Array.from(seen.values()).some(x=>x.size!==114))fail('ملف غير كامل أو يحتوي بيانات زائدة');if(expected&&(seen.size!==1||incoming.books[[...seen.keys()][0]]?.type!==expected.type))fail('الحزمة لا تخص التفسير المحدد');
 let checked=0;for(const rec of records){if(expected?.job?.paused)return null;await validatePack(rec.book,rec.x,await inflateBounded(file,rec));checked+=rec.x.size;try{progress?.({phase:'verify',done:checked,total:bytes,doneSurahs:0,totalSurahs:count})}catch(_){}}
 // Recheck runtime state after validation (no downloads can begin while locked).
 const current=await cached();if(current&&(incoming.revision<current.revision||incoming.revision===current.revision&&incoming.digest!==current.digest))fail('الفهرس تغير أثناء الفحص؛ أعد المحاولة');
 if(!current||current.digest!==incoming.digest){if(current){await archiveCatalog(current);history=null}await putCatalog(incoming.raw);local=incoming;inventory.clear();emit('catalog-changed',{revision:incoming.revision})}
 let done=0,imported=0,duplicate=0;for(const rec of records){if(expected?.job?.paused)return null;let row=await getRow(rec.book.type,rec.x.s);if(await validRow(rec.book,rec.x,row)){duplicate++}else{const pack=await validatePack(rec.book,rec.x,await inflateBounded(file,rec));await savePack(rec.book,rec.x,pack);imported++}done+=rec.x.size;try{progress?.({phase:'save',done,total:bytes,doneSurahs:imported+duplicate,totalSurahs:count})}catch(_){}}
 for(const bi of seen.keys()){const b=incoming.books[bi],q=baseStatus(b);q.verifiedSurahs=114;q.verifiedAyahs=6236;q.verifiedBytes=q.totalBytes;remember(b,q)}
 return {imported,duplicate,books:seen.size,bytes}
 }finally{writeBusy=false}}
function importBundle(file,progress){return importComplete(file,progress)}
w.__BASAIR_REFERENCE_CONTENT__=Object.freeze({status,download,pause,check,sources,getAyah,importBundle});
})(window)
