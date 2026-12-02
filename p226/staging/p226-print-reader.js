/* P226 standalone UI. Mount only on explicit QA enable. Uses exact native raster resolver. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P226_READER__)return;
 const E=id=>d.getElementById(id), el=(tag,cls,text)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
 let host=null,entry=null,core=null,previousFocus=null,observer=null,viewport=null,pageInput=null,status=null,buttons={},speed=null,zoom=null,theme='green',zoomValue=100,current=null,following=null,dragging=false,dragUntil=0,audioFollow=null,repeat=null,rate=null,guardTimer=null,reciterLabel=null,followError='',exact=null,scope=null,surah=null,ayah=null,exactControls=null,reciterChoice=null,paletteChoice=null,palettePanel=null,settingsPanel=null;
 function nativeReady(){
  const b=d.body, a=E('tilawaAudio'), n=w.__BASAIR_B345_SEQUENCE__,p=w.__BASAIR_P212_TAJWID_STATIC_FOLLOW__;
  return !!(b?.classList.contains('reader-active')&&!['h25-hifz','h90-review','h100-teacher'].some(c=>b.classList.contains(c))&&
    typeof w.__BASAIR_PRINT_BRIDGE__?.resolvePage==='function'&&!n?.state?.running&&!p?.status?.()?.running&&!w.__BASAIR_P213_FOLLOW__?.status()&&(!a||a.paused));
 }
 function nativeReciter(){return E('sequenceReciterV17')?.value||w.localStorage.getItem('v170Reciter')||'alafasy'}
 const THEME_KEY='basair.p226.original.palette';
 function savedTheme(){
  let saved=null;try{saved=w.localStorage.getItem(THEME_KEY)}catch(_){}
  return w.__BASAIR_P226_PRINT_CORE__.normalizeTheme(saved)
 }
 function saveTheme(id){try{w.localStorage.setItem(THEME_KEY,id)}catch(_){}}
 function selectedReciter(){return reciterChoice?reciterChoice.value:nativeReciter()}
 function audioAvailable(){return !!(w.__BASAIR_P226_FOLLOW__&&w.__BASAIR_P226_AUDIO__&&w.__BASAIR_P226_RECORDING_PLAN__&&(w.__BASAIR_V180_TEST__||w.__BASAIR_SPECIAL_RECITER_R62__||w.__BASAIR_V173_TEST__))}
 function syncAudio(){
  if(!core||!buttons.audio)return;
  const state=audioFollow?.status(),a=state?.audio,active=!!state?.active,p=core.status();
  buttons.audio.textContent=active?(state.transition||a?.phase==='loading'?'تهيئة الصوت…':a?.phase==='paused'?'استئناف الصوت':'إيقاف مؤقت للصوت'):'متابعة بالصوت';
  buttons.audio.disabled=!audioFollow||(!active&&p.phase!=='ready')||!!(active&&(state.transition||a?.phase==='loading'));
  buttons.audio.setAttribute('aria-pressed',String(active));repeat.disabled=rate.disabled=active;if(reciterChoice)reciterChoice.disabled=active;if(scope){scope.disabled=active;surah.disabled=active;ayah.disabled=active||scope.value==='surah';}
  buttons.follow.disabled=active||!['ready','running','paused'].includes(p.phase);
  buttons.stop.disabled=!active&&!['running','paused'].includes(p.phase);
  if(active)status.textContent='متابعة بالصوت · صفحة '+p.page+(state.target?' · آية '+state.target.a:'')+' · تكرار '+(state.request?.repeatMode==='surah'?state.round:a?.round||1);
  else if(followError)status.textContent=followError;
 }
 function syncScope(){
  if(!scope||!exactControls)return;
  exactControls.hidden=scope.value==='page';
  ayah.disabled=scope.value==='surah'||!!audioFollow?.status().active;
 }
 function fillAyahs(){
  const rows=w.LOCAL_QURAN?.[Number(surah.value)-1]?.ayahs||[];
  ayah.replaceChildren();for(let i=1;i<=rows.length;i++){const o=el('option','',arabicPage(i));o.value=String(i);ayah.appendChild(o)}
  syncScope()
 }
 function defaultExact(page){
  if(!exact||!surah||!ayah)return;
  const g=Number((w.BASAIR_PAGE_RANGES||w.LOCAL_PAGE_RANGES)?.[page-1]?.[0]);
  const row=w.LOCAL_QURAN.find(x=>x.ayahs?.some(a=>Number(a.g)===g));
  if(row){surah.value=String(row.n);fillAyahs();const a=row.ayahs.find(x=>Number(x.g)===g);if(a)ayah.value=String(a.n)}
 }
 function stopFollow(){followError='';if(audioFollow?.status().active)audioFollow.stop();else core?.stop();syncAudio()}
 async function navigate(page){if(!w.__BASAIR_P226_PRINT_CORE__.valid(page))return false;stopFollow();defaultExact(page);return core.open(page)}
 function button(parent,text,action){const x=el('button','',text);x.type='button';x.addEventListener('click',action);parent.appendChild(x);return x}
 function select(parent,label,values){const x=el('select');x.setAttribute('aria-label',label);for(const [v,t] of values){const o=el('option','',t);o.value=v;x.appendChild(o)}parent.appendChild(x);return x}
 // Vector ornaments contain no Quran text and never overlap the original image.
 function arabicPage(p){if(!Number.isInteger(p)||p<1||p>604)throw Error('invalid page');return String(p).replace(/[0-9]/g,n=>'٠١٢٣٤٥٦٧٨٩'[Number(n)])}
 function starPoints(outer=10,inner=6){
  return Array.from({length:16},(_,i)=>{const a=i*Math.PI/8-Math.PI/2,r=i%2?inner:outer;return (12+Math.cos(a)*r).toFixed(2)+','+(12+Math.sin(a)*r).toFixed(2)}).join(' ');
 }
 function ornament(){
  const ns='http://www.w3.org/2000/svg',svg=d.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','p226-islamic-star');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  for(const [outer,inner,cls] of [[10,6,'outer'],[6,3.5,'inner']]){
   const poly=d.createElementNS(ns,'polygon');poly.setAttribute('points',starPoints(outer,inner));poly.setAttribute('class','p226-star-'+cls);svg.appendChild(poly);
  }
  return svg;
 }
 function rail(page,footer,opening){
  const x=el('div','p226-trim '+(footer?'p226-footer':'p226-heading-rail'));x.dataset.opening=String(opening);
  x.appendChild(ornament());
  if(footer){
   const n=el('span','p226-page-medallion',arabicPage(page));n.setAttribute('aria-label','رقم الصفحة '+arabicPage(page));x.appendChild(n);
  }else x.setAttribute('aria-hidden','true');
  x.appendChild(ornament());return x;
 }
 // The frame fills the reading viewport; the original raster keeps its aspect.
 // Surplus space belongs to the ornamental frame, never to an empty outer margin.
 function pageGeometry(vw,vh,iw,ih,zoom){
  if(![vw,vh,iw,ih,zoom].every(Number.isFinite)||vw<64||vh<64||iw<=0||ih<=0||zoom<100||zoom>200)return null;
  const scale=zoom/100,width=Math.floor(vw*scale),height=Math.floor(vh*scale);
  // Frame: 3px each side, 12px heading, 24px numbered footer.
  const imageWidth=Math.max(1,Math.floor(Math.min(width-6,(height-42)*iw/ih)));
  return {width,height,imageWidth,imageHeight:imageWidth*ih/iw};
 }
 function card(item){
  const c=el('article','p226-card');c.dataset.kind=item.kind;c.dataset.page=String(item.page);
  c.setAttribute('aria-label','صفحة '+item.page);
  const a=rail(item.page,false,item.kind==='opening'),z=rail(item.page,true,item.kind==='opening');
  const img=item.data;img.className='p226-raster';img.alt='صورة المصحف الأصلية، صفحة '+item.page;
  const center=el('div',item.kind==='opening'?'p226-opening-center':'p226-page-center');
  const artwork=el('div','p226-artwork');artwork.appendChild(img);
  // Without the pinned artwork trial, retain the entire original image unfiltered.
  center.appendChild(artwork);c.append(a,center,z);return c;
 }
 function decorateOpening(c){
  if(c?.dataset.kind!=='opening')return;
  const art=c.querySelector('.p226-artwork'),img=c.querySelector('.p226-raster');
  const api=w.__BASAIR_P226_OPENING__;
  api?.decorate(Number(c.dataset.page),art,img).catch(()=>{});
 }
 function setOpeningTrial(on){
  const api=w.__BASAIR_P226_OPENING__;
  if(!api?.setTrial(on))return false;
  if(on){decorateOpening(current);decorateOpening(following)}
  return true
 }
 function fit(c){
  if(!c||!viewport)return;
  const img=c.querySelector('.p226-raster');if(!img?.naturalWidth||!img.naturalHeight)return;
  const g=pageGeometry(viewport.clientWidth,viewport.clientHeight,img.naturalWidth,img.naturalHeight,zoomValue);
  if(!g)return;
  c.style.width=g.width+'px';c.style.height=g.height+'px';
  const artwork=c.querySelector('.p226-artwork');artwork.style.width=g.imageWidth+'px';
 }
 function resize(){fit(current);fit(following)}
 function span(){if(!current)return 0;return following?Math.max(1,following.offsetTop-current.offsetTop):Math.max(0,current.offsetHeight-viewport.clientHeight)}
 const view={
  clear(){current=following=null;viewport.replaceChildren();viewport.scrollTop=0},
  replace(item){current=card(item);following=null;viewport.replaceChildren(current);resize();decorateOpening(current)},
  append(item){if(!current||following)return;following=card(item);viewport.appendChild(following);resize();decorateOpening(following)},
  setTheme(v){
   const p=w.__BASAIR_P226_PRINT_CORE__.palette(v);if(!p)return false;
   theme=p.id;host.dataset.theme=p.id;host.dataset.ornamentTint=String(p.tint);
   for(const k of ['main','dark','light','gold'])host.style.setProperty('--p226-'+k,p[k]);
   host.style.setProperty('--p226-ornament-hue',p.hue+'deg');
   if(paletteChoice)paletteChoice.value=p.id;saveTheme(p.id);return true
  },
  setZoom(v){zoomValue=v;resize()},
  focus(target){
   // Native hit rows are digital-layout positions, not the opening raster.
   // No misleading automatic ayah focus on the decorated opening pages.
   if(target.page<=2)return false;
   const image=current?.querySelector('.p226-raster'),native=w.__BASAIR_PRINT_BRIDGE__;
   if(!image||typeof native?.hitHTML!=='function')return false;
   const box=el('div');box.innerHTML=String(native.hitHTML(target.page,false)||'');
   const hits=Array.from(box.querySelectorAll('.ayahHit[data-s][data-selectayah]')).filter(n=>Number(n.getAttribute('data-s'))===target.s&&Number(n.getAttribute('data-selectayah'))===target.a&&n.style.top.endsWith('%')&&n.style.height.endsWith('%')).map(n=>({top:parseFloat(n.style.top)/100,height:parseFloat(n.style.height)/100})).filter(n=>Number.isFinite(n.top)&&Number.isFinite(n.height)&&n.top>=0&&n.height>0&&n.top+n.height<=1.001);
   if(!hits.length)return false;
   const y=Math.min(...hits.map(n=>n.top+n.height/2)),ir=image.getBoundingClientRect(),vr=viewport.getBoundingClientRect();
   const start=viewport.scrollTop+ir.top-vr.top+ir.height*y-viewport.clientHeight/2;
   viewport.scrollTop=Math.max(0,Math.min(Math.max(0,current.offsetHeight-viewport.clientHeight),start));return true
  },
  scroll(v){const max=Math.max(0,viewport.scrollHeight-viewport.clientHeight);viewport.scrollTop=Math.min(max,Math.max(0,span()*v))}
 };
 function resolveOriginal(page){
  let timer;
  return Promise.race([Promise.resolve().then(()=>w.__BASAIR_PRINT_BRIDGE__.resolvePage(page)),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('انتهت مهلة جلب الصفحة '+page)),12000)})]).finally(()=>clearTimeout(timer))
 }
 function loadPage(src,page){
  return new Promise((resolve,reject)=>{
   const img=new Image();const timer=setTimeout(()=>reject(Error('انتهت مهلة تحميل الصفحة '+page)),12000);
   img.onload=()=>{clearTimeout(timer);if(img.naturalWidth&&img.naturalHeight)resolve(img);else reject(Error('invalid raster'))};
   img.onerror=()=>{clearTimeout(timer);reject(Error('الصفحة غير متاحة '+page))};img.src=src;
  });
 }
 function change(s){
  if(d.activeElement!==pageInput)pageInput.value=String(s.page);zoom.value=String(s.zoom);buttons.follow.setAttribute('aria-pressed',String(s.phase==='running'));
  buttons.follow.textContent=s.phase==='running'?'إيقاف مؤقت':s.phase==='paused'?'استئناف':'متابعة صامتة';
  buttons.follow.disabled=!['ready','running','paused'].includes(s.phase)||s.mode==='audio';
  buttons.stop.disabled=!['running','paused'].includes(s.phase);buttons.prev.disabled=s.page<=1||s.phase==='loading';buttons.next.disabled=s.page>=604||s.phase==='loading';
  status.textContent=s.phase==='loading'?'جاري تحميل الصفحة…':s.phase==='error'?'تعذر تحميل الصفحة أو الصوت — أعد المحاولة':s.phase==='running'?'متابعة '+(s.mode==='audio'?'بالصوت':'صامتة')+' · صفحة '+s.page:'صفحة '+s.page+' من 604 · نسخة تجريبية';syncAudio();
 }
 function setSettings(on){
  if(!settingsPanel)return;
  settingsPanel.hidden=!on;buttons.settings.setAttribute('aria-expanded',String(on));
  if(on){palettePanel.hidden=true;buttons.colors.setAttribute('aria-expanded','false')}
 }
 function build(){
  if(host)return;
  host=el('section');host.id='p226Reader';host.hidden=true;host.dataset.theme=theme;host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','الطبعة الأصلية الجديدة');
  const top=el('div','p226-top');button(top,'رجوع',close);top.appendChild(el('span','p226-title','الطبعة الأصلية الجديدة'));
  buttons.colors=button(top,'لون الزخارف',()=>{
   const opening=palettePanel.hidden;setSettings(false);palettePanel.hidden=!opening;
   buttons.colors.setAttribute('aria-expanded',String(!palettePanel.hidden));
   if(!palettePanel.hidden)paletteChoice.focus()
  });
  buttons.colors.setAttribute('aria-expanded','false');buttons.colors.setAttribute('aria-controls','p226PalettePanel');
  palettePanel=el('div','p226-palette-panel');palettePanel.id='p226PalettePanel';palettePanel.hidden=true;
  paletteChoice=select(palettePanel,'لون زخارف المصحف',w.__BASAIR_P226_PRINT_CORE__.palettes.map(p=>[p.id,p.label]));
  paletteChoice.value=savedTheme();paletteChoice.addEventListener('change',()=>core.setTheme(paletteChoice.value));
  button(palettePanel,'إغلاق',()=>{palettePanel.hidden=true;buttons.colors.setAttribute('aria-expanded','false');buttons.colors.focus()});
  top.appendChild(palettePanel);
  viewport=el('div','p226-viewport');viewport.tabIndex=0;
  const controls=el('div','p226-controls');const settings=el('div','p226-settings');settings.id='p226Settings';settings.hidden=true;settingsPanel=settings;
  buttons.settings=button(top,'الأدوات',()=>setSettings(settings.hidden));buttons.settings.setAttribute('aria-controls',settings.id);buttons.settings.setAttribute('aria-expanded','false');
  buttons.prev=button(settings,'السابق',()=>navigate(core.status().page-1));
  pageInput=el('input','p226-page');pageInput.type='number';pageInput.min=1;pageInput.max=604;pageInput.setAttribute('aria-label','رقم الصفحة');settings.appendChild(pageInput);
  button(settings,'انتقال',()=>{const p=Number(pageInput.value);if(w.__BASAIR_P226_PRINT_CORE__.valid(p)){setSettings(false);navigate(p)}});
  buttons.next=button(settings,'التالي',()=>navigate(core.status().page+1));
  zoom=select(settings,'حجم الصفحة',[[100,'100%'],[125,'125%'],[150,'150%'],[175,'175%'],[200,'200%']]);zoom.addEventListener('change',()=>core.setZoom(Number(zoom.value)));
  speed=select(settings,'سرعة المتابعة',[[.25,'بطيء'],[.5,'متوسط'],[1,'سريع'],[2,'أسرع']]);speed.value='0.5';
  buttons.follow=button(controls,'متابعة صامتة',()=>{const p=core.status().phase;if(p==='running')core.pause();else if(p==='paused')core.resume();else core.startSilent(Number(speed.value))});
  buttons.audio=button(controls,'متابعة بالصوت',async()=>{
   if(!audioFollow)return;followError='';
   const st=audioFollow.status();
   if(st.active){if(st.audio.phase==='paused')await audioFollow.resume();else audioFollow.pause()}
   else {const ok=await audioFollow.start({reciter:selectedReciter(),repeatMode:scope?.value||'page',surah:Number(surah?.value),ayah:Number(ayah?.value),repeatCount:repeat.value==='loop'?Infinity:Number(repeat.value),rate:Number(rate.value)});if(!ok&&!followError&&!audioFollow.status().active)followError='تعذر بدء النطاق المطلوب للقارئ المحدد';}
   syncAudio()
  });
  const nativeOptions=Array.from(E('sequenceReciterV17')?.options||[]);
  const known=new Set(['alafasy','husary','minshawy','abdulbasit','sudais','maher','shuraym','arkani','minshawy_teacher']);
  const options=nativeOptions.filter(o=>known.has(o.value)).map(o=>[o.value,o.textContent.trim()]);
  if(options.length){reciterChoice=select(settings,'القارئ',[['','اختر قارئًا'],...options]);reciterChoice.value=options.some(o=>o[0]===nativeReciter())?nativeReciter():''}
  repeat=select(settings,'عدد مرات التكرار',[[1,'مرة'],[2,'مرتان'],[3,'٣ مرات'],[5,'٥ مرات'],['loop','تكرار مستمر']]);
  rate=select(settings,'سرعة الصوت',[[.75,'0.75×'],[1,'1×'],[1.25,'1.25×'],[1.5,'1.5×'],[1.75,'1.75×']]);rate.value='1';
  try{
   if(w.__BASAIR_P226_EXACT__)exact=w.__BASAIR_P226_EXACT__.create({catalog:w.LOCAL_QURAN,ranges:w.BASAIR_PAGE_RANGES||w.LOCAL_PAGE_RANGES,specialProvider:w.__BASAIR_SPECIAL_RECITER_R62__})
  }catch(_){exact=null}
  if(exact){
   scope=select(settings,'نطاق التكرار',[['page','الصفحة'],['ayah','الآية'],['surah','السورة']]);scope.addEventListener('change',syncScope);
   exactControls=el('div','p226-exact-controls');
   surah=select(exactControls,'السورة',w.LOCAL_QURAN.map(x=>[x.n,x.name]));surah.addEventListener('change',fillAyahs);
   ayah=select(exactControls,'الآية',[]);fillAyahs();settings.appendChild(exactControls)
  }
  buttons.stop=button(controls,'إيقاف',stopFollow);
  button(settings,'إغلاق الأدوات',()=>setSettings(false));
  status=el('div','p226-status');status.setAttribute('role','status');host.append(top,viewport,controls,settings,status);d.body.appendChild(host);
  core=w.__BASAIR_P226_PRINT_CORE__.create({resolvePage:resolveOriginal,loadPage,view,initialTheme:savedTheme(),onChange:change});
  view.setTheme(core.status().theme);
  if(audioAvailable()){
   const plan=w.__BASAIR_P226_RECORDING_PLAN__.create({pageProvider:w.__BASAIR_V180_TEST__,specialProvider:w.__BASAIR_SPECIAL_RECITER_R62__,fallbackProvider:(p,k)=>k===nativeReciter()&&typeof w.__BASAIR_V173_TEST__?.pageAudioUrls==='function'?w.__BASAIR_V173_TEST__.pageAudioUrls(p):[]});
   audioFollow=w.__BASAIR_P226_FOLLOW__.create({core,exact,eligible:()=>!!host&&!host.hidden&&nativeReady(),onState:syncAudio,onError:m=>{followError='تعذر تشغيل الصوت: '+m;syncAudio()},makeAudio:callbacks=>w.__BASAIR_P226_AUDIO__.create({...callbacks,resolvePlan:req=>req.repeatMode==='ayah'&&exact?exact.resolve(req):plan.resolve(req),createMedia:()=>new w.Audio()})});
  }
  const start=()=>{dragging=true;dragUntil=Date.now()+800},end=()=>{dragging=false;dragUntil=Date.now()+800};
  viewport.addEventListener('pointerdown',start,{passive:true});viewport.addEventListener('pointerup',end,{passive:true});viewport.addEventListener('pointercancel',end,{passive:true});
  viewport.addEventListener('touchstart',start,{passive:true});viewport.addEventListener('touchend',end,{passive:true});viewport.addEventListener('touchcancel',end,{passive:true});
  viewport.addEventListener('wheel',()=>{dragUntil=Date.now()+800},{passive:true});
  viewport.addEventListener('scroll',()=>{
   if(!(dragging||Date.now()<dragUntil)||span()<=0)return;
   const distance=span(),f=Math.min(1,viewport.scrollTop/distance);
   core.manual(f);
   if(following&&viewport.scrollTop>=distance-1&&core.status().mode!=='audio'){
    core.manualCross().then(ok=>{if(ok)defaultExact(core.status().page)}).catch(()=>{})
   }
  },{passive:true});
  host.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}});
  if(w.ResizeObserver){observer=new ResizeObserver(resize);observer.observe(viewport)}
 }
 async function open(page=Number(E('readerPageInput')?.value)||1){
  if(!nativeReady()||!w.__BASAIR_P226_PRINT_CORE__?.valid(page))return false;
  build();stopFollow();defaultExact(page);previousFocus=d.activeElement;host.hidden=false;host.querySelector('button')?.focus();clearInterval(guardTimer);guardTimer=w.setInterval(()=>{if(!nativeReady())close();else audioFollow?.guard()},300);return core.open(page);
 }
 function close(){if(!host)return false;setSettings(false);if(palettePanel)palettePanel.hidden=true;buttons.colors?.setAttribute('aria-expanded','false');clearInterval(guardTimer);guardTimer=null;stopFollow();core.close();host.hidden=true;previousFocus?.focus?.();previousFocus=null;return true}
 function install(){
  if(entry?.isConnected)return true;
  const pane=E('v140FontPane');if(!pane||!w.__BASAIR_P226_PRINT_CORE__)return false;
  entry=button(pane,'الطبعة الأصلية الجديدة',()=>{if(!nativeReady()){entry.title='أوقف التلاوة الحالية أولًا';return}setOpeningTrial(true);open()});entry.id='p226Entry';return true
 }
 function uninstall(){setOpeningTrial(false);close();entry?.remove();entry=null;observer?.disconnect();observer=null;host?.remove();host=core=viewport=current=following=audioFollow=exact=scope=surah=ayah=exactControls=reciterChoice=paletteChoice=palettePanel=settingsPanel=null;return true}
 w.addEventListener('pagehide',close,{passive:true});
 w.__BASAIR_P226_READER__=Object.freeze({version:226,install,uninstall,open,close,setOpeningTrial,status:()=>core?.status()||{phase:'closed'},audioStatus:()=>audioFollow?.status()||null});
})(window,document);
