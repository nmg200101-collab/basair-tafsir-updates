/* General Downloads presentation and content router; delegates validated imports
 * to P323 and P453, without writing any content store or touching Tilawa. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P459_GENERAL__)return;
const E=id=>d.getElementById(id), Q=()=>w.__BASAIR_TAFSIR_IMPORT_QUEUE__, L=()=>w.__BASAIR_P323_IMPORT__, V=()=>w.__BASAIR_DOWNLOADS_V211__;
const nativeSingle=!!(w.BasairNativeMushaf||w.BasairApp||w.BasairSpeech||/Android/i.test(w.navigator.userAgent));
const accept='application/vnd.basair.offline-package,.basair';
const wrapped=new Set(['BQREF001','BQREF002','BQTALL01','BQMUY001']);
let processing=false,note='',installed=false,observer=null,observedSheet=null,priorOpen=false,focus='',timer=0,legacyFallback=false;
const el=(tag,id,cls,text)=>{const x=d.createElement(tag);if(id)x.id=id;if(cls)x.className=cls;if(text)x.textContent=text;return x};
const set=(x,t)=>{if(x&&x.textContent!==t)x.textContent=t};
const pending=q=>['copying','ready','running','paused','error'].includes(q?.phase);
const wait=ms=>new Promise(r=>w.setTimeout(r,ms));
async function classify(f){
 if(!f||typeof f.slice!=='function'||f.size<8)return 'legacy';
 const h=new TextDecoder().decode(await f.slice(0,8).arrayBuffer());
 if(wrapped.has(h))return 'tafsir';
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
function update(){
 const card=E('p323OfflineImport'),q=Q()?.status?.(),l=L()?.status?.();if(!card)return;
 const main=card.querySelector('.p323ImportMain');
 if(E('p459SmartPick')){
  set(main?.querySelector('b'),'استيراد ذكي للحزم');
  set(main?.querySelector('small'),'يُعرف نوع الحزمة من محتواها ويُحفظ في القسم الصحيح. '+(nativeSingle?'اختر حزمة واحدة أو ملفًا مجمّعًا.':'يمكن اختيار ملف أو عدة ملفات.'));
 }
 const go=E('p456GeneralLibrary');if(go&&go.dataset.p459Routed!=='1'){go.dataset.p459Routed='1';go.onclick=openTafsirLibrary;go.addEventListener('click',e=>{e.stopImmediatePropagation();e.preventDefault();openTafsirLibrary()},{capture:true});go.onclick=null}
 if(q?.phase==='complete'){
   const count=new Intl.NumberFormat('ar-u-nu-arab').format(q.verifiedUnits||0);
   set(E('p456GeneralState'),'اكتمل الاستيراد · '+count+' وحدة موثقة');
   const progress=E('p456GeneralProgress');if(progress)progress.hidden=true;
 }
 const smart=E('p459SmartPick');if(smart)smart.disabled=processing||!!l?.busy||l?.phase==='paused'||!!q?.busy||pending(q)&&q.phase!=='copying';
 set(E('p459SmartState'),note);if(E('p459LegacyPick'))E('p459LegacyPick').hidden=!legacyFallback;
 if(E('p459SmartState'))E('p459SmartState').hidden=!note;
 const old=E('p323ImportButton');if(old)old.hidden=true;
 const status=E('p456GeneralTafsirImport');if(status&&status.parentNode===card)status.classList.toggle('p459Quiet',!pending(q)&&q?.phase!=='complete');
}
async function choose(files){
 if(processing||!files.length)return;
 processing=true;note='جارٍ التعرف على الحزم من محتواها…';update();
 try{
  if(files.length>20)throw Error('اختر حتى ٢٠ حزمة في دفعة واحدة.');
  const tafsir=[],legacy=[];
  for(const file of files)(await classify(file)==='tafsir'?tafsir:legacy).push(file);
  const old=E('p323ImportInput'),q=Q(),l=L();
  if(legacy.length&&(!old||old.disabled||!l||l.status().busy||l.status().phase==='paused'))throw Error('أكمل الاستيراد المحفوظ قبل اختيار حزمة أخرى.');
  if(tafsir.length&&(!q||typeof q.stage!=='function'))throw Error('محرك حزم التفسير غير جاهز. افتح مكتبة التفسير وأعد المحاولة.');
  if(legacy.length&&tafsir.length&&pending(q?.status?.()))throw Error('أكمل عملية التفسير المعلقة قبل اختيار دفعة مختلطة.');
  if(legacy.length){
   let dt;try{dt=new w.DataTransfer();for(const file of legacy)dt.items.add(file);old.files=dt.files}catch(_){legacyFallback=true;throw Error('تعذّر تمرير الملفات إلى محرك الاستيراد. اختر الملف من المسار الأصلي أدناه.')}
   old.dispatchEvent(new Event('change',{bubbles:true})); // Verified original importer takes ownership.
   // Queue engines remain independent, but never overlap legacy JSON installs.
   if(tafsir.length){
    while(l.status().busy)await wait(150);
    // The original P323 batch takes ownership of each legacy file; no success claim here.
    if(l.status().phase==='paused')throw Error('استئناف الحزمة الأولى مطلوب؛ اختر حزم التفسير مرة أخرى بعد إكمالها.');
   }
  }
  if(tafsir.length){note='حزم التفسير: جارٍ حفظ النسخة المحلية للاستئناف.';update();await q.stage(tafsir)}
  note=tafsir.length?'حزم التفسير في قائمة الاستيراد؛ تابع حالة التحقق والحفظ أدناه.':'تُعالج الحزم في المسار الأصلي تلقائيًا؛ تابع حالة التحقق والحفظ أدناه.';
 }catch(e){note=String(e?.message||'تعذّر بدء الاستيراد. لم يُستبدل المحتوى المحفوظ.')}
 finally{processing=false;update()}
}
function group(parent,id,title,description){
 let node=E(id);if(node)return node;
 node=el('section',id,'p459Group');const s=el('button',id+'Toggle','p459GroupSummary');s.type='button';s.setAttribute('aria-expanded','false');s.setAttribute('aria-controls',id+'Body');
 s.append(el('span','','p459GroupTitle',title),el('small','','p459GroupDesc',description),el('span','','p459Chevron','⌄'));node.append(s);
 const body=el('div',id+'Body','p459GroupBody');body.hidden=true;node.append(body);s.onclick=()=>setGroup(node,body.hidden);parent.append(node);return node;
}
function move(id,dest){const x=E(id);if(x&&dest&&x.parentNode!==dest)dest.append(x)}
function mount(){
 const sheet=E('v211DownloadSheet'),panel=sheet?.querySelector('.v211Panel'),stock=panel?.querySelector('.v211Group'),card=E('p323OfflineImport');if(!panel||!stock||!card)return false;
 let root=E('p459Groups');if(!root){root=el('div','p459Groups','p459Groups');stock.after(root);panel.classList.add('p459Panel');
  const subtitle=panel.querySelector('.v211HeadText small');set(subtitle,'المصحف والتفسير والصوت · إدارة موحّدة للحزم');
  // Keep the stock controls parented by their original mounts: V211.sync and native status remain authoritative.
  const reading=group(root,'p459Reading','التلاوة والمصحف','صفحات المصحف والحزم الأصلية');
  const tafsir=group(root,'p459Tafsir','التفسير','بصائر القرآن والتفاسير الأخرى');
  const tb=E('p459TafsirBody'),lib=el('button','p459TafsirLibrary','p459Link','فتح مكتبة التفسير والتنزيلات ‹');lib.type='button';lib.onclick=openTafsirLibrary;tb.append(lib);
  group(root,'p459Meanings','المعاني والإعراب','معاني الكلمات ومحتوى الإعراب');
  group(root,'p459Audio','التلاوات الصوتية','حزم أصوات القراء');
  const pb=E('p459ReadingBody'),native=E('nativeImportMushaf');if(native)native.title='الاستيراد الأصلي للمصحف في خلفية أندرويد';
  const info=el('p','','p459Hint','الإعراب المدمج والحزم المستوردة: راجع حالة المحتوى المحفوظ أسفل المكتبة.');E('p459MeaningsBody').append(info);
 }
 // Keep original input available for P437's synthetic delegation/fallback.
 if(!E('p459SmartPick')){
  const main=card.querySelector('.p323ImportMain'),input=el('input','p459SmartInput','');input.type='file';input.hidden=true;input.multiple=!nativeSingle;if(nativeSingle)input.accept=accept;input.setAttribute('aria-label','اختيار الحزم للاستيراد الذكي');
  const btn=el('button','p459SmartPick','p459SmartPick','اختيار ملف');btn.type='button';btn.onclick=()=>{try{if(typeof input.showPicker==='function'){input.showPicker();return}}catch(_){}input.click()};
  const original=el('button','p459LegacyPick','p459LegacyPick','المسار الأصلي للمصحف والمعاني والإعراب');original.type='button';original.onclick=()=>E('p323ImportButton')?.click();
  const msg=el('p','p459SmartState','p459Hint');msg.setAttribute('role','status');
  set(main?.querySelector('b'),'استيراد ذكي للحزم');set(main?.querySelector('small'),'يُعرف نوع الحزمة من محتواها ويُحفظ في القسم الصحيح. '+(nativeSingle?'اختر حزمة واحدة أو ملفًا مجمّعًا.':'يمكن اختيار ملف أو عدة ملفات.'));
  main?.append(btn);card.append(input,msg,original);input.onchange=()=>{const files=Array.from(input.files||[]);input.value='';void choose(files)};
 }
 move('v211PagesMount',E('p459ReadingBody'));move('v211TafsirMount',E('p459TafsirBody'));move('v211MeaningsMount',E('p459MeaningsBody'));move('v211AudioMount',E('p459AudioBody'));
 stock.hidden=true;stock.setAttribute('aria-hidden','true');
 // Original native import panel and inventory are retained, but compactly ordered.
 const head=panel.querySelector('.v211Head');if(head?.nextElementSibling!==card)head?.after(card);
 const inventory=E('b356OfflineInventory');if(inventory&&inventory.previousElementSibling!==root)root.after(inventory);
 const isOpen=sheet.classList.contains('open');
 if(isOpen&&!priorOpen){for(const g of root.querySelectorAll('.p459Group'))setGroup(g,false);if(focus){openGroup(focus);focus=''}panel.scrollTop=0}
 if(isOpen){for(const key of ['pages','meanings','tafsir']){if(E({pages:'v211PagesMount',meanings:'v211MeaningsMount',tafsir:'v211TafsirMount'}[key])?.classList.contains('v211Focus'))openGroup(key)}}priorOpen=isOpen;update();return true;
}
function setGroup(group,opened){const body=E(group.id+'Body'),toggle=E(group.id+'Toggle');if(!body||!toggle)return;body.hidden=!opened;toggle.setAttribute('aria-expanded',String(opened));group.classList.toggle('p459Expanded',opened)}
function openGroup(key){
 const id={pages:'p459Reading',meanings:'p459Meanings',tafsir:'p459Tafsir',audio:'p459Audio'}[key]||key;
 const group=E(id);if(group)setGroup(group,true);
}
function install(){
 if(installed)return;const api=V();if(!api)return;
 installed=true;
 // Public explicit-focus API retains programmatic deep links, while unchanged stock
 // closures continue to open the same screen from the dock.
 const old=api.open;api.open=function(key){focus=key||'';const r=old.apply(this,arguments);mount();if(key)openGroup(key);focus='';return r};
 observer=new MutationObserver(()=>mount());
 observeSheet();mount()
}
function observeSheet(){const sheet=E('v211DownloadSheet');if(!observer||!sheet||sheet===observedSheet)return;observer.disconnect();observedSheet=sheet;observer.observe(sheet,{attributes:true,attributeFilter:['class']})}
function tick(){
 if(d.hidden)return;
 if(!installed)install();
 observeSheet();if(E('v211DownloadSheet'))mount();
}
const start=()=>{if(!timer)timer=w.setInterval(tick,600);tick()};
w.addEventListener('basair:p453-import-progress',update);w.addEventListener('basair-package-import-committed',update);w.addEventListener('pageshow',start);w.addEventListener('pagehide',()=>{clearInterval(timer);timer=0});start();
w.__BASAIR_P459_GENERAL__=Object.freeze({status:()=>({processing,note,mounted:!!E('p459Groups')}),classify});
})(window,document);
