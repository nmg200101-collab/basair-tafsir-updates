/* P439: compact Tafsir-scoped package center (P438 signed updater preserved). Reuses the pinned P323 concise importer,
 * P434 exact Muyassar engine and P435 signed expanded catalog. No external
 * reference is presented as a downloadable verified book. */
((w,d)=>{
'use strict';if(w.__BASAIR_P437_PACKAGES__)return;
const E=id=>d.getElementById(id),O=()=>w.__BASAIR_P434_TAFSIR_OFFLINE__,X=()=>w.__BASAIR_P435_EXPANDED__,I=()=>w.__BASAIR_P323_IMPORT__,K=()=>w.__BASAIR_P323_KNOWLEDGE__,L=()=>w.__BASAIR_TAFSIR_STEP107__,S=()=>w.__BASAIR_TAFSIR_STEP2__;
const CONCISE_BYTES=3307450,CONCISE_RAW=3307442,CONCISE_SHA='cbee9dbda5dbbc89f2dfd5c1e7e8f8fab29471f5b65572d2a3faf4bf925b14e3',MAX=16*1024*1024;
const REF=[['saadi','تفسير السعدي'],['ibn_kathir','تفسير ابن كثير'],['baghawi','تفسير البغوي'],['qurtubi','تفسير القرطبي'],['jalalayn','تفسير الجلالين'],['tahrir','التحرير والتنوير'],['muharrar','التفسير المحرّر']];
const COUNTS=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const SEC={ayah:'تفسير الآيات',surah_intro:'مقدمة السورة',surah_thread:'خيط السورة'};
const num=n=>new Intl.NumberFormat('ar-u-nu-arab',{maximumFractionDigits:2}).format(n);
const size=n=>Number.isSafeInteger(n)&&n>=0?(n>=1048576?num(n/1048576)+' م.ب':num(n/1024)+' ك.ب'):'غير محدد';
const openNow=()=>!!E('v194T107LibraryCenter')?.classList.contains('show');
const delay=t=>new Promise(r=>w.setTimeout(r,t));
const sha=async a=>Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',a)),b=>b.toString(16).padStart(2,'0')).join('');
let libObserver=null,bodyObserver=null,refreshing=null,refreshAgain=false,busy=false,jobTicker=0,latest=null,conciseInstalled=false,expanded=null,message='',messageError=false,opened=false;
// P438: dedicated entry to the existing signed comprehensive updater. No new remote manifest.
const OTA=()=>w.BasairUniversalOTA;
let expandedCandidate=null,expandedCheckJob=null,expandedApplyJob=null;
function node(tag,cls,txt){const x=d.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x}
function button(label,fn,id){const b=node('button','p437PkgButton',label);b.type='button';if(id)b.id=id;b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();void fn()});return b}
function text(id,value){const x=E(id);if(x&&x.textContent!==value)x.textContent=value}
function toggle(id,disabled){const x=E(id);if(x)x.disabled=!!disabled}
function state(){const p=S()?.state?.()||{};return {s:Number(p.s)||1,a:Number(p.a)||1}}
function openSource(type){if(busy)return;const p=state();L()?.closeLibrary?.();if(type==='basair-expanded')w.__BASAIR_P436_SOURCE__?.openExpanded?.(p.s,p.a,'ayah');else S()?.open?.(p.s,p.a,type)}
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
 if(expandedCandidate){paintBadge('p439ExpandedBadge','تحديث متاح','warn');return}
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
 toggle('p437PkgPick',isBusy);toggle('p437PkgRefresh',busy);toggle('p437PkgAudit',busy||q.running||q.importing);toggle('p437PkgMuyDownload',busy||q.running||q.importing||q.verifiedSurahs===114);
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
 text('p437PkgMuySize','المحفوظ: '+size(q.verifiedBytes||0)+' من '+size(q.totalBytes||O()?.packageBytes?.()?.payloadBytes)+' · '+num((q.verifiedAyahs||0)*100/6236)+'٪');
 setProgress('p437PkgMuyProgress',q.verifiedAyahs,6236);
 text('p437PkgMuyDownload',q.verifiedSurahs===114?'مثبتة ومطابقة':q.running?'جارٍ التنزيل':q.failed?'إعادة المحاولة':q.verifiedSurahs?'استكمال التنزيل':'تنزيل الحزمة');
 refreshControls()
}
function drawConcise(s){
 const known=!!s&&Number.isSafeInteger(s.ayahs)&&Number.isSafeInteger(s.surahs);
 paintBadge('p439ConciseBadge',known?(s.ayahs===6236?'محتوى محلي':'محتوى متاح جزئيًا'):'جارٍ الفحص',known?'ready':'muted');
 text('p439ConciseAyahs',known?num(s.ayahs)+' من '+num(6236)+' آية':'الآيات غير محددة');
 text('p439ConciseSurahs',known?num(s.surahs)+' من '+num(114)+' سورة كاملة':'السور غير محددة');
 text('p437PkgConciseStatus',conciseInstalled?'حزمة الاستعادة محفوظة ومطابقة':'تحديث المحتوى ضمن التحديثات الشاملة');
 text('p439ConciseSize','ملف الاستعادة الاختياري: '+size(CONCISE_BYTES)+' (حجم الملف، لا الحجم المحلي)');
 setProgress('p437PkgConciseProgress',known?s.ayahs:0,6236)
}
function renderExpanded(s){
 expanded=s||null;const list=E('p437PkgExpandedRows');if(!list)return;list.replaceChildren();
 const p=s?.packages||[],known=!!s&&s.availability!=='catalog-unavailable',approvedBytes=p.reduce((n,x)=>n+x.size,0),installedBytes=p.filter(x=>x.state==='installed').reduce((n,x)=>n+x.size,0),coverage=completeSurahs(p);
 updateExpandedBadge();
 text('p439ExpandedAyahs',known?num(s.installedAyahs)+' من '+num(6236)+' آية':'الآيات غير محددة');
 text('p439ExpandedSurahs',known?num(coverage.complete)+' من '+num(114)+' سورة كاملة':'السور غير محددة');
 text('p437PkgExpandedStatus',!known?'تعذر قراءة الفهرس المعتمد؛ لا نفترض أنه فارغ':s.availability==='pending'?'لا توجد مادة موسّعة معتمدة بعد':num(s.installedPackages)+' / '+num(s.approvedPackages)+' حزمة · '+num(s.approvedAyahs)+' آية معتمدة'+(coverage.withContent!==coverage.complete?' · '+num(coverage.withContent)+' سورة بها محتوى':''));
 text('p439ExpandedSize',known?'الحزم المثبتة: '+size(installedBytes)+' من '+size(approvedBytes)+' معتمدة':'أحجام الحزم غير معلومة');
 setProgress('p437PkgExpandedProgress',known?s.installedPackages:0,known?s.approvedPackages:0);
 for(const [key,label] of Object.entries(SEC)){
  const group=node('section','p437PkgSection');const sub=node('b','',label);const matches=p.filter(x=>x.section===key);group.append(sub,node('small','p437PkgSub',matches.length?num(matches.filter(x=>x.state==='installed').length)+' / '+num(matches.length)+' حزمة':'لا توجد حزمة معتمدة بعد'));
  if(matches.length){const {outer:det,contents:items}=collapsible('عرض الحزم ('+num(matches.length)+')','p437PkgExpanded-'+key);let offset=0;const more=button('عرض المزيد',appendPage);items.append(more);function appendPage(){for(const m of matches.slice(offset,offset+24)){const row=node('div','p437PkgEntry');const hasOlder=p.some(x=>x.state==='installed'&&x.section===m.section&&x.surah===m.surah&&x.from===m.from&&x.to===m.to&&x.revision<m.revision);row.append(node('b','', 'سورة '+num(m.surah)+' · '+num(m.from)+'–'+num(m.to)),node('small','p437PkgSub',m.version+' · '+size(m.size)+' · '+(m.state==='installed'?'مثبتة ومطابقة':m.state==='unverified'?'غير مطابقة':hasOlder?'تحديث متاح':'متاحة')));if(m.state!=='installed'&&m.assetPath)row.append(button(hasOlder?'تثبيت التحديث':'تثبيت من التحديث',()=>act(async()=>{const r=await X().installAsset(m.id);return r.duplicate?'موجودة مسبقًا':'تم التحقق من الحزمة وحفظها'})));if(m.state!=='installed'&&!m.assetPath)row.append(node('small','','تتطلب ملف الحزمة المعتمد من الجهاز'));items.insertBefore(row,more)}offset+=24;if(offset>=matches.length)more.remove();refreshControls()}appendPage();group.append(det)}
  list.append(group)
 }
 refreshControls()
}
function expandedUpdateState(message,label,disabled=false){
 text('p438ExpandedUpdateStatus',message);text('p438ExpandedUpdateButton',label);toggle('p438ExpandedUpdateButton',disabled);updateExpandedBadge()
}
async function isExpandedUpdate(c){
 if(!c?.newer)return false;
 const changed=c.changes?.find(m=>m.id==='tafsir');if(!changed)return false;
 const catalogs=changed.assets.filter(a=>a.kind==='json'&&/^modules\/tafsir\/p[0-9]+\/expanded-catalog\.json$/.test(a.path));
 // A signed change in the compact expanded catalog is the update signal.
 // Unrelated Tafsir fixes keep its verified path and hash exactly unchanged.
 if(catalogs.length!==1)return false;
 const a=catalogs[0],path=X()?.catalogPath;
 if(!path)return false;
 if(a.path!==path)return true;
 const old=await OTA().readAsset('tafsir',path);
 return !!old&&await sha(old)!==a.sha256
}
async function checkExpandedUpdate(){
 if(expandedCheckJob)return expandedCheckJob;
 if(expandedApplyJob)return;
 expandedCandidate=null;expandedUpdateState('جارٍ فحص التحديث الموقّع…','جارٍ الفحص',true);
 expandedCheckJob=(async()=>{try{
  if(!OTA()?.ready||typeof OTA().check!=='function')throw Error('not ready');
  const c=await OTA().check();
  if(await isExpandedUpdate(c)){
   expandedCandidate=c;expandedUpdateState('يتوفر تحديث جديد لبصائر الموسّع · '+(c.manifest.title||'تحديث المحتوى')+' · '+size(c.downloadBytes),'تحديث الآن')
  }else expandedUpdateState('لا يوجد تحديث أحدث لبصائر الموسّع.','فحص تحديث بصائر الموسّع')
 }catch(_){expandedUpdateState('تعذر فحص تحديث الموسّع الآن؛ المحتوى المثبت لم يتغير.','إعادة الفحص')}})();
 try{await expandedCheckJob}finally{expandedCheckJob=null}
}
async function expandedUpdateAction(){
 if(expandedApplyJob||expandedCheckJob)return;
 if(!expandedCandidate)return checkExpandedUpdate();
 const offered=expandedCandidate;
 expandedApplyJob=(async()=>{try{
  expandedUpdateState('جارٍ تنزيل التحديث والتحقق من التوقيع…','جارٍ التحديث',true);
  // Recheck the signed candidate at the time of the deliberate user click.
  const c=await OTA().check();
  if(!await isExpandedUpdate(c)){expandedCandidate=null;expandedUpdateState('لم يعد تحديث الموسّع متاحًا.','فحص تحديث بصائر الموسّع');return}
  if(c.manifest.sequence!==offered.manifest.sequence){expandedCandidate=c;expandedUpdateState('تغير التحديث المتاح؛ راجع الإصدار الجديد.','تحديث الآن');return}
  const ok=await OTA().install(c,'manual');
  if(!ok)throw Error('not staged');
  expandedCandidate=null;expandedUpdateState('اكتمل تنزيل التحديث الموقّع؛ اضغط تطبيق في نافذة التحديثات الشاملة.','تم تنزيل التحديث',true);
  // Existing OTA owns safe activation/rollback and the Apply control, preserving reader state.
  OTA().open()
 }catch(_){expandedCandidate=offered;expandedUpdateState('تعذر إكمال التنزيل؛ التقدم والمحتوى السابق محفوظان.','إعادة المحاولة')}})();
 try{await expandedApplyJob}finally{expandedApplyJob=null}
}
function drawRefs(other){
 for(const [key] of REF){const q=other?.[key];text('p437PkgRef-'+key,key==='muharrar'?'مرجع رسمي · بدون حزمة محلية معتمدة':(q?.cachedAyahs?num(q.cachedAyahs)+' آية مخزنة · غير مدققة كحزمة':'عند الطلب · لا توجد حزمة معتمدة'))}
}
function drawLegacyImport(){
 const q=I()?.status?.();if(!q)return;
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
  try{latest=await O()?.status?.();if(latest){drawMuy(latest.muyassar);drawRefs(latest.other)}conciseInstalled=!!(await K()?.loadTafsir?.())?.installed;drawConcise(latest?.basair);renderExpanded(await X()?.status?.());drawLegacyImport()}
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
 let dt;try{dt=new w.DataTransfer();dt.items.add(file);inp.files=dt.files}catch(_){w.__BASAIR_DOWNLOADS_V211__?.open?.();throw Error('use installed import center')}
 return waitLegacy(()=>inp.dispatchEvent(new Event('change',{bubbles:true})))
}
async function importLocal(files){
 if(!files?.length||files.length>114)throw Error('عدد الملفات غير مدعوم');
 let good=0,duplicate=0,bad=0,remaining=0;
 for(let i=0;i<files.length;i++){
  const f=files[i];text('p437PkgImportState','الملف '+num(i+1)+' / '+num(files.length));
  try{
   if(!f||f.size<=0||f.size>MAX)throw Error('size');
   const head=new TextDecoder().decode(await f.slice(0,8).arrayBuffer());let schema='';
   if(head==='BQTAFS01'||f.size===CONCISE_RAW&&await sha(await f.arrayBuffer())===CONCISE_SHA){const msg=await conciseImport(f);if(msg?.includes('بالفعل'))duplicate++;else good++;continue}
   if(head!=='BQMUY001'){const j=JSON.parse(await f.text());schema=j?.schema||''}
   if(head==='BQMUY001'||schema==='basair-muyassar-surah-v1'){const r=await O().importMuyassar(f);good+=r.imported;duplicate+=r.duplicate;continue}
   if(schema==='basair-expanded-pack-v1'){const r=await X().importFile(f);if(r.duplicate)duplicate++;else good++;continue}
   throw Error('format')
  }catch(_){bad++;if(I()?.status?.()?.phase==='paused'){remaining=files.length-i-1;break}}
 }
 result('تم حفظ '+num(good)+' · موجودة مسبقًا '+num(duplicate)+' · غير مطابقة أو لم تكتمل '+num(bad)+(remaining?' · ملفات أخرى لم تبدأ '+num(remaining):'')+(I()?.status?.()?.phase==='paused'?' · الاستيراد محفوظ للاستئناف':''),bad>0);
  // Preserve the precise batch result even with some rejected files.
 return {text:message,error:bad>0}
}
function tickImport(){if(!openNow()){w.clearInterval(jobTicker);jobTicker=0;return}drawLegacyImport()}
function mount(){
 const sc=E('v194T107LibraryScroll');if(!sc||!openNow())return false;if(E('p437Packages'))return true;
 const lib=E('v194T107LibraryCenter');if(lib){lib.dataset.p439PackageOwner='1';const h=lib.querySelector('#v194T107LibraryHead>div');if(h&&!E('p439PkgHeaderSub'))h.append(field('small','p439PkgHeaderSub','','حزم مستقلة · قراءة دون اتصال'))}
 const box=field('section','p437Packages','p437PkgShelf');box.dir='rtl';
 const intro=node('header','p437PkgIntro');
 const inp=field('input','p437PkgInput');inp.type='file';inp.multiple=true;inp.hidden=true;inp.accept='.basairtafsir,.bqtafx,.basairmuyassar,.json,application/octet-stream,application/json';
 inp.addEventListener('change',()=>{const files=[...inp.files||[]];inp.value='';if(files.length)void act(()=>importLocal(files))});
 const pick=button('استيراد حزمة',()=>inp.click(),'p437PkgPick'),retry=button('استئناف الاستيراد',()=>act(async()=>{const b=E('p362ImportResume');if(!b||b.hidden)throw Error('not paused');return waitLegacy(()=>b.click())}),'p437PkgResume');
 retry.hidden=true;const refreshButton=button('تحديث الحالة',()=>{void refresh();void checkExpandedUpdate()},'p437PkgRefresh');
 const msg=field('div','p437PkgMessage','p437PkgMessage',message);msg.dataset.error=String(messageError);msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');const importProgress=progress('p437PkgImportProgress');importProgress.hidden=true;
 intro.append(actions(pick,refreshButton,retry),node('small','p437PkgSub','استيراد الملفات المعتمدة من الجهاز مباشرةً.'),inp,field('small','p437PkgImportState','p437PkgSub'),importProgress,msg);
 const basair=group('بصائر القرآن','نسختان مستقلتان','p439BasairGroup');
 const concise=card('المختصر','', 'basair');concise.querySelector('header').append(badge('p439ConciseBadge','جارٍ الفحص'));
 concise.append(metrics(countField('p439ConciseAyahs'),countField('p439ConciseSurahs')),field('small','p437PkgConciseStatus','p437PkgSub','جارٍ فحص المحتوى…'),field('small','p439ConciseSize','p439PkgSize'),progress('p437PkgConciseProgress'),actions(button('فتح المختصر',()=>openSource('basair')),button('فحص السلامة',()=>act(async()=>{const r=await O().checkBasairParts();if(!r||r.error)throw Error('audit');return 'تطابقت '+num(r.parts)+' من الأجزاء المعتمدة؛ لم يتغير المحتوى المحلي'}),'p437PkgAudit')));
 const expandedCard=card('الموسّع','', 'basair-expanded');expandedCard.querySelector('header').append(badge('p439ExpandedBadge','جارٍ الفحص'));
 const updateStatus=field('small','p438ExpandedUpdateStatus','p437PkgSub','جاهز للفحص.');updateStatus.setAttribute('role','status');updateStatus.setAttribute('aria-live','polite');
 const expandedDetails=collapsible('تفاصيل الحزم والأقسام','p439ExpandedDetails');
 expandedDetails.contents.append(field('div','p437PkgExpandedRows','p437PkgExpandedRows'));
 expandedCard.append(metrics(countField('p439ExpandedAyahs'),countField('p439ExpandedSurahs')),field('small','p437PkgExpandedStatus','p437PkgSub','جارٍ التحقق من الفهرس…'),field('small','p439ExpandedSize','p439PkgSize'),progress('p437PkgExpandedProgress'),updateStatus,actions(button('فتح الموسّع',()=>openSource('basair-expanded')),button('فحص تحديث بصائر الموسّع',expandedUpdateAction,'p438ExpandedUpdateButton')),expandedDetails.outer);
 basair.append(concise,expandedCard);
 const other=group('التفاسير الأخرى','الميسر ومصادر مرجعية','p439OtherGroup');
 const muy=card('التفسير الميسر','', 'muyassar');muy.querySelector('header').append(badge('p439MuyBadge','جارٍ الفحص'));
 muy.append(metrics(countField('p437PkgMuyCount'),countField('p439MuySurahs')),field('small','p437PkgMuyStatus','p437PkgSub'),field('small','p437PkgMuySize','p439PkgSize'),progress('p437PkgMuyProgress'),actions(button('تنزيل الحزمة',async()=>{if(w.navigator.onLine===false){result('لا يوجد اتصال؛ الحزم المحفوظة باقية.',true);return}try{const ok=await O().downloadMuyassar();result(ok?'الحزمة مكتملة ومطابقة':'تم حفظ الأجزاء المتاحة؛ يمكن استكمالها')}catch(_){result('تعذر التنزيل؛ حاول مجددًا',true)}await refresh()},'p437PkgMuyDownload'),button('إيقاف مؤقت',()=>O().pause(),'p437PkgMuyPause'),button('فتح الميسر',()=>openSource('muyassar'))));
 const {outer:references,contents:refRows}=collapsible('المصادر المرجعية الأخرى ('+num(REF.length)+')','p437PkgReferenceRows','p437PkgReferences');for(const [key,label] of REF){const row=node('div','p437PkgEntry');row.dataset.source=key;row.append(node('b','',label),field('small','p437PkgRef-'+key,'p437PkgSub','جارٍ التحقق…'),button('فتح المصدر',()=>openSource(key)));refRows.append(row)}
 other.append(muy,references);box.append(intro,basair,other);sc.prepend(box);sc.dataset.p437PackageOwner='1';
 refreshControls();return true
}
function observe(){
 const l=E('v194T107LibraryCenter');if(!l)return false;if(libObserver)return true;
 libObserver=new MutationObserver(()=>{if(openNow()){const newMount=!E('p437Packages');if(mount()&&(newMount||!opened)){opened=true;void refresh();void checkExpandedUpdate();if(!jobTicker)jobTicker=w.setInterval(tickImport,200)}}else{opened=false;w.clearInterval(jobTicker);jobTicker=0}});
 libObserver.observe(l,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});
 if(openNow()){opened=mount();void refresh();void checkExpandedUpdate();if(!jobTicker)jobTicker=w.setInterval(tickImport,200)}
 return true
}
function open(){if(!L()?.library?.())return false;observe();if(mount()&&!opened){opened=true;void refresh();void checkExpandedUpdate()}return true}
w.addEventListener('basair:p434-tafsir-progress',e=>{if(openNow())drawMuy(e.detail)});
w.addEventListener('basair-package-import-committed',()=>{if(openNow())void refresh()});
if(!observe()&&d.body){bodyObserver=new MutationObserver(()=>{if(observe())bodyObserver.disconnect()});bodyObserver.observe(d.body,{childList:true})}
w.__BASAIR_P437_PACKAGES__=Object.freeze({open,refresh,status:()=>({busy,conciseInstalled,muyassar:latest?.muyassar||null,expanded:expanded?.availability||'',message,messageError})});
})(window,document);
