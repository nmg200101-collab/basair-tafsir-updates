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
 function readerImage(){
  const r=E('mushafReader');if(!r)return null;
  const im=r.querySelector('.localPageStage img[data-mushaf-page]');
  if(im)return im;
  const middle=Math.max(0,Math.min(w.innerHeight,(r.getBoundingClientRect().top+r.getBoundingClientRect().bottom)/2));
  return Array.from(r.querySelectorAll('img[data-mushaf-page]')).find(n=>{const b=n.getBoundingClientRect();return b.width>0&&b.top<=middle&&b.bottom>=middle})||null;
 }
 function readerPage(){const page=Number(readerImage()?.dataset.mushafPage);return Number.isInteger(page)&&page>=1&&page<=604?page:0}
 function nativeOriginal(){return read('stableFont','original')==='original'&&['original','muallam'].includes(read('v129PrintMode','original'))}
 function inReader(){const b=d.body,r=E('mushafReader');return !!(b&&r&&b.classList.contains('reader-active')&&r.classList.contains('active')&&!['h25-hifz','h90-review','h100-teacher'].some(c=>b.classList.contains(c)))}
 function active(){return inReader()&&!d.body.classList.contains('stableDigital')}
 function setAttr(n,k,v){if(n&&n.getAttribute(k)!==v)n.setAttribute(k,v)}
 function reflect(){
  const r=E('mushafReader'),on=state.phase==='active'&&selected&&active()&&nativeOriginal();
  if(r){if(on)setAttr(r,'data-p228-skin',palette);else if(r.hasAttribute('data-p228-skin'))r.removeAttribute('data-p228-skin')}
  const surface=readerImage()?.parentElement?.querySelector('.p228V4NativeSurface');
  for(const b of d.querySelectorAll('[data-p231-edition]')){
   setAttr(b,'aria-pressed',String(!!(on&&surface?.complete&&surface.naturalWidth)));
   setAttr(b,'aria-busy',String(busy));setAttr(b,'title','عرض الطبعة الأصلية الجديدة');
  }
  for(const c of d.querySelectorAll('[data-p231-palette]')){
   if(c.hidden===on)c.hidden=!on;
   for(const b of c.querySelectorAll('[data-p228-color]'))setAttr(b,'aria-pressed',String(b.dataset.p228Color===palette));
  }
  return on;
 }
 function leave(){epoch++;selected=false;panelRequested=false;write(KEY,'off');reflect()}
 function group(){
  const settings=E('v181FontPrimary');if(!settings||settings.closest('.localPageStage,.continuousImagePage,.r33PrintShell'))return null;
  for(const original of settings.querySelectorAll(sel('original'))){
   let g=original.parentElement;
   for(let i=0;g&&settings.contains(g)&&i<3;i++,g=g.parentElement){
    const colored=g.querySelector(sel('tajwid'));
    if(colored&&colored!==original){return {g,original};break}
   }
  }return {g:settings,original:null}
 }
 async function choose(){
  if(busy||!inReader())return false;
  const tools=w.__BASAIR_P189_NATIVE_TOOLS__;
  if(!tools||typeof tools.select!=='function'){lastError='native-print-api-unavailable';return false}
  const token=++epoch;busy=true;lastError='';panelError='';panelDismissed=false;panelRequested=true;schedulePanel();
  try{
   const page=readerPage(),wanted=palette;
   const [ready]=await Promise.all([prepare(),page?resources.pageAsset(page,wanted):null]);
   if(!ready)throw Error(state.error||'resource-network: metadata unavailable');
   if(token!==epoch||!inReader()||palette!==wanted)return false;
   const current=readerImage();
   if(!nativeOriginal()||read('v129PrintMode','original')!=='original'||!active()||!current?.complete||!current.naturalWidth){
    if(await tools.select('original')!==true)throw Error('native-original-selection-failed');
   }
   const currentPage=readerPage();
   if(currentPage&&currentPage!==page)await resources.pageAsset(currentPage,wanted);
   if(token!==epoch||!active()||!nativeOriginal()||palette!==wanted)return false;
   selected=true;write(KEY,'on');reflect();return true;
  }catch(e){
   if(token===epoch&&inReader()){lastError=String(e.message||e);panelError=lastError}
   return false;
  }finally{busy=false;if(!panelError)panelRequested=false;queue();schedulePanel()}
 }
 function warm(){
  if(!inReader()||!active()||!nativeOriginal()||w.navigator.connection?.saveData&&!selected)return;
  const page=readerPage();if(!page)return;
  const key=(page>2?'normal':page)+':'+palette;
  if(warmed===key)return;
  warmed=key;resources.pageAsset(page,palette).catch(()=>{});
 }
 let warmed='';
 function color(c){if(!validColor(c))return false;palette=c;write(COLOR,c);reflect();return true}
 function controls(id,cid,original){
  const b=d.createElement('button');b.type='button';b.id=id;b.dataset.p231Edition='1';
  b.className=Array.from(original?.classList||[]).filter(x=>!['on','active','selected','p188PrintSelected'].includes(x)).join(' ');
  b.textContent='الأصلية الجديدة';b.setAttribute('aria-label','الطبعة الأصلية الجديدة');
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
 const above=[['v115MoreSheet','p231MoreEditions'],['v110SettingsSheet','p231TopEditions']];
 function mountAbove(){
  for(const [sid,id] of above){
   const sheet=E(sid);if(!sheet)continue;
   let section=E(id);if(!inReader()){section?.remove();continue}
   if(section&&sheet.contains(section))continue;
   const closer=Array.from(sheet.querySelectorAll('button')).find(el=>/^×$|^إغلاق$/.test(el.textContent.trim())||el.getAttribute('aria-label')==='إغلاق');
   let header=closer?.parentElement;
   if(!header||header===sheet)continue;
   if(header.children.length===1&&header.parentElement!==sheet)header=header.parentElement;
   const rows=Array.from(sheet.querySelectorAll('button,strong,h2,h3,h4')).find(el=>/^(الطبعات|طبعات المصحف)$/.test(el.textContent.trim()));
   const anchor=rows?.tagName==='BUTTON'?rows:header;
   section=d.createElement('section');section.id=id;section.dir='rtl';
   section.setAttribute('aria-label','طبعات المصحف');
   section.style.cssText='box-sizing:border-box;min-width:0;grid-column:1/-1;margin:8px 12px;padding:10px 12px;border:1px solid currentColor;border-radius:12px;text-align:start';
   const title=d.createElement('strong');title.textContent='طبعات المصحف';title.style.cssText='display:block;margin-block-end:6px';
   const [b,c]=controls(id+'Choice',id+'Palette',null);
   const style='box-sizing:border-box;min-height:42px;margin:3px;padding:5px 10px;border:1px solid currentColor;border-radius:8px;background:transparent;color:inherit;font:inherit;white-space:normal';
   b.style.cssText=style;for(const o of c.querySelectorAll('button'))o.style.cssText=style;
   section.append(title,b,c);anchor.after(section);
  }
 }
 function mount(){
  if(disposed)return false;
  if(selected&&!busy&&!nativeOriginal())leave();
  mountAbove();reflect();if(!inReader())return false;
  if(!panelError&&state.phase!=='network-error')warm();
  const target=group();if(!target){E(ID)?.remove();E(CID)?.remove();return false;}
  let b=E(ID),c=E(CID);
  if(b?.parentElement===target.g&&c?.parentElement===target.g)return true;
  b?.remove();c?.remove();
  const fresh=controls(ID,CID,target.original);
  target.g.append(...fresh);reflect();return true
 }
 function queue(){if(disposed||scheduled)return;scheduled=true;const run=()=>{scheduled=false;mount()};if(w.requestAnimationFrame)w.requestAnimationFrame(run);else w.setTimeout(run,0)}
 function oldCard(t){return t?.closest?.(sel('original')+','+sel('tajwid')+','+sel('blue'))}
 function down(e){const card=oldCard(e.target);pointer=card?{card,x:e.clientX,y:e.clientY,id:e.pointerId}:null}
 function up(e){const p=pointer;pointer=null;if(p&&p.id===e.pointerId&&oldCard(e.target)===p.card&&Math.abs(e.clientX-p.x)<12&&Math.abs(e.clientY-p.y)<12)leave()}
 function cancel(){pointer=null}
 function key(e){if((e.key==='Enter'||e.key===' ')&&oldCard(e.target))leave()}
 function start(){if(disposed||!d.body)return false;if(!observer){observer=new w.MutationObserver(queue);observer.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','aria-hidden']});d.addEventListener('pointerdown',down,true);d.addEventListener('pointerup',up,true);d.addEventListener('pointercancel',cancel,true);d.addEventListener('keydown',key,true);d.addEventListener('click',queue,true)}queue();return true}
 function dispose(){disposed=true;observer?.disconnect();for(const [type,fn] of [['pointerdown',down],['pointerup',up],['pointercancel',cancel],['keydown',key],['click',queue]])d.removeEventListener(type,fn,true);E(ID)?.remove();E(CID)?.remove();for(const [,id] of above)E(id)?.remove();E('mushafReader')?.removeAttribute('data-p228-skin')}
 w.__BASAIR_P228_NATIVE__=Object.freeze({start,mount,choose,leave,color,dispose,status:()=>({selected,palette,busy,lastError,nativeOriginal:nativeOriginal(),active:active()})});
 if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);
}
 function attempt(){
  state.attempts++;
  try{
   if(w.__BASAIR_B345_SEQUENCE__?.state.installed&&w.__BASAIR_P189_NATIVE_TOOLS__&&api?.start(bundle,load)){
    state.phase='active';w.__BASAIR_P228_NATIVE__?.mount();schedulePanel();return;
   }
  }catch(e){api?.stop();state.error=String(e?.message||e);state.phase='native-fallback';w.__BASAIR_P228_NATIVE__?.mount();schedulePanel();return;}
  if(state.attempts<80){state.phase='pending';w.setTimeout(attempt,250);}
  else {state.phase='native-fallback';schedulePanel();}
 }

 let preparation=null,panelDismissed=false,panelRequested=false,panelError='';
 function statusPanel(){
  const root=d.getElementById('v181FontPrimary'),reader=d.getElementById('mushafReader');
  let panel=d.getElementById('p230ResourceStatus');
  const s=resources.status(),edition=w.__BASAIR_P228_NATIVE__?.status(),needs=!!panelError||!!edition?.busy||(edition?.selected&&(state.phase!=='active'||s.pending>0||s.phase==='network-error'));
  const reading=d.body?.classList.contains('reader-active')&&reader?.classList.contains('active');
  const failed=!!panelError||state.phase==='network-error'||s.phase==='network-error'||state.phase==='native-fallback';
  if(!needs){panel?.remove();panelRequested=false;return}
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
  const message=failed?'لم تجهز الطبعة الجديدة. يمكنك متابعة القراءة أو إعادة المحاولة.':'تجهيز الطبعة الأصلية الجديدة لأول مرة…';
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
 prepare();
})(window,document);
