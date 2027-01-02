/* P466: local-first source selection and bounded neighboring reads. */
/* P449: avoid per-shard full status scans from the inactive reader during import. */
/* P436 source-safe 10-source picker. Retain legacy native 9-source state,
 * use independent authenticated expanded reader without invoking legacy fallback.
 * Install before P434's window card capture. No data migration or shared nav changes. */
((w,d)=>{'use strict';if(w.__BASAIR_P436_SOURCE__)return;
const X='basair-expanded',B='basair',KEY='basair:tafsir:p436:source-v1',NAMES={basair:'بصائر القرآن المختصر','basair-expanded':'بصائر القرآن الموسّع',muyassar:'التفسير الميسر',saadi:'تفسير السعدي',ibn_kathir:'تفسير ابن كثير',baghawi:'تفسير البغوي',qurtubi:'تفسير القرطبي',jalalayn:'تفسير الجلالين',tahrir:'التحرير والتنوير',muharrar:'التفسير المحرر'},TABS={ayah:'تفسير الآيات',surah_intro:'مقدمة السورة',surah_thread:'خيط السورة'},E=id=>d.getElementById(id),idx=()=>E('tafsirIndex')?.classList.contains('active'),reader=()=>E('tafsirReader')?.classList.contains('active'),scope=()=>idx()||reader(),T=()=>w.__BASAIR_TAFSIR_STEP2__,C=()=>w.__BASAIR_TAFSIR_CORE__,Q=()=>w.LOCAL_QURAN||C()?.q||[],state=()=>T()?.state?.()||{s:1,a:1,type:B},known=t=>Object.hasOwn(NAMES,t)&&t!==X,valid=(s,a)=>Number.isInteger(s)&&s>=1&&s<=114&&Number.isInteger(a)&&a>=1&&a<=Number(Q()[s-1]?.count||0);
const LEGACY=new Set(Object.keys(NAMES).filter(k=>k!==X)),Z='zubda',S='safwat_al_tafasir',PINS={shawkani:{label:'فتح القدير للشوكاني',provider:'Quranpedia',sourceKey:'tafsir-book-343',sourceUrl:'https://quranpedia.net/book/343'},tabari:{label:'جامع البيان للطبري',provider:'Quranpedia',sourceKey:'tafsir-book-4',sourceUrl:'https://quranpedia.net/book/4'},ibn_atiyya:{label:'المحرر الوجيز لابن عطية',provider:'Quranpedia',sourceKey:'tafsir-book-350',sourceUrl:'https://quranpedia.net/book/350'},wahidi_wajiz:{label:'الوجيز للواحدي',provider:'Quranpedia',sourceKey:'tafsir-book-72',sourceUrl:'https://quranpedia.net/book/72'},nasafi:{label:'مدارك التنزيل للنسفي',provider:'Quranpedia',sourceKey:'tafsir-book-26',sourceUrl:'https://quranpedia.net/book/26'}};
for(const [k,v] of Object.entries(PINS))if(k!=='wahidi_wajiz')NAMES[k]=v.label;NAMES[Z]='زبدة التفسير';NAMES[S]='صفوة التفاسير - محمد علي الصابوني';
const F=()=>w.__BASAIR_REFERENCE_CONTENT__,REFS=new Map(),refAvailable=t=>t!==Z&&t!==S&&REFS.get(t)?.available===true,managed=t=>t===X||t===Z||refAvailable(t),newOnly=t=>t!==X&&!LEGACY.has(t),selectable=t=>t===X||t===Z||LEGACY.has(t)||refAvailable(t),label=t=>NAMES[t]||t;
let refJob=null,refChecked=0,refReady=false,managedType=X;
let refRemoteAt=0,refRemoteJob=false,sourceIntent=0;
function checkRefsLater(){
 if(refRemoteJob||Date.now()-refRemoteAt<300000||w.navigator.onLine===false||!scope()||d.hidden)return;
 refRemoteJob=true;refRemoteAt=Date.now();
 const start=()=>{if(!scope()||d.hidden){refRemoteJob=false;refRemoteAt=0;return}
  Promise.resolve(F()?.sources?.()).then(()=>refreshRefs(true),()=>{}).finally(()=>{refRemoteJob=false})};
 if(w.requestIdleCallback)w.requestIdleCallback(start,{timeout:1500});else w.setTimeout(start,600);
}
function safeSource(x){
 if(!x||typeof x.type!=='string'||!(/^[a-z][a-z0-9_]{1,55}$/).test(x.type)||x.type===X||x.type===B||x.type==='muyassar'||(x.type===Z||x.type===S)||typeof x.label!=='string'||!x.label.trim()||x.label.length>100||typeof x.provider!=='string'||typeof x.sourceKey!=='string'||!x.sourceKey||typeof x.sourceUrl!=='string')return null;
 let u;try{u=new URL(x.sourceUrl)}catch(_){return null}if(u.protocol!=='https:'||u.username||u.password)return null;
 const pin=PINS[x.type];if(pin&&(x.provider!==pin.provider||x.sourceKey!==pin.sourceKey||x.sourceUrl!==pin.sourceUrl))return null;
 const available=x.available===true&&typeof x.version==='string'&&!!x.version.trim()&&typeof x.license==='string'&&!!x.license.trim()&&typeof x.attribution==='string'&&!!x.attribution.trim();
 return {type:x.type,label:pin?.label||x.label,catalogLabel:x.label,provider:x.provider,sourceKey:x.sourceKey,sourceUrl:x.sourceUrl,available,version:available?x.version:null,license:available?x.license:null,attribution:available?x.attribution:null}
}
async function refreshRefs(force=false){
 if(refJob)return refJob;if(!F()?.sources)return;if(!force&&refReady&&Date.now()-refChecked<30000)return;
 refChecked=Date.now();refJob=(async()=>{try{const records=await F().sources({localOnly:true});if(!Array.isArray(records))return;const next=new Map();for(const value of records){const x=safeSource(value);if(!x||next.has(x.type))continue;if(x.type==='wahidi_wajiz'&&!x.available){delete NAMES[x.type];continue}next.set(x.type,x);if(!LEGACY.has(x.type))NAMES[x.type]=x.label}
 for(const k of REFS.keys())if(!next.has(k)&&!LEGACY.has(k)&&!Object.hasOwn(PINS,k))delete NAMES[k];
 const before=expanded&&managedType!==X?REFS.get(managedType):null;REFS.clear();for(const x of next.values())REFS.set(x.type,x);refReady=true;
 if(before&&expanded&&managedType!==X){const after=REFS.get(managedType);if(!after||after.available!==before.available||after.version!==before.version||after.provider!==before.provider||after.sourceKey!==before.sourceKey){refReads.clear();jobStates.delete(managedType);for(const r of E('tafsirAyahs')?.querySelectorAll('.v194T2Ayah[data-t5-type="'+managedType+'"]')||[])renderReferenceRow(r,{s:Number(r.dataset.t5S),a:Number(r.dataset.t5A),type:managedType})}}
 schedule();mountReferenceTypeSheet(E('basairTafsirB233TypeList'));checkRefsLater();}catch(_){/* retain the last genuinely verified catalogue view */}})();
 try{return await refJob}finally{refJob=null}
}
function unavailableLabel(t){return t===S?'إذن الاستخدام قيد التحقق':t===Z?'حقوق التوزيع غير مؤكدة':'غير متاح للتنزيل'}
function optionLabel(t){return label(t)+(t===Z?' · قراءة من المصدر':!selectable(t)?' · '+unavailableLabel(t):'')}
function unavailableToast(t){C()?.toast?.(label(t)+' · '+unavailableLabel(t));return false}
let saved={type:B,s:1,a:1,section:'ayah',revision:null,expanded:false};try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&typeof q.type==='string'&&(/^[a-z][a-z0-9_-]{1,55}$/).test(q.type)){if(!Object.hasOwn(NAMES,q.type))NAMES[q.type]='المصدر المحفوظ';saved={...saved,...q}}}catch(_){}
if(!Object.hasOwn(TABS,saved.section))saved.section='ayah';let selected=saved.type,expanded=false,token=0,queued=false,viewObs,bodyObs,prepared=false,position={s:Number(saved.s)||1,a:Number(saved.a)||1,section:saved.section,revision:saved.revision??null};
function save(){try{localStorage.setItem(KEY,JSON.stringify({type:selected,...position,expanded}))}catch(_){}}
function node(tag,id,txt){const n=d.createElement(tag);if(id)n.id=id;if(txt!==undefined)n.textContent=txt;return n}
function button(id,txt,fn){const b=node('button',id,txt);b.type='button';b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn()});return b}
function options(select){const wanted=Object.keys(NAMES);if(select.options.length!==wanted.length||wanted.some((k,i)=>select.options[i]?.value!==k||select.options[i]?.textContent!==optionLabel(k)||select.options[i]?.disabled===selectable(k))){select.replaceChildren(...wanted.map(k=>{const o=node('option',null,optionLabel(k));o.value=k;o.disabled=!selectable(k);return o}))}select.value=Object.hasOwn(NAMES,selected)?selected:B}
function attr(el,name,value){if(el?.getAttribute(name)!==String(value))el?.setAttribute(name,String(value))}
function labelNative(select){const o=select?.querySelector('option[value="basair"]');if(o&&o.textContent!==NAMES.basair)o.textContent=NAMES.basair}
function current(){let q=state();const s=Number(q.s||q.surah),a=Number(q.a||q.ayah);return valid(s,a)?{s,a}:valid(position.s,position.a)?{s:position.s,a:position.a}:{s:1,a:1}}
function stopSpeech(){try{w.__BASAIR_TAFSIR_NATIQ_P132__?.stop?.('source-change',true);w.__BASAIR_P435_NARRATOR__?.stop?.()}catch(_){}}
function choose(type,from){
 ++sourceIntent;
 if(!Object.hasOwn(NAMES,type)||!selectable(type)){syncPickers();return unavailableToast(type)}
 // A direct reader/resume can precede the local signed catalogue index. A
 // legacy-named source may actually be a locally installed reference book:
 // resolve metadata before committing its old network-only route.
 if(reader()&&!refReady&&type!==B&&type!==X&&type!==Z&&F()?.sources){
  const at=current();void openSource(at.s,at.a,type);return true;
 }
 if(managed(type)){
  const at=current();if(reader())return openManaged(at.s,at.a,type,type===X&&managedType===X?position.section:'ayah');
  selected=type;save();syncPickers();if(type===X)prime(position.s,position.a);else void referenceAyah(type,position.s,position.a);return true;
 }
 const at=expanded?{s:position.s,a:position.a}:current();
 if(expanded)leaveExpanded();selected=type;save();
 if(reader()){syncIdentity();T()?.open?.(at.s,at.a,type);}
 else if(idx()){const native=E('bqTf117Type');if(native){native.value=type;native.dispatchEvent(new Event('change',{bubbles:true}))}}
 schedule();return true;
}
function selector(id,from){
 const x=node('select',id);x.setAttribute('aria-label','نوع التفسير');options(x);x.addEventListener('change',e=>{e.stopPropagation();choose(x.value,from)});return x;
}
let primedIndex='';
function mountIndex(){
 void refreshRefs(); if(selected===X&&primedIndex!==position.s+':'+position.a){primedIndex=position.s+':'+position.a;prime(position.s,position.a)}
 const native=E('bqTf117Type'),card=native?.closest('.bq-tf117-type');if(!card)return;
 labelNative(native);attr(card,'data-p436-source-card','1');attr(native,'aria-hidden','true');if(native.tabIndex!==-1)native.tabIndex=-1;
 let x=E('p436IndexType');if(!x||x.parentElement!==card){x?.remove();x=selector('p436IndexType','index');card.append(x)}
 let visual=E('p436IndexVisual');if(!visual||visual.parentElement!==card){visual?.remove();E('p436IndexTypeLabel')?.remove();visual=node('span','p436IndexVisual');visual.setAttribute('aria-hidden','true');visual.append(node('span','p436IndexTypeCaption','نوع التفسير'),node('span','p436IndexTypeLabel'));card.append(visual)}
 // Native labels/mirrors remain mounted for their controllers, but must not
 // reserve any vertical layout. P175/P118 have higher-specificity legacy rules.
 for(const n of card.children){if(n!==x&&n!==visual&&n.style.getPropertyValue('display')!=='none')n.style.setProperty('display','none','important')}
 const mirror=E('p436IndexTypeLabel'),shown=(selected===B||selected===X)?label(selected).replace('بصائر القرآن ','بصائر القرآن\n'):optionLabel(selected);options(x);if(mirror.textContent!==shown)mirror.textContent=shown;
}
function mountReader(){
 void refreshRefs(); // local verified catalogue first, also for direct/resume entry
 const native=E('v194T2ReaderType');if(!native)return;labelNative(native);attr(native,'aria-hidden','true');if(native.tabIndex!==-1)native.tabIndex=-1;
 const host=native.closest('label')||native.parentElement;if(!host)return;attr(host,'data-p436-reader-source','1');
 let x=E('p436ReaderType');if(!x||x.parentElement!==host){x?.remove();x=selector('p436ReaderType','reader');host.append(x)}options(x);
 // Keep the existing concise three tabs and their genuine STEP104 routes.
 const tabs=E('basairTafsirPrimaryTabs');if(tabs){const type=expanded?managedType:known(state()?.type)?state().type:selected;attr(tabs,'data-p436-source',type);if(type!==B&&type!==X&&w.__BASAIR_TAFSIR_UI_REORG_V2__?.status?.().tab!=='tafsir')w.__BASAIR_TAFSIR_UI_REORG_V2__?.tab?.('tafsir',false);for(const [k,title] of [['tafsir',TABS.ayah],['intro',TABS.surah_intro],['thread',TABS.surah_thread]]){const b=tabs.querySelector('[data-basair-main-tab="'+k+'"]');if(b&&b.textContent.trim()!==title)b.textContent=title}}
}
function syncIdentity(){if(d.body?.dataset.p436Grammar==='1')return;const h=E('basairTafsirB231Identity'),b=h?.querySelector('b'),small=h?.querySelector('small');if(!h||!b)return;const name=scope()?NAMES[selected]||NAMES[B]:'تفسير بصائر القرآن';if(b.textContent!==name)b.textContent=name;attr(h,'aria-label',name);if(small){const sub=scope()&&expanded?'سورة '+(Q()[position.s-1]?.name||position.s):'بصائر القرآن';if(small.textContent!==sub)small.textContent=sub}}
function syncPickers(){
 if(!scope()||d.body?.dataset.p436Grammar==='1')return;
 // Known legacy state remains authoritative unless explicit expanded is active/selected.
 if(!expanded&&LEGACY.has(selected)&&!managed(selected)){const t=state()?.type;if(LEGACY.has(t)&&t!==selected){selected=t;save()}}
 if(idx())mountIndex();if(reader()&&!expanded)mountReader();if(!expanded)syncIdentity();
}
function scrollTop(){try{w.scrollTo(0,0);E('p436ExpandedReader')?.scrollTo(0,0)}catch(_){}}
function showNative(id){const c=C();if(typeof c?.show==='function'){c.setMode?.(id);c.show(id);return true}if(id==='tafsirIndex'&&typeof w.openTafsirIndex==='function'){w.openTafsirIndex();return true}return false}
function leaveExpanded(){if(!expanded)return;expanded=false;token++;sectionRecord=null;restoreNativePosition();restoreCompare();w.__BASAIR_TAFSIR_UI_REORG_V2__?.tab?.('tafsir',false);const r=E('tafsirReader');r?.removeAttribute('data-p436-expanded');for(const id of ['p443ReaderSurah','p443ReaderAyah'])E(id)?.remove();if(r)r.dataset.basairMainTab='tafsir';const host=E('tafsirAyahs');if(host){host.style.removeProperty('display');host.replaceChildren()}save()}
function back(){++sourceIntent;if(!expanded||!reader())return false;const prior=managedType;leaveExpanded();selected=prior;save();const api=w.__BASAIR_TAFSIR_STEP104__;if(typeof api?.index==='function')api.index();else showNative('tafsirIndex');schedule();return true}
const api=()=>w.__BASAIR_P435_EXPANDED__,feed=()=>w.__BASAIR_TAFSIR_P130__,XROWS=new WeakMap();
let originalState=null,originalOpen=null,patched=null,loaded=new Map(),sectionRecord=null,nativeSaved=null,compareSaved=null;
const NATIVE_KEY=KEY+':native-position';
const refReads=new Map(),jobStates=new Map(),downloadJobs=new Set(),statusJobs=new Map(),surahJobs=new Map(),autoAttempts=new Set(),autoChecking=new Set();
const arNum=n=>new Intl.NumberFormat('ar-u-nu-arab',{maximumFractionDigits:1}).format(n),humanSize=n=>n>=1048576?arNum(n/1048576)+' م.ب':arNum(n/1024)+' ك.ب';
function exactReference(r,t,s,a){const meta=REFS.get(t);return !!(meta?.available&&r&&r.type===t&&r.source===meta.catalogLabel&&Number(r.surah)===s&&Number(r.ayah)===a&&r.provider===meta.provider&&r.sourceKey===meta.sourceKey&&r.version===meta.version&&typeof r.body==='string'&&r.body.trim()&&r.license===meta.license&&r.attribution===meta.attribution)}
const refKey=(t,s,a)=>t+':'+s+':'+a+':'+(REFS.get(t)?.version||'none');
function cachedReference(t,s,a){return refReads.get(refKey(t,s,a))?.record||null}
function referenceAyah(t,s,a){
 if(!refAvailable(t)||!valid(Number(s),Number(a))||!F()?.getAyah)return Promise.resolve(null);s=Number(s);a=Number(a);
 const key=refKey(t,s,a),old=refReads.get(key);if(old)return old.promise;
 const entry={promise:null,record:null};entry.promise=Promise.resolve(F().getAyah(t,s,a)).then(r=>exactReference(r,t,s,a)?r:null).catch(()=>null).then(r=>{entry.record=r;if(!r)setTimeout(()=>{if(refReads.get(key)===entry)refReads.delete(key)},4000);return r});
 refReads.set(key,entry);if(refReads.size>16)refReads.delete(refReads.keys().next().value);return entry.promise
}
function referencePack(t,s,a,r){if(!exactReference(r,t,s,a))throw Error('reference-identity-mismatch');const ayahs=new Array(Number(Q()[s-1]?.count)||0).fill('');ayahs[a-1]=r.body;return {record:{k:t+':'+s,type:t,s,source:label(t),ayahs,sourceKey:r.sourceKey,provider:r.provider,sourceRevision:r.version,license:r.license,attribution:r.attribution,p446Reference:{type:t,s,a}},cached:true,sourceLabel:label(t)+' · '+r.attribution}}
function validReferencePack(r,t,s,a){const meta=REFS.get(t),p=r?.p446Reference;if(!meta?.available||!p||p.type!==t||p.s!==Number(s)||!valid(Number(s),p.a)||a!=null&&p.a!==Number(a)||r.type!==t||r.s!==Number(s)||r.provider!==meta.provider||r.sourceKey!==meta.sourceKey||r.sourceRevision!==meta.version||r.license!==meta.license||r.attribution!==meta.attribution||!Array.isArray(r.ayahs)||typeof r.ayahs[p.a-1]!=='string')return false;const exact=cachedReference(t,Number(s),p.a);return !!(exact&&exactReference(exact,t,Number(s),p.a)&&r.ayahs[p.a-1]===exact.body)}
function renderReferenceStatus(t,q){
 if(q?.type&&q.type!==t)return;jobStates.set(t,q||null);
 for(const box of E('tafsirAyahs')?.querySelectorAll('.p446RefAction')||[]){if(box.dataset.type!==t)continue;const full=box.querySelector('[data-p447-full]'),one=box.querySelector('[data-p447-one]'),st=box.querySelector('small'),bar=box.querySelector('progress'),available=refAvailable(t),busy=downloadJobs.has(t)||!!q?.running,s=Number(box.dataset.s),pending=surahJobs.has(t+':'+s),complete=q?.verifiedSurahs===q?.totalSurahs&&q?.totalSurahs>0;
 const progress=q?.inventoryKnown!==false&&Number.isInteger(q?.verifiedSurahs)&&Number.isInteger(q?.totalSurahs)&&q.totalSurahs>0?arNum(q.verifiedSurahs)+' / '+arNum(q.totalSurahs)+' سورة':'';
 const phase=q?.phase==='verify'?'جارٍ التحقق':q?.phase==='save'?'جارٍ الحفظ':q?.phase==='prepare'?'جارٍ التجهيز':'جارٍ التنزيل';
 const current=Number.isInteger(q?.currentSurah)&&q.currentSurah>0&&q.currentSurah<=114?' · سورة '+arNum(q.currentSurah):'';
 const remaining=q?.inventoryKnown!==false&&Number.isInteger(q?.remainingSurahs)&&q.remainingSurahs>0?' · المتبقي '+arNum(q.remainingSurahs)+' سورة':'';
 full.disabled=!available||busy||pending||complete;full.textContent=busy?'التنزيل جارٍ':complete?'الحزمة محفوظة':q?.failed||q?.paused||q?.verifiedSurahs>0?'استكمال الحزمة':'تنزيل الحزمة';
 one.disabled=!available||pending||complete||!F()?.ensureSurah;one.textContent=pending?'جارٍ تجهيز الآية…':busy?'تقديم هذه السورة':'تنزيل هذه السورة';
 let status=!available?'الحزمة غير متاحة':w.navigator.onLine===false&&!busy&&!pending?'لا يوجد اتصال؛ أعد المحاولة عند عودته':q?.inventoryKnown===false?'تُتحقق السور المحفوظة عند فتحها':busy||pending?phase+current:q?.failed?'تعذر التنزيل؛ أعد المحاولة':q?.paused?'متوقف مؤقتًا':complete?'الحزمة محفوظة بالكامل':'الحزمة الموثقة متاحة للتنزيل';
 if(progress)status+=' · '+progress;if(remaining&&(busy||pending))status+=remaining;
 const actualTransfer=(busy||pending)&&q?.phase==='transfer'&&Number.isFinite(q.transferBytes)&&q.transferBytes>=0&&Number.isFinite(q.transferTotal)&&q.transferTotal>0;
 if(actualTransfer&&q.transferBytes>0)status+=' · نقل الدفعة '+humanSize(q.transferBytes)+' / '+humanSize(q.transferTotal);
 st.textContent=status;if(bar){bar.hidden=!available||!(busy||pending||progress&&q?.verifiedSurahs>0);if(actualTransfer){bar.max=q.transferTotal;bar.value=Math.min(q.transferTotal,q.transferBytes)}else if(progress){bar.max=q.totalSurahs;bar.value=q.verifiedSurahs}else{bar.removeAttribute('value')}}
 }
}
function refreshReferenceStatus(t,force=false){if(statusJobs.has(t))return statusJobs.get(t);if(!force&&jobStates.has(t)){renderReferenceStatus(t,jobStates.get(t));return Promise.resolve(jobStates.get(t))}
 const p=Promise.resolve(F()?.localStatus?F().localStatus(t,false):F()?.status?.(t)).then(q=>{renderReferenceStatus(t,q);return q}).catch(()=>null).finally(()=>statusJobs.delete(t));statusJobs.set(t,p);return p}
function refreshReferenceRows(t,s){for(const k of refReads.keys())if(k.startsWith(t+':')&&(!s||k.startsWith(t+':'+s+':')))refReads.delete(k);if(!expanded||managedType!==t)return;for(const r of E('tafsirAyahs')?.querySelectorAll('.v194T2Ayah[data-t5-type="'+t+'"]')||[]){const rs=Number(r.dataset.t5S),a=Number(r.dataset.t5A);if((!s||rs===s)&&r.dataset.p434SourceStatus!=='verified-source')renderReferenceRow(r,{s:rs,a,type:t})}}
async function downloadReference(t){if(!refAvailable(t)||downloadJobs.has(t)||!F()?.download)return;
 if(w.navigator.onLine===false){C()?.toast?.('اتصل بالإنترنت لتنزيل الحزمة');return}
 downloadJobs.add(t);renderReferenceStatus(t,{...jobStates.get(t),running:true});
 try{await F().download(t,q=>{if(q&&typeof q==='object')renderReferenceStatus(t,q)})}catch(_){C()?.toast?.('تعذر التنزيل؛ الحزم المثبتة محفوظة. أعد المحاولة.')}finally{downloadJobs.delete(t);jobStates.delete(t);refreshReferenceRows(t);void refreshReferenceStatus(t,true)}
}
async function downloadSelectedSurah(t,s,a,automatic=false){
 const key=t+':'+s;if(!refAvailable(t)||!valid(s,a)||surahJobs.has(key)||!F()?.ensureSurah)return;
 if(w.navigator.onLine===false){if(!automatic)C()?.toast?.('لا يوجد اتصال؛ يمكنك استكمال التنزيل عند عودته');return}
 surahJobs.set(key,true);renderReferenceStatus(t,jobStates.get(t));
 try{await F().ensureSurah(t,s,a,q=>{if(q&&typeof q==='object')renderReferenceStatus(t,q)})}catch(_){if(!automatic)C()?.toast?.('تعذر تجهيز السورة؛ أعد المحاولة عند توفر الاتصال.')}finally{surahJobs.delete(key);refreshReferenceRows(t,s);void refreshReferenceStatus(t,true)}
}
function maybeAutoReference(p,body){
 const {type:t,s,a}=p,key=refKey(t,s,0);
 const active=()=>expanded&&managedType===t&&reader()&&!d.hidden&&position.section==='ayah'&&position.s===s&&position.a===a&&body?.isConnected&&body.querySelector('.p446RefAction')&&w.navigator.onLine!==false&&refAvailable(t);
 if(!active()||!F()?.ensureSurah||autoAttempts.has(key)||autoChecking.has(key)||surahJobs.has(t+':'+s))return;
 autoChecking.add(key);void(async()=>{try{const q=await refreshReferenceStatus(t,true);if(!active()||!q||q.paused||q.failed||q.phase==='error'||q.phase==='paused')return;autoAttempts.add(key);if(autoAttempts.size>256)autoAttempts.delete(autoAttempts.values().next().value);await downloadSelectedSurah(t,s,a,true)}finally{autoChecking.delete(key)}})();
}
function referenceMissing(body,p){const t=p.type;if(t===Z){body.replaceChildren(field(label(t),'pending','زبدة التفسير متاح للقراءة من المصدر؛ لا توجد حزمة محلية معتمدة أو مادة نصية موثقة لكل آية داخل التطبيق.'));const link=node('a',null,'قراءة من المصدر الرسمي ↗');link.href='https://quranpedia.net/book/2140';link.target='_blank';link.rel='noopener noreferrer';link.className='btn p443Library';body.append(link);return}body.replaceChildren(field(label(t),'pending',refAvailable(t)?'يمكن تنزيل السورة المطلوبة أولًا، دون انتظار اكتمال التفسير كله.':'هذا المصدر غير متاح في الفهرس الموثوق الحالي. لا يُعرض تفسير آخر بدلًا منه.'));
 const box=node('div');box.className='p446RefAction';box.dataset.type=t;box.dataset.s=p.s;const one=button('', 'تنزيل هذه السورة',()=>downloadSelectedSurah(t,p.s,p.a)),full=button('', 'تنزيل الحزمة',()=>downloadReference(t)),st=node('small',null,'جارٍ التحقق من حالة التنزيل…'),bar=node('progress');one.dataset.p447One='1';full.dataset.p447Full='1';bar.hidden=true;bar.setAttribute('aria-label','تقدّم التنزيل');box.append(one,full,st,bar);body.append(box);renderReferenceStatus(t,jobStates.get(t));void refreshReferenceStatus(t);maybeAutoReference(p,body);
}
function referenceProvenance(r,t){const info=node('details');info.className='b258SourceLine p443Provenance';r104Summary(info);info.append(node('p',null,label(t)+' · '+r.provider));const inner=node('div');inner.append(node('p',null,'الإصدار '+r.version),node('p',null,r.attribution),node('p',null,r.license));const u=REFS.get(t)?.sourceUrl;if(u){const a=node('a',null,'فتح المصدر الرسمي ↗');a.href=u;a.target='_blank';a.rel='noopener noreferrer';inner.append(a)}info.append(inner);return info}
function renderReferenceRow(row,p,revision,request){
 const t=p.type,body=row.querySelector('.v194T2Body');if(!body)return;const seq=(XROWS.get(row)||0)+1;XROWS.set(row,seq);
 const paint=r=>{if(!expanded||managedType!==t||!reader()||!row.isConnected||row.dataset.t5Type!==t||XROWS.get(row)!==seq)return;
  const commit=()=>{if(!exactReference(r,t,p.s,p.a)){row.dataset.p434SourceStatus='unavailable';referenceMissing(body,p);return}body.replaceChildren(field(label(t),'external',r.body),referenceProvenance(r,t));row.dataset.p434SourceStatus='verified-source'};
  if(feed()?.preserveBeforeRow)feed().preserveBeforeRow(row,commit);else commit();
  if(exactReference(r,t,p.s,p.a)&&position.s===p.s&&position.a===p.a){
   const stamp=sourceIntent,n=Number(Q()[p.s-1]?.count)||1,ns=p.a<n?p.s:p.s+1,na=p.a<n?p.a+1:1;
   const warm=()=>{if(stamp===sourceIntent&&expanded&&managedType===t&&reader()&&valid(ns,na))void referenceAyah(t,ns,na)};
   if(w.requestIdleCallback)w.requestIdleCallback(warm,{timeout:500});else w.setTimeout(warm,100)
  }
 };
 const cached=cachedReference(t,p.s,p.a);if(cached){paint(cached);return}row.dataset.p434SourceStatus='checking';const marker=field(label(t),'pending','جارٍ التحقق من مادة المصدر المثبتة محليًا…');marker.classList.add('v194T2Loading');body.replaceChildren(marker);Promise.resolve(request||referenceAyah(t,p.s,p.a)).then(paint,()=>paint(null))
}

function officialRecord(r,s,a,section='ayah'){return !!(r&&r.source===X&&r.section===section&&Number(r.surah)===s&&typeof r.sha256==='string'&&/^[0-9a-f]{64}$/.test(r.sha256)&&r.packageId&& (section==='ayah'?r.ayah===a&&r.key===s+':'+a:section==='surah_intro'||r.from<=a&&r.to>=a))}
function joined(r){return [['المعنى والتفسير',r.meaning],['اللمسات البيانية',r.bayan],['التدبر والمعرفة',(r.tadabbur||[]).map(x=>[x.question,x.answer].filter(Boolean).join('\n')).join('\n\n')],['الفوائد والتطبيقات',r.benefits],['مراجعة المصدر',r.review+' · '+r.version+' · '+r.revision],['المراجع',(r.citations||[]).map(c=>c.title+' · '+c.edition+' · '+c.locator).join('\n')]].filter(x=>x[1]?.trim()).map(x=>x.join('\n')).join('\n\n')}
const ayahKey=(s,a,revision)=>s+':'+a+':'+(revision??'latest');
function prime(s,a){
 s=Number(s);a=Number(a);if(!valid(s,a)||!api())return;
 void exactAyah(s,a,null);
}
function primeNeighbors(s,a){
 const n=Number(Q()[s-1]?.count)||1,ns=a<n?s:s+1,na=a<n?a+1:1;
 if(valid(ns,na))prime(ns,na);
 const ps=a>1?s:s-1,pa=a>1?a-1:Number(Q()[ps-1]?.count)||0;if(valid(ps,pa))prime(ps,pa)
}
function cachedAyah(s,a,revision){return loaded.get(ayahKey(s,a,revision))?.record||null}
function exactAyah(s,a,revision){
 const key=ayahKey(s,a,revision),old=loaded.get(key);if(old)return old.promise;const entry={promise:null,record:null};
 entry.promise=Promise.resolve(api()?.getAyah(s,a,revision??undefined)).then(r=>officialRecord(r,s,a)?r:null).catch(()=>null).then(r=>{entry.record=r;if(!r)w.setTimeout(()=>{if(loaded.get(key)===entry)loaded.delete(key)},4000);return r});
 loaded.set(key,entry);if(loaded.size>12)loaded.delete(loaded.keys().next().value);return entry.promise
}
function recordAsPack(s,a,r){const q=Q()[s-1],ayahs=new Array(Number(q?.count)||0).fill('');if(r)ayahs[a-1]=joined(r);return {record:{k:X+':'+s,type:X,s,source:NAMES[X],ayahs,sourceKey:X,sourceRevision:r?.revision||'',provider:X},cached:true,sourceLabel:NAMES[X]}}
function restoreNativePosition(){try{const q=JSON.parse(localStorage.getItem('v194TafsirLast')||'null');if(q?.type===X||q?.type===managedType&&!LEGACY.has(q.type)){const previous=nativeSaved||localStorage.getItem(NATIVE_KEY);if(previous)localStorage.setItem('v194TafsirLast',previous);else localStorage.removeItem('v194TafsirLast')}}catch(_){}}
function compareOptions(){const a=E('v194T5CmpA'),b=E('v194T5CmpB');if(!a||!b)return;
 if(!compareSaved)compareSaved=[a.value,b.value];for(const x of [a,b])for(const type of [X,...[...REFS.keys()].filter(refAvailable)])if(!x.querySelector('option[value="'+type+'"]')){const o=node('option',null,label(type));o.value=type;o.dataset.p446Option='1';x.append(o)}
 if(a.dataset.p443Compare!==managedType){a.dataset.p443Compare=managedType;a.value=managedType;b.value=B}
}
function restoreCompare(){const a=E('v194T5CmpA'),b=E('v194T5CmpB');if(a&&b&&compareSaved){a.value=compareSaved[0];b.value=compareSaved[1];delete a.dataset.p443Compare;for(const x of [a,b])x.querySelectorAll('[data-p446-option]').forEach(o=>o.remove())}compareSaved=null}
function registerPack(type){const packs=T()?.packs;if(!packs||Object.hasOwn(packs,type))return;Object.defineProperty(packs,type,{value:{name:label(type),short:label(type),source:label(type)},enumerable:false,configurable:true})}
function patchNative(){
 const t=T(),b=w.__BASAIR_TAFSIR_B258__;if(!t||!b||patched===t)return;
 patched=t;restoreNativePosition();originalState=t.state?.bind(t);originalOpen=t.open?.bind(t);
 t.state=function(){return expanded?{s:position.s,a:position.a,type:managedType}:originalState?.()||{s:1,a:1,type:B}};
 t.open=function(s,a,type){++sourceIntent;if(type==null)type=expanded?managedType:state()?.type||B;if(managed(type))return openManaged(s,a,type,'ayah');if(!LEGACY.has(type))return unavailableToast(type);if(expanded){leaveExpanded();selected=type;save()}return originalOpen?.apply(t,arguments)};
 // Keep the original source owners for every other book. Expanded pack access
 // supports the existing comparison/export APIs and NEVER substitutes concise.
 if(t.packs&&!Object.hasOwn(t.packs,X))Object.defineProperty(t.packs,X,{value:{name:NAMES[X],short:'بصائر الموسّع',source:NAMES[X]},enumerable:false,configurable:true});
 const get=t.getPack?.bind(t);if(get)t.getPack=async function(type,s,net){if(!managed(type))return get.apply(t,arguments);s=Number(s);const st=state(),a=Number(st.s)===s?Number(st.a):1;if(type===X){const r=await exactAyah(s,a,position.revision);return recordAsPack(s,a,r).record}return referencePack(type,s,a,await referenceAyah(type,s,a)).record};
 const ensure=b.ensureAyah?.bind(b),meta=b.sourceMeta?.bind(b),url=b.sourceUrl?.bind(b);if(ensure)b.ensureAyah=async function(type,s,a){if(!managed(type))return ensure.apply(b,arguments);s=Number(s);a=Number(a);if(type!==X)return referencePack(type,s,a,await referenceAyah(type,s,a));const r=await exactAyah(s,a,position.s===s&&position.a===a?position.revision:null);if(!r)throw Error('expanded-unavailable');return recordAsPack(s,a,r)};
 if(meta)b.sourceMeta=function(type){const r=REFS.get(type);return type===X?{name:NAMES[X],short:'بصائر الموسّع',authority:'مشروع بصائر القرآن',trust:'project'}:r?.available?{name:label(type),short:label(type),authority:r.provider,trust:'verified'}:meta(type)};
 if(url)b.sourceUrl=function(type,s,a){return type===Z?'https://quranpedia.net/book/2140':refAvailable(type)?REFS.get(type).sourceUrl:url(type,s,a)};
 const step104=w.__BASAIR_TAFSIR_STEP104__;if(step104){for(const [method,section] of [['introHtml','surah_intro'],['threadHtml','surah_thread']]){const old=step104[method]?.bind(step104);if(old)step104[method]=function(s){if(!expanded||managedType!==X)return old.apply(step104,arguments);const panel=node('div');panel.className='v194T104Panel p443SectionBody';const where={s:position.s,a:position.a,section};if(sectionRecord&&officialRecord(sectionRecord,where.s,where.a,section))fields(sectionRecord,panel,where,position.revision);else panel.append(pending('جارٍ التحقق من محتوى بصائر الموسّع المثبت…'));return panel.outerHTML}}}

}
function primaryTabs(){
 const r=E('tafsirReader'),tabs=E('basairTafsirPrimaryTabs');if(!r||!tabs)return;
 const k=position.section==='ayah'?'tafsir':position.section==='surah_intro'?'intro':'thread';
 if((k!=='tafsir'||!['p128-follow','p129-manual'].includes(r.dataset.basairMainTab))&&r.dataset.basairMainTab!==k)r.dataset.basairMainTab=k;
 attr(tabs,'data-p436-source',managedType);
 for(const b of tabs.querySelectorAll('[data-basair-main-tab]')){const on=b.dataset.basairMainTab===k;b.classList.toggle('on',on);b.classList.toggle('active',on);attr(b,'aria-selected',String(on))}
}
function syncPositionControls(){
 if(!expanded||!reader())return;mountReader();primaryTabs();
 for(const [part,id,val] of [['Surah','p443ReaderSurah',position.s],['Ayah','p443ReaderAyah',position.a]]){
  const native=E('v194T2Reader'+part);if(!native)continue;let x=E(id);
  if(!x||x.parentNode!==native.parentNode){x?.remove();x=native.cloneNode(false);x.id=id;x.removeAttribute('aria-hidden');x.removeAttribute('tabindex');native.after(x);x.addEventListener('change',e=>{e.stopPropagation();if(!expanded||!reader()||!x.isConnected||E(id)!==x)return;const s=Number(E('p443ReaderSurah')?.value)||position.s,a=part==='Surah'?1:Number(x.value)||position.a;openManaged(s,a,managedType,position.section)})}
  const len=part==='Surah'?Q().length:Number(Q()[position.s-1]?.count)||1;
  if(x.options.length!==len||x.dataset.s!==String(position.s)&&part==='Ayah'){const fmt=new Intl.NumberFormat('ar'),labels=part==='Surah'?Q().map((q,i)=>[i+1,(i+1)+' · '+q.name]):Array.from({length:len},(_,i)=>[i+1,'الآية '+fmt.format(i+1)]);x.replaceChildren(...labels.map(([v,label])=>{const o=node('option',null,label);o.value=v;return o}));x.dataset.s=position.s}
  x.value=String(val);x.disabled=part==='Ayah'&&position.section==='surah_intro';
 }
 const t=E('tTitle'),m=E('tMeta');const title=label(managedType)+' · سورة '+Q()[position.s-1]?.name,meta=Q()[position.s-1]?.count+' آية · الآية '+position.a;if(t&&t.textContent!==title)t.textContent=title;if(m&&m.textContent!==meta)m.textContent=meta;
 const pager=E('v194T4Pos');if(pager&&position.section!=='ayah')pager.textContent='سورة '+Q()[position.s-1]?.name;
 syncIdentity();compareOptions();
}
function field(title,kind,value){
 if(typeof value!=='string'||!value.trim())return null;const f=node('section');f.className='v194T2Field '+kind;const h=node('div');h.className='v194T2FieldTitle';h.append(node('b',null,title));f.append(h,node('p',null,value));return f
}
function pending(text){return field(NAMES[X],'pending',text)}
function r104SplitReferences(text,refs){
 if(typeof text!=='string')return text;
 return text.split(/(\n[ \t]*\n+)/).map(part=>{
  const mark=/^[ \t]*(?:\*\*)?(?:المراجع|المصادر|مرجع إضافي تحقق منه التحرير)(?:\*\*)?[ \t]*[:：]/m.exec(part);
  if(!mark)return part;
  refs.push(part.slice(mark.index));return part.slice(0,mark.index).trimEnd()
 }).join('').replace(/\n[ \t]*\n(?:[ \t]*\n)+/g,'\n\n').trim()
}
function r104Summary(info,text='المصدر والمراجع'){info.dataset.r104References='1';const summary=node('summary',null,text);summary.setAttribute('aria-expanded','false');info.append(summary);return info}
function provenance(r,where,revision,refs=[]){
 const info=node('details');info.className='b258SourceLine p443Provenance';const pilot=r.review.includes('نسخة تجريبية')&&r.review.includes('لم تعتمد');r104Summary(info,'المصدر والمراجع · '+(pilot?'نسخة تجريبية غير معتمدة':'مسودة تحريرية')+' · مراجعة '+r.revision);
 const inner=node('div');inner.append(node('p',null,'الإصدار '+r.version+' · '+r.editor+' · '+r.date),node('p',null,r.review));
 for(const ref of refs)inner.append(node('p',null,ref));
 for(const c of r.citations||[])inner.append(node('p',null,c.title+' · '+c.edition+' · '+c.locator));
 info.append(inner);
 // Full review/source detail and revision selector only on intentional expansion.
 info.addEventListener('toggle',async()=>{if(!info.open||info.dataset.revisions)return;info.dataset.revisions='1';
  try{const st=await api().status();if(!info.isConnected)return;const revisions=[...new Set(st.packages.filter(p=>p.state==='installed'&&p.section===where.section&&p.surah===where.s&&(where.section==='surah_intro'||p.from<=where.a&&p.to>=where.a)).map(p=>p.revision))].sort((a,b)=>b-a);
   if(revisions.length<=1)return;const select=node('select');select.setAttribute('aria-label','مراجعة المحتوى');for(const rev of [null,...revisions]){const o=node('option',null,rev===null?'أحدث إصدار مثبت':'مراجعة '+rev);o.value=rev??'';select.append(o)}select.value=revision??'';select.onchange=()=>{position={...where,revision:select.value?Number(select.value):null};save();renderExpanded()};inner.append(select)
  }catch(_){}
 });return info
}
function fields(r,body,where,revision){
 const refs=[],show=v=>r104SplitReferences(v,refs);
 if(where.section==='ayah'){
  for(const f of [field('المعنى والتفسير','meaning',show(r.meaning)),field('اللمسات البيانية','bayan',show(r.bayan))])if(f)body.append(f);
  const entries=(r.tadabbur||[]).filter(q=>q.answer?.trim());if(entries.length){const f=field('التدبر والمعرفة','tadabbur',entries.map(q=>[q.question,q.answer].filter(Boolean).join('\n')).join('\n\n'));body.append(f)}
  const f=field('الفوائد والتطبيقات','summary',show(r.benefits));if(f)body.append(f);
 }else{const f=field(TABS[where.section],where.section==='surah_intro'?'meaning':'bayan',show(r.body));if(f)body.append(f)}
 body.append(provenance(r,where,revision,refs));
}
function missing(body,where){body.replaceChildren(pending('لم تثبت مادة بصائر الموسّع لهذا الموضع بعد. لا يُعرض المختصر بدلًا منه.'));const b=button('', 'مكتبة الحزم والتحديثات',()=>api()?.open?.());b.className='btn p443Library';body.append(b)}
function renderRow(row,p,revision,request){
 const body=row.querySelector('.v194T2Body');if(!body)return;const seq=(XROWS.get(row)||0)+1;XROWS.set(row,seq);
 function paint(r){
  if(!expanded||managedType!==X||!reader()||position.section!=='ayah'||!row.isConnected||XROWS.get(row)!==seq||row.dataset.t5Type!==X)return;
  const commit=()=>{const wasOpen=!!body.querySelector('details[data-r104-references]')?.open;body.replaceChildren();if(!officialRecord(r,p.s,p.a)){row.dataset.p434SourceStatus='unavailable';missing(body,{...p,section:'ayah'});return}
  fields(r,body,{s:p.s,a:p.a,section:'ayah'},revision);row.dataset.p434SourceStatus='verified-source';if(wasOpen){const detail=body.querySelector('details[data-r104-references]');if(detail){detail.open=true;detail.querySelector('summary')?.setAttribute('aria-expanded','true')}}};
  if(typeof feed()?.preserveBeforeRow==='function')feed().preserveBeforeRow(row,commit);else commit();
  if(officialRecord(r,p.s,p.a)&&!row.hasAttribute('data-p445-prepended'))primeNeighbors(p.s,p.a);
 }
 // A prefetched, authenticated immutable verse is rendered in the same task
 // as its Quran card, so the reader cannot paint a transient loading/fallback.
 const cached=cachedAyah(p.s,p.a,revision);if(cached){paint(cached);return}
 row.dataset.p434SourceStatus='checking';const wait=pending('جارٍ التحقق من محتوى بصائر الموسّع المثبت…');wait.classList.add('v194T2Loading');body.replaceChildren(wait);
 Promise.resolve(request||exactAyah(p.s,p.a,revision)).then(paint,()=>paint(null))
}
function openExpanded(s,a,section){return openManaged(s,a,X,section)}
// R101: search results keep the signed source, section, revision and normal reader route.
function openSearchResult(s,a,section,revision){
 if(!scope()||!Object.hasOwn(TABS,section)||!Number.isSafeInteger(revision)||revision<1||!valid(Number(s),Number(a)))return false;
 return openManaged(s,a,X,section,revision);
}
function openManaged(s,a,type,section,exactRevision=null){
 ++sourceIntent;
 s=Number(s);a=Number(a);if(!valid(s,a)||!managed(type)||type===X&&!api())return unavailableToast(type);
 const previous=expanded&&managedType===type,same=previous&&position.s===s&&position.a===a;
 const f=w.__BASAIR_TAFSIR_R114__?.status?.(),oldS=position.s,oldA=position.a,n=Number(Q()[oldS-1]?.count)||1,adjacent=oldA<n?s===oldS&&a===oldA+1:s===oldS+1&&a===1;
 const seam=!!(exactRevision===null&&previous&&position.section==='ayah'&&section==='ayah'&&adjacent&&f?.running&&f?.seam&&E('tafsirAyahs')?.querySelector('.b118CarryArticle'));
 if(!previous){if(!expanded){try{nativeSaved=localStorage.getItem('v194TafsirLast');if(nativeSaved&&JSON.parse(nativeSaved)?.type!==X)localStorage.setItem(NATIVE_KEY,nativeSaved)}catch(_){}}stopSpeech();w.__BASAIR_TAFSIR_P130__?.stop?.()}
 position={s,a,section:type===X&&Object.hasOwn(TABS,section)?section:'ayah',revision:type===X&&Number.isSafeInteger(exactRevision)&&exactRevision>0?exactRevision:same?position.revision:null};selected=managedType=type;expanded=true;registerPack(type);save();
 patchNative();const r=E('tafsirReader'),host=E('tafsirAyahs');if(!r||!host){leaveExpanded();return false}
 r.dataset.p436Expanded='1';if(!reader()&&!showNative('tafsirReader')){leaveExpanded();return false}
 try{C()?.setCurrent?.(s)}catch(_){};renderExpanded(seam);if(!seam)scrollTop();return true;
}
async function openSource(s,a,type){
 const intent=++sourceIntent,wasReader=reader(),wasIndex=idx();
 if(type===S)return unavailableToast(type);if(type===X)return openExpanded(s,a,'ayah');if(type===Z)return openManaged(s,a,Z,'ayah');
 if(!refReady||newOnly(type)&&!refAvailable(type))await refreshRefs(true);
 if(intent!==sourceIntent||reader()!==wasReader||idx()!==wasIndex)return false;
 if(refAvailable(type))return openManaged(s,a,type,'ayah');if(LEGACY.has(type))return T()?.open?.(s,a,type);
 return unavailableToast(type)
}

let r106WarmRow=null,r106WarmEpoch=0,r106Perf={built:0,hits:0,cached:0,miss:0,lastAttachMs:0,lastWarmMs:0};
function r106CreateRow(s,a,revision,record){
 const row=feed()?.buildArticle?.({s,a,type:X});if(!row||!officialRecord(record,s,a))return null;
 row.classList.remove('v194T5Generated');row.dataset.t2ayah=a;
 const body=row.querySelector('.v194T2Body');if(!body)return null;
 body.replaceChildren();fields(record,body,{s,a,section:'ayah'},revision);row.dataset.p434SourceStatus='verified-source';return row
}
function r106Warm(s,a){
 const epoch=++r106WarmEpoch,n=Number(Q()[s-1]?.count)||1,ns=a<n?s:s+1,na=a<n?a+1:1;
 if(!valid(ns,na)){r106WarmRow=null;return}
 const key=ayahKey(ns,na,null);if(r106WarmRow?.key!==key)r106WarmRow=null;
 void exactAyah(ns,na,null).then(record=>{
  if(!officialRecord(record,ns,na))return;
  const task=()=>{if(epoch!==r106WarmEpoch||!reader()||!expanded||managedType!==X||position.section!=='ayah'||position.s!==s||position.a!==a)return;
   const t=performance.now(),row=r106CreateRow(ns,na,null,record);if(row){r106WarmRow={key,row};r106Perf.built++;r106Perf.lastWarmMs=performance.now()-t}
  };
  if(w.requestIdleCallback)w.requestIdleCallback(task,{timeout:1000});else w.setTimeout(task,20)
 })
}
function renderExpanded(seam=false){
 if(!expanded||!reader())return;const host=E('tafsirAyahs'),r=E('tafsirReader');if(!host)return;const stamp=++token,{s,a,section,revision}=position;sectionRecord=null;
 const ui=w.__BASAIR_TAFSIR_UI_REORG_V2__,tab=section==='ayah'?'tafsir':section==='surah_intro'?'intro':'thread';
 if(tab!=='tafsir'||ui?.status?.().tab!==tab||host.style.display==='none')ui?.tab?.(tab,false);
 syncPositionControls();if(seam){for(const n of [...host.children])if(!n.matches('.b118CarryArticle'))n.remove()}else if(section!=='ayah')host.replaceChildren();
 // Keep the existing reader shell, and ask its canonical manual-feed builder
 // to create the identical Qur'an row, word spans and per-ayah control anchor.
 if(section==='ayah'){
  const type=managedType,begin=performance.now(),key=ayahKey(s,a,revision);let row=null,ready=false;
  const oldRow=seam?null:host.querySelector('.v194T2Ayah[data-t5-s="'+s+'"][data-t5-a="'+a+'"][data-t5-type="'+type+'"]');
  const open=!!oldRow?.querySelector('details[data-r104-references]')?.open;
  if(type===X&&r106WarmRow?.key===key){row=r106WarmRow.row;r106WarmRow=null;r106Perf.hits++;ready=true}
  else if(type===X){const record=cachedAyah(s,a,revision);if(officialRecord(record,s,a)){row=r106CreateRow(s,a,revision,record);ready=!!row;if(ready)r106Perf.cached++}}
  if(!row){row=feed()?.buildArticle?.({s,a,type});r106Perf.miss++;if(!row){host.replaceChildren();return}row.classList.remove('v194T5Generated');row.dataset.t2ayah=a}
  if(open&&ready){const detail=row.querySelector('details[data-r104-references]');if(detail){detail.open=true;detail.querySelector('summary')?.setAttribute('aria-expanded','true')}}
  const sentinel=node('div','v194T5Sentinel');sentinel.className='v194T5Sentinel';if(seam)host.append(row,sentinel);else host.replaceChildren(row,sentinel);
  if(type===X){if(!ready)renderRow(row,{s,a,type},revision);else primeNeighbors(s,a);r106Warm(s,a)}else renderReferenceRow(row,{s,a,type},null);
  feed()?.refreshSentinel?.();r106Perf.lastAttachMs=performance.now()-begin;return
 }
 const panel=E('basairTafsirInlinePanel');if(!panel)return;
 Promise.resolve(section==='surah_intro'?api()?.getIntro(s,revision??undefined):api()?.getThread(s,a,revision??undefined)).then(x=>{
  if(stamp!==token||!expanded||!panel.isConnected)return;sectionRecord=officialRecord(x,s,a,section)?x:null;panel.replaceChildren();const body=node('div');body.className='v194T104Panel p443SectionBody';panel.append(body);if(!sectionRecord)return missing(body,{s,a,section});fields(sectionRecord,body,{s,a,section},revision)
 }).catch(()=>{if(stamp===token&&panel.isConnected)missing(panel,{s,a,section})});

}
function step(delta){let s=position.s,a=position.a+delta,n=Number(Q()[s-1]?.count)||1;if(position.section==='surah_intro'){s+=delta;a=1}else if(a<1){if(s<=1)return;s--;a=Number(Q()[s-1]?.count)||1}else if(a>n){if(s>=114)return;s++;a=1}if(valid(s,a))openManaged(s,a,managedType,position.section)}
function expandedClick(e){
 const summary=e.target?.closest?.('#tafsirReader details[data-r104-references] > summary');
 if(reader()&&summary&&!summary.closest('.b118CarryArticle')){
  e.preventDefault();e.stopImmediatePropagation();
  const detail=summary.parentElement;detail.open=!detail.open;
  summary.setAttribute('aria-expanded',String(detail.open));return
 }

 if(expanded&&reader()&&e.target?.closest?.('#basairTafsirB231Surahs')){e.preventDefault();e.stopImmediatePropagation();back();return}
 if(expanded&&reader()){
  const tab=e.target?.closest?.('#basairTafsirPrimaryTabs [data-basair-main-tab]'),pager=e.target?.closest?.('#v194T4Prev,#v194T4Next');
  if(tab){const k={tafsir:'ayah',intro:'surah_intro',thread:'surah_thread'}[tab.dataset.basairMainTab];if(k){e.preventDefault();e.stopImmediatePropagation();if(managedType!==X&&k!=='ayah')return;w.__BASAIR_TAFSIR_P130__?.stop?.();position={...position,section:k,revision:null};save();renderExpanded();return}}
  if(pager){e.preventDefault();e.stopImmediatePropagation();step(pager.id==='v194T4Next'?1:-1);return}
 }
 const nativeTab=e.target?.closest?.('#tafsirReader #basairTafsirPrimaryTabs [data-basair-main-tab]');if(reader()&&!expanded&&nativeTab&&selected===B){const tab=nativeTab.getAttribute('data-basair-main-tab');if(['tafsir','intro','thread'].includes(tab)&&typeof w.__BASAIR_TAFSIR_UI_REORG_V2__?.tab==='function'){e.preventDefault();e.stopImmediatePropagation();w.__BASAIR_TAFSIR_UI_REORG_V2__.tab(tab,true);return}}
 if(!idx()||(!managed(selected)&&LEGACY.has(selected))||expanded)return;
 const card=e.target?.closest?.('#tafsirIndex [data-t104-surah],#tafsirIndex [data-tafsir-surah]');
 const resume=e.target?.closest?.('#bqTf117Resume,#bqTf118Last');
 const search=e.target?.closest?.('#bqTf117GlobalSearch,#bqTf118SearchAction');if(search){e.preventDefault();e.stopImmediatePropagation();
  if(selected===X&&typeof api()?.searchLocal==='function'){
   const final=w.__BASAIR_TAFSIR_FINAL_V1__;
   if(typeof final?.search==='function'&&d.body?.getAttribute('data-v194-tafsir-final-v1')==='ready')final.search(String(E('bqTf117Search')?.value||'').trim());
   else C()?.toast?.('يجري تهيئة البحث؛ أعد المحاولة بعد لحظات.');
   return
  }
  C()?.toast?.('البحث النصي في المصدر المحدد غير متاح هنا؛ اختر السورة أو الآية.');return}
 const bookmark=e.target?.closest?.('[data-tf117-mark]');
 const jump=e.target?.closest?.('#bqTf117Go');
 if(!card&&!resume&&!bookmark&&!jump)return;
 let s=position.s,a=position.a;
 if(card){s=Number(card.getAttribute('data-t104-surah')||card.getAttribute('data-tafsir-surah'));a=1}
 if(bookmark){[s,a]=bookmark.dataset.tf117Mark.split('|').map(Number)}
 if(jump){const mode=E('bqTf117JumpMode')?.value;if(mode==='page'){const page=Number(E('bqTf117Page')?.value);const hits=w.BASAIR_MUSHAF_HIT?.pages?.[String(page)];let min=null;for(const x of Array.isArray(hits)?hits:[]){if(!Array.isArray(x)||!valid(Number(x[0]),Number(x[1])))continue;const p={s:Number(x[0]),a:Number(x[1])};if(!min||p.s<min.s||p.s===min.s&&p.a<min.a)min=p}if(!min){e.preventDefault();e.stopImmediatePropagation();C()?.toast?.('خريطة آيات الصفحة غير متاحة؛ اختر السورة والآية');return}s=min.s;a=min.a}else{s=Number(E('bqTf117Surah')?.value);a=Number(E('bqTf117Ayah')?.value)}}
 if(!valid(s,a))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(jump)E('bqTf117Close')?.click();if(!selectable(selected))return unavailableToast(selected);openManaged(s,a,selected,selected===X?position.section:'ayah');
}
function mountReferenceTypeSheet(list){
 if(!list)return;const wanted=Object.keys(NAMES).filter(t=>t!==X&&!LEGACY.has(t));for(const old of list.querySelectorAll('[data-p446-ref-type]'))if(!wanted.includes(old.dataset.p446RefType))old.remove();
 const native=list.querySelector('button:not([data-p446-ref-type])');for(const type of wanted){let b=list.querySelector('[data-p446-ref-type="'+type+'"]');if(!b){b=node('button');b.type='button';b.className=native?.className||'btn';b.dataset.p446RefType=type;b.append(node('b'),node('small'));b.onclick=()=>{if(!selectable(type))return;const st=current(),sheet=E('basairTafsirB233TypeSheet');sheet?.classList.remove('show');sheet?.setAttribute('aria-hidden','true');void openSource(st.s,st.a,type)};list.append(b)}
 const title=b.querySelector('b'),sub=b.querySelector('small');if(title.textContent!==label(type))title.textContent=label(type);const state=refAvailable(type)?'حزمة موثقة متاحة':unavailableLabel(type);if(sub.textContent!==state)sub.textContent=state;b.disabled=!selectable(type)}
}
function nativeChange(e){const id=e.target?.id;if(!scope()||expanded)return;if(id==='bqTf117Type'||id==='v194T2ReaderType'){const t=e.target.value;if(known(t)){selected=t;save();schedule()}}}
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;tick()})}
function tick(){
 if(expanded&&!reader()){++sourceIntent;const prior=managedType;leaveExpanded();selected=prior;save()}
 if(!scope()){syncIdentity();return}
 // If an explicit legacy saved-item route opens a real reader, label its actual source.
 if(reader()&&!expanded&&managed(selected)){const t=state()?.type;if(LEGACY.has(t)){selected=t;save()}}
 syncPickers();if(expanded)syncPositionControls();
}
function bind(){
 patchNative();if(prepared||!d.body)return;prepared=true;const views=['tafsirIndex','tafsirReader'].map(E).filter(Boolean);viewObs=new MutationObserver(schedule);for(const v of views)viewObs.observe(v,{attributes:true,attributeFilter:['class']});
 // Observe Tafsir-owned subtrees only when source card/native nav rebuilds.
 bodyObs=new MutationObserver(rs=>{if(!scope())return;if(rs.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('#bqTf117Type,#v194T2ReaderType,#bqTf118Topbar,#basairTafsirPrimaryTabs,#p436IndexType,#p436ReaderType')||n.querySelector?.('#bqTf117Type,#v194T2ReaderType,#bqTf118Topbar,#basairTafsirPrimaryTabs')))))schedule()});
 for(const v of views)bodyObs.observe(v,{childList:true,subtree:true});schedule();
}
w.addEventListener('pointerdown',e=>{if(!idx()||selected!==X)return;const c=e.target?.closest?.('#tafsirIndex [data-t104-surah],#tafsirIndex [data-tafsir-surah]');if(c)prime(Number(c.getAttribute('data-t104-surah')||c.getAttribute('data-tafsir-surah')),1);else if(e.target?.closest?.('#bqTf117Resume,#bqTf118Last'))prime(position.s,position.a)},true);
w.addEventListener('click',expandedClick,true);w.addEventListener('change',nativeChange,true);
w.__BASAIR_P436_SOURCE__=Object.freeze({back,isOpen:()=>expanded&&reader(),status:()=>({selected,expanded:expanded&&managedType===X,managed:expanded,managedType:expanded?managedType:null,position:{...position},preparedRow:{...r106Perf}}),openExpanded,openSearchResult,openSource,refresh:schedule,refreshReferences:refreshRefs,hasSource:t=>Object.hasOwn(NAMES,t),isReferenceManaged:t=>t===Z||refAvailable(t),isReferenceActive:t=>expanded&&managedType===t&&t!==X,validReferencePack,referenceAyah,renderReferenceRow,mountReferenceTypeSheet,exactAyah,renderRow,visible:(p)=>{if(expanded&&position.section==='ayah'&&p?.type===managedType&&valid(p.s,p.a)&&(p.s!==position.s||p.a!==position.a)){position={...position,s:p.s,a:p.a,revision:null};save();syncPositionControls();if(managedType!==X){const body=E('tafsirAyahs')?.querySelector('.v194T2Ayah[data-t5-s="'+p.s+'"][data-t5-a="'+p.a+'"] .v194T2Body');if(body)maybeAutoReference(p,body)}}}});
const style=node('style','p436SourceStyle');style.textContent=
'html body.bq-tf117-index #tafsirIndex #bqTf117Dashboard #bqTf118Topbar [data-p436-source-card="1"]{position:relative!important;min-width:0!important;display:block!important;height:56px!important;min-height:56px!important;max-height:56px!important;padding:0!important;box-sizing:border-box!important;overflow:hidden!important}html body.bq-tf117-index #tafsirIndex #bqTf117Dashboard #bqTf118Topbar [data-p436-source-card="1"]>*:not(#p436IndexType):not(#p436IndexVisual){display:none!important;visibility:hidden!important;pointer-events:none!important}html body #tafsirIndex #p435ExpandedPicker{display:none!important}html body #tafsirIndex #p436IndexType{display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;padding:0!important;margin:0!important;opacity:0!important;z-index:8!important;pointer-events:auto!important}html body.bq-tf117-index #tafsirIndex #bqTf117Dashboard #bqTf118Topbar #p436IndexVisual{position:absolute!important;inset:3px 2px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;overflow:visible!important;text-align:center!important;pointer-events:none!important;box-sizing:border-box!important}html body #tafsirIndex #p436IndexTypeCaption{display:block!important;flex:0 0 auto!important;max-width:100%!important;font:600 9px/1.15 Tahoma,Arial,sans-serif!important;white-space:nowrap!important;margin:0!important;padding:0!important;color:var(--muted,#5b7167)}html body #tafsirIndex #p436IndexTypeLabel{display:block!important;flex:0 0 auto!important;width:100%!important;max-width:100%!important;font:700 clamp(10px,2.8vw,12px)/1.15 Tahoma,Arial,sans-serif!important;white-space:pre-line!important;overflow-wrap:normal!important;text-align:center!important;margin:0!important;padding:0!important;color:var(--green,#145a43)}html body #tafsirReader #basairTafsirPrimaryTabs[data-p436-source]:not([data-p436-source="basair"]):not([data-p436-source="basair-expanded"]) [data-basair-main-tab="intro"],html body #tafsirReader #basairTafsirPrimaryTabs[data-p436-source]:not([data-p436-source="basair"]):not([data-p436-source="basair-expanded"]) [data-basair-main-tab="thread"]{display:none!important}html body #tafsirReader [data-p436-reader-source="1"] #v194T2ReaderType{display:none!important}html body #tafsirReader #p436ReaderType{display:block!important;min-width:0!important;width:100%!important;max-width:100%!important;font:700 12px/1.2 Tahoma,Arial,sans-serif!important;color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:7px;padding:5px}html body #tafsirReader[data-p436-expanded="1"] :is(#v194T2ReaderSurah,#v194T2ReaderAyah){display:none!important}html body #tafsirReader[data-p436-expanded="1"] :is(#p443ReaderSurah,#p443ReaderAyah){min-width:0!important;width:100%!important;max-width:100%!important}#tafsirReader .p443Provenance{display:block!important;padding:8px;line-height:1.5}#tafsirReader .p443Provenance summary{cursor:pointer;font-size:12px;font-weight:700}#tafsirReader .p443Provenance p{font-size:12px!important;white-space:pre-wrap}#tafsirReader .p443Library{margin:6px 0}#tafsirReader .p446RefAction{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin:6px 0}#tafsirReader .p446RefAction button{border:1px solid var(--line);border-radius:8px;padding:7px 11px;color:var(--green);background:var(--paper);font:700 12px/1.4 Tahoma,Arial,sans-serif}#tafsirReader .p446RefAction small{font:600 11px/1.5 Tahoma,Arial,sans-serif;color:var(--muted)}#tafsirReader .p446RefAction button:disabled{opacity:.65}#tafsirReader .p443SectionBody{margin:7px 0;padding:5px}#tafsirReader[data-p436-expanded="1"]:is([data-basair-main-tab="intro"],[data-basair-main-tab="thread"]) #v194T5Sentinel{display:none!important}';
// Compact native source output, not fabricate attribution or rewrite content. Only actual
// verified source rows or concise native provenance, never loading/error/source-only cards.
const r104Style=node('style','r104RefsCss');r104Style.textContent='#tafsirReader details[data-r104-references]{width:max-content;max-width:100%;margin:5px 0;padding:4px 7px!important;box-sizing:border-box;font-size:12px!important;line-height:1.4!important}#tafsirReader details[data-r104-references][open]{width:100%}#tafsirReader details[data-r104-references] summary{font-size:12px!important;line-height:1.4!important;cursor:pointer;min-height:36px;box-sizing:border-box;display:flex;align-items:center;gap:6px;touch-action:manipulation;pointer-events:auto}#tafsirReader details[data-r104-references] summary::before{content:"▸";font-size:13px}#tafsirReader details[data-r104-references][open] summary::before{content:"▾"}#tafsirReader details[data-r104-references] p{font-size:12px!important;line-height:1.6!important;white-space:pre-wrap}#tafsirReader details[data-r104-references]:not([open])>:not(summary){display:none!important}';
let r104Obs=null,r104Scheduled=false;function r104NativeRefs(){
 r104Scheduled=false;if(!reader()||(expanded&&managedType===X))return;
 for(const row of E('tafsirAyahs')?.querySelectorAll('.v194T2Ayah[data-t5-type]')||[]){
  const t=row.dataset.t5Type,body=row.querySelector('.v194T2Body');if(!body||t===X||row.classList.contains('b118CarryArticle')||body.querySelector('details[data-r104-references]')||body.querySelector('.pending,.b258AyahLoading,.v194T2Loading'))continue;
  if(t!==B&&row.dataset.p434SourceStatus!=='verified-source')continue;
  const line=body.querySelector('.b258SourceLine:not(details)');if(!line)continue;
  const detail=node('details');detail.className='p443Provenance';r104Summary(detail);
  const text=line.innerText.trim();if(text)detail.append(node('p',null,text));
  if(line.matches('button')){line.before(detail);detail.append(line)}
  else line.replaceWith(detail)
 }
}
function r104Schedule(){if(!r104Scheduled){r104Scheduled=true;w.requestAnimationFrame(r104NativeRefs)}}
// Reuse R114's one existing timer/controls. Feedback only: no second ticker,
// no fake advancement, no forced dwell change or synthetic navigation.
let r104BadgeObserver=null,r106FeedbackKey='';
function r104FollowFeedback(){
 const badge=E('basairTafsirR114Status'),label=badge?.querySelector('span');if(!label)return;
 const f=w.__BASAIR_TAFSIR_R114__?.status?.(),old='◉ قراءة تلقائية';let text=old;
 const key=[badge.hidden,badge.className,position.s,position.a,managedType,reader(),badge.querySelector('[data-r114-clock]')?.textContent,E('b114Remain')?.textContent].join('|');if(key===r106FeedbackKey)return;r106FeedbackKey=key;
 if(expanded&&managedType===X&&reader()&&f?.running&&!f.touchPaused&&position.section==='ayah'){
  const art=E('tafsirAyahs')?.querySelector('.v194T2Ayah[data-t2ayah]'),dock=d.querySelector('.bottom');
  const edge=w.innerHeight-(dock&&w.getComputedStyle(dock).display!=='none'?Math.min(125,Math.ceil(dock.getBoundingClientRect().height)+16):30);
  const left=E('b114Remain')?.textContent?.trim();
  if(art?.dataset.p434SourceStatus==='checking')text='◉ تجهيز الآية';
  else if(art&&art.getBoundingClientRect().bottom<=edge+3&&left)text='◉ الآية التالية '+left;
  else text='◉ قراءة الآية '+position.a;
 }
 if(label.textContent!==text)label.textContent=text;
}
function r104Bind(){const host=E('tafsirAyahs');if(host&&!r104Obs){r104Obs=new MutationObserver(r104Schedule);r104Obs.observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['data-p434-source-status']});r104Schedule()}
 const badge=E('basairTafsirR114Status'),clock=badge?.querySelector('[data-r114-clock]');if(badge&&clock&&!r104BadgeObserver){r104BadgeObserver=new MutationObserver(r104FollowFeedback);r104BadgeObserver.observe(clock,{childList:true,characterData:true,subtree:true});r104BadgeObserver.observe(badge,{attributes:true,attributeFilter:['hidden','class']});r104FollowFeedback()}}

(d.head||d.documentElement).append(r104Style);if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',r104Bind,{once:true});else r104Bind();w.addEventListener('load',r104Bind,{once:true});
(d.head||d.documentElement).append(style);if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',bind,{once:true});else bind();w.addEventListener('basair:p435-expanded-ready',()=>{loaded.clear();r106WarmRow=null;++r106WarmEpoch;schedule();if(expanded&&managedType===X)renderExpanded()});w.addEventListener('basair:p443-expanded-content-changed',()=>{loaded.clear();r106WarmRow=null;++r106WarmEpoch;sectionRecord=null;});
w.addEventListener('basair:p447-reference-progress',e=>{const q=e.detail;if(q?.type)renderReferenceStatus(q.type,q)});
w.addEventListener('basair:p446-reference-catalog-changed',()=>{refReads.clear();jobStates.clear();void refreshRefs(true)});
w.addEventListener('basair:p446-reference-book-changed',e=>{const t=e.detail?.type,s=Number(e.detail?.s||0);if(t){refreshReferenceRows(t,s||undefined);if(expanded&&managedType===t&&reader()&&!E('v194T107LibraryCenter')?.classList.contains('show'))void refreshReferenceStatus(t,true)}});

})(window,document);
