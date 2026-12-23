/* Page-time target for ordinary reciters; only the audible media clock drives follow.
 * Keep each transport and its verified clock; adjust playback rate only. */
((w,d)=>{
 'use strict';
 const name='__BASAIR_P371_AUDIO_PAGE_TIME__';
 if(w[name])return;
 const key='basair:tilawa:audio-page-pacing:v1';
 const MIN=.5,MAX=1.75;
 // V180_AUDIO_PACKS is scoped inside the APK's V180 closure, not window.
 // Its exported packUrl silently falls back to Alafasy for unknown keys,
 // so accept only the exact ordinary keys authored in that transport.
 const ordinaryPacks=new Set(['alafasy','husary','minshawy','abdulbasit','sudais','maher','shuraym']);
 const hasPagePack=k=>ordinaryPacks.has(k)&&typeof w.__BASAIR_V180_TEST__?.packUrl==='function';
 const E=id=>d.getElementById(id);
 let mode='target',lease=null,busy=false,last='',timer=0,pageClock=null,probe=null,attempt=null,plan=null;
 const wholePageDurations=new Map(); let clock=null,observedRate=null,mismatch=0,rateWrites=0;
 const cacheKey=(p,k)=>k+':'+p;
 const isPage=p=>Number.isInteger(p)&&p>=1&&p<=604;
 function selectedPage(){const p=Number(E('readerPageInput')?.value||w.currentPage);return isPage(p)?p:0}
 // Only the actual complete-page recording belongs in this cache.
 // An exact sum of separate clips may use different pauses/encoding.
 function exactTimeline(s,k,p){
  const t=s?.rasterTimeline;
  return Number(s?.rasterTimelinePage)===p&&t?.key===k+':'+p&&t.exact>0&&t.estimated===0&&Number(t.total)>0?t:null;
 }
 function rememberDuration(p,k,n){if(!Number.isFinite(n)||n<=0)return;const key=cacheKey(p,k);if(wholePageDurations.size>=24&&!wholePageDurations.has(key))wholePageDurations.delete(wholePageDurations.keys().next().value);wholePageDurations.set(key,n)}
 try{if(w.localStorage.getItem(key)==='voice')mode='voice'}catch(_){}
 const state=()=>w.__BASAIR_B345_SEQUENCE__?.state;
 function transport(){
  const s=state();
  if(s?.running&&s.mode==='audio')return {el:E('tilawaAudio'),s,route:'native'};
  if(d.body?.getAttribute('data-p212-tajwid-running')==='1'){
   const t=w.__BASAIR_P212_TAJWID_STATIC_FOLLOW__?.status?.();
   if(t?.running&&t.mode==='audio')return {el:E('p212DedicatedPageAudio'),s:t,route:'colored'};
  }
  return {el:E('tilawaAudio'),s:null,route:null};
 }
 function specialClock(s,a){
  const p=Number(s.page),kind=s.specialReciter;
  if(kind==='minshawy_teacher'){
   const t=s.specialTeacherPage;
   if(Number(t?.page)!==p||t.url!==a.currentSrc||!(a.duration>0))return null;
   return {natural:Number(a.duration),position:Number(a.currentTime)||0};
  }
  if(kind==='arkani'){
   const plan=s.specialPlan,seg=plan?.segments?.[s.specialSegmentIndex];
   if(Number(plan?.page)!==p||!seg||!Number.isFinite(seg.start)||!Number.isFinite(seg.end)||
      !(seg.end>seg.start)||!(seg.base>=0)||!(plan.total>=seg.base+seg.end-seg.start-.01))return null;
   let url;try{url=w.__BASAIR_SPECIAL_RECITER_R62__?.arkaniTrackUrl?.(seg.s)}catch(_){}
   if(url!==a.currentSrc||!(a.duration>0)||seg.end>a.duration+.15)return null;
   return {natural:Number(plan.total),position:seg.base+limit(Number(a.currentTime)-seg.start,0,seg.end-seg.start)};
  }
  return null;
 }
 const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
 function read(n,k,fallback){
  let v=Number(E(n)?.value);
  if(!(v>0)){try{v=Number(w.localStorage.getItem(k))}catch(_){}}
  return Number.isFinite(v)&&v>0?v:fallback;
 }
 function readerKey(){try{return E('sequenceReciterV17')?.value||w.localStorage.getItem('v170Reciter')||'alafasy'}catch(_){return 'alafasy'}}
 function stopProbe(){
  const q=probe;probe=null;
  if(!q)return;
  w.clearTimeout(q.timer);
  q.el.onloadedmetadata=q.el.ondurationchange=q.el.onerror=null;
  q.el.removeAttribute('src');
  try{q.el.load()}catch(_){}
 }
 function resolvePageDuration(){
  const s=state(),p=Number(s?.page),g=s?.generation,k=readerKey();
  const eligible=mode==='target'&&s?.running&&!s.paused&&s.mode==='audio'&&!s.specialReciter&&
    (s.exactAyahAudio||s.rasterExactFollow)&&Number(s.audioPage)===p&&p>=1&&p<=604;
  const same=q=>q&&q.p===p&&q.g===g&&q.k===k;
  if(!eligible||!same(probe))stopProbe();
  if(!eligible||probe||(preflight?.p===p&&preflight?.k===k)||(same(attempt)&&(attempt.n>=2||performance.now()<attempt.next))||
     (pageClock?.page===p&&pageClock.generation===g&&pageClock.reciter===k)||view().natural>0)return;
  const api=w.__BASAIR_V180_TEST__;
  if(!api||!hasPagePack(k))return;
  attempt={p,g,k,n:same(attempt)?attempt.n+1:1,next:performance.now()+1600};
  const el=d.createElement('audio'),q={p,g,k,el,timer:0};probe=q;
  const settle=ok=>{
   if(probe!==q)return;
   const duration=Number(el.duration),live=state();
   stopProbe();
   if(ok&&Number.isFinite(duration)&&duration>0&&live?.running&&live.mode==='audio'&&
       Number(live.page)===p&&live.generation===g&&readerKey()===k&&mode==='target'&&
       (live.exactAyahAudio||live.rasterExactFollow)){pageClock={page:p,generation:g,reciter:k,duration};rememberDuration(p,k,duration)}
   else if(same(attempt))attempt.next=performance.now()+1600;
   reconcile();
  };
  el.preload='metadata';el.setAttribute('playsinline','');
  el.onloadedmetadata=()=>settle(Number(el.duration)>0&&Number.isFinite(el.duration));
  el.ondurationchange=()=>{if(Number.isFinite(el.duration)&&el.duration>0)settle(true)};
  el.onerror=()=>settle(false);
  q.timer=w.setTimeout(()=>settle(false),8500);
  const fetchMetadata=local=>{
   if(probe!==q)return;
   let url;try{url=local||api.packUrl?.(k,p)}catch(_){}
   if(typeof url!=='string'||!(/^(blob:|https:\/\/)/.test(url))){settle(false);return}
   try{el.src=url;el.load()}catch(_){settle(false)}
  };
  try{
   const cached=api.peek?.(p,k);
   if(cached)fetchMetadata(cached);
   else Promise.race([Promise.resolve(api.warm?.(p,k)).catch(()=>null),
    new Promise(resolve=>w.setTimeout(()=>resolve(null),700))]).then(fetchMetadata);
  }catch(_){fetchMetadata(null)}
 }
 // Pre-read the actual whole-page metadata while the follow settings are
 // open (before a selected-ayah playback needs it). Never fabricate a
 // duration or download a different reciter.
 let preflight=null,previewAttempt=null;
 function cancelPreflight(){
  const q=preflight;preflight=null;if(!q)return;
  w.clearTimeout(q.timer);q.el.onloadedmetadata=q.el.ondurationchange=q.el.onerror=null;
  q.el.removeAttribute('src');try{q.el.load()}catch(_){}
 }
 function primePageDuration(){
  if(mode!=='target')return;
  const p=selectedPage(),k=readerKey();
  if(!isPage(p))return;
  if(preflight&&(preflight.p!==p||preflight.k!==k))cancelPreflight();
  if(wholePageDurations.has(cacheKey(p,k))||preflight?.p===p&&preflight.k===k||
     previewAttempt?.p===p&&previewAttempt.k===k&&performance.now()<previewAttempt.until)return;
  if(!hasPagePack(k))return;
  const api=w.__BASAIR_V180_TEST__;if(!api)return;
  // Read the cached pack first, including a cold downloaded pack restored
  // from IndexedDB. Remote metadata is only the bounded fallback.
  cancelPreflight();
  const el=d.createElement('audio'),q={p,k,el,timer:0};preflight=q;
  previewAttempt={p,k,until:performance.now()+12000};
  function finish(ok){
   if(preflight!==q)return;const n=Number(el.duration);
   cancelPreflight();if(ok&&Number.isFinite(n)&&n>0){rememberDuration(p,k,n);reconcile()}
  }
  el.preload='metadata';el.setAttribute('playsinline','');
  el.onloadedmetadata=()=>finish(true);el.ondurationchange=()=>{if(Number.isFinite(el.duration)&&el.duration>0)finish(true)};el.onerror=()=>finish(false);
  q.timer=w.setTimeout(()=>finish(false),6500);
  const source=local=>{
   if(preflight!==q)return;
   let url;try{url=local||api.packUrl?.(k,p)}catch(_){}
   if(typeof url!=='string'||!(/^(blob:|https:\/\/)/.test(url))){finish(false);return}
   try{el.src=url;el.load()}catch(_){finish(false)}
  };
  try{
   const cached=api.peek?.(p,k);
   if(cached)source(cached);
   else Promise.race([Promise.resolve(api.warm?.(p,k)).catch(()=>null),new Promise(resolve=>w.setTimeout(()=>resolve(null),700))]).then(source);
  }catch(_){source(null)}
 }
 const wantedMs=()=>{
  const canonical=Number(w.__BASAIR_P401_SILENT_RATE__?.status()?.rate);
  const rate=canonical>0?canonical:read('sequenceSpeedV10','v170Speed',.5);
  // The rounded options 0.33 and 8.57 represent 3 min and 7 s.
  return rate===.33?180000:rate===8.57?7000:60000/rate;
 };
 const voice=()=>limit(read('sequenceAudioRateV174','v174AudioRate',1),.75,1.75);
 function view(a){
  const {s,el,route}=transport(),requestedMs=wantedMs();a=a||el;
  if(!s||!a||a!==el)return {requestedMs,reason:'not-playing',natural:0};
  const loading={requestedMs,reason:'loading',natural:0};
  if(a.readyState<1||!a.currentSrc||a.currentSrc!==a.src)return loading;
  if(route==='colored'){
   const src=s.sources?.[s.sourceIndex-1],natural=Number(a.duration);
   if(s.pending||src!==a.currentSrc||!Number.isFinite(natural)||!(natural>0))return loading;
   return {requestedMs,reason:null,natural,position:Number(a.currentTime)||0,route};
  }
  const page=Number(s.page), generation=s.generation, reciter=readerKey();
  if(pageClock&&(pageClock.generation!==generation||pageClock.page!==page||pageClock.reciter!==reciter))pageClock=null;
  if(Number(s.audioPage)!==page||s.audioEnding)return loading;
  if(s.specialReciter){
   const v=specialClock(s,a);
   if(v&&Number.isFinite(v.natural)&&v.natural>0)return {requestedMs,reason:null,...v,route:s.specialReciter};
   return {requestedMs,reason:['arkani','minshawy_teacher'].includes(s.specialReciter)?'loading':'special-reciter',natural:0};
  }
  const exact=s.exactAyahAudio||s.rasterExactFollow;
  if(exact){
   const timeline=exactTimeline(s,reciter,page),verified=Number(timeline?.total)||0;
   const natural=verified||pageClock?.duration||wholePageDurations.get(cacheKey(page,reciter));
   if(!Number.isFinite(natural)||!(natural>0))return {requestedMs,reason:probe?'loading':'verse-clip',natural:0};
   const row=verified&&timeline.items?.find(x=>Number(x.s)===s.exactAyahSurah&&Number(x.a)===s.exactAyah);
   return {requestedMs,reason:null,natural,route:'ayah',approximate:!verified,
     position:row?row.start+limit((Number(a.currentTime)||0)/a.duration,0,1)*row.duration:null};
  }
  const natural=Number(a.duration);
  if(!Number.isFinite(natural)||!(natural>0))return loading;
  pageClock={page,generation,reciter,duration:natural};
  // Only the page route and a confirmed timeline supply a whole-page clock.
  if(!s.exactAyahAudio&&!s.rasterExactFollow)rememberDuration(page,reciter,natural);
  return {requestedMs,reason:null,natural,position:Number(a.currentTime)||0,route:'page'};
 }
 // Lock the verified whole-page duration for the session/page/reciter.
 // A source or ayah change must not temporarily restore legacy playback speed.
 function planKey(){
  const {s,route,el}=transport();
  // A manual retarget can restart a generation while the page and reciter
  // stay unchanged. The page plan must not revert to a per-ayah rate.
  return s&&el?[Number(s.page),readerKey(),s.specialReciter||''].join('|'):null;
 }
 function pace(a,t=view(a)){
  const k=planKey();if(!k){plan=null;return null}
  if(plan?.key!==k)plan=null;
  if(!plan&&!t.reason&&Number.isFinite(t.natural)&&t.natural>0)
   plan={key:k,natural:t.natural,route:t.route,approximate:!!t.approximate};
  if(!plan){const {s}=transport(),p=Number(s?.page),reciter=readerKey(),timeline=!s?.specialReciter&&exactTimeline(s,reciter,p);
   const known=Number(timeline?.total)||(!s?.specialReciter&&wholePageDurations.get(cacheKey(p,reciter)));
   if(known>0)plan={key:k,natural:known,route:timeline?'ayah':'cached-page',approximate:!timeline};}
  // Promote an estimate only when the real route supplies authoritative
  // whole-page or exact-clip metadata. A same-page retarget must not drop
  // the old rate while the new media element is loading.
  if(plan&&!t.reason&&Number.isFinite(t.natural)&&t.natural>0&&!t.approximate&&
      (plan.approximate||plan.route!==t.route)){
   plan={key:k,natural:t.natural,route:t.route,approximate:false};
  }
  if(!plan)return null;
  return limit(plan.natural*1000/t.requestedMs,MIN,MAX);
 }
 function applyRate(a,rate,base,defaultBase,force=false){
  // Write the underlying media accessors, not our own interceptors.
  // Some WebViews reset the decoder on play or a source replacement.
  base=base||accessor(a,'playbackRate');defaultBase=defaultBase||accessor(a,'defaultPlaybackRate');
  // Native Android/WebView may reset pitch or rate on source replacement.
  try{if('preservesPitch' in a)a.preservesPitch=true;if('webkitPreservesPitch' in a)a.webkitPreservesPitch=true}catch(_){}
  if(defaultBase&&(force||Math.abs(defaultBase.get.call(a)-rate)>.0001))defaultBase.set.call(a,rate);
  if(base&&(force||Math.abs(base.get.call(a)-rate)>.0001)){base.set.call(a,rate);rateWrites++}
 }
 function observeClock(a,desired){
  if(!a||!(desired>0)||a.paused||a.seeking||a.readyState<3||!a.currentSrc){clock=null;return}
  const key=planKey()+'|'+a.currentSrc,now=performance.now(),position=Number(a.currentTime);
  if(!clock||clock.key!==key||Math.abs(clock.desired-desired)>.003){clock={key,now,position,desired};observedRate=null;mismatch=0;return}
  const dt=(now-clock.now)/1000,delta=position-clock.position;
  if(dt<1.35)return;
  clock={key,now,position,desired};
  if(dt>6||delta<0||delta/dt>MAX*1.8||delta<.02){observedRate=null;mismatch=0;return}
  observedRate=delta/dt;
  if(Math.abs(observedRate-desired)>Math.max(.1,desired*.2))mismatch++;else mismatch=0;
  if(mismatch>=2){
   // A reading of playbackRate alone is not proof of audible speed.
   // Retry the decoder parameters when the actual media clock diverges.
   applyRate(a,desired,lease?.el===a?lease.base:null,lease?.el===a?lease.defaultBase:null,true);
  }
 }
 function status(){
  const {s,el:a}=transport(),q=view(a),requestedMs=q.requestedMs,selected=selectedPage();
  const preview=!s&&mode==='target',k=readerKey(),known=preview&&wholePageDurations.get(cacheKey(selected,k));
  const desired=mode==='target'?(preview?(known>0?limit(known*1000/requestedMs,MIN,MAX):null):pace(a,q)):null;
  const natural=preview?Number(known)||0:plan?.natural||q.natural;
  const nativeRate=Number(a?.playbackRate)||voice(),measured=Number.isFinite(observedRate)&&observedRate>0?observedRate:null;
  const actualRate=preview?null:nativeRate,clockMismatch=mismatch>=2;
  const active=!preview&&mode==='target'&&desired!==null&&!clockMismatch&&Math.abs(nativeRate-desired)<.003;
  const plannedMs=natural>0&&desired>0?natural*1000/desired:null;
  const effectiveMs=natural>0&&!preview&&actualRate>0?natural*1000/(clockMismatch&&measured?measured:actualRate):null;
  const needed=natural>0?natural*1000/requestedMs:0;
  return {mode,active,preview,ready:desired!==null,requestedMs,plannedMs,effectiveMs,actualRate,targetRate:desired,
   observedRate:preview?null:measured,clockMismatch,rateWrites,approximate:!!(q.approximate||plan?.approximate),route:q.route||null,
   remainingSeconds:Number.isFinite(q.position)&&natural>0&&!preview?Math.max(0,Math.ceil((natural-q.position)/(clockMismatch&&measured?measured:nativeRate))):null,
   minMs:natural>0?natural*1000/MAX:null,maxMs:natural>0?natural*1000/MIN:null,
   limited:desired!==null&&(needed<MIN-1e-3||needed>MAX+1e-3),
   reason:mode==='target'&&clockMismatch?'clock-mismatch':preview?(known>0?null:preflight?.p===selected&&preflight.k===k?'loading':'not-ready'):
     desired!==null&&!q.reason&&!active?'unsupported':q.reason};
 }
 function emit(){
  if(busy)return;busy=true;
  queueMicrotask(()=>{
   busy=false;const q=status(),k=JSON.stringify(q);
   if(last!==k){last=k;d.dispatchEvent(new CustomEvent('basair:p371-audio-page-time',{detail:q}))}
  });
 }
 function drop(){
  const q=lease;lease=null;
  if(!q)return;
  for(const [key,own,installed] of [['playbackRate',q.own,q.set],['defaultPlaybackRate',q.ownDefault,q.setDefault]]){
   if(Object.getOwnPropertyDescriptor(q.el,key)?.set!==installed)continue;
   if(own)Object.defineProperty(q.el,key,own);else delete q.el[key];
  }
  if(q.el.play===q.play){if(q.ownPlay)Object.defineProperty(q.el,'play',q.ownPlay);else delete q.el.play}
 }
 function accessor(el,key='playbackRate'){
  for(let p=Object.getPrototypeOf(el);p;p=Object.getPrototypeOf(p)){
   const r=Object.getOwnPropertyDescriptor(p,key);
   if(typeof r?.get==='function'&&typeof r.set==='function')return r;
  }
 }
 function attach(){
  const el=transport().el;
  if(mode!=='target'||!el){drop();return}
  if(lease?.el===el&&Object.getOwnPropertyDescriptor(el,'playbackRate')?.set===lease.set&&
     Object.getOwnPropertyDescriptor(el,'defaultPlaybackRate')?.set===lease.setDefault)return;
  drop();
  const own=Object.getOwnPropertyDescriptor(el,'playbackRate'),ownDefault=Object.getOwnPropertyDescriptor(el,'defaultPlaybackRate');
  if(own?.configurable===false||ownDefault?.configurable===false)return;
  const base=accessor(el),defaultBase=accessor(el,'defaultPlaybackRate');
  if(!base||!defaultBase)return;
  const ownPlay=Object.getOwnPropertyDescriptor(el,'play'),originalPlay=el.play;
  const q={el,base,defaultBase,own,ownDefault,ownPlay,
    get(){return base.get.call(this)},getDefault(){return defaultBase.get.call(this)},
    set(v){
     if(this!==el||lease!==q||mode!=='target')return base.set.call(this,v);
     const desired=pace(el);
     if(desired===null)return base.set.call(el,v);
     applyRate(el,desired,base,defaultBase);emit();
    },
    setDefault(v){
     if(this!==el||lease!==q||mode!=='target')return defaultBase.set.call(this,v);
     const desired=pace(el);
     if(desired===null)return defaultBase.set.call(el,v);
     applyRate(el,desired,base,defaultBase);emit();
    },
    play(...args){
     if(this===el&&lease===q&&mode==='target'){const target=pace(el);if(target!==null)applyRate(el,target,base,defaultBase,true)}
     const result=originalPlay.apply(this,args);
     if(this===el&&result?.then)result.then(()=>reconcile(),()=>{});
     return result;
    }};
  try{
   Object.defineProperty(el,'playbackRate',{get:q.get,set:q.set,configurable:true,enumerable:!!base.enumerable});
   Object.defineProperty(el,'defaultPlaybackRate',{get:q.getDefault,set:q.setDefault,configurable:true,enumerable:!!defaultBase.enumerable});
   lease=q;
   if(typeof originalPlay==='function'&&ownPlay?.configurable!==false)
     Object.defineProperty(el,'play',{value:q.play,configurable:true,writable:true});
  }catch(_){if(lease===q)drop();else {if(own)Object.defineProperty(el,'playbackRate',own);else delete el.playbackRate}}
 }
 function reconcile(){
  attach();resolvePageDuration();
  const el=transport().el,v=view(el);
  if(mode==='target'&&el){
   const desired=pace(el,v);
   if(desired!==null)try{const q=lease?.el===el?lease:null;applyRate(el,desired,q?.base,q?.defaultBase);observeClock(el,desired)}catch(_){}
   else{clock=null;observedRate=null;mismatch=0}
  }
  if(!transport().s){plan=null;clock=null;observedRate=null;mismatch=0}
  // If the follow sheet was opened by any legitimate UI entry (including
  // the landscape toolbar), prepare its exact recording metadata.
  if(mode==='target'&&!transport().s&&E('sequenceSheetV10')?.getAttribute('aria-hidden')==='false')primePageDuration();
  emit();
 }
 function setMode(next){
  if(next!=='voice'&&next!=='target')return false;
  const cur=transport(),a=cur.el,was=mode==='target';mode=next;
  try{w.localStorage.setItem(key,next)}catch(_){}
  if(next==='voice'){plan=null;clock=null;observedRate=null;mismatch=0;stopProbe();cancelPreflight()}
  attach();
  if(next==='target'){previewAttempt=null;primePageDuration()}
  const s=cur.s;
  if(a&&s?.running&&s.mode==='audio'&&(was||next==='target')){
   try{a.defaultPlaybackRate=voice();a.playbackRate=voice()}catch(_){}
  }
  emit();return true;
 }
 const pageControls=['sequenceSpeedV10','v180ReaderSpeed','pageSpeed','overlayPageSpeed'];
 function settings(e){
  const el=e.target;
  if(el?.id==='sequenceReciterV17'){queueMicrotask(primePageDuration);return;}
  if(pageControls.includes(el?.id)){
   if(el.tagName==='SELECT'&&Number.isFinite(Number(el.value))&&Number(el.value)>0){
    // Let P370 and legacy control handlers first reconcile the selected value.
    queueMicrotask(()=>{if(mode!=='target')setMode('target');else reconcile();primePageDuration()});
   }else queueMicrotask(reconcile);
   return;
  }
  if(['sequenceAudioRateV174','v180ReaderAudioRate'].includes(el?.id))queueMicrotask(reconcile);
 }
 const primeFromInput=e=>{if(e.target?.closest?.('#dockSequence,#sequenceAudioV10'))queueMicrotask(primePageDuration)};
 d.addEventListener('pointerdown',primeFromInput,true);d.addEventListener('click',primeFromInput,true);
 for(const n of ['change','input'])d.addEventListener(n,settings,true);
 for(const n of ['loadstart','loadedmetadata','durationchange','canplay','play','playing','emptied','ended','pause','ratechange','seeked','timeupdate'])
  d.addEventListener(n,e=>{if(e.target.id==='tilawaAudio'||e.target.id==='p212DedicatedPageAudio'){if(['loadstart','emptied','seeking','seeked','pause','ended'].includes(n)){clock=null;observedRate=null;mismatch=0}reconcile()}},true);
 function pulse(){reconcile();timer=w.setTimeout(pulse,400)}
 w.addEventListener('pagehide',()=>{w.clearTimeout(timer);stopProbe();cancelPreflight();drop()});
 w.addEventListener('pageshow',e=>{if(e.persisted){w.clearTimeout(timer);pulse()}});
 w[name]=Object.freeze({status,setMode,primePageDuration,minRate:MIN,maxRate:MAX});
 pulse();
})(window,document);
