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
 const legacyIdle=!!old&&!old.disabled&&!!l&&!l.busy&&l.phase!=='paused'&&!processing&&!nativeBusy;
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
function pickNative(){if(!pickerState().original)return;const n=E('nativeImportMushaf');if(n&&!n.disabled)n.click();}
const kinds={reference:'تفاسير مرجعية',muyassar:'التفسير الميسر',device:'حزمة الجهاز',audio:'صوت القارئ',vector:'طبعة رقمية',legacy:'حزمة محتوى'};
const types={pages:'المصحف',meanings:'معاني الكلمات',irab:'الإعراب',audio:'الصوت',vector:'الطبعة الرقمية',expanded:'بصائر الموسع',concise:'بصائر المختصر',muyassar:'الميسر',tafsir:'التفسير'};
const states={pending:'في الانتظار',running:'جارٍ التحقق والحفظ',done:'تم التحقق والحفظ',error:'تعذر إكمال الحزمة'};
let jobsBox=null;const jobRows=new Map();
function renderItems(q){const box=E('p459Jobs');if(!box||!visible())return;
 if(jobsBox!==box){jobsBox=box;jobRows.clear()}
 const items=q?.items||[];box.hidden=!items.length;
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
function badge(q){
 const active=['copying','ready','running','paused','error'].includes(q?.phase),complete=q?.phase==='complete';
 // Keep the visible index control informed while the sheet is closed;
 // the legacy dock is hidden in modern Tilawa.
 const msg=q?.phase==='copying'?'نسخ '+Math.floor(100*(q.stagedBytes||0)/Math.max(1,q.totalBytes||0))+'٪':q?.phase==='running'?'استيراد '+(q.verifiedUnits||0)+'/'+(q.totalUnits||'…'):q?.phase==='error'?'مراجعة الاستيراد':q?.phase==='paused'?'استئناف الاستيراد':q?.phase==='ready'?'استيراد جارٍ':complete?'اكتمل الاستيراد':'';
 for(const x of d.querySelectorAll('#dockDownloads,[data-b265-tool="downloads"]')){
  let b=x.querySelector(':scope>.p459DockState');if(!b){b=el('span',x.id==='dockDownloads'?'p459DockState':'','p459DockState');b.setAttribute('aria-hidden','true');x.append(b)}
  b.hidden=!(active||complete);set(b,msg);
  x.title=msg?'التنزيلات · '+msg:'التنزيلات';
  x.setAttribute('aria-label',x.title)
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
function openTafsirLibrary(){
 const api=w.__BASAIR_P437_PACKAGES__;
 if(api?.open){V()?.close();if(typeof w.openTafsirIndex==='function')w.openTafsirIndex();if(!api.open()){V()?.open();note='تعذّر فتح مكتبة التفسير الآن.';update()}}
}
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
 b.onclick=()=>{const n=E('nativeImportMushaf');if(nativeMushaf&&n)pickNative();else pickSmart(E('p459SmartInput'))};
 parent.append(b);
}
function update(){
 const card=E('p323OfflineImport'),q=Q()?.status?.();hydrateQueue(Q());badge(q);
 // Queue updates remain visible on the reader/index dock; no sheet DOM churn
 // while closed. The next opening renders authoritative current state.
 if(!card||!visible())return;
 const main=card.querySelector('.p323ImportMain');
 if(Date.now()-voicePaintAt>1500){voicePaintAt=Date.now();updateNarrator();updateReadingInfo()}
 if(E('p459SmartPick')){set(main?.querySelector('b'),'استيراد تلقائي للحزم');set(main?.querySelector('small'),nativeSingle?'اختر ملفًا منفردًا أو حزمة مجمعة. بعد الحفظ يمكنك اختيار ملف آخر. يحدد المحتوى وجهته تلقائيًا ويمكنك إغلاق النافذة.':'اختر ملفًا أو عدة ملفات؛ يحدد التطبيق النوع ويستورد الحزم المدعومة إلى أقسامها تلقائيًا.')}
 const go=E('p456GeneralLibrary');if(go&&go.dataset.p459Routed!=='1'){go.dataset.p459Routed='1';go.onclick=openTafsirLibrary;go.addEventListener('click',e=>{e.stopImmediatePropagation();e.preventDefault();openTafsirLibrary()},{capture:true});go.onclick=null}
 if(q?.phase==='complete'){
   const count=new Intl.NumberFormat('ar-u-nu-arab').format(q.verifiedUnits||0);
   set(E('p456GeneralState'),'اكتمل الاستيراد · '+count+' وحدة موثقة');
   const progress=E('p456GeneralProgress');if(progress)progress.hidden=true;
 }
 const smart=E('p459SmartPick'),availability=pickerState();if(smart){smart.disabled=!availability.smart;smart.setAttribute('aria-disabled',String(!availability.smart));set(E('p459SmartPickText'),q?.interruptedCopy?'اختيار الملف نفسه':nativeSingle?'اختيار ملف':'اختيار ملفات')}
 const input=E('p459SmartInput');if(input)input.disabled=!availability.smart;
 for(const b of card.ownerDocument.querySelectorAll('#p459Groups .p731RowImport')){
  const native=b.dataset.route==='mushaf'&&E('nativeImportMushaf');
  const audioUnavailable=b.id==='p731AudioImport'&&!w.__BASAIR_P479_AUDIO__?.install;
  b.disabled=audioUnavailable||(native?!availability.original||!!native.disabled:!availability.smart);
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
async function choose(files){
 if(processing||!files.length)return;
 if(!pickerState().smart){note='تعذر بدء الاختيار الآن؛ أكمل عملية الاستيراد السابقة أو انتظر تجهيزها.';update();return}
 processing=true;note='جارٍ حفظ الحزم في قائمة الاستيراد الموحدة…';update();
 try{
  if(files.length>114)throw Error('اختر حتى ١١٤ حزمة في دفعة واحدة ضمن الحجم المدعوم.');
  const q=Q(),l=L();if(!q?.stage||!l?.installStaged||!l?.auditStaged)throw Error('محرك الاستيراد الموحد غير جاهز');
  if(l.status().busy||l.status().phase==='paused')throw Error('أكمل عملية الاستيراد السابقة أولًا.');
  // Ask for persistent WebView storage, without promising Android cannot evict it.
  try{void Promise.resolve(w.navigator.storage?.persist?.()).catch(()=>{})}catch(_){}
  await q.stage(files);
  note='تم نسخ الملفات إلى قائمة الاستيراد. يمكنك إغلاق النافذة ومتابعة التطبيق؛ الاستئناف بعد إيقافه يعتمد على Android.';
 }catch(e){note=String(e?.message||'تعذر بدء الاستيراد. المحتوى السابق محفوظ.');if(!pending(Q()?.status?.()))recovery=true;}
 finally{processing=false;update()}
}
function group(parent,id,title,description){
 let node=E(id);if(node)return node;
 node=el('section',id,'p459Group p459Expanded');const h=el('div',id+'Toggle','p459GroupSummary');
 h.append(el('b','','p459GroupTitle',title),el('small','','p459GroupDesc',description));node.append(h);
 const body=el('div',id+'Body','p459GroupBody');body.hidden=false;node.append(body);parent.append(node);return node;
}
function move(id,dest){const x=E(id);if(x&&dest&&x.parentNode!==dest)dest.append(x)}
function mount(){
 const sheet=E('v211DownloadSheet'),panel=sheet?.querySelector('.v211Panel'),stock=panel?.querySelector('.v211Group'),card=E('p323OfflineImport');if(!panel||!stock||!card)return false;
 let root=E('p459Groups');if(!root){root=el('div','p459Groups','p459Groups');stock.after(root);panel.classList.add('p459Panel');
  const subtitle=panel.querySelector('.v211HeadText small');set(subtitle,'المصحف والتفسير والصوت · إدارة موحّدة للحزم');
  // Keep the stock controls parented by their original mounts: V211.sync and native status remain authoritative.
  group(root,'p459Reading','المصحف','الطبعات والصفحات للعمل دون اتصال');
  group(root,'p731Font','الخطوط والتهيئة','خيارات الخطوط وحالة التجهيز');
  const fb=E('p731FontBody');fb.append(el('p','p731FontStatus','p459Hint','جارٍ فحص الخطوط…'),el('p','p731PrintStatus','p459Hint','حالة تهيئة الطبعات من أدوات الصفحة'));
  group(root,'p459Tafsir','التفسير','بصائر القرآن والتفاسير الأخرى');
  const tb=E('p459TafsirBody'),lib=el('button','p459TafsirLibrary','p459Link','فتح مكتبة التفسير والتنزيلات ‹');lib.type='button';lib.onclick=openTafsirLibrary;tb.append(lib);
  group(root,'p459Meanings','معاني الكلمات','حزمة المعاني للعمل دون اتصال');
  group(root,'p731Irab','الإعراب','الإعراب المدمج والحزم المستوردة');
  group(root,'p459Audio','التلاوات الصوتية','حزم أصوات القراء');E('p459AudioBody').append(el('p','p731AudioImportInfo','p459Hint','تنزيل أصوات القراء متاح؛ استيراد الملفات الصوتية غير مدعوم في هذا الإصدار.'));
  group(root,'p498Narrator','صوت الناطق العربي','صوت شرح التفسير · مستقل عن أصوات القراء');
  mountNarrator();
  const pb=E('p459ReadingBody'),native=E('nativeImportMushaf');if(native)native.title='الاستيراد الأصلي للمصحف في خلفية أندرويد';
  const irab=el('p','p731IrabInfo','p459Hint','الإعراب المدمج متاح بحسب النسخة؛ استورد حزمة موثقة عند توفرها.');E('p731IrabBody').append(irab);
 }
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
 const head=panel.querySelector('.v211Head');if(head?.nextElementSibling!==card)head?.after(card);
 const inventory=E('b356OfflineInventory');if(inventory){if(inventory.previousElementSibling!==root)root.after(inventory);if(!inventory.dataset.p731Shown){inventory.dataset.p731Shown='1';inventory.open=true;set(inventory.querySelector('summary'),'الحزم المحفوظة وتفاصيلها')}}
 const isOpen=sheet.classList.contains('open');mountRuns++;if(!isOpen&&priorOpen)w.__BASAIR_P479_AUDIO__?.stop?.();
 if(isOpen&&!priorOpen){panel.scrollTop=0;voicePaintAt=0;if(focus){openGroup(focus);focus=''}const audio=w.__BASAIR_P479_AUDIO__;if(audio?.mount){audioMounts++;audio.mount()}}
 if(isOpen){for(const key of ['pages','meanings','tafsir']){if(E({pages:'v211PagesMount',meanings:'v211MeaningsMount',tafsir:'v211TafsirMount'}[key])?.classList.contains('v211Focus'))openGroup(key)}}priorOpen=isOpen;update();return true;
}
function openGroup(key){
 const id={pages:'p459Reading',meanings:'p459Meanings',tafsir:'p459Tafsir',audio:'p459Audio',narrator:'p498Narrator'}[key]||key;
 const group=E(id);if(group?.classList.contains('p459Group')){const b=E(id+'Body');if(b)b.hidden=false;}
}
function install(){
 if(installed)return;const api=V();if(!api)return;
 installed=true;
 // Public explicit-focus API retains programmatic deep links, while unchanged stock
 // closures continue to open the same screen from the dock.
 const old=api.open;api.open=function(key){focus=key||'';const r=old.apply(this,arguments);mount();if(key)openGroup(key);focus='';return r};
 observer=new MutationObserver(()=>{const sheet=E('v211DownloadSheet');if(!!sheet?.classList.contains('open')!==priorOpen)scheduleMount()});
 domObserver=new MutationObserver(entries=>{
  if(entries.some(e=>[...e.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('[data-b265-tool=downloads]')||n.querySelector?.('[data-b265-tool=downloads]')))))badge(Q()?.status?.());
  if(!entries.some(e=>[...e.addedNodes].some(n=>n.nodeType===1&&['v211DownloadSheet','p323OfflineImport','nativeImportMushaf','b356OfflineInventory','p456GeneralTafsirImport','p362SavedPackages'].includes(n.id))))return;
  if(!E('p459Groups')||!E('p459SmartPick')||E('v211DownloadSheet')!==observedSheet)scheduleMount();
  else update();
 });
 if(d.body)domObserver.observe(d.body,{childList:true,subtree:true});observeSheet();mount()
}
function observeSheet(){const sheet=E('v211DownloadSheet');if(!observer||!sheet||sheet===observedSheet)return;observer.disconnect();observedSheet=sheet;observer.observe(sheet,{attributes:true,attributeFilter:['class']})}
function scheduleMount(){if(scheduled)return;scheduled=true;w.setTimeout(()=>{scheduled=false;if(d.hidden)return;observeSheet();mount()},0)}
function tick(){if(d.hidden)return;if(!installed)install();observeSheet();if(E('v211DownloadSheet'))mount();if(installed&&E('p459Groups')){clearInterval(timer);timer=0;}}
const start=()=>{tick();if(!installed||!E('p459Groups')){if(!timer)timer=w.setInterval(tick,700)}};
w.addEventListener('basair:p453-import-progress',update);w.addEventListener('basair-p465-fonts',()=>{if(visible())updateReadingInfo()});w.addEventListener('basair-package-import-committed',scheduleMount);w.addEventListener('pageshow',start);w.addEventListener('online',updateNarrator);w.addEventListener('offline',updateNarrator);w.addEventListener('pagehide',()=>{clearInterval(timer);timer=0});d.addEventListener('visibilitychange',()=>{if(!d.hidden)start()});start();
w.__BASAIR_P459_GENERAL__=Object.freeze({status:()=>({processing,note,mounted:!!E('p459Groups'),mountRuns,audioMounts,bootPoll:!!timer,recovery}),classify});
})(window,document);
