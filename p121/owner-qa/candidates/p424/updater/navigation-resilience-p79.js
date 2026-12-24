/* BASAIR P84 — native+gesture Back prioritizes real clean-home overlay history, then section layers. */
(function(g){'use strict';
 if(g.__BASAIR_NAV_P79__)return;
 var D=g.document, running=false,lastAt=0,log=[],viewStack=[],lastView='',edgeStart=null;
 function E(id){return D.getElementById(id)}
 function screen(){var n=D.querySelector('.view.active');return n&&n.id||'home'}
 function activeHifz(){try{var a=g.__BASAIR_HIFZ_STEP100__,b=g.__BASAIR_HIFZ_STEP90__,c=g.__BASAIR_HIFZ_STEP25_UI__;return !!((a&&a.state&&a.state().active)||(b&&b.active&&b.active())||(c&&c.state&&c.state().active)||(D.body&&(/\bh25-hifz\b|\bh90-review\b|\bh100-teacher\b|\bh24-hifz\b/.test(D.body.className))))}catch(_){return false}}
 function visible(el){if(!el)return false;try{var c=g.getComputedStyle(el);return c.display!=='none'&&c.visibility!=='hidden'&&c.opacity!=='0'&&!!el.getClientRects().length}catch(_){return false}}
 var layers=[
  ['v115MoreSheet','show'],['v114TemplateSheet','show'],['v114PaletteSheet','show'],['v114ViewSheet','show'],
  ['v114ShortcutSheet','show'],['v110SettingsSheet','show'],['v110NoticeSheet','show'],['v111UiFontSheet','show'],
  ['v111MarksSheet','show'],['v112LibrarySheet','show'],['h14DownloadsSheet','h18Open'],
  ['v194T109Search','show'],['v194T107LibraryCenter','show'],['v194T103Library','show'],['v194T5Compare','show'],
  ['v194T4Search','show'],['v194T4Sheet','show'],['quranSearchSheet','open'],['fontSheet','open'],
  ['navSheet','open'],['textSelectSheet','open'],['readerMoreSheet','open'],['sequenceSheetV10','open'],
  ['ayahSideRail','open'],['ayahSideRail','show'],['readerOverlay','open'],['sheet','open'],
  ['h25SessionSheet','open'],['h72Sheet','show'],['h46Report','open'],['v183Diag','show'],
  ['b265Panel','show'],['b265ExportSheet','open'],['b271TopicEditorSheet','open']
 ];
 function genericLayer(){
  try{var nodes=D.querySelectorAll('dialog[open],[role="dialog"][open],.modal.show,.sheet.show,.drawer.show,.overlay.show');
   for(var j=nodes.length-1;j>=0;j--)if(visible(nodes[j]))return nodes[j];
  }catch(_){}return null;
 }
 function layer(){if(visible(E('basairUniversalP121Dialog')))return 'basairUniversalP121Dialog';for(var i=0;i<layers.length;i++){var e=E(layers[i][0]);if(e&&e.classList.contains(layers[i][1])&&visible(e))return layers[i][0]}
  var o=genericLayer();return o?(o.id||'__generic__'):'';
 }
 function easy(){return !!(D.body&&D.body.classList.contains('basair-easy-ui')&&screen()==='mushafReader')}
 function cleanHome(){try{return g.__BASAIR_HOME_CLEAN_V1__||null}catch(_){return null}}
 function cleanHomeState(){
  var h=screen()==='home'?cleanHome():null;
  if(!h)return null;
  try{
   var o=typeof h.overlayState==='function'?h.overlayState():null;
   if(o&&o.visible)return {kind:'history',api:h,state:o};
   var t=typeof h.transientState==='function'?h.transientState():null;
   if(t&&t.visible)return {kind:'transient',api:h,state:t};
  }catch(_){}
  return null;
 }
 // Home V1 Clean is an independent body-level portal; its sheets use [hidden],
 // not .show/.open.  Never delegate their Back to legacy window.basairBack.
 function cleanHomeBack(source){
  var s=cleanHomeState();if(!s)return false;
  try{
   if(s.kind==='history'){
    if(s.state.closing){record(source,'home-history-closing');return true}
    if(typeof s.api.overlayBack==='function'){
     s.api.overlayBack();record(source,'home-history-one-level');return true;
    }
   }
   if(s.kind==='transient'&&typeof s.api.transientBack==='function'){
    if(s.api.transientBack()!==false){record(source,'home-transient-closed');return true}
   }
  }catch(_){record(source,'home-back-error')}
  return false;
 }
 function historyMode(){try{return String(g.readerMode||'')+':'+String(g.history.state&&g.history.state.basairLayer||'')}catch(_){return ''}}
 function signature(){var ts='';try{var c=D.querySelector('.view.active #continuousReading');ts=c&&visible(c)?'continuous':''}catch(_){};
  var h='';try{var x=g.__BASAIR_HOME_CLEAN_V1__,z=x&&x.transientState&&x.transientState();h=z&&z.visible?'home-modal':''}catch(_){}
  var overlay='';try{var o=g.__BASAIR_HOME_CLEAN_V1__&&g.__BASAIR_HOME_CLEAN_V1__.overlayState&&g.__BASAIR_HOME_CLEAN_V1__.overlayState();overlay=o&&o.visible?'overlay:'+String(o.depth||1):''}catch(_){}
  return [screen(),layer(),easy()?'easy':'',activeHifz()?'hifz-active':'',historyMode(),ts,h,overlay].join('|')}
 function trackView(){var v=screen();if(!v||v===lastView)return;lastView=v;
  if(!viewStack.length||v==='home')viewStack=['home'];
  if(v!=='home'&&viewStack[viewStack.length-1]!==v){var i=viewStack.lastIndexOf(v);
   if(i>=0)viewStack=viewStack.slice(0,i+1);else viewStack.push(v);
  }
  if(viewStack.length>24)viewStack=viewStack.slice(-24);
 }
 function previous(){trackView();return viewStack.length>1?viewStack[viewStack.length-2]:''}
 function returnToPrevious(){var p=previous(),view=screen();
  if(p==='home'&&view!=='home')return call('openHome');
  if(p==='tilawaIndex'&&view!=='tilawaIndex')return call('openTilawaIndex');
  if(p==='tafsirIndex'&&view!=='tafsirIndex')return call('openTafsirIndex');
  return false;
 }
 function record(source,outcome){log.push({source:source,result:outcome,view:screen(),time:Date.now()});if(log.length>80)log.shift()}
 function call(name){try{var fn=g[name];if(typeof fn==='function'){fn();return true}}catch(_){}return false}
 function click(id){var n=E(id);if(!n||typeof n.click!=='function')return false;try{n.click();return true}catch(_){return false}}
 function closeLayer(id){var node=id==='__generic__'?genericLayer():E(id);if(!node)return false;
  try{
   var closers={quranSearchSheet:'closeQuranSearch',fontSheet:'closeFontSheet',navSheet:'closeNavSheet',
    textSelectSheet:'closeTextSelect',readerOverlay:'closeReaderOverlay',ayahSideRail:'closeSideRailV098'};
   if(closers[id]&&call(closers[id]))return true;
   if(id==='sheet'&&click('closeSheet'))return true;
   if(id==='v194T107LibraryCenter'){var ta=g.__BASAIR_TAFSIR_STEP107__;if(ta&&typeof ta.closeLibrary==='function'){ta.closeLibrary();return true}}
   var b=node.querySelector('button[data-close],button[aria-label="إغلاق"],button[title="إغلاق"],.modal-close,.sheet-close');
   if(b){b.click();return true}
   if(node.tagName==='DIALOG'&&typeof node.close==='function'){node.close();return true}
   node.classList.remove('open','show','h18Open');node.removeAttribute('open');node.setAttribute('aria-hidden','true');return true;
  }catch(_){return false}
 }
 function returnEasy(){if(click('easyUiHome'))return true;try{var x=g.__BASAIR_EASY_UI_V3__;if(x&&typeof x.showHome==='function'){x.showHome();return true}}catch(_){}return false}
 function fallback(from){
  if(easy()&&returnEasy()){record(from,'easy-exit');return}
  var l=layer();if(l&&closeLayer(l)){record(from,'layer-closed-'+l);return}
  var view=screen();
  try{
   // Hifz can run inside mushafReader; its owner must win over Tilawa.
   if(activeHifz()){
    try{var hx=g.__BASAIR_HIFZ_STEP39_SAFE__;if(hx&&typeof hx.toHub==='function'){hx.toHub();record(from,'hifz-session-to-hub');return}}catch(_){}
    record(from,'hifz-owner-unavailable');return;
   }
   if(view==='quranLibrary'&&click('bqlBack')){record(from,'library-back');return}
   if(view==='mushafReader'){
    if(E('continuousReading')&&visible(E('continuousReading'))&&call('returnToPageMode')){record(from,'reader-page-mode');return}
    call('stopSequence');
    if(call('openTilawaIndex')){record(from,'tilawa-index');return}
   }
   if(view==='tafsirReader'&&call('openTafsirIndex')){record(from,'tafsir-index');return}
   // P80 previously returned here without doing anything in the Hifz hub.
   // Only after the owner had time to respond, fall back to the section-level
   // exit already provided by the app. Active Hifz sessions use their own
   // documented exit-to-hub API and are never torn down by a generic show().
   if(view==='h24Hub'||view==='hifz'){
    if(activeHifz()){try{var hs=g.__BASAIR_HIFZ_STEP39_SAFE__;if(hs&&typeof hs.toHub==='function'){hs.toHub();record(from,'hifz-owner-to-hub');return}}catch(_){}}
    if(call('openHome')){record(from,'hifz-hub-to-home');return}
    var home=D.querySelector('[data-nav="home"]');if(home&&home.click){home.click();record(from,'hifz-nav-home');return}
   }
   if(activeHifz()){
    try{var hp=g.__BASAIR_HIFZ_STEP39_SAFE__;if(hp&&typeof hp.toHub==='function'){hp.toHub();record(from,'hifz-session-to-hub');return}}catch(_){}
    record(from,'hifz-owner-unavailable');return;
   }
   if(view!=='home'&&returnToPrevious()){record(from,'previous-section');return}
   if(view!=='home'&&call('openHome')){record(from,'home');return}
  }catch(_){record(from,'fallback-exception')}
  record(from,'already-home');try{if(typeof g.toast==='function')g.toast('أنت في الصفحة الرئيسية')}catch(_){}
 }
 function back(source){
  source=source||'gesture';var now=Date.now();
  // Native Back + history sentinel may both arrive for one physical gesture.
  if(running||now-lastAt<330){record(source,'duplicate-suppressed');return false}
  running=true;lastAt=now;
  // P424: the signed comprehensive update center is the topmost modal.
  // Native Back must close it once, not leave a reading section underneath.
  if(visible(E('basairUniversalP121Dialog'))&&closeLayer('basairUniversalP121Dialog')){
   record(source,'universal-updates-closed');running=false;return false;
  }
  var before=signature(),handledImmediately=false,legacyError=false;
  if(easy()){
   if(!returnEasy())fallback(source);record(source,'easy-exit');running=false;return false;
  }
  // Home Clean overlays own their own browser-history stack; bypass the
  // legacy homepage handlers, which otherwise swallow Back on the HOME view.
  if(cleanHomeBack(source)){running=false;trackView();return false}
  // Library's private navigation is a separate stack. Invoke its Back once
  // and do not fire a timeout fallback that would skip a library level.
  if(screen()==='quranLibrary'&&click('bqlBack')){
   record(source,'library-owner');running=false;return false;
  }
  // On a Hifz hub, no session is active; the section's own Home transition
  // is the next and only level. Do not call global nested Back wrappers that
  // can swallow the event while leaving the hub unchanged.
  if((screen()==='h24Hub'||screen()==='hifz')&&!activeHifz()&&!layer()){
   fallback(source);running=false;trackView();return false;
  }
  try{var handler=g.basairBack;
   if(typeof handler==='function'&&handler!==back)handler();else legacyError=true;
  }catch(_){legacyError=true}
  handledImmediately=signature()!==before;
  // Give async owner handlers their own transition, then recover only if
  // there was no observable change. This avoids two Back actions per tap.
  g.setTimeout(function(){
   try{if(!handledImmediately&&signature()===before)fallback(source);
    else record(source,'handled-by-owner');
   }catch(_){record(source,'verification-error')}
   running=false;trackView();
  },460);
  if(legacyError)record(source,'legacy-handler-unavailable');
  return false;
 }
 // P83: preserve native Back and the Quran page-flip gesture.  Gesture
 // priority: visible modal sheet > ordinary section > reader page gestures.
 // Reader CONTENT never receives the app-specific swipe-back gesture;
 // reader overlays (index/search/settings/ayah sheets) do.
 function readerOwnsHorizontalSwipe(){
  try{return screen()==='mushafReader'||!!(D.body&&D.body.classList.contains('reader-active')&&E('mushafReader')&&E('mushafReader').classList.contains('active'))}
  catch(_){return screen()==='mushafReader'}
 }
 function foregroundLayer(){
  var update=E('basairUniversalP121Dialog');
  if(update&&visible(update))return {name:'basairUniversalP121Dialog',node:update};
  // Real home navigation is presented in a body portal, outside .view.
  // Give its topmost dialog priority over legacy sheets still in the DOM.
  if(screen()==='home'){
   var s=cleanHomeState();
   if(s){
    var ids=s.kind==='history'?['bqMoreCenter','bqNoticesSheet']:['bqPlanSheet','bqTemplateSheet'];
    for(var i=0;i<ids.length;i++){
     var n=E(ids[i]);if(n&&!n.hidden&&visible(n))return {name:ids[i],node:n};
    }
   }
  }
  var name=layer(); if(!name)return null;
  var node=name==='__generic__'?genericLayer():E(name);
  return node&&visible(node)?{name:name,node:node}:null;
 }
 function scopeFor(target){
  var top=foregroundLayer();
  if(top){
   // Do not turn a swipe on the Quran underneath a floating panel into Back.
   // The overlay's shade and its panel are both valid gesture surfaces.
   if(target&&top.node.contains&&!top.node.contains(target))return null;
   return {kind:'sheet',id:top.name,node:top.node};
  }
  if(readerOwnsHorizontalSwipe())return null;
  return {kind:'section',id:screen(),node:null};
 }
 function edgeAllowed(target){
  try{
   if(!target||!target.closest)return true;
   if(target.closest('input,textarea,select,[contenteditable="true"],[role="slider"],.no-back-gesture'))return false;
   // Horizontal carousels and sliders have priority over app Back.
   for(var p=target,depth=0;p&&p!==D.body&&depth<10;p=p.parentElement,depth++){
    var c=g.getComputedStyle(p),ox=c&&c.overflowX;
    if((ox==='auto'||ox==='scroll')&&p.scrollWidth>p.clientWidth+12)return false;
   }
  }catch(_){}
  return true;
 }
 function onTouchStart(ev){
  edgeStart=null;
  if(!ev.touches||ev.touches.length!==1||!edgeAllowed(ev.target))return;
  var scope=scopeFor(ev.target);if(!scope)return;
  var t=ev.touches[0],w=g.innerWidth||D.documentElement.clientWidth||393;
  // Use a slightly larger safe inner-edge band for sheets; the outermost
  // few pixels may belong to Android system navigation, not WebView.
  var band=scope.kind==='sheet'?Math.min(76,Math.max(48,Math.round(w*0.18))):Math.min(68,Math.max(40,Math.round(w*0.14)));
  if(t.clientX>band&&t.clientX<w-band)return;
  var h=g.innerHeight||D.documentElement.clientHeight||800;
  if(t.clientY<50||t.clientY>h-(scope.kind==='sheet'?28:64))return;
  edgeStart={x:t.clientX,y:t.clientY,side:t.clientX<=band?'left':'right',time:Date.now(),view:screen(),identifier:t.identifier,kind:scope.kind,layerId:scope.id};
 }
 function onTouchMove(ev){
  if(!edgeStart)return;
  if(!ev.touches||ev.touches.length!==1){edgeStart=null;return}
  var t=ev.touches[0],dx=t.clientX-edgeStart.x,dy=t.clientY-edgeStart.y;
  // Never cancel the ordinary vertical scroll, even inside a sheet.
  if(Math.abs(dy)>33&&Math.abs(dy)>Math.abs(dx)*0.85)edgeStart=null;
 }
 function onTouchEnd(ev){
  var st=edgeStart;edgeStart=null;
  if(!st||!ev.changedTouches||ev.changedTouches.length!==1||screen()!==st.view)return;
  var top=foregroundLayer();
  // Changing the overlay while touching must NEVER trigger an extra Back.
  if(st.kind==='sheet'&&(!top||top.name!==st.layerId))return;
  if(st.kind==='section'&&(top||readerOwnsHorizontalSwipe()))return;
  var t=ev.changedTouches[0],dx=t.clientX-st.x,dy=t.clientY-st.y;
  if(Date.now()-st.time>1350||Math.abs(dx)<72||Math.abs(dy)>Math.max(30,Math.abs(dx)*0.38))return;
  if(st.side==='left'&&dx<=0||st.side==='right'&&dx>=0)return;
  // Once a valid Back swipe is detected, prevent its trailing click.
  if(ev.cancelable)ev.preventDefault();
  back('edge-'+st.side+(st.kind==='sheet'?'-sheet':''));
 }
 function install(){
  // Remove P79/P80 visual controls, including any style left from a previous
  // soft WebView navigation. No additional UI, width or header height.
  var old=E('bqP79Back');if(old)old.remove();
  var css=E('bqP80BackStyle');if(css)css.remove();
  trackView();
  D.querySelectorAll('.view').forEach(function(v){new MutationObserver(function(){trackView()}).observe(v,{attributes:true,attributeFilter:['class']})});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'||e.key==='BrowserBack'){e.preventDefault();e.stopImmediatePropagation();back('keyboard')}},true);
  D.addEventListener('touchstart',onTouchStart,{capture:true,passive:true});
  D.addEventListener('touchend',onTouchEnd,{capture:true,passive:false});
  D.addEventListener('touchmove',onTouchMove,{capture:true,passive:true});
  D.addEventListener('touchcancel',function(){edgeStart=null},true);
 }
 var api=Object.freeze({version:'P84.1',back:back,trace:function(){return log.slice()},stack:function(){trackView();return viewStack.slice()},gestures:'section-and-overlay-edge-inward',gestureAvailable:function(){return !!scopeFor(null)},gestureScope:function(){var x=foregroundLayer();return x?'sheet:'+x.name:(readerOwnsHorizontalSwipe()?'reader-native-back-only':'section:'+screen())}});
 g.__BASAIR_NAV_P79__=api;
 // Called by MainActivity through window.bqNativeBack; this is a stable
 // explicit native bridge even if later scripts replace window.basairBack.
 g.bqNativeBack=function(){return back('android-hardware')};
 if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',install,{once:true});else install();
})(window);
