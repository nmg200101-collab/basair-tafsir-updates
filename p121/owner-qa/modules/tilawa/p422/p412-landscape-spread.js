/* Basair landscape spread, stage one: static opt-in reading only.
   Disabled by default; enabled only by the reader's Page Tools switch. No mutations to follow or edition settings. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P412_SPREAD__)return;
 const E=id=>d.getElementById(id), MAX=604, view=w.matchMedia('(orientation: landscape)');
 const C=()=>w.__BASAIR_B345_SEQUENCE__, rail=()=>E('ayahSideRail');
 const valid=n=>Number.isInteger(+n)&&+n>=1&&+n<=MAX?+n:0;
 const pref=(k,f)=>{try{return w.localStorage.getItem(k)||f}catch(_){return f}};
 const current=()=>valid(E('readerPageInput')?.value)||valid(w.currentPage)||1;
 const leftOf=p=>p-(p+1)%2;
 const edition=()=>{
  // Read the selected route, not a stale class during a font/print transition.
  const font=pref('stableFont','original'), digital=d.body?.classList.contains('stableDigital');
  if(font!=='original')return digital?'digital:'+font:'not-supported';
  if(digital)return 'not-supported';
  const reader=E('mushafReader'), adapter=w.__BASAIR_P413_SPREAD_EDITION__;
  const newKey=adapter?.key(reader);if(newKey)return newKey;
  if(reader?.hasAttribute('data-p233-edition'))return 'not-supported';
  const k=pref('v129PrintMode','original');
  return k==='original'||k==='muallam'?'original':k==='tajwid'?'tajwid':'not-supported';
 };
 let nextWarm=null,appearanceKey='';
 let enabled=false,shown=0,serial=0,pending='',failed='',last='',fitFrame=0,indicator=null;
 let overlay, spread, prev, next, live, toggle, refreshTimer, browse=0, followToken=null, stopPage=0;
 let controlsHidden=false, shownEdition='', urls=new WeakMap(), checkedAt=0, lastFitProof=null, fitting=false;
 const dispose=nodes=>{for(const n of nodes||[]){const url=urls.get(n);if(url){URL.revokeObjectURL(url);urls.delete(n)}}};
 function dropWarm(){const t=nextWarm;nextWarm=null;if(t)t.p.then(nodes=>dispose(nodes),()=>{})}
 function clearSpread(){if(spread){dispose([...spread.children]);spread.replaceChildren()}}
 const modal=()=>['navSheet','quranSearchSheet','sequenceSheetV10','ayahSideRail','textSelectSheet','markSheet','sheet','tafsirSheet','fontSheet','readerMoreSheet','v194TFWord'].some(id=>E(id)?.classList.contains('open'));
 const orientation=on=>{try{const bridge=w.BasairNativeMushaf;if(typeof bridge?.setReaderLandscape==='function'){bridge.setReaderLandscape(!!on);return true}}catch(_){}return false};
 const follow=()=>w.__BASAIR_P415_LANDSCAPE_FOLLOW__;
 const sheet=()=>E('sequenceSheetV10')?.classList.contains('open');
 const mount=(tag,cls,label)=>{
  const e=d.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;return e;
 };
 function button(cls,label,fn,id){
  const e=mount('button',cls,label);e.type='button';if(id)e.id=id;e.addEventListener('click',fn);return e;
 }
 function styles(){
  const s=mount('style');s.textContent=`
   #basairP412Spread[hidden],#p412LandscapeToggle[hidden]{display:none!important}
   #p412LandscapeToggle{width:100%;min-height:44px;text-align:start;border:1px solid currentColor;color:inherit;background:transparent;border-radius:10px;padding:6px 12px}
   #basairP412Spread{position:fixed;inset:0;z-index:1000000;display:grid;grid-template-columns:clamp(46px,7.6vw,65px) minmax(0,1fr) clamp(52px,8.2vw,72px);grid-template-rows:minmax(0,1fr);direction:rtl;gap:3px;padding:max(2px,var(--p412-safe-top,env(safe-area-inset-top,0px))) max(3px,var(--p412-safe-right,env(safe-area-inset-right,0px))) max(2px,var(--p412-safe-bottom,env(safe-area-inset-bottom,0px))) max(3px,var(--p412-safe-left,env(safe-area-inset-left,0px)));box-sizing:border-box;color:var(--p412-chrome-ink,#234c40);background:var(--p412-chrome,#edf3ef);touch-action:pan-y;max-width:none;max-height:none;overflow:hidden}
   /* Compact rails occupy unused horizontal space, never page height. */
   #basairP412Spread,#basairP412Spread *{-webkit-text-size-adjust:none!important;text-size-adjust:none!important}
   #basairP412Spread>header,#basairP412Spread>footer{position:static!important;inset:auto!important;display:flex!important;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:3px;direction:rtl;min-width:0;min-height:0;width:100%!important;height:100%!important;max-height:none!important;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:2px 0!important;margin:0!important;background:transparent!important;box-sizing:border-box;touch-action:pan-y}
   #basairP412Spread>header::-webkit-scrollbar,#basairP412Spread>footer::-webkit-scrollbar{display:none}
   #basairP412Spread button{flex:0 0 auto;min-height:38px;max-width:100%;width:100%;min-width:0;color:inherit;background:var(--p412-action,#fff);border:1px solid var(--p412-chrome-border,#b9d0c5);border-radius:7px;padding:3px 2px;font:inherit;font-size:clamp(9px,1.45vw,12px)!important;line-height:1.1!important;white-space:normal;overflow-wrap:anywhere;touch-action:manipulation;box-sizing:border-box}
   #basairP412Spread .p412-tool{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px}
   #basairP412Spread .p412-tool span{font-size:17px!important;font-weight:bold;line-height:1!important}
   #basairP412Spread .p412-tool small{font-size:10px!important;line-height:1.08!important}
   #basairP412Spread button:disabled{opacity:.48}
   #basairP412Spread .p412-show-bars{position:absolute;top:max(3px,var(--p412-safe-top,env(safe-area-inset-top,0px)));left:max(3px,var(--p412-safe-left,env(safe-area-inset-left,0px)));width:32px;min-height:38px;z-index:8;opacity:.95}
   #basairP412Spread.p412-immersive{grid-template-columns:0 minmax(0,1fr) 34px;gap:0}
   #basairP412Spread.p412-immersive>header,#basairP412Spread.p412-immersive>footer{visibility:hidden}
   @media(max-height:300px){#basairP412Spread button{min-height:32px;padding:2px 1px}#basairP412Spread .p412-tool span{font-size:14px!important}#basairP412Spread .p412-tool small{font-size:9px!important}}
   .p412-spread{display:flex;direction:rtl;justify-content:center;align-items:center;min-width:0;min-height:0;isolation:isolate;position:relative}
   .p412-leaf{box-sizing:border-box;position:relative;overflow:hidden;display:block;padding:0;width:var(--p412-leaf-width,45%);height:var(--p412-leaf-height,100%);min-width:0;min-height:0;flex:none;color:var(--p412-ink,#151a17);background:var(--p412-paper,#fffdf8);box-shadow:0 1px 6px #0003}
   .p412-leaf[data-side="right"]{border-radius:0 3px 3px 0}
   .p412-leaf[data-side="left"]{border-radius:3px 0 0 3px}
   .p412-leaf img{display:block;max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain}
   .p412-leaf .p412-trim{position:absolute;inset:0;pointer-events:none;filter:var(--p412-trim-filter,none);visibility:var(--p412-trim-visibility,hidden)}
   .p412-leaf figcaption{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
   #basairP412Spread .p412-digital{position:relative;box-sizing:border-box;direction:rtl;display:grid!important;grid-template-rows:repeat(15,minmax(0,1fr))!important;grid-template-columns:minmax(0,1fr)!important;justify-items:stretch;align-items:stretch;overflow:hidden;min-height:0;min-width:0;height:100%!important;width:100%!important;padding:var(--p412-pad-y,14px) var(--p412-pad-x,14px) var(--p412-pad-bottom,14px)!important;font-family:var(--p412-font-family,var(--stable-font,serif))!important;color:var(--p412-ink,#2c261d);background:var(--p412-paper,#fff7e5);visibility:hidden}
   #basairP412Spread .p412-digital[data-p412-fit="ok"]{visibility:visible}
   #basairP412Spread .p412-digital>.stableFrame{inset:1px!important;pointer-events:none!important}
   /* Scope all metrics explicitly. Android WebView text autosizing and native
      reader styles must not reapply portrait sizes to the landscape copy. */
   #basairP412Spread .p412-digital .exactLine{min-width:0!important;width:100%!important;max-width:100%!important;min-height:0!important;height:100%!important;overflow:visible!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0!important;padding:0!important;box-sizing:border-box!important;font-family:var(--p412-font-family,var(--stable-font,serif))!important;font-size:var(--p412-font,8px)!important;line-height:var(--p412-lh,1.14)!important;white-space:nowrap!important;transform:none!important;text-indent:0!important;letter-spacing:normal!important}
   #basairP412Spread .p412-digital .unicodeLine{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex-wrap:nowrap!important;column-gap:var(--p412-gap,.13em)!important;white-space:nowrap!important;width:max-content!important;max-width:none!important;flex:none!important;margin:0!important;padding:0!important;font-family:var(--p412-font-family,var(--stable-font,serif))!important;font-size:var(--p412-font,8px)!important;line-height:var(--p412-lh,1.14)!important;transform:none!important}
   #basairP412Spread .p412-digital .b327Token{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;white-space:nowrap!important;font-family:var(--p412-font-family,var(--stable-font,serif))!important;font-size:var(--p412-font,8px)!important;line-height:var(--p412-lh,1.14)!important;margin:0!important;padding:0!important;gap:.1em!important}
   #basairP412Spread .p412-digital .quranWord{display:inline-block!important;flex:0 0 auto!important;font-family:var(--p412-font-family,var(--stable-font,serif))!important;font-size:var(--p412-font,8px)!important;line-height:var(--p412-lh,1.14)!important;color:var(--p412-ink,inherit)!important;-webkit-text-fill-color:currentColor!important;padding:0!important;margin:0!important;border:0!important;box-shadow:none!important;outline:0!important;transform:none!important;text-indent:0!important}
   #basairP412Spread .p412-digital .ayahMedallion{display:inline-grid!important;place-items:center!important;vertical-align:middle!important;font-family:Tahoma,Arial,sans-serif!important;font-size:calc(var(--p412-font,8px)*.67)!important;font-weight:700!important;line-height:1!important;min-width:1.72em!important;width:auto!important;height:1.72em!important;box-sizing:border-box!important;outline-offset:0!important;border-width:1px!important;padding:0 .12em!important;margin:0 .08em!important;flex:0 0 auto!important;color:var(--p412-mark-ink,#263d33)!important;-webkit-text-fill-color:currentColor!important;background:var(--p412-mark-paper,#fff8e7)!important;transform:none!important;text-indent:0!important}
   #basairP412Spread .p412-digital .exactLine .quranWord.divine{color:var(--p412-divine,inherit)!important;text-shadow:none!important}
   #basairP412Spread .p412-digital .exactLine.surah-header,#basairP412Spread .p412-digital .exactLine.bismillah{font-family:var(--p412-font-family,var(--stable-font,serif))!important;line-height:1.08!important}
   #basairP412Spread .p412-digital .quranWord:not(.divine),#basairP412Spread .p412-digital .ayahMedallion{text-shadow:none!important}
   #basairP412Spread .p412-live{min-width:0;width:100%;text-align:center;font-size:11px!important;line-height:1.2;white-space:normal;overflow-wrap:anywhere;padding:3px 1px;box-sizing:border-box}
   #basairP412Spread .p412-fit-failure{display:none;position:absolute;inset:0;align-items:center;justify-content:center;text-align:center;padding:18px;background:var(--p412-paper,#fffdf8);color:var(--p412-ink,#151a17);font-size:13px}
   #basairP412Spread .p412-leaf[data-p412-fit-failure]>.p412-fit-failure{display:flex}
  `;(d.head||d.documentElement).append(s);
 }
 function build(){
  if(overlay)return;
  styles();overlay=mount('section');overlay.id='basairP412Spread';overlay.hidden=true;overlay.setAttribute('aria-label','المصحف الأفقي');
  const top=mount('header'), footer=mount('footer');
  const tool=(icon,label,fn,id,aria=label)=>{const b=button('p412-tool','',fn,id);b.append(mount('span','',icon),mount('small','',label));b.setAttribute('aria-label',aria);b.title=aria;return b};
  const act=id=>{overlay.hidden=true;E(id)?.click()};
  top.setAttribute('aria-label','أدوات المصحف');footer.setAttribute('aria-label','التنقل والمتابعة');
  top.append(tool('↩','رجوع',()=>set(false),'p412Close','إنهاء العرض الأفقي'),
   tool('☰','الفهرس',()=>act('dockIndex'),'p412Index'),tool('⌕','بحث',()=>act('dockSearch'),'p412Search'),
   tool('◐','ليلي',()=>{E('dockNight')?.click();scheduleFit()},'p412Night'),
   tool('⚙','الصفحة',()=>{overlay.hidden=true;w.__BASAIR_RC20__?.open?.()},'p412PageTools'),
   tool('⛶','ملء',()=>setBars(true),'p412HideBars'));
  indicator=mount('strong','p412-title','المصحف الأفقي');indicator.hidden=true;
  spread=mount('div','p412-spread');
  prev=tool('›','السابقة',()=>turn(-1),'p412Prev');
  next=tool('‹','التالية',()=>turn(1),'p412Next');
  live=mount('span','p412-live');live.setAttribute('role','status');
  footer.append(prev,live,next,
   tool('▶','متابعة',()=>act('dockSequence'),'p415FollowOpen','متابعة التلاوة'),
   button('', 'إيقاف مؤقت',()=>follow()?.pause(),'p415FollowPause'),
   button('', 'إيقاف المتابعة',()=>{browse=0;follow()?.stop()},'p415FollowStop'),
   button('', 'الآية الحالية',()=>{browse=0;refresh()},'p415FollowReturn'),
   tool('📖','التفسير',()=>act('dockTafsirStable'),'p412Tafsir'));
  const show=button('p412-show-bars','☰',()=>setBars(false),'p412ShowBars');show.setAttribute('aria-label','إظهار الأدوات');show.hidden=true;
  overlay.append(top,spread,footer,show);
  d.body.append(overlay);
  if(w.ResizeObserver)new w.ResizeObserver(scheduleFit).observe(spread);
  d.dispatchEvent(new Event('basair:p412-spread-mounted'));
  overlay.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();turn(1)}else if(e.key==='ArrowLeft'){e.preventDefault();turn(-1)}else if(e.key==='Escape')set(false)});
 }
 function setBars(value){controlsHidden=!!value;overlay?.classList.toggle('p412-immersive',controlsHidden);const b=E('p412ShowBars');if(b)b.hidden=!controlsHidden;scheduleFit()}
 function cancel(){serial++;pending='';}
 function syncLabel(){
  if(!toggle)return;const title=enabled?(view.matches?'المصحف الأفقي: مفعّل':'المصحف الأفقي: أدر الجهاز'):'المصحف الأفقي';
  if(toggle.textContent!==title)toggle.textContent=title;
  toggle.setAttribute('aria-pressed',String(enabled));
 }
 function set(value){
  enabled=!!value;cancel();syncLabel();shown=0;last='';failed='';
  if(!enabled){orientation(false);dropWarm();browse=0;followToken=null;stopPage=0;if(overlay){overlay.hidden=true;setBars(false);clearSpread()}shownEdition='';return}
  const native=orientation(true);if(native||view.matches)w.__BASAIR_RC20__?.close?.();refresh();
 }
 function ensureTool(){
  const g=E('v175ToolGroups');if(!g)return;
  if(!toggle){toggle=button('', 'المصحف الأفقي',()=>set(!enabled),'p412LandscapeToggle');syncLabel()}
  if(toggle.parentElement!==g){const font=E('v181FontPrimary');if(font?.parentElement===g)font.after(toggle);else g.prepend(toggle)}
 }
 function imgFor(src){
  if(typeof src!=='string'||!src)return Promise.reject(Error('missing image'));
  return new Promise((ok,no)=>{
   const img=new Image();let settled=false;
   const timer=w.setTimeout(()=>done(false),7000);
   function done(q){if(settled)return;settled=true;w.clearTimeout(timer);img.onload=img.onerror=null;q?ok(img):no(Error('image unavailable'))}
   img.onload=()=>done(img.naturalWidth>0);img.onerror=()=>done(false);img.alt='';img.decoding='async';img.src=src;
   if(img.complete&&img.naturalWidth>0)done(true);
  });
 }
 async function leaf(page,k,side){
  const b=mount('figure','p412-leaf');b.dataset.page=page;b.dataset.side=side;b.style.margin='0';b.setAttribute('aria-label','صفحة '+new Intl.NumberFormat('ar').format(page));
  const label=mount('figcaption','',new Intl.NumberFormat('ar').format(page));
  if(k.startsWith('digital:')){
   const api=w.__BASAIR_B327_LAYOUT_BRIDGE__;
   if(!api?.load||!api?.render)throw Error('no digital source');
   const map=api.cached?.(page)||await api.load(page);
   if(!map?.lines?.length)throw Error('no exact page map');
   const sheet=mount('div','p412-digital');sheet.innerHTML=api.render(map,page);
   // Use verified verse metadata for numeric badges; don't rely on an ornamental codepoint.
   for(const mark of sheet.querySelectorAll('.ayahMedallion')){const n=+mark.dataset.selectayah;if(Number.isInteger(n)&&n>0&&n<=286){if(!/[0-9٠-٩۰-۹]/.test(mark.textContent))mark.textContent=new Intl.NumberFormat('ar',{numberingSystem:'arab'}).format(n)}}
   sheet.append(mount('div','stableFrame'));b.dataset.ratio=720/1280;b.dataset.digital='1';const fail=mount('div','p412-fit-failure','تعذر ضبط الخط بأمان. أعد فتح أدوات الصفحة أو اختر خطًا آخر.');b.append(sheet,label,fail);
  }else if(k.startsWith('new-original:')){
   const data=await w.__BASAIR_P413_SPREAD_EDITION__?.material(page,k);
   if(!(data?.blob instanceof Blob))throw Error('new edition page unavailable');
   const url=URL.createObjectURL(data.blob);urls.set(b,url);
   try{const img=await imgFor(url);b.dataset.ratio=img.naturalWidth/img.naturalHeight;b.append(img);
    const trim=img.cloneNode(false);trim.className='p412-trim';trim.setAttribute('aria-hidden','true');
    w.__BASAIR_P228_V4_SURFACE__?.decoratePreview?.(trim,data.profile,data.ordinary);
    if(trim.style.clipPath||trim.style.maskImage||trim.style.webkitMaskImage)b.append(trim);
    b.append(label);
   }catch(e){dispose([b]);throw e}
  }else{
   const src=k==='tajwid'?await w.__BASAIR_OPTIONAL_PRINT__?.page(page):await w.__BASAIR_PRINT_BRIDGE__?.resolvePage(page);
   const img=await imgFor(src);b.dataset.ratio=img.naturalWidth/img.naturalHeight;b.append(img,label);
  }
  return b;
 }
 async function leaves(start,k){
  const nodes=await Promise.allSettled([start,start+1].filter(valid).map((n,i)=>leaf(n,k,i?'left':'right')));if(nodes.some(x=>x.status==='rejected')){dispose(nodes.filter(x=>x.status==='fulfilled').map(x=>x.value));throw Error('incomplete spread')}return nodes.map(x=>x.value);
 }
 function prepareNext(start,k){
  if(!valid(start)||w.navigator.connection?.saveData)return;
  const key=start+'|'+k;
  if(nextWarm?.key===key)return;
  dropWarm();const p=leaves(start,k).catch(()=>null);
  const warm=nextWarm={key,p,nodes:null};p.then(nodes=>{if(nextWarm===warm)warm.nodes=nodes},()=>{});
 }
 function appearance(){
  const source=E('stableDigitalHost'), page=E('mushafPage'), reader=E('mushafReader');
  const dark=d.body.classList.contains('dark');
  overlay.style.setProperty('--p412-chrome',dark?'#13251e':'#edf3ef');
  overlay.style.setProperty('--p412-chrome-ink',dark?'#e4eee6':'#234c40');
  overlay.style.setProperty('--p412-action',dark?'#263c31':'#fff');
  overlay.style.setProperty('--p412-chrome-border',dark?'#536f61':'#b9d0c5');
  const rstyle=reader&&w.getComputedStyle(reader);
  spread.style.setProperty('--p412-trim-filter',reader?.hasAttribute('data-p243-custom')?'url(#basairP243OnlyEmerald)':rstyle?.getPropertyValue('--p233-frame-filter')||'none');
  spread.style.setProperty('--p412-trim-visibility',reader?.hasAttribute('data-p243-custom')?'visible':rstyle?.getPropertyValue('--p233-frame-visibility')||'hidden');
  if(!shownEdition.startsWith('digital:'))return;
  const style=source&&w.getComputedStyle(source),paper=page&&w.getComputedStyle(page);
  const useful=c=>c&&c!=='transparent'&&c!=='rgba(0, 0, 0, 0)';
  const word=source?.querySelector('.quranWord:not(.divine)'),ws=word&&w.getComputedStyle(word);
  const divine=source?.querySelector('.quranWord.divine'),ds=divine&&w.getComputedStyle(divine);
  const ink=useful(ws?.color)?ws.color:(style?.color||paper?.color);
  spread.style.setProperty('--p412-ink',useful(ink)?ink:(dark?'#f1eadb':'#151a17'));
  const bg=style?.backgroundColor;spread.style.setProperty('--p412-paper',useful(bg)?bg:(dark?'#18231d':'#fffdf8'));
  if(ws?.fontFamily)spread.style.setProperty('--p412-font-family',ws.fontFamily);
  if(useful(ds?.color))spread.style.setProperty('--p412-divine',ds.color);
  
  const sourceMark=source?.querySelector('.ayahMedallion');
  const st=sourceMark&&getComputedStyle(sourceMark), markBG=st?.backgroundColor;
  // Read actual active canonical mark color; invisible/same-color glyphs must not carry over.
  spread.style.setProperty('--p412-mark-paper',useful(markBG)?markBG:(dark?'#263e33':'#fff8e7'));
  spread.style.setProperty('--p412-mark-ink',dark?'#fff3d4':useful(st?.color)&&st.color!==markBG?st.color:'#263d33');
  if(st)spread.querySelectorAll('.ayahMedallion').forEach(m=>{for(const [k,v] of [['border-color',st.borderColor],['outline-color',st.outlineColor],['border-radius',st.borderRadius]])m.style.setProperty(k,v,'important')});
  const f=source?.querySelector('.stableFrame'),fs=f&&w.getComputedStyle(f);
  if(fs)for(const n of spread.querySelectorAll('.stableFrame')){
   for(const k of ['background-image','background-color','border-style','border-color','box-shadow','border-radius','visibility'])n.style.setProperty(k,fs.getPropertyValue(k),'important');
   n.style.setProperty('border-width',fs.borderTopWidth,'important');
  }
 }
 // Every final glyph and badge must be contained by its own row after
 // bounded justification, not only by the pre-fit box. Check the actual
 // browser layout (including Android text zoom) with a safety inset.
 function rowProof(row){
  const rr=row.getBoundingClientRect(), line=row.querySelector('.unicodeLine');
  const nodes=line?[...line.querySelectorAll('.quranWord,.ayahMedallion')]:[];
  if(!nodes.length&&row.textContent.trim()){
   const range=d.createRange();range.selectNodeContents(row);const r=range.getBoundingClientRect();return r.width>0&&r.left>=rr.left+1&&r.right<=rr.right-1&&r.top>=rr.top-.3&&r.bottom<=rr.bottom+.3;
  }
  if(!nodes.length)return true;
  // Some native inline styles give the line wrapper full width; only the actual rendered ink is authoritative.
  return nodes.every(n=>{
   const g=n.getBoundingClientRect();if((n.classList.contains('ayahMedallion')&&g.width<=0)||g.height<=0||g.left<rr.left+1||g.right>rr.right-1||g.top<rr.top-.3||g.bottom>rr.bottom+.3)return false;
   const range=d.createRange();range.selectNodeContents(n);const t=range.getBoundingClientRect();
   return !n.textContent.trim()||(t.width>=0&&t.left>=rr.left+1&&t.right<=rr.right-1&&t.top>=rr.top-.5&&t.bottom<=rr.bottom+.5);
  });
 }
 function fitSheet(sh,prof){
  const rows=[...sh.querySelectorAll('.exactLine')],lines=[...sh.querySelectorAll('.unicodeLine')];
  if(!rows.length||!sh.clientWidth||!sh.clientHeight)return false;
  const frame=sh.querySelector('.stableFrame'),fs=frame&&w.getComputedStyle(frame);
  const frameWidth=Math.max(0,...['borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth'].map(k=>parseFloat(fs?.[k])||0));
  const padX=Math.ceil(Math.max(12,frameWidth+7,sh.clientWidth*.047));
  const padY=Math.ceil(Math.max(11,frameWidth+6,sh.clientHeight*.035));
  sh.style.setProperty('--p412-pad-x',padX+'px');sh.style.setProperty('--p412-pad-y',padY+'px');sh.style.setProperty('--p412-pad-bottom',padY+'px');
  const rowH=Math.min(...rows.map(r=>r.getBoundingClientRect().height).filter(v=>v>0));
  const minGap=Math.max(.1,Number(prof.minGap)||.13),maxGap=Math.max(minGap,Math.min(.55,Number(prof.maxGap)||.62));
  const apply=size=>{sh.style.setProperty('--p412-font',size.toFixed(3)+'px');lines.forEach(n=>n.style.setProperty('--p412-gap',(size*minGap).toFixed(3)+'px'))};
  const ok=()=>rows.every(rowProof);
  let lo=2,hi=Math.max(3,Math.min(48,rowH/Math.max(1,Number(prof.lh)||1.13)));
  apply(lo);if(!ok())return false;
  for(let j=0;j<12;j++){const m=(lo+hi)/2;apply(m);if(ok())lo=m;else hi=m}
  // Leave subpixel safety for diacritics on the device pixel grid.
  const size=Math.max(2,lo*.98);apply(size);
  for(const line of lines){
   const ts=[...line.querySelectorAll(':scope>.b327Token')];if(ts.length<2)continue;
   const sum=ts.reduce((n,t)=>n+t.getBoundingClientRect().width,0),desired=(line.parentElement.clientWidth-6-sum)/(ts.length-1);
   if(desired>=size*minGap)line.style.setProperty('--p412-gap',Math.min(size*maxGap,desired).toFixed(3)+'px');
  }
  if(!ok()){apply(size);if(!ok())return false}
  return true;
 }
 function measured(){
  if(!spread)return false;const xs=[...spread.querySelectorAll(':scope>.p412-leaf>.p412-digital')];
  return xs.length===0||xs.every(x=>x.dataset.p412Fit==='ok'&&[...x.querySelectorAll('.exactLine')].every(rowProof));
 }
 function fit(){
  if(!overlay||overlay.hidden||fitting)return;
  fitting=true;
  try{
   appearance();
   const leaves=[...spread.querySelectorAll(':scope>.p412-leaf')];if(!leaves.length||spread.clientWidth<20||spread.clientHeight<20)return;
   const digital=shownEdition.startsWith('digital:');
   const h=digital?spread.clientHeight:Math.min(spread.clientHeight,spread.clientWidth/Math.max(.1,leaves.reduce((a,x)=>a+(Number(x.dataset.ratio)||720/1280),0)));
   // Raster editions keep intrinsic ratio. Wider digital paper does not stretch glyphs.
   const digitalWidth=Math.min(h*.94,spread.clientWidth/leaves.length);
   leaves.forEach(x=>{x.style.setProperty('--p412-leaf-height',h+'px');x.style.setProperty('--p412-leaf-width',(digital?digitalWidth:h*(Number(x.dataset.ratio)||720/1280))+'px')});
   const prof=typeof w.b327Profile==='function'?w.b327Profile():{lh:1.13,minGap:.13,maxGap:.62};
   spread.style.setProperty('--p412-lh',prof.lh||1.13);
   for(const leaf of leaves){
    const sh=leaf.querySelector(':scope>.p412-digital');if(!sh)continue;
    const ok=fitSheet(sh,prof);leaf.toggleAttribute('data-p412-fit-failure',!ok);sh.dataset.p412Fit=ok?'ok':'failed';
   }
   lastFitProof={ok:measured(),width:spread.clientWidth,height:spread.clientHeight,leaves:leaves.map(x=>({page:+x.dataset.page,width:x.clientWidth,height:x.clientHeight,digital:x.dataset.digital==='1',font:x.querySelector('.p412-digital')?.style.getPropertyValue('--p412-font')||null}))};
   checkedAt=performance.now();
  }finally{fitting=false}
 }
 function scheduleFit(){if(!fitFrame)fitFrame=w.requestAnimationFrame(()=>{fitFrame=0;fit()})}
 function available(){
  const root=E('mushafReader');return enabled&&view.matches&&root?.classList.contains('active')&&!modal()&&!rail()?.classList.contains('open')&&!sheet()&&(!C()?.state?.running||!!follow()?.session());
 }
 async function render(p,k,commit,opts={}){
  const start=leftOf(p), key=start+'|'+k;
  if(key===pending||(!commit&&(key===last||key===failed)))return;
  const token=++serial;pending=key;
  try{
   const pages=[start,start+1].filter(valid);
   let warm=nextWarm?.key===key?nextWarm:null;if(warm)nextWarm=null;
   const nodes=(warm?await warm.p:null)||await leaves(start,k);
   if(token!==serial||!available()||edition()!==k){dispose(nodes);return}
   if(opts.auto&&view.matches)await w.__BASAIR_P414_CURL__?.automatic?.(spread,nodes);
   if(token!==serial||!available()||edition()!==k||(opts.auto&&leftOf(follow()?.session()?.page||current())!==start)){dispose(nodes);return}
   if(commit){if(typeof w.openPage!=='function'){dispose(nodes);return}w.openPage(p)}
   clearSpread();spread.replaceChildren(...nodes);
   shown=start;last=key;shownEdition=k;
   prev.disabled=start<=1;next.disabled=start+1>=MAX;
   indicator.textContent='المصحف الأفقي';
   live.textContent=pages.map(n=>new Intl.NumberFormat('ar').format(n)).join(' – ');
   overlay.hidden=false;
   follow()?.paint(spread,k,browse,opts.auto);
   if(!browse)prepareNext(start+2,k);
   scheduleFit();d.fonts?.ready?.then(scheduleFit,()=>{});
  }catch(_){if(token===serial&&available()){failed=key;if(!overlay.hidden)live.textContent='الصفحتان غير جاهزتين للعرض.';}}
  finally{if(token===serial)pending='';}
 }
 function turn(dir){
  if(!available()||!shown||pending)return;
  const p=shown+dir*2;if(!valid(p))return;
  if(follow()?.session()){browse=p;render(p,edition(),false);return}
  stopPage=0;render(p,edition(),true);
 }
 function refresh(){
  ensureTool();syncLabel();
  if(!enabled)return;
  if(!E('mushafReader')?.classList.contains('active')){set(false);return}
  const k=edition(), yes=available(), session=follow()?.session();
  const open=E('p415FollowOpen'), pause=E('p415FollowPause'), stop=E('p415FollowStop'), resume=E('p415FollowReturn');
  if(open)open.hidden=!!session||!follow();
  if(pause){pause.hidden=!session;pause.textContent=session?.paused?'استئناف':'إيقاف مؤقت'}
  if(stop)stop.hidden=!session;
  if(resume)resume.hidden=!session||!browse;
  if(session){if(followToken!==session.key){browse=0;followToken=session.key;}stopPage=session.page;}
  else if(followToken){browse=0;followToken=null;}
  if(!session&&stopPage&&current()!==stopPage)stopPage=0;
  if(!yes||k==='not-supported'){
   if(pending)cancel();if(overlay&&!overlay.hidden)overlay.hidden=true;
   return;
  }
  build();
  const p=session?(browse||session.page):(stopPage||current()),key=leftOf(p)+'|'+k;
  if(shownEdition&&shownEdition!==k){if(overlay)overlay.hidden=true;dropWarm()}
  if(last===key){const ap=[pref('stableFrameStyle','green'),pref('stableFrameColor',''),pref('basair:p243:frame-color:v1',''),d.body.classList.contains('dark'),pref('v129TextColor','auto'),pref('v129Outline','off')].join('|');if(overlay.hidden||appearanceKey!==ap){appearanceKey=ap;overlay.hidden=false;scheduleFit()}
    follow()?.paint(spread,k,browse,false);if(k.startsWith('digital:')&&performance.now()-checkedAt>2400){checkedAt=performance.now();if(!measured())scheduleFit()}return}
  if(pending!==key)render(p,k,false,{auto:!!session&&!browse&&shown>0&&leftOf(p)===shown+2});
 }
 function start(){
  if(refreshTimer)return;
  ensureTool();
  const tick=()=>{refresh();refreshTimer=w.setTimeout(tick,d.hidden?1200:enabled?130:650)};
  tick();
  view.addEventListener('change',()=>{if(enabled&&view.matches&&rail()?.classList.contains('open'))w.__BASAIR_RC20__?.close?.();refresh()});
  w.addEventListener('resize',scheduleFit,{passive:true});w.visualViewport?.addEventListener('resize',scheduleFit,{passive:true});d.fonts?.addEventListener?.('loadingdone',scheduleFit);w.addEventListener('pagehide',()=>{dropWarm();clearSpread()});
 }
 w.__BASAIR_P412_SPREAD__=Object.freeze({status:()=>({enabled,visible:!!overlay&&!overlay.hidden,shown,pending,edition:edition(),fit:lastFitProof}),pair:page=>valid(page)?[leftOf(page),leftOf(page)+1].filter(valid):[],previewLeaves:dir=>nextWarm?.key===(shown+dir*2)+'|'+shownEdition?nextWarm.nodes:null});
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);

