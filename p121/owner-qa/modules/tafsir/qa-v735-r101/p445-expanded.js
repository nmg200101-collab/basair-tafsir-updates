/* P435 expanded interpretation: deliberately independent from concise Basair and all legacy imports.
 * P441: independent cryptographically signed expanded-content feed; legacy signed catalog is an offline migration seed.
 * P438: automatically install an authorized package already delivered by the signed universal OTA.
 * Never fallback to concise or other books; no unsigned network source. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P435_EXPANDED__)return;
const ID='basair-expanded',LABEL='بصائر الموسّع',CAT='modules/tafsir/p435/expanded-catalog.json',DB='basair-tafsir-expanded-v1',STORE='packages',MAX=8*1024*1024,MAXCAT=1024*1024;
const FEED='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/refs/heads/main/p121/owner-qa/content/basair-expanded/feed.json',FEED_API='https://api.github.com/repos/nmg200101-collab/basair-tafsir-updates/contents/p121/owner-qa/content/basair-expanded/feed.json?ref=main',REMOTE='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/',SPKI='MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAyXkxNwLNb5VBj2+tMN6/LEj7JyAQ+jyuaxPajj6iAoItN2JLqyu9JBVsesMkQLxwv78MtDJFH1dX+ZAAFNw0Q2d5CBxlhz06kugb7aTQaXcKIPXHAZ7jyo+uH95vWT1uhQqRTH8nAXjq6Z/rxJQJLZ72MYR8NapMTmZys4qlhwCXo6AyB0yBhzpAiMERAy3OIUH4lUXz+EDKnMhpBDPLzwkGAT8pfJ/TFA/wX1ld0Pn16zzUMEXOR3kAbKa3N0bJqs6B+Hlvrd2QwYt2PNDEFdvLKx5R1unkNGWVb8ky/Hs6DW137ONjY5w3luJPpV/sdtRZSOPQwKit6fLbSSCCEICY9BxELcAB4NrA1QTjS6qsA6KPrmhB6+70wnaFgsYdr3mev3bafWFS4mFpKu4WmklQFTZSGCDwfBoQnw3ruAa3sdyURV++0N1wxlT9qVO+VSFNLLrPOnjbYSsjBmCwDNfEVXWB1vnxkEGtDeeW3X29AYOCPQ8/QoXELBdAOa5lAgMBAAE=',FEEDKEY='__basair_expanded_signed_catalog__',MAXFEED=4*1024*1024;
const COUNTS=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const SECTIONS=['ayah','surah_intro','surah_thread'],SECTION_LABELS={ayah:'تفسير الآيات',surah_intro:'مقدمة السورة',surah_thread:'ترابط السورة'};
const E=id=>d.getElementById(id), validInt=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
const text=(x,n=200)=>typeof x==='string'&&x===x.trim()&&x.length>0&&x.length<=n&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/.test(x);
const optionalText=(x,n)=>x===''||text(x,n);
const sha=async a=>Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',a)),x=>x.toString(16).padStart(2,'0')).join('');
const bytes=x=>x instanceof ArrayBuffer?x:ArrayBuffer.isView(x)?x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength):null;
const parse=a=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(a));
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x), slug=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$/.test(x);
const sameKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(o,k));
const verse=(s,a)=>validInt(s,1,114)&&validInt(a,1,COUNTS[s-1]);
const fail=x=>{throw Error(x)};
const exactPath=x=>typeof x==='string'&&/^modules\/tafsir\/expanded\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.json$/.test(x);
let catalogJob, catalog, catalogError='', dbJob, uiJob, observer, birth, working=false, statusText='', resumePosition=null;
function verifyCatalog(j){
 if(!sameKeys(j,['schema','source','revision','packages'])||j.schema!=='basair-expanded-catalog-v1'||j.source!==ID||!validInt(j.revision,1,1e9)||!Array.isArray(j.packages)||j.packages.length>6236)fail('فهرس بصائر الموسّع غير صالح');
 const ids=new Set(),digests=new Set(),slots=new Set(),paths=new Set();let previous=0;
 for(const p of j.packages){
  if(!sameKeys(p,['id','version','revision','section','surah','from','to','size','sha256','assetPath','editor','review','date'])||!slug(p.id)||!slug(p.version)||!SECTIONS.includes(p.section)||!validInt(p.revision,1,1e9)||!verse(p.surah,p.from)||!verse(p.surah,p.to)||p.to<p.from||(p.section==='surah_intro'&&(p.from!==1||p.to!==COUNTS[p.surah-1]))||!validInt(p.size,2,MAX)||!hash(p.sha256)||!(p.assetPath===null||exactPath(p.assetPath))||!text(p.editor)||!text(p.review)||!text(p.date,10)||!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||ids.has(p.id)||digests.has(p.sha256))fail('مدخل غير صالح في الفهرس المعتمد');
  if(p.assetPath!==null&&paths.has(p.assetPath))fail('تكرار أصل المحتوى');
  ids.add(p.id);digests.add(p.sha256);paths.add(p.assetPath);
  // Each canonical verse can appear once per numeric editorial revision. Higher
  // revisions are separate immutable records, not overwrites of older editions.
  for(let a=p.from;a<=p.to;a++){const k=p.section+':'+p.revision+':'+p.surah+':'+a;if(slots.has(k))fail('تداخل نطاقات الإصدار');slots.add(k)}
  previous=Math.max(previous,p.revision);
 }
 if(previous>j.revision)fail('رقم مراجعة خارج الفهرس');
 return Object.freeze({revision:j.revision,packages:Object.freeze(j.packages.map(p=>Object.freeze({...p})))});
}

let feedJob,applyJob,currentFeed=null,feedDefer=null;
function guardBackground(check){if(check?.()){const e=Error('تأجيل الفحص حتى انتهاء القراءة');e.code='BASAIR_READER_BUSY';throw e}}
function decode64(x,max){if(typeof x!=='string'||x.length>Math.ceil(max*4/3)+4||!(/^[A-Za-z0-9+/]+={0,2}$/).test(x))fail('غلاف تحديث غير صالح');const a=Uint8Array.from(atob(x),n=>n.charCodeAt(0));if(a.byteLength>max)fail('غلاف تحديث كبير');return a.buffer}
async function verifyFeed(raw){
 const b=bytes(raw);if(!b||b.byteLength>MAXFEED)fail('حجم فهرس التحديث غير صالح');
 const e=parse(b);if(!sameKeys(e,['payload','signature']))fail('غلاف تحديث غير صالح');
 const payload=decode64(e.payload,MAXCAT*2),sig=decode64(e.signature,1024),key=await crypto.subtle.importKey('spki',decode64(SPKI,2048),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,sig,payload))fail('رفض توقيع تحديث بصائر الموسّع');
 const j=parse(payload);if(!sameKeys(j,['schema','source','catalog'])||j.schema!=='basair-expanded-feed-v1'||j.source!==ID)fail('هذا التحديث ليس للتفسير الموسّع');
 return {catalog:verifyCatalog(j.catalog),digest:await sha(payload),raw:b}
}
async function boundedFetch(url,max,expected,timeout=30000,headers=undefined){
 const control=new AbortController(),timer=w.setTimeout(()=>control.abort(),timeout);
 try{
  const r=await w.fetch(url,{cache:'no-store',credentials:'omit',redirect:'error',signal:control.signal,headers});
  if(!r.ok)fail('تعذر تنزيل محتوى بصائر ('+r.status+')');
  const h=r.headers.get('content-length');if(h!==null&&Number(h)>max)fail('الحجم المعلن يتجاوز الحد');
  if(!r.body?.getReader){const b=await r.arrayBuffer();if(b.byteLength>max||expected!==undefined&&b.byteLength!==expected)fail('حجم الملف غير مطابق');return b}
  const stream=r.body.getReader(),chunks=[];let n=0;
  try{for(;;){const v=await stream.read();if(v.done)break;n+=v.value.byteLength;if(n>max){await stream.cancel();fail('حجم الملف يتجاوز الحد')}chunks.push(v.value)}}finally{stream.releaseLock()}
  if(expected!==undefined&&n!==expected)fail('حجم الملف غير مطابق');
  const out=new Uint8Array(n);let o=0;for(const c of chunks){out.set(c,o);o+=c.byteLength}return out.buffer
 }finally{w.clearTimeout(timer)}
}
// P449: the branch raw CDN may return an already signed but stale catalog
// for 300 seconds even with cache:no-store and a query nonce. Check only the
// small mutable feed via the official GitHub Contents API (60s cache) as an
// independently cached source. All content files still use immutable raw
// paths and their original signed hashes; no API credentials or per-ayah API.
async function fetchApiFeed(){
 const a=await boundedFetch(FEED_API,MAXFEED*2,undefined,12000,{Accept:'application/vnd.github.raw+json'}),j=parse(a);
 if(sameKeys(j,['payload','signature']))return verifyFeed(a);
 if(j?.type!=='file'||j?.path!=='p121/owner-qa/content/basair-expanded/feed.json'||j?.encoding!=='base64'||!validInt(j.size,2,MAXFEED)||typeof j.content!=='string')fail('استجابة فهرس GitHub غير صالحة');
 const raw=decode64(j.content.replace(/\s/g,''),MAXFEED);if(raw.byteLength!==j.size)fail('حجم الفهرس غير مطابق');
 return verifyFeed(raw)
}
async function freshFeed(old){
 const rs=await Promise.allSettled([fetchApiFeed(),(async()=>verifyFeed(await boundedFetch(FEED,MAXFEED,undefined,12000)))()]);
 const verified=rs.filter(x=>x.status==='fulfilled').map(x=>x.value);if(!verified.length)fail('تعذر التحقق من الفهرس الحديث؛ أعد الفحص');
 verified.sort((a,b)=>b.catalog.revision-a.catalog.revision);
 const best=verified[0];
 if(verified.some(x=>x.catalog.revision===best.catalog.revision&&x.digest!==best.digest))fail('تعارض نسختي الفهرس الموقع؛ أعد الفحص');
 // Do not silently accept a rollback. A higher valid signature is usable
 // even if another endpoint fails or still serves an older signed revision.
 compareCatalog(best.catalog,old);
 return {...best,freshnessConfirmed:rs[0].status==='fulfilled'&&rs[0].value.catalog.revision===best.catalog.revision}
}
async function getCatalog(){
 if(catalog)return catalog;if(catalogJob)return catalogJob;
 catalogJob=(async()=>{try{
 const saved=await dbGet(FEEDKEY);
 if(saved){const verified=await verifyFeed(saved.raw);currentFeed=verified;catalog=verified.catalog;catalogError='';return catalog}
 // Migration only: previously authorized and installed offline content stays
 // readable. A new content update does NOT call the comprehensive updater.
 const ot=w.BasairUniversalOTA;let seed=null;
 try{if(ot?.ready&&typeof ot.readAsset==='function'){const a=bytes(await ot.readAsset('tafsir',CAT));if(a&&a.byteLength<=MAXCAT)seed=verifyCatalog(parse(a))}}catch(_){}
 catalog=seed||verifyCatalog({schema:'basair-expanded-catalog-v1',source:ID,revision:1,packages:[]});catalogError='';return catalog
 }catch(e){catalogError=e.message;return null}finally{catalogJob=null}})();return catalogJob
}
function compareCatalog(next,old){
 if(!old)return;
 if(next.revision<old.revision)fail('رفض فهرس أقدم من الفهرس المحفوظ');
 if(next.revision===old.revision&&JSON.stringify(next)!==JSON.stringify(old))fail('تغير محتوى الفهرس دون رفع رقم المراجعة');
 const map=new Map(old.packages.map(x=>[x.id,x]));
 for(const d of next.packages){const prior=map.get(d.id);if(prior&&JSON.stringify(prior)!==JSON.stringify(d))fail('معرّف الحزمة السابق تغير')}
}
// Share only an in-flight audit of the exact signed descriptor; no persistent
// trust receipt and no shortcut around SHA/JSON/schema verification.
const auditJobs=new Map();
function auditPackage(p){
 const key=JSON.stringify(p),old=auditJobs.get(key);if(old)return old;
 const job=(async()=>{const r=await dbGet(p.id);if(!r)return false;if(r.sha256!==p.sha256)fail('تعارض معرف الحزمة المحفوظة');try{await validate(r.raw,p)}catch(_){fail('حزمة محلية غير مطابقة؛ يلزم إصلاحها دون استبدال صامت')}return true})();
 auditJobs.set(key,job);job.finally(()=>{if(auditJobs.get(key)===job)auditJobs.delete(key)}).catch(()=>{});return job
}
async function missing(c,check){
 const result=[];for(const p of c.packages){guardBackground(check);if(!p.assetPath)continue;if(!await auditPackage(p))result.push(p)}guardBackground(check);return result
}
async function checkContentUpdate(options={}){
 const defer=options.background===true&&typeof options.shouldDefer==='function'?options.shouldDefer:null;
 // Manual callers join and elevate any background check immediately.
 if(feedJob){if(!defer)feedDefer=null;return feedJob}
 feedDefer=defer;const guard=()=>!!feedDefer?.();
 feedJob=(async()=>{guardBackground(guard);const old=await getCatalog();if(!old)fail(catalogError||'تعذر فتح فهرس المحتوى المحلي');guardBackground(guard);const next=await freshFeed(old);guardBackground(guard);const need=await missing(next.catalog,guard),available=need.length>0||!currentFeed||next.catalog.revision>old.revision;
 if(!available&&!next.freshnessConfirmed)fail('لم يتأكد أحدث فهرس من الخادم؛ المحتوى المحفوظ سليم، أعد الفحص بعد قليل');
 return {available:available,revision:next.catalog.revision,packages:need.length,surahs:new Set(need.map(p=>p.surah)).size,downloadBytes:need.reduce((a,p)=>a+p.size,0),digest:next.digest}
 })();try{return await feedJob}finally{feedJob=null;feedDefer=null}
}
async function installContentUpdate(expected,progress){
 if(applyJob)return applyJob;
 applyJob=(async()=>{const old=await getCatalog();if(!old)fail(catalogError||'تعذر فتح فهرس المحتوى المحلي');const next=await freshFeed(old);
 if(expected&&next.digest!==expected)fail('تغير التحديث؛ أعد الفحص');
 const need=await missing(next.catalog);
 if(next.catalog.revision===old.revision&&!next.freshnessConfirmed&&!need.length)fail('لم يتأكد أحدث فهرس من الخادم؛ أعد الفحص');
 // Commit verified signed catalog atomically; package downloads are independent
 // and immutable. Completed packages survive interruption and offline restart.
 await tx('readwrite',(st,set)=>{const req=st.put({id:FEEDKEY,raw:next.raw,sha256:next.digest,saved:Date.now()});req.onsuccess=()=>set(true)});
 currentFeed=next;catalog=next.catalog;catalogError='';
 const total=need.reduce((a,p)=>a+p.size,0),remainingBySurah=new Map();for(const p of need)remainingBySurah.set(p.surah,(remainingBySurah.get(p.surah)||0)+1);const surahs=remainingBySurah.size;let done=0,doneSurahs=0;
 try{progress?.(0,total,0,surahs)}catch(_){}
 for(const p of need){const raw=await boundedFetch(REMOTE+p.assetPath,p.size,p.size);await store(p,raw);done+=p.size;const remaining=remainingBySurah.get(p.surah)-1;remainingBySurah.set(p.surah,remaining);if(remaining===0)doneSurahs++;try{progress?.(done,total,doneSurahs,surahs)}catch(_){}}
 return {installed:need.length,bytes:done,revision:catalog.revision,surahs:doneSurahs,freshnessConfirmed:next.freshnessConfirmed}
 })();try{return await applyJob}finally{applyJob=null}
}
function citation(c){return sameKeys(c,['title','edition','locator'])&&text(c.title,300)&&text(c.edition,300)&&text(c.locator,500)}
async function validate(raw,p){
 const a=bytes(raw);if(!a||a.byteLength!==p.size||a.byteLength>MAX||await sha(a)!==p.sha256)fail('الحزمة لا تطابق بصمتها المعتمدة');
 const j=parse(a);
 if(!sameKeys(j,['schema','source','id','version','revision','section','surah','from','to','editor','review','date','rows'])||j.schema!=='basair-expanded-pack-v1'||j.source!==ID||['id','version','revision','section','surah','from','to','editor','review','date'].some(k=>j[k]!==p[k])||!Array.isArray(j.rows)||j.rows.length!==(p.section==='ayah'?p.to-p.from+1:1))fail('هوية الحزمة أو نطاقها غير مطابق');
 for(let i=0;i<j.rows.length;i++){
  const r=j.rows[i],a=p.from+i;
  const cited=Array.isArray(r?.citations)&&r.citations.length>=1&&r.citations.length<=32&&r.citations.every(citation);
  if(p.section==='ayah'){
   if(!sameKeys(r,['surah','ayah','key','meaning','bayan','tadabbur','benefits','citations'])||r.surah!==p.surah||r.ayah!==a||r.key!==p.surah+':'+a||!verse(r.surah,r.ayah)||!text(r.meaning,60000)||!optionalText(r.bayan,60000)||!optionalText(r.benefits,60000)||!Array.isArray(r.tadabbur)||r.tadabbur.length>64||r.tadabbur.some(q=>!sameKeys(q,['question','answer'])||!optionalText(q.question,2000)||!text(q.answer,12000))||!cited)fail('سجل آية أو مصدر غير صالح');
  }else{
   if(!sameKeys(r,['surah','from','to','key','body','citations'])||r.surah!==p.surah||r.from!==p.from||r.to!==p.to||r.key!==p.surah+':'+p.from+'-'+p.to||!text(r.body,60000)||!cited)fail('مقدمة أو ترابط أو مصدر غير صالح');
  }
 }
 return {raw:a,rows:j.rows};
}
function openDB(){if(dbJob)return dbJob;dbJob=new Promise((ok,no)=>{const r=w.indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:'id'})};r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>{db.close();dbJob=null};db.onclose=()=>{dbJob=null};ok(db)};r.onerror=r.onblocked=()=>{dbJob=null;no(Error('تعذر فتح مخزن بصائر الموسّع'))}});return dbJob}
async function tx(mode,fn){let db=await openDB(),t;try{t=db.transaction(STORE,mode)}catch(e){if(e?.name!=='InvalidStateError')throw e;dbJob=null;db=await openDB();t=db.transaction(STORE,mode)}return new Promise((ok,no)=>{const st=t.objectStore(STORE);let out;try{fn(st,v=>{out=v})}catch(e){t.abort();no(e);return}t.oncomplete=()=>ok(out);t.onabort=t.onerror=()=>no(t.error||Error('لم تحفظ الحزمة'))})}
const dbGet=id=>tx('readonly',(s,set)=>{const q=s.get(id);q.onsuccess=()=>set(q.result)});
const dbAll=()=>tx('readonly',(s,set)=>{const q=s.getAllKeys();q.onsuccess=()=>set(q.result)});
// P443: bounded per-session cache, keyed by immutable validated package
// identity. The first read still verifies stored bytes against the signed
// catalog; every adjacent verse in the same package reuses that result.
const verifiedReads=new Map();let readBytes=0;
function trimVerifiedReads(k){while(verifiedReads.size>8||readBytes>16*1024*1024){const first=verifiedReads.keys().next().value;if(first===k&&verifiedReads.size===1)break;const old=verifiedReads.get(first);verifiedReads.delete(first);readBytes-=old.size}}
function rememberVerified(p,v){const k=p.id+':'+p.sha256,prior=verifiedReads.get(k);if(prior){verifiedReads.delete(k);readBytes-=prior.size}verifiedReads.set(k,{size:p.size,promise:Promise.resolve(v)});readBytes+=p.size;trimVerifiedReads(k)}
async function verifiedRead(p){
 const k=p.id+':'+p.sha256,hit=verifiedReads.get(k);
 if(hit){verifiedReads.delete(k);verifiedReads.set(k,hit);return hit.promise}
 const entry={size:p.size,promise:null};readBytes+=entry.size;verifiedReads.set(k,entry);
 const remove=()=>{if(verifiedReads.get(k)===entry){verifiedReads.delete(k);readBytes-=entry.size}};
 entry.promise=(async()=>{const r=await dbGet(p.id);if(!r||r.sha256!==p.sha256)return null;return await validate(r.raw,p)})().catch(()=>null).then(v=>{if(!v)remove();return v});
 trimVerifiedReads(k);
 return entry.promise
}

async function store(p,raw){
 const validated=await validate(raw,p);
 // Atomic create-only. Exact duplicate is harmless. A conflicting id must
 // never be replaced even when a newer signed catalog attempts to reuse it.
 const old=await dbGet(p.id);if(old){if(old.sha256!==p.sha256)fail('معرّف الحزمة مستخدم لإصدار سابق');rememberVerified(p,await validate(old.raw,p));return {duplicate:true,id:p.id}}
 try{await tx('readwrite',(s,set)=>{const q=s.add({id:p.id,sha256:p.sha256,raw:bytes(raw),saved:Date.now()});q.onsuccess=()=>set(q.result)})}catch(e){const r=await dbGet(p.id).catch(()=>null);if(r?.sha256===p.sha256){rememberVerified(p,await validate(r.raw,p));return {duplicate:true,id:p.id}}throw e}
 rememberVerified(p,validated);
 w.dispatchEvent(new CustomEvent('basair:p443-expanded-content-changed',{detail:{id:p.id,surah:p.surah,revision:p.revision}}));
 return {duplicate:false,id:p.id};
}
async function importFile(file){
 const c=await getCatalog();if(!c?.packages.length)fail('لا توجد حزمة موسّعة معتمدة بعد');
 if(!file||typeof file.arrayBuffer!=='function'||!validInt(file.size,2,MAX))fail('حجم الحزمة غير مدعوم');
 const raw=await file.arrayBuffer(),h=await sha(raw),p=c.packages.find(x=>x.sha256===h&&x.size===file.size);
 if(!p)fail('الحزمة غير مدرجة في فهرس التحديثات المعتمد');
 return store(p,raw);
}
async function installAsset(id){
 const c=await getCatalog(),p=c?.packages.find(x=>x.id===id);if(!p?.assetPath)fail('الحزمة ليست ضمن أصول التحديث المعتمد');
 const raw=await boundedFetch(REMOTE+p.assetPath,p.size,p.size);return store(p,raw);
}
async function getSection(section,s,a,revision){
 if(!SECTIONS.includes(section))fail('قسم غير صالح');if(section==='surah_intro')a=1;
 if(!verse(s,a))fail('رقم الآية خارج النطاق');
 const c=await getCatalog();if(!c)return null;
 const options=c.packages.filter(p=>p.section===section&&p.surah===s&&p.from<=a&&p.to>=a&&(revision===undefined||revision===p.revision)).sort((x,y)=>y.revision-x.revision);
 for(const p of options){
  try{const v=await verifiedRead(p);if(!v)continue;const row=JSON.parse(JSON.stringify(v.rows[section==='ayah'?a-p.from:0]));return {...row,source:ID,label:LABEL,section,packageId:p.id,version:p.version,revision:p.revision,editor:p.editor,review:p.review,date:p.date,sha256:p.sha256}}catch(_){}
 }
 return null;
}
const getAyah=(s,a,revision)=>getSection('ayah',s,a,revision),getIntro=(s,revision)=>getSection('surah_intro',s,1,revision),getThread=(s,a,revision)=>getSection('surah_thread',s,a,revision);
// Search only already-installed, signature-authorized, hash-verified expanded rows. No download.
async function searchLocal(query,options={}){
 const fold=w.__BASAIR_QURAN_SEARCH_FOLD__,raw=String(query||'').trim().slice(0,160);
 if(!fold||!raw)return [];
 const standard=fold.fold(raw,false),alternate=fold.fold(raw,true),terms=Array.from(new Set([standard,alternate])).filter(Boolean);
 if(!terms.length)return [];
 const stop=()=>typeof options.cancelled==='function'&&options.cancelled();
 const c=await getCatalog();if(!c||stop())return [];
 const installed=new Set(await dbAll()),seen=new Set(),hits=[];
 const packs=c.packages.filter(p=>installed.has(p.id)).sort((x,y)=>y.revision-x.revision||x.surah-y.surah||x.from-y.from);
 for(const p of packs){
  if(stop())return [];
  const verified=await verifiedRead(p);if(!verified)continue;
  for(const row of verified.rows){
   if(stop())return [];
   const a=p.section==='ayah'?row.ayah:row.from,k=p.section+':'+p.surah+':'+a+(p.section==='surah_thread'?':'+row.to:'');
   if(seen.has(k))continue;seen.add(k);
   const fields=p.section==='ayah'?[row.meaning,row.bayan,...row.tadabbur.flatMap(z=>[z.question,z.answer]),row.benefits]:[row.body];
   // Match inside one field, not across artificial boundaries. The result keeps the actual source and original preview.
   const matched=fields.find(t=>{if(!t)return false;const plain=fold.fold(t,false);if(terms.some(q=>plain.includes(q)))return true;const expanded=fold.fold(t,true);return terms.some(q=>expanded.includes(q))});
   if(matched){let snippet=matched;const words=matched.split(/\s+/);if(words.length>24){let i=words.findIndex(t=>terms.some(q=>fold.fold(t,false).includes(q)||fold.fold(t,true).includes(q)));i=Math.max(0,i);snippet=words.slice(Math.max(0,i-4),i+22).join(' ')}hits.push({s:p.surah,a,type:ID,source:LABEL+' · '+SECTION_LABELS[p.section],section:p.section,revision:p.revision,text:snippet})}
  }
  // Cooperatively yield between packages and cancel on new query.
  await new Promise(resolve=>w.setTimeout(resolve,0))
 }
 return hits.sort((x,y)=>x.s-y.s||x.a-y.a||SECTIONS.indexOf(x.section)-SECTIONS.indexOf(y.section));
}
function openAt(s,a,section='ayah',revision){
 if(!SECTIONS.includes(section)||!verse(Number(s),Number(a)))return false;
 // R101: the genuine indexed search result opens the exact approved revision
 // in the existing managed reader; other callers retain the library fallback.
 if(Number.isSafeInteger(revision)&&revision>0&&w.__BASAIR_P436_SOURCE__?.openSearchResult?.(Number(s),Number(a),section,revision)===true)return true;
 if(!open())return false;
 const set=()=>{const box=E('p435ExpandedCard'),ss=E('p435ExpandedSurah'),aa=E('p435ExpandedAyah'),rr=E('p435ExpandedRevision'),tab=E('p435ExpandedTab-'+section),look=E('p435ExpandedLookup');if(!box||!ss||!aa||!rr||!tab||!look)return false;tab.click();ss.value=String(s);aa.value=String(a);rr.value=revision?String(revision):'';if(look.disabled)return false;look.click();box.scrollIntoView({block:'start'});return true};
 if(!set()){let tries=0;const retry=()=>{if(!E('v194T107LibraryCenter')?.classList.contains('show'))return;if(!set()&&++tries<30)w.setTimeout(retry,100)};w.setTimeout(retry,100)}
 return true;
}
async function status(){
 const c=await getCatalog();if(!c)return {source:ID,approvedPackages:0,installedPackages:0,approvedAyahs:0,installedAyahs:0,availability:'catalog-unavailable',error:catalogError,packages:[]};
 const keys=new Set(await dbAll()),approved=new Set(),installed=new Set(),packages=[],sections=Object.fromEntries(SECTIONS.map(k=>[k,{approved:0,installed:0}]));let good=0;
 for(const p of c.packages){
  let state='available';sections[p.section].approved++;if(p.section==='ayah')for(let a=p.from;a<=p.to;a++)approved.add(p.surah+':'+a);
  if(keys.has(p.id)){try{if(!await auditPackage(p))fail('hash');state='installed';good++;sections[p.section].installed++;if(p.section==='ayah')for(let a=p.from;a<=p.to;a++)installed.add(p.surah+':'+a)}catch(_){state='unverified'}}
  packages.push({...p,state});
 }
 return {source:ID,catalogRevision:c.revision,approvedPackages:packages.length,installedPackages:good,approvedAyahs:approved.size,installedAyahs:installed.size,totalAyahs:6236,sections,availability:!packages.length?'pending':good?'installed':'available',packages};
}
function element(tag,id,label){const x=d.createElement(tag);if(id)x.id=id;if(label)x.textContent=label;return x}
async function act(fn){if(working)return;working=true;statusText='جارٍ التحقق…';render();try{const r=await fn();statusText=r.duplicate?'الحزمة موجودة ومطابقة مسبقًا':'تم التحقق وحفظ الحزمة دون تغيير التفسير المختصر'}catch(e){statusText=e.message}finally{working=false;render()}}
async function render(){
 if(uiJob)return uiJob;uiJob=(async()=>{const box=E('p435ExpandedCard');if(!box)return;
 let s;try{s=await status()}catch(e){s={availability:'catalog-unavailable',error:'تعذر التحقق من التخزين',packages:[]}}
 const st=E('p435ExpandedStatus'),input=E('p435ExpandedInput'),btn=E('p435ExpandedImport'),list=E('p435ExpandedPacks'),read=E('p435ExpandedRead');
 if(!st)return;
 st.textContent=s.availability==='pending'?'لا يوجد محتوى موسّع معتمد بعد. سيظهر عند وصول حزمته الموثوقة.':s.availability==='catalog-unavailable'?(s.error||'الفهرس غير متاح'):'الآيات المثبتة الموثوقة: '+s.installedAyahs+' / '+s.approvedAyahs+' · الحزم '+s.installedPackages+' / '+s.approvedPackages;
 E('p435ExpandedMessage').textContent=statusText;btn.disabled=working||!s.approvedPackages;input.disabled=btn.disabled;read.hidden=false;E('p435ExpandedLookup').disabled=working||!s.installedPackages;
 list.replaceChildren();
 for(const p of s.packages){const row=element('div');row.style.cssText='display:flex;gap:.5rem;align-items:center;flex-wrap:wrap';row.append(element('small',null,SECTION_LABELS[p.section]+' · '+p.surah+':'+p.from+'–'+p.to+' · '+p.version+' · '+(p.state==='installed'?'مثبتة':p.state==='unverified'?'غير مطابقة':'متاحة')));if(p.state!=='installed'&&p.assetPath){const b=element('button',null,'تثبيت الحزمة');b.type='button';b.className='btn';b.disabled=working;b.onclick=()=>act(()=>installAsset(p.id));row.append(b)}list.append(row)}
 })();try{return await uiJob}finally{uiJob=null}
}
function attachUI(){
 const lib=E('v194T107LibraryCenter'),scroll=E('v194T107LibraryScroll');
 if(!lib||!scroll||!lib.classList.contains('show')||E('p435ExpandedCard'))return;
 const box=element('article','p435ExpandedCard');box.dir='rtl';box.style.cssText='border:1px solid #b3a27c;border-radius:12px;padding:12px;display:grid;gap:8px;min-width:0;grid-column:1/-1;margin:8px 0';
 const title=element('strong',null,LABEL+' · مستقل عن التفسير المختصر'),desc=element('small',null,'استقبال الحزم المعتمدة فقط، وحفظ كل إصدار ومراجعه دون اتصال.');
 const st=element('small','p435ExpandedStatus','التحقق من الفهرس…');st.setAttribute('role','status');const msg=element('small','p435ExpandedMessage');msg.setAttribute('role','status');
 const input=element('input','p435ExpandedInput');input.type='file';input.accept='.bqtafx,.json';input.hidden=true;
 const btn=element('button','p435ExpandedImport','استيراد حزمة موسّعة معتمدة');btn.type='button';btn.className='btn';btn.disabled=true;btn.onclick=()=>input.click();input.onchange=()=>{const f=input.files?.[0];input.value='';if(f)void act(()=>importFile(f))};
 const read=element('section','p435ExpandedRead');read.hidden=false;let selected='ayah';const tabs=element('div','p435ExpandedTabs');tabs.style.cssText='display:flex;flex-wrap:wrap;gap:4px';for(const section of SECTIONS){const tab=element('button','p435ExpandedTab-'+section,SECTION_LABELS[section]);tab.type='button';tab.className='btn';tab.setAttribute('aria-pressed',String(section===selected));tab.onclick=()=>{selected=section;for(const t of tabs.children)t.setAttribute('aria-pressed',String(t===tab));E('p435ExpandedAyah').disabled=section==='surah_intro';E('p435ExpandedResult').textContent='';};tabs.append(tab)}const s=element('input','p435ExpandedSurah'),a=element('input','p435ExpandedAyah'),v=element('input','p435ExpandedRevision');for(const [n,label,min,max,value] of [[s,'رقم السورة',1,114,1],[a,'رقم الآية',1,286,1],[v,'المراجعة (اختياري)',1,1e9,'']]){n.type='number';n.min=min;n.max=max;n.value=value;n.setAttribute('aria-label',label);n.placeholder=label;n.style.maxWidth='100px'}
 const search=element('button','p435ExpandedLookup','عرض الآية الموسّعة');search.type='button';search.className='btn';const result=element('div','p435ExpandedResult');result.style.whiteSpace='pre-wrap';
 let lookupToken=0;search.onclick=async()=>{const token=++lookupToken;result.textContent='جارٍ التحقق…';try{const selectedAtStart=selected,r=await getSection(selected,Number(s.value),Number(a.value),v.value?Number(v.value):undefined);if(selectedAtStart!==selected||token!==lookupToken)return;const body=r&&(r.section==='ayah'?['المعنى والتفسير',r.meaning,...(r.bayan?['اللمسات البيانية',r.bayan]:[]),...(r.tadabbur.length?['التدبر والمعرفة',...r.tadabbur.flatMap(q=>q.question?[q.question,q.answer]:[q.answer])]:[]),...(r.benefits?['الفوائد والتطبيقات',r.benefits]:[])].join('\n'):r.body);result.textContent=r?r.label+' · '+SECTION_LABELS[r.section]+' · '+r.version+' · مراجعة '+r.revision+'\n'+r.key+'\n'+body+'\n'+r.citations.map(c=>c.title+' · '+c.edition+' · '+c.locator).join('\n'):'لا يوجد تفسير موسّع معتمد ومثبت لهذه الآية. لا يُستبدل بالمختصر.'}catch(e){result.textContent=e.message}};
 read.append(tabs,s,a,v,search,result);box.append(title,desc,st,msg,input,btn,element('div','p435ExpandedPacks'),read);scroll.prepend(box);if(resumePosition){if(verse(resumePosition.s,resumePosition.a)){s.value=resumePosition.s;a.value=resumePosition.a}resumePosition=null}void render();
}
function observe(){
 const lib=E('v194T107LibraryCenter'),scroll=E('v194T107LibraryScroll');if(!lib||!scroll)return false;if(observer)return true;observer=new MutationObserver(()=>attachUI());observer.observe(lib,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});attachUI();return true;
}
function open(){const view=E('tafsirReader')?.classList.contains('active')||E('tafsirIndex')?.classList.contains('active');if(!view)return false;const q=w.__BASAIR_TAFSIR_STEP2__?.state?.();const s=Number(q?.s||q?.surah),a=Number(q?.a||q?.ayah);if(verse(s,a))resumePosition={s,a};const lib=w.__BASAIR_TAFSIR_STEP107__;if(typeof lib?.library!=='function')return false;lib.library();observe();attachUI();const card=E('p435ExpandedCard');if(card&&resumePosition){E('p435ExpandedSurah').value=resumePosition.s;E('p435ExpandedAyah').value=resumePosition.a;resumePosition=null}card?.scrollIntoView({block:'start'});return true}
w.__BASAIR_P435_EXPANDED__=Object.freeze({open,source:ID,catalogPath:CAT,status,importFile,installAsset,getAyah,getIntro,getThread,searchLocal,openAt,checkContentUpdate,installContentUpdate});
w.dispatchEvent(new CustomEvent('basair:p435-expanded-ready'));
if(!observe()){birth=new MutationObserver(()=>{if(observe())birth.disconnect()});birth.observe(d.body||d.documentElement,{childList:true,subtree:true})}
})(window,document);


