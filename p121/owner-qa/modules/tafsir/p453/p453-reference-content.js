/* P453 durable staged reference import; P447: indexed source-specific remote surah priority and verified streaming checkpoints.
 * P446: verified complete reference bundle import, independent book updates,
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
let local=null,loadJob=null,checkJob=null,lastCheck=0,run=new Map(),writeBusy=false,history=null;const inventory=new Map();let stagedBookViews=new Map();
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
function baseStatus(b){return {available:true,type:b.type,label:refs[b.type].title,version:b.version,license:b.license,attribution:b.attribution,sourceUrl:b.sourceUrl,verifiedSurahs:0,verifiedAyahs:0,verifiedIds:[],previousIds:[],totalSurahs:114,totalAyahs:6236,verifiedBytes:0,totalBytes:b.surahs.reduce((n,x)=>n+x.size,0),previousSurahs:0,updateAvailable:false,running:false,paused:false,failed:0}}
function stamp(b){return (local?.digest||'')+'|'+b.type+'|'+b.version+'|'+b.sourceUrl}
function remember(b,q){inventory.set(b.type,{stamp:stamp(b),at:Date.now(),value:{...q,verifiedIds:[...q.verifiedIds],previousIds:[...q.previousIds]}});return q}
async function scan(b){const memo=inventory.get(b.type);if(memo?.stamp===stamp(b)&&Date.now()-memo.at<30000)return {...memo.value,verifiedIds:[...memo.value.verifiedIds],previousIds:[...memo.value.previousIds]};let q=baseStatus(b),present=new Set(await getKeys(b.type));for(const x of b.surahs){if(!present.has(b.type+':'+x.s))continue;const row=await getRow(b.type,x.s);if(await validRow(b,x,row)){q.verifiedSurahs++;q.verifiedAyahs+=x.ayahs;q.verifiedBytes+=x.size;q.verifiedIds.push(x.s)}else if(row?.p442ReferenceProof){for(const c of await histories()){let old=c.books.find(k=>k.type===b.type);if(old&&await validRow(old,old.surahs[x.s-1],row)){q.previousSurahs++;q.previousIds.push(x.s);break}}}}q.updateAvailable=q.previousSurahs>0;return remember(b,q)}
function progressState(q,job){const {verifiedIds,previousIds,...view}=q;return {...view,...(job?.state||{}),running:!!job?.running,paused:!!job?.paused,failed:job?.failed||0,remainingSurahs:Math.max(0,114-q.verifiedSurahs),prioritySurah:job?.prioritySurah||null,scope:job?.scope||'book'}}
async function status(type){if(!Object.hasOwn(refs,type))return null;const staged=stagedBookViews.get(type);if(staged)return {...staged};const live=run.get(type);if(live?.running&&live.q)return progressState(live.q,live);const b=await findBook(type);return b?progressState(await scan(b),live):null}
async function sources(){let j=await cached();if(checkJob||!lastCheck||Date.now()-lastCheck>300000)try{j=await check()}catch(_){}return Object.entries(refs).map(([type,r])=>{let b=j?.books.find(x=>x.type===type);let active=b?bookRef(b):r;return {type,label:active.title,provider:active.provider,sourceKey:active.key,sourceUrl:active.url,available:!!b,version:b?.version||null,license:b?.license||null,attribution:b?.attribution||null}})}
async function getAyah(type,s,a){if(!Object.hasOwn(refs,type)||!int(s,1,114)||!int(a,1,N[s-1]))return null;const row=await getRow(type,s);if(!row?.p442ReferenceProof)return null;let c=await cached();for(const j of [c,...await histories()]){const b=j?.books.find(x=>x.type===type);if(b&&await validRow(b,b.surahs[s-1],row))return {body:row.ayahs[a-1],type:b.type,surah:s,ayah:a,source:bookRef(b).title,provider:bookRef(b).provider,sourceKey:bookRef(b).key,version:b.version,license:b.license,attribution:b.attribution}}return null}
async function validatePack(book,x,raw){if(raw.byteLength!==x.size||await sha(raw)!==x.sha256)fail('رفض بصمة الملف');const pack=parse(raw);if(!keys(pack,['schema','source','version','surah','ayahs'])||pack.schema!=='basair-reference-surah-v1'||pack.source!==book.type||pack.version!==book.version||pack.surah!==x.s||!Array.isArray(pack.ayahs)||pack.ayahs.length!==x.ayahs||!pack.ayahs.every(t=>txt(t,240000))||await sha(encode(JSON.stringify(pack.ayahs)))!==x.textSha256)fail('محتوى غير مطابق للمصدر أو الآيات');return pack}
async function savePack(book,x,pack){const r=bookRef(book);await putRow({k:book.type+':'+x.s,type:book.type,s:x.s,source:r.title,provider:r.provider,sourceKey:r.key,sourceRevision:book.version,upstream:book.sourceUrl,attribution:book.attribution,license:book.license,saved:Date.now(),ayahs:pack.ayahs,p442ReferenceProof:{sha256:x.sha256,textSha256:x.textSha256}});inventory.delete(book.type);emit('book-changed',{type:book.type,s:x.s})}

function advance(q,x){if(q.verifiedIds.includes(x.s))return;q.verifiedSurahs++;q.verifiedAyahs+=x.ayahs;q.verifiedBytes+=x.size;q.verifiedIds.push(x.s)}
const liveJob=()=>Array.from(run.values()).find(j=>j.running);
function stopError(){return new DOMException('Download aborted','AbortError')}
function abortIf(job){if(job.paused||job.controller.signal.aborted)throw stopError()}
function notify(job,patch={},force=false){
 Object.assign(job.state,patch);const now=Date.now();if(!force&&now-job.lastEmit<140){if(!job.notifyTimer)job.notifyTimer=w.setTimeout(()=>{job.notifyTimer=0;notify(job,{},true)},Math.max(1,140-(now-job.lastEmit)));return}
 if(job.notifyTimer){w.clearTimeout(job.notifyTimer);job.notifyTimer=0}job.lastEmit=now;const detail=progressState(job.q,job);
 for(const cb of job.callbacks)try{cb(detail)}catch(_){}
 try{w.dispatchEvent(new CustomEvent('basair:p447-reference-progress',{detail}))}catch(_){}
}
function pendingSurahs(job){const installed=new Set(job.q.verifiedIds);const wanted=job.scope==='book'?job.book.surahs.map(x=>x.s):Array.from(job.targets);return wanted.filter(n=>!installed.has(n))}
function chooseSurah(job){const pending=pendingSurahs(job);if(job.prioritySurah&&pending.includes(job.prioritySurah))return job.prioritySurah;return pending[0]||null}
async function exactAyah(book,s,a){const row=await getRow(book.type,s);if(!await validRow(book,book.surahs[s-1],row))return null;return {body:row.ayahs[a-1],type:book.type,surah:s,ayah:a,source:bookRef(book).title,provider:bookRef(book).provider,sourceKey:bookRef(book).key,version:book.version,license:book.license,attribution:book.attribution}}
async function resolveSurah(job,s,pack){const waiting=job.waiters.get(s)||[];job.waiters.delete(s);for(const v of waiting){try{const r=pack?{body:pack.ayahs[v.a-1],type:job.book.type,surah:s,ayah:v.a,source:bookRef(job.book).title,provider:bookRef(job.book).provider,sourceKey:bookRef(job.book).key,version:job.book.version,license:job.book.license,attribution:job.book.attribution}:await exactAyah(job.book,s,v.a);v.resolve(r)}catch(e){v.reject(e)}}}
function finishWaiters(job,error){for(const [s,ws] of job.waiters){for(const v of ws){if(error&&!job.paused)v.reject(error);else v.resolve(null)}}job.waiters.clear()}
function attachTarget(job,s,a,cb){job.targets.add(s);job.prioritySurah=s;if(typeof cb==='function')job.callbacks.add(cb);notify(job,{},true);return new Promise((resolve,reject)=>{if(!job.waiters.has(s))job.waiters.set(s,[]);job.waiters.get(s).push({a,resolve,reject})})}
async function remoteCatalog(){let j=await check();if(!j)fail('فهرس التفاسير غير متاح');return j}
function makeJob(j,book,scope,priority,cb){
 const job={catalog:j,book,running:true,paused:false,failed:0,scope,prioritySurah:priority||null,controller:new AbortController(),callbacks:new Set(),targets:new Set(),waiters:new Map(),q:baseStatus(book),state:{phase:'prepare',inventoryKnown:false,currentSurah:null,transferBytes:0,transferTotal:null,networkBytes:0,checkedSurahs:0,checkedTotal:scope==='book'?114:1},checked:0,lastEmit:0,notifyTimer:0,promise:null};
 if(priority)job.targets.add(priority);if(typeof cb==='function')job.callbacks.add(cb);run.set(book.type,job);return job
}
function enqueue(job){if(!job.promise){job.promise=performRemote(job);job.promise.catch(()=>{})}return job.promise}
async function download(type,progress,opts={}){
 if(!Object.hasOwn(refs,type)||writeBusy||['running','ready'].includes(w.__BASAIR_TAFSIR_IMPORT_QUEUE__?.status?.()?.phase))return false;let active=liveJob();
 if(active){if(active.book.type!==type)return false;if(typeof progress==='function')active.callbacks.add(progress);active.scope='book';active.state.checkedTotal=active.checked+pendingSurahs(active).length;if(int(opts?.surah??opts?.prioritySurah,1,114))active.prioritySurah=opts.surah??opts.prioritySurah;notify(active,{},true);return active.promise}
 const j=await remoteCatalog(),book=j.books.find(x=>x.type===type);if(!book||writeBusy)return false;
 active=liveJob();if(active){if(active.book.type!==type)return false;if(typeof progress==='function')active.callbacks.add(progress);active.scope='book';active.state.checkedTotal=active.checked+pendingSurahs(active).length;if(int(opts?.surah??opts?.prioritySurah,1,114))active.prioritySurah=opts.surah??opts.prioritySurah;return active.promise}
 return enqueue(makeJob(j,book,'book',int(opts?.surah??opts?.prioritySurah,1,114)?(opts.surah??opts.prioritySurah):null,progress))
}
async function ensureSurah(type,s,a=1,progress){
 if(!Object.hasOwn(refs,type)||!int(s,1,114)||!int(a,1,N[s-1]))fail('موضع التفسير غير صالح');
 const book=await findBook(type);if(!book)fail('هذا التفسير غير متاح كحزمة معتمدة');
 const exact=await exactAyah(book,s,a);if(exact)return exact;
 if(writeBusy||['running','ready'].includes(w.__BASAIR_TAFSIR_IMPORT_QUEUE__?.status?.()?.phase))fail('استيراد محلي جارٍ؛ يمكن فتح السور التي حُفظت بالفعل');
 let active=liveJob();
 if(active&&active.book.type!==type){pause(active.book.type);try{await active.promise}catch(_){}active=liveJob()}
 if(active){if(active.book.type!==type)fail('تنزيل آخر جارٍ؛ أعد المحاولة');const waiting=attachTarget(active,s,a,progress);if(active.q.verifiedIds.includes(s))void resolveSurah(active,s,null);return waiting}
 const j=await remoteCatalog(),current=j.books.find(x=>x.type===type);if(!current)fail('هذا التفسير غير متاح للتنزيل');
 const again=await exactAyah(current,s,a);if(again)return again;
 active=liveJob();if(active){if(active.book.type!==type)fail('تنزيل آخر جارٍ؛ أعد المحاولة');return attachTarget(active,s,a,progress)}
 const job=makeJob(j,current,'surah',s,progress),waiting=attachTarget(job,s,a,progress);enqueue(job);return waiting
}
async function performRemote(job){
 const book=job.book,j=job.catalog,max=Math.min(MAXBUNDLE,book.surahs.reduce((n,x)=>n+x.size,0)+10*1024*1024),url=ROOT+'bundles/'+book.type+'-'+book.version+'.bqref002';let source=null,error=null;
 try{
  job.q=await scan(book);job.state.checkedTotal=pendingSurahs(job).length;notify(job,{phase:'prepare',inventoryKnown:true,checkedSurahs:0},true);
  for(const s of Array.from(job.waiters.keys()))if(job.q.verifiedIds.includes(s))await resolveSurah(job,s,null);
  if(!pendingSurahs(job).length)return true;
  abortIf(job);
  if(bookRef(book)?.provider==='Quranpedia'&&canInflate()){
   const index=await fetchIndex(j,book,url,max,job);
   if(index)source=await indexedSource(index,url,job);
   else{
    const blob=await fetchPortableWithSplit(url,Math.min(max,24*1024*1024),job.controller.signal,(done,total)=>notify(job,{phase:'transfer',transferBytes:done,transferTotal:total,networkBytes:done}));
    if(blob)source=await blobSource(blob,j,book,job);
   }
  }
  while(true){
   abortIf(job);const s=chooseSurah(job);if(!s)break;const x=book.surahs[s-1];job.state.currentSurah=s;job.state.checkedTotal=job.checked+pendingSurahs(job).length;
   let raw;
   if(source){source.plan?.(pendingSurahs(job));raw=await source.read(s)}else{notify(job,{phase:'transfer',transferTotal:null},true);raw=await fetchApprovedShard(book,x,job.controller.signal)}
   abortIf(job);notify(job,{phase:'verify'});const pack=await validatePack(book,x,raw);abortIf(job);job.checked++;notify(job,{phase:'save',checkedSurahs:job.checked});
   if(local?.digest!==j.digest)fail('تغير فهرس التفسير؛ أعد المحاولة');
   await savePack(book,x,pack);advance(job.q,x);if(job.q.previousIds.includes(s)){job.q.previousIds=job.q.previousIds.filter(n=>n!==s);job.q.previousSurahs=job.q.previousIds.length}job.q.updateAvailable=job.q.previousSurahs>0;remember(book,job.q);
   notify(job,{phase:'save',checkedSurahs:job.checked});await resolveSurah(job,s,pack)
  }
  return !job.paused
 }catch(e){error=e;if(!job.paused){job.failed++;throw e}return false}
 finally{source?.close?.();job.running=false;finishWaiters(job,error);notify(job,{phase:job.paused?'paused':error?'error':'complete',currentSurah:null},true);job.callbacks.clear();job.targets.clear()}
}
function pause(type){let job=run.get(type);if(!job?.running)return false;job.paused=true;job.controller.abort();notify(job,{phase:'paused'},true);return true}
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

/* P447 index is transport metadata, never source authority. A checked current
   signed catalog supplies each canonical surah raw byte count + SHA256 + text
   SHA256. Offset hints select only fixed-name binary parts of the same book. */
async function fetchIndex(j,book,url,max,job){
 let i;try{i=parse(await fetchBytes(url+'.index.json',32768,undefined,job.controller.signal))}
 catch(e){if(e?.httpStatus===404&&!job.paused)return null;throw e}
 const bi=j.books.findIndex(b=>b.type===book.type);
 if(!keys(i,['schema','type','version','catalogDigest','bookIndex','size','sha256','headerSize','records'])||i.schema!=='basair-reference-bundle-index-v1'||i.type!==book.type||i.version!==book.version||i.catalogDigest!==j.digest||i.bookIndex!==bi||!int(i.size,16,max)||!hash(i.sha256)||!int(i.headerSize,16,Math.min(i.size,MAX+16))||!Array.isArray(i.records)||i.records.length!==114)fail('فهرس مواضع الحزمة غير مطابق');
 let end=i.headerSize;for(let k=0;k<114;k++){const r=i.records[k],x=book.surahs[k];if(!keys(r,['s','offset','rawSize','storedSize'])||r.s!==k+1||r.offset!==end||r.rawSize!==x.size||!int(r.storedSize,1,MAX)||end+12+r.storedSize>i.size)fail('موضع سورة غير مطابق');end+=12+r.storedSize}
 if(end!==i.size)fail('حجم فهرس الحزمة غير مطابق');return i
}
function verifyPartsMeta(m,index){
 if(!keys(m,['schema','count','size','sha256','parts'])||m.schema!=='basair-reference-bundle-parts-v1'||!int(m.count,1,12)||m.size!==index.size||m.sha256!==index.sha256||!Array.isArray(m.parts)||m.parts.length!==m.count)fail('أجزاء الحزمة غير مطابقة للفهرس');
 let off=0;const out=m.parts.map((x,k)=>{if(!keys(x,['size','sha256'])||!int(x.size,1,2*1024*1024)||!hash(x.sha256))fail('جزء حزمة غير صالح');const a={...x,n:k+1,start:off,end:off+x.size};off=a.end;return a});if(off!==m.size)fail('حجم أجزاء الحزمة غير مطابق');return out
}
async function indexedSource(i,url,job){
 let parts=null;try{parts=verifyPartsMeta(parse(await fetchBytes(url+'.parts.json',16384,undefined,job.controller.signal)),i)}
 catch(e){if(e?.httpStatus!==404||job.paused)throw e}
 if(!parts&&i.size>24*1024*1024)fail('الحزمة الكبيرة تحتاج ملفات الأجزاء المعتمدة');
 const cache=new Map(),seen=new Set(),needed=new Set();let whole=null,network=0,verifiedTransfer=0;
 const intersect=(off,n)=>parts.filter(x=>x.start<off+n&&x.end>off);
 function updateTotal(ns){if(!parts){job.state.transferTotal=i.size;return}for(const s of ns){const r=i.records[s-1];for(const x of intersect(r.offset,12+r.storedSize))needed.add(x.n)}job.state.transferTotal=parts.reduce((n,x)=>n+(needed.has(x.n)?x.size:0),0)}
 async function ensurePart(x){abortIf(job);if(cache.has(x.n)){const v=cache.get(x.n);cache.delete(x.n);cache.set(x.n,v);return v}
  let prev=0;const already=seen.has(x.n);const b=await fetchPortable(url+'.part'+x.n,x.size,job.controller.signal,n=>{network+=n-prev;prev=n;notify(job,{phase:'transfer',networkBytes:network,transferBytes:verifiedTransfer+(already?0:n)})},1);
  if(b.size!==x.size||await sha(await b.arrayBuffer())!==x.sha256)fail('رفض بصمة جزء الحزمة');
  if(!already){seen.add(x.n);verifiedTransfer+=x.size}
  cache.set(x.n,b);while(cache.size>2)cache.delete(cache.keys().next().value);
  notify(job,{phase:'transfer',transferBytes:verifiedTransfer,networkBytes:network});return b
 }
 async function bytesAt(off,n){abortIf(job);if(!int(off,0,i.size)||!int(n,1,MAX+12)||off+n>i.size)fail('حدود سورة غير صالحة');
  if(!parts){if(!whole){let prev=0;whole=await fetchPortable(url,i.size,job.controller.signal,n=>{network+=n-prev;prev=n;notify(job,{phase:'transfer',transferBytes:n,transferTotal:i.size,networkBytes:network})});if(whole.size!==i.size||await sha(await whole.arrayBuffer())!==i.sha256)fail('رفض بصمة الحزمة');verifiedTransfer=i.size}return whole.slice(off,off+n).arrayBuffer()}
  const chunks=[];for(const x of intersect(off,n)){const b=await ensurePart(x);chunks.push(b.slice(Math.max(off,x.start)-x.start,Math.min(off+n,x.end)-x.start))}
  const result=new Blob(chunks);if(result.size!==n)fail('جزء سورة ناقص');return result.arrayBuffer()
 }
 return {plan:updateTotal,read:async s=>{updateTotal([s]);const r=i.records[s-1],raw=await bytesAt(r.offset,12+r.storedSize),head=new DataView(raw,0,12);
   if(head.getUint16(0,true)!==i.bookIndex||head.getUint16(2,true)!==s||head.getUint32(4,true)!==r.rawSize||head.getUint32(8,true)!==r.storedSize)fail('رأس سورة غير مطابق للمصدر المطلوب');
   abortIf(job);notify(job,{phase:'verify'});return inflateRaw(raw.slice(12),r.rawSize)
 },close:()=>{cache.clear();whole=null}}
}
/* Compatibility route when no published offset index: parse all structural
   frames, verify embedded signed catalog, then independently decode+commit
   one selected record at a time. Do not duplicate full-book inflate pass. */
async function blobSource(blob,j,book,job){
 let off=0;const m=new TextDecoder().decode(await readSlice(blob,0,8));off=8;if(m!=='BQREF001'&&m!=='BQREF002')fail('نوع الحزمة غير صالح');const zip=m==='BQREF002';
 const n=await u32(blob,off);off+=4;if(!int(n,2,MAX))fail('حجم الفهرس غير صالح');const incoming=await verify(await readSlice(blob,off,n));off+=n;if(incoming.digest!==j.digest)fail('فهرس الحزمة لا يطابق التحديث المعتمد');
 const count=await u32(blob,off);off+=4;if(count!==114)fail('حزمة لا تخص تفسيرًا واحدًا كاملًا');const bi=incoming.books.findIndex(b=>b.type===book.type),records=new Map();
 for(let k=0;k<count;k++){abortIf(job);const h=new DataView(await readSlice(blob,off,zip?12:8));off+=zip?12:8;const s=h.getUint16(2,true),raw=h.getUint32(4,true),stored=zip?h.getUint32(8,true):raw;if(h.getUint16(0,true)!==bi||!int(s,1,114)||records.has(s)||raw!==book.surahs[s-1].size||!int(stored,1,MAX)||off+stored>blob.size)fail('سورة أو مصدر غير مطابق');records.set(s,{x:book.surahs[s-1],off,stored,gzip:zip});off+=stored}
 if(off!==blob.size||records.size!==114)fail('حزمة ناقصة أو بيانات زائدة');
 return {read:async s=>{abortIf(job);notify(job,{phase:'verify'});return inflateBounded(blob,records.get(s))}}
}
async function fetchApprovedShard(book,x,signal){
 if(bookRef(book)?.provider==='Quranpedia'&&canInflate()){
  let compressed;try{compressed=await fetchBytes(ROOT+x.path+'.gz',MAX,undefined,signal)}catch(e){if(e?.httpStatus!==404||signal?.aborted)throw e}
  if(compressed)return inflateRaw(compressed,x.size);
 }
 return fetchBytes(ROOT+x.path,x.size,x.size,signal)
}
async function inflateBounded(file,rec){
 const raw=await readSlice(file,rec.off,rec.stored);
 return rec.gzip?inflateRaw(raw,rec.x.size):raw
}
/* Vendored unmodified pako 2.1.0 inflate-only UMD distribution, npm
   release SHA512 verified against registry. Isolated and loaded lazily only
   on browsers lacking DecompressionStream, not a remote runtime dependency.
(The MIT License)

Copyright (C) 2014-2017 by Vitaly Puzrin and Andrei Tuputcyn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

Zlib notices:
(C) 1995-2013 Jean-loup Gailly and Mark Adler
(C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin

This software is provided 'as-is', without any express or implied
warranty. In no event will the authors be held liable for any damages
arising from the use of this software.

Permission is granted to anyone to use this software for any purpose,
including commercial applications, and to alter it and redistribute it
freely, subject to the following restrictions:

1. The origin of this software must not be misrepresented; you must not
   claim that you wrote the original software. If you use this software
   in a product, an acknowledgment in the product documentation would be
   appreciated but is not required.
2. Altered source versions must be plainly marked as such, and must not be
   misrepresented as being the original software.
3. This notice may not be removed or altered from any source distribution.
 */
let legacyInflateCtor=null;
function legacyCtor(){if(legacyInflateCtor)return legacyInflateCtor;const exports={},module={exports};
/*! pako 2.1.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */
!function(e,t){"object"==typeof exports&&"undefined"!=typeof module?t(exports):"function"==typeof define&&define.amd?define(["exports"],t):t((e="undefined"!=typeof globalThis?globalThis:e||self).pako={})}(this,(function(e){"use strict";var t=(e,t,i,n)=>{let a=65535&e|0,r=e>>>16&65535|0,o=0;for(;0!==i;){o=i>2e3?2e3:i,i-=o;do{a=a+t[n++]|0,r=r+a|0}while(--o);a%=65521,r%=65521}return a|r<<16|0};const i=new Uint32Array((()=>{let e,t=[];for(var i=0;i<256;i++){e=i;for(var n=0;n<8;n++)e=1&e?3988292384^e>>>1:e>>>1;t[i]=e}return t})());var n=(e,t,n,a)=>{const r=i,o=a+n;e^=-1;for(let i=a;i<o;i++)e=e>>>8^r[255&(e^t[i])];return-1^e};const a=16209;var r=function(e,t){let i,n,r,o,s,l,d,f,c,h,u,w,b,m,k,_,g,p,v,x,y,E,R,A;const Z=e.state;i=e.next_in,R=e.input,n=i+(e.avail_in-5),r=e.next_out,A=e.output,o=r-(t-e.avail_out),s=r+(e.avail_out-257),l=Z.dmax,d=Z.wsize,f=Z.whave,c=Z.wnext,h=Z.window,u=Z.hold,w=Z.bits,b=Z.lencode,m=Z.distcode,k=(1<<Z.lenbits)-1,_=(1<<Z.distbits)-1;e:do{w<15&&(u+=R[i++]<<w,w+=8,u+=R[i++]<<w,w+=8),g=b[u&k];t:for(;;){if(p=g>>>24,u>>>=p,w-=p,p=g>>>16&255,0===p)A[r++]=65535&g;else{if(!(16&p)){if(0==(64&p)){g=b[(65535&g)+(u&(1<<p)-1)];continue t}if(32&p){Z.mode=16191;break e}e.msg="invalid literal/length code",Z.mode=a;break e}v=65535&g,p&=15,p&&(w<p&&(u+=R[i++]<<w,w+=8),v+=u&(1<<p)-1,u>>>=p,w-=p),w<15&&(u+=R[i++]<<w,w+=8,u+=R[i++]<<w,w+=8),g=m[u&_];i:for(;;){if(p=g>>>24,u>>>=p,w-=p,p=g>>>16&255,!(16&p)){if(0==(64&p)){g=m[(65535&g)+(u&(1<<p)-1)];continue i}e.msg="invalid distance code",Z.mode=a;break e}if(x=65535&g,p&=15,w<p&&(u+=R[i++]<<w,w+=8,w<p&&(u+=R[i++]<<w,w+=8)),x+=u&(1<<p)-1,x>l){e.msg="invalid distance too far back",Z.mode=a;break e}if(u>>>=p,w-=p,p=r-o,x>p){if(p=x-p,p>f&&Z.sane){e.msg="invalid distance too far back",Z.mode=a;break e}if(y=0,E=h,0===c){if(y+=d-p,p<v){v-=p;do{A[r++]=h[y++]}while(--p);y=r-x,E=A}}else if(c<p){if(y+=d+c-p,p-=c,p<v){v-=p;do{A[r++]=h[y++]}while(--p);if(y=0,c<v){p=c,v-=p;do{A[r++]=h[y++]}while(--p);y=r-x,E=A}}}else if(y+=c-p,p<v){v-=p;do{A[r++]=h[y++]}while(--p);y=r-x,E=A}for(;v>2;)A[r++]=E[y++],A[r++]=E[y++],A[r++]=E[y++],v-=3;v&&(A[r++]=E[y++],v>1&&(A[r++]=E[y++]))}else{y=r-x;do{A[r++]=A[y++],A[r++]=A[y++],A[r++]=A[y++],v-=3}while(v>2);v&&(A[r++]=A[y++],v>1&&(A[r++]=A[y++]))}break}}break}}while(i<n&&r<s);v=w>>3,i-=v,w-=v<<3,u&=(1<<w)-1,e.next_in=i,e.next_out=r,e.avail_in=i<n?n-i+5:5-(i-n),e.avail_out=r<s?s-r+257:257-(r-s),Z.hold=u,Z.bits=w};const o=15,s=new Uint16Array([3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0]),l=new Uint8Array([16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78]),d=new Uint16Array([1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0]),f=new Uint8Array([16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64]);var c=(e,t,i,n,a,r,c,h)=>{const u=h.bits;let w,b,m,k,_,g,p=0,v=0,x=0,y=0,E=0,R=0,A=0,Z=0,S=0,T=0,O=null;const U=new Uint16Array(16),D=new Uint16Array(16);let I,B,N,C=null;for(p=0;p<=o;p++)U[p]=0;for(v=0;v<n;v++)U[t[i+v]]++;for(E=u,y=o;y>=1&&0===U[y];y--);if(E>y&&(E=y),0===y)return a[r++]=20971520,a[r++]=20971520,h.bits=1,0;for(x=1;x<y&&0===U[x];x++);for(E<x&&(E=x),Z=1,p=1;p<=o;p++)if(Z<<=1,Z-=U[p],Z<0)return-1;if(Z>0&&(0===e||1!==y))return-1;for(D[1]=0,p=1;p<o;p++)D[p+1]=D[p]+U[p];for(v=0;v<n;v++)0!==t[i+v]&&(c[D[t[i+v]]++]=v);if(0===e?(O=C=c,g=20):1===e?(O=s,C=l,g=257):(O=d,C=f,g=0),T=0,v=0,p=x,_=r,R=E,A=0,m=-1,S=1<<E,k=S-1,1===e&&S>852||2===e&&S>592)return 1;for(;;){I=p-A,c[v]+1<g?(B=0,N=c[v]):c[v]>=g?(B=C[c[v]-g],N=O[c[v]-g]):(B=96,N=0),w=1<<p-A,b=1<<R,x=b;do{b-=w,a[_+(T>>A)+b]=I<<24|B<<16|N|0}while(0!==b);for(w=1<<p-1;T&w;)w>>=1;if(0!==w?(T&=w-1,T+=w):T=0,v++,0==--U[p]){if(p===y)break;p=t[i+c[v]]}if(p>E&&(T&k)!==m){for(0===A&&(A=E),_+=x,R=p-A,Z=1<<R;R+A<y&&(Z-=U[R+A],!(Z<=0));)R++,Z<<=1;if(S+=1<<R,1===e&&S>852||2===e&&S>592)return 1;m=T&k,a[m]=E<<24|R<<16|_-r|0}}return 0!==T&&(a[_+T]=p-A<<24|64<<16|0),h.bits=E,0},h={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_MEM_ERROR:-4,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8};const{Z_FINISH:u,Z_BLOCK:w,Z_TREES:b,Z_OK:m,Z_STREAM_END:k,Z_NEED_DICT:_,Z_STREAM_ERROR:g,Z_DATA_ERROR:p,Z_MEM_ERROR:v,Z_BUF_ERROR:x,Z_DEFLATED:y}=h,E=16180,R=16190,A=16191,Z=16192,S=16194,T=16199,O=16200,U=16206,D=16209,I=e=>(e>>>24&255)+(e>>>8&65280)+((65280&e)<<8)+((255&e)<<24);function B(){this.strm=null,this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new Uint16Array(320),this.work=new Uint16Array(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}const N=e=>{if(!e)return 1;const t=e.state;return!t||t.strm!==e||t.mode<E||t.mode>16211?1:0},C=e=>{if(N(e))return g;const t=e.state;return e.total_in=e.total_out=t.total=0,e.msg="",t.wrap&&(e.adler=1&t.wrap),t.mode=E,t.last=0,t.havedict=0,t.flags=-1,t.dmax=32768,t.head=null,t.hold=0,t.bits=0,t.lencode=t.lendyn=new Int32Array(852),t.distcode=t.distdyn=new Int32Array(592),t.sane=1,t.back=-1,m},z=e=>{if(N(e))return g;const t=e.state;return t.wsize=0,t.whave=0,t.wnext=0,C(e)},F=(e,t)=>{let i;if(N(e))return g;const n=e.state;return t<0?(i=0,t=-t):(i=5+(t>>4),t<48&&(t&=15)),t&&(t<8||t>15)?g:(null!==n.window&&n.wbits!==t&&(n.window=null),n.wrap=i,n.wbits=t,z(e))},L=(e,t)=>{if(!e)return g;const i=new B;e.state=i,i.strm=e,i.window=null,i.mode=E;const n=F(e,t);return n!==m&&(e.state=null),n};let M,H,j=!0;const K=e=>{if(j){M=new Int32Array(512),H=new Int32Array(32);let t=0;for(;t<144;)e.lens[t++]=8;for(;t<256;)e.lens[t++]=9;for(;t<280;)e.lens[t++]=7;for(;t<288;)e.lens[t++]=8;for(c(1,e.lens,0,288,M,0,e.work,{bits:9}),t=0;t<32;)e.lens[t++]=5;c(2,e.lens,0,32,H,0,e.work,{bits:5}),j=!1}e.lencode=M,e.lenbits=9,e.distcode=H,e.distbits=5},P=(e,t,i,n)=>{let a;const r=e.state;return null===r.window&&(r.wsize=1<<r.wbits,r.wnext=0,r.whave=0,r.window=new Uint8Array(r.wsize)),n>=r.wsize?(r.window.set(t.subarray(i-r.wsize,i),0),r.wnext=0,r.whave=r.wsize):(a=r.wsize-r.wnext,a>n&&(a=n),r.window.set(t.subarray(i-n,i-n+a),r.wnext),(n-=a)?(r.window.set(t.subarray(i-n,i),0),r.wnext=n,r.whave=r.wsize):(r.wnext+=a,r.wnext===r.wsize&&(r.wnext=0),r.whave<r.wsize&&(r.whave+=a))),0};var Y={inflateReset:z,inflateReset2:F,inflateResetKeep:C,inflateInit:e=>L(e,15),inflateInit2:L,inflate:(e,i)=>{let a,o,s,l,d,f,h,B,C,z,F,L,M,H,j,Y,G,X,W,q,J,Q,V=0;const $=new Uint8Array(4);let ee,te;const ie=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]);if(N(e)||!e.output||!e.input&&0!==e.avail_in)return g;a=e.state,a.mode===A&&(a.mode=Z),d=e.next_out,s=e.output,h=e.avail_out,l=e.next_in,o=e.input,f=e.avail_in,B=a.hold,C=a.bits,z=f,F=h,Q=m;e:for(;;)switch(a.mode){case E:if(0===a.wrap){a.mode=Z;break}for(;C<16;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}if(2&a.wrap&&35615===B){0===a.wbits&&(a.wbits=15),a.check=0,$[0]=255&B,$[1]=B>>>8&255,a.check=n(a.check,$,2,0),B=0,C=0,a.mode=16181;break}if(a.head&&(a.head.done=!1),!(1&a.wrap)||(((255&B)<<8)+(B>>8))%31){e.msg="incorrect header check",a.mode=D;break}if((15&B)!==y){e.msg="unknown compression method",a.mode=D;break}if(B>>>=4,C-=4,J=8+(15&B),0===a.wbits&&(a.wbits=J),J>15||J>a.wbits){e.msg="invalid window size",a.mode=D;break}a.dmax=1<<a.wbits,a.flags=0,e.adler=a.check=1,a.mode=512&B?16189:A,B=0,C=0;break;case 16181:for(;C<16;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}if(a.flags=B,(255&a.flags)!==y){e.msg="unknown compression method",a.mode=D;break}if(57344&a.flags){e.msg="unknown header flags set",a.mode=D;break}a.head&&(a.head.text=B>>8&1),512&a.flags&&4&a.wrap&&($[0]=255&B,$[1]=B>>>8&255,a.check=n(a.check,$,2,0)),B=0,C=0,a.mode=16182;case 16182:for(;C<32;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}a.head&&(a.head.time=B),512&a.flags&&4&a.wrap&&($[0]=255&B,$[1]=B>>>8&255,$[2]=B>>>16&255,$[3]=B>>>24&255,a.check=n(a.check,$,4,0)),B=0,C=0,a.mode=16183;case 16183:for(;C<16;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}a.head&&(a.head.xflags=255&B,a.head.os=B>>8),512&a.flags&&4&a.wrap&&($[0]=255&B,$[1]=B>>>8&255,a.check=n(a.check,$,2,0)),B=0,C=0,a.mode=16184;case 16184:if(1024&a.flags){for(;C<16;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}a.length=B,a.head&&(a.head.extra_len=B),512&a.flags&&4&a.wrap&&($[0]=255&B,$[1]=B>>>8&255,a.check=n(a.check,$,2,0)),B=0,C=0}else a.head&&(a.head.extra=null);a.mode=16185;case 16185:if(1024&a.flags&&(L=a.length,L>f&&(L=f),L&&(a.head&&(J=a.head.extra_len-a.length,a.head.extra||(a.head.extra=new Uint8Array(a.head.extra_len)),a.head.extra.set(o.subarray(l,l+L),J)),512&a.flags&&4&a.wrap&&(a.check=n(a.check,o,L,l)),f-=L,l+=L,a.length-=L),a.length))break e;a.length=0,a.mode=16186;case 16186:if(2048&a.flags){if(0===f)break e;L=0;do{J=o[l+L++],a.head&&J&&a.length<65536&&(a.head.name+=String.fromCharCode(J))}while(J&&L<f);if(512&a.flags&&4&a.wrap&&(a.check=n(a.check,o,L,l)),f-=L,l+=L,J)break e}else a.head&&(a.head.name=null);a.length=0,a.mode=16187;case 16187:if(4096&a.flags){if(0===f)break e;L=0;do{J=o[l+L++],a.head&&J&&a.length<65536&&(a.head.comment+=String.fromCharCode(J))}while(J&&L<f);if(512&a.flags&&4&a.wrap&&(a.check=n(a.check,o,L,l)),f-=L,l+=L,J)break e}else a.head&&(a.head.comment=null);a.mode=16188;case 16188:if(512&a.flags){for(;C<16;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}if(4&a.wrap&&B!==(65535&a.check)){e.msg="header crc mismatch",a.mode=D;break}B=0,C=0}a.head&&(a.head.hcrc=a.flags>>9&1,a.head.done=!0),e.adler=a.check=0,a.mode=A;break;case 16189:for(;C<32;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}e.adler=a.check=I(B),B=0,C=0,a.mode=R;case R:if(0===a.havedict)return e.next_out=d,e.avail_out=h,e.next_in=l,e.avail_in=f,a.hold=B,a.bits=C,_;e.adler=a.check=1,a.mode=A;case A:if(i===w||i===b)break e;case Z:if(a.last){B>>>=7&C,C-=7&C,a.mode=U;break}for(;C<3;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}switch(a.last=1&B,B>>>=1,C-=1,3&B){case 0:a.mode=16193;break;case 1:if(K(a),a.mode=T,i===b){B>>>=2,C-=2;break e}break;case 2:a.mode=16196;break;case 3:e.msg="invalid block type",a.mode=D}B>>>=2,C-=2;break;case 16193:for(B>>>=7&C,C-=7&C;C<32;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}if((65535&B)!=(B>>>16^65535)){e.msg="invalid stored block lengths",a.mode=D;break}if(a.length=65535&B,B=0,C=0,a.mode=S,i===b)break e;case S:a.mode=16195;case 16195:if(L=a.length,L){if(L>f&&(L=f),L>h&&(L=h),0===L)break e;s.set(o.subarray(l,l+L),d),f-=L,l+=L,h-=L,d+=L,a.length-=L;break}a.mode=A;break;case 16196:for(;C<14;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}if(a.nlen=257+(31&B),B>>>=5,C-=5,a.ndist=1+(31&B),B>>>=5,C-=5,a.ncode=4+(15&B),B>>>=4,C-=4,a.nlen>286||a.ndist>30){e.msg="too many length or distance symbols",a.mode=D;break}a.have=0,a.mode=16197;case 16197:for(;a.have<a.ncode;){for(;C<3;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}a.lens[ie[a.have++]]=7&B,B>>>=3,C-=3}for(;a.have<19;)a.lens[ie[a.have++]]=0;if(a.lencode=a.lendyn,a.lenbits=7,ee={bits:a.lenbits},Q=c(0,a.lens,0,19,a.lencode,0,a.work,ee),a.lenbits=ee.bits,Q){e.msg="invalid code lengths set",a.mode=D;break}a.have=0,a.mode=16198;case 16198:for(;a.have<a.nlen+a.ndist;){for(;V=a.lencode[B&(1<<a.lenbits)-1],j=V>>>24,Y=V>>>16&255,G=65535&V,!(j<=C);){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}if(G<16)B>>>=j,C-=j,a.lens[a.have++]=G;else{if(16===G){for(te=j+2;C<te;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}if(B>>>=j,C-=j,0===a.have){e.msg="invalid bit length repeat",a.mode=D;break}J=a.lens[a.have-1],L=3+(3&B),B>>>=2,C-=2}else if(17===G){for(te=j+3;C<te;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}B>>>=j,C-=j,J=0,L=3+(7&B),B>>>=3,C-=3}else{for(te=j+7;C<te;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}B>>>=j,C-=j,J=0,L=11+(127&B),B>>>=7,C-=7}if(a.have+L>a.nlen+a.ndist){e.msg="invalid bit length repeat",a.mode=D;break}for(;L--;)a.lens[a.have++]=J}}if(a.mode===D)break;if(0===a.lens[256]){e.msg="invalid code -- missing end-of-block",a.mode=D;break}if(a.lenbits=9,ee={bits:a.lenbits},Q=c(1,a.lens,0,a.nlen,a.lencode,0,a.work,ee),a.lenbits=ee.bits,Q){e.msg="invalid literal/lengths set",a.mode=D;break}if(a.distbits=6,a.distcode=a.distdyn,ee={bits:a.distbits},Q=c(2,a.lens,a.nlen,a.ndist,a.distcode,0,a.work,ee),a.distbits=ee.bits,Q){e.msg="invalid distances set",a.mode=D;break}if(a.mode=T,i===b)break e;case T:a.mode=O;case O:if(f>=6&&h>=258){e.next_out=d,e.avail_out=h,e.next_in=l,e.avail_in=f,a.hold=B,a.bits=C,r(e,F),d=e.next_out,s=e.output,h=e.avail_out,l=e.next_in,o=e.input,f=e.avail_in,B=a.hold,C=a.bits,a.mode===A&&(a.back=-1);break}for(a.back=0;V=a.lencode[B&(1<<a.lenbits)-1],j=V>>>24,Y=V>>>16&255,G=65535&V,!(j<=C);){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}if(Y&&0==(240&Y)){for(X=j,W=Y,q=G;V=a.lencode[q+((B&(1<<X+W)-1)>>X)],j=V>>>24,Y=V>>>16&255,G=65535&V,!(X+j<=C);){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}B>>>=X,C-=X,a.back+=X}if(B>>>=j,C-=j,a.back+=j,a.length=G,0===Y){a.mode=16205;break}if(32&Y){a.back=-1,a.mode=A;break}if(64&Y){e.msg="invalid literal/length code",a.mode=D;break}a.extra=15&Y,a.mode=16201;case 16201:if(a.extra){for(te=a.extra;C<te;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}a.length+=B&(1<<a.extra)-1,B>>>=a.extra,C-=a.extra,a.back+=a.extra}a.was=a.length,a.mode=16202;case 16202:for(;V=a.distcode[B&(1<<a.distbits)-1],j=V>>>24,Y=V>>>16&255,G=65535&V,!(j<=C);){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}if(0==(240&Y)){for(X=j,W=Y,q=G;V=a.distcode[q+((B&(1<<X+W)-1)>>X)],j=V>>>24,Y=V>>>16&255,G=65535&V,!(X+j<=C);){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}B>>>=X,C-=X,a.back+=X}if(B>>>=j,C-=j,a.back+=j,64&Y){e.msg="invalid distance code",a.mode=D;break}a.offset=G,a.extra=15&Y,a.mode=16203;case 16203:if(a.extra){for(te=a.extra;C<te;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}a.offset+=B&(1<<a.extra)-1,B>>>=a.extra,C-=a.extra,a.back+=a.extra}if(a.offset>a.dmax){e.msg="invalid distance too far back",a.mode=D;break}a.mode=16204;case 16204:if(0===h)break e;if(L=F-h,a.offset>L){if(L=a.offset-L,L>a.whave&&a.sane){e.msg="invalid distance too far back",a.mode=D;break}L>a.wnext?(L-=a.wnext,M=a.wsize-L):M=a.wnext-L,L>a.length&&(L=a.length),H=a.window}else H=s,M=d-a.offset,L=a.length;L>h&&(L=h),h-=L,a.length-=L;do{s[d++]=H[M++]}while(--L);0===a.length&&(a.mode=O);break;case 16205:if(0===h)break e;s[d++]=a.length,h--,a.mode=O;break;case U:if(a.wrap){for(;C<32;){if(0===f)break e;f--,B|=o[l++]<<C,C+=8}if(F-=h,e.total_out+=F,a.total+=F,4&a.wrap&&F&&(e.adler=a.check=a.flags?n(a.check,s,F,d-F):t(a.check,s,F,d-F)),F=h,4&a.wrap&&(a.flags?B:I(B))!==a.check){e.msg="incorrect data check",a.mode=D;break}B=0,C=0}a.mode=16207;case 16207:if(a.wrap&&a.flags){for(;C<32;){if(0===f)break e;f--,B+=o[l++]<<C,C+=8}if(4&a.wrap&&B!==(4294967295&a.total)){e.msg="incorrect length check",a.mode=D;break}B=0,C=0}a.mode=16208;case 16208:Q=k;break e;case D:Q=p;break e;case 16210:return v;default:return g}return e.next_out=d,e.avail_out=h,e.next_in=l,e.avail_in=f,a.hold=B,a.bits=C,(a.wsize||F!==e.avail_out&&a.mode<D&&(a.mode<U||i!==u))&&P(e,e.output,e.next_out,F-e.avail_out),z-=e.avail_in,F-=e.avail_out,e.total_in+=z,e.total_out+=F,a.total+=F,4&a.wrap&&F&&(e.adler=a.check=a.flags?n(a.check,s,F,e.next_out-F):t(a.check,s,F,e.next_out-F)),e.data_type=a.bits+(a.last?64:0)+(a.mode===A?128:0)+(a.mode===T||a.mode===S?256:0),(0===z&&0===F||i===u)&&Q===m&&(Q=x),Q},inflateEnd:e=>{if(N(e))return g;let t=e.state;return t.window&&(t.window=null),e.state=null,m},inflateGetHeader:(e,t)=>{if(N(e))return g;const i=e.state;return 0==(2&i.wrap)?g:(i.head=t,t.done=!1,m)},inflateSetDictionary:(e,i)=>{const n=i.length;let a,r,o;return N(e)?g:(a=e.state,0!==a.wrap&&a.mode!==R?g:a.mode===R&&(r=1,r=t(r,i,n,0),r!==a.check)?p:(o=P(e,i,n,n),o?(a.mode=16210,v):(a.havedict=1,m)))},inflateInfo:"pako inflate (from Nodeca project)"};const G=(e,t)=>Object.prototype.hasOwnProperty.call(e,t);var X=function(e){const t=Array.prototype.slice.call(arguments,1);for(;t.length;){const i=t.shift();if(i){if("object"!=typeof i)throw new TypeError(i+"must be non-object");for(const t in i)G(i,t)&&(e[t]=i[t])}}return e},W=e=>{let t=0;for(let i=0,n=e.length;i<n;i++)t+=e[i].length;const i=new Uint8Array(t);for(let t=0,n=0,a=e.length;t<a;t++){let a=e[t];i.set(a,n),n+=a.length}return i};let q=!0;try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(e){q=!1}const J=new Uint8Array(256);for(let e=0;e<256;e++)J[e]=e>=252?6:e>=248?5:e>=240?4:e>=224?3:e>=192?2:1;J[254]=J[254]=1;var Q=e=>{if("function"==typeof TextEncoder&&TextEncoder.prototype.encode)return(new TextEncoder).encode(e);let t,i,n,a,r,o=e.length,s=0;for(a=0;a<o;a++)i=e.charCodeAt(a),55296==(64512&i)&&a+1<o&&(n=e.charCodeAt(a+1),56320==(64512&n)&&(i=65536+(i-55296<<10)+(n-56320),a++)),s+=i<128?1:i<2048?2:i<65536?3:4;for(t=new Uint8Array(s),r=0,a=0;r<s;a++)i=e.charCodeAt(a),55296==(64512&i)&&a+1<o&&(n=e.charCodeAt(a+1),56320==(64512&n)&&(i=65536+(i-55296<<10)+(n-56320),a++)),i<128?t[r++]=i:i<2048?(t[r++]=192|i>>>6,t[r++]=128|63&i):i<65536?(t[r++]=224|i>>>12,t[r++]=128|i>>>6&63,t[r++]=128|63&i):(t[r++]=240|i>>>18,t[r++]=128|i>>>12&63,t[r++]=128|i>>>6&63,t[r++]=128|63&i);return t},V=(e,t)=>{const i=t||e.length;if("function"==typeof TextDecoder&&TextDecoder.prototype.decode)return(new TextDecoder).decode(e.subarray(0,t));let n,a;const r=new Array(2*i);for(a=0,n=0;n<i;){let t=e[n++];if(t<128){r[a++]=t;continue}let o=J[t];if(o>4)r[a++]=65533,n+=o-1;else{for(t&=2===o?31:3===o?15:7;o>1&&n<i;)t=t<<6|63&e[n++],o--;o>1?r[a++]=65533:t<65536?r[a++]=t:(t-=65536,r[a++]=55296|t>>10&1023,r[a++]=56320|1023&t)}}return((e,t)=>{if(t<65534&&e.subarray&&q)return String.fromCharCode.apply(null,e.length===t?e:e.subarray(0,t));let i="";for(let n=0;n<t;n++)i+=String.fromCharCode(e[n]);return i})(r,a)},$=(e,t)=>{(t=t||e.length)>e.length&&(t=e.length);let i=t-1;for(;i>=0&&128==(192&e[i]);)i--;return i<0||0===i?t:i+J[e[i]]>t?i:t},ee={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"};var te=function(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0};var ie=function(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1};const ne=Object.prototype.toString,{Z_NO_FLUSH:ae,Z_FINISH:re,Z_OK:oe,Z_STREAM_END:se,Z_NEED_DICT:le,Z_STREAM_ERROR:de,Z_DATA_ERROR:fe,Z_MEM_ERROR:ce}=h;function he(e){this.options=X({chunkSize:65536,windowBits:15,to:""},e||{});const t=this.options;t.raw&&t.windowBits>=0&&t.windowBits<16&&(t.windowBits=-t.windowBits,0===t.windowBits&&(t.windowBits=-15)),!(t.windowBits>=0&&t.windowBits<16)||e&&e.windowBits||(t.windowBits+=32),t.windowBits>15&&t.windowBits<48&&0==(15&t.windowBits)&&(t.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new te,this.strm.avail_out=0;let i=Y.inflateInit2(this.strm,t.windowBits);if(i!==oe)throw new Error(ee[i]);if(this.header=new ie,Y.inflateGetHeader(this.strm,this.header),t.dictionary&&("string"==typeof t.dictionary?t.dictionary=Q(t.dictionary):"[object ArrayBuffer]"===ne.call(t.dictionary)&&(t.dictionary=new Uint8Array(t.dictionary)),t.raw&&(i=Y.inflateSetDictionary(this.strm,t.dictionary),i!==oe)))throw new Error(ee[i])}function ue(e,t){const i=new he(t);if(i.push(e),i.err)throw i.msg||ee[i.err];return i.result}he.prototype.push=function(e,t){const i=this.strm,n=this.options.chunkSize,a=this.options.dictionary;let r,o,s;if(this.ended)return!1;for(o=t===~~t?t:!0===t?re:ae,"[object ArrayBuffer]"===ne.call(e)?i.input=new Uint8Array(e):i.input=e,i.next_in=0,i.avail_in=i.input.length;;){for(0===i.avail_out&&(i.output=new Uint8Array(n),i.next_out=0,i.avail_out=n),r=Y.inflate(i,o),r===le&&a&&(r=Y.inflateSetDictionary(i,a),r===oe?r=Y.inflate(i,o):r===fe&&(r=le));i.avail_in>0&&r===se&&i.state.wrap>0&&0!==e[i.next_in];)Y.inflateReset(i),r=Y.inflate(i,o);switch(r){case de:case fe:case le:case ce:return this.onEnd(r),this.ended=!0,!1}if(s=i.avail_out,i.next_out&&(0===i.avail_out||r===se))if("string"===this.options.to){let e=$(i.output,i.next_out),t=i.next_out-e,a=V(i.output,e);i.next_out=t,i.avail_out=n-t,t&&i.output.set(i.output.subarray(e,e+t),0),this.onData(a)}else this.onData(i.output.length===i.next_out?i.output:i.output.subarray(0,i.next_out));if(r!==oe||0!==s){if(r===se)return r=Y.inflateEnd(this.strm),this.onEnd(r),this.ended=!0,!0;if(0===i.avail_in)break}}return!0},he.prototype.onData=function(e){this.chunks.push(e)},he.prototype.onEnd=function(e){e===oe&&("string"===this.options.to?this.result=this.chunks.join(""):this.result=W(this.chunks)),this.chunks=[],this.err=e,this.msg=this.strm.msg};var we=he,be=ue,me=function(e,t){return(t=t||{}).raw=!0,ue(e,t)},ke=ue,_e=h,ge={Inflate:we,inflate:be,inflateRaw:me,ungzip:ke,constants:_e};e.Inflate=we,e.constants=_e,e.default=ge,e.inflate=be,e.inflateRaw=me,e.ungzip=ke,Object.defineProperty(e,"__esModule",{value:!0})}));

 return legacyInflateCtor=exports.Inflate}
function canInflate(){return typeof w.DecompressionStream==='function'||typeof legacyCtor==='function'}
async function inflateLegacy(raw,expected){
 const Inflate=legacyCtor();if(typeof Inflate!=='function')fail('محرك فك ضغط الحزمة غير متاح');
 const out=new Uint8Array(expected),input=new Uint8Array(raw),infl=new Inflate({windowBits:31,chunkSize:16384});let at=0;
 infl.onData=chunk=>{if(at+chunk.length>out.length)fail('رفض تضخم الحزمة المضغوطة');out.set(chunk,at);at+=chunk.length};
 for(let off=0,k=0;off<input.length;off+=8192,k++){
  const end=Math.min(input.length,off+8192);const ok=infl.push(input.subarray(off,end),end===input.length);
  if(!ok||infl.err)fail('حزمة gzip غير صالحة');if(k%16===15&&end<input.length)await new Promise(r=>w.setTimeout(r,0))
 }
 if(!infl.ended||at!==out.length)fail('حجم مفكوك غير مطابق');return out.buffer
}
async function inflateRaw(raw,expected){
 if(!int(expected,2,MAX)||raw.byteLength>MAX)fail('حجم مضغوط غير صالح');
 if(typeof w.DecompressionStream!=='function')return inflateLegacy(raw,expected);
 let reader;try{reader=new Blob([raw]).stream().pipeThrough(new w.DecompressionStream('gzip')).getReader()}catch(_){fail('تعذر فتح الحزمة المضغوطة')}
 const out=new Uint8Array(expected);let off=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(off+value.length>out.length){await reader.cancel();fail('رفض تضخم الحزمة المضغوطة')}out.set(value,off);off+=value.length}}finally{reader.releaseLock()}
 if(off!==out.length)fail('حجم مفكوك غير مطابق');return out.buffer
}
async function readSlice(file,off,n){if(!int(off,0,file.size)||!int(n,0,MAX)||off+n>file.size)fail('ملف ناقص');return file.slice(off,off+n).arrayBuffer()}
async function u32(file,off){return new DataView(await readSlice(file,off,4)).getUint32(0,true)}
async function importComplete(file,progress,expected=null){if(writeBusy||Array.from(run.values()).some(x=>x.running&&x!==expected?.job))fail('عملية حفظ جارية');if(!file?.slice||!int(file.size,16,MAXBUNDLE))fail('حجم الحزمة غير مقبول');writeBusy=true;
 try{if(checkJob)try{await checkJob}catch(_){}let off=0;const magic=new TextDecoder().decode(await readSlice(file,off,8));off+=8;if(magic!=='BQREF001'&&magic!=='BQREF002')fail('نوع الحزمة غير صالح');const gzip=magic==='BQREF002';if(gzip&&!canInflate())fail('لا يدعم الجهاز هذه الحزمة؛ استخدم النسخة العادية');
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
 for(const bi of seen.keys()){const b=incoming.books[bi],q=baseStatus(b);q.verifiedSurahs=114;q.verifiedAyahs=6236;q.verifiedBytes=q.totalBytes;q.verifiedIds=Array.from({length:114},(_,i)=>i+1);remember(b,q)}
 return {imported,duplicate,books:seen.size,bytes}
 }finally{writeBusy=false}}

function p453WorkerMain(){
 const LIMIT=8*1024*1024,hex=async raw=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),b=>b.toString(16).padStart(2,'0')).join(''),validText=t=>typeof t==='string'&&t.trim().length>0&&t.length<=240000;
 self.onmessage=async e=>{const {id,raw,zip,x,source,version}=e.data;
  try{
   if(!self.crypto?.subtle||zip&&typeof self.DecompressionStream!=='function'){self.postMessage({id,unsupported:true});return}
   if(!Number.isInteger(x?.size)||x.size<2||x.size>LIMIT||!(raw instanceof ArrayBuffer)||raw.byteLength>LIMIT)throw Error('invalid size');
   let data=raw;
   if(zip){const reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(),out=new Uint8Array(x.size);let at=0;
    try{for(;;){const {done,value}=await reader.read();if(done)break;if(at+value.length>out.length){await reader.cancel();throw Error('inflate cap')}out.set(value,at);at+=value.length}}finally{reader.releaseLock()}
    if(at!==x.size)throw Error('size mismatch');data=out.buffer}
   if(data.byteLength!==x.size||await hex(data)!==x.sha256)throw Error('raw hash mismatch');
   const j=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data)),keys=['schema','source','version','surah','ayahs'];
   if(!j||Array.isArray(j)||Object.keys(j).length!==keys.length||!keys.every(k=>Object.prototype.hasOwnProperty.call(j,k))||j.schema!=='basair-reference-surah-v1'||j.source!==source||j.version!==version||j.surah!==x.s||!Array.isArray(j.ayahs)||j.ayahs.length!==x.ayahs||!j.ayahs.every(validText)||await hex(new TextEncoder().encode(JSON.stringify(j.ayahs)))!==x.textSha256)throw Error('source/verse hash mismatch');
   self.postMessage({id,pack:j});
  }catch(_){self.postMessage({id,invalid:true})}
 };
}
function p453FrameVerifier(){
 let worker=null,url=null,seq=0,unavailable=false;
 try{if(typeof w.Worker==='function'&&typeof URL?.createObjectURL==='function'){url=URL.createObjectURL(new Blob(['('+p453WorkerMain.toString()+')()'],{type:'text/javascript'}));worker=new Worker(url)}}catch(_){unavailable=true}
 function close(){if(worker){worker.terminate();worker=null}if(url){URL.revokeObjectURL(url);url=null}}
 async function verify(file,rec){
  if(worker&&!unavailable){
   let raw=await readSlice(file,rec.off,rec.stored);const id=++seq;
   let reply;
   try{reply=await new Promise((ok,no)=>{const timer=w.setTimeout(()=>no(Error('worker timeout')),30000);worker.onmessage=e=>{if(e.data?.id!==id)return;clearTimeout(timer);ok(e.data)};worker.onerror=()=>{clearTimeout(timer);no(Error('worker unavailable'))};try{worker.postMessage({id,raw,zip:rec.gzip,x:rec.x,source:rec.book.type,version:rec.book.version},[raw])}catch(e){clearTimeout(timer);no(e)}})}
   catch(_){unavailable=true;close()}
   if(reply?.invalid)fail('رفض بصمة أو محتوى السورة');
   if(reply?.pack)return reply.pack;
   if(reply?.unsupported){unavailable=true;close()}
  }
  await new Promise(r=>w.setTimeout(r,0));
  return validatePack(rec.book,rec.x,await inflateBounded(file,rec));
 }
 return {verify,close,get worker(){return !!worker&&!unavailable}}
}
/* A staged package is immutable input retained in the private durable queue.
   Validate the complete signed structure first, then authorize frames one by
   one. Each committed row is checked from the database before its checkpoint.
   The original manual importBundle keeps its all-before-write behavior. */
async function importStagedBundle(file,progress,opts={}){
 if(writeBusy||liveJob())fail('عملية حفظ جارية');if(!file?.slice||!int(file.size,16,MAXBUNDLE))fail('حجم الحزمة غير مقبول');writeBusy=true;
 const verifier=p453FrameVerifier(),doneKeys=new Set(Array.isArray(opts.doneKeys)?opts.doneKeys:[]),errors=[],views=new Map();let converted=0,duplicate=0,doneBytes=0,checked=0,count=0,bytes=0;
 try{
  if(checkJob)try{await checkJob}catch(_){}
  let off=0,magic=new TextDecoder().decode(await readSlice(file,0,8));off=8;if(magic!=='BQREF001'&&magic!=='BQREF002')fail('نوع الحزمة غير صالح');const gzip=magic==='BQREF002';
  const n=await u32(file,off);off+=4;if(!int(n,2,MAX))fail('حجم الفهرس غير صالح');const raw=await readSlice(file,off,n);off+=n;const incoming=await verify(raw),prior=await cached();
  if(prior&&(incoming.revision<prior.revision||incoming.revision===prior.revision&&incoming.digest!==prior.digest))fail('الفهرس أقدم أو متعارض؛ استخدم الحزمة الأحدث');
  count=await u32(file,off);off+=4;if(!int(count,114,Object.keys(refs).length*114)||count%114!==0)fail('عدد الحزم غير صالح');
  const records=[],seen=new Map();
  for(let k=0;k<count;k++){let h=new DataView(await readSlice(file,off,gzip?12:8));off+=gzip?12:8;const bi=h.getUint16(0,true),s=h.getUint16(2,true),len=h.getUint32(4,true),stored=gzip?h.getUint32(8,true):len,book=incoming.books[bi];if(!book||!int(s,1,114))fail('مصدر أو سورة غير معتمدة');const x=book.surahs[s-1],set=seen.get(bi)||new Set();if(set.has(s)||len!==x.size||!int(stored,1,MAX)||off+stored>file.size)fail('حزمة مكررة أو غير مطابقة');set.add(s);seen.set(bi,set);records.push({book,x,off,stored,gzip});bytes+=len;off+=stored}
  if(off!==file.size||Array.from(seen.values()).some(x=>x.size!==114))fail('ملف غير كامل أو يحتوي بيانات زائدة');
  let activated=false;
  async function activate(){if(activated)return;const current=await cached();if(current&&(incoming.revision<current.revision||incoming.revision===current.revision&&incoming.digest!==current.digest))fail('الفهرس تغير أثناء الفحص');if(!current||current.digest!==incoming.digest){if(current){await archiveCatalog(current);history=null}await putCatalog(incoming.raw);local=incoming;inventory.clear();emit('catalog-changed',{revision:incoming.revision})}activated=true}
  let lastEmit=0;
  for(const rec of records){
   if(opts.shouldPause?.())return {imported:converted,duplicate,failed:errors.length,errors,count,books:seen.size,bytes,paused:true};
   const k=rec.book.type+':'+rec.x.s+':'+rec.x.sha256;
   let q=views.get(rec.book.type);if(!q){inventory.delete(rec.book.type);q=await scan(rec.book);views.set(rec.book.type,q)}
   let row=await getRow(rec.book.type,rec.x.s),existing=await validRow(rec.book,rec.x,row),pack=null;
   if(!(doneKeys.has(k)&&existing)){
    try{pack=await verifier.verify(file,rec)}
    catch(_){errors.push({type:rec.book.type,s:rec.x.s,kind:'integrity'});checked++;try{progress?.({phase:'verify-save',type:rec.book.type,s:rec.x.s,done:doneBytes,total:bytes,doneSurahs:converted+duplicate,checkedSurahs:checked,totalSurahs:count,failed:errors.length,worker:verifier.worker})}catch(_){}continue}
   }
   await activate();
   if(existing)duplicate++;else{
     if(!pack)fail('لا توجد سورة موثقة للحفظ');
     await savePack(rec.book,rec.x,pack);
     if(!await validRow(rec.book,rec.x,await getRow(rec.book.type,rec.x.s)))fail('تعذر التأكد من السورة بعد الحفظ');
     converted++;
   }
   if(typeof opts.checkpoint==='function')await opts.checkpoint(k,rec.book.type,rec.x.s);
   doneKeys.add(k);advance(q,rec.x);remember(rec.book,q);doneBytes+=rec.x.size;checked++;
   const view=progressState(q,{running:true,state:{phase:'import',inventoryKnown:true,currentSurah:rec.x.s,checkedSurahs:checked,checkedTotal:count},scope:'book'});stagedBookViews.set(rec.book.type,view);
   if(Date.now()-lastEmit>=300||q.verifiedSurahs===114){lastEmit=Date.now();try{w.dispatchEvent(new CustomEvent('basair:p447-reference-progress',{detail:view}))}catch(_){}}
   try{progress?.({phase:'verify-save',type:rec.book.type,s:rec.x.s,done:doneBytes,total:bytes,doneSurahs:converted+duplicate,checkedSurahs:checked,totalSurahs:count,failed:errors.length,worker:verifier.worker})}catch(_){}
   if(checked%2===0)await new Promise(r=>w.setTimeout(r,0));
  }
  return {imported:converted,duplicate,failed:errors.length,errors,count,books:seen.size,types:[...seen.keys()].map(i=>incoming.books[i].type),bytes,complete:errors.length===0&&converted+duplicate===count};
 }finally{for(const [type,q] of views){stagedBookViews.delete(type);const b=local?.books.find(x=>x.type===type);if(b&&b.version===q.version&&b.sourceUrl===q.sourceUrl)remember(b,q);try{w.dispatchEvent(new CustomEvent('basair:p447-reference-progress',{detail:progressState(q,null)}))}catch(_){}}verifier.close();writeBusy=false}
}

function importBundle(file,progress){return importComplete(file,progress)}
w.__BASAIR_REFERENCE_CONTENT__=Object.freeze({status,download,pause,check,sources,getAyah,ensureSurah,importBundle,importStagedBundle});
})(window)
