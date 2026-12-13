/* Send in-reader page-index requests through the existing B345 page/audio owner. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P353_INDEX__)return;
const E=id=>d.getElementById(id), metrics={jumps:0,busy:0,retained:0,staticFallback:0};
let turn=null;
const raster=()=>w.__BASAIR_PRINT_ZOOM_FOLLOW_R51__;
function paintedRaster(p){
 const el=E('printEditionViewport')?.querySelector('.localPageStage>img[data-mushaf-page="'+p+'"]');
 return !!(el?.complete&&el.naturalWidth>0&&el.getBoundingClientRect().height>1);
}
function waitRaster(page,s){
 const q=turn;
 return new Promise(resolve=>{
  function tick(){
   if(q!==turn||!s.running||s.page!==page||s.generation!==q.generation||s.scaleMode!=='zoom'){resolve(false);return}
   if(paintedRaster(page)){resolve(true);return}
   if(performance.now()>q.until-8000){resolve(false);return}
   w.setTimeout(tick,55);
  }
  tick();
 });
}
function bindRaster(){
 const api=raster(),orig=api?.prepare;
 if(typeof orig!=='function'||api.__p353Index)return;
 api.prepare=function(page,progress,token,s){
  const own=turn&&turn.page===Number(page)&&s?.generation===turn.generation&&s.surfaceKind==='raster-print-zoom';
  const outcome=orig.apply(this,arguments);
  if(!own)return outcome;
  return Promise.resolve(outcome).then(ok=>ok&&paintedRaster(page)?true:waitRaster(page,s));
 };
 api.__p353Index=true;
}
function closeSheet(){
 try{if(typeof w.closeNavSheet==='function') w.closeNavSheet();}catch(_){}
 E('navSheet')?.classList.remove('open','p180-page-active');
 try{if(typeof w.closeReaderOverlay==='function') w.closeReaderOverlay();}catch(_){}
}
function retireExact(s,a){
 const slots={ended:'exactEndedHandler',playing:'exactPlayingHandler',canplay:'exactCanPlayHandler'};
 for(const [name,key] of Object.entries(slots)){
  if(typeof s[key]==='function')a?.removeEventListener(name,s[key]);
  s[key]=null;
 }
 if(s.exactStartWatch)w.clearTimeout(s.exactStartWatch);
 s.exactStartWatch=0;s.exactPlaybackToken++;
 s.exactAyahAudio=false;s.exactAyahSurah=0;s.exactAyah=0;s.exactAyahPage=0;
 s.exactAyahStart=0;s.exactAyahEnd=0;s.exactAudioSources=[];s.exactAudioSourceIndex=0;
}
function placeDigital(s,page){
 if(!d.body.classList.contains('stableDigital'))return true;
 const zoom=s.scaleMode==='zoom', h=zoom?E('b274LargeTextHost'):E('b345NormalStack');
 const viewport=zoom&&h?.dataset.b345ScrollOwner==='host'?h:E('mushafReader');
 const ready=zoom?'':'[data-b345-ready="1"]';
 const card=h?.querySelector('[data-b345-page="'+page+'"]'+ready);
 if(!viewport||!card||!card.isConnected)return false;
 const v=viewport.getBoundingClientRect(),b=card.getBoundingClientRect(),mid=v.top+v.height*.5;
 if(b.height<2||v.height<2)return false;
 if(b.top<mid&&b.bottom>mid)return true;
 // Backwards movement for a deliberate index request is not a playback
 // rebound. Use the existing manual-scroll bypass once for this placement.
 const hold=s.userScrolling;s.userScrolling=true;
 try{viewport.scrollTop=Math.max(0,viewport.scrollTop+b.top-v.top-viewport.clientTop)}
 finally{s.userScrolling=hold}
 const next=card.getBoundingClientRect();return next.top<mid&&next.bottom>mid;
}
function settle(c,s,a,page,g){
 const match=()=>turn?.generation===g&&turn?.page===page;
 const end=()=>{
  if(!match())return;
  if(!s.running||s.generation!==g||s.page!==page||s.audioPage===page&&!s.audioEnding&&a&&!a.paused&&placeDigital(s,page)){
   turn=null;return;
  }
  if(performance.now()<turn.until){w.setTimeout(end,80);return}
  turn=null;
  // A missing page bundle must not leave an active follow session with stale
  // audio referring to a different page.
  metrics.staticFallback++;c.stop();
  try{w.openPage?.(page)}catch(_){}
 };
 w.setTimeout(end,80);
}
w.addEventListener('click',e=>{
 const b=e.target?.closest?.('#navSheet.open #navList button[data-navpage]');
 const reader=E('mushafReader'),c=w.__BASAIR_B345_SEQUENCE__,s=c?.state,a=E('tilawaAudio');
 if(!b||!reader?.classList.contains('active')||!s?.running||s.mode!=='audio')return;
 // A different engine owns independent coloured-print follow.
 if(w.__BASAIR_P212_TAJWID_STATIC_FOLLOW__?.status()?.running)return;
 const page=Number(b.dataset.navpage);
 if(!Number.isInteger(page)||page<1||page>604)return;
 if(e.cancelable)e.preventDefault();
 e.stopImmediatePropagation();
 if(s.surfaceBusy||s.normalTransitionPending||turn&&turn.generation===s.generation){
  metrics.busy++;return
 }
 closeSheet();
 if(page===s.page){metrics.retained++;return}
 if(s.paused||typeof c._test?.jumpToPage!=='function'){
  // The native paused transport cannot switch a loaded source safely.
  // Navigate in normal reading mode without starting or reviving old sound.
  metrics.staticFallback++;c.stop();w.openPage?.(page);return;
 }
 const generation=s.generation;
 if(s.exactAyahAudio)retireExact(s,a);
 try{a?.pause();}catch(_){}
 s.audioEnding=true;s.audioPlaying=false;
 turn={page,generation,until:performance.now()+15000};
 metrics.jumps++;
 bindRaster();
 try{c._test.jumpToPage(page,'manual-page-index');settle(c,s,a,page,generation)}
 catch(_){turn=null;metrics.staticFallback++;c.stop();w.openPage?.(page)}
},true);
w.__BASAIR_P353_INDEX__=Object.freeze({status:()=>({...metrics,turn:turn?.page||null})});
})(window,document);
