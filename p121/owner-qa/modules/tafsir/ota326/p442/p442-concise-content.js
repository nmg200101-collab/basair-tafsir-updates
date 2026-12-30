/* P442: signed, surah-scoped Basair concise editorial updates.
   Separate from expanded, legacy unsigned server and comprehensive updater.
   No authored text included in the initial empty feed. */
((w,d)=>{
'use strict';if(w.__BASAIR_CONCISE_CONTENT__)return;
const ID='basair-concise',ROOT='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/content/basair-concise/',PUB='MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAyXkxNwLNb5VBj2+tMN6/LEj7JyAQ+jyuaxPajj6iAoItN2JLqyu9JBVsesMkQLxwv78MtDJFH1dX+ZAAFNw0Q2d5CBxlhz06kugb7aTQaXcKIPXHAZ7jyo+uH95vWT1uhQqRTH8nAXjq6Z/rxJQJLZ72MYR8NapMTmZys4qlhwCXo6AyB0yBhzpAiMERAy3OIUH4lUXz+EDKnMhpBDPLzwkGAT8pfJ/TFA/wX1ld0Pn16zzUMEXOR3kAbKa3N0bJqs6B+Hlvrd2QwYt2PNDEFdvLKx5R1unkNGWVb8ky/Hs6DW137ONjY5w3luJPpV/sdtRZSOPQwKit6fLbSSCCEICY9BxELcAB4NrA1QTjS6qsA6KPrmhB6+70wnaFgsYdr3mev3bafWFS4mFpKu4WmklQFTZSGCDwfBoQnw3ruAa3sdyURV++0N1wxlT9qVO+VSFNLLrPOnjbYSsjBmCwDNfEVXWB1vnxkEGtDeeW3X29AYOCPQ8/QoXELBdAOa5lAgMBAAE=',DB='basair-concise-content-v1',STORE='records',CAT='__catalog__',MAX=4*1024*1024;
const COUNTS=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const F=['meaning','bayan','tadabbur','knowledge','summary'],int=(x,l,h)=>Number.isInteger(x)&&x>=l&&x<=h,
keys=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x)),
txt=(x,m=12000)=>typeof x==='string'&&x.length<=m&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/.test(x),
slug=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/.test(x),
hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),fail=s=>{throw Error(s)},
parse=b=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b)),
sha=async b=>Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join(''),
bytes=x=>x instanceof ArrayBuffer?x:ArrayBuffer.isView(x)?x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength):null,
clone=x=>JSON.parse(JSON.stringify(x));
let dbJob,catalogJob,checkJob,applyJob,active=null,original=new Map(),hydrated=false;
function b64(s,max){if(typeof s!=='string'||s.length>Math.ceil(max*4/3)+4||!(/^[A-Za-z0-9+/]+={0,2}$/).test(s))fail('غلاف غير صالح');const a=Uint8Array.from(atob(s),x=>x.charCodeAt(0));if(a.byteLength>max)fail('حجم غير صالح');return a.buffer}
async function wire(url,max,expected){
 const ctrl=new AbortController(),timer=w.setTimeout(()=>ctrl.abort(),30000);
 try{const r=await w.fetch(url,{cache:'no-store',credentials:'omit',redirect:'error',signal:ctrl.signal});if(!r.ok)fail('تعذر تنزيل تحديث المختصر ('+r.status+')');
 const length=r.headers.get('content-length');if(length!==null&&Number(length)>max)fail('حجم غير صالح');
 if(!r.body?.getReader){const b=await r.arrayBuffer();if(b.byteLength>max||expected!==undefined&&b.byteLength!==expected)fail('حجم غير صالح');return b}
 const stream=r.body.getReader(),chunks=[];let n=0;try{for(;;){const {done,value}=await stream.read();if(done)break;n+=value.byteLength;if(n>max){await stream.cancel();fail('حجم غير صالح')}chunks.push(value)}}finally{stream.releaseLock()}
 if(expected!==undefined&&n!==expected)fail('حجم غير مطابق');const b=new Uint8Array(n);let i=0;for(const c of chunks){b.set(c,i);i+=c.byteLength}return b.buffer
 }finally{w.clearTimeout(timer)}
}
function descriptor(x,revision){return keys(x,['id','revision','surah','size','sha256','path','editor','review','date'])&&slug(x.id)&&int(x.revision,1,revision)&&int(x.surah,1,114)&&int(x.size,2,MAX)&&hex(x.sha256)&&x.path==='parts/'+x.id+'.json'&&txt(x.editor,200)&&x.editor.trim()&&txt(x.review,300)&&x.review.trim()&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)}
async function verify(raw){
 const b=bytes(raw);if(!b||b.byteLength>MAX)fail('فهرس غير صالح');const env=parse(b);if(!keys(env,['payload','signature']))fail('غلاف غير صالح');
 const payload=b64(env.payload,MAX),sig=b64(env.signature,1024),key=await w.crypto.subtle.importKey('spki',b64(PUB,2048),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await w.crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,sig,payload))fail('رفض توقيع تفسير بصائر المختصر');
 const j=parse(payload);if(!keys(j,['schema','source','revision','packages'])||j.schema!=='basair-concise-feed-v1'||j.source!==ID||!int(j.revision,1,1e9)||!Array.isArray(j.packages)||j.packages.length>3420)fail('فهرس مصدر غير صالح');
 const ids=new Set(),slots=new Set();for(const x of j.packages){const k=x.surah+':'+x.revision;if(!descriptor(x,j.revision)||ids.has(x.id)||slots.has(k))fail('حزمة مكررة أو غير صالحة');ids.add(x.id);slots.add(k)}
 return {revision:j.revision,packages:j.packages,digest:await sha(payload),raw:b}
}
function compare(n,o){if(!o)return;if(n.revision<o.revision||n.revision===o.revision&&n.digest!==o.digest)fail('إصدار فهرس غير متسق');const m=new Map(o.packages.map(x=>[x.id,x]));for(const x of n.packages){if(m.has(x.id)&&JSON.stringify(m.get(x.id))!==JSON.stringify(x))fail('تغيير معرف حزمة مثبتة')}}
function db(){if(dbJob)return dbJob;const pending=new Promise((ok,no)=>{const q=w.indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore(STORE,{keyPath:'id'});q.onsuccess=()=>{let z=q.result;z.onclose=()=>{if(dbJob===pending)dbJob=null};z.onversionchange=()=>{z.close();if(dbJob===pending)dbJob=null};ok(z)};q.onerror=()=>{if(dbJob===pending)dbJob=null;no(q.error)}});dbJob=pending;return pending}
async function transaction(mode,fn){let connection=await db(),t;try{t=connection.transaction(STORE,mode)}catch(e){if(e.name!=='InvalidStateError')throw e;dbJob=null;connection=await db();t=connection.transaction(STORE,mode)}return new Promise((ok,no)=>{let value;try{fn(t.objectStore(STORE),x=>value=x)}catch(e){t.abort();no(e)}t.oncomplete=()=>ok(value);t.onabort=t.onerror=()=>no(t.error||Error('تعذر حفظ تحديث المختصر'))})}
const get=id=>transaction('readonly',(st,set)=>{const q=st.get(id);q.onsuccess=()=>set(q.result)}),
put=x=>transaction('readwrite',(st,set)=>{let q=st.put(x);q.onsuccess=()=>set(q.result)});
async function payload(raw,x){const b=bytes(raw);if(!b||b.byteLength!==x.size||await sha(b)!==x.sha256)fail('بصمة حزمة المختصر غير مطابقة');const j=parse(b);if(!keys(j,['schema','source','id','revision','surah','editor','review','date','rows'])||j.schema!=='basair-concise-surah-v1'||j.source!==ID||['id','revision','surah','editor','review','date'].some(k=>j[k]!==x[k])||!Array.isArray(j.rows)||j.rows.length!==COUNTS[x.surah-1])fail('هوية أو نطاق الحزمة غير صالح');
 for(let i=0;i<j.rows.length;i++){const r=j.rows[i];if(!keys(r,['ayah',...F])||r.ayah!==i+1||!F.every(k=>txt(r[k]))||!r.meaning.trim())fail('نص أو رقم آية غير صحيح')}
 return j
}
async function load(){if(active)return active;if(catalogJob)return catalogJob;catalogJob=(async()=>{let o=await get(CAT);if(o)active=await verify(o.raw);return active})();try{return await catalogJob}finally{catalogJob=null}}
function newest(c){const m=new Map();for(const p of c?.packages||[])if(!m.has(p.surah)||m.get(p.surah).revision<p.revision)m.set(p.surah,p);return [...m.values()].sort((a,b)=>a.surah-b.surah)}
const auditJobs=new Map();let checkDefer=null;
function guardBackground(check){if(check?.()){const e=Error('تأجيل الفحص حتى انتهاء القراءة');e.code='BASAIR_READER_BUSY';throw e}}
function auditPackage(x){const key=JSON.stringify(x),old=auditJobs.get(key);if(old)return old;const job=(async()=>{const row=await get(x.id);if(!row)return false;if(row.sha256!==x.sha256)fail('تعارض معرف الحزمة');await payload(row.raw,x);return true})();auditJobs.set(key,job);job.finally(()=>{if(auditJobs.get(key)===job)auditJobs.delete(key)}).catch(()=>{});return job}
async function todo(c,guard){let missing=[];for(const x of newest(c)){guardBackground(guard);if(!await auditPackage(x))missing.push(x)}guardBackground(guard);return missing}
async function hydrate(){const c=await load(),root=w.__BASAIR_TAFSIR_CORE__?.curated||w.CURATED_INSIGHTS;if(!root)return false;
 const wanted=new Set();for(const x of newest(c)){let old=await get(x.id);if(!old)continue;let data;try{data=await payload(old.raw,x)}catch(_){continue}
 const s=x.surah;wanted.add(s);if(!original.has(s))original.set(s,clone(root[s]||{meta:{},ayahs:{}}));const node=root[s]||(root[s]={meta:{},ayahs:{}}),ayam=node.ayahs||(node.ayahs={});
 for(const r of data.rows){const dst=ayam[r.ayah]||(ayam[r.ayah]={});for(const k of F)dst[k]=r[k]}node.meta={...(node.meta||{}),signed_concise_revision:x.revision,signed_concise_review:x.review,signed_concise_editor:x.editor};
 }
 for(const [s,old] of original)if(!wanted.has(s)){root[s]=clone(old);original.delete(s)}hydrated=true;return true
}
async function check(options={}){const defer=options.background===true&&typeof options.shouldDefer==='function'?options.shouldDefer:null;if(checkJob){if(!defer)checkDefer=null;return checkJob}checkDefer=defer;const guard=()=>!!checkDefer?.();checkJob=(async()=>{guardBackground(guard);const old=await load();guardBackground(guard);const n=await verify(await wire(ROOT+'feed.json',MAX));compare(n,old);guardBackground(guard);let missing=await todo(n,guard);return {available:missing.length>0||(!!old&&n.revision>old.revision),revision:n.revision,surahs:missing.length,downloadBytes:missing.reduce((s,x)=>s+x.size,0),digest:n.digest}})();try{return await checkJob}finally{checkJob=null;checkDefer=null}}
async function apply(expected,progress){if(applyJob)return applyJob;applyJob=(async()=>{const old=await load(),n=await verify(await wire(ROOT+'feed.json',MAX));compare(n,old);if(expected&&expected!==n.digest)fail('تغير التحديث، أعد الفحص');const missing=await todo(n),total=missing.reduce((s,x)=>s+x.size,0);let done=0,count=0;
 for(const x of missing){const raw=await wire(ROOT+x.path,x.size,x.size);await payload(raw,x);const previous=await get(x.id);if(previous&&previous.sha256!==x.sha256)fail('تعارض معرف الحزمة');if(!previous)await transaction('readwrite',(st,set)=>{let q=st.add({id:x.id,sha256:x.sha256,raw});q.onsuccess=()=>set(true)});done+=x.size;count++;try{progress?.(done,total,count,missing.length)}catch(_){}}
 await put({id:CAT,raw:n.raw});active=n;await hydrate();w.dispatchEvent(new CustomEvent('basair:concise-content-updated'));return {installed:count,bytes:done,revision:n.revision}
 })();try{return await applyJob}finally{applyJob=null}}
async function status(){let c=await load(),pack=newest(c),missing=await todo(c);return {revision:c?.revision||0,verifiedSurahs:pack.length-missing.length,availableSurahs:pack.length,downloadBytes:missing.reduce((s,x)=>s+x.size,0),hydrated}}
w.__BASAIR_CONCISE_CONTENT__=Object.freeze({check,apply,status,hydrate});
function startup(){void hydrate().catch(()=>{})}if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',startup,{once:true});else startup()
})(window,document)
