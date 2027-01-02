/* P425 orientation: preserve a verified current leaf until the destination
 * has committed real ink. No reader restart, navigation or audio clock writes. */
((w,d)=>{
 'use strict';
 const NAME='__BASAIR_P425_ORIENTATION__';if(w[NAME])return;
 const E=id=>d.getElementById(id),spread=()=>w.__BASAIR_P412_SPREAD__?.routeStatus?.()??w.__BASAIR_P412_SPREAD__?.status?.(),layout=()=>w.__BASAIR_P423_PAGE_LAYOUT__;
 const ctl=()=>w.__BASAIR_B345_SEQUENCE__?.state;
 const reader=()=>E('mushafReader'),valid=p=>Number.isInteger(+p)&&+p>=1&&+p<=604;
 const page=()=>{const s=ctl(),held=spread()?.handoff==='portrait'?spread()?.heldPage:0,p=s?.running?s.page:held||Number(E('readerPageInput')?.value)||Number(w.currentPage);return valid(p)?+p:0};
 const font=()=>{try{return w.localStorage.getItem('stableFont')||'original'}catch(_){return 'original'}};
 const digital=()=>font()!=='original'&&d.body?.classList.contains('stableDigital');
 const orientationQuery=w.matchMedia('(orientation: landscape)'),landscape=()=>{const vv=w.visualViewport;return orientationQuery.matches&&w.innerWidth>w.innerHeight&&(!vv||Math.abs((vv.scale||1)-1)>.02||vv.width>vv.height)};
 const active=()=>!!reader()?.classList.contains('active')&&!d.body.matches('.h25-hifz,.h90-review,.h100-teacher');
 const manualDigital=()=>digital()&&!ctl()?.running&&w.b327Is100?.()!==false&&(spread()?.zoom??1)===1;
 // Do not create an extra canvas/paper for a straightforward ordinary print
 // transition. This route is restricted to an actual decoded source or face;
 // unsupported/undecoded resources retain the capture/retry safety path.
 const manualOriginal=()=>font()==='original'&&!ctl()?.running&&w.b327Is100?.()!==false&&(spread()?.zoom??1)===1&&spread()?.edition==='original'&&!!(landscapeLeaf(page())||nativeRaster(page()));
 const manualTransition=()=>manualDigital()||manualOriginal();
 const style=d.createElement('style');style.id='p425OrientationStyle';style.textContent=`
 #p425OrientationShield{position:fixed!important;inset:0!important;z-index:1000001!important;display:block!important;overflow:hidden!important;pointer-events:none!important;background:#eef4ef!important;color:#234737!important;isolation:isolate!important}
 body:is(.dark,.night) #p425OrientationShield{background:#17261e!important;color:#e6eee7!important}
 #p425OrientationShield[hidden]{display:none!important}
 #p425OrientationShield[data-p496-retry-only],body:is(.dark,.night) #p425OrientationShield[data-p496-retry-only]{background:transparent!important;isolation:auto!important}
 #p425OrientationShield .p425-orientation-paper{position:absolute!important;top:50%!important;left:50%!important;transform-origin:center center!important;box-sizing:border-box!important;pointer-events:none!important;overflow:hidden!important}
 #p425OrientationShield .p425-orientation-note{position:absolute!important;bottom:max(8px,env(safe-area-inset-bottom,0px))!important;left:50%!important;transform:translateX(-50%)!important;max-width:88%!important;font:600 12px/1.45 system-ui,sans-serif!important;background:#fff!important;color:#234737!important;border:1px solid #b8d0bf!important;border-radius:10px!important;padding:6px 12px!important;text-align:center!important;white-space:normal!important}
 body:is(.dark,.night) #p425OrientationShield .p425-orientation-note{background:#20362a!important;color:#f0f4ee!important;border-color:#55745e!important}
 #p425OrientationShield .p425-orientation-note button{pointer-events:auto!important;font:inherit!important;color:inherit!important;background:transparent!important;border:1px solid currentColor!important;border-radius:7px!important;padding:4px 9px!important;margin-inline-start:6px!important}
 `;d.head.append(style);
 let shield=null,paper=null,note=null,retry=null,job=null,serial=0,frame=0,waitingTimer=0,lastOrientation=landscape(),lastReason='idle',watch=null,seenSpread=null;
 let starts=0,completed=0,repairs=0,renders=0,captured=0,neutral=0,aborted=0,failed=0,lastPage=0,lastTarget='',lastElapsed=0;
 const ink=h=>{const q=h?.querySelector('.quranWord'),r=q?.getBoundingClientRect(),s=q&&w.getComputedStyle(q);return !!q&&!!r&&r.width>0&&r.height>0&&s?.visibility==='visible'&&s?.display!=='none'};
 const box=n=>{if(!n?.isConnected)return null;const r=n.getBoundingClientRect();return r.width>25&&r.height>40?r:null};
 const imgReady=n=>!!n?.complete&&n.naturalWidth>0&&n.naturalHeight>0&&!!box(n)&&w.getComputedStyle(n).visibility==='visible';
 function movingCard(p){return reader()?.querySelector('#b345NormalStack > [data-b345-page="'+p+'"][data-b345-ready="1"]')||null}
 function nativeDigital(p){
  const s=ctl();if(s?.running){const c=movingCard(p);if(c&&!c.classList.contains('r33PrintShell')&&ink(c))return c}
  const h=E('stableDigitalHost');return h&&+h.dataset.b327Page===p&&h.classList.contains('b327ExactDigital')?h:null;
 }
 function nativeRaster(p){
  const r=reader(),s=ctl(),card=s?.running?movingCard(p):null;
  const root=card||r;if(!root)return null;
  const list=[...root.querySelectorAll('img[data-p234-page="'+p+'"]:not(.p234VerifiedTrim),img[data-mushaf-page="'+p+'"]')];
  for(const n of list){
   const parent=n.closest('.localPageStage,.r33PrintShell');
   const layer=parent?.querySelector(':scope>.p228V4NativeSurface,:scope>.p234VerifiedPage:not(.p234VerifiedTrim)');
   if(imgReady(layer))return layer;
   // New-original requires the reviewed native composition, never the transient base raster.
   if(r?.hasAttribute('data-p233-edition')&&r?.hasAttribute('data-p228-skin'))continue;
   if(imgReady(n))return n;
  }
  return null;
 }
 function landscapeLeaf(p){
  const root=E('basairP412Spread');if(!root||root.hidden)return null;
  const n=root.querySelector('.p412-spread > .p412-leaf[data-page="'+p+'"]');
  if(!box(n))return null;
  if(n.dataset.digital==='1'){
   const h=n.querySelector(':scope>.p412-digital');return h?.dataset.p412Fit==='ok'&&ink(h)?n:null
  }
  return imgReady(n.querySelector('img'))?n:null
 }
 // Copy only the verified visible material, strip all IDs/data/action
 // selectors so the temporary page cannot join reader tools or highlights.
 const props=['display','position','box-sizing','top','right','bottom','left','width','height','min-width','min-height','max-width','max-height','padding-top','padding-right','padding-bottom','padding-left','margin-top','margin-right','margin-bottom','margin-left','overflow','direction','align-items','justify-content','align-self','justify-self','flex','flex-direction','column-gap','row-gap','grid-template-columns','grid-template-rows','grid-row','grid-column','font-family','font-size','font-weight','font-style','line-height','letter-spacing','word-spacing','white-space','text-align','vertical-align','text-indent','color','-webkit-text-fill-color','background-color','background-image','background-position','background-size','background-repeat','border-top','border-right','border-bottom','border-left','border-radius','outline','box-shadow','text-shadow','visibility','opacity','transform','transform-origin'];
 function digitalCopy(source,p){
  const r=box(source);if(!r||!ink(source))return null;
  const node=source.cloneNode(true),from=[source,...source.querySelectorAll('*')],to=[node,...node.querySelectorAll('*')];
  if(from.length!==to.length||from.length>1800)return null;
  for(let i=0;i<from.length;i++){
   const a=from[i],b=to[i],structural=i===0||a.matches('.exactLine,.b327UnicodeLine,.stableFrame,.p412-digital,.ayahMedallion,figcaption,.p423-page-head');
   // Fully fitted glyphs/tokens already contain their literal typography
   // and position rules. Only snapshot visual classes requiring computed
   // styles; no per-word full CSSOM sweep.
   const subset=structural?props:a.matches('.quranWord.divine')?['color','-webkit-text-fill-color']:null;
   if(subset){const cs=w.getComputedStyle(a);for(const k of subset){const v=cs.getPropertyValue(k);if(v)b.style.setProperty(k,v,'important')}}
   for(const at of [...b.attributes])if(at.name!=='style')b.removeAttribute(at.name);
   b.style.setProperty('pointer-events','none','important')
  }
  for(const [k,v] of Object.entries({position:'relative',top:'auto',left:'auto',right:'auto',bottom:'auto',margin:'0',width:r.width+'px',height:r.height+'px',transform:'none'}))node.style.setProperty(k,v,'important');
  return {node,width:r.width,height:r.height,p,kind:'digital'}
 }
 function rasterCopy(source,p){
  const im=source?.matches('img')?source:source?.querySelector('img');if(!imgReady(im))return null;
  const n=d.createElement('canvas');n.width=im.naturalWidth;n.height=im.naturalHeight;
  try{n.getContext('2d').drawImage(im,0,0)}catch(_){return null}
  n.style.cssText='display:block;width:100%;height:100%;object-fit:contain;';
  return {node:n,width:n.width,height:n.height,p,kind:'raster'}
 }
 function capture(p){
  const leaf=landscapeLeaf(p),n=leaf|| (digital()?nativeDigital(p):nativeRaster(p));
  if(!n)return null;
  return n.matches('img')||n.dataset.digital!=='1'&&n.querySelector('img')&&!n.querySelector('.quranWord')?rasterCopy(n,p):digitalCopy(n,p)
 }
 function build(){
  if(shield)return;
  shield=d.createElement('section');shield.id='p425OrientationShield';shield.hidden=true;shield.setAttribute('aria-hidden','true');
  paper=d.createElement('div');paper.className='p425-orientation-paper';note=d.createElement('div');note.className='p425-orientation-note';
  retry=d.createElement('button');retry.type='button';retry.textContent='إعادة';retry.hidden=true;
  retry.addEventListener('click',()=>begin(job?.target|| (landscape()?'landscape':'portrait'),'retry'));
  shield.append(paper,note);d.body.append(shield)
 }
 function fitPaper(){
  if(!job?.copy||!paper)return;
  const x=job.copy,scale=Math.min((w.innerWidth-20)/x.width,(w.innerHeight-48)/x.height,2.5);
  const s=Math.max(.01,scale);paper.style.width=x.width+'px';paper.style.height=x.height+'px';
  paper.style.transform='translate(-50%,-50%) scale('+s+')';
 }
 function show(copy){
  build();paper.replaceChildren();retry.hidden=true;
  if(copy){paper.append(copy.node);captured++}else neutral++;
  shield.hidden=false;note.textContent='تهيئة عرض الصفحة '+new Intl.NumberFormat('ar',{useGrouping:false}).format(job.p);
  fitPaper();
 }
 function finish(reason='ready'){
  if(!job)return;
  w.cancelAnimationFrame(frame);frame=0;w.clearTimeout(waitingTimer);waitingTimer=0;
  lastReason=reason;lastPage=job.p;lastTarget=job.target;lastElapsed=Math.round(w.performance.now()-job.at);
  if(reason==='ready')completed++;else aborted++;
  const j=job;job=null;
  if(j.manual&&j.target==='portrait'&&reason!=='retry')w.__BASAIR_P412_SPREAD__?.releasePortraitHandoff?.(reason==='superseded'&&landscape());
  if(shield){shield.hidden=true;shield.removeAttribute('data-p496-retry-only');paper.replaceChildren()}
 }
 function prewarm(p){
  if(!digital()||!valid(p))return;
  const map=w.__BASAIR_B327_LAYOUT_BRIDGE__,pair=w.__BASAIR_P412_SPREAD__?.pair?.(p)||[p];try{for(const n of pair)if(map?.load&&!map.cached?.(n))Promise.resolve(map.load(n)).catch(()=>{})}catch(_){}
 }
 function begin(target,why){
  if(!active()||!['portrait','landscape'].includes(target))return;
  const p=page();if(!valid(p))return;
  const manual=manualTransition();
  if(job)finish(why==='retry'&&job.manual&&job.target===target?'retry':'superseded');
  const copy=manual?null:capture(p),at=w.performance.now();job={token:++serial,target,p,copy,at,why,manual,size:'',stable:0,fitTries:0,renderTries:0,lastAttempt:0,succeededAt:0};
  starts++;
  if(manual){if(target==='portrait')w.__BASAIR_P412_SPREAD__?.beginPortraitHandoff?.(p);}
  else show(copy);
  prewarm(p);queue();
 }
 function queue(){
  if(!job||frame)return;if(waitingTimer){w.clearTimeout(waitingTimer);waitingTimer=0}frame=w.requestAnimationFrame(()=>{frame=0;tick()})
 }
 function readyLandscape(p){
  const s=spread(),root=E('basairP412Spread');const book=root?.querySelector('.p412-spread');
  if(!s?.enabled||!s.visible||!s.fit?.ok||root?.hidden||!book||s.fit.width!==book.clientWidth||s.fit.height!==book.clientHeight)return false;
  return !!landscapeLeaf(p);
 }
 function pageViewport(){
  const rr=E('pageReading')?.getBoundingClientRect(),dock=E('mushafDock'),dr=dock?.getBoundingClientRect(),ds=dock&&w.getComputedStyle(dock),vv=w.visualViewport;
  if(!rr)return null;
  const bottom=Math.min(w.innerHeight,vv?.height?vv.offsetTop+vv.height:w.innerHeight,dr&&ds.visibility==='visible'&&ds.display!=='none'&&dr.top>rr.top?dr.top:Infinity);
  return {top:rr.top,bottom,width:Math.min(rr.width,vv?.width||w.innerWidth,w.innerWidth)};
 }
 function rasterGeometry(n){
  // A valid decoded image can still be the shrunken landscape size.
  const v=pageViewport(),r=n?.getBoundingClientRect();
  if(!v||!r||v.width<50||v.bottom-v.top<80)return false;
  const ratio=n.naturalWidth/n.naturalHeight,expected=Math.min(v.width,(v.bottom-v.top)*ratio),actual=Math.min(r.width,r.height*ratio);
  return actual>=expected*.91&&actual<=expected*1.06&&Math.abs(r.width/r.height/ratio-1)<.035&&r.top>=v.top-6&&r.bottom<=v.bottom+6;
 }
 function readyPortrait(p,checkFit=false){
  if(!digital()){
   const n=nativeRaster(p);
   return !!n&&(ctl()?.running||(Number(w.__BASAIR_B330_ZOOM__?.scale?.()??100)!==100)||rasterGeometry(n));
  }
  const h=nativeDigital(p);if(!h||!ink(h)||!box(h))return false;
  if(h.id==='stableDigitalHost'&&(!h.classList.contains('b327Ready')||h.dataset.b328State!=='ready'||h.dataset.p423Layout!=='pass'))return false;
  if(h.id!=='stableDigitalHost'&&h.dataset.p423Layout!=='pass')return false;
  if(!checkFit)return true;
  const v=pageViewport(),b=box(h);if(v&&!ctl()?.running&&b.width<Math.min(v.width,(v.bottom-v.top)*layout().pageRatio(p))*.84)return false;
  const api=layout();
  if(!ctl()?.running&&api?.validFit)return api.validFit(h,'portrait');
  return api?.proof?.(h)?.ok===true;
 }
 function exactHost(p){
  const h=E('stableDigitalHost');return h&&+h.dataset.b327Page===p&&+h.dataset.b328TargetPage===p&&h.dataset.b327ExactLoad==='success'&&h.classList.contains('b327ExactDigital')&&h.querySelector('.b327UnicodeLine')&&box(h)?h:null
 }
 function repairPortrait(j){
  if(!active()||job!==j||page()!==j.p||!digital()||layout()?.fontReady?.()===false||w.b327Is100?.()===false)return;
  const s=ctl();
  // An active follow session owns the moving card. Never call openPage,
  // suspend or render to replace it. Only a verified card can be refit.
  if(s?.running){
   const c=movingCard(j.p);if(c&&!c.classList.contains('r33PrintShell')&&box(c)&&j.fitTries<2&&layout()?.proof?.(c)?.ok!==true){
    j.fitTries++;j.lastAttempt=w.performance.now();try{if(layout()?.fit?.(c,w.b327Profile?.(),{surface:'portrait'})&&layout()?.proof?.(c)?.ok)repairs++}catch(_){}
   }
   return
  }
  const h=exactHost(j.p);
  if(h&&j.fitTries<2&&['fit-failed','commit','ready'].includes(h.dataset.b328State)){
   const state=h.dataset.b328State;if(state==='commit'&&w.performance.now()-j.at<250)return;
   j.fitTries++;j.lastAttempt=w.performance.now();
   try{
    if(layout()?.fit?.(h,w.b327Profile?.(),{surface:'portrait'})&&layout()?.proof?.(h)?.ok&&job===j&&page()===j.p&&exactHost(j.p)===h&&!ctl()?.running){
     // Same native reveal sequence as b327RenderDigital, only after real
     // measured proof. It resolves the stuck b327Preparing state.
     if(typeof w.b327Reveal==='function')w.b327Reveal(h,true);else{h.classList.remove('b327Preparing');h.classList.add('b327Ready');h.removeAttribute('aria-busy')}
     h.classList.remove('b328Commit');h.dataset.b328State='ready';
     const mt=E('mushafText');if(mt){mt.style.setProperty('display','none','important');mt.setAttribute('aria-hidden','true')}
     repairs++;return
    }
   }catch(_){}
  }
  // A missing/wrong native exact map is resolved through the existing
  // canonical renderer once, with the same page, and without changing focus.
  if(j.renderTries<1&&w.performance.now()-j.at>650&&(!h||j.fitTries>=2)&&typeof w.b327RenderDigital==='function'){
   j.renderTries++;j.lastAttempt=w.performance.now();renders++;
   Promise.resolve(w.b327RenderDigital(j.p)).catch(()=>{})
  }
 }
 function p497PortraitGeometrySettled(p){
  // Reject only clearly stale landscape-sized boxes while the trusted
  // portrait owner catches up. Do not invent geometry or fit a hidden
  // short sheet just because the viewport itself has already rotated.
  const h=E('stableDigitalHost')||E('mushafPage'),r=h?.getBoundingClientRect(),pr=E('pageReading')?.getBoundingClientRect(),vv=w.visualViewport;
  if(!r||!pr||r.width<25||r.height<40)return false;
  const height=Math.min(w.innerHeight,vv?.height||w.innerHeight),width=Math.min(r.width,w.innerWidth-6),ratio=layout()?.pageRatio?.(p)||.56;
  const expected=Math.min(Math.max(0,height-Math.max(0,pr.top)-56),width/ratio);
  return height>=w.innerWidth&&r.height>=Math.max(40,expected*.65);
 }
 function tick(){
  const j=job;if(!j)return;
  if(!active()){finish('left-reader');return}
  const p=page();if(!valid(p)){finish('no-page');return}
  if(p!==j.p){
   if(j.manual&&j.target==='landscape'&&spread()?.visible){finish('navigation');return}
   j.p=p;j.at=w.performance.now();j.failed=false;j.size='';j.stable=0;j.fitTries=0;j.renderTries=0;j.lastAttempt=0;j.succeededAt=0;
   if(!j.manual){j.copy=capture(p);show(j.copy)}
   else if(shield){shield.hidden=true;shield.removeAttribute('data-p496-retry-only')}
   prewarm(p);
  }
  const now=w.performance.now(),size=w.innerWidth+'x'+w.innerHeight;
  if(size===j.size)j.stable++;else{fitPaper();j.size=size;j.stable=0;j.succeededAt=0;
   if(j.target==='portrait'&&!landscape()&&!digital()){w.__BASAIR_P427_NEW_PRINT_FIT__?.refresh();w.__BASAIR_P311_STATIC_PRINT_FIT__?.refresh()}
  }
  // Destination must be real ink; a border-only native frame never commits.
  let ok=false;
  if(j.target==='landscape')ok=landscape()&&readyLandscape(j.p);
  else if(!landscape()&&j.stable>=2){
   if(j.manual&&j.rendering){waitingTimer=w.setTimeout(()=>{waitingTimer=0;if(job===j)queue()},100);return}
   ok=readyPortrait(j.p,true);
   if(!ok&&now-j.lastAttempt>160){
    if(!digital()&&!ctl()?.running&&j.fitTries<6){j.fitTries++;j.lastAttempt=now;w.__BASAIR_P427_NEW_PRINT_FIT__?.refresh();w.__BASAIR_P311_STATIC_PRINT_FIT__?.refresh()}
    else if(j.manual&&digital()){
     // R5 is the sole normal portrait owner. Do not fit/mutate a temporary
     // live host here or cancel its pending request.
     const exact=w.__BASAIR_B328_STABILITY__,render=typeof exact?.render==='function'?exact.render:typeof w.b327RenderDigital==='function'?w.b327RenderDigital:null;
     if(j.renderTries<2&&!j.rendering&&!(w.__BASAIR_P487_BUFFER__?.requestedPage?.()??w.__BASAIR_P487_BUFFER__?.status?.().requested)&&render&&(j.renderTries===0||now-j.lastAttempt>450)){
      j.lastAttempt=now;
      try{
       w.__BASAIR_TILAWA_B274_STABILITY__?.applyExactPortraitGeometry?.();
       // The owner may already have requested a reproof. Do not start a
       // competing render, and wait for actual portrait-sized geometry.
       if(p497PortraitGeometrySettled(j.p)&&!(w.__BASAIR_P487_BUFFER__?.requestedPage?.()??w.__BASAIR_P487_BUFFER__?.status?.().requested)){
        j.renderTries++;renders++;j.rendering=true;
        const a=w.__BASAIR_P327_READER__?.current?.();
        Promise.resolve(render(j.p,a?.p===j.p?{surah:a.s,ayah:a.a}:undefined)).catch(()=>false).finally(()=>{j.rendering=false;if(job===j)queue()});
       }
      }catch(_){j.rendering=false}
     }
    }else repairPortrait(j);ok=readyPortrait(j.p,true)
   }
  }
  if(ok){if(!j.succeededAt)j.succeededAt=now;if(now-j.succeededAt>16){finish('ready');return}queue();return}else j.succeededAt=0;
  if(j.target==='landscape'&&!spread()?.enabled&&now-j.at>180){finish('cancelled');return}
  const activeManualRender=j.manual&&(j.target==='landscape'?!!spread()?.pending:!!j.rendering||!!(w.__BASAIR_P487_BUFFER__?.requestedPage?.()??w.__BASAIR_P487_BUFFER__?.status?.().requested));
  if(now-j.at>(activeManualRender?10000:3200)){
   // No silent blank or fake Quran text. The exact same-page capture, if
   // available, stays until the user retries or navigates. Low-rate check.
   if(!j.failed){j.failed=true;failed++;
    if(j.manual){build();shield.dataset.p496RetryOnly='1';paper.replaceChildren();shield.hidden=false;}
    note.textContent='تعذّر تجهيز العرض مؤقتًا';retry.hidden=false;note.append(retry);
   }
   // Never remove the only verified page (or explicit retry notice) while
   // the destination is still border-only. Slow the ownership-aware check
   // after the bounded recovery window; no further fit/render attempts.
   waitingTimer=w.setTimeout(()=>{waitingTimer=0;if(job===j)queue()},now-j.at>12000?1000:250);return
  }
  queue();
 }
 function captureClick(e){
  const n=e.target?.closest?.('#p412LandscapeToggle,#p412Close');if(!n)return;
  const target=n.id==='p412Close'||spread()?.enabled?'portrait':'landscape';
  if(manualTransition()&&target==='landscape'&&!landscape())return;
  if(manualTransition()&&target==='portrait'&&!landscape()&&!spread()?.visible)return;
  begin(target,'tool')
 }
 d.addEventListener('click',captureClick,true);
 d.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target?.closest?.('#basairP412Spread'))begin('portrait','escape')},true);
 function resized(){
  const next=landscape();if(next!==lastOrientation){
   lastOrientation=next;
   if(job?.manual&&job.target!==(next?'landscape':'portrait'))finish('superseded');
   if(!job&&active()&&(spread()?.enabled||!next))begin(next&&spread()?.enabled?'landscape':'portrait','viewport');
  }
  if(job){fitPaper();queue()}
 }
 // One resize owner: browser resize, visual viewport and media query may report the same rotation in one frame.
 let viewportFrame=0;
 function scheduleResized(){if(viewportFrame)return;viewportFrame=w.requestAnimationFrame(()=>{viewportFrame=0;resized()})}
 w.addEventListener('resize',scheduleResized,{passive:true});w.visualViewport?.addEventListener('resize',scheduleResized,{passive:true});orientationQuery.addEventListener?.('change',scheduleResized);
 w.addEventListener('pagehide',()=>{if(viewportFrame){w.cancelAnimationFrame(viewportFrame);viewportFrame=0}});
 function watchSpread(){
  const n=E('basairP412Spread')?.querySelector('.p412-spread');if(!n||n===seenSpread)return;
  watch?.disconnect();seenSpread=n;watch=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'))prewarm(page())});watch.observe(n,{childList:true});prewarm(page())
 }
 d.addEventListener('basair:p412-spread-mounted',watchSpread);
 watchSpread();
 w.addEventListener('pagehide',()=>finish('pagehide'));
 w[NAME]=Object.freeze({status:()=>({visible:!!shield&&!shield.hidden,active:!!job,target:job?.target||lastTarget,page:job?.p||lastPage,kind:job?.copy?.kind||null,starts,completed,repairs,renders,captured,neutral,aborted,failed,lastReason,lastElapsed})});
})(window,document);
