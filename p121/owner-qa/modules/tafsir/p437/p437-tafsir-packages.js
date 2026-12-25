/* P437: Tafsir-scoped package center. Reuses the pinned P323 concise importer,
 * P434 exact Muyassar engine and P435 signed expanded catalog. No external
 * reference is presented as a downloadable verified book. */
((w,d)=>{
'use strict';if(w.__BASAIR_P437_PACKAGES__)return;
const E=id=>d.getElementById(id),O=()=>w.__BASAIR_P434_TAFSIR_OFFLINE__,X=()=>w.__BASAIR_P435_EXPANDED__,I=()=>w.__BASAIR_P323_IMPORT__,K=()=>w.__BASAIR_P323_KNOWLEDGE__,L=()=>w.__BASAIR_TAFSIR_STEP107__,S=()=>w.__BASAIR_TAFSIR_STEP2__;
const CONCISE_BYTES=3307450,CONCISE_RAW=3307442,CONCISE_SHA='cbee9dbda5dbbc89f2dfd5c1e7e8f8fab29471f5b65572d2a3faf4bf925b14e3',MAX=16*1024*1024;
const REF=[['saadi','تفسير السعدي'],['ibn_kathir','تفسير ابن كثير'],['baghawi','تفسير البغوي'],['qurtubi','تفسير القرطبي'],['jalalayn','تفسير الجلالين'],['tahrir','التحرير والتنوير'],['muharrar','التفسير المحرّر']];
const SEC={ayah:'تفسير الآيات',surah_intro:'مقدمة السورة',surah_thread:'خيط السورة'};
const num=n=>new Intl.NumberFormat('ar-u-nu-arab',{maximumFractionDigits:2}).format(n);
const size=n=>Number.isSafeInteger(n)&&n>=0?(n>=1048576?num(n/1048576)+' م.ب':num(n/1024)+' ك.ب'):'غير محدد';
const openNow=()=>!!E('v194T107LibraryCenter')?.classList.contains('show');
const delay=t=>new Promise(r=>w.setTimeout(r,t));
const sha=async a=>Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',a)),b=>b.toString(16).padStart(2,'0')).join('');
let libObserver=null,bodyObserver=null,refreshing=null,refreshAgain=false,busy=false,jobTicker=0,latest=null,conciseInstalled=false,expanded=null,message='',messageError=false,opened=false;
function node(tag,cls,txt){const x=d.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x}
function button(label,fn,id){const b=node('button','p437PkgButton',label);b.type='button';if(id)b.id=id;b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();void fn()});return b}
function text(id,value){const x=E(id);if(x&&x.textContent!==value)x.textContent=value}
function toggle(id,disabled){const x=E(id);if(x)x.disabled=!!disabled}
function state(){const p=S()?.state?.()||{};return {s:Number(p.s)||1,a:Number(p.a)||1}}
function openSource(type){if(busy)return;const p=state();L()?.closeLibrary?.();if(type==='basair-expanded')w.__BASAIR_P436_SOURCE__?.openExpanded?.(p.s,p.a,'ayah');else S()?.open?.(p.s,p.a,type)}
function card(title,sub,kind){
 const n=node('article','p437PkgCard');n.dataset.source=kind;const head=node('header','p437PkgCardHead');head.append(node('b','',title),node('small','p437PkgSub',sub));n.append(head);return n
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
 text('p437PkgMuyStatus',status+(q.legacyAyahs?' · ذاكرة سابقة غير مدققة: '+num(q.legacyAyahs)+' آية':''));
 text('p437PkgMuyCount',num(q.verifiedSurahs||0)+' / ١١٤ سورة · '+num(q.verifiedAyahs||0)+' / ٦٢٣٦ آية · '+num((q.verifiedAyahs||0)*100/6236)+'٪');
 text('p437PkgMuySize','الحجم المحفوظ: '+size(q.verifiedBytes||0)+' من '+size(q.totalBytes||O()?.packageBytes?.()?.payloadBytes));
 setProgress('p437PkgMuyProgress',q.verifiedAyahs,6236);
 text('p437PkgMuyDownload',q.verifiedSurahs===114?'مثبتة ومطابقة':q.running?'جارٍ التنزيل':q.failed?'إعادة المحاولة':q.verifiedSurahs?'استكمال التنزيل':'تنزيل الحزمة');
 refreshControls()
}
function drawConcise(s){
 text('p437PkgConciseStatus','محتوى محلي مدمج: '+num(s?.ayahs||0)+' / ٦٢٣٦ آية · '+(conciseInstalled?'حزمة استعادة مطابقة محفوظة':'حزمة الاستعادة اختيارية'));
 setProgress('p437PkgConciseProgress',s?.ayahs,6236);
}
function renderExpanded(s){
 expanded=s||null;const list=E('p437PkgExpandedRows');if(!list)return;list.replaceChildren();
 const p=s?.packages||[],approvedBytes=p.reduce((n,x)=>n+x.size,0),installedBytes=p.filter(x=>x.state==='installed').reduce((n,x)=>n+x.size,0);
 text('p437PkgExpandedStatus',s?.availability==='pending'?'بانتظار المحتوى الموسّع المعتمد؛ لا يعرض المختصر بدلًا منه':s?.availability==='catalog-unavailable'?'الفهرس المعتمد غير متاح الآن':num(s?.installedPackages||0)+' / '+num(s?.approvedPackages||0)+' حزمة معتمدة · '+size(installedBytes)+' / '+size(approvedBytes));
 setProgress('p437PkgExpandedProgress',s?.installedPackages,s?.approvedPackages);
 for(const [key,label] of Object.entries(SEC)){
  const group=node('section','p437PkgSection');const sub=node('b','',label);const matches=p.filter(x=>x.section===key);group.append(sub,node('small','p437PkgSub',matches.length?num(matches.filter(x=>x.state==='installed').length)+' / '+num(matches.length)+' حزمة':'لا توجد حزمة معتمدة بعد'));
  if(matches.length){const {outer:det,contents:items}=collapsible('عرض الحزم ('+num(matches.length)+')','p437PkgExpanded-'+key);let offset=0;const more=button('عرض المزيد',appendPage);items.append(more);function appendPage(){for(const m of matches.slice(offset,offset+24)){const row=node('div','p437PkgEntry');const hasOlder=p.some(x=>x.state==='installed'&&x.section===m.section&&x.surah===m.surah&&x.from===m.from&&x.to===m.to&&x.revision<m.revision);row.append(node('b','', 'سورة '+num(m.surah)+' · '+num(m.from)+'–'+num(m.to)),node('small','p437PkgSub',m.version+' · '+size(m.size)+' · '+(m.state==='installed'?'مثبتة ومطابقة':m.state==='unverified'?'غير مطابقة':hasOlder?'تحديث متاح':'متاحة')));if(m.state!=='installed'&&m.assetPath)row.append(button(hasOlder?'تثبيت التحديث':'تثبيت من التحديث',()=>act(async()=>{const r=await X().installAsset(m.id);return r.duplicate?'موجودة مسبقًا':'تم التحقق من الحزمة وحفظها'})));if(m.state!=='installed'&&!m.assetPath)row.append(node('small','','تتطلب ملف الحزمة المعتمد من الجهاز'));items.insertBefore(row,more)}offset+=24;if(offset>=matches.length)more.remove();refreshControls()}appendPage();group.append(det)}
  list.append(group)
 }
 refreshControls()
}
function drawRefs(other){
 for(const [key] of REF){const q=other?.[key];text('p437PkgRef-'+key,key==='muharrar'?'مرجع رسمي؛ لا توجد حزمة محلية معتمدة':(q?.cachedAyahs?num(q.cachedAyahs)+' آية في الذاكرة السابقة · غير مدققة كحزمة':'عرض الآيات عند الطلب؛ لا توجد حزمة كاملة معتمدة'))}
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
 const box=field('section','p437Packages','p437PkgShelf');box.dir='rtl';
 const intro=node('header','p437PkgIntro');intro.append(node('b','','الحزم والتنزيلات'),node('small','','مصادر مستقلة · تحقق قبل الحفظ · قراءة دون اتصال للحزم المثبتة'));
 const inp=field('input','p437PkgInput');inp.type='file';inp.multiple=true;inp.hidden=true;inp.accept='.basairtafsir,.bqtafx,.basairmuyassar,.json,application/octet-stream,application/json';
 inp.addEventListener('change',()=>{const files=[...inp.files||[]];inp.value='';if(files.length)void act(()=>importLocal(files))});
 const pick=button('استيراد من الجهاز',()=>inp.click(),'p437PkgPick'),retry=button('استئناف الاستيراد',()=>act(async()=>{const b=E('p362ImportResume');if(!b||b.hidden)throw Error('not paused');return waitLegacy(()=>b.click())}),'p437PkgResume');
 retry.hidden=true;const refreshButton=button('تحديث الحالة',()=>refresh(),'p437PkgRefresh');
 const msg=field('div','p437PkgMessage','p437PkgMessage',message);msg.dataset.error=String(messageError);msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');const importProgress=progress('p437PkgImportProgress');importProgress.hidden=true;
 intro.append(actions(pick,refreshButton,retry),node('small','p437PkgSub','ملفات المختصر BQTAFS01، وحزمة الميسر أو سورها المعتمدة، وحزم الموسّع المعتمدة فقط.'),inp,field('small','p437PkgImportState','p437PkgSub'),importProgress,msg);
 const concise=card('بصائر القرآن المختصر','مادة المشروع · استعادة اختيارية دون استبدال الموجود','basair');
 concise.append(field('small','p437PkgConciseStatus','p437PkgStatus','جارٍ فحص المحتوى…'),node('small','p437PkgSub','حجم حزمة الاستعادة: '+size(CONCISE_BYTES)),progress('p437PkgConciseProgress'),actions(button('فتح المختصر',()=>openSource('basair')),button('فحص الأجزاء المعتمدة',()=>act(async()=>{const r=await O().checkBasairParts();if(!r||r.error)throw Error('audit');return 'تطابقت '+num(r.parts)+' من الأجزاء المعتمدة؛ لم يتغير المحتوى المحلي'}),'p437PkgAudit')),node('small','p437PkgSub','تحديث المحتوى من التحديثات الشاملة الموقّعة.'));
 const muy=card('التفسير الميسر','QuranEnc · مجمع الملك فهد · حزمة v1','muyassar');muy.append(field('small','p437PkgMuyStatus','p437PkgStatus','جارٍ الفحص…'),field('small','p437PkgMuyCount','p437PkgSub'),field('small','p437PkgMuySize','p437PkgSub'),progress('p437PkgMuyProgress'),actions(button('تنزيل الحزمة',async()=>{if(w.navigator.onLine===false){result('لا يوجد اتصال؛ الحزم المحفوظة باقية.',true);return}try{const ok=await O().downloadMuyassar();result(ok?'الحزمة مكتملة ومطابقة':'تم حفظ الأجزاء المتاحة؛ يمكن استكمالها')}catch(_){result('تعذر التنزيل؛ حاول مجددًا',true)}await refresh()},'p437PkgMuyDownload'),button('إيقاف مؤقت',()=>O().pause(),'p437PkgMuyPause'),button('فتح الميسر',()=>openSource('muyassar'))));
 const expandedCard=card('بصائر القرآن الموسّع','محتوى مستقل عن المختصر · حماية مراجعات المحتوى','basair-expanded');expandedCard.append(field('small','p437PkgExpandedStatus','p437PkgStatus','جارٍ التحقق من الفهرس…'),progress('p437PkgExpandedProgress'),field('div','p437PkgExpandedRows','p437PkgExpandedRows'),actions(button('فتح الموسّع',()=>openSource('basair-expanded'))));
 const {outer:references,contents:refRows}=collapsible('التفاسير المرجعية الأخرى ('+num(REF.length)+')','p437PkgReferenceRows','p437PkgReferences');for(const [key,label] of REF){const row=node('div','p437PkgEntry');row.dataset.source=key;row.append(node('b','',label),field('small','p437PkgRef-'+key,'p437PkgSub','جارٍ التحقق…'),button('فتح المصدر',()=>openSource(key)));refRows.append(row)}
 box.append(intro,concise,muy,expandedCard,references);sc.prepend(box);sc.dataset.p437PackageOwner='1';
 refreshControls();return true
}
function observe(){
 const l=E('v194T107LibraryCenter');if(!l)return false;if(libObserver)return true;
 libObserver=new MutationObserver(()=>{if(openNow()){const newMount=!E('p437Packages');if(mount()&&(newMount||!opened)){opened=true;void refresh();if(!jobTicker)jobTicker=w.setInterval(tickImport,200)}}else{opened=false;w.clearInterval(jobTicker);jobTicker=0}});
 libObserver.observe(l,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});
 if(openNow()){opened=mount();void refresh();if(!jobTicker)jobTicker=w.setInterval(tickImport,200)}
 return true
}
function open(){if(!L()?.library?.())return false;observe();if(mount()&&!opened){opened=true;void refresh()}return true}
w.addEventListener('basair:p434-tafsir-progress',e=>{if(openNow())drawMuy(e.detail)});
w.addEventListener('basair-package-import-committed',()=>{if(openNow())void refresh()});
if(!observe()&&d.body){bodyObserver=new MutationObserver(()=>{if(observe())bodyObserver.disconnect()});bodyObserver.observe(d.body,{childList:true})}
w.__BASAIR_P437_PACKAGES__=Object.freeze({open,refresh,status:()=>({busy,conciseInstalled,muyassar:latest?.muyassar||null,expanded:expanded?.availability||'',message,messageError})});
})(window,document);
