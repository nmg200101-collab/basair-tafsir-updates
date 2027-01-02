/* General Downloads presentation and content router; delegates validated imports
 * to P323 and P453, without writing any content store or touching Tilawa. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P459_GENERAL__)return;
const E=id=>d.getElementById(id), Q=()=>w.__BASAIR_TAFSIR_IMPORT_QUEUE__, L=()=>w.__BASAIR_P323_IMPORT__, V=()=>w.__BASAIR_DOWNLOADS_V211__;
// P731: mirror the actual native chooser gate (MODE_OPEN + Basair accept marker).
// The Android activity launches ACTION_OPEN_DOCUMENT '*/*'; data validators,
// not the accept tokens or file names, determine the supported package type.
const nativeSingle=!!(w.BasairNativeMushaf||w.BasairApp||w.BasairSpeech||/Android.*(?:; wv\)|Version\/4\.0)/i.test(w.navigator?.userAgent||'')&&(/\bwv\b/i.test(w.navigator?.userAgent||'')||w.location?.protocol==='file:'));
const pickerAccept='application/vnd.basair.offline-package,.basair';
const visible=()=>!!E('v211DownloadSheet')?.classList.contains('open');
const wrapped=new Set(['BQREF001','BQREF002','BQTALL01','BQMUY001','BQALL001']);
let processing=false,note='',installed=false,observer=null,domObserver=null,observedSheet=null,priorOpen=false,focus='',timer=0,hydratedQueue=null,hydratingQueue=null,failedQueue=null,recovery=false,scheduled=false,mountRuns=0,audioMounts=0;
const el=(tag,id,cls,text)=>{const x=d.createElement(tag);if(id)x.id=id;if(cls)x.className=cls;if(text)x.textContent=text;return x};
const set=(x,t)=>{if(x&&x.textContent!==t)x.textContent=t};
const pending=q=>['copying','ready','running','paused','error'].includes(q?.phase);
const wait=ms=>new Promise(r=>w.setTimeout(r,ms));
// Reuse the durable queue's memoized hydration before offering an alternate import.
function hydrateQueue(api){
 if(!api||hydratedQueue===api||hydratingQueue===api||failedQueue===api||typeof api.init!=='function')return;
 hydratingQueue=api;Promise.resolve().then(()=>api.init()).then(()=>{
  if(Q()===api){hydratedQueue=api;failedQueue=null}
 },()=>{if(Q()===api)failedQueue=api}).finally(()=>{
  if(hydratingQueue===api)hydratingQueue=null;update()
 });
}
function pickerState(){
 const api=Q(),legacy=L(),q=api?.status?.(),l=legacy?.status?.(),old=E('p323ImportButton');
 const known=!api||hydratedQueue===api;
 const native=w.basairNativePackStatus?.(),nativeBusy=['queued','checking','paused'].includes(native?.state);
 const legacyIdle=!!old&&!old.disabled&&!!l&&!l.busy&&l.phase!=='paused'&&!processing&&!nativeBusy&&!ownerBusy;
 return {smart:known&&!!api?.stage&&!!legacy?.installStaged&&!!legacy?.auditStaged&&legacyIdle&&!!q&&!q.busy&&(!pending(q)||q.phase==='copying'),
  original:known&&legacyIdle&&(!api||!!q&&!q.busy&&!pending(q)),originalPresent:!!old&&!!E('p323ImportInput'),queueUnknown:!known,nativeBusy};
}
function pickSmart(input){
 if(!pickerState().smart)return;
 if(!input||input.disabled)return;
 // Secondary row actions retain synchronous native-compatible activation.
 // The primary picker does NOT depend on this programmatic helper: its
 // real input is the visible direct hit target.
 if(nativeSingle){input.multiple=false;input.accept=pickerAccept;}
 try{if(typeof input.showPicker==='function'){input.showPicker();return}}catch(_){}
 try{input.click()}catch(_){recovery=true;note='تعذّر فتح اختيار الملفات. خيارات الاستعادة متاحة عندما لا توجد عملية معلّقة.';update()}
}
function pickOriginal(){
 if(!pickerState().original)return;
 // Explicit user choice only: never forward a selected or failed smart file.
 E('p323ImportButton')?.click()
}
function hasNativeMushaf(){return typeof w.BasairNativeMushaf?.chooseMushaf==='function'&&typeof w.BasairNativeMushaf?.importStatus==='function'}
let nativeWaitAt=0,nativeWaitTimer=0;
function nativeRouteState(availability){const n=E('nativeImportMushaf'),reserved=hasNativeMushaf()||!!n;if(!reserved)return {reserved:false,disabled:!availability.smart};if(n){nativeWaitAt=0;if(nativeWaitTimer){w.clearTimeout(nativeWaitTimer);nativeWaitTimer=0}return {reserved:true,disabled:!availability.original||!!n.disabled,waiting:false,expired:false}}if(!nativeWaitAt)nativeWaitAt=Date.now();const elapsed=Date.now()-nativeWaitAt,expired=elapsed>=5000;if(!expired&&!nativeWaitTimer)nativeWaitTimer=w.setTimeout(()=>{nativeWaitTimer=0;update()},Math.max(1,5000-elapsed));return {reserved:true,disabled:true,waiting:true,expired}}
function pickNative(){if(!pickerState().original)return;const n=E('nativeImportMushaf');if(n&&!n.disabled)n.click();}
const kinds={reference:'تفاسير مرجعية',muyassar:'التفسير الميسر',device:'حزمة الجهاز',audio:'صوت القارئ',vector:'طبعة رقمية',legacy:'حزمة محتوى'};
const types={pages:'المصحف',meanings:'معاني الكلمات',irab:'الإعراب',audio:'الصوت',vector:'الطبعة الرقمية',expanded:'بصائر الموسع',concise:'بصائر المختصر',muyassar:'الميسر',tafsir:'التفسير'};
const states={pending:'في الانتظار',running:'جارٍ التحقق والحفظ',done:'تم التحقق والحفظ',error:'تعذر إكمال الحزمة'};
let jobsBox=null;const jobRows=new Map();
function renderItems(q){const box=E('p459Jobs');if(!box||!visible())return;
 if(jobsBox!==box){jobsBox=box;jobRows.clear()}
 const items=q?.items||[];box.hidden=!items.length;
 const disclosure=E('p833QueueDetails');
 if(disclosure){disclosure.hidden=!items.length;set(E('p833QueueSummary'),'تفاصيل الحزم ('+items.length+')');
  const phase=q?.phase||'';if(phase==='error'&&disclosure.dataset.lastPhase!=='error')disclosure.open=true;
  if(disclosure.dataset.lastPhase!==phase)disclosure.dataset.lastPhase=phase}

 const live=new Set(items.map(i=>i.index));for(const [key,row] of jobRows)if(!live.has(key)){row.line.remove();jobRows.delete(key)}
 for(const i of items){
  let row=jobRows.get(i.index),sig=JSON.stringify(i);if(row?.sig===sig)continue;
  if(!row){const line=el('li','','p459Job'),name=el('b'),status=el('span','','p459JobState'),error=el('small','','p459JobError');line.append(name,status,error);box.append(line);row={line,name,status,error};jobRows.set(i.index,row)}
  row.sig=sig;const names=(i.types||[]).map(x=>types[x]||String(x)).join('، ');
  set(row.name,'الحزمة '+(Number(i.index)+1)+' · '+(names||(i.hintType?'نوع أولي: '+(types[i.hintType]||i.hintType):null)||kinds[i.kind]||'حزمة محتوى'));
  set(row.status,(states[i.status]||'حالة غير معروفة')+' · '+(i.verified||0)+' / '+(i.expected||'…'));
  row.error.hidden=!i.error;set(row.error,i.error?(/SyntaxError|Unexpected token|invalid JSON/i.test(i.error)?'صيغة الحزمة غير مدعومة أو الملف تالف؛ لم يُثبت المحتوى.':String(i.error)):'');
 }
}
let badgeTargets=[],badgeDirty=true;
// Inline style guard also supports older Android WebViews without :has.
const legacyIndexButtons=new Map();
function normalizeIndexDownload(){
 const root=E('tilawaIndex'),modern=root?.querySelector('[data-b265-tool="downloads"]'),targets=new Set(modern?[...root.querySelectorAll('#v209DownloadTool,#v210DownloadTool,#v110MiniDownloads,#v190HomeDownloads')].filter(n=>n!==modern):[]);
 for(const [n,prior] of legacyIndexButtons){
  if(targets.has(n))continue;legacyIndexButtons.delete(n);
  if(n.dataset.p488IndexLegacy!=='1')continue;
  delete n.dataset.p488IndexLegacy;
  if(prior.hidden===null)n.removeAttribute('hidden');else n.setAttribute('hidden',prior.hidden);
  if(prior.aria===null)n.removeAttribute('aria-hidden');else n.setAttribute('aria-hidden',prior.aria);
  if(prior.tab===null)n.removeAttribute('tabindex');else n.setAttribute('tabindex',prior.tab);
  if(prior.display)n.style.setProperty('display',prior.display,prior.priority);else n.style.removeProperty('display');
 }
 for(const n of targets){
  if(!legacyIndexButtons.has(n))legacyIndexButtons.set(n,{hidden:n.getAttribute('hidden'),aria:n.getAttribute('aria-hidden'),tab:n.getAttribute('tabindex'),display:n.style.getPropertyValue('display'),priority:n.style.getPropertyPriority('display')});
  if(n.dataset.p488IndexLegacy!=='1')n.dataset.p488IndexLegacy='1';
  if(!n.hidden)n.hidden=true;if(n.getAttribute('aria-hidden')!=='true')n.setAttribute('aria-hidden','true');if(n.tabIndex!==-1)n.tabIndex=-1;if(n.style.getPropertyValue('display')!=='none'||n.style.getPropertyPriority('display')!=='important')n.style.setProperty('display','none','important');
 }
}
function badge(q){
 const active=['copying','ready','running','paused','error'].includes(q?.phase),complete=q?.phase==='complete';
 // Keep the visible index control informed while the sheet is closed;
 // the legacy dock is hidden in modern Tilawa.
 const msg=q?.phase==='copying'?'نسخ '+Math.floor(100*(q.stagedBytes||0)/Math.max(1,q.totalBytes||0))+'٪':q?.phase==='running'?'استيراد '+(q.verifiedUnits||0)+'/'+(q.totalUnits||'…'):q?.phase==='error'?'مراجعة الاستيراد':q?.phase==='paused'?'استئناف الاستيراد':q?.phase==='ready'?'استيراد جارٍ':complete?'اكتمل الاستيراد':'';
 // Discover actual controls only on their mount/route changes, not on every
 // progress tick or unrelated reader subtree mutation. Existing status stays live.
 if(badgeDirty){normalizeIndexDownload();badgeTargets=Array.from(d.querySelectorAll('#dockDownloads,[data-b265-tool="downloads"]'));badgeDirty=false}
 badgeTargets=badgeTargets.filter(x=>x.isConnected);
 const show=!!(active||complete),title=msg?'التنزيلات · '+msg:'التنزيلات';
 for(const x of badgeTargets){
  let b=x.querySelector(':scope>.p459DockState');if(!b&&show){b=el('span',x.id==='dockDownloads'?'p459DockState':'','p459DockState');b.setAttribute('aria-hidden','true');x.append(b)}
  if(b){if(b.hidden===show)b.hidden=!show;set(b,msg)}
  if(x.title!==title)x.title=title;
  if(x.getAttribute('aria-label')!==title)x.setAttribute('aria-label',title)
 }
}
async function classify(f){
 if(!f||typeof f.slice!=='function'||f.size<8)return 'legacy';
 const h=new TextDecoder().decode(await f.slice(0,8).arrayBuffer());
 if(h==='BQVP0001')return 'vector';if(h==='BQAUCH01')return 'audio';if(wrapped.has(h))return 'tafsir';
 // Known signed JSON packages only. Do not rely on filename/extension.
 // Limit the sniff to the queue's bounded legacy parser (16 MiB).
 if(f.size<=16*1024*1024&&/^\s*(?:\uFEFF)?\s*\{/.test(h)){
  try{const schema=JSON.parse(await f.text())?.schema;if(schema==='basair-expanded-pack-v1'||schema==='basair-muyassar-surah-v1')return 'tafsir'}catch(_){}
 }
 return 'legacy'; // P323's actual registered handlers decide, including unknown rejection.
}
function openTafsirLibrary(){openUnified('tafsir')}
function narrator(){return w.__BASAIR_TAFSIR_NATIQ_P132__}
function mountNarrator(){
 const host=E('p498NarratorBody');if(!host||E('p498NarratorStatus'))return;
 const status=el('p','p498NarratorStatus','p459Hint');status.setAttribute('role','status');
 const info=el('p','p498NarratorInfo','p459Hint','يُدار تنزيل الصوت المحلي بواسطة محرك تحويل النص إلى كلام في الهاتف.');
 const install=el('button','p498NarratorInstall','p459Link','تنزيل بيانات الصوت من محرك الهاتف');install.type='button';install.hidden=true;
 install.onclick=()=>{const owner=narrator();if(!owner?.voiceStatus?.().installAvailable)return;if(!owner.installVoiceData?.())set(status,'تعذر فتح تنزيل بيانات الصوت. راجع إعدادات الهاتف.');};
 const refresh=el('button','p498NarratorRefresh','p459LegacyPick','إعادة فحص الصوت');refresh.type='button';refresh.onclick=()=>{narrator()?.refreshVoiceData?.();updateNarrator()};
 const settings=el('button','p498NarratorSettings','p459Link','اختيار صوت الناطق وإعداداته');settings.type='button';settings.onclick=()=>{const owner=narrator();if(!owner?.settings)return;V()?.close();owner.settings()};
 const pack=el('p','p498NarratorImport','p459Hint','استيراد حزمة الناطق: لا توجد حزمة صوت معتمدة متوافقة الآن. لا تُستورد حزم القارئ أو التفسير كصوت للناطق.');
 host.append(status,info,install,refresh,settings,pack);
}
function updateNarrator(){
 const host=E('p498NarratorBody');if(!host)return;
 mountNarrator();if(host.hidden)return;
 const owner=narrator(),s=owner?.voiceStatus?.();
 const status=E('p498NarratorStatus'),install=E('p498NarratorInstall'),refresh=E('p498NarratorRefresh'),settings=E('p498NarratorSettings'),info=E('p498NarratorInfo');
 if(!s){set(status,'جارٍ تجهيز أدوات الصوت أو يلزم الإصدار المتوافق.');install.hidden=true;refresh.disabled=true;settings.disabled=!owner?.settings;return;}
 set(status,s.localAvailable?'صوت محلي متاح · '+(s.selected?.name||'العربية'):s.networkAvailable?'محرك الهاتف المتصل متاح · لا يوجد صوت محلي':s.offline?'لا صوت محلي متاح، والاتصال غير متاح':'لا صوت عربي جاهز الآن');
 set(info,s.installAvailable?'يقوم محرك الهاتف بتنزيل بيانات الصوت؛ أعد الفحص بعد اكتمال التنزيل.':'لتنزيل الصوت، افتح إعدادات الهاتف ← تحويل النص إلى كلام ← تثبيت بيانات الصوت ← العربية.');
 install.hidden=!s.installAvailable;refresh.disabled=false;settings.disabled=!owner.settings;
}
let voicePaintAt=0;
function updateReadingInfo(){
 const fs=w.__BASAIR_P465_FONTS__?.status?.(),rows=fs?.rows||[];
 const names={uthmani:'العثماني',digital:'النسخ',ruqaa:'الرقعة',traditional:'التقليدي'};
 const fontRows=rows.filter(x=>['uthmani','digital','ruqaa','traditional'].includes(x.id));
 const labels=fontRows.map(x=>(names[x.id]||x.label)+': '+(x.state==='ready'?'جاهز':x.state==='loading'||x.state==='waiting'?'جارٍ التجهيز':'غير جاهز'));
 set(E('p731FontStatus'),labels.join(' · ')||'يُختار الخط من أدوات الصفحة، دون استيراد حزمة غير معتمدة.');
 const prep=w.__BASAIR_P429_PREP__?.status?.(),ed=prep?.editions||[],edNames={digital:'الرقمي',original:'الأصلية',new:'الجديدة',print:'الأصلية',newEdition:'الجديدة'};
 if(ed.length)set(E('p731PrintStatus'),ed.map(x=>(edNames[x.mode]||x.mode)+': '+(Number.isInteger(x.prepared)?x.prepared+' / 604':'جارٍ الفحص')).join(' · '));
 else set(E('p731PrintStatus'),'حالة تهيئة الطبعات من أدوات الصفحة');
}
function addRowImport(parent,id,label='استيراد',nativeMushaf=false){
 if(!parent||E(id))return;
 const b=el('button',id,'p459LegacyPick p731RowImport',label);b.type='button';
 b.dataset.route=nativeMushaf?'mushaf':'smart';
 if(nativeMushaf&&hasNativeMushaf()&&!E('nativeImportMushaf'))b.disabled=true;
 b.onclick=()=>{if(nativeMushaf&&(hasNativeMushaf()||E('nativeImportMushaf'))){pickNative();return}pickSmart(E('p459SmartInput'))};
 parent.append(b);
}
function update(){
 const card=E('p323OfflineImport'),q=Q()?.status?.();hydrateQueue(Q());badge(q);
 // Queue updates remain visible on the reader/index dock; no sheet DOM churn
 // while closed. The next opening renders authoritative current state.
 if(!card||!visible())return;
 const main=card.querySelector('.p323ImportMain');
 if(Date.now()-voicePaintAt>1500){voicePaintAt=Date.now();if(selected==='tafsir')updateNarrator();if(selected==='tilawa')updateReadingInfo()}
 if(E('p459SmartPick')){set(main?.querySelector('b'),'استيراد تلقائي للحزم');set(main?.querySelector('small'),nativeSingle?'ملف أو حزمة مجمعة؛ الوجهة تلقائية بعد التحقق.':'ملف واحد أو عدة ملفات؛ الوجهة تلقائية بعد التحقق.')}
 const go=E('p456GeneralLibrary');if(go&&go.dataset.p459Routed!=='1'){go.dataset.p459Routed='1';go.onclick=openTafsirLibrary;go.addEventListener('click',e=>{e.stopImmediatePropagation();e.preventDefault();openTafsirLibrary()},{capture:true});go.onclick=null}
 if(q?.phase==='complete'){
   const count=new Intl.NumberFormat('ar-u-nu-arab').format(q.verifiedUnits||0);
   set(E('p456GeneralState'),'اكتمل الاستيراد · '+count+' وحدة موثقة');
   const progress=E('p456GeneralProgress');if(progress)progress.hidden=true;
 }
 const smart=E('p459SmartPick'),availability=pickerState();if(smart){smart.disabled=!availability.smart;smart.setAttribute('aria-disabled',String(!availability.smart));set(E('p459SmartPickText'),q?.interruptedCopy?'اختيار الملف نفسه':nativeSingle?'اختيار ملف':'اختيار ملفات')}
 const input=E('p459SmartInput');if(input)input.disabled=!availability.smart;
 for(const b of card.ownerDocument.querySelectorAll('#p459Groups .p731RowImport')){
  const native=b.dataset.route==='mushaf'?nativeRouteState(availability):null;
  const audioUnavailable=b.id==='p731AudioImport'&&!w.__BASAIR_P479_AUDIO__?.install;
  b.disabled=audioUnavailable||(native?native.disabled:!availability.smart);
  if(native){set(b,native.waiting?(native.expired?'الاستيراد الأصلي غير جاهز':'جارٍ تجهيز الاستيراد الأصلي…'):'استيراد');const tip=native.waiting?(native.expired?'تعذر تجهيز مسار المصحف الأصلي؛ يمكنك استخدام الاستيراد التلقائي بالأعلى.':'انتظر ظهور محرك استيراد المصحف الأصلي.'):'';if(b.title!==tip)b.title=tip;let help=E('p731MushafRouteStatus');if(!help){help=el('small','p731MushafRouteStatus','p459Hint');help.setAttribute('role','status');help.style.flexBasis='100%';b.parentElement?.append(help)}help.hidden=!native.waiting;set(help,tip);}
  if(b.id==='p731AudioImport'){set(b,audioUnavailable?'استيراد غير متاح':'استيراد');set(E('p731AudioImportInfo'),audioUnavailable?'تنزيل أصوات القراء متاح؛ استيراد الملفات الصوتية غير مدعوم في هذا الإصدار.':'يُقبل فقط ملف صوتي موثّق ومتوافق.')}
 }

 const visibleNote=availability.queueUnknown?(failedQueue===Q()?'تعذر التحقق من قائمة الاستيراد المحفوظة. أعد فتح التطبيق قبل اختيار ملف آخر.':'جارٍ التحقق من قائمة الاستيراد المحفوظة…'):availability.nativeBusy?'تجري عملية المصحف الأصلية في خلفية Android. انتظر اكتمالها قبل استيراد حزمة أخرى.':note;
 set(E('p459SmartState'),visibleNote);
 const resume=E('p478QueueResume'),discard=E('p478QueueDiscard'),statusLine=E('p478QueueStatus'),progress=E('p478QueueProgress');
 if(resume)resume.hidden=!(q&&!q.busy&&['ready','paused','error'].includes(q.phase));
 if(discard)discard.hidden=!(q&&!q.busy&&['copying','paused','error'].includes(q.phase));
 if(statusLine){statusLine.hidden=!q||q.phase==='idle';const done=q?.verifiedUnits||0,total=q?.totalUnits;
  set(statusLine,q?.phase==='copying'?(q.interruptedCopy?'اختر الملف نفسه لاستئناف النسخ':'جارٍ حفظ نسخة مؤقتة')+' · '+Math.floor(100*(q.stagedBytes||0)/Math.max(1,q.totalBytes||0))+'٪':q?.phase==='complete'?'اكتملت '+done+' وحدة موثقة':q?.phase==='error'?'بقيت حزم معلقة؛ ما تم التحقق منه محفوظ':q?.phase==='paused'?'الاستيراد متوقف مؤقتًا':q?.phase==='running'?'جارٍ التحقق والحفظ · '+done+' / '+(total||'…'):'قائمة استيراد جاهزة')}
 if(progress){progress.hidden=!q||!['copying','running'].includes(q.phase);progress.max=Math.max(1,q?.phase==='copying'?q.totalBytes||1:q?.totalUnits||1);progress.value=q?.phase==='copying'?q.stagedBytes||0:q?.verifiedUnits||0}
const original=E('p459LegacyPick'),native=E('nativeImportMushaf'),nativeProxy=E('p459NativeRecovery'),rec=E('p459Recovery');
 if(original){original.hidden=!availability.originalPresent;original.disabled=!availability.original;}
 if(native){native.hidden=true;native.setAttribute('aria-hidden','true');}
 if(nativeProxy){nativeProxy.hidden=!native;nativeProxy.disabled=!availability.original||!!native?.disabled;}
 if(rec)rec.hidden=!((recovery||!Q())&&availability.original);
 if(E('p459SmartState'))E('p459SmartState').hidden=!visibleNote;
 const old=E('p323ImportButton');if(old)old.hidden=!!smart;
 const status=E('p456GeneralTafsirImport');if(status&&status.parentNode===card)status.classList.add('p459Quiet');
 // Preserve original status sources; show legacy progress only when its route really owns work.
 const p323Status=E('p323ImportStatus'),p323Progress=E('p323ImportProgress');
 const queueOwns=pending(q)||q?.phase==='complete';if(p323Status)p323Status.classList.toggle('p459Quiet',queueOwns);
 if(p323Progress)p323Progress.classList.toggle('p459Quiet',queueOwns);
 const summary=E('p362SavedPackages');if(summary)summary.hidden=false;
 const nativeStatus=E('nativeMushafState'),mushaf=E('v211PagesMount');if(nativeStatus&&mushaf&&nativeStatus.parentNode!==mushaf)mushaf.append(nativeStatus);
 renderItems(q);
}
async function isZipContainer(f){
 if(!f||f.size<4||typeof f.slice!=='function')return false;
 const a=new Uint8Array(await f.slice(0,4).arrayBuffer());
 return a[0]===80&&a[1]===75&&((a[2]===3&&a[3]===4)||(a[2]===5&&a[3]===6)||(a[2]===7&&a[3]===8))
}
async function choose(files){
 if(processing||!files.length)return;
 if(!pickerState().smart){note='تعذر بدء الاختيار الآن؛ أكمل عملية الاستيراد السابقة أو انتظر تجهيزها.';update();return}
 processing=true;note='جارٍ حفظ الحزم في قائمة الاستيراد الموحدة…';update();
 try{
  if(files.length>114)throw Error('اختر حتى ١١٤ حزمة في دفعة واحدة ضمن الحجم المدعوم.');
  // A ZIP wrapper is not a signed BQTALL01/native package. Do not copy it
  // into the durable import queue or leave a failed temporary job. Keep all
  // previously imported material and guide the user to the actual payload.
  for(const f of files)if(await isZipContainer(f)){
   note='هذه حزمة ZIP مضغوطة. فك الضغط في مدير الملفات ثم اختر ملف .basair أو الحزمة الأصلية من الداخل؛ لم تتغير الحزم المثبتة.';return
  }
  await preview(files);invalidateMeaning();freshness.clear();const q=Q(),l=L();if(!q?.stage||!l?.installStaged||!l?.auditStaged)throw Error('محرك الاستيراد الموحد غير جاهز');
  if(l.status().busy||l.status().phase==='paused')throw Error('أكمل عملية الاستيراد السابقة أولًا.');
  // Ask for persistent WebView storage, without promising Android cannot evict it.
  try{void Promise.resolve(w.navigator.storage?.persist?.()).catch(()=>{})}catch(_){}
  await q.stage(files);
  note='تم نسخ الملفات إلى قائمة الاستيراد. يمكنك إغلاق النافذة ومتابعة التطبيق؛ الاستئناف بعد إيقافه يعتمد على Android.';
 }catch(e){note=String(e?.message||'تعذر بدء الاستيراد. المحتوى السابق محفوظ.');if(!pending(Q()?.status?.()))recovery=true;}
 finally{processing=false;invalidateMeaning();update()}
}
// SPMS: one existing shell; canonical storage owners and durable queue remain unchanged.
const tabs=[['tilawa','التلاوة'],['tafsir','التفسير'],['hifz','الحفظ والتسميع'],['library','مكتبة القرآن'],['shared','الموارد المشتركة']];
const tabGroups={tilawa:['p459Reading','p731Font','p459Audio','p812TilawaShared'],tafsir:['p459Tafsir','p498Narrator'],hifz:['p812Hifz'],library:['p812Library'],shared:['p459Meanings','p731Irab','p812Shared']};
let selected='tilawa',epoch=0,ownerBusy=false,origin=null,refObserver=null,refreshRuns=0,openRuns=0,meaningOwner=null,meaningCache=null,meaningSig='',previewToken=0,audioMounted=false;
const freshness=new Map(),jobs=new Map(),meansMetrics={calls:0,reads:0,hits:0,invalidations:0};
const cat=k=>({pages:'tilawa',meanings:'shared',irab:'shared',audio:'tilawa',fonts:'tilawa',narrator:'tafsir',p459Reading:'tilawa',p731Font:'tilawa',p459Tafsir:'tafsir',p459Meanings:'shared',p731Irab:'shared',p459Audio:'tilawa',p498Narrator:'tafsir'}[k]||tabs.find(x=>x[0]===k)?.[0]||'tilawa');
const onCategory=k=>visible()&&selected===k;
function shortCache(read,ttl=2500){let generation=0,entry=null,job=null;return {invalidate(){generation++;entry=null;job=null},read(){if(entry&&Date.now()-entry.at<ttl)return Promise.resolve(entry.val);if(job)return job;const g=generation,p=Promise.resolve().then(read).then(val=>{if(g===generation)entry={val,at:Date.now()};return val}).finally(()=>{if(job===p)job=null});job=p;return p}}}
function invalidateMeaning(){meansMetrics.invalidations++;meaningCache?.invalidate();meaningSig=''}
function bindMeaning(){const a=w.__BASAIR_MEANINGS_V209__;if(!a||a===meaningOwner||typeof a.installed!=='function')return;
 const original=a.installed.bind(a),download=a.download?.bind(a),remove=a.remove?.bind(a),cache=shortCache(()=>{meansMetrics.reads++;return original()});
 const wrapped=async()=>{meansMetrics.calls++;const st=a.status?.()||{},sig=String(!!st.running)+':'+String(!!st.record)+':'+String(!!st.memory);if(sig!==meaningSig||st.running){cache.invalidate();meaningSig=sig}const n=meansMetrics.reads,v=await cache.read();if(n===meansMetrics.reads)meansMetrics.hits++;return v===true};
 try{a.installed=wrapped;if(a.installed!==wrapped)return;if(download)a.download=(...args)=>{invalidateMeaning();return Promise.resolve(download(...args)).finally(()=>{invalidateMeaning();freshness.delete('shared')})};if(remove)a.remove=(...args)=>{invalidateMeaning();return Promise.resolve(remove(...args)).finally(()=>{invalidateMeaning();freshness.delete('shared')})};meaningOwner=a;meaningCache=cache;meaningSig=''}catch(_){}
}
function makeTabs(root){if(E('p812Tabs'))return;const bar=el('nav','p812Tabs','p812Tabs');bar.setAttribute('role','tablist');bar.setAttribute('aria-label','أقسام التنزيلات');for(const [id,label] of tabs){const b=el('button','p812Tab-'+id,'p812Tab',label);b.type='button';b.dataset.category=id;b.setAttribute('role','tab');b.onclick=()=>selectCategory(id);bar.append(b)}root.before(bar);root.prepend(el('h2','p812Title','p812Title'))}
function selectCategory(key,refresh=true){const n=cat(key);if(n!==selected){refObserver?.disconnect();refObserver=null;if(selected==='tilawa')w.__BASAIR_P479_AUDIO__?.stop?.();selected=n;epoch++}const ids=new Set(tabGroups[selected]);for(const x of E('p459Groups')?.querySelectorAll(':scope>.p459Group')||[]){const hide=!ids.has(x.id);if(x.hidden!==hide)x.hidden=hide}for(const b of E('p812Tabs')?.querySelectorAll('[data-category]')||[]){const yes=b.dataset.category===selected,value=String(yes);if(b.getAttribute('aria-selected')!==value)b.setAttribute('aria-selected',value);if(b.classList.contains('on')!==yes)b.classList.toggle('on',yes)}set(E('p812Title'),tabs.find(x=>x[0]===selected)?.[1]);if(refresh&&visible())void refreshCategory()}
function row(host,id,title,detail){let r=E(id);if(r)return r;if(!host)return null;r=el('article',id,'p812Row');const t=el('div','','p812Copy');t.append(el('b','','',title),el('small','','',detail));r.append(t,el('span',id+'State','p812State','جارٍ التحقق من الحالة'),el('div',id+'Actions','p812Actions'));host.append(r);return r}
function state(id,msg){set(E(id+'State'),msg)}
function btn(host,id,text,fn){if(!host||E(id))return;const b=el('button',id,'p812Action',text);b.type='button';b.onclick=()=>void fn();host.append(b)}
function link(host,id,title,detail,category){if(!row(host,id,title,detail))return;state(id,'مورد مشترك · دون نسخة أخرى');btn(E(id+'Actions'),id+'Go','فتح',()=>selectCategory(category))}
function importAction(id){btn(E(id+'Actions'),id+'Import','استيراد',()=>pickSmart(E('p459SmartInput')))}
function size(n){return Number.isSafeInteger(n)&&n>=0?(n>=1048576?(n/1048576).toFixed(2)+' م.ب':n>=1024?(n/1024).toFixed(1)+' ك.ب':n+' بايت'):'الحجم غير محدد'}
async function ownerJob(id,fn){if(ownerBusy||processing||pending(Q()?.status?.())||Q()?.status?.()?.busy||L()?.status?.()?.busy){state(id,'أكمل العملية الحالية أولًا');return}ownerBusy=true;update();state(id,'جارٍ التحقق أو التنزيل…');try{await fn();state(id,'انتهت العملية · إعادة التحقق')}catch(_){state(id,'تعذر إكمال العملية؛ الحفظ المحلي باقٍ')}finally{ownerBusy=false;invalidateMeaning();freshness.clear();update();void refreshCategory(true)}}
async function verifiedOffer(kind){const exp=kind==='expanded',a=exp?w.__BASAIR_P435_EXPANDED__:w.__BASAIR_CONCISE_CONTENT__,id=exp?'p812Expanded':'p812Concise';const check=exp?a?.checkContentUpdate:a?.check,apply=exp?a?.installContentUpdate:a?.apply;if(typeof check!=='function'||typeof apply!=='function')throw Error('unsupported');const o=await check.call(a);if(!o||typeof o.available!=='boolean')throw Error('invalid offer');if(!o.available){state(id,'لا توجد دفعة معتمدة جديدة');return}if(!/^[a-f0-9]{64}$/i.test(o.digest||'')||!Number.isSafeInteger(o.downloadBytes)||o.downloadBytes<0||!Number.isSafeInteger(o.surahs)||o.surahs<0||o.surahs>114)throw Error('invalid verified offer');if(!w.confirm('دفعة معتمدة: '+size(o.downloadBytes)+' · '+o.surahs+' سورة. تنزيل الآن؟'))return;await apply.call(a,o.digest,(d,t)=>{if(Number.isFinite(d)&&Number.isFinite(t))state(id,'جارٍ التنزيل · '+size(d)+' / '+size(t))})}
// R101: one visible Maysar owner only when the genuine modern controls
// and their verified engine are mounted. Retain the original stock DOM and
// its delete control/handlers; never alter stored packages or fallbacks.
let muyStock=null;
function syncMuyassarOwner(){
 const card=E('tafsirPackCard'),mount=E('v211TafsirMount'),host=E('p459TafsirBody'),modern=E('p812Muyassar'),actions=E('p812MuyassarActions'),engine=w.__BASAIR_P434_TAFSIR_OFFLINE__;
 const ready=!!(card&&mount?.contains(card)&&host?.contains(mount)&&host?.contains(modern)&&modern.contains(actions)&&E('p459SmartInput')&&actions.contains(E('p812MuyassarDownload'))&&actions.contains(E('p812MuyassarImport'))&&actions.contains(E('p812MuyassarPause'))&&typeof engine?.downloadMuyassar==='function'&&typeof engine?.pause==='function');
 if(muyStock&&(!ready||muyStock.card!==card)){
  const old=muyStock; muyStock=null;
  if(old.card.isConnected){old.card.hidden=old.hidden;if(old.aria===null)old.card.removeAttribute('aria-hidden');else old.card.setAttribute('aria-hidden',old.aria);if(old.display)old.card.style.setProperty('display',old.display,old.priority);else old.card.style.removeProperty('display');
   if(old.del?.isConnected&&old.del.parentElement!==old.card)old.card.append(old.del)}else if(ready&&old.del?.isConnected&&old.del.parentElement!==card)card.append(old.del)
 }
 if(!ready)return false;
 if(!muyStock)muyStock={card,hidden:card.hidden,aria:card.getAttribute('aria-hidden'),display:card.style.getPropertyValue('display'),priority:card.style.getPropertyPriority('display'),del:null};
 const del=E('b243MuyassarDelete');if(del&&card.contains(del)){muyStock.del=del;actions.append(del)}
 if(!card.hidden)card.hidden=true;if(card.getAttribute('aria-hidden')!=='true')card.setAttribute('aria-hidden','true');if(card.style.getPropertyValue('display')!=='none'||card.style.getPropertyPriority('display')!=='important')card.style.setProperty('display','none','important');
 return true
}
function paintMuyassar(q){
 if(!q||!E('p812Muyassar'))return;
 state('p812Muyassar','موجودة: '+(q.presentSurahs??((q.verifiedSurahs||0)+(q.legacySurahs||0)))+' / 114 · متحققة: '+(q.verifiedSurahs??0)+(q.inventoryKnown===false||q.legacyAyahs?' · يلزم تدقيق':'')+(q.running?' · جارٍ التنزيل':q.importing?' · جارٍ الاستيراد':q.paused?' · متوقف مؤقتًا':'')+(q.failed?' · تعذر '+q.failed+' سورة':''));
 const pause=E('p812MuyassarPause'),down=E('p812MuyassarDownload'),pr=E('p812MuyassarProgress');
 if(pause){pause.hidden=!q.running;pause.style.display=q.running?'':'none'}
 if(down){down.disabled=!!(q.running||q.importing);set(down,q.verifiedSurahs>=114?'فحص/استكمال الحزمة':q.verifiedSurahs?'استكمال التنزيل':'تنزيل')}
 if(pr){pr.max=114;pr.value=Math.max(0,Math.min(114,Number(q.verifiedSurahs)||0));pr.hidden=!(q.running||q.importing);pr.style.display=pr.hidden?'none':''}
}
w.addEventListener('basair:p434-tafsir-progress',e=>{if(onCategory('tafsir'))paintMuyassar(e.detail)});
function buildCategory(k){
 if(k==='tilawa')link(E('p812TilawaSharedBody'),'p812TilawaLinks','المعاني والإعراب','ملفات مشتركة بين الأقسام','shared');
 if(k==='hifz'){const h=E('p812HifzBody');link(h,'p812MemAudio','صوتيات القراء','تخزين مشترك مع التلاوة','tilawa');link(h,'p812MemText','المصحف والخطوط','نفس الموارد المستخدمة للتلاوة','tilawa');link(h,'p812MemMeaning','المعاني والإعراب','متاحة من المورد المشترك','shared');row(h,'p812MemSpeech','محرك التجويد والتعرف على الصوت','تتحدد إمكاناته من إعدادات التسميع');state('p812MemSpeech','لا توجد حزمة تدريب مستقلة متحققة')}
 if(k==='shared'){const h=E('p812SharedBody');link(h,'p812SharedAudio','صوتيات القراء','محفوظة مرة واحدة للتلاوة والحفظ','tilawa');link(h,'p812SharedFonts','الخطوط والطبعات','المورد الأصلي للتلاوة والحفظ','tilawa')}
 if(k==='library'){const h=E('p812LibraryBody');row(h,'p812LibraryAll','مكتبة القرآن','التحديث من قناة المكتبة الموثقة');btn(E('p812LibraryAllActions'),'p812LibraryCheck','فحص التحديث',()=>ownerJob('p812LibraryAll',async()=>{const a=w.__BASAIR_QURAN_LIBRARY_V1__,o=await a?.check?.();if(!o?.manifest)throw Error('unavailable');state('p812LibraryAll','العناصر المطلوبة: '+(o.need?.length??'غير محدد'))}));btn(E('p812LibraryAllActions'),'p812LibraryUpdate','تنزيل التحديث',()=>ownerJob('p812LibraryAll',async()=>{const a=w.__BASAIR_QURAN_LIBRARY_V1__;if(!a?.update)throw Error('unsupported');await a.update()}));state('p812LibraryAll','تحديثات من القناة المعتمدة فقط؛ لا مدقق محلي للاستيراد')}
 if(k==='tafsir'){const h=E('p459TafsirBody');for(const [id,t,description] of [['p812Concise','بصائر المختصر','المحتوى المحلي وقناة التحديث'],['p812Expanded','بصائر الموسع','حزم الآيات والمقدمات والخيوط'],['p812Muyassar','التفسير الميسر','114 سورة من المصدر المعتمد']]){row(h,id,t,description);importAction(id)}
  btn(E('p812ConciseActions'),'p812ConciseCheck','فحص/تنزيل',()=>ownerJob('p812Concise',()=>verifiedOffer('concise')));btn(E('p812ExpandedActions'),'p812ExpandedCheck','فحص/تنزيل',()=>ownerJob('p812Expanded',()=>verifiedOffer('expanded')));btn(E('p812MuyassarActions'),'p812MuyassarDownload','تنزيل',()=>ownerJob('p812Muyassar',async()=>{const a=w.__BASAIR_P434_TAFSIR_OFFLINE__;if(!a?.downloadMuyassar)throw Error('unsupported');await a.downloadMuyassar()}));
   btn(E('p812MuyassarActions'),'p812MuyassarPause','إيقاف مؤقت',()=>{w.__BASAIR_P434_TAFSIR_OFFLINE__?.pause?.()});
   const pause=E('p812MuyassarPause');if(pause&&!pause.dataset.ready){pause.dataset.ready='1';pause.hidden=true;pause.style.display='none'}
   if(!E('p812MuyassarProgress')&&E('p812Muyassar')){const p=el('progress','p812MuyassarProgress','');p.style.cssText='grid-column:1/-1;width:100%;height:7px;display:none';p.max=114;p.value=0;p.hidden=true;E('p812Muyassar').append(p)}
   syncMuyassarOwner()}
}
async function refreshTafsir(stamp){const live=()=>onCategory('tafsir')&&stamp===epoch,off=w.__BASAIR_P434_TAFSIR_OFFLINE__,exp=w.__BASAIR_P435_EXPANDED__,ref=w.__BASAIR_REFERENCE_CONTENT__;try{const q=await off?.localStatus?.(false);if(!live())return;const m=q?.muyassar;if(m)paintMuyassar(m);syncMuyassarOwner();const b=q?.basair;if(b)state('p812Concise','محتوى محلي: '+b.ayahs+' / '+b.totalAyahs+' آية · '+b.surahs+' سورة كاملة')}catch(_){}
 if(live()){const memo=w.__BASAIR_P437_PACKAGES__?.status?.()?.expanded;if(typeof memo==='string'&&memo)state('p812Expanded','آخر حالة من المحرك: '+memo);else if(E('p812ExpandedState')?.textContent==='جارٍ التحقق من الحالة')state('p812Expanded','تحقق عند الطلب من الحزم المثبتة؛ لا إعادة تدقيق جميع الحزم عند الفتح');btn(E('p812ExpandedActions'),'p812ExpandedAudit','فحص الحفظ',async()=>{try{state('p812Expanded','جارٍ تدقيق الحزم الموثقة…');const q=await exp?.status?.();if(q)state('p812Expanded','الآيات الموثقة المثبتة '+q.installedAyahs+' / '+q.approvedAyahs+' · الحزم '+q.installedPackages+' / '+q.approvedPackages)}catch(_){state('p812Expanded','تعذر التحقق من السجل')}});}
 btn(E('p812MuyassarActions'),'p812ReferencesCheck','فحص فهرس التفاسير',()=>ownerJob('p812Muyassar',async()=>{if(!ref?.sources)throw Error('unsupported');await ref.sources({localOnly:false})}));
 try{const src=await ref?.sources?.({localOnly:true});if(!live()||!Array.isArray(src))return;for(const r of src){const k=String(r.type||'');if(!/^[a-z0-9_]+$/.test(k))continue;const id='p812Ref-'+k;row(E('p459TafsirBody'),id,r.label||k,r.provider||'المصدر');if(!r.available){for(const action of E(id+'Actions')?.children||[])action.hidden=true;state(id,'لا توجد حزمة معتمدة متاحة في الفهرس المحلي');if(k==='safwat_al_tafasir')state(id,'إذن الاستخدام قيد التحقق');continue}for(const action of E(id+'Actions')?.children||[])action.hidden=false;state(id,'حزمة معتمدة متاحة · فحص الحفظ');importAction(id);btn(E(id+'Actions'),id+'Download','تنزيل',()=>ownerJob(id,()=>ref.download(k)));btn(E(id+'Actions'),id+'Status','حالة الحفظ',async()=>{try{const q=await ref.localStatus(k,false);state(id,q?'موجودة '+(q.presentSurahs??q.verifiedSurahs??0)+' / '+(q.totalSurahs??114)+' · متحققة '+(q.verifiedSurahs??0)+(q.inventoryKnown?'':' · يلزم تدقيق'):'لا يوجد سجل مؤكد')}catch(_){state(id,'تعذر فحص السجل')}});if(E(id))E(id).dataset.reference=k}
 if(live()&&typeof w.IntersectionObserver==='function'){refObserver?.disconnect();refObserver=new w.IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting||!live())continue;refObserver?.unobserve(e.target);E(e.target.id+'Status')?.click()}},{root:E('v211DownloadSheet')?.querySelector('.v211Panel')||null,threshold:.25});for(const x of E('p459TafsirBody')?.querySelectorAll('[data-reference]')||[])refObserver.observe(x)}
 }catch(_){}
}
async function refreshLibrary(stamp){const a=w.__BASAIR_QURAN_LIBRARY_V1__;try{const cc=await a?.repo?.categories?.();if(!onCategory('library')||stamp!==epoch||!Array.isArray(cc))return;for(const c of cc.filter(x=>x?.status==='published'&&!x.parentId&&x.visible!==false)){const id='p812Lib-'+String(c.id).replace(/[^a-zA-Z0-9_-]/g,'-');row(E('p812LibraryBody'),id,c.title||c.name||'قسم المكتبة','من قناة المكتبة الموثقة');state(id,'الحالة من فهرس المكتبة بعد الفحص');btn(E(id+'Actions'),id+'Update','تنزيل/تحديث',()=>ownerJob(id,async()=>{if(!a?.updateCategory)throw Error('unsupported');await a.updateCategory(c.id)}))}}catch(_){state('p812LibraryAll','تعذر قراءة السجل المحلي')}}
async function refreshCategory(force=false){if(!visible())return;const k=selected,stamp=epoch;buildCategory(k);if(jobs.has(k))return jobs.get(k);if(!force&&Date.now()-(freshness.get(k)||0)<2500)return;freshness.set(k,Date.now());refreshRuns++;const job=(async()=>{
 if(k==='tilawa'){try{await w.refreshPackStatus?.(false)}catch(_){}if(onCategory(k)){updateReadingInfo();const a=w.__BASAIR_P479_AUDIO__;if(!audioMounted||!E('p479AudioLibrary')){audioMounted=!!a?.mount?.()||!!E('p479AudioLibrary');if(audioMounted)audioMounts++}else if(force)void a?.refresh?.()}}
 if(k==='shared'){bindMeaning();try{const a=w.__BASAIR_MEANINGS_V209__,ok=await a?.installed?.();if(!onCategory(k))return;set(E('v211MeaningState'),ok?'✓ محملة على الجهاز':'لم تثبت حزمة محلية');set(E('v211MeaningBadge'),ok?'✓ جاهزة':'غير محملة');const p=E('v211MeaningProgress'),b=E('v211MeaningAction');if(p)p.value=ok?100:0;if(b){b.disabled=false;set(b,a?.status?.().running?'إيقاف التحميل':ok?'تحديث حزمة المعاني':'تحميل حزمة المعاني')};const del=E('v211MeaningDelete');if(del){del.hidden=true;del.disabled=true}}catch(_){}}
 if(k==='tafsir'){await refreshTafsir(stamp);if(onCategory(k))updateNarrator()}
 if(k==='library')await refreshLibrary(stamp)
 })().finally(()=>jobs.delete(k));jobs.set(k,job);return job}
function createPreview(card){if(E('p812Preview'))return;const p=el('div','p812Preview','p812Preview');p.hidden=true;p.append(el('b','p812FileName','',''),el('small','p812FileInfo','',''),el('small','p812FileDestination','',''));card.append(p)}
async function preview(files){const token=++previewToken,p=E('p812Preview');if(!files.length||!p)return;p.hidden=false;set(E('p812FileName'),String(files[0].name||'حزمة').slice(0,120)+(files.length>1?' + '+(files.length-1):''));set(E('p812FileInfo'),size(files.reduce((n,f)=>n+f.size,0))+' · جارٍ التعرف');set(E('p812FileDestination'),'الوجهة بعد التحقق');if(files.length!==1)return;try{const magic=new TextDecoder().decode(await files[0].slice(0,8).arrayBuffer());if(token!==previewToken)return;const t={BASMUS01:['صفحات المصحف','التلاوة'],BQMEAN01:['معاني الكلمات','الموارد المشتركة'],BQIRAB01:['الإعراب','الموارد المشتركة'],BQTAFS01:['بصائر المختصر','التفسير'],BQMUY001:['الميسر','التفسير'],BQREF001:['تفسير مرجعي','التفسير'],BQREF002:['تفسير مرجعي','التفسير'],BQALL001:['حزمة مجمعة','التوزيع بعد التحقق'],BQTALL01:['حزمة تفاسير','التفسير'],BQAUCH01:['صوت القارئ','التلاوة']}[magic];set(E('p812FileInfo'),size(files[0].size)+' · '+(t?t[0]+' (أولي)':'النوع غير مؤكد'));set(E('p812FileDestination'),t?'الوجهة الأولية: '+t[1]:'المحرك يحدد المحتوى قبل الحفظ')}catch(_){}}
function attachSettings(){const h=E('bqMoreCenter')?.querySelector('[data-bq-view="settings"]');if(h&&!E('p812SettingsDownloads')){const b=el('button','p812SettingsDownloads','p812Action','مكتبة التنزيلات والإدارة');b.type='button';b.onclick=()=>{const close=E('bqMoreCenter')?.querySelector('[data-bq="close"]');close?.click();let remaining=20;const show=()=>{if(E('bqMoreCenter')?.hidden||--remaining<=0){openUnified('tilawa',b);return}w.setTimeout(show,50)};show()};h.prepend(b)}}
function attachHifz(){const root=E('p460Hub'),tabs=E('p462Tabs');if(!root||!tabs||E('p812HifzDownloads'))return;const b=el('button','p812HifzDownloads','p812HifzDownloads','⇩ مكتبة التنزيلات');b.type='button';b.setAttribute('aria-label','مكتبة تنزيلات الحفظ والتسميع');tabs.before(b)}
let legacyWatch=null,legacyParts=[],closingLegacy=false;
function closeLegacyLayers(){
 if(closingLegacy)return;closingLegacy=true;
 try{
  const old=E('v135ToolPanel');if(old?.classList.contains('v209Open')){E('v209Close')?.click();if(old.classList.contains('v209Open')){old.classList.remove('v209Open');old.classList.add('hidden')}}
  const legacy=E('h14DownloadsSheet');if(legacy?.classList.contains('show')||legacy?.classList.contains('h18Open')){
   E('h14DlClose')?.click();
   // Same class cleanup used by the existing V19 close owner. Only while
   // handing off to the unified library; do not affect the Hifz reader.
   if(legacy.classList.contains('show')||legacy.classList.contains('h18Open')){legacy.classList.remove('show','h18Open');d.body.classList.remove('h18-downloads-open')}
  }
 }finally{closingLegacy=false}
}
function observeLegacyLayers(){
 const next=[E('v135ToolPanel'),E('h14DownloadsSheet')];
 if(next.every((x,i)=>x===legacyParts[i]))return;
 legacyWatch?.disconnect();legacyParts=next;legacyWatch=new MutationObserver(()=>{if(visible())closeLegacyLayers()});
 for(const n of next)if(n)legacyWatch.observe(n,{attributes:true,attributeFilter:['class']});
}
function openUnified(key,from){
 w.__BASAIR_P321_SHEETS__?.beforeOpen?.('v211DownloadSheet');
 closeLegacyLayers();observeLegacyLayers();
 if(!E('v211DownloadSheet'))V()?.install?.();const sheet=E('v211DownloadSheet');if(!sheet)return false;if(!visible()){V()?.close?.();nativeWaitAt=0;if(nativeWaitTimer){w.clearTimeout(nativeWaitTimer);nativeWaitTimer=0}origin=from?.id==='p812SettingsDownloads'?{settings:true}:from||d.activeElement;openRuns++;selectCategory(key,false);sheet.classList.add('open');if(sheet.getAttribute('aria-hidden')!=='false')sheet.setAttribute('aria-hidden','false');mount()}else if(!E('p459Groups')||!E('p459SmartPick')){selectCategory(key,false);mount()}else{selectCategory(key);update()}return true}
// Directly consume the actual rail summary before its legacy synthetic
// install/close/dock.click chain, retaining the same unified owner.
// The old V209 injectable toolbar button has a higher-specificity
// display:flex!important rule. Suppress only redundant controls while the
// modern index owns the visible route. The library's real import/download
// operations stay intact.
const indexStyle=d.createElement('style');indexStyle.id='p487CanonicalDownloadIndex';
indexStyle.textContent='#tilawaIndex.active #v135TilawaTools .v135ToolStrip:has(>[data-b265-tool="downloads"])>:is(#v209DownloadTool,#v210DownloadTool){display:none!important;pointer-events:none!important} #tilawaIndex.active:has([data-b265-tool="downloads"]) :is(#v110MiniDownloads,#v190HomeDownloads){display:none!important;pointer-events:none!important}';
(d.head||d.documentElement).append(indexStyle);
const downloadRoute='#dockDownloads,[data-b265-tool="downloads"],#v209DownloadTool,#v210DownloadTool,#tilawaDownloadsGroupV2>summary,#tilawaOpenDownloadsV2,#v209DirectMeaningDownload,#v209BoxDownload,[data-v204-downloads],[data-v204-open-downloads],#p812HifzDownloads,#h14HubDownloads,#h14Downloads,#bqP26TafsirDownloads,[data-bql="downloads"],#v190HomeDownloads,#v110MiniDownloads';
function routeClick(e){const t=e.target?.closest?.(downloadRoute);if(!t)return;let k='tilawa';if(t.matches('#v209DirectMeaningDownload,#v209BoxDownload,[data-v204-downloads],[data-v204-open-downloads]'))k='shared';else if(t.matches('#p812HifzDownloads,#h14HubDownloads,#h14Downloads'))k='hifz';else if(t.id==='bqP26TafsirDownloads')k='tafsir';else if(t.matches('[data-bql="downloads"]'))k='library';e.preventDefault();e.stopImmediatePropagation();
 const rail=E('ayahSideRail'),inRail=rail?.contains(t)&&rail.classList.contains('open');
 // Close using the actual owner; never simulate another touch.
 if(inRail){const owner=w.__BASAIR_RC20__;if(typeof owner?.close==='function')owner.close();else w.closeSideRailV098?.();}
 openUnified(k,inRail?(E('dockTools')||t):t)
}
function routeKeyboard(e){if(!['Enter',' '].includes(e.key)||e.repeat)return;const t=e.target?.closest?.('#tilawaDownloadsGroupV2>summary');if(t)routeClick(e)}
function group(parent,id,title,description){
 let node=E(id);if(node)return node;
 node=el('section',id,'p459Group p459Expanded');const h=el('div',id+'Toggle','p459GroupSummary');
 h.append(el('b','','p459GroupTitle',title),el('small','','p459GroupDesc',description));node.append(h);
 const body=el('div',id+'Body','p459GroupBody');body.hidden=false;node.append(body);parent.append(node);return node;
}
function move(id,dest){const x=E(id);if(x&&dest&&x.parentNode!==dest)dest.append(x)}
function compactImportPresentation(card,panel){
 const main=card.querySelector('.p323ImportMain'),text=main?.querySelector(':scope>div');if(!text)return;
 panel.classList.add('p833CompactDownloads');
 const help=main.querySelector('small');if(help&&!help.id)help.id='p833ImportHelpText';
 if(!E('p833ImportDetailsToggle')){
  const button=el('button','p833ImportDetailsToggle','p833ImportDetailsToggle','التفاصيل');button.type='button';
  button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','p833ImportHelpText p429ImportTypes p429ImportHelp p362SavedPackages');
  button.onclick=()=>{const open=card.classList.toggle('p833ImportDetailsOpen');button.setAttribute('aria-expanded',String(open));set(button,open?'اختصار':'التفاصيل')};
  text.append(button)
 }
 const jobs=E('p459Jobs');if(jobs&&jobs.parentElement?.id!=='p833QueueDetails'){
  const details=el('details','p833QueueDetails','p833QueueDetails');details.hidden=true;
  const title=el('summary','p833QueueSummary','','تفاصيل الحزم');details.append(title);jobs.before(details);details.append(jobs);
 }
}
function mount(){
 const sheet=E('v211DownloadSheet'),panel=sheet?.querySelector('.v211Panel'),stock=panel?.querySelector('.v211Group'),card=E('p323OfflineImport');if(!panel||!stock||!card)return false;
 let root=E('p459Groups');if(!root){root=el('div','p459Groups','p459Groups');stock.after(root);panel.classList.add('p459Panel');
  const title=panel.querySelector('.v211HeadText b'),subtitle=panel.querySelector('.v211HeadText small');set(title,'مكتبة التنزيلات والحزم');set(subtitle,'استيراد وتنزيل الحزم من مكان واحد');
  // Keep the stock controls parented by their original mounts: V211.sync and native status remain authoritative.
  group(root,'p459Reading','المصحف','الطبعات والصفحات للعمل دون اتصال');
  group(root,'p731Font','الخطوط والتهيئة','خيارات الخطوط وحالة التجهيز');
  const fb=E('p731FontBody');fb.append(el('p','p731FontStatus','p459Hint','جارٍ فحص الخطوط…'),el('p','p731PrintStatus','p459Hint','حالة تهيئة الطبعات من أدوات الصفحة'));
  group(root,'p459Tafsir','التفسير','بصائر القرآن والتفاسير الأخرى');
  const tb=E('p459TafsirBody');
  group(root,'p459Meanings','معاني الكلمات','حزمة المعاني للعمل دون اتصال');
  group(root,'p731Irab','الإعراب','الإعراب المدمج والحزم المستوردة');
  group(root,'p459Audio','التلاوات الصوتية','حزم أصوات القراء');E('p459AudioBody').append(el('p','p731AudioImportInfo','p459Hint','تنزيل أصوات القراء متاح؛ استيراد الملفات الصوتية غير مدعوم في هذا الإصدار.'));
  group(root,'p498Narrator','صوت الناطق العربي','صوت شرح التفسير · مستقل عن أصوات القراء');
  // Narrator mounts only for selected Tafsir category.
  const pb=E('p459ReadingBody'),native=E('nativeImportMushaf');if(native)native.title='الاستيراد الأصلي للمصحف في خلفية أندرويد';
  const irab=el('p','p731IrabInfo','p459Hint','الإعراب المدمج متاح بحسب النسخة؛ استورد حزمة موثقة عند توفرها.');E('p731IrabBody').append(irab);
  group(root,'p812TilawaShared','معاني الكلمات والإعراب','المورد المشترك');group(root,'p812Hifz','الحفظ والتسميع','الملفات المشتركة');group(root,'p812Library','مكتبة القرآن','الملفات الموثقة');group(root,'p812Shared','الموارد المشتركة','دون نسخة مكررة');
 }
 makeTabs(root);createPreview(card);
 // Keep original input available for P437's synthetic delegation/fallback.
 if(!E('p459SmartPick')){
  const main=card.querySelector('.p323ImportMain'),input=el('input','p459SmartInput','');input.type='file';input.multiple=!nativeSingle;if(nativeSingle)input.accept=pickerAccept;input.setAttribute('aria-label',nativeSingle?'اختيار ملف للاستيراد التلقائي':'اختيار ملفات للاستيراد التلقائي');input.disabled=true;
  // A real, user-clickable file input has the default file-chooser action.
  // No hidden input or synthetic click is needed for the primary action.
  const btn=el('label','p459SmartPick','p459SmartPick p731DirectPicker');btn.htmlFor=input.id;btn.append(el('span','p459SmartPickText','',nativeSingle?'اختيار ملف':'اختيار ملفات'),input);
  // Factory B248 captureClick uses closest(...[data-b259-reading]...) and the body
  // carries that reading-mode attribute, cancelling non-button picker clicks. An
  // empty close token makes only these two controls the nearest inert match;
  // B248's truthy close/action checks remain unchanged, and so do import guards.
  input.setAttribute('data-b259-close','');btn.setAttribute('data-b259-close','');
  // Keep the input's trusted default action; a queue transition between
  // painting and pressing must not start an incompatible second job.
  input.addEventListener('click',e=>{if(input.disabled||!pickerState().smart){e.preventDefault();update()}});
  const original=el('button','p459LegacyPick','p459LegacyPick','محاولة الاستيراد الأصلي عند التعذر');original.type='button';original.onclick=pickOriginal;
 const recover=el('details','p459Recovery','p459Recovery');recover.hidden=true;recover.append(el('summary','','','خيارات الاستعادة عند التعذر'),original);const native=el('button','p459NativeRecovery','p459LegacyPick','استعادة المصحف عبر الاستيراد الأصلي في Android');native.type='button';native.onclick=pickNative;recover.append(native);
  const msg=el('p','p459SmartState','p459Hint');msg.setAttribute('role','status');
  set(main?.querySelector('b'),'استيراد ذكي للحزم');set(main?.querySelector('small'),'يُعرف نوع الحزمة من محتواها ويُحفظ في القسم الصحيح. '+(nativeSingle?'اختر حزمة واحدة أو ملفًا مجمّعًا.':'يمكن اختيار ملف أو عدة ملفات.'));
  const status=el('p','p478QueueStatus','p459Hint');status.setAttribute('role','status');
 const progress=el('progress','p478QueueProgress','');progress.hidden=true;
 const retry=el('button','p478QueueResume','p459SmartPick','استئناف الاستيراد');retry.type='button';retry.hidden=true;retry.onclick=()=>void Q()?.resume(true);
 const discard=el('button','p478QueueDiscard','p459LegacyPick','إلغاء النسخة المؤقتة فقط');discard.type='button';discard.hidden=true;discard.onclick=()=>{if(w.confirm('إلغاء الملفات المرحلية فقط؟ تبقى جميع الحزم المثبتة.'))void Q()?.discard()};
 const jobs=el('ol','p459Jobs','p459Jobs');jobs.hidden=true;jobsBox=null;jobRows.clear();
 main?.append(btn);card.append(msg,status,progress,jobs,retry,discard,recover);input.onchange=()=>{const files=Array.from(input.files||[]);input.value='';if(files.length){recovery=false;void choose(files)}};input.addEventListener('cancel',()=>{note='لم يتم اختيار ملف. يمكنك المحاولة مرة أخرى.';update()});
 }
 move('v211PagesMount',E('p459ReadingBody'));move('v211TafsirMount',E('p459TafsirBody'));move('v211MeaningsMount',E('p459MeaningsBody'));move('v211AudioMount',E('p459AudioBody'));
 // Each row delegates to the same content-based queue or the explicit native
 // Mushaf-only background task; no duplicate stores or filename shortcuts.
 addRowImport(E('packCard')?.querySelector('.packActions')||E('v211PagesMount'),'p731MushafImport','استيراد',true);
 addRowImport(E('v211MeaningCard')?.querySelector('.v211Actions')||E('v211MeaningsMount'),'p731MeaningImport');
 addRowImport(E('p459TafsirBody'),'p731TafsirImport');addRowImport(E('p731IrabBody'),'p731IrabImport');addRowImport(E('p459AudioBody'),'p731AudioImport');
 const irabState=E('b356InventoryIrab');if(irabState&&irabState.parentNode!==E('p731IrabBody'))E('p731IrabBody')?.prepend(irabState);

 stock.hidden=true;stock.setAttribute('aria-hidden','true');
 // Original native import panel and inventory are retained, but compactly ordered.
 const head=panel.querySelector('.v211Head'),bar=E('p812Tabs');
 if(head&&bar&&head.nextElementSibling!==bar)head.after(bar);
 if(bar&&bar.nextElementSibling!==card)bar.after(card);
 compactImportPresentation(card,panel);
 const inventory=E('b356OfflineInventory');if(inventory){if(inventory.previousElementSibling!==root)root.after(inventory);if(!inventory.dataset.p731Shown){inventory.dataset.p731Shown='1';inventory.open=false;set(inventory.querySelector('summary'),'الحزم المحفوظة وتفاصيلها')}}
 const isOpen=sheet.classList.contains('open');mountRuns++;if(!isOpen&&priorOpen)w.__BASAIR_P479_AUDIO__?.stop?.();
 if(isOpen&&!priorOpen){panel.scrollTop=0;voicePaintAt=0}
 if(isOpen){for(const key of ['pages','meanings','tafsir']){if(E({pages:'v211PagesMount',meanings:'v211MeaningsMount',tafsir:'v211TafsirMount'}[key])?.classList.contains('v211Focus'))selectCategory(key,false)}selectCategory(selected)}else selectCategory(selected,false);priorOpen=isOpen;update();return true;
}
function install(){
 if(installed)return;const api=V();if(!api)return;
 installed=true;
 // Public explicit-focus API retains programmatic deep links, while unchanged stock
 // closures continue to open the same screen from the dock.
 const closeOriginal=api.close.bind(api);api.open=function(key){return openUnified(key||'tilawa')};api.close=function(){const was=visible(),r=closeOriginal();if(was){nativeWaitAt=0;if(nativeWaitTimer){w.clearTimeout(nativeWaitTimer);nativeWaitTimer=0}refObserver?.disconnect();refObserver=null;w.__BASAIR_P479_AUDIO__?.stop?.();const prior=origin;origin=null;if(prior?.settings&&d.body.classList.contains('bq-home-visible')){d.querySelector('#bqStandaloneHome [data-bq="more"]')?.click();let tries=12;const restore=()=>{const m=E('bqMoreCenter');if(m&&!m.hidden){m.querySelector('[data-bq-page="settings"]')?.click();return}if(--tries>0)w.setTimeout(restore,50)};restore()}else if(prior?.isConnected&&typeof prior.focus==='function')prior.focus({preventScroll:true})}return r};w.addEventListener('click',routeClick,true);w.addEventListener('keydown',routeKeyboard,true);for(const id of ['v211Close','v211Shade']){const b=E(id);if(b)b.onclick=()=>api.close()}bindMeaning();attachSettings();attachHifz();
 observer=new MutationObserver(()=>{const sheet=E('v211DownloadSheet');if(!!sheet?.classList.contains('open')!==priorOpen)scheduleMount()});
 // The old observer searched every added subtree, including reader pages,
 // and repainted settings/native controls for unrelated mutations. Retain one
 // late-mount observer, compare relevant owner identities, and coalesce work.
 const ownerIds=['v211DownloadSheet','p323OfflineImport','nativeImportMushaf','b356OfflineInventory','p456GeneralTafsirImport','p362SavedPackages'];
 let parts=ownerIds.map(E),index=E('tilawaIndex'),dock=E('dockDownloads'),more=E('bqMoreCenter'),hifz=E('p460Hub');
 let pendingParts=false,pendingMore=false,pendingHifz=false,pendingBadge=false,reconcileQueued=false;
 function within(entries,root){return !!root&&entries.some(e=>e.target===root||root.contains(e.target))}
 function dockChanged(entries,root){return !!root&&entries.some(e=>(e.target===root||root.contains(e.target))&&[...e.addedNodes,...e.removedNodes].some(n=>n.nodeType===1&&!n.classList?.contains('p459DockState')))}
 domObserver=new MutationObserver(entries=>{
  const nextParts=ownerIds.map(E),i=E('tilawaIndex'),dk=E('dockDownloads'),m=E('bqMoreCenter'),h=E('p460Hub');
  if(nextParts.some((n,j)=>n!==parts[j])){parts=nextParts;pendingParts=true}
  if(i!==index||dk!==dock||dockChanged(entries,i)){index=i;dock=dk;badgeDirty=true;pendingBadge=true}
  if(m&&(m!==more||!E('p812SettingsDownloads')&&within(entries,m)))pendingMore=true;
  if(h&&(h!==hifz||!E('p812HifzDownloads')&&within(entries,h)))pendingHifz=true;
  more=m;hifz=h;
  if(reconcileQueued||!(pendingParts||pendingMore||pendingHifz||pendingBadge))return;
  reconcileQueued=true;w.setTimeout(()=>{
   reconcileQueued=false;const p=pendingParts,m=pendingMore,h=pendingHifz,b=pendingBadge;pendingParts=pendingMore=pendingHifz=pendingBadge=false;
   if(d.hidden)return;if(m)attachSettings();if(h)attachHifz();if(b)badge(Q()?.status?.());
   if(p){if(!E('p459Groups')||!E('p459SmartPick')||E('v211DownloadSheet')!==observedSheet)scheduleMount();else update()}
  },0)
 });
 if(d.body)domObserver.observe(d.body,{childList:true,subtree:true});observeSheet();mount()
}
function observeSheet(){observeLegacyLayers();const sheet=E('v211DownloadSheet');if(!observer||!sheet||sheet===observedSheet)return;observer.disconnect();observedSheet=sheet;observer.observe(sheet,{attributes:true,attributeFilter:['class']})}
function scheduleMount(){if(scheduled)return;scheduled=true;w.setTimeout(()=>{scheduled=false;if(d.hidden)return;observeSheet();mount()},0)}
function tick(){if(d.hidden)return;if(!installed)install();bindMeaning();attachSettings();attachHifz();observeSheet();badgeDirty=true;if(E('v211DownloadSheet'))mount();if(installed&&E('p459Groups')){clearInterval(timer);timer=0;}}
const start=()=>{tick();if(!installed||!E('p459Groups')){if(!timer)timer=w.setInterval(tick,700)}};
let lastQueuePhase=null;
function onQueueProgress(event){
 const q=event?.detail||Q()?.status?.();const phase=q?.phase||'idle';
 if(phase==='copying'&&lastQueuePhase==='copying'){
  // While only the committed byte count changes, do not repeatedly refresh
  // reading/narrator/row controls. The full update still handles transitions.
  badge(q);if(visible()){
   const statusLine=E('p478QueueStatus'),progress=E('p478QueueProgress');
   if(statusLine){statusLine.hidden=false;set(statusLine,(q.interruptedCopy?'اختر الملف نفسه لاستئناف النسخ':'جارٍ حفظ نسخة مؤقتة')+' · '+Math.floor(100*(q.stagedBytes||0)/Math.max(1,q.totalBytes||0))+'٪')}
   if(progress){progress.hidden=false;progress.max=Math.max(1,q.totalBytes||1);progress.value=q.stagedBytes||0}
  }
 }else update();
 lastQueuePhase=phase;
}
w.addEventListener('basair:p453-import-progress',onQueueProgress);w.addEventListener('basair-p465-fonts',()=>{if(onCategory('tilawa'))updateReadingInfo()});w.addEventListener('basair-package-import-committed',()=>{invalidateMeaning();freshness.clear();scheduleMount();if(visible())void refreshCategory(true)});w.addEventListener('pageshow',start);w.addEventListener('online',updateNarrator);w.addEventListener('offline',updateNarrator);w.addEventListener('pagehide',()=>{clearInterval(timer);timer=0});d.addEventListener('visibilitychange',()=>{if(!d.hidden)start()});start();
w.__BASAIR_P459_GENERAL__=Object.freeze({status:()=>({processing,note,mounted:!!E('p459Groups'),mountRuns,audioMounts,bootPoll:!!timer,recovery,selectedCategory:selected,openRuns,refreshRuns,meansMetrics:{...meansMetrics}}),classify,open:openUnified,select:selectCategory});
})(window,document);
