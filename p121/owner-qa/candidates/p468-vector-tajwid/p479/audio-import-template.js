/* P479 — licensed chapter audio, independent durable user-content store.
 * Untimed recordings are not silently mapped to native reciters/page/ayah clocks. */
((w,d)=>{
'use strict';if(w.__BASAIR_P479_AUDIO__)return;
const PINS=__PINNED_AUDIO_ENTRIES__,PIN=new Map(PINS.map(x=>[x.surah,x])),DB='BasairAudioImportP479',STORE='chapters',RECEIPTS='receipts',MAGIC='BQAUCH01',reciter='aaqib-azeez';
const names={1:'الفاتحة',112:'الإخلاص',113:'الفلق',114:'الناس'};
const fail=m=>{throw Error(m)},sha=async a=>Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',a)),x=>x.toString(16).padStart(2,'0')).join('');
const keys=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(y=>Object.hasOwn(x,y)),same=(a,b)=>keys(a,Object.keys(b))&&Object.keys(b).every(k=>a[k]===b[k]);
let opening=null,job=null,player=null,objectURL=null,owner=null,rendering=null;
const key=q=>reciter+':'+q.surah+':'+q.sha256;
function open(){if(opening)return opening;opening=new Promise((ok,no)=>{const r=w.indexedDB.open(DB,1);r.onupgradeneeded=()=>{for(const k of [STORE,RECEIPTS])if(!r.result.objectStoreNames.contains(k))r.result.createObjectStore(k,{keyPath:'id'})};r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>{db.close();opening=null};ok(db)};r.onerror=r.onblocked=()=>{opening=null;no(r.error||Error('تعذّر قراءة الحزم الصوتية'))}});return opening}
async function tx(stores,mode,fn){const db=await open();return new Promise((ok,no)=>{let t;try{t=db.transaction(stores,mode,{durability:'strict'})}catch(_){t=db.transaction(stores,mode)}let result;try{fn(t,v=>result=v)}catch(e){try{t.abort()}catch(_){}no(e);return}t.oncomplete=()=>ok(result);t.onerror=t.onabort=()=>no(t.error||Error('تعذّر حفظ الصوت'))})}
const get=(store,id)=>tx([store],'readonly',(t,set)=>{const r=t.objectStore(store).get(id);r.onsuccess=()=>set(r.result)});
async function inspect(f){
 if(!f||typeof f.slice!=='function'||!Number.isSafeInteger(f.size)||f.size<13||f.size>64*1024*1024)fail('حجم الحزمة الصوتية غير صالح');
 const head=await f.slice(0,12).arrayBuffer();if(new TextDecoder().decode(head.slice(0,8))!==MAGIC)fail('نوع ملف صوتي غير معروف');
 const n=new DataView(head).getUint32(8,true);if(n<16||n>65536||12+n>=f.size)fail('فهرس صوتي غير صالح');
 const j=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await f.slice(12,12+n).arrayBuffer()));
 if(!keys(j,['schema','reciter','riwayah','encoding','kind','entries'])||j.schema!=='basair-audio-chapters-v1'||j.reciter!==reciter||j.riwayah!=='hafs-an-asim'||j.encoding!=='mp3-mono-64kbps-44100'||j.kind!=='chapter'||!Array.isArray(j.entries)||j.entries.length<1||j.entries.length>PIN.size)fail('هوية صوتية غير معتمدة');
 let at=12+n;const seen=new Set(),rows=[];
 for(const e of j.entries){
  const pin=PIN.get(e?.surah);if(!pin||!same(e,pin)||seen.has(e.surah))fail('سورة أو ترخيص أو بصمة غير معتمدة');seen.add(e.surah);
  if(at+e.size>f.size)fail('ملف ناقص');const b=f.slice(at,at+e.size,'audio/mpeg');if(b.size!==e.size||await sha(await b.arrayBuffer())!==e.sha256)fail('رفض بصمة الصوت');
  rows.push({id:key(e),...pin,blob:b});at+=e.size
 }
 if(at!==f.size)fail('بيانات زائدة في الحزمة الصوتية');
 return rows
}
async function valid(row,pin){return row?.id===key(pin)&&row.blob instanceof w.Blob&&row.blob.size===pin.size&&row.sha256===pin.sha256&&await sha(await row.blob.arrayBuffer())===pin.sha256}
async function audit(proof){if(!proof?.verified||proof.section!=='audio'||!Array.isArray(proof.keys)||!proof.keys.length)return false;const r=await get(RECEIPTS,proof.id);if(!r||JSON.stringify(r.keys)!==JSON.stringify(proof.keys))return false;
 for(const k of r.keys){const pin=PINS.find(q=>key(q)===k);if(!pin||!await valid(await get(STORE,k),pin))return false}return true}
async function install(f,progress){
 if(job)fail('جارٍ استيراد صوت آخر');
 job=(async()=>{
  const rows=await inspect(f),ids=rows.map(x=>x.id).sort(),id='pack:'+await sha(new TextEncoder().encode(JSON.stringify(ids)));
  let missing=0;const prior=[];for(const row of rows){const old=await get(STORE,row.id);const okay=old&&await valid(old,PIN.get(row.surah));if(!okay){missing++;prior.push(row)}}
  progress?.({phase:'save',type:'audio',done:rows.length-missing,total:rows.length});
  await tx([STORE,RECEIPTS],'readwrite',t=>{const s=t.objectStore(STORE);for(const row of prior)s.put(row);t.objectStore(RECEIPTS).put({id,keys:ids,at:Date.now()})});
  const proof={verified:true,section:'audio',id,keys:ids,already:!missing,chapters:rows.length};
  if(!await audit(proof))fail('تعذر التأكد من الحفظ الصوتي');
  progress?.({phase:'readback',type:'audio',done:rows.length,total:rows.length});
  try{w.dispatchEvent(new Event('basair-package-import-committed'))}catch(_){}void refresh();return proof
 })();try{return await job}finally{job=null}
}
async function status(){const rows=[];for(const pin of PINS){const r=await get(STORE,key(pin));if(r?.blob instanceof w.Blob&&r.blob.size===pin.size&&r.sha256===pin.sha256)rows.push({surah:pin.surah,name:names[pin.surah],size:pin.size,durationMs:pin.durationMs,source:pin.source,verifiedOnUse:true})}return {reciter:'عاقب عزيز',kind:'chapter',riwayah:'حفص عن عاصم',available:rows.length,expected:PIN.size,rows,bytes:rows.reduce((n,x)=>n+x.size,0)}}
async function blobFor(s){const p=PIN.get(s);if(!p)return null;const r=await get(STORE,key(p));return await valid(r,p)?r.blob:null}
function stop(){if(player){player.pause();player.removeAttribute('src');player.load()}if(objectURL){w.URL.revokeObjectURL(objectURL);objectURL=null}}
function node(tag,txt){const x=d.createElement(tag);if(txt)x.textContent=txt;return x}
function mount(){
 const root=d.getElementById('p459AudioBody');if(!root||owner?.isConnected)return false;stop();
 owner=node('section');owner.id='p479AudioLibrary';owner.dir='rtl';owner.append(node('b','تلاوات مستوردة · استماع للسورة'),node('p','عاقب عزيز · حفص · استماع للسورة كاملة، دون توقيت آيات معتمد'));
 const list=node('div');list.id='p479AudioRows';owner.append(list);
 player=node('audio');player.controls=true;player.preload='none';player.style.width='100%';owner.append(player);root.append(owner);
 void refresh();return true
}
async function refresh(){if(!owner?.isConnected||rendering)return rendering;
 rendering=(async()=>{const s=await status(),list=d.getElementById('p479AudioRows');if(!list)return;list.replaceChildren(node('p',s.available+' / '+s.expected+' سور موجودة على الجهاز'));
  for(const r of s.rows){const b=node('button','استماع: '+r.name);b.type='button';b.onclick=async()=>{
   if(w.__BASAIR_B345_SEQUENCE__?.state?.running||w.__BASAIR_P213_FOLLOW__?.status?.()){w.toast?.('أوقف متابعة التلاوة الحالية أولًا');return}
   const clip=await blobFor(r.surah);if(!clip){w.toast?.('تعذر التحقق من التسجيل');return}stop();objectURL=w.URL.createObjectURL(clip);player.src=objectURL;player.playbackRate=1;player.play().catch(()=>{})
  };list.append(b)}
 })().catch(()=>{}).finally(()=>rendering=null);return rendering}
if(d?.addEventListener){w.addEventListener('basair-package-import-committed',()=>{mount();void refresh()});w.addEventListener('pagehide',stop)}
w.__BASAIR_P479_AUDIO__=Object.freeze({install,audit,status,blobFor,mount,refresh,stop,inspect});
 // Existing registered native coordinator remains authoritative; never run
 // two recitations when the user starts follow-reading during chapter playback.
 w.__BASAIR_P213_FOLLOW__?.onChange?.(e=>{if(e?.type==='start')stop()});
 const q=w.__BASAIR_TAFSIR_IMPORT_QUEUE__;
 if(q?.status?.().phase==='error'&&q.status().items?.some(x=>x.kind==='audio'&&String(x.error||'').includes('محرك الصوت المستورد غير جاهز')))void q.resume(true);

})(window,document);
