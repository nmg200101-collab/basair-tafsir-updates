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
const REF=[['nasafi','مدارك التنزيل للنسفي'],['zubda','زبدة التفسير'],['tabari','تفسير الطبري'],['ibn_atiyya','المحرر الوجيز لابن عطية'],['shawkani','فتح القدير للشوكاني'],['saadi','تفسير السعدي'],['ibn_kathir','تفسير ابن كثير'],['baghawi','تفسير البغوي'],['qurtubi','تفسير القرطبي'],['jalalayn','تفسير الجلالين'],['tahrir','التحرير والتنوير'],['muharrar','التفسير المحرّر']];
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
const C=()=>w.__BASAIR_CONCISE_CONTENT__,R=()=>w.__BASAIR_REFERENCE_CONTENT__,refStates=new Map(),refJobs=new Set();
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
function openSource(type){if(busy)return;const p=state();L()?.closeLibrary?.();if(type==='basair-expanded')w.__BASAIR_P436_SOURCE__?.openExpanded?.(p.s,p.a,'ayah');else if(typeof w.__BASAIR_P436_SOURCE__?.openSource==='function')w.__BASAIR_P436_SOURCE__.openSource(p.s,p.a,type);else if(type!=='zubda')S()?.open?.(p.s,p.a,type)}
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
 const b=button(title+' ▾',()=>{contents.hidden=!contents.hidden;b.setAttribute('aria-expanded',String(!contents.hidden));b.textContent=title+(contents.hidden?' ▾':' ▴')});
 b.classList.add('p437PkgToggle');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',id);outer.append(b,contents);
 return {outer,contents}
}
function setProgress(id,value,max){const p=E(id);if(!p)return;p.max=Math.max(1,max||1);p.value=Math.min(p.max,Math.max(0,value||0))}
function result(txt,error=false){message=txt;messageError=error;const n=E('p437PkgMessage');if(n){n.textContent=txt;n.dataset.error=String(error)}}
function refreshControls(){
 const q=latest?.muyassar||{},importState=I()?.status?.()||{},isBusy=busy||q.running||q.importing||importState.busy||importState.phase==='paused';
 toggle('p437PkgPick',isBusy||!!batchJob||refJobs.size>0||[...refStates.values()].some(x=>x.running)||!!conciseApplyJob||!!expandedApplyJob);toggle('p446BatchDownload',isBusy||!!batchJob||refJobs.size>0);toggle('p446BatchStop',!batchJob||!!batchJob?.stop);for(const b of ['p442ConciseUpdateButton','p438ExpandedUpdateButton']){if(batchJob)toggle(b,true)}toggle('p437PkgRefresh',busy);toggle('p437PkgAudit',busy||q.running||q.importing);toggle('p437PkgMuyDownload',busy||!!batchJob||q.running||q.importing||q.verifiedSurahs===114);
 const pause=E('p437PkgMuyPause');if(pause)pause.hidden=!q.running;
 for(const b of E('p437PkgExpandedRows')?.querySelectorAll('button')||[])b.disabled=isBusy;
 const retry=E('p437PkgResume');if(retry)retry.hidden=importState.phase!=='paused'||importState.busy||importState.section!=='tafsir';
}
function drawMuy(q){
 if(!q)return;(latest||(latest={})).muyassar=q;
 const status=q.importing?'جارٍ فحص وحفظ الملف':q.running?'جارٍ التنزيل':q.verifiedSurahs===114?'مثبتة بالكامل ومطابقة':q.paused?'متوقف مؤقتًا؛ استكمل من آخر سورة':q.failed?'تعذر '+num(q.failed)+' سورة؛ أعد المحاولة':q.verifiedSurahs?'محفوظة جزئيًا':'غير مثبتة';
 paintBadge('p439MuyBadge',status,q.failed?'warn':q.verifiedSurahs===114?'ready':'muted');
 text('p437PkgMuyStatus',q.legacyAyahs?'ذاكرة سابقة غير مدققة: '+num(q.legacyAyahs)+' آية':'');
 text('p437PkgMuyCount',num(q.verifiedAyahs||0)+' من '+num(6236)+' آية');
 text('p439MuySurahs',num(q.verifiedSurahs||0)+' من '+num(114)+' سورة');
 text('p437PkgMuySize','حجم المحتوى: '+(q.verifiedBytes>0?size(q.verifiedBytes)+' محفوظة من ':'')+size(q.totalBytes||O()?.packageBytes?.()?.payloadBytes));
 setProgress('p437PkgMuyProgress',q.verifiedAyahs,6236);
 text('p437PkgMuyDownload',q.verifiedSurahs===114?'مثبتة ومطابقة':q.running?(q.phase==='verify'?'جارٍ التحقق':q.phase==='save'?'جارٍ الحفظ':q.phase==='prepare'?'جارٍ التجهيز':'جارٍ التنزيل'):q.failed?'إعادة المحاولة':q.verifiedSurahs?'استكمال التنزيل':'تنزيل الحزمة');
 refreshControls()
}
function drawConcise(s){
 const known=!!s&&Number.isSafeInteger(s.ayahs)&&Number.isSafeInteger(s.surahs);
 currentConciseBadge(s);
 text('p439ConciseAyahs',known?num(s.ayahs)+' من '+num(6236)+' آية':'الآيات غير محددة');
 text('p439ConciseSurahs',known?num(s.surahs)+' من '+num(114)+' سورة كاملة':'السور غير محددة');
 text('p439ConciseSize',(conciseInstalled?'ملف الاستعادة مطابق · ':'ملف الاستعادة اختياري · ')+size(CONCISE_BYTES)+' (حجم الملف)');
 setProgress('p437PkgConciseProgress',known?s.ayahs:0,6236)
}
function renderExpanded(s){
 expanded=s||null;const list=E('p437PkgExpandedRows');if(!list)return;list.replaceChildren();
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
 text('p442ConciseUpdateStatus',msg);text('p442ConciseUpdateButton',label);toggle('p442ConciseUpdateButton',disabled||!!batchJob);currentConciseBadge()
}
async function checkConciseUpdate(){
 if(conciseCheckJob)return conciseCheckJob;if(conciseApplyJob)return;
 conciseCandidate=null;clearBatchProgress('p442ConciseBatch');
 const api=C();
 if(typeof api?.check!=='function'||typeof api?.apply!=='function'){
  conciseUpdateState('لا توجد قناة تحديث مستقلة معتمدة للمختصر الآن؛ الحفظ المحلي باقٍ.','فحص السلامة');return
 }
 conciseUpdateState('جارٍ فحص تحديث المختصر…','جارٍ الفحص',true);
 conciseCheckJob=(async()=>{try{
  const c=await api.check();if(!validOffer(c))throw Error('invalid verified result');
  if(c.available){conciseCandidate=c;conciseUpdateState('تحديث المختصر متاح · '+batchMetrics(c),c.downloadBytes===0?'اعتماد الفهرس':'تنزيل التحديث')}
  else conciseUpdateState('لا توجد دفعة مختصر معتمدة جديدة.','فحص التحديث')
 }catch(_){conciseUpdateState('تعذر فحص تحديث المختصر؛ المحتوى المحلي محفوظ.','إعادة الفحص')}})();
 try{await conciseCheckJob}finally{conciseCheckJob=null}
}
async function conciseUpdateAction(){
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
  conciseCandidate=null;clearBatchProgress('p442ConciseBatch');conciseUpdateState('اكتمل تحديث المختصر'+(exactCount(r.surahs??r.installed,114)?' · '+num(r.surahs??r.installed)+' سورة':'')+'.','فحص التحديث');await refresh()
 }catch(_){conciseCandidate=null;clearBatchProgress('p442ConciseBatch');conciseUpdateState('تعذر إكمال تحديث المختصر؛ ما حُفظ بقي محفوظًا.','إعادة الفحص');await refresh()}})();
 try{await conciseApplyJob}finally{conciseApplyJob=null}
}
function expandedUpdateState(message,label,disabled=false){
 text('p438ExpandedUpdateStatus',message);text('p438ExpandedUpdateButton',label);toggle('p438ExpandedUpdateButton',disabled||!!batchJob);updateExpandedBadge()
}

async function checkExpandedUpdate(){
 if(expandedCheckJob)return expandedCheckJob;if(expandedApplyJob)return;
 expandedCandidate=null;clearBatchProgress('p442ExpandedBatch');expandedUpdateState('جارٍ فحص خادم تفسير بصائر…','جارٍ الفحص',true);
 expandedCheckJob=(async()=>{try{
 const c=await X().checkContentUpdate();
 if(!validOffer(c))throw Error('بيانات الدفعة غير مطابقة');
 if(c.available){expandedCandidate=c;expandedUpdateState('تحديث الموسّع متاح · '+batchMetrics(c)+' · '+num(c.packages)+' حزمة',c.downloadBytes===0?'اعتماد الفهرس':'تنزيل التحديث')}
 else expandedUpdateState('لا توجد دفعة موسّع معتمدة جديدة.','فحص التحديث')
 }catch(e){expandedUpdateState('تعذر فحص خادم الموسّع: '+(e?.message||'أعد المحاولة')+'؛ المحتوى المثبت محفوظ.','إعادة الفحص')}})();
 try{await expandedCheckJob}finally{expandedCheckJob=null}
}
async function expandedUpdateAction(){
 if(expandedApplyJob||expandedCheckJob)return;if(!expandedCandidate)return checkExpandedUpdate();
 const offered=expandedCandidate;expandedApplyJob=(async()=>{try{
 expandedUpdateState('جارٍ تنزيل حزم التفسير والتحقق منها…','جارٍ التحديث',true);
 batchProgress('p442ExpandedBatch',0,offered.downloadBytes,0,offered.surahs);
 const r=await X().installContentUpdate(offered.digest,(done,total,doneSurahs,totalSurahs)=>{batchProgress('p442ExpandedBatch',done,total,doneSurahs,totalSurahs);expandedUpdateState('جارٍ حفظ الحزم المعتمدة والتحقق منها…','جارٍ التحديث',true)});
 expandedCandidate=null;clearBatchProgress('p442ExpandedBatch');if(r?.freshnessConfirmed===false)expandedUpdateState('اكتمل تنزيل الحزم المتحققة؛ أعد الفحص للتأكد من أحدث محتوى.','إعادة الفحص');else expandedUpdateState('اكتمل تحديث الموسّع · '+(exactCount(r.surahs,114)?num(r.surahs)+' سورة · ':'')+num(r.installed)+' حزمة.','فحص التحديث');await refresh()
 }catch(e){expandedCandidate=null;clearBatchProgress('p442ExpandedBatch');expandedUpdateState('تعذر إكمال التنزيل: '+(e?.message||'أعد المحاولة')+'؛ الحزم المكتملة محفوظة.','إعادة الفحص');await refresh()}})();
 try{await expandedApplyJob}finally{expandedApplyJob=null}
}

function drawRefs(other){
 for(const [key] of REF){const q=other?.[key],rs=refStates.get(key);if(rs?.available===true)continue;
 text('p437PkgRef-'+key,key==='zubda'?'قراءة من المصدر · لا حزمة معتمدة':key==='muharrar'?'مرجع رسمي · تنزيل غير متاح':(q?.cachedAyahs?num(q.cachedAyahs)+' آية مخزنة · غير مدققة كحزمة':'مرجع عند الطلب · لا حزمة معتمدة'))}
}
function referenceState(key,q){
 const row=E('p442RefRow-'+key),btn=E('p442RefDownload-'+key),pause=E('p442RefPause-'+key),pr=E('p442RefProgress-'+key);if(!row)return;
 const available=q?.available===true&&(!q.type||q.type===key)&&typeof R()?.download==='function';
 if(!available){
  refStates.delete(key);if(btn)btn.hidden=false;text('p447RefInfo-'+key,'لا توجد حزمة موثقة للتنزيل');toggle(btn?.id,true);text(btn?.id,'غير متاح');if(pause)pause.hidden=true;if(pr)pr.hidden=true;
  const destination=E(key==='zubda'?'p446UnavailablePriority':'p437PkgReferenceRows');if(destination&&row.parentNode!==destination)destination.append(row);
  drawRefs(latest?.other);if(key==='zubda'){const op=E('p446RefOpen-zubda');if(op)op.hidden=false}return
 }
 refStates.set(key,q);const destination=E('p442AvailableRefs');if(destination&&row.parentNode!==destination)destination.append(row);
 let label=q.running?'جارٍ التنزيل':q.failed?'إعادة':q.paused?'استكمال':q.updateAvailable?'تحديث':q.verifiedSurahs===q.totalSurahs&&q.totalSurahs>0?'مثبتة':q.verifiedSurahs>0?'استكمال':'تنزيل';if(btn){btn.hidden=!!q.running;btn.setAttribute('aria-label',label+' '+(REF.find(x=>x[0]===key)?.[1]||''))}
 text(btn?.id,label);toggle(btn?.id,!!q.running||!!batchJob||busy||refJobs.has(key)||q.verifiedSurahs===q.totalSurahs&&q.totalSurahs>0&&!q.updateAvailable);if(pause){pause.hidden=!(q.running&&typeof R()?.pause==='function')}
 const knownSurahs=q.inventoryKnown!==false&&exactCount(q.verifiedSurahs,114)&&exactCount(q.totalSurahs,114)&&q.verifiedSurahs<=q.totalSurahs,knownAyahs=q.inventoryKnown!==false&&exactCount(q.verifiedAyahs,6236)&&exactCount(q.totalAyahs,6236)&&q.verifiedAyahs<=q.totalAyahs,knownBytes=q.inventoryKnown!==false&&exactCount(q.verifiedBytes,Number.MAX_SAFE_INTEGER)&&exactCount(q.totalBytes,Number.MAX_SAFE_INTEGER)&&q.totalBytes>0&&q.verifiedBytes<=q.totalBytes;
 const total=knownSurahs?num(q.verifiedSurahs)+' / '+num(q.totalSurahs)+' سورة':'السور غير محددة';
 const phase=q.phase==='verify'?'جارٍ التحقق':q.phase==='save'?'جارٍ الحفظ':q.phase==='prepare'?'جارٍ التجهيز':'جارٍ التنزيل';
 const current=Number.isInteger(q.currentSurah)&&q.currentSurah>0&&q.currentSurah<=114?' · سورة '+num(q.currentSurah):'';
 let status=q.inventoryKnown===false?'جارٍ فحص الموجود محليًا':q.running?phase+current+' · '+total:q.failed?'تعذر التنزيل · '+total:q.paused?'متوقف مؤقتًا · '+total:q.updateAvailable?'تحديث متاح · '+total:q.verifiedSurahs===q.totalSurahs&&q.totalSurahs>0?'مثبت بالكامل · '+total:total;
 const bytesKnown=Number.isSafeInteger(q.transferTotal)&&q.transferTotal>0;
 if(!q.running&&q.verifiedSurahs<q.totalSurahs){if(Number.isSafeInteger(q.downloadBytes)&&q.downloadBytes>0)status+=' · '+size(q.downloadBytes)+' للتنزيل';else if(knownBytes)status+=' · محتوى '+size(q.totalBytes)}
 const details=[knownAyahs?num(q.verifiedAyahs)+' / '+num(q.totalAyahs)+' آية':'',knownBytes?'حجم المحتوى: '+(q.verifiedBytes>0?size(q.verifiedBytes)+' محفوظة من ':'')+size(q.totalBytes):'',Number.isSafeInteger(q.downloadBytes)&&q.downloadBytes>0?'حجم التنزيل المعتمد: '+size(q.downloadBytes):'',bytesKnown&&q.running?'نقل الدفعة الحالية'+': '+(q.transferBytes>0?size(q.transferBytes)+' من ':'')+size(q.transferTotal):'',q.updateAvailable&&q.previousSurahs>0?num(q.previousSurahs)+' سورة من الإصدار السابق محفوظة':'',q.version?'الإصدار: '+q.version:'',q.license?'الرخصة: '+q.license:'',q.attribution||''].filter(Boolean).join(' · ');
 text('p447RefInfo-'+key,details||'تفاصيل الحزمة قيد التحقق');
 text('p437PkgRef-'+key,status);
 if(pr){pr.hidden=!knownSurahs;if(q.running&&q.phase==='transfer'&&bytesKnown)setProgress(pr.id,q.transferBytes,q.transferTotal);else if(q.running&&Number.isSafeInteger(q.phaseTotal)&&q.phaseTotal>0)setProgress(pr.id,q.phaseDone,q.phaseTotal);else if(knownSurahs)setProgress(pr.id,q.verifiedSurahs,q.totalSurahs)}

}
async function refreshReference(key){
 try{const api=R(),q=typeof api?.status==='function'?await api.status(key):null;referenceState(key,q)}catch(_){referenceState(key,null)}
}
async function refreshReferences(){await Promise.all(REF.map(([key])=>refreshReference(key)));drawBatchAvailability()}
function drawBatchAvailability(){const known=[...refStates.values()].filter(q=>q.available===true);const v=known.length;const pending=known.filter(q=>q.verifiedSurahs<q.totalSurahs).length;const suffix=v?' · '+num(v)+' حزمة مرجعية معتمدة':' · لا حزمة مرجعية إضافية معتمدة';text('p446BatchAvailability','الحزم الموثقة فقط'+suffix+(pending?' · '+num(pending)+' تحتاج تنزيلًا أو تحديثًا':''))}
async function batchDownload(){
 if(batchJob||busy||refJobs.size)return;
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
 const api=R(),state=refStates.get(key);if(batchJob||busy||refJobs.size||state?.available!==true||typeof api?.download!=='function')return;
 refJobs.add(key);referenceState(key,{...state,running:true});
 try{const r=await api.download(key,(done,total)=>{
  if(done&&typeof done==='object')referenceState(key,{...done,available:true});
  else if(exactCount(done,Number.MAX_SAFE_INTEGER)&&exactCount(total,Number.MAX_SAFE_INTEGER)&&total>0&&done<=total){const pr=E('p442RefProgress-'+key);if(pr){pr.hidden=false;setProgress(pr.id,done,total)}text('p437PkgRef-'+key,'جارٍ التنزيل: '+size(done)+' من '+size(total)+' · '+num(done/total*100)+'٪')}
 });if(r===false)result('بقيت الأجزاء المحفوظة؛ يمكن استكمال التنزيل.')
 }catch(_){result('تعذر تنزيل الحزمة؛ المحتوى المحفوظ باقٍ.',true)}finally{refJobs.delete(key);await refreshReference(key)}
}
async function pauseReference(key){try{if(typeof R()?.pause==='function')await R().pause(key)}catch(_){result('تعذر إيقاف التنزيل؛ أعد المحاولة.',true)}finally{await refreshReference(key)}}
function drawLegacyImport(){
 if(referenceImporting)return;const q=I()?.status?.();if(!q)return;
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
  try{latest=await O()?.status?.();if(latest){drawMuy(latest.muyassar);drawRefs(latest.other)}conciseInstalled=!!(await K()?.loadTafsir?.())?.installed;drawConcise(latest?.basair);await drawConciseRevision();renderExpanded(await X()?.status?.());await refreshReferences();drawLegacyImport()}
  catch(_){result('تعذر قراءة حالة بعض الحزم؛ أعد الفحص. لم يتغير المحتوى المحفوظ.',true)}
 })();try{await refreshing}finally{refreshing=null;if(refreshAgain){refreshAgain=false;w.setTimeout(()=>void refresh(),100)}}
}
async function act(fn){if(busy)return;busy=true;result('جارٍ التحقق…');refreshControls();try{const t=await fn();typeof t==='object'&&t?result(t.text,!!t.error):result(t||'اكتمل الفحص')}catch(_){result(I()?.status?.()?.phase==='paused'?'الاستيراد محفوظ؛ اضغط استئناف الاستيراد.':'تعذر إتمام العملية أو لم تطابق الحزمة مصدرها المعتمد. المحتوى المحفوظ لم يُحذف.',true)}finally{await refresh();busy=false;refreshControls()}}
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
async function importLocal(files){
 if(!files?.length||files.length>114||files.reduce((n,f)=>n+Number(f?.size||0),0)>MAXBUNDLE)throw Error('عدد أو حجم الملفات غير مدعوم');
 let good=0,duplicate=0,bad=0,remaining=0,unsupported=false,work=[],savedFiles=0,repeatFiles=0;
 referenceImporting=true;
 try{
 for(const f of files){try{const h=new TextDecoder().decode(await f.slice(0,8).arrayBuffer());if(h==='BQTALL01'){const xs=await aggregateFiles(f);if(work.length+xs.length>400)throw Error('عدد الحزم غير مدعوم');work.push(...xs)}else{if(work.length>=400)throw Error('عدد الحزم غير مدعوم');work.push(f)}}catch(_){bad++}}
 for(let i=0;i<work.length;i++){
   text('p437PkgImportState','الملف '+num(i+1)+' / '+num(work.length));try{const r=await importOne(work[i]);if(!r||!Number.isSafeInteger(r.good)||r.good<0||!Number.isSafeInteger(r.duplicate)||r.duplicate<0)throw Error('invalid result');good+=r.good;duplicate+=r.duplicate;if(r.good>0)savedFiles++;else if(r.duplicate>0)repeatFiles++;else throw Error('لم يتم حفظ ملف')}catch(e){bad++;if(String(e?.message||e).includes('لا يدعم'))unsupported=true;if(I()?.status?.()?.phase==='paused'){remaining=work.length-i-1;break}}
   // Give the UI a paint opportunity between independent documents.
   await delay(0);
 }
 const msg='ملفات حُفظت: '+num(savedFiles)+' · مكررة: '+num(repeatFiles)+' · لم تكتمل: '+num(bad)+(good||duplicate?' · وحدات محتوى جديدة '+num(good)+'، موجودة '+num(duplicate):'')+(remaining?' · ملفات لم تبدأ '+num(remaining):'')+(I()?.status?.()?.phase==='paused'?' · الاستيراد محفوظ للاستئناف':'')+(unsupported?' · الجهاز لا يدعم الحزمة المضغوطة؛ اختر النسخة العادية.':'')+(nativeSingle?' · يمكنك اختيار حزمة أخرى.':'');
 result(msg,bad>0);return {text:message,error:bad>0}
 }finally{referenceImporting=false;const pr=E('p437PkgImportProgress');if(pr)pr.hidden=true;text('p437PkgImportState','')}
}
function tickImport(){if(!openNow()){w.clearInterval(jobTicker);jobTicker=0;return}drawLegacyImport()}
function mount(){
 const sc=E('v194T107LibraryScroll');if(!sc||!openNow())return false;if(E('p437Packages'))return true;
 const lib=E('v194T107LibraryCenter');if(lib){lib.dataset.p439PackageOwner='1';const h=lib.querySelector('#v194T107LibraryHead>div');if(h&&!E('p439PkgHeaderSub'))h.append(field('small','p439PkgHeaderSub','','الحزم المثبتة تعمل دون اتصال'))}
 const box=field('section','p437Packages','p437PkgShelf');box.dir='rtl';
 const intro=node('header','p437PkgIntro'),inp=field('input','p437PkgInput');inp.type='file';inp.multiple=!nativeSingle;if(nativeSingle)inp.accept=pickerAccept;inp.setAttribute('aria-label',nativeSingle?'اختيار ملف حزمة من الجهاز':'اختيار ملف أو عدة حزم من الجهاز');
 const pick=field('label','p437PkgPick','p437PkgButton p449Picker');pick.htmlFor=inp.id;pick.append(node('span','', 'استيراد حزمة'),inp);
 // An explicit synchronous showPicker follows the same proven P323 bridge.
 // Older WebViews retain the direct native default action; no async callback.
 inp.addEventListener('click',e=>{e.stopPropagation();if(!e.isTrusted||inp.disabled)return;try{if(typeof inp.showPicker==='function'){inp.showPicker();e.preventDefault()}}catch(_){/* direct input default action remains */}});
 inp.addEventListener('change',()=>{const files=[...inp.files||[]];inp.value='';if(files.length)void act(()=>importLocal(files))});
 inp.addEventListener('cancel',()=>{if(!busy)result('لم يتم اختيار ملف؛ يمكنك إعادة فتح الاختيار.')});
 const hint=field('small','p449PickerHint','p437PkgSub',nativeSingle?'اختر حزمة واحدة أو ملف جميع التفاسير. يمكن اختيار حزمة أخرى بعد اكتمالها.':'اختر حزمة واحدة أو عدة حزم؛ يُحدد التفسير من محتوى الملف.');
 const retry=button('استئناف الاستيراد',()=>act(async()=>{const b=E('p362ImportResume');if(!b||b.hidden)throw Error('not paused');return waitLegacy(()=>b.click())}),'p437PkgResume');retry.hidden=true;
 const refreshButton=button('فحص التحديثات',async()=>{try{await R()?.check?.()}catch(_){}void refresh();void checkConciseUpdate();void checkExpandedUpdate()},'p437PkgRefresh'),msg=field('div','p437PkgMessage','p437PkgMessage',message);msg.dataset.error=String(messageError);msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');const importProgress=progress('p437PkgImportProgress');importProgress.hidden=true;
 const bulk=button('تنزيل المتاح كله',batchDownload,'p446BatchDownload'),stop=button('إيقاف',stopBatch,'p446BatchStop');stop.hidden=true;const bp=progress('p446BatchProgress');bp.hidden=true;
 intro.append(actions(pick,refreshButton,retry),actions(bulk,stop),field('small','p446BatchAvailability','p437PkgSub','جارٍ فحص الحزم المعتمدة…'),field('small','p446BatchStatus','p442Update',''),bp,hint,field('small','p437PkgImportState','p437PkgSub'),importProgress,msg);
 const basair=group('بصائر القرآن','المكتبة الخاصة بالتطبيق','p439BasairGroup');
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
 const muy=card('التفسير الميسر','', 'muyassar');muy.classList.add('p447MuyRow');muy.querySelector('header').append(badge('p439MuyBadge','جارٍ الفحص'));
 const muyDetails=moreDetails('تفاصيل','p447MuyDetails');muyDetails.contents.append(countField('p437PkgMuyCount'),field('small','p437PkgMuyStatus','p437PkgSub'),field('small','p437PkgMuySize','p439PkgSize'));muy.append(countField('p439MuySurahs'),progress('p437PkgMuyProgress'),actions(button('تنزيل الحزمة',async()=>{if(w.navigator.onLine===false){result('لا يوجد اتصال؛ الحزم المحفوظة باقية.',true);return}try{const ok=await O().downloadMuyassar();result(ok?'الحزمة مكتملة ومطابقة':'تم حفظ الأجزاء المتاحة؛ يمكن استكمالها')}catch(_){result('تعذر التنزيل؛ حاول مجددًا',true)}await refresh()},'p437PkgMuyDownload'),button('إيقاف مؤقت',()=>O().pause(),'p437PkgMuyPause'),button('فتح',()=>openSource('muyassar')),muyDetails.button),muyDetails.contents);
 const downloadable=field('div','p442AvailableRefs','p442RefList'),{outer:references,contents:refRows}=collapsible('مصادر مرجعية أخرى','p437PkgReferenceRows','p437PkgReferences');
 for(const [key,label] of REF){
  const row=field('div','p442RefRow-'+key,'p442RefRow');row.dataset.source=key;
  const copy=node('div','p442RefCopy');copy.append(node('b','',label),field('small','p437PkgRef-'+key,'p437PkgSub','جارٍ التحقق…'));const info=moreDetails('تفاصيل','p447RefDetails-'+key);info.contents.append(field('small','p447RefInfo-'+key,'p439PkgSize','تفاصيل الحزمة غير متاحة'));info.contents.classList.add('p447RefDetails');
  const down=button('غير متاح',()=>downloadReference(key),'p442RefDownload-'+key);down.disabled=true;
  const pause=button('إيقاف',()=>pauseReference(key),'p442RefPause-'+key);pause.hidden=true;
  const pr=progress('p442RefProgress-'+key);pr.hidden=true;
  const op=button('فتح',()=>openSource(key),'p446RefOpen-'+key);if(key==='zubda')op.textContent='المصدر';row.append(copy,actions(down,pause,op,info.button),pr,info.contents);refRows.append(row)
 }
 other.append(muy,downloadable,field('div','p446UnavailablePriority','p442RefList'),references);box.append(intro,basair,other);sc.prepend(box);sc.dataset.p437PackageOwner='1';
 refreshControls();return true
}
function observe(){
 const l=E('v194T107LibraryCenter');if(!l)return false;if(libObserver)return true;
 libObserver=new MutationObserver(()=>{if(openNow()){const newMount=!E('p437Packages');if(mount()&&(newMount||!opened)){opened=true;void refresh();void checkConciseUpdate();void checkExpandedUpdate();if(!jobTicker)jobTicker=w.setInterval(tickImport,200)}}else{opened=false;w.clearInterval(jobTicker);jobTicker=0}});
 libObserver.observe(l,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});
 if(openNow()){opened=mount();void refresh();void checkConciseUpdate();void checkExpandedUpdate();if(!jobTicker)jobTicker=w.setInterval(tickImport,200)}
 return true
}
function open(){if(!L()?.library?.())return false;observe();if(mount()&&!opened){opened=true;void refresh();void checkConciseUpdate();void checkExpandedUpdate()}return true}
w.addEventListener('basair:p447-reference-progress',e=>{if(openNow()&&e.detail?.type)referenceState(e.detail.type,{...refStates.get(e.detail.type),...e.detail})});
w.addEventListener('basair:p446-reference-catalog-changed',()=>{if(openNow()&&!referenceImporting&&!busy)void refreshReferences()});
w.addEventListener('basair:p446-reference-book-changed',e=>{if(openNow()&&!referenceImporting&&!busy&&e.detail?.type&&!refStates.get(e.detail.type)?.running)void refreshReference(e.detail.type)});
let muyPaintAt=0,muyImportShown=false;w.addEventListener('basair:p434-tafsir-progress',e=>{if(openNow()){const q=e.detail;if(referenceImporting&&q?.importing){const now=performance.now();if(muyImportShown&&q.verifiedSurahs<114&&now-muyPaintAt<1200)return;muyImportShown=true;muyPaintAt=now;drawMuy(q);const p=E('p437PkgImportProgress');if(p){p.hidden=false;setProgress(p.id,q.verifiedSurahs,114)}text('p437PkgImportState','جارٍ التحقق من حزمة الميسر وحفظها · '+num(q.verifiedSurahs||0)+' / '+num(114)+' سورة')}else{muyImportShown=false;drawMuy(q)}}});
w.addEventListener('basair-package-import-committed',()=>{if(openNow())void refresh()});
if(!observe()&&d.body){bodyObserver=new MutationObserver(()=>{if(observe())bodyObserver.disconnect()});bodyObserver.observe(d.body,{childList:true})}
w.__BASAIR_P437_PACKAGES__=Object.freeze({open,refresh,status:()=>({busy,pickerMode:nativeSingle?'android-single':'browser-multiple',conciseInstalled,muyassar:latest?.muyassar||null,expanded:expanded?.availability||'',expandedBatch:expandedCandidate?{surahs:expandedCandidate.surahs,bytes:expandedCandidate.downloadBytes}:null,conciseBatch:conciseCandidate?{surahs:conciseCandidate.surahs,bytes:conciseCandidate.downloadBytes}:null,message,messageError})});
})(window,document);
