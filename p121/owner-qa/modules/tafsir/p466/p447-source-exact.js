/* P466: lightweight local package status in native reader. */
/* P447: official Saadi live per-ayah path (QuranEnc retired 404); no bulk redistribution.
 * Tafsir-only source fidelity. No authored Tafsir prose, shared navigation,
 * Tilawa runtime, data, source endpoints, or existing approved cache writes changed.
 * V719 STEP104 hard-coded basair on surah cards; STEP5 appended Basair quick
 * summaries and fallback bodies even for other selected books. Guard both. */
((w,d)=>{
'use strict';if(w.__BASAIR_TAFSIR_SOURCE_EXACT_P434__)return;
const E=id=>d.getElementById(id),T=()=>w.__BASAIR_TAFSIR_STEP2__,B=()=>w.__BASAIR_TAFSIR_B258__,R=()=>E('tafsirReader'),H=()=>E('tafsirAyahs');
const names={basair:'تفسير بصائر القرآن',muyassar:'التفسير الميسر',saadi:'تفسير السعدي',ibn_kathir:'تفسير ابن كثير',baghawi:'تفسير البغوي',qurtubi:'تفسير القرطبي',jalalayn:'تفسير الجلالين',tahrir:'التحرير والتنوير',muharrar:'التفسير المحرر'};
const known=t=>t==='tahrir_tanwir'?'tahrir':Object.hasOwn(names,t)?t:'',active=()=>!!R()?.classList.contains('active'),index=()=>!!E('tafsirIndex')?.classList.contains('active'),scope=()=>active()||index()||!!E('v194T107LibraryCenter')?.classList.contains('show');
const stat={index:0,type:0,quick:0,fallback:0,stale:0,validated:0,mismatch:0},checked=new WeakMap();
let requested=null,lastReaderType='',readerObserver=null,sheetObserver=null,sheetBirth=null,sheetList=null,queued=false;
const state=()=>T()?.state?.()||{s:1,a:1,type:'basair'};
const selected=()=>known(T()?.__b258State?.type)||known(state().type)||requested?.type||'basair';
function open(s,a,type){const owner=w.__BASAIR_P436_SOURCE__;if(owner?.hasSource?.(type)&&(!known(type)||owner.isReferenceManaged?.(type)))return owner.openSource?.(Number(s)||1,Number(a)||1,type);const t=known(type);if(!t)return false;requested={s:Number(s)||1,a:Number(a)||1,type:t};return T()?.open?.(requested.s,requested.a,t)}
function pos(row){const st=state();return {s:Number(row.dataset.t5S||row.querySelector('[data-b258-source-open]')?.dataset.s||st.s),a:Number(row.dataset.t5A||row.dataset.t2ayah||row.querySelector('[data-b258-source-open]')?.dataset.a||st.a)}}
function rowType(row){return known(row.dataset.t5Type)||known(row.querySelector('[data-b258-source-open]')?.dataset.b258SourceOpen)||''}
function sourceLabel(t){return B()?.sourceMeta?.(t)?.name||names[t]}
function titleMatches(t,x){return [sourceLabel(t),T()?.packs?.[t]?.name,names[t]].filter(Boolean).some(v=>norm(v)===norm(x))}
function norm(x){return String(x??'').replace(/\s+/g,' ').trim()}
function clean(x){try{return norm(new DOMParser().parseFromString(String(x??''),'text/html').body.textContent)}catch(_){return norm(x)}}
const originKeys={muyassar:['arabic_moyassar'],saadi:['arabic_saadi','tafsir-book-3'],ibn_kathir:['ar-tafsir-ibn-kathir'],baghawi:['ar-tafsir-al-baghawi'],qurtubi:['ar-tafseer-al-qurtubi'],jalalayn:['ar-tafsir-al-jalalayn'],tahrir:['ar-tafseer-tahrir-al-tanwir']},resources={ibn_kathir:22,baghawi:27,qurtubi:23,jalalayn:523,tahrir:25};
function validRecord(record,type,s,a=null){
 if(!record||known(record.type)!==type||Number(record.s)!==Number(s)||!Array.isArray(record.ayahs)||record.fallback===true)return false;
 if(record.k&&record.k!==type+':'+s&&!(type==='tahrir'&&record.k==='tahrir_tanwir:'+s))return false;
 const src=norm(record.source),provider=norm(record.provider).toLowerCase();
 if(/^(?:تفسير\s+)?بصائر(?:\s|$)/.test(src)||/^(?:basair|fallback)$/.test(provider)||/بديل\s+(?:بصائر|تفسير بصائر)/.test(src))return false;
 const keys=originKeys[type]||[];
 for(const k of [record.sourceKey,record.slug])if(k&&keys.length&&!keys.includes(String(k)))return false;
 if(/^arabic_/.test(String(record.sourceRevision||''))&&!keys.includes(String(record.sourceRevision)))return false;
 if(provider==='quranenc'&&!['muyassar','saadi'].includes(type))return false;
 if(provider==='quranpedia'&&(type!=='saadi'||record.sourceKey!=='tafsir-book-3'||record.sourceRevision!=='quranpedia-live-v2-book-3'||record.sourceUrl!=='https://quranpedia.net/book/3'))return false;
 const upstream=String(record.upstream||'')+' '+String(record.sourceUrl||record.url||'');
 const id=upstream.match(/(?:resource\s+|\/resources\/tafsir\/)(\d+)/i);if(id&&resources[type]&&Number(id[1])!==resources[type])return false;
 const key=upstream.match(/(arabic_(?:moyassar|saadi)|ar-tafs(?:ee|i)r-[a-z-]+)/i);if(key&&keys.length&&!keys.includes(key[1]))return false;
 return a===null||typeof record.ayahs[a-1]==='string'&&!!norm(record.ayahs[a-1])
}
function readStored(type,s){return new Promise((ok,no)=>{const q=w.indexedDB.open('basair-tafsir-library-v2',1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('surahs'))q.result.createObjectStore('surahs',{keyPath:'k'})};q.onerror=()=>no(q.error);q.onsuccess=()=>{const db=q.result;try{const tx=db.transaction('surahs','readonly'),r=tx.objectStore('surahs').get(type+':'+s);r.onsuccess=()=>ok(r.result||null);r.onerror=()=>no(r.error);tx.oncomplete=tx.onabort=()=>db.close()}catch(e){db.close();no(e)}}})}
// Quranpedia official v2 online-use policy. Exact book 3, never a whole-book import.
const SAADI_ROOT='https://api.quranpedia.net/v2/ayahs/',SAADI_BOOK='https://quranpedia.net/book/3',SAADI_TITLE='تفسير السعدي · الموسوعة القرآنية';
const SAADI_N=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const saadiMemory=new Map(),saadiInflight=new Map();
const saadiPos=(s,a)=>Number.isInteger(s)&&s>=1&&s<=114&&Number.isInteger(a)&&a>=1&&a<=SAADI_N[s-1];
function saadiRead(s,a){const k=s+':'+a,z=saadiMemory.get(k);if(!z)return null;saadiMemory.delete(k);saadiMemory.set(k,z);return z}
function read(type,s,a=null){return type==='saadi'&&a!==null&&saadiRead(s,a)?Promise.resolve(saadiRead(s,a)):readStored(type,s)}
async function exactSaadi(s,a){s=Number(s);a=Number(a);if(!saadiPos(s,a))throw Error('invalid-ayah');
 const mem=saadiRead(s,a);if(mem)return {record:mem,cached:false,sourceLabel:SAADI_TITLE};
 const key=s+':'+a;if(saadiInflight.has(key))return saadiInflight.get(key);
 const p=(async()=>{
   const old=await readStored('saadi',s).catch(()=>null);if(validRecord(old,'saadi',s,a))return {record:old,cached:true,sourceLabel:old.source||SAADI_TITLE};
   if(w.navigator.onLine===false)throw Error('offline');
   const controller=new AbortController(),timer=w.setTimeout(()=>controller.abort(),20000);
   let j;try{const r=await w.fetch(SAADI_ROOT+s+':'+a+'?tafsirs=3',{credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal});
    if(!r.ok)throw Error('source-http-'+r.status);const length=Number(r.headers?.get('content-length')||0);if(length>2000000)throw Error('source-too-large');
    const buf=await r.text();if(buf.length>600000)throw Error('source-too-large');j=JSON.parse(buf);
   }finally{w.clearTimeout(timer)}
   const row=j?.data,m=j?.meta?.tafsirs,tafsirs=row?.tafsirs;
   if(row?.key!==key||row?.surah!==s||row?.ayah!==a||!Array.isArray(tafsirs)||tafsirs.length!==1||tafsirs[0]?.id!==3||tafsirs[0]?.language!=='ar'||tafsirs[0]?.direction!=='rtl'||!Array.isArray(m)||m.length!==1||m[0]?.id!==3||!String(m[0]?.name_ar||'').includes('تيسير الكريم الرحمن')||!String(m[0]?.author_ar||'').includes('السعدي')||m[0]?.ayah_count!==6236||typeof tafsirs[0]?.text!=='string'||tafsirs[0].text.length>250000)throw Error('source-identity-mismatch');
   const text=clean(tafsirs[0].text);if(!text)throw Error('empty-source');
   const ayahs=new Array(SAADI_N[s-1]).fill('');ayahs[a-1]=text;const rec={k:'saadi:'+s,type:'saadi',s,source:SAADI_TITLE,sourceKey:'tafsir-book-3',provider:'Quranpedia',sourceRevision:'quranpedia-live-v2-book-3',sourceUrl:SAADI_BOOK,upstream:SAADI_ROOT+s+':'+a+'?tafsirs=3',ayahs};
   // Memory-only because this is on-demand reading, not an approved offline distribution pack.
   saadiMemory.set(key,rec);while(saadiMemory.size>24)saadiMemory.delete(saadiMemory.keys().next().value);
   return {record:rec,cached:false,sourceLabel:SAADI_TITLE};
 })().finally(()=>saadiInflight.delete(key));saadiInflight.set(key,p);return p;
}
function pending(type,s,a,reason){
 const section=d.createElement('section');section.className='v194T2Field pending p434SourceUnavailable';section.dataset.p434Source=type;
 const title=d.createElement('div');title.className='v194T2FieldTitle';const b=d.createElement('b');b.textContent=sourceLabel(type);const sub=d.createElement('small');sub.textContent=type==='muharrar'?'المصدر الرسمي':reason==='checking'?'جارٍ جلب الآية':reason==='offline'?'دون اتصال بالإنترنت':'تعذر جلب الآية';title.append(b,sub);
 const msg=d.createElement('p');msg.textContent=type==='muharrar'?'تُفتح مادة هذا التفسير من المصدر الرسمي؛ لا يوجد نص محلي مثبت داخل التطبيق.':reason==='checking'?'جارٍ جلب تفسير الآية من المصدر المحدد…':reason==='offline'?'هذه الآية غير محفوظة. اتصل بالإنترنت ثم أعد المحاولة.':'تعذر جلب مادة هذا التفسير الآن؛ أعد المحاولة أو افتح المصدر مباشرة.';
 section.append(title,msg);
 if(type!=='muharrar'&&reason!=='checking'){const retry=d.createElement('button');retry.type='button';retry.className='b258Retry';retry.dataset.p442Retry=type;retry.dataset.s=s;retry.dataset.a=a;retry.textContent='إعادة المحاولة';section.append(retry)}
 return section;
}
function sourceLink(type,s,a){if(type==='saadi'){const el=d.createElement('a');el.className='b258SourceLine';el.href='https://quranpedia.net/surah/'+s+'/'+a+'/book/3';el.target='_blank';el.rel='noopener noreferrer';const span=d.createElement('span');span.textContent='المصدر المرجعي: تفسير السعدي · الموسوعة القرآنية';const badge=d.createElement('em');badge.textContent='فتح المصدر ↗';el.append(span,badge);return el}const u=B()?.sourceUrl?.(type,s,a),el=d.createElement(u?'button':'div');el.className='b258SourceLine';if(u){el.type='button';el.dataset.b258SourceOpen=type;el.dataset.s=s;el.dataset.a=a}const span=d.createElement('span');span.textContent='المصدر المرجعي: '+sourceLabel(type)+' · '+(B()?.sourceMeta?.(type)?.authority||'');const badge=d.createElement('em');badge.textContent=u?'فتح المصدر ↗':'المصدر المرجعي';el.append(span,badge);return el}
function unavailable(row,type,s,a,why){const body=row.querySelector('.v194T2Body');if(!body)return;body.replaceChildren(pending(type,s,a,why),sourceLink(type,s,a));row.dataset.p434SourceStatus='unavailable';row.dataset.t5Type=type;checked.set(row,{body,status:'unavailable'});if(type==='muharrar')row.classList.add('v194T108Muharrar')}
function resolveLegacyNext(row,type,s,a){
 const body=row.querySelector('.v194T2Body');if(!body||type==='muharrar'){unavailable(row,type,s,a,'official');return}
 // STEP5's older getPack only knows the previous ayah. Retry the exact new
 // ayah through the existing approved per-ayah B258 route, never another book.
 const marker=pending(type,s,a,'checking');body.replaceChildren(marker,sourceLink(type,s,a));row.dataset.p434SourceStatus='checking';row.dataset.t5Type=type;checked.set(row,{body,status:'checking'});
 Promise.resolve().then(()=>B()?.ensureAyah?.(type,s,a)).then(x=>{
  if(!row.isConnected||!active()||selected()!==type||!marker.isConnected||R()?.dataset.p436Expanded==='1')return;
  const r=x?.record||x;if(!validRecord(r,type,s,a))throw Error('source-identity-mismatch');
  const field=d.createElement('section');field.className='v194T2Field external';const title=d.createElement('div');title.className='v194T2FieldTitle';const b=d.createElement('b');b.textContent=sourceLabel(type);const meta=d.createElement('small');meta.textContent=x?.cached?'محفوظ محليًا':'تم تحميل الآية المحددة';title.append(b,meta);const text=d.createElement('p');text.textContent=clean(r.ayahs[a-1]);field.append(title,text);marker.replaceWith(field);row.dataset.p434SourceStatus='verified-source';checked.set(row,{field,status:'verified-source'});stat.validated++;
 }).catch(()=>{if(row.isConnected&&active()&&selected()===type&&marker.isConnected)unavailable(row,type,s,a,w.navigator.onLine===false?'offline':'missing')})
}
function validateExternal(row,body,field,type,s,a){
 if(checked.get(row)?.field===field)return;checked.set(row,{field,status:'checking'});
 const text=field.querySelector('p')?.textContent||'';
 // Do not leave potentially mismatched content in a hidden node: detach
 // it until its source/position/text match the actual cached record.
 const marker=pending(type,s,a,'checking');field.replaceWith(marker);row.dataset.p434SourceStatus='checking';
 read(type,s,a).then(record=>{
  if(!row.isConnected||!active()||selected()!==type||!marker.isConnected||R()?.dataset.p436Expanded==='1')return;
  if(validRecord(record,type,s,a)&&clean(record.ayahs[a-1])===clean(text)){
   marker.replaceWith(field);row.dataset.p434SourceStatus='verified-source';checked.set(row,{field,status:'verified-source'});stat.validated++;
  }else{stat.mismatch++;unavailable(row,type,s,a,'mismatch')}
 }).catch(()=>{if(row.isConnected&&active()&&selected()===type&&marker.isConnected){stat.mismatch++;unavailable(row,type,s,a,'mismatch')}})
}
function guard(){
 if(!active()||R()?.dataset.p436Expanded==='1')return;const host=H();if(!host)return;const type=selected();if(lastReaderType&&lastReaderType!==type){try{w.__BASAIR_TAFSIR_NATIQ_P132__?.stop?.('source-change',true)}catch(_){}}if(lastReaderType!==type){packageKey='';packageState=null;packageStamp++}lastReaderType=type;
 for(const row of [...host.querySelectorAll('.v194T2Ayah')]){
  const t=rowType(row),p=pos(row);
  if(t&&t!==type){row.remove();stat.stale++;continue}
  if(type==='basair')continue;
  // Legacy STEP5 unconditionally injects the project's summary even when
  // the selected book is different. Never keep it in the DOM for that row.
  for(const node of row.querySelectorAll('.v194T5Quick')){node.remove();stat.quick++}
  const body=row.querySelector('.v194T2Body');if(!body)continue;
  if(row.querySelector('.v194T5Fallback')){for(const node of row.querySelectorAll('.v194T5Fallback'))node.remove();stat.fallback++;resolveLegacyNext(row,type,p.s,p.a);continue}
  const fields=[...body.querySelectorAll('.v194T2Field')],wrong=fields.some(f=>f.matches('.meaning,.bayan,.tadabbur,.knowledge,.summary')||/بصائر/.test(f.querySelector('.v194T2FieldTitle b')?.textContent||''));
  if(wrong){stat.fallback++;unavailable(row,type,p.s,p.a,'fallback');continue}
  if(type==='muharrar'){
   if(!row.classList.contains('v194T108Muharrar'))row.classList.add('v194T108Muharrar');if(!row.querySelector('.p434SourceUnavailable'))unavailable(row,type,p.s,p.a,'official');continue
  }
  const ext=fields.find(f=>f.classList.contains('external'));
  if(ext){
   const title=norm(ext.querySelector('.v194T2FieldTitle b')?.textContent);
   if(!titleMatches(type,title)){stat.mismatch++;unavailable(row,type,p.s,p.a,'mismatch');continue}
   validateExternal(row,body,ext,type,p.s,p.a);
  }else if(!checked.has(row)||row.querySelector('[data-p442-load],.b258AyahLoading')||(type==='saadi'&&checked.get(row)?.status==='verified-source'&&!body.querySelector('.v194T2Field.external'))){resolveLegacyNext(row,type,p.s,p.a)}
 }
 sourceAction(type);
}
const O=()=>w.__BASAIR_P434_TAFSIR_OFFLINE__,F=()=>w.__BASAIR_REFERENCE_CONTENT__;
let packageKey='',packageStamp=0,packageBusy=false,packageState=null;
function sourceAction(type){
 const host=H(),row=host?.querySelector('.v194T2Ayah'),body=row?.querySelector('.v194T2Body');if(!body||type==='basair')return;
 for(const old of host.querySelectorAll('.p442SourcePackage'))if(old.parentNode!==body||old.dataset.type!==type)old.remove();
 let box=body.querySelector('.p442SourcePackage');
 if(!box){box=d.createElement('div');box.className='p442SourcePackage';box.dataset.type=type;box.hidden=true;const b=d.createElement('button');b.type='button';b.textContent='تنزيل التفسير';const st=d.createElement('small');st.setAttribute('role','status');box.append(b,st);body.append(box);b.onclick=async()=>{
   if(packageBusy||selected()!==type)return;packageBusy=true;b.disabled=true;st.textContent='جارٍ تنزيل الحزمة الموثقة…';
   try{let ok;if(type==='muyassar')ok=await O()?.downloadMuyassar?.();else{const api=F(),q=await api?.status?.(type);if(q?.available!==true||typeof api?.download!=='function')throw Error('not-available');ok=await api.download(type)}if(box.isConnected)st.textContent=ok?'اكتمل تنزيل الحزمة':'تم حفظ المتاح؛ يمكن استكمال التنزيل';}
   catch(_){if(box.isConnected)st.textContent='تعذر التنزيل؛ أعد المحاولة'}finally{packageBusy=false;packageKey='';queue()}
 }}
 if(packageKey===type&&packageState){applyPackage(box,packageState);return}
 if(packageKey===type)return;packageKey=type;packageState=null;const stamp=++packageStamp;
 Promise.resolve(type==='muyassar'&&O()?.packageBytes?O().status().then(q=>({available:true,loaded:q.muyassar?.verifiedSurahs===114,busy:q.muyassar?.running||q.muyassar?.importing})):(F()?.localStatus?F().localStatus(type,false):F()?.status?.(type))).then(q=>{
  if(stamp!==packageStamp||selected()!==type)return;packageState=q||{available:false};const cur=H()?.querySelector('.p442SourcePackage[data-type="'+type+'"]');if(cur)applyPackage(cur,packageState)
 }).catch(()=>{if(stamp===packageStamp){packageState={available:false};if(box.isConnected)box.hidden=true}})
}
function applyPackage(box,q){const b=box.querySelector('button'),enabled=q.available===true&&(box.dataset.type==='muyassar'?typeof O()?.downloadMuyassar==='function':typeof F()?.download==='function');box.hidden=!enabled;if(!enabled)return;const loaded=q.loaded===true||q.inventoryKnown!==false&&q.verifiedSurahs===114,busy=q.busy===true||q.running===true;b.disabled=!!(loaded||busy||packageBusy);const label=loaded?'التفسير محفوظ بالكامل':busy||packageBusy?'جارٍ تنزيل التفسير':'تنزيل التفسير';if(b.textContent!==label)b.textContent=label;}
function rowRetry(e){const btn=e.target?.closest?.('[data-p442-retry]');if(!btn||!active())return;const row=btn.closest('.v194T2Ayah'),type=btn.dataset.p442Retry;if(!row||type!==selected())return;e.preventDefault();e.stopImmediatePropagation();const p=pos(row);resolveLegacyNext(row,type,p.s,p.a);}
function queue(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;guard()})}
function cardClick(e){
 const card=e.target?.closest?.('#tafsirIndex [data-t104-surah]');
 if(!card||!index())return;
 const type=known(E('bqTf117Type')?.value)||known(E('v194T2IndexType')?.value)||known(state().type)||'basair',s=Number(card.getAttribute('data-t104-surah'));
 if(!s||s<1||s>114)return;
 e.preventDefault();e.stopImmediatePropagation();stat.index++;
 // STEP104 previously forced 'basair' regardless of the selected type.
 open(s,1,type);
}
function bindTypeSheet(){
 const list=E('basairTafsirB233TypeList');if(!list)return;
 for(const button of list.querySelectorAll('[data-b233-type]')){
  const type=known(button.getAttribute('data-b233-type'));if(!type)continue;
  button.removeAttribute('data-b233-type');button.dataset.p434Type=type;
  button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();
   if(!scope())return;const st=state(),sheet=E('basairTafsirB233TypeSheet');sheet?.classList.remove('show');sheet?.setAttribute('aria-hidden','true');const n=E('basairTafsirB233TypeNotice');if(n)n.hidden=true;
   stat.type++;open(st.s,st.a,type)
  })
 }
 w.__BASAIR_P436_SOURCE__?.mountReferenceTypeSheet?.(list);
 if(sheetList!==list){sheetObserver?.disconnect();sheetList=list;sheetObserver=new MutationObserver(bindTypeSheet);sheetObserver.observe(list,{childList:true})}
}
function wrapSourceApis(){
 const t=T(),b=B();if(!t||!b)return false;
 if(typeof t.getPack==='function'&&!t.getPack.__p434ExactSource){const prior=t.getPack;const fn=async function(type,s,net){const k=known(type);let r;if(k==='saadi'&&net!==false){const a=Math.min(SAADI_N[Number(s)-1]||1,Math.max(1,Number(state()?.a)||1));r=(await exactSaadi(s,a)).record}else r=await prior.apply(this,arguments);const owner=w.__BASAIR_P436_SOURCE__;if(r?.p446Reference){if(!owner?.validReferencePack?.(r,type,s,null))throw Error('source-identity-mismatch')}else if(scope()&&k&&k!=='basair'&&r&&!validRecord(r,k,s))throw Error('source-identity-mismatch');return r};fn.__p434ExactSource=true;t.getPack=fn}
 if(typeof b.ensureAyah==='function'&&!b.ensureAyah.__p434ExactSource){const prior=b.ensureAyah;const fn=async function(type,s,a){const k=known(type),x=k==='saadi'?await exactSaadi(s,a):await prior.apply(this,arguments),r=x?.record||x,owner=w.__BASAIR_P436_SOURCE__;if(r?.p446Reference){if(!owner?.validReferencePack?.(r,type,s,a))throw Error('source-identity-mismatch')}else if(active()&&k&&k!=='basair'&&!validRecord(r,k,s,a))throw Error('source-identity-mismatch');return x};fn.__p434ExactSource=true;b.ensureAyah=fn}
 return true
}
function boot(){
 w.addEventListener('click',cardClick,true);w.addEventListener('click',rowRetry,true);wrapSourceApis();bindTypeSheet();
 if(!sheetList&&d.body){sheetBirth=new MutationObserver(()=>{if(E('basairTafsirB233TypeList')){sheetBirth.disconnect();sheetBirth=null;bindTypeSheet()}});sheetBirth.observe(d.body,{childList:true})}
 const r=R();if(r){readerObserver=new MutationObserver(queue);readerObserver.observe(r,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-t5-type']});queue()}
}
w.__BASAIR_TAFSIR_SOURCE_EXACT_P434__=Object.freeze({status:()=>({...stat,selected:selected()}),guard,resolveRows:guard,validate:validRecord,open});
const css=d.createElement('style');css.textContent='#tafsirReader .p442SourcePackage:not([hidden]){display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:5px 0}#tafsirReader .p442SourcePackage[hidden]{display:none!important}#tafsirReader .p442SourcePackage button,#tafsirReader .b258Retry{font:700 12px/1.4 Tahoma,Arial,sans-serif;border:1px solid var(--line);border-radius:7px;background:var(--paper);color:var(--ink);padding:6px 10px;min-height:32px}#tafsirReader .p442SourcePackage small{color:var(--muted);font-size:11px}';(d.head||d.documentElement).append(css);
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window,document);
