/* Page-time target for ordinary reciters; only the audible media clock drives follow.
 * Keep each transport and its verified clock; adjust playback rate only. */
((w,d)=>{
 'use strict';
 const name='__BASAIR_P371_AUDIO_PAGE_TIME__';
 if(w[name])return;
 const key='basair:tilawa:audio-page-pacing:v1';
 const MIN=.5,MAX=1.75;
 const E=id=>d.getElementById(id);
 let mode='target',lease=null,busy=false,last='',timer=0,pageClock=null,probe=null,attempt=null,plan=null;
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
  if(!eligible||probe||(same(attempt)&&(attempt.n>=2||performance.now()<attempt.next))||
     (pageClock?.page===p&&pageClock.generation===g&&pageClock.reciter===k)||view().natural>0)return;
  const api=w.__BASAIR_V180_TEST__;
  if(!api||!w.V180_AUDIO_PACKS||!Object.hasOwn(w.V180_AUDIO_PACKS,k))return;
  attempt={p,g,k,n:same(attempt)?attempt.n+1:1,next:performance.now()+1600};
  const el=d.createElement('audio'),q={p,g,k,el,timer:0};probe=q;
  const settle=ok=>{
   if(probe!==q)return;
   const duration=Number(el.duration),live=state();
   stopProbe();
   if(ok&&Number.isFinite(duration)&&duration>0&&live?.running&&live.mode==='audio'&&
       Number(live.page)===p&&live.generation===g&&readerKey()===k&&mode==='target'&&
       (live.exactAyahAudio||live.rasterExactFollow))pageClock={page:p,generation:g,reciter:k,duration};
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
 const wantedMs=()=>{
  const canonical=Number(w.__BASAIR_P401_SILENT_RATE__?.status()?.rate);
  return 60000/(canonical>0?canonical:read('sequenceSpeedV10','v170Speed',.5));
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
   const timeline=s.rasterTimeline;
   const verified=Number(s.rasterTimelinePage)===page&&timeline?.key===reciter+':'+page&&timeline.exact>0&&timeline.estimated===0?Number(timeline.total):0;
   const natural=verified||pageClock?.duration;
   if(!Number.isFinite(natural)||!(natural>0))return {requestedMs,reason:probe?'loading':'verse-clip',natural:0};
   const row=verified&&timeline.items?.find(x=>Number(x.s)===s.exactAyahSurah&&Number(x.a)===s.exactAyah);
   return {requestedMs,reason:null,natural,route:'ayah',approximate:!verified,
     position:row?row.start+limit((Number(a.currentTime)||0)/a.duration,0,1)*row.duration:null};
  }
  const natural=Number(a.duration);
  if(!Number.isFinite(natural)||!(natural>0))return loading;
  pageClock={page,generation,reciter,duration:natural};
  return {requestedMs,reason:null,natural,position:Number(a.currentTime)||0,route:'page'};
 }
 // Lock the verified whole-page duration for the session/page/reciter.
 // A source or ayah change must not temporarily restore legacy playback speed.
 function planKey(){
  const {s,route,el}=transport();
  return s&&el?[route,Number(s.page),s.generation??'',readerKey(),s.specialReciter||''].join('|'):null;
 }
 function pace(a,t=view(a)){
  const k=planKey();if(!k){plan=null;return null}
  if(plan?.key!==k)plan=null;
  if(!plan&&!t.reason&&Number.isFinite(t.natural)&&t.natural>0)
   plan={key:k,natural:t.natural,route:t.route};
  if(!plan)return null;
  return limit(plan.natural*1000/t.requestedMs,MIN,MAX);
 }
 function applyRate(a,rate,base){
  // Changing src resets playbackRate to defaultPlaybackRate on WebView.
  // Keep both aligned, even in the emptied/loadstart gap between ayahs.
  if(Math.abs(Number(a.defaultPlaybackRate)-rate)>.0001)a.defaultPlaybackRate=rate;
  if(Math.abs(base.get.call(a)-rate)>.0001)base.set.call(a,rate);
 }
 function status(){
  const a=transport().el,q=view(a),owned=lease?.el===a&&Object.getOwnPropertyDescriptor(a,'playbackRate')?.set===lease?.set;
  const desired=pace(a,q), natural=plan?.natural||q.natural;
  const actualRate=Number(a?.playbackRate)||voice(),effectiveMs=natural>0?natural*1000/actualRate:null;
  const active=mode==='target'&&desired!==null&&Math.abs(actualRate-desired)<.003;
  const needed=natural>0?natural*1000/q.requestedMs:0;
  return {mode,active,requestedMs:q.requestedMs,effectiveMs,actualRate,
   approximate:!!q.approximate, route:q.route||null, remainingSeconds:Number.isFinite(q.position)&&natural>0?Math.max(0,Math.ceil((natural-q.position)/actualRate)):null, minMs:natural>0?natural*1000/MAX:null,maxMs:natural>0?natural*1000/MIN:null,
   limited:active&&(needed<MIN-1e-3||needed>MAX+1e-3),
   reason:q.reason||(mode==='target'&&!active?'unsupported':null)};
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
  if(q&&Object.getOwnPropertyDescriptor(q.el,'playbackRate')?.set===q.set)delete q.el.playbackRate;
 }
 function accessor(el){
  for(let p=Object.getPrototypeOf(el);p;p=Object.getPrototypeOf(p)){
   const r=Object.getOwnPropertyDescriptor(p,'playbackRate');
   if(typeof r?.get==='function'&&typeof r.set==='function')return r;
  }
 }
 function attach(){
  const el=transport().el;
  if(mode!=='target'||!el){drop();return}
  if(lease?.el===el&&Object.getOwnPropertyDescriptor(el,'playbackRate')?.set===lease.set)return;
  drop();if(Object.hasOwn(el,'playbackRate'))return;
  const base=accessor(el);if(!base)return;
  const q={el,base,get(){return base.get.call(this)},set(v){
   if(this!==el||lease!==q||mode!=='target')return base.set.call(this,v);
   const desired=pace(el);
   if(desired===null)return base.set.call(el,v);
   applyRate(el,desired,base);
   emit();
  }};
  try{Object.defineProperty(el,'playbackRate',{get:q.get,set:q.set,configurable:true,enumerable:!!base.enumerable});lease=q}catch(_){}
 }
 function reconcile(){
  attach();resolvePageDuration();
  const el=transport().el,v=view(el);
  if(mode==='target'&&el){
   const desired=pace(el,v);
   if(desired!==null)try{const base=lease?.el===el?lease.base:accessor(el);if(base)applyRate(el,desired,base)}catch(_){}
  }
  else if(!transport().s)plan=null;
  emit();
 }
 function setMode(next){
  if(next!=='voice'&&next!=='target')return false;
  const cur=transport(),a=cur.el,was=mode==='target';mode=next;
  try{w.localStorage.setItem(key,next)}catch(_){}
  if(next==='voice')plan=null;
  attach();
  const s=cur.s;
  if(a&&s?.running&&s.mode==='audio'&&(was||next==='target')){
   try{a.defaultPlaybackRate=voice();a.playbackRate=voice()}catch(_){}
  }
  emit();return true;
 }
 const pageControls=['sequenceSpeedV10','v180ReaderSpeed','pageSpeed','overlayPageSpeed'];
 function settings(e){
  const el=e.target;
  if(pageControls.includes(el?.id)){
   if(el.tagName==='SELECT'&&Number.isFinite(Number(el.value))&&Number(el.value)>0){
    // Let P370 and legacy control handlers first reconcile the selected value.
    queueMicrotask(()=>{if(mode!=='target')setMode('target');else reconcile()});
   }else queueMicrotask(reconcile);
   return;
  }
  if(['sequenceAudioRateV174','v180ReaderAudioRate'].includes(el?.id))queueMicrotask(reconcile);
 }
 for(const n of ['change','input'])d.addEventListener(n,settings,true);
 for(const n of ['loadstart','loadedmetadata','durationchange','canplay','play','playing','emptied','ended','pause','ratechange'])
  d.addEventListener(n,e=>{if(e.target.id==='tilawaAudio'||e.target.id==='p212DedicatedPageAudio')reconcile()},true);
 function pulse(){reconcile();timer=w.setTimeout(pulse,400)}
 w.addEventListener('pagehide',()=>{w.clearTimeout(timer);stopProbe();drop()});
 w.addEventListener('pageshow',e=>{if(e.persisted){w.clearTimeout(timer);pulse()}});
 w[name]=Object.freeze({status,setMode,minRate:MIN,maxRate:MAX});
 pulse();
})(window,document);
