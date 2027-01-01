/* P321 — a word popup must not remain in front of a Tilawa control sheet. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P321_SHEETS__)return;
 const ids=['quranSearchSheet','navSheet','sequenceSheetV10','readerMoreSheet','ayahSideRail','readerOverlay','v211DownloadSheet'];
 const entry='#dockSearch,#dockIndex,#dockSequence,#dockTools,#ayahSideHandle,#dockBack,#dockTafsirStable';
 const excluded=['h25-hifz','h90-review','h100-teacher'];
 const E=id=>d.getElementById(id);let closes=0,queued=false,gesture=null,blocked=0,handoffs=0;
 function reader(){return d.body?.classList.contains('reader-active')&&!excluded.some(x=>d.body.classList.contains(x))}
 function isOpen(id){return !!E(id)?.classList.contains('open')}
 function opened(){return ids.some(id=>isOpen(id)||E(id)?.getAttribute('aria-hidden')==='false')}
 // Native sheet owners remain authoritative. Close only a *different* open
 // sheet during the same explicitly requested control activation. Never stop
 // a running recitation, change a page or cancel a background package job.
 function beforeOpen(keep){
  if(!reader())return 0;
  const closers={
   quranSearchSheet:()=>w.closeQuranSearch?.(),
   navSheet:()=>w.closeNavSheet?.(),
   sequenceSheetV10:()=>w.closeSequenceV10?.(),
   readerMoreSheet:()=>{const n=E('readerMoreSheet');n?.classList.remove('open');n?.setAttribute('aria-hidden','true')},
   ayahSideRail:()=>{if(typeof w.__BASAIR_RC20__?.close==='function')w.__BASAIR_RC20__.close();else w.closeSideRailV098?.()},
   readerOverlay:()=>w.closeReaderOverlay?.(),
   v211DownloadSheet:()=>w.__BASAIR_DOWNLOADS_V211__?.close?.()
  };
  let n=0;for(const id of ids)if(id!==keep&&isOpen(id)){
   try{closers[id]();if(!isOpen(id)){n++;handoffs++}}catch(_){}
  }
  if(n)queue();return n
 }
 function requestedSheet(t){
  if(!t?.closest)return null;
  if(t.closest('#dockSearch'))return 'quranSearchSheet';
  if(t.closest('#dockIndex'))return 'navSheet';
  if(t.closest('#dockSequence'))return 'sequenceSheetV10';
  if(t.closest('#dockTools,#ayahSideHandle'))return 'ayahSideRail';
  if(t.closest('#dockDownloads'))return 'v211DownloadSheet';
  return null
 }
 function close(){
  const n=E('b300WordMeaningOverlay');
  if(!reader()||!n?.classList.contains('show'))return;
  const b=w.__BASAIR_WORD_MEANING_B227__;
  if(typeof b?.close!=='function')return;
  b.close();closes++
 }
 function sync(){
  queued=false;
  installGuard();
  const active=reader()&&opened();
  d.body?.toggleAttribute('data-p321-modal-owner',active);
  d.body?.toggleAttribute('data-p321-search-owner',!!(active&&E('quranSearchSheet')?.classList.contains('open')));
  if(active)close()
 }
 function queue(){if(!queued){queued=true;queueMicrotask(sync)}}
 function handle(e){
  if(!reader())return;
  const target=requestedSheet(e.target);
  if(target){beforeOpen(target);close()}
  else if(e.target?.closest?.(entry))close();else return;
  queue()
 }
 // R33 maps coordinates against the print under a global pointer listener.
 // A tool covering those coordinates is not an ayah tap.
 const isPrint=e=>!!e.target?.closest?.('#b345NormalStack .r33PrintShell')&&!opened();
 const fingerprint=e=>e.pointerId??e.changedTouches?.[0]?.identifier??e.touches?.[0]?.identifier??0;
 function beginGesture(e){
  const s=w.__BASAIR_B345_SEQUENCE__?.state;
  gesture=reader()&&s?.running&&!d.body.classList.contains('stableDigital')?
   {id:fingerprint(e),bh:!isPrint(e),gen:s.generation,at:performance.now()}:null;
 }
 function endGesture(e){
  const q=gesture;
  if(!q||q.id!==fingerprint(e))return;
  q.bh=q.bh||!isPrint(e);q.at=performance.now();
  w.setTimeout(()=>{if(gesture===q)gesture=null},650)
 }
 function blocksRetarget(s){
  const q=gesture;
  if(s?.running&&!d.body.classList.contains('stableDigital')&&
     (opened()||q?.bh&&s.generation===q.gen&&performance.now()-q.at<650)){
   blocked++;return true
  }
  return false
 }
 function installGuard(){
  const c=w.__BASAIR_B345_SEQUENCE__,orig=c?.retargetPrintAyah;
  if(typeof orig!=='function'||orig.__p321GestureGuard)return;
  const patched=function(){if(blocksRetarget(c.state))return false;return orig.apply(this,arguments)};
  patched.__p321GestureGuard=true;c.retargetPrintAyah=patched
 }
 w.addEventListener(w.PointerEvent?'pointerdown':'touchstart',e=>{installGuard();beginGesture(e)},{capture:true,passive:true});
 w.addEventListener(w.PointerEvent?'pointerup':'touchend',endGesture,{capture:true,passive:true});
 w.addEventListener(w.PointerEvent?'pointercancel':'touchcancel',()=>{gesture=null},{capture:true,passive:true});
 // Window capture precedes earlier document-level legacy consumers. The
 // same native control continues to receive its original event.
 for(const ev of ['pointerdown','click'])w.addEventListener(ev,handle,true);
 const mo=new MutationObserver(queue);
 for(const id of ids.concat('b300WordMeaningOverlay')) {
  const n=E(id);if(n)mo.observe(n,{attributes:true,attributeFilter:['class','aria-hidden']});
 }
 if(d.body)mo.observe(d.body,{attributes:true,attributeFilter:['class']});
 // Guard late-completing meaning results during the same paint; leave the
 // normal popup enabled again immediately after the sheet closes.
 const style=d.createElement('style');
 style.textContent=`
 body[data-p321-modal-owner] #b300WordMeaningOverlay{visibility:hidden!important;pointer-events:none!important}
 body[data-p321-search-owner] header.top{visibility:hidden!important;pointer-events:none!important}
 body[data-p321-search-owner] #quranSearchSheet.open{z-index:25090!important}
 `;
 d.head.append(style);sync();
 w.__BASAIR_P321_SHEETS__=Object.freeze({beforeOpen,blocksRetarget,status:()=>({closes,blocked,handoffs,active:!!d.body?.hasAttribute('data-p321-modal-owner')})});
})(window,document);

/* P429: compact offline import UX, preserving every verified importer, receipt and store. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P429_IMPORT_UI__)return;
 const E=id=>d.getElementById(id),nativeActive=new Set(['queued','checking','paused']);
 let card=null, scheduled=false, observer=null, changes=0, nativePoll=0, selected=null;
 const n=new Intl.NumberFormat('ar-u-nu-arab',{useGrouping:false});
 const add=(tag,id,text)=>{const e=d.createElement(tag);if(id)e.id=id;if(text)e.textContent=text;return e};
 function write(e,text){if(e&&e.textContent!==text)e.textContent=text}
 function status(){try{return w.__BASAIR_P323_IMPORT__?.status?.()||{}}catch(_){return {}}}
 function native(){try{return w.basairNativePackStatus?.()||{}}catch(_){return {}}}
 function busy(x){return x.busy||['opening','copy','verify','save','readback','paused'].includes(x.phase)}
 function syncing(){
  const a=status(),b=native();
  return {ordinary:busy(a),native:nativeActive.has(b.state),a,b}
 }
 function install(){
  const c=E('p323OfflineImport'),sheet=E('v211DownloadSheet');
  if(!sheet||!c||!E('p323ImportButton'))return;
  if(card!==c){card=c;changes++;
   const head=sheet.querySelector('.v211HeadText');
   write(head?.querySelector('b'),'مكتبة التنزيلات والحزم');write(head?.querySelector('small'),'استيراد وتنزيل الحزم من مكان واحد');
   const main=c.querySelector('.p323ImportMain');
   write(main?.querySelector('b'),'استيراد الحزم من الجهاز');
   write(main?.querySelector('small'),'اختر ملفًا من التنزيلات، ويُعرف نوعه تلقائيًا.');
   write(E('p323ImportButton'),'استيراد');
   const types=add('div','p429ImportTypes');
   for(const label of ['المصحف','معاني الكلمات','تفسير بصائر','الإعراب'])types.append(add('span',null,label));
   main?.after(types);
   const helper=add('p','p429ImportHelp','الحزم الصحيحة فقط • لا تكرار • البيانات السابقة محفوظة.');
   types.after(helper);
   const state=add('div','p429ImportStage');state.hidden=true;state.setAttribute('aria-live','off');
   E('p323ImportProgress')?.after(state);
   selected=null;
  }
  const b=E('nativeImportMushaf'),label=E('nativeMushafState');
  if(b&&label&&b.parentNode!==E('p429ImportNative')){
   let details=E('p429ImportNative');
   if(!details){details=add('details','p429ImportNative');details.append(add('summary',null,'المصحف الكامل — استيراد في الخلفية'));details.append(add('p',null,'للملف الكبير فقط؛ يعمل عبر نظام أندرويد ويمكن متابعة حفظه من هذه النافذة.'));card.append(details)}
   write(b,'اختيار حزمة المصحف');details.append(b,label)
  }
  const archived=E('p384OptionalPrint'),panel=sheet.querySelector('.v211Panel');
  if(archived&&panel&&archived.parentElement?.id!=='p429ArchivedPacks'){
   let archive=E('p429ArchivedPacks');
   if(!archive){archive=add('details','p429ArchivedPacks');archive.className='v211Mount';archive.append(add('summary',null,'الحزم المؤرشفة'));panel.append(archive)}
   archive.append(archived);
  }
  const saved=E('p362SavedPackages');if(saved){saved.setAttribute('role','status')}
  const inv=E('b356OfflineInventory');if(inv){write(inv.querySelector('summary'),'الحزم المحفوظة وتفاصيلها');if(!E('p459Groups')&&inv.previousElementSibling!==card)card.after(inv)}
  const {ordinary,native:nb,a,b:ns}=syncing();
  const button=E('p323ImportButton'),input=E('p323ImportInput');
  button.setAttribute('aria-disabled',String(ordinary||nb));input.setAttribute('aria-disabled',String(ordinary||nb));
  if(b)b.setAttribute('aria-disabled',String(ordinary||nb));
  const stage=E('p429ImportStage'),progress=E('p323ImportProgress');
  if(stage){
   const next=ordinary&&a.total>0?Math.max(0,Math.min(100,Math.floor(100*a.done/a.total))):null;
   stage.hidden=next===null;
   if(next!==null)write(stage,(a.phase==='copy'?'نسخ الملف':a.phase==='readback'?'تأكيد الحفظ':a.phase==='save'?'الحفظ':'التحقق')+' · '+n.format(next)+'٪');
  }
  const nativeDetails=E('p429ImportNative');if(nativeDetails){if(nativeDetails.hidden===nb)nativeDetails.hidden=!nb;if(nb&&!nativeDetails.open)nativeDetails.open=true}
  if(sheet.classList.contains('open')&&!d.hidden){
   if(!nativePoll&&typeof w.BasairNativeMushaf?.chooseMushaf==='function')nativePoll=w.setInterval(queue,850);
  }else if(nativePoll){w.clearInterval(nativePoll);nativePoll=0}
 }
 function queue(){if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;install()})}
 // Cross-route exclusion: never start a second import while a native or web
 // import is active. Existing native/software state remains authoritative.
 d.addEventListener('click',e=>{
  const b=e.target?.closest?.('#p323ImportButton,#nativeImportMushaf');if(!b)return;
  const a=syncing();if(a.ordinary||a.native){e.preventDefault();e.stopImmediatePropagation();return}
 },true);
 d.addEventListener('change',e=>{
  if(e.target?.id==='p323ImportInput'&&syncing().native){e.target.value='';e.preventDefault();e.stopImmediatePropagation()}
 },true);
 const style=add('style','p429ImportStyle');
 style.textContent=`
 #v211DownloadSheet #p323OfflineImport{padding:10px 11px;margin-bottom:8px}
 #p429ImportTypes{display:flex;flex-wrap:wrap;gap:4px;margin-top:7px}
 #p429ImportTypes span{font-size:.6rem;border:1px solid var(--line,#d7e1dc);border-radius:8px;padding:3px 6px;line-height:1.35}
 #p429ImportHelp,#p429ImportNative p{font-size:.58rem;line-height:1.45;color:var(--muted,#718078);margin:6px 0 0}
 #p429ImportStage{font-size:.63rem;margin:3px 0;text-align:center;font-weight:700}
 #p429ImportNative{border-top:1px solid var(--line,#d7e1dc);padding-top:7px;margin-top:7px}
 #p429ImportNative summary,#b356OfflineInventory summary,#p429ArchivedPacks summary{font-size:.67rem;font-weight:750;cursor:pointer;min-height:28px}
 #p429ImportNative button{width:100%;min-height:40px;margin-top:6px}
 #p323ImportButton[aria-disabled="true"],#nativeImportMushaf[aria-disabled="true"]{opacity:.55}
 #p323OfflineImport #p362SavedPackages{border-top:1px solid var(--line,#d7e1dc);padding-top:5px}
 #p429ArchivedPacks{margin:8px 0;padding:8px 11px}
 #p429ArchivedPacks #p384OptionalPrint button{min-height:40px;border-radius:9px;border:1px solid var(--line,#d7e1dc);background:var(--soft,#eaf5f0);color:var(--green,#176b55);font:inherit;padding:6px 9px}
 #v211DownloadSheet .v211Build{display:none}
 `;d.head.append(style);
 observer=new MutationObserver(records=>{
  if(records.some(r=>r.target===E('v211DownloadSheet')||r.target?.closest?.('#p323OfflineImport,#b356OfflineInventory')||[...r.addedNodes].some(n=>n.nodeType===1&&['v211DownloadSheet','p323OfflineImport','b356OfflineInventory','p384OptionalPrint'].includes(n.id))))queue()
 });
 if(d.body)observer.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-phase','disabled']});
 d.addEventListener('visibilitychange',queue);w.addEventListener('pageshow',queue);w.addEventListener('pagehide',()=>{if(nativePoll){w.clearInterval(nativePoll);nativePoll=0}});
 w.addEventListener('basair-package-import-committed',queue);queue();
 w.__BASAIR_P429_IMPORT_UI__=Object.freeze({status:()=>({mounted:!!card?.isConnected,changes,...syncing()})});
})(window,document);
