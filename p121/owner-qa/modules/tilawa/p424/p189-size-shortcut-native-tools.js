/* P424 — retain P189 size shortcut/native print cards; portrait two-contact gesture commits only real existing native size choices. No new renderer or audio owner. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P189_NATIVE_TOOLS__)return;
 var SIZE_ID='p187DockSize', SCALES=[1,1.1,1.2];
 var timer=0,held=false,down=false,px=0,py=0,working=false,lastPrint='',lastError='',changes=0;
 var portraitPinch=null,portraitBlocked=false,portraitFrame=0,portraitSuppress=0,portraitCommits=0,portraitAnchor=null,portraitEpoch=0,portraitSingle=null,fixedZoom=1,fixedScroll=null,fixedPage=null,fixedObserver=null,fixedWatch=0;
 function E(k){return d.getElementById(k)}
 function get(k,v){try{return w.localStorage.getItem(k)||v}catch(_){return v}}
 function set(k,v){try{w.localStorage.setItem(k,String(v))}catch(_){}}
 function rc18(){return w.__BASAIR_RC18__}
 function rc19(){return w.__BASAIR_RC19__}
 function running(){var r=E('mushafReader');return !!(r&&r.classList.contains('active')&&d.body.classList.contains('reader-active')&&!d.body.classList.contains('h25-hifz')&&!d.body.classList.contains('h90-review')&&!d.body.classList.contains('h100-teacher'))}
 function toast(s){lastError=s;try{if(typeof w.toast==='function')w.toast(s)}catch(_){}}
 function percent(v){return Math.round(Number(v)*100)+'٪'}
 /* Read the SAME percentage buttons as the existing 'حجم نص صفحة المصحف' Tools card.
  Never store a separate readerZoom/scale setting or synthesize glyph scaling here. */
 function asciiNumber(s){return String(s||'').replace(/[٠-٩]/g,function(c){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))}).replace(/[۰-۹]/g,function(c){return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))})}
 function buttonPercent(b){
   var t=asciiNumber(b&&b.textContent).replace(/[\u200e\u200f\u061c\s]/g,'');
   if(!/[٪%]/.test(t))return 0;
   t=t.replace(/[٪%]/g,'');
   return /^\d{2,3}$/.test(t)?Number(t):0;
 }
 function nativeSizeGroup(){
   var exact=Array.prototype.slice.call(d.querySelectorAll('#b273MushafScale [data-b273-page-scale]'));if(exact.length)return exact;
   var nodes=d.querySelectorAll('b,strong,h2,h3,h4,h5,label,span,div');
   for(var i=0;i<nodes.length;i++){
     var title=(nodes[i].textContent||'').replace(/\s+/g,' ').trim();
     if(title!=='حجم نص صفحة المصحف'&&title!=='حجم صفحة المصحف')continue;
     var ancestor=nodes[i];
     for(var depth=0;depth<6&&ancestor;depth++,ancestor=ancestor.parentElement){
       var buttons=Array.prototype.slice.call(ancestor.querySelectorAll('button')).filter(function(b){return buttonPercent(b)>0});
       if(buttons.some(function(b){return buttonPercent(b)===100})&&
          buttons.some(function(b){return buttonPercent(b)===110})&&
          buttons.some(function(b){return buttonPercent(b)===120}))return buttons;
     }
   }
   return null;
 }
 function selectedPercent(buttons){
   if(!buttons)return 0;
   for(var i=0;i<buttons.length;i++){
     var b=buttons[i];
     if(b.matches('.on,.active,.selected,.is-active,[aria-pressed="true"],[aria-selected="true"],[data-selected="true"]'))return buttonPercent(b);
   }
   return 0;
 }
 function currentSize(){
   var native=Number(w.__BASAIR_B330_ZOOM__?.scale?.());if(native>=100&&native<=250)return native/100;
   var buttons=nativeSizeGroup();
   var selected=selectedPercent(buttons);
   if(selected)return selected/100;
   var stored=Number(get('basair:p189:tools-size','0'));
   return stored>=100&&stored<=250?stored/100:1;
 }
 function refreshSize(){var b=E(SIZE_ID);if(!b)return;var v=fixedZoom>1?fixedZoom:currentSize();b.title='الحجم '+percent(v)+' — اضغط للتكبير أو اضغط مطولًا للأدوات';b.setAttribute('aria-label','تغيير حجم القراءة، الحالي '+percent(v)+'. اضغط مطولًا لعرض الخطوط والنسب المئوية');b.setAttribute('aria-busy',String(working))}
 function sizeStep(){
   clearFixed();var options=nativeSizeGroup();
   if(!options){
     var rc=w.__BASAIR_RC20__;
     if(rc&&typeof rc.install==='function')try{rc.install()}catch(_){}
     if(rc&&typeof rc.normalize==='function')try{rc.normalize()}catch(_){}
     options=nativeSizeGroup();
   }
   if(!options){toast('أداة حجم نص المصحف غير جاهزة؛ افتح أدوات الصفحة مرة واحدة');return false}
   var now=selectedPercent(options)||Math.round(currentSize()*100);
   var i=SCALES.reduce(function(best,n,j){return Math.abs(n*100-now)<Math.abs(SCALES[best]*100-now)?j:best},0);
   var next=Math.round(SCALES[(i+1)%SCALES.length]*100);
   var target=options.find(function(b){return buttonPercent(b)===next});
   if(!target||target.disabled){toast('خيار '+next+'٪ غير متاح في أدوات الصفحة');return false}
   /* One real native Tools click, the same handler as a manual percentage selection. */
   target.click();
   set('basair:p189:tools-size',next);
   refreshSize();changes++;
   return next/100;
 }
 function openNativeTools(){
   if(!running())return false;
   var rc=w.__BASAIR_RC20__;
   if(rc&&typeof rc.open==='function')rc.open();
   else{var button=E('dockTools')||E('ayahSideHandle');if(button)button.click();else return false}
   w.setTimeout(function(){
     var font=E('v181FontPrimary');
     w.__BASAIR_P423_DISPLAY_TOOLS__?.tab?.('fonts',false);
     if(font){
       if(font.getAttribute('data-rc20-open')!=='1'){
         var trigger=font.querySelector(':scope > .rc20SectionToggle');
         if(trigger)trigger.click();else font.setAttribute('data-rc20-open','1');
       }
       try{font.scrollIntoView({block:'nearest',behavior:'instant'})}catch(_){font.scrollIntoView()}
     }
   },75);
   return true;
 }
 function stopTimer(){if(timer){w.clearTimeout(timer);timer=0}}
 function pointerStart(ev){
   var b=ev.target&&ev.target.closest&&ev.target.closest('#'+SIZE_ID);
   if(!b||!running()||working||ev.button>0)return;
   stopTimer();down=true;held=false;px=ev.clientX;py=ev.clientY;
   timer=w.setTimeout(function(){timer=0;if(!down)return;held=true;openNativeTools()},500);
 }
 function pointerMove(ev){if(!down)return;if(Math.abs(ev.clientX-px)>14||Math.abs(ev.clientY-py)>14){down=false;stopTimer()}}
 function pointerEnd(){down=false;stopTimer()}
 function waitFrame(){return new Promise(function(resolve){(w.requestAnimationFrame||function(cb){w.setTimeout(cb,16)})(resolve)})}
 async function until(fn,maxMs){var stop=Date.now()+maxMs;while(Date.now()<stop){try{if(fn())return true}catch(_){}await waitFrame()}return false}
 function stage(){var r=E('mushafReader');return r&&(r.querySelector('.localPageStage')||r.querySelector('.continuousImagePage'))}
 function sourceImage(st){return st&&st.querySelector('img[data-mushaf-page]')}
 function painted(k){
   d.querySelectorAll('[data-v129-print],[data-v14-print]').forEach(function(b){var x=b.getAttribute('data-v129-print')||b.getAttribute('data-v14-print'),sel=x===k;b.classList.toggle('on',sel);b.classList.toggle('p188PrintSelected',sel);b.setAttribute('aria-pressed',String(sel))});
 }
 async function revert(saved){
   try{
     var a=w.__BASAIR_PAGE_AUTO_FONT_V1__;
     if(saved.auto&&a&&typeof a.apply==='function'){await Promise.resolve(a.apply(false));return}
     if(saved.font!=='original'&&rc19()){await Promise.resolve(rc19().setFont(saved.font,false));return}
     if(rc19())await Promise.resolve(rc19().setFont('original',false));
     if(rc18())await Promise.resolve(rc18().setPrint(saved.print,false));
   }catch(_){ }
 }
 async function choosePrint(k){
   if(!running()||working)return false;
   clearFixed();if(k==='blue'){toast('هذه الطبعة غير مفعّلة في النسخة المحمية');return false}
   if(k!=='original'&&k!=='tajwid')return false;
   var f=rc19(),p=rc18();
   if(!f||typeof f.setFont!=='function'||!p||typeof p.setPrint!=='function'){
     toast('محرك الطبعات غير جاهز');return false;
   }
   working=true;refreshSize();
   var a=w.__BASAIR_PAGE_AUTO_FONT_V1__,prev={font:get('stableFont','original'),print:get('v129PrintMode','original'),auto:!!(a&&a.enabled&&a.enabled())};
   try{
     if(a&&typeof a.disable==='function')a.disable();
     var requestedPage=Number(E('readerPageInput')?.value||w.currentPage)||0;
     var reset=await Promise.resolve(f.setFont('original',false));
     if(reset===false)throw Error('تعذّر استعادة صفحة المصحف المصوّرة');
     // Same guarded digital-to-native handoff used by P272 for the new
     // original print. The font owner may have changed storage only.
     if(d.body.classList.contains('stableDigital')&&get('stableFont','original')==='original'){
       (w.__BASAIR_B328_STABILITY__||w.__BASAIR_B327_EXACT__)?.suspend?.();
       w.__BASAIR_HIFZ_V21__?.applyFont?.('original');
       if(requestedPage&&!w.__BASAIR_B345_SEQUENCE__?.state?.running&&typeof w.openPage==='function')w.openPage(requestedPage);
       w.dispatchEvent(new w.Event('resize'));
     }
     var ready=await until(function(){return !d.body.classList.contains('stableDigital')&&!!stage()},3300);
     if(!ready)throw Error('صفحة المصحف المصوّرة غير جاهزة');
     if(k==='original'){
       var loaded=await until(function(){var im=sourceImage(stage());return !!(im&&im.complete&&im.naturalWidth>0)},5500);
       if(!loaded)throw Error('صفحة الطبعة الأصلية غير منزّلة؛ افحص تنزيل صفحات المصحف');
     }
     var result=await Promise.resolve(p.setPrint(k,false));
     if(result===false)throw Error(k==='tajwid'?'تعذّر تحميل صورة التجويد الملون':'تعذّر تطبيق الطبعة الأصلية');
     if(k==='tajwid'){
       var colored=await until(function(){var s=stage(),im=s&&s.querySelector('.rc18TajwidRaster');return !!(s&&s.classList.contains('rc18-tajwid-ready')&&im&&im.complete&&im.naturalWidth>0)},4500);
       if(!colored)throw Error('لم تكتمل صورة التجويد الملوّن لهذه الصفحة');
     }
     await waitFrame();await waitFrame();
     var displayed=!!(stage()&&!d.body.classList.contains('stableDigital')&&get('stableFont','original')==='original'&&get('v129PrintMode','original')===k);
     if(!displayed)throw Error('لم يكتمل الانتقال المرئي إلى الطبعة');
     lastPrint=k;painted(k);toast(k==='original'?'تم عرض الطبعة الأصلية':'تم عرض التجويد الملوّن');return true;
   }catch(err){await revert(prev);painted(get('v129PrintMode','original'));toast(String(err&&err.message||'تعذّر اختيار الطبعة'));return false}
   finally{working=false;refreshSize()}
 }
 /* Portrait native size bridge. Browser pinch would scale the entire app and
    trigger the old page swipe. Two actual touch contacts preview only the
    reading content, then commit the closest existing native size option.
    Single-finger raster panning and its deliberate edge turn remain B313's.
    Digital large-text mode keeps its existing reflow/vertical scrolling. */
 /* Fixed-sheet portrait magnifier, ordinary reading only. It scales the
    verified B327 page without changing a line, word, font or native scale.
    Reuses the existing reading wrap as a real two-axis scroll owner.
    Native automatic follow/explicit font-size mode still owns its geometry. */
 var fixedStyle=d.createElement('style');fixedStyle.textContent=[
  'body.reader-active.stableDigital.p424FixedSheet #mushafReader.active,body.reader-active.stableDigital.p424FixedSheet #pageReading{overflow:hidden!important;touch-action:none!important}',
  'body.reader-active.stableDigital.p424FixedSheet #pageReading .mushafWrap{position:relative!important;display:block!important;width:100%!important;min-width:0!important;height:var(--p424-fixed-vh)!important;max-height:var(--p424-fixed-vh)!important;margin:0!important;padding:0!important;overflow:auto!important;direction:ltr!important;touch-action:none!important;overscroll-behavior:contain!important;scroll-behavior:auto!important;scrollbar-width:none}',
  'body.reader-active.stableDigital.p424FixedSheet #pageReading .mushafWrap::-webkit-scrollbar{display:none}',
  'body.reader-active.stableDigital.p424FixedSheet #pageReading .mushafWrap::after{content:"";display:block;pointer-events:none;width:var(--p424-fixed-w);min-width:100%;height:var(--p424-fixed-h);min-height:100%;position:relative;z-index:-1}',
  'body.reader-active.stableDigital.p424FixedSheet #mushafPage{position:absolute!important;left:max(0px,calc((100% - var(--p424-fixed-w))/2))!important;top:max(0px,calc((100% - var(--p424-fixed-h))/2))!important;margin:0!important;transform-origin:0 0!important;transform:scale(var(--p424-fixed-factor))!important;z-index:1}',
  'body.reader-active.stableDigital.p424FixedSheet #mushafPage,body.reader-active.stableDigital.p424FixedSheet #mushafPage *{touch-action:none!important}',
 ].join('\n');(d.head||d.documentElement).append(fixedStyle);
 function fixedEligible(){return running()&&d.body.classList.contains('stableDigital')&&!w.__BASAIR_B345_SEQUENCE__?.state?.running&&Math.round(currentSize()*100)===100&&!w.__BASAIR_P412_SPREAD__?.status?.()?.enabled&&!w.matchMedia('(orientation: landscape)').matches}
 var fixedInline=[];
 function fixedOverride(el,props){
   for(var key in props){var prior=fixedInline.find(x=>x.el===el&&x.key===key);if(!prior)fixedInline.push({el,key,value:el.style.getPropertyValue(key),priority:el.style.getPropertyPriority(key)});if(el.style.getPropertyValue(key)!==props[key]||el.style.getPropertyPriority(key)!=='important')el.style.setProperty(key,props[key],'important')}
 }
 function updateFixedBox(){
   if(!fixedPage?.isConnected||!fixedScroll?.isConnected||fixedZoom<=1)return;
   fixedOverride(fixedScroll,{'position':'relative','display':'block','overflow':'auto','direction':'ltr','touch-action':'none','width':'100%','height':'var(--p424-fixed-vh)','max-height':'var(--p424-fixed-vh)','padding':'0','margin':'0','min-width':'0'});
   fixedOverride(fixedPage,{'position':'absolute','left':'max(0px,calc((100% - var(--p424-fixed-w))/2))','right':'auto','top':'max(0px,calc((100% - var(--p424-fixed-h))/2))','bottom':'auto','margin':'0','transform-origin':'0 0','touch-action':'none'});
   var width=fixedPage.offsetWidth,height=fixedPage.offsetHeight;if(width<20||height<20)return;
   fixedScroll.style.setProperty('--p424-fixed-factor',String(fixedZoom));
   fixedScroll.style.setProperty('--p424-fixed-w',Math.ceil(width*fixedZoom)+'px');
   fixedScroll.style.setProperty('--p424-fixed-h',Math.ceil(height*fixedZoom)+'px');
 }
 function clearFixed(){
   if(fixedZoom===1&&!fixedScroll)return;
   fixedObserver?.disconnect();fixedObserver=null;w.clearInterval(fixedWatch);fixedWatch=0;
   d.body.classList.remove('p424FixedSheet');
   for(var old of fixedInline){if(old.value)old.el.style.setProperty(old.key,old.value,old.priority);else old.el.style.removeProperty(old.key)}fixedInline=[];
   if(fixedScroll){for(var key of ['--p424-fixed-vh','--p424-fixed-factor','--p424-fixed-w','--p424-fixed-h'])fixedScroll.style.removeProperty(key);fixedScroll.scrollTop=0;fixedScroll.scrollLeft=0}
   fixedZoom=1;fixedPage=null;fixedScroll=null;refreshSize();
 }
 function applyFixed(n){
   n=Math.round(cap(n,1,2.5)*1000)/1000;
   if(n<=1.005){clearFixed();return true}
   if(!fixedEligible())return false;
   var wrap=E('pageReading')?.querySelector('.mushafWrap'),page=E('mushafPage'),host=E('stableDigitalHost');if(!wrap||!page||!host?.querySelector('.quranWord[data-wordpos]')||host.dataset.p423Layout!=='pass')return false;
   if(fixedScroll&&fixedScroll!==wrap)clearFixed();
   if(!fixedScroll){
     fixedScroll=wrap;fixedPage=page;
     var vh=E('pageReading').getBoundingClientRect().height;
     if(!(vh>100)){fixedScroll=null;fixedPage=null;return false}
     wrap.style.setProperty('--p424-fixed-vh',Math.round(vh)+'px');
     if(w.ResizeObserver){fixedObserver=new w.ResizeObserver(updateFixedBox);fixedObserver.observe(page)}
     fixedWatch=w.setInterval(function(){if(!fixedEligible()||!fixedPage?.isConnected)clearFixed();else updateFixedBox()},180);
   }
   fixedZoom=n;updateFixedBox();d.body.classList.add('p424FixedSheet');updateFixedBox();refreshSize();return true
 }
 // Remove transient sheet magnification before the established native
 // sequence/print/font/size actions, rather than altering their state.
 w.addEventListener('pointerdown',function(ev){if(fixedZoom>1&&ev.target.closest?.('#p187DockSize,#p412LandscapeToggle,[data-v181font],[data-v129-print],[data-v14-print],[data-b273-page-scale],#sequenceSilentV10,#sequenceSilentV178,#sequenceAudioV10,#sequenceAudioV178,#sequenceSilent,#sequenceAudio,[data-b345-sequence]'))clearFixed()},true);
 w.addEventListener('click',function(ev){if(fixedZoom>1&&ev.target.closest?.('[data-b273-page-scale],[data-v181font],[data-v129-print],[data-v14-print],#p412LandscapeToggle'))clearFixed()},true);
 var nativeSurfaceObserver=new MutationObserver(function(){if(fixedZoom>1&&!fixedEligible())clearFixed()});
 nativeSurfaceObserver.observe(d.body,{attributes:true,attributeFilter:['class','data-b345-sequence-surface']});
 function portraitContext(){
   if(!running()||w.__BASAIR_P412_SPREAD__?.status?.()?.visible||w.matchMedia('(orientation: landscape)').matches)return null;
   if(['navSheet','quranSearchSheet','sequenceSheetV10','ayahSideRail','textSelectSheet','markSheet','sheet','tafsirSheet','fontSheet'].some(id=>E(id)?.classList.contains('open')))return null;
   var r=E('mushafReader'),digital=d.body.classList.contains('stableDigital'),page=Number(E('readerPageInput')?.value||w.currentPage)||0,scale=Math.round(currentSize()*100),f=w.__BASAIR_B345_SEQUENCE__?.state,owner=f?.running;
   var vp=E('printEditionViewport'),large=E('b274LargeTextHost'),base=E('stableDigitalHost');
   var card=owner&&digital?(scale>100?large?.querySelector('[data-b345-page="'+page+'"]'):E('b345NormalStack')?.querySelector('[data-b345-page="'+page+'"]')):null;
   var fixed=fixedZoom>1&&fixedScroll?.isConnected;if(fixed){scale=Math.round(fixedZoom*100)}
   var node=fixed?fixedPage:digital?(card||(scale>100?large:(E('mushafPage')||base))):E('mushafPage');
   if(!node?.isConnected||node.getBoundingClientRect().width<20||node.getBoundingClientRect().height<20)return null;
   var sc=fixed?fixedScroll:digital?(scale>100&&large?.isConnected&&large.scrollHeight>large.clientHeight?large:r):(vp?.getAttribute('data-b313-active')==='1'?vp:r);
   return {r,node,sc,page,scale,digital,owner,fixed};
 }
 function mid(a,b){return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,dist:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}}
 function cap(n,a,b){return Math.max(a,Math.min(b,n))}
 function wordAnchor(q,x,y){
   if(!q.digital)return null;
   var actual=d.elementFromPoint(x,y)?.closest?.('.quranWord[data-s][data-selectayah][data-wordpos]');
   if(!actual||!q.node.contains(actual)){
     var best=Infinity;for(var n of q.node.querySelectorAll('.quranWord[data-s][data-selectayah][data-wordpos]')){
       var r=n.getBoundingClientRect();if(r.width<1||r.height<1||r.bottom<0||r.top>w.innerHeight)continue;
       var dist=(r.left+r.width/2-x)**2+(r.top+r.height/2-y)**2*2;if(dist<best){actual=n;best=dist}
     }
   }
   return actual&&q.node.contains(actual)?{s:actual.dataset.s,a:actual.dataset.selectayah,w:actual.dataset.wordpos}:null;
 }
 function makeAnchor(q,m){
   var r=q.node.getBoundingClientRect(),sr=q.sc.getBoundingClientRect();
   return {fx:cap((m.x-r.left)/r.width,0,1),fy:cap((m.y-r.top)/r.height,0,1),
    scrollFy:cap((q.sc.scrollTop+m.y-sr.top)/Math.max(1,q.sc.scrollHeight),0,1),word:wordAnchor(q,m.x,m.y),x:m.x,y:m.y};
 }
 function portraitConsume(ev){if(ev.cancelable)ev.preventDefault();ev.stopImmediatePropagation()}
 function readingTarget(n,r){
   if(!r?.contains(n)||!n.closest?.('#pageReading,#mushafPage,#b345NormalStack,#b274LargeTextHost')||n.closest?.('#mushafDock,#ayahSideRail,.sheet,input,select,textarea'))return false;
   var interactive=n.closest?.('button,[role="button"]');
   // Printed exact hit boxes are actual buttons (ayahHit), not tool UI.
   return !interactive||!!interactive.closest('.ayahHit[data-selectayah],.p228ExactAyahHit[data-selectayah],.quranWord[data-selectayah],.ayahMedallion[data-selectayah]');
 }
 function eligibleTouches(ev,q){
   return q&&ev.touches.length===2&&Array.from(ev.touches).every(t=>readingTarget(t.target,q.r));
 }
 function portraitStart(ev){
   if(portraitBlocked||portraitPinch){
     if(ev.touches.length>2){portraitFinish(true);portraitBlocked=true}
     portraitConsume(ev);return
   }
   if(ev.touches.length===1){var c=portraitContext(),t=ev.touches[0];portraitSingle=c?.digital&&c.scale>100&&c.r.contains(t.target)&&!!t.target.closest?.('#pageReading,#b274LargeTextHost')?{q:c,x:t.clientX,y:t.clientY,top:c.sc.scrollTop,max:Math.max(0,c.sc.scrollHeight-c.sc.clientHeight),left:c.sc.scrollLeft,maxX:Math.max(0,c.sc.scrollWidth-c.sc.clientWidth)}:null;return}
   if(ev.touches.length!==2)return;
   portraitSingle=null;var q=portraitContext();if(!eligibleTouches(ev,q))return;
   var m=mid(ev.touches[0],ev.touches[1]);if(m.dist<8)return;
   var box=q.node.getBoundingClientRect();
   portraitEpoch++;portraitAnchor=null;
   portraitPinch={...q,start:m,current:m,target:q.scale,anchor:makeAnchor(q,m),transform:q.node.style.getPropertyValue('transform'),transformPriority:q.node.style.getPropertyPriority('transform'),origin:q.node.style.getPropertyValue('transform-origin'),originPriority:q.node.style.getPropertyPriority('transform-origin'),ox:m.x-box.left,oy:m.y-box.top};
   portraitConsume(ev);
 }
 function portraitMove(ev){
   var q=portraitPinch;if(!q){
     if(portraitBlocked){portraitConsume(ev);return}
     var single=portraitSingle;
     if(single?.q.fixed&&ev.touches.length===1&&fixedZoom>1){
       var touch=ev.touches[0],dx=touch.clientX-single.x,dy=touch.clientY-single.y;
       if(single.dragged||Math.hypot(dx,dy)>7){single.dragged=true;single.q.sc.scrollLeft=cap(single.left-dx,0,single.maxX);single.q.sc.scrollTop=cap(single.top-dy,0,single.max);portraitConsume(ev)}
     }
     return
   }
   if(ev.touches.length!==2){portraitConsume(ev);return}
   var m=mid(ev.touches[0],ev.touches[1]);q.current=m;q.target=cap(q.scale*m.dist/q.start.dist,100,250);
   if(!q.owner&&!portraitFrame)portraitFrame=w.requestAnimationFrame(function(){
     portraitFrame=0;if(portraitPinch!==q)return;
     var dx=q.current.x-q.start.x,dy=q.current.y-q.start.y,ratio=q.target/q.scale;
     if(q.fixed){q.node.style.setProperty('transform-origin','0 0','important');q.node.style.setProperty('transform','translate('+(dx+q.ox*(1-ratio))+'px,'+(dy+q.oy*(1-ratio))+'px) scale('+(q.target/100)+')','important')}
     else{q.node.style.setProperty('transform-origin',q.ox+'px '+q.oy+'px','important');q.node.style.setProperty('transform','translate('+dx+'px,'+dy+'px) scale('+ratio+')','important')}
   });
   portraitConsume(ev);
 }
 function restorePreview(q){if(portraitFrame){w.cancelAnimationFrame(portraitFrame);portraitFrame=0}if(q){q.node.style.setProperty('transform',q.transform,q.transformPriority);q.node.style.setProperty('transform-origin',q.origin,q.originPriority)}}
 function nearestOption(n){
   var options=nativeSizeGroup()||[];return options.filter(b=>buttonPercent(b)>0&&!b.disabled).reduce((best,b)=>!best||Math.abs(buttonPercent(b)-n)<Math.abs(buttonPercent(best)-n)?b:best,null)
 }
 function nativeCommit(b){if(!b)return false;var n=buttonPercent(b);if(!n)return false;b.click();if(Number(w.__BASAIR_B330_ZOOM__?.scale?.())===n){set('basair:p189:tools-size',n);refreshSize();return true}return false}
 async function settlePortrait(q,n,epoch){
   // B313's existing scale-specific saved pan restores after nested RAFs.
   // Apply the user's gesture anchor only after that native layout commits.
   var z=null;for(var i=0;i<24;i++){await waitFrame();z=portraitContext();if(epoch!==portraitEpoch)return;if(i>=4&&z&&z.page===q.page&&z.scale===n)break}
   if(!z||z.page!==q.page||z.scale!==n||epoch!==portraitEpoch)return;
   if(z.owner){portraitAnchor={nativeFollow:true,scale:n};return}
   var targetX=q.anchor.x+q.current.x-q.start.x,targetY=q.anchor.y+q.current.y-q.start.y,r=z.node.getBoundingClientRect(),x,y,word=null;
   if(z.digital&&!z.fixed&&q.anchor.word){var a=q.anchor.word;word=z.node.querySelector('.quranWord[data-s="'+a.s+'"][data-selectayah="'+a.a+'"][data-wordpos="'+a.w+'"]')}
   if(word){var box=word.getBoundingClientRect();x=box.left+box.width/2;y=box.top+box.height/2}
   else if(!z.digital||z.fixed){x=r.left+r.width*q.anchor.fx;y=r.top+r.height*q.anchor.fy}
   else{var sr=z.sc.getBoundingClientRect();x=targetX;y=sr.top+q.anchor.scrollFy*z.sc.scrollHeight-z.sc.scrollTop}
   var desiredX=z.sc.scrollLeft+x-targetX,desiredY=z.sc.scrollTop+y-targetY;z.sc.scrollLeft=desiredX;z.sc.scrollTop=desiredY;
   var after=word?.getBoundingClientRect()||z.node.getBoundingClientRect();
   var xx=word?after.left+after.width/2:(!z.digital||z.fixed)?after.left+after.width*q.anchor.fx:targetX,
       yy=word?after.top+after.height/2:(!z.digital||z.fixed)?after.top+after.height*q.anchor.fy:z.sc.getBoundingClientRect().top+q.anchor.scrollFy*z.sc.scrollHeight-z.sc.scrollTop;
   portraitAnchor={scale:n,fixed:!!z.fixed,word:word?{...q.anchor.word}:null,target:[targetX,targetY],error:[xx-targetX,yy-targetY],scroll:[z.sc.scrollLeft,z.sc.scrollTop],desiredScroll:[desiredX,desiredY],clamped:[Math.abs(desiredX-z.sc.scrollLeft)>1,Math.abs(desiredY-z.sc.scrollTop)>1],range:[z.sc.scrollWidth-z.sc.clientWidth,z.sc.scrollHeight-z.sc.clientHeight]};
 }
 function portraitFinish(cancelled){
   var q=portraitPinch;if(!q)return;restorePreview(q);portraitPinch=null;portraitSuppress=performance.now()+450;
   if(cancelled)return;
   var actual=portraitContext();if(!actual||actual.page!==q.page||actual.digital!==q.digital)return;
   // Ordinary exact-sheet digital reading uses a real continuous fixed-sheet
   // magnifier; explicit native large-text mode is not rewritten. Do not
   // auto-reflow a digital page during a canonical follow session.
   if(q.digital){
    if(q.owner)return;
    if(q.fixed||actual.scale===100){
     var n=Math.round(cap(q.target,100,250));if(applyFixed(n/100)){portraitCommits++;settlePortrait(q,n,portraitEpoch)}return;
    }
    // Existing native large-text zoom was explicitly selected: preserve it
    // rather than silently changing its topology with a pinch.
    return;
   }
   var b=nearestOption(q.target),n=buttonPercent(b);if(!n)return;
   if(n===actual.scale||nativeCommit(b)){portraitCommits++;settlePortrait(q,n,portraitEpoch)}
 }
 function portraitEnd(ev){
   if(portraitPinch){portraitFinish(ev.type==='touchcancel');portraitBlocked=ev.touches.length>0;portraitConsume(ev);return}
   if(portraitBlocked){if(!ev.touches.length)portraitBlocked=false;portraitSuppress=performance.now()+450;portraitConsume(ev);return}
   // Native large digital text is reflowed to the screen width; vertical
   // pan stays native. Do not let the old horizontal page swipe misread a
   // pan in the middle of an enlarged page. An intentional boundary swipe
   // or visible page button is still a deliberate navigation.
   var single=portraitSingle;portraitSingle=null;if(!single||!ev.changedTouches.length||ev.type==='touchcancel')return;
   var a=ev.changedTouches[0],dx=a.clientX-single.x,dy=a.clientY-single.y;
   if(single.q.fixed&&single.dragged){portraitSuppress=performance.now()+450;portraitConsume(ev);return}
   if(Math.abs(dx)>=34&&Math.abs(dx)>Math.abs(dy)*1.15){
    var c=portraitContext(),max=Math.max(0,(c?.sc.scrollHeight||0)-(c?.sc.clientHeight||0)),at=c?.sc.scrollTop||0;
    var base=!!c&&c.page===single.q.page&&Math.abs(dx)>=70&&Math.abs(dx)>Math.abs(dy)*1.5,deliberate;
    if(single.q.fixed&&c?.fixed){var maxX=Math.max(0,c.sc.scrollWidth-c.sc.clientWidth),left=c.sc.scrollLeft;deliberate=base&&(dx>0?single.left<=8&&left<=8:single.left>=single.maxX-8&&left>=maxX-8)}
    else deliberate=base&&(dx>0?single.top>=single.max-8&&at>=max-8:single.top<=8&&at<=8);
    if(!deliberate)portraitConsume(ev);
   }
 }
 w.addEventListener('touchstart',portraitStart,{capture:true,passive:false});
 w.addEventListener('touchmove',portraitMove,{capture:true,passive:false});
 w.addEventListener('touchend',portraitEnd,{capture:true,passive:false});
 w.addEventListener('touchcancel',portraitEnd,{capture:true,passive:false});
 w.addEventListener('click',function(ev){if(performance.now()<portraitSuppress&&readingTarget(ev.target,E('mushafReader')))portraitConsume(ev)},true);
 w.addEventListener('orientationchange',function(){portraitFinish(true);portraitBlocked=false;portraitEpoch++;clearFixed()});
 w.addEventListener('pagehide',function(){portraitFinish(true);portraitBlocked=false;portraitEpoch++;clearFixed()});
 function click(ev){
   if(!running())return;
   var t=ev.target&&ev.target.closest&&ev.target.closest('#'+SIZE_ID+', [data-v14-print], [data-v129-print]');if(!t)return;
   var size=t.id===SIZE_ID;
   var k=t.getAttribute('data-v14-print')||t.getAttribute('data-v129-print');
   if(!size&&['original','tajwid','blue'].indexOf(k)<0)return;
   ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();
   if(size){if(held){held=false;return}if(!working)sizeStep();return}
   if(!working)choosePrint(k);
 }
 w.addEventListener('click',click,true);
 w.addEventListener('pointerdown',pointerStart,true);
 w.addEventListener('pointermove',pointerMove,true);
 w.addEventListener('pointerup',pointerEnd,true);
 w.addEventListener('pointercancel',pointerEnd,true);
 w.addEventListener('contextmenu',function(ev){var b=ev.target&&ev.target.closest&&ev.target.closest('#'+SIZE_ID);if(!b)return;ev.preventDefault();ev.stopPropagation();held=true;pointerEnd();openNativeTools()},true);
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',refreshSize,{once:true});else refreshSize();
 w.__BASAIR_P189_NATIVE_TOOLS__={version:189,step:sizeStep,open:openNativeTools,select:choosePrint,refresh:refreshSize,
   status:function(){return{active:running(),busy:working,zoom:Number(get('readerZoom','1'))||1,lastPrint:lastPrint,changes:changes,lastError:lastError,portraitPinch:!!portraitPinch,portraitCommits:portraitCommits,portraitScale:Math.round((fixedZoom>1?fixedZoom:currentSize())*100),fixedSheet:fixedZoom>1,fixedRange:fixedScroll?[fixedScroll.scrollWidth-fixedScroll.clientWidth,fixedScroll.scrollHeight-fixedScroll.clientHeight]:null,portraitAnchor:portraitAnchor}}};
})(window,document);
