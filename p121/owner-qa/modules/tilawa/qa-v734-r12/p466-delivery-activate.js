(function(w,d){
 'use strict';
 const signedLoader=d.currentScript?.dataset.basairP121==='tilawa';
 let state={phase:'inactive',attempts:0,error:''};
 w.__BASAIR_P228_DELIVERY__=Object.freeze({status:()=>({...state})});
 if(!signedLoader){state.phase='unsigned-loader';return;}
 let bundle=null;
 const resources=w.__BASAIR_P230_RESOURCES__,api=w.__BASAIR_P228_BOOTSTRAP__;
 if(!resources||!api){state.phase='native-fallback';state.error='verified resource loader unavailable';return;}
 const load=e=>resources.image(e);
 function enableEdition(){/* P228 candidate: original native reader + optional visual skin, no second reader. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P228_NATIVE__)return;
 const KEY='basair.p228.skin',COLOR='basair.p228.palette',ID='p228NativeEdition',CID='p228Palette';
 const validColor=c=>['green','blue','brown'].includes(c);
 const read=(k,f)=>{try{return w.localStorage.getItem(k)||f}catch(_){return f}};
 const write=(k,v)=>{try{w.localStorage.setItem(k,v)}catch(_){}};
 const E=id=>d.getElementById(id);
 const sel=k=>'[data-v129-print="'+k+'"],[data-v14-print="'+k+'"]';
 let selected=read(KEY,'off')==='on',palette=read(COLOR,'green'),busy=false,disposed=false,scheduled=false,observer=null,lastError='',pointer=null,epoch=0;
 if(!validColor(palette))palette='green';
 let earlyRead=0,earlyTimer=0,earlyCandidate=0,earlyPriority=0;
 function readerImage(){
  const r=E('mushafReader');if(!r)return null;
  const im=r.querySelector('.localPageStage img[data-mushaf-page]');
  if(im)return im;
  const rect=r.getBoundingClientRect(),middle=Math.max(0,Math.min(w.innerHeight,(rect.top+rect.bottom)/2));
  return Array.from(r.querySelectorAll('img[data-mushaf-page]')).find(n=>{const b=n.getBoundingClientRect();return b.width>0&&b.top<=middle&&b.bottom>=middle})||null;
 }
 function pageNumber(value){const page=Number(value);return Number.isInteger(page)&&page>=1&&page<=604?page:0}
 function readerPage(){return pageNumber(readerImage()?.dataset.mushafPage)}
 function readingPage(){
  // At 120% B330 can navigate its visible digital host without rebuilding
  // the hidden printed stage. Use the native page input, not that old image.
  if(d.body?.classList.contains('stableDigital')){
   const page=pageNumber(E('readerPageInput')?.value);
   if(page)return page;
  }
  return readerPage();
 }
 function nativeOriginal(){return read('stableFont','original')==='original'&&['original','muallam'].includes(read('v129PrintMode','original'))}
 function inReader(){const b=d.body,r=E('mushafReader');return !!(b&&r&&b.classList.contains('reader-active')&&r.classList.contains('active')&&!['h25-hifz','h90-review','h100-teacher'].some(c=>b.classList.contains(c)))}
 function active(){return inReader()&&!d.body.classList.contains('stableDigital')}
 function setAttr(n,k,v){if(n&&n.getAttribute(k)!==v)n.setAttribute(k,v)}
 const covered=new Map(),priorProof=new WeakMap();let prior=null;
 function clearPrior(){
  if(prior){prior.removeAttribute('data-p427-verified-prior');prior=null}
  E('mushafReader')?.removeAttribute('data-p427-prior');
 }
 function staticPrior(img){
  const r=E('mushafReader');
  return !!(img&&r?.contains(img)&&img.parentElement?.matches('.localPageStage')&&img.complete&&img.naturalWidth&&
   (img.currentSrc||img.src).startsWith('blob:')&&Number(img.dataset.mushafPage)===Number(E('readerPageInput')?.value)&&
   !d.body.matches('.reader-continuous,.stableDigital,.b313RasterZoom,.h25-hifz,.h90-review,.h100-teacher')&&
   !w.__BASAIR_B345_SEQUENCE__?.state?.running&&!w.__BASAIR_P213_FOLLOW__?.status()&&
   (w.__BASAIR_B330_ZOOM__?.scale?.()??100)===100&&!img.parentElement.querySelector('.pageDownloadPlaceholder'));
 }
 function exactArt(img){
  const n=img?.parentElement?.querySelector('.p228V4NativeSurface,.p234VerifiedPage:not(.p234VerifiedTrim),.p266VerifiedCanvas');
  return n?.tagName==='CANVAS'?Number(n.dataset.p266Page)===Number(img.dataset.mushafPage)&&n.width>0&&n.height>0:!!n?.complete&&!!n.naturalWidth;
 }
 // P466: the installed ordinary source is for verification, never a
 // transient visual substitute for the selected new edition. Keep the
 // existing verified handoff, or display a neutral page-specific status.
 let pendingVisual=null,pendingTimer=0,pendingPage=0;
 function clearPendingVisual(){
  if(pendingTimer)w.clearTimeout(pendingTimer);pendingTimer=0;
  pendingVisual?.remove();pendingVisual=null;pendingPage=0;
 }
 function priorDuringPreparation(reader,img,enabled){
  clearPrior();
  const host=img?.parentElement,page=pageNumber(img?.dataset.mushafPage);
  const normal=enabled&&reader?.classList.contains('active')&&host?.matches('.localPageStage')&&page&&
   !d.body.matches('.reader-continuous,.stableDigital,.b313RasterZoom,.h25-hifz,.h90-review,.h100-teacher')&&
   !w.__BASAIR_B345_SEQUENCE__?.state?.running&&!w.__BASAIR_P213_FOLLOW__?.status()&&
   (w.__BASAIR_B330_ZOOM__?.scale?.()??100)===100;
  if(!normal||exactArt(img)||host.querySelector('.pageDownloadPlaceholder')){clearPendingVisual();return}
  if(pendingVisual?.parentElement===host&&pendingPage===page)return;
  clearPendingVisual();
  const n=d.createElement('span');n.className='p466PendingPage';n.setAttribute('role','status');n.setAttribute('aria-live','polite');
  n.textContent='جارٍ تجهيز عرض الصفحة '+new Intl.NumberFormat('ar').format(page);
  host.append(n);pendingVisual=n;pendingPage=page;
  pendingTimer=w.setTimeout(()=>{if(pendingVisual===n&&!exactArt(img)&&n.isConnected)n.textContent='جارٍ تجهيز الصفحة '+new Intl.NumberFormat('ar').format(page)+' · يمكنك اختيار الطبعة الأصلية عند تعذر العرض';},8000);
 }

 function coverPrior(reader,enabled){
  const targets=enabled&&reader?new Set([...reader.querySelectorAll('img[data-mushaf-page],.r33PrintShell[data-print-edition="original"] img.r33PrintImage')].filter(n=>n!==prior)):new Set();
  for(const [img,[value,priority]] of covered){
   if(targets.has(img))continue;
   covered.delete(img);
   if(img.style.getPropertyValue('visibility')==='hidden'&&img.style.getPropertyPriority('visibility')==='important'){
    if(value)img.style.setProperty('visibility',value,priority);else img.style.removeProperty('visibility');
   }
  }
  for(const img of targets){
   if(!covered.has(img))covered.set(img,[img.style.getPropertyValue('visibility'),img.style.getPropertyPriority('visibility')]);
   if(img.style.getPropertyValue('visibility')!=='hidden'||img.style.getPropertyPriority('visibility')!=='important')img.style.setProperty('visibility','hidden','important');
  }
 }
 function reflect(){
  const r=E('mushafReader'),on=state.phase==='active'&&selected&&active()&&nativeOriginal();
  const localFallback=w.navigator.onLine===false&&['network-error','native-fallback'].includes(state.phase);
  // The committed choice outlives native reader/page replacement. Do not
  // use the transient data-p233-edition/active class as an anti-flash guard.
  if(r){if(selected&&!localFallback&&nativeOriginal())setAttr(r,'data-p466-selected','1');else r.removeAttribute('data-p466-selected')}

  if(r){if(on)setAttr(r,'data-p228-skin',palette);else if(r.hasAttribute('data-p228-skin'))r.removeAttribute('data-p228-skin');
   if(!localFallback&&inReader()&&selected&&active()&&nativeOriginal())setAttr(r,'data-p233-edition','1');else if(r.hasAttribute('data-p233-edition'))r.removeAttribute('data-p233-edition');
  }
  const current=active()?readerImage():null;
  priorDuringPreparation(r,current,!!r?.hasAttribute('data-p466-selected'));
  coverPrior(r,!!r?.hasAttribute('data-p233-edition'));
  if(r){
   const filter=palette==='blue'?'hue-rotate(55deg) saturate(.9)':palette==='brown'?'hue-rotate(-125deg) saturate(.78)':'none';
   const visibility=palette==='green'?'hidden':'visible';
   if(r.style.getPropertyValue('--p233-frame-filter')!==filter)r.style.setProperty('--p233-frame-filter',filter);
   if(r.style.getPropertyValue('--p233-frame-visibility')!==visibility)r.style.setProperty('--p233-frame-visibility',visibility);
  }
  if((selected||busy)&&active()&&nativeOriginal()&&r?.hasAttribute('data-p233-edition'))w.__BASAIR_P228_V4_LIFECYCLE__?.paintFirst?.(current);
  const surface=current?.parentElement?.querySelector('.p228V4NativeSurface,.p234VerifiedPage:not(.p234VerifiedTrim)');
  const main=E(ID),target=main&&group();
  if(main){
   const painted=!!(on&&surface?.complete&&surface.naturalWidth),picked=selected&&nativeOriginal()&&active();
   setAttr(main,'aria-pressed',String(picked));setAttr(main,'aria-busy',String(busy||picked&&!painted));
   main.classList.toggle('on',picked);main.classList.toggle('p188PrintSelected',picked);
  }
  if(target?.original){
   const b=target.original;
   if(on){
    if(!b.dataset.p232Suppressed)b.dataset.p232Suppressed='1';setAttr(b,'aria-pressed','false');
    if(b.classList.contains('on')||b.classList.contains('p188PrintSelected'))b.classList.remove('on','p188PrintSelected');
   }else if(b.dataset.p232Suppressed){
    delete b.dataset.p232Suppressed;
    const picked=nativeOriginal();setAttr(b,'aria-pressed',String(picked));
    b.classList.toggle('on',picked);b.classList.toggle('p188PrintSelected',picked);
   }
  }
  for(const c of d.querySelectorAll('[data-p231-palette]')){
   if(c.hidden===on)c.hidden=!on;
   for(const b of c.querySelectorAll('[data-p228-color]'))setAttr(b,'aria-pressed',String(b.dataset.p228Color===palette));
  }
  return on;
 }
 function leave(){epoch++;selected=false;panelRequested=false;write(KEY,'off');reflect()}
 function group(){
  const rail=E('v14PrintQuick'),g=rail?.querySelector('.v14PrintQuickGrid');
  const original=g?.querySelector('[data-v14-print="original"]');
  return original?{g,original}:null;
 }
 // RC19 can update the saved font without relinquishing the digital
 // presentation owner. P189 then waits on that owner and falsely reports
 // a missing printed page, including when the locally saved raster is ready.
 // Yield through the stock V21 font owner and B330's viewport reconciliation
 // on this explicit print intent only; never change the chosen page or scale.
 function selectNativeOriginal(tools,page){
  const wasDigital=d.body.classList.contains('stableDigital');
  const selection=tools.select('original');
  if(wasDigital&&inReader()&&nativeOriginal()&&tools.status?.().busy){
   (w.__BASAIR_B328_STABILITY__||w.__BASAIR_B327_EXACT__)?.suspend?.();
   w.__BASAIR_HIFZ_V21__?.applyFont?.('original');
   reflect();
   // A digital turn can leave an old hidden raster behind. Rebuild *only*
   // when its page differs. This existing renderer reads the native local
   // store for a saved page and starts before the next browser paint.
   if(page&&readerPage()!==page&&!w.__BASAIR_B345_SEQUENCE__?.state?.running&&typeof w.openPage==='function'){
    w.openPage(page);
   }
   // At >100% the digital large-text host hides the same native stage.
   // Let the existing layout event hand off to the printed viewport.
   w.dispatchEvent(new w.Event('resize'));
   reflect();
  }
  return selection;
 }
 async function choose(){
  if(busy||!inReader())return false;
  const tools=w.__BASAIR_P189_NATIVE_TOOLS__;
  if(!tools||typeof tools.select!=='function'){lastError='native-print-api-unavailable';return false}
  const token=++epoch;busy=true;lastError='';panelError='';panelDismissed=false;panelRequested=true;reflect();schedulePanel();
  try{
   const page=readingPage(),wanted=palette;
   const background=prepare();
   const alreadyNative=wanted==='green'&&nativeOriginal()&&read('v129PrintMode','original')==='original'&&active()&&page===readerPage();
   const local=warmEarly(page,alreadyNative);
   if(alreadyNative&&page&&await Promise.race([local.then(ok=>ok?'local':'full'),background.then(()=>'full')])==='local'&&token===epoch&&active()&&nativeOriginal()&&page===readerPage()&&palette===wanted){
    // Do not rely on an unverified original while preparation proceeds.
    // A local warm success is the same pixel-checked raster used by the verified reader.
    selected=true;write(KEY,'on');reflect();return true;
   }
   const [ready]=await Promise.all([background,page?resources.pageAsset(page,'green'):null]);
   if(!ready)throw Error(state.error||'resource-network: metadata unavailable');
   if(alreadyNative)await local;
   if(token!==epoch||!inReader()||palette!==wanted)return false;
   const current=inReader()?readerImage():null;
   if(!nativeOriginal()||read('v129PrintMode','original')!=='original'||!active()||!current){
    if(await selectNativeOriginal(tools,readingPage())!==true)throw Error('native-original-selection-failed');
   }
   const currentPage=readerPage();
   if(currentPage&&currentPage!==page){void warmEarly(currentPage);await resources.pageAsset(currentPage,'green')}
   if(token!==epoch||!active()||!nativeOriginal()||palette!==wanted)return false;
   selected=true;write(KEY,'on');reflect();return true;
  }catch(e){
   if(token===epoch&&inReader()){lastError=String(e.message||e);panelError=lastError}
   return false;
  }finally{busy=false;if(!panelError)panelRequested=false;queue();schedulePanel()}
 }
 function warm(){
  if(!selected||!inReader()||!active()||!nativeOriginal())return;
  const page=readerPage();if(!page)return;
  const key=(page>2?'normal':page)+':green';
  if(warmed!==key){warmed=key;resources.pageAsset(page,'green').catch(()=>{});}

 }
 let warmed='';
 function color(c){if(!validColor(c))return false;palette=c;write(COLOR,c);reflect();return true}
 function controls(id,cid,original){
  const b=d.createElement('button');b.type='button';b.id=id;b.dataset.p231Edition='1';
  b.className=Array.from(original?.classList||[]).filter(x=>!['on','active','selected','p188PrintSelected'].includes(x)).join(' ');
  const nativeIcon=original?.firstElementChild;
  if(nativeIcon){
   const icon=nativeIcon.cloneNode(false);
   for(const attr of [...icon.attributes])if(attr.name!=='class')icon.removeAttribute(attr.name);
   icon.setAttribute('aria-hidden','true');icon.textContent='◈';b.append(icon);
  }
  b.append(d.createTextNode('الأصلية الجديدة'));
  b.setAttribute('aria-label','الطبعة الأصلية الجديدة');
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();choose()});
  const c=d.createElement('div');c.id=cid;c.dataset.p231Palette='1';c.setAttribute('role','group');c.setAttribute('aria-label','ألوان الطبعة الأصلية الجديدة');c.dir='rtl';
  const heading=d.createElement('div');heading.className='p228PaletteTitle';heading.textContent='ألوان الطبعة الجديدة';c.appendChild(heading);
  for(const [value,label] of [['green','زمردي'],['blue','أزرق ملكي'],['brown','بني ذهبي']]){
   const o=d.createElement('button');o.type='button';o.dataset.p228Color=value;o.setAttribute('aria-pressed',String(value===palette));
   const swatch=d.createElement('span');swatch.className='p228Swatch';swatch.setAttribute('aria-hidden','true');
   const name=d.createElement('span');name.textContent=label;o.append(swatch,name);
   o.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();color(value)});c.appendChild(o);
  }
  c.hidden=true;return [b,c];
 }
 function mountControls(){
  if(disposed)return false;
  // A page/reader rebuild may temporarily select a different native render route.
  // Only an explicit edition action may clear the saved reader preference.
  const target=group();if(!target)return false;
  let b=E(ID),c=E(CID);
  const box=target.g.parentElement;
  if(b?.parentElement===target.g&&c?.parentElement===box)return true;
  if(!b||!c){b?.remove();c?.remove();[b,c]=controls(ID,CID,target.original);}
  if(b.parentElement!==target.g||b.previousElementSibling!==target.original)target.original.after(b);
  if(c.parentElement!==box)box.append(c);
  return true
 }
 function mount(){
  if(disposed)return false;
  const inserted=mountControls();reflect();
  if(!inReader()){
   earlyRead=earlyCandidate=earlyPriority=0;w.clearTimeout(earlyTimer);return inserted;
  }
  // Digital reader has no native raster. On every digital text mutation
  // readerImage's fallback forces viewport layout for nothing. Only read
  // printed geometry for the actual active print route; the menu's
  // digital readingPage remains the canonical numeric input.
  const printActive=nativeOriginal()&&active();
  const img=printActive?readerImage():null,p=pageNumber(img?.dataset.mushafPage);
  if(selected&&printActive&&p&&!earlyRead){
   // The native view can restore a later page than lastPage did at boot.
   // Start the matching local visual as soon as that reader stage exists.
   earlyRead=p;void warmEarly(p,true);
  }
  if(!selected&&!busy){
   const menu=E('ayahSideRail')?.classList.contains('open');
   const wanted=menu?readingPage():printActive?p:0;
   // Follow the stationary current page instead of warming only the first
   // page visited in a reading session. When the settings open, promote
   // the exact page the edition button will select, including from digital.
   if(wanted&&(wanted!==earlyCandidate||menu&&!earlyPriority)){
    earlyCandidate=wanted;earlyPriority=menu?1:0;w.clearTimeout(earlyTimer);
    const run=()=>{
     if(!inReader()||selected||earlyCandidate!==readingPage())return;
     void warmEarly(wanted,true);
    };
    if(menu)run();
    else earlyTimer=w.setTimeout(run,180);
   }
  }
  if(!panelError&&state.phase!=='network-error')warm();
  return inserted;
 }
 function queue(){if(disposed||scheduled)return;scheduled=true;const run=()=>{scheduled=false;mount()};if(w.requestAnimationFrame)w.requestAnimationFrame(run);else w.setTimeout(run,0)}
 function oldCard(t){return t?.closest?.(sel('original')+','+sel('tajwid')+','+sel('blue'))}
 function down(e){const card=oldCard(e.target);pointer=card?{card,x:e.clientX,y:e.clientY,id:e.pointerId}:null}
 function up(e){const p=pointer;pointer=null;if(p&&p.id===e.pointerId&&oldCard(e.target)===p.card&&Math.abs(e.clientX-p.x)<12&&Math.abs(e.clientY-p.y)<12)leave()}
 function cancel(){pointer=null}
 function key(e){if((e.key==='Enter'||e.key===' ')&&oldCard(e.target))leave()}
 function start(){if(disposed||!d.body)return false;if(!observer){observer=new w.MutationObserver(records=>{if(records.some(x=>x.type==='childList')&&group()&&!E(ID)?.isConnected)mountControls();queue()});observer.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','aria-hidden']});d.addEventListener('pointerdown',down,true);d.addEventListener('pointerup',up,true);d.addEventListener('pointercancel',cancel,true);d.addEventListener('keydown',key,true);d.addEventListener('click',queue,true)}mount();return true}
 function dispose(){coverPrior(null,false);disposed=true;observer?.disconnect();for(const [type,fn] of [['pointerdown',down],['pointerup',up],['pointercancel',cancel],['keydown',key],['click',queue]])d.removeEventListener(type,fn,true);E(ID)?.remove();E(CID)?.remove();E('mushafReader')?.removeAttribute('data-p228-skin');E('mushafReader')?.removeAttribute('data-p233-edition')}
 w.__BASAIR_P228_NATIVE__=Object.freeze({start,mount,choose,leave,color,dispose,status:()=>({selected,palette,busy,lastError,nativeOriginal:nativeOriginal(),active:active()})});
 if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);
}
 // The native P94.2 guide uses a primitive-number check to decide whether it
 // owns page anchoring. Here it may draw the guide but may not rewrite the
 // normal printed route's audio clock; B345 still owns numeric scrolling, manual
 // placement and exact-ayah retargeting. Keep digital and print zoom untouched.
 const anchorOwners=new WeakSet();
 function isolatePrintedGuide(){
  const s=w.__BASAIR_B345_SEQUENCE__?.state;
  if(!s||anchorOwners.has(s))return;
  const prop='printAnchorVisual',desc=Object.getOwnPropertyDescriptor(s,prop);
  if(!desc?.configurable||!desc.writable||typeof desc.value!=='number')return;
  let value=desc.value,boxed=Object.freeze(new Number(value));
  Object.defineProperty(s,prop,{configurable:desc.configurable,enumerable:desc.enumerable,
   get(){
    const r=d.getElementById('mushafReader');
    if(s.running&&s.mode==='audio'&&s.scaleMode==='normal'&&['original','blue','tajwid'].includes(s.printEditionAtStart)&&
       !s.exactAyahAudio&&!s.rasterTimedFollow&&!s.specialReciter&&r?.classList.contains('active')&&
       d.body?.classList.contains('reader-active')&&!['stableDigital','h25-hifz','h90-review','h100-teacher'].some(c=>d.body.classList.contains(c))&&w.__BASAIR_PRINT_FOLLOW_100__?.active()===true)return boxed;
    return value;
   },
   set(next){if(typeof next!=='number'||!Number.isFinite(next))return;if(next!==value){value=next;boxed=Object.freeze(new Number(value));}}
  });
  anchorOwners.add(s);
 }
 function lastSaved(){
  try{const n=Number(JSON.parse(w.localStorage.getItem('basair:lastPage')||'0'));return Number.isInteger(n)&&n>=1&&n<=604?n:0}catch(_){return 0}
 }
 async function warmEarly(page,resume=false){
  if(!page||d.hidden)return false;
  return w.__BASAIR_P228_V4_LIFECYCLE__?.warmFirst?.(page,resume)??false;
 }
 function attempt(){
  state.attempts++;
  try{
   if(w.__BASAIR_B345_SEQUENCE__?.state.installed&&w.__BASAIR_P189_NATIVE_TOOLS__&&api?.start(bundle,load)){
    state.phase='active';isolatePrintedGuide();const ed=w.__BASAIR_P228_NATIVE__;ed?.mount();
    if(ed?.status().selected&&ed.status().nativeOriginal){
     const page=Number(d.querySelector('#mushafReader.active .localPageStage>img[data-mushaf-page]')?.dataset.mushafPage)||lastSaved();
     void warmEarly(page);
    }
    schedulePanel();return;
   }
  }catch(e){api?.stop();state.error=String(e?.message||e);state.phase='native-fallback';w.__BASAIR_P228_NATIVE__?.mount();schedulePanel();return;}
  if(state.attempts<80){state.phase='pending';w.setTimeout(attempt,250);}
  else {state.phase='native-fallback';schedulePanel();}
 }

 let preparation=null,panelDismissed=false,panelRequested=false,panelError='';
 function statusPanel(){
  const root=d.getElementById('p228NativeEdition'),reader=d.getElementById('mushafReader');
  let panel=d.getElementById('p230ResourceStatus');
  const s=resources.status(),edition=w.__BASAIR_P228_NATIVE__?.status();
  const rendered=!!reader?.querySelector('.localPageStage :is(.p228V4NativeSurface,.p234VerifiedPage)');
  const arranging=!!edition?.busy&&(state.phase!=='active'||s.pending>0);
  const needs=!!panelError||arranging||(edition?.selected&&edition?.active&&edition?.nativeOriginal&&!rendered&&(state.phase!=='active'||s.pending>0||s.phase==='network-error'));
  const reading=d.body?.classList.contains('reader-active')&&reader?.classList.contains('active');
  const failed=!!panelError||state.phase==='network-error'||s.phase==='network-error'||state.phase==='native-fallback';
  // Reading verified local files is not a download. Keep cold offline
  // launches and cache-only preparation free of the download banner.
  const fetching=s.networkRequests>0&&['downloading','retrying'].includes(s.phase);
  if(!needs||!failed&&!fetching&&!arranging){panel?.remove();if(!needs)panelRequested=false;return}
  if(!root||!reading||panelDismissed||(!panelRequested&&!edition?.selected)){panel?.remove();return}
  if(!panel){
   panel=d.createElement('div');panel.id='p230ResourceStatus';panel.dir='rtl';
   // This reader's settings scroller can clip children beyond its viewport.
   // Mount the actionable alert directly in the viewport, not in that scroller.
   panel.style.cssText='position:fixed;left:12px;right:12px;bottom:16px;bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:2147482000;box-sizing:border-box;max-width:480px;margin-inline:auto;padding:10px 12px;border:1px solid #c8bb94;border-radius:10px;background:#fff9e8;color:#29251b;box-shadow:0 3px 14px #0003;font:inherit;line-height:1.5;overflow-wrap:anywhere';
   const msg=d.createElement('div');msg.dataset.p230Message='1';msg.setAttribute('role','status');panel.appendChild(msg);
   const btn=d.createElement('button');btn.type='button';btn.textContent='إعادة محاولة تجهيز الطبعة';
   btn.style.cssText='box-sizing:border-box;width:100%;min-height:44px;margin-top:6px;padding:4px 8px;border-radius:7px;border:1px solid #665a37;background:#f0e5c4;color:#29251b;font:inherit;white-space:normal';
   btn.addEventListener('click',()=>{const edition=w.__BASAIR_P228_NATIVE__;if(panelError||!edition?.status().selected)edition?.choose();else if(state.phase!=='active')prepare();else w.__BASAIR_P228_V4_LIFECYCLE__?.retryNetwork()});
   const hide=d.createElement('button');hide.type='button';hide.textContent='إغلاق التنبيه';
   hide.style.cssText='min-height:40px;margin-top:4px;border:0;background:none;color:inherit;font:inherit;text-decoration:underline';
   hide.addEventListener('click',()=>{panelDismissed=true;panelRequested=false;panel.remove()});
   panel.appendChild(btn);panel.appendChild(hide);d.body.appendChild(panel);
  }

  const msg=panel.querySelector('[data-p230-message]');
  const message=failed?(w.navigator.onLine===false?'هذه الصفحة غير محفوظة بالكامل. افتحها عند عودة الاتصال لتُحفظ تلقائيًا.':'لم تجهز الطبعة الجديدة. يمكنك متابعة القراءة أو إعادة المحاولة.'):'جارٍ تجهيز صفحة الطبعة الجديدة…';
  if(msg.textContent!==message)msg.textContent=message;
  panel.querySelector('button').hidden=!failed||!!edition?.busy;
 }
 let panelQueued=false;
 function schedulePanel(){if(panelQueued)return;panelQueued=true;requestAnimationFrame(()=>{panelQueued=false;w.__BASAIR_P228_NATIVE__?.mount();statusPanel()})}
 function prepare(){
  if(state.phase==='active')return Promise.resolve(true);
  if(preparation)return preparation;
  state.phase='preparing';state.error='';schedulePanel();
  preparation=(async()=>{
   try{
    bundle=await resources.prepare();state.attempts=0;attempt();
    while(state.phase==='pending')await new Promise(resolve=>w.setTimeout(resolve,100));
    return state.phase==='active';
   }catch(e){state.error=String(e?.message||e);state.phase='network-error';return false}
   finally{preparation=null;schedulePanel()}
  })();return preparation;
 }
 w.addEventListener('basair-p230-resources',schedulePanel);
 w.addEventListener('online',()=>{if(state.phase==='network-error')prepare();else w.__BASAIR_P228_V4_LIFECYCLE__?.retryNetwork()});
 d.addEventListener('click',schedulePanel,true);
 new w.MutationObserver(schedulePanel).observe(d.body,{subtree:true,attributes:true,attributeFilter:['class','data-rc20-open','aria-hidden']});
 enableEdition();
 const resume=w.__BASAIR_P228_NATIVE__?.status();
 if(resume?.selected&&resume.nativeOriginal)void warmEarly(lastSaved(),true);
 prepare();
})(window,document);
