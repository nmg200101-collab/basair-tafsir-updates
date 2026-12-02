/* P226 standalone UI. Mount only on explicit QA enable. Uses exact native raster resolver. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P226_READER__)return;
 const E=id=>d.getElementById(id), el=(tag,cls,text)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
 let host=null,entry=null,core=null,previousFocus=null,observer=null,viewport=null,pageInput=null,status=null,buttons={},speed=null,zoom=null,theme='green',zoomValue=100,current=null,following=null,dragging=false,dragUntil=0;
 function nativeReady(){
  const b=d.body, a=E('tilawaAudio'), n=w.__BASAIR_B345_SEQUENCE__,p=w.__BASAIR_P212_TAJWID_STATIC_FOLLOW__;
  return !!(b?.classList.contains('reader-active')&&!['h25-hifz','h90-review','h100-teacher'].some(c=>b.classList.contains(c))&&
    typeof w.__BASAIR_PRINT_BRIDGE__?.resolvePage==='function'&&!n?.state?.running&&!p?.status?.()?.running&&!w.__BASAIR_P213_FOLLOW__?.status()&&(!a||a.paused));
 }
 function button(parent,text,action){const x=el('button','',text);x.type='button';x.addEventListener('click',action);parent.appendChild(x);return x}
 function select(parent,label,values){const x=el('select');x.setAttribute('aria-label',label);for(const [v,t] of values){const o=el('option','',t);o.value=v;x.appendChild(o)}parent.appendChild(x);return x}
 // Opening pair: same outer proportions, centred intact raster, no crop or redraw.
 function openingGeometry(vw,vh,iw,ih,zoom){
  if(![vw,vh,iw,ih,zoom].every(Number.isFinite)||vw<64||vh<64||iw<=0||ih<=0||zoom<100||zoom>200)return null;
  const aspect=.72,scale=zoom/100;
  const baseWidth=Math.min(vw-8,(vh-12)*aspect);
  const width=Math.floor(baseWidth*scale),height=Math.floor(baseWidth/aspect*scale);
  // CSS frame: 4px border + 4px padding on both sides; two 12px trims.
  const imageWidth=Math.max(1,Math.floor(Math.min((width-16)*.94,(height-40)*.96*iw/ih)));
  return {width,height,imageWidth,slotWidth:Math.max(vw,width+8),slotHeight:Math.max(vh-8,height+4)};
 }
 function card(item){
  const c=el('article','p226-card');c.dataset.kind=item.kind;c.dataset.page=String(item.page);
  c.setAttribute('aria-label','صفحة '+item.page);
  const a=el('div','p226-trim'),z=el('div','p226-trim');a.setAttribute('aria-hidden','true');z.setAttribute('aria-hidden','true');
  const img=item.data;img.className='p226-raster';img.alt='صورة المصحف الأصلية، صفحة '+item.page;
  if(item.kind==='opening'){
   const slot=el('div','p226-opening-sheet');slot.dataset.kind='opening';slot.dataset.page=String(item.page);
   const center=el('div','p226-opening-center');center.appendChild(img);
   c.append(a,center,z);slot.appendChild(c);return slot;
  }
  c.append(a,img,z);return c;
 }
 function fit(c){
  if(!c||!viewport)return;
  const img=c.querySelector('img');if(!img?.naturalWidth||!img.naturalHeight)return;
  if(c.dataset.kind==='opening'){
   const frame=c.querySelector('.p226-card');
   const g=openingGeometry(viewport.clientWidth,viewport.clientHeight,img.naturalWidth,img.naturalHeight,zoomValue);
   if(!g||!frame)return;
   c.style.width=g.slotWidth+'px';c.style.minHeight=g.slotHeight+'px';
   frame.style.width=g.width+'px';frame.style.height=g.height+'px';img.style.width=g.imageWidth+'px';
   return;
  }
  const extra=24;
  const available=Math.max(1,viewport.clientHeight-8-extra);
  const fitWidth=Math.max(1,Math.min(viewport.clientWidth-8,available*img.naturalWidth/img.naturalHeight+10));
  c.style.width=Math.floor(fitWidth*zoomValue/100)+'px';
 }
 function resize(){fit(current);fit(following)}
 function span(){if(!current)return 0;return following?Math.max(1,following.offsetTop-current.offsetTop):Math.max(0,current.offsetHeight-viewport.clientHeight+8)}
 const view={
  clear(){current=following=null;viewport.replaceChildren();viewport.scrollTop=0},
  replace(item){current=card(item);following=null;viewport.replaceChildren(current);resize()},
  append(item){if(!current||following)return;following=card(item);viewport.appendChild(following);resize()},
  setTheme(v){theme=v;host.dataset.theme=v;for(const k of ['green','blue','brown'])buttons[k]?.setAttribute('aria-pressed',String(v===k))},
  setZoom(v){zoomValue=v;resize()},
  scroll(v){const max=Math.max(0,viewport.scrollHeight-viewport.clientHeight);viewport.scrollTop=Math.min(max,Math.max(0,span()*v))}
 };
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
  buttons.follow.disabled=!['ready','running','paused'].includes(s.phase);
  buttons.stop.disabled=!['running','paused'].includes(s.phase);buttons.prev.disabled=s.page<=1||s.phase==='loading';buttons.next.disabled=s.page>=604||s.phase==='loading';
  status.textContent=s.phase==='loading'?'جاري تحميل الصفحة…':s.phase==='error'?'تعذر تحميل الصفحة — أعد المحاولة بعد تنزيلها':s.phase==='running'?'متابعة صامتة · صفحة '+s.page:'صفحة '+s.page+' من 604 · نسخة تجريبية';
 }
 function build(){
  if(host)return;
  host=el('section');host.id='p226Reader';host.hidden=true;host.dataset.theme=theme;host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','الطبعة الأصلية الجديدة');
  const top=el('div','p226-top');button(top,'رجوع',close);top.appendChild(el('span','p226-title','الطبعة الأصلية الجديدة'));
  for(const [k,t,c] of [['green','أخضر','#087b38'],['blue','أزرق','#185b9c'],['brown','بني','#81512e']]){const x=button(top,t,()=>core.setTheme(k));x.className='p226-color';x.style.setProperty('--swatch',c);buttons[k]=x}
  viewport=el('div','p226-viewport');viewport.tabIndex=0;
  const controls=el('div','p226-controls');buttons.prev=button(controls,'السابق',()=>core.open(core.status().page-1));
  pageInput=el('input','p226-page');pageInput.type='number';pageInput.min=1;pageInput.max=604;pageInput.setAttribute('aria-label','رقم الصفحة');controls.appendChild(pageInput);
  button(controls,'انتقال',()=>{const p=Number(pageInput.value);if(w.__BASAIR_P226_PRINT_CORE__.valid(p))core.open(p)});
  buttons.next=button(controls,'التالي',()=>core.open(core.status().page+1));
  zoom=select(controls,'حجم الصفحة',[[100,'100%'],[125,'125%'],[150,'150%'],[175,'175%'],[200,'200%']]);zoom.addEventListener('change',()=>core.setZoom(Number(zoom.value)));
  speed=select(controls,'سرعة المتابعة',[[.25,'بطيء'],[.5,'متوسط'],[1,'سريع'],[2,'أسرع']]);speed.value='0.5';
  buttons.follow=button(controls,'متابعة صامتة',()=>{const p=core.status().phase;if(p==='running')core.pause();else if(p==='paused')core.resume();else core.startSilent(Number(speed.value))});
  buttons.stop=button(controls,'إيقاف',()=>core.stop());
  status=el('div','p226-status');status.setAttribute('role','status');host.append(top,viewport,controls,status);d.body.appendChild(host);
  core=w.__BASAIR_P226_PRINT_CORE__.create({resolvePage:p=>w.__BASAIR_PRINT_BRIDGE__.resolvePage(p),loadPage,view,onChange:change});
  const start=()=>{dragging=true;dragUntil=Date.now()+800},end=()=>{dragging=false;dragUntil=Date.now()+800};
  viewport.addEventListener('pointerdown',start,{passive:true});viewport.addEventListener('pointerup',end,{passive:true});viewport.addEventListener('pointercancel',end,{passive:true});
  viewport.addEventListener('touchstart',start,{passive:true});viewport.addEventListener('touchend',end,{passive:true});viewport.addEventListener('touchcancel',end,{passive:true});
  viewport.addEventListener('wheel',()=>{dragUntil=Date.now()+800},{passive:true});
  viewport.addEventListener('scroll',()=>{if((dragging||Date.now()<dragUntil)&&span()>0){const f=Math.min(1,viewport.scrollTop/span());core.manual(f)}},{passive:true});
  host.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}});
  if(w.ResizeObserver){observer=new ResizeObserver(resize);observer.observe(viewport)}
 }
 async function open(page=Number(E('readerPageInput')?.value)||1){
  if(!nativeReady()||!w.__BASAIR_P226_PRINT_CORE__?.valid(page))return false;
  build();previousFocus=d.activeElement;host.hidden=false;host.querySelector('button')?.focus();return core.open(page);
 }
 function close(){if(!host)return false;core.close();host.hidden=true;previousFocus?.focus?.();previousFocus=null;return true}
 function install(){
  if(entry?.isConnected)return true;
  const pane=E('v140FontPane');if(!pane||!w.__BASAIR_P226_PRINT_CORE__)return false;
  entry=button(pane,'الطبعة الأصلية الجديدة — تجريبية',()=>{if(!nativeReady()){entry.title='أوقف التلاوة الحالية أولًا';return}open()});entry.id='p226Entry';return true
 }
 function uninstall(){close();entry?.remove();entry=null;observer?.disconnect();observer=null;host?.remove();host=core=viewport=current=following=null;return true}
 w.__BASAIR_P226_READER__=Object.freeze({version:226,install,uninstall,open,close,status:()=>core?.status()||{phase:'closed'}});
})(window,document);
