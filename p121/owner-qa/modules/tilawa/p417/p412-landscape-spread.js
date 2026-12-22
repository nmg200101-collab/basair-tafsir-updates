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
  if(d.body?.classList.contains('stableDigital'))return 'digital:'+pref('stableFont','uthmani');
  const reader=E('mushafReader'), adapter=w.__BASAIR_P413_SPREAD_EDITION__;
  const newKey=adapter?.key(reader);if(newKey)return newKey;
  if(reader?.hasAttribute('data-p233-edition'))return 'not-supported';
  const k=d.body?.getAttribute('data-v144-print')||pref('v129PrintMode','original');
  return k==='original'?'original':k==='tajwid'?'tajwid':'not-supported';
 };
 let nextWarm=null;
 let enabled=false,shown=0,serial=0,pending='',failed='',last='',fitFrame=0,indicator=null;
 let overlay, spread, prev, next, live, toggle, refreshTimer, browse=0, followToken=null, stopPage=0;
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
   #basairP412Spread{position:fixed;inset:0;z-index:1000000;display:grid;grid-template-rows:auto minmax(0,1fr) auto;direction:rtl;gap:5px;padding:max(5px,env(safe-area-inset-top,0px)) max(8px,env(safe-area-inset-right,0px)) max(5px,env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px));box-sizing:border-box;color:#ece1c6;background:#322a20 radial-gradient(ellipse at center,#58432f,#211b14);touch-action:pan-y}
   #basairP412Spread header,#basairP412Spread footer{display:flex;align-items:center;justify-content:space-between;gap:6px;direction:rtl}
   #basairP412Spread header{min-height:37px}
   #basairP412Spread button{min-height:36px;color:#fff4dd;background:#594534;border:1px solid #9b8059;border-radius:10px;padding:5px 11px;font:inherit;touch-action:manipulation}
   #basairP412Spread button:disabled{opacity:.48}
   .p412-spread{display:flex;direction:rtl;justify-content:center;align-items:stretch;min-width:0;min-height:0;isolation:isolate}
   .p412-leaf{box-sizing:border-box;position:relative;overflow:hidden;display:grid;grid-template-rows:minmax(0,1fr) 15px;padding:6px 9px 2px;width:min(48%,430px);min-width:0;min-height:0;color:#2c261d;background:#fff7e5;border:1px solid #d7be88;box-shadow:0 2px 10px #0008}
   .p412-leaf[data-side="right"]{border-radius:3px 12px 12px 3px;background:linear-gradient(to right,#dfcca3 0,#fff7e5 5%,#fff7e5 100%)}
   .p412-leaf[data-side="left"]{border-radius:12px 3px 3px 12px;background:linear-gradient(to left,#dfcca3 0,#fff7e5 5%,#fff7e5 100%)}
   .p412-leaf img{display:block;max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain}
   .p412-leaf figcaption{text-align:center;line-height:15px;font-size:11px}
   .p412-digital{direction:rtl;display:grid;grid-template-rows:repeat(15,minmax(0,1fr));justify-items:center;align-items:center;overflow:hidden;min-height:0;font-family:var(--stable-font,serif)}
   #basairP412Spread .p412-digital .exactLine{min-width:0;width:100%;max-width:100%;height:100%;overflow:visible;display:flex;align-items:center;justify-content:center;margin:0;padding:0;box-sizing:border-box;font-family:var(--stable-font,serif);font-size:var(--p412-font,12px)!important;line-height:1.14!important;white-space:nowrap}
   #basairP412Spread .p412-digital .unicodeLine{display:inline-flex;align-items:center;justify-content:center;flex-wrap:nowrap;column-gap:.13em;white-space:nowrap;width:max-content;flex:none;font:inherit!important}
   #basairP412Spread .p412-digital .b327Token,#basairP412Spread .p412-digital .quranWord,#basairP412Spread .p412-digital .ayahMedallion{font:inherit!important}
   .p412-live{text-align:center;font-size:12px}
   .p412-lab-close{display:flex;gap:7px}
  `;(d.head||d.documentElement).append(s);
 }
 function build(){
  if(overlay)return;
  styles();overlay=mount('section');overlay.id='basairP412Spread';overlay.hidden=true;overlay.setAttribute('aria-label','المصحف الأفقي');
  const top=mount('header'), controls=mount('div','p412-lab-close');
  controls.append(button('', 'متابعة التلاوة',()=>E('dockSequence')?.click(),'p415FollowOpen'),
   button('', 'إيقاف مؤقت',()=>follow()?.pause(),'p415FollowPause'),
   button('', 'إيقاف المتابعة',()=>{browse=0;follow()?.stop()},'p415FollowStop'),
   button('', 'العودة إلى الآية الحالية',()=>{browse=0;refresh()},'p415FollowReturn'),
   button('', 'أدوات الصفحة',()=>{if(!overlay.hidden){overlay.hidden=true;w.__BASAIR_RC20__?.open?.();}}),
   button('', 'إنهاء العرض الأفقي',()=>set(false)));
  indicator=mount('strong','','المصحف الأفقي');
  top.append(indicator,controls);spread=mount('div','p412-spread');const footer=mount('footer');
  prev=button('','السابقة',()=>turn(-1));next=button('','التالية',()=>turn(1));
  live=mount('span','p412-live');live.setAttribute('role','status');footer.append(prev,live,next);overlay.append(top,spread,footer);
  d.body.append(overlay);
  d.dispatchEvent(new Event('basair:p412-spread-mounted'));
  overlay.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();turn(1)}else if(e.key==='ArrowLeft'){e.preventDefault();turn(-1)}else if(e.key==='Escape')set(false)});
 }
 function cancel(){serial++;pending='';}
 function syncLabel(){
  if(!toggle)return;const title=enabled?(view.matches?'المصحف الأفقي: مفعّل':'المصحف الأفقي: أدر الجهاز'):'المصحف الأفقي';
  if(toggle.textContent!==title)toggle.textContent=title;
  toggle.setAttribute('aria-pressed',String(enabled));
 }
 function set(value){
  enabled=!!value;cancel();syncLabel();shown=0;last='';failed='';
  if(!enabled){nextWarm=null;browse=0;followToken=null;stopPage=0;if(overlay){overlay.hidden=true;spread.replaceChildren();}return}
  if(view.matches)w.__BASAIR_RC20__?.close?.();refresh();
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
   const sheet=mount('div','p412-digital');sheet.innerHTML=api.render(map,page);b.append(sheet,label);
  }else if(k.startsWith('new-original:')){
   const data=await w.__BASAIR_P413_SPREAD_EDITION__?.leaf(page,k);
   if(!(data instanceof Blob))throw Error('new edition page unavailable');
   const url=URL.createObjectURL(data);
   try{b.append(await imgFor(url),label)}finally{URL.revokeObjectURL(url)}
  }else{
   const src=k==='tajwid'?await w.__BASAIR_OPTIONAL_PRINT__?.page(page):await w.__BASAIR_PRINT_BRIDGE__?.resolvePage(page);
   b.append(await imgFor(src),label);
  }
  return b;
 }
 function leaves(start,k){
  return Promise.all([start,start+1].filter(valid).map((n,i)=>leaf(n,k,i?'left':'right')));
 }
 function prepareNext(start,k){
  if(!valid(start)||w.navigator.connection?.saveData)return;
  const key=start+'|'+k;
  if(nextWarm?.key===key)return;
  const p=leaves(start,k).catch(()=>null);
  nextWarm={key,p};
 }
 function fit(){
  if(!overlay||overlay.hidden)return;
  for(const sheet of spread.querySelectorAll('.p412-digital')){
   const rows=[...sheet.querySelectorAll('.unicodeLine')];if(!rows.length)continue;
   const max=Math.max(5,Math.min(28,sheet.clientHeight/15/1.2));
   let lo=1,hi=max;
   for(let step=0;step<10;step++){
    const m=(lo+hi)/2;sheet.style.setProperty('--p412-font',m+'px');
    if(rows.every(x=>x.getBoundingClientRect().width<=sheet.clientWidth-3))lo=m;else hi=m;
   }
   sheet.style.setProperty('--p412-font',lo+'px');
  }
 }
 function scheduleFit(){if(!fitFrame)fitFrame=w.requestAnimationFrame(()=>{fitFrame=0;fit()})}
 function available(){
  const root=E('mushafReader');return enabled&&view.matches&&root?.classList.contains('active')&&!rail()?.classList.contains('open')&&!sheet()&&(!C()?.state?.running||!!follow()?.session());
 }
 async function render(p,k,commit,opts={}){
  const start=leftOf(p), key=start+'|'+k;
  if(key===pending||(!commit&&(key===last||key===failed)))return;
  const token=++serial;pending=key;
  try{
   const pages=[start,start+1].filter(valid);
   const nodes=(nextWarm?.key===key?await nextWarm.p:null)||await leaves(start,k);
   if(token!==serial||!available()||edition()!==k)return;
   if(opts.auto&&view.matches)await w.__BASAIR_P414_CURL__?.automatic?.(spread);
   if(token!==serial||!available()||edition()!==k)return;
   if(commit){if(typeof w.openPage!=='function')return;w.openPage(p)}
   spread.replaceChildren(...nodes);
   shown=start;last=key;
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
  if(last===key){if(overlay.hidden){overlay.hidden=false;scheduleFit()}
    follow()?.paint(spread,k,browse,false);return}
  if(pending!==key)render(p,k,false,{auto:!!session&&!browse&&shown>0&&p===shown+2});
 }
 function start(){
  if(refreshTimer)return;
  ensureTool();
  const tick=()=>{refresh();refreshTimer=w.setTimeout(tick,d.hidden?1200:enabled?130:650)};
  tick();
  view.addEventListener('change',()=>{if(enabled&&view.matches&&rail()?.classList.contains('open'))w.__BASAIR_RC20__?.close?.();refresh()});
  w.addEventListener('resize',scheduleFit,{passive:true});
 }
 w.__BASAIR_P412_SPREAD__=Object.freeze({status:()=>({enabled,visible:!!overlay&&!overlay.hidden,shown,pending,edition:edition()}),pair:page=>valid(page)?[leftOf(page),leftOf(page)+1].filter(valid):[]});
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);
