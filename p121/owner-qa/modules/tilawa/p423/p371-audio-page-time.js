/* P423: source-verified page-time authority with actual WebView clock.
 * No media accessor/play override, no synthetic clock, no skipped audio. */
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
 let mode='target',busy=false,last='',timer=0,pageClock=null,probe=null,attempt=null,plan=null;
 const wholePageDurations=new Map(); let clock=null,observedRate=null,mismatch=0,rateWrites=0,lastRepair=0,continuity=null,nextWarm='';
 const cacheKey=(p,k)=>k+':'+p;
 const diagnosticKey='basair:tilawa:audio-diagnostic:v1';
 let samples=0,repairKey='',repairs=0,decoderRejected=false,lastAudio=null,lastAuditAt=0,trace=[],applying=false,mediaCommit='';
 try{const q=JSON.parse(w.localStorage.getItem(diagnosticKey)||'null');if(q?.version===1){lastAudio=q.lastAudio||null;trace=Array.isArray(q.trace)?q.trace.slice(-24):[]}}catch(_){}
 function saved(k){try{return w.localStorage.getItem(k)}catch(_){return null}}
 function resetClock(full=false){clock=null;observedRate=null;mismatch=0;samples=0;if(full){repairKey='';repairs=0;decoderRejected=false;lastRepair=0}}
 function finite(x){return x!=null&&Number.isFinite(Number(x))?Number(x):null}
 function selectedControls(){
  const o={canonical:w.__BASAIR_P401_SILENT_RATE__?.status?.()?.rate??null,savedPageRate:saved('basair:tilawa:page-rate:v2'),legacyPageRate:saved('v170Speed'),savedVoice:saved('v174AudioRate')};
  for(const id of ['sequenceSpeedV10','v180ReaderSpeed','pageSpeed','overlayPageSpeed','sequenceAudioRateV174','v180ReaderAudioRate'])o[id]=E(id)?.value??null;
  return o;
 }
 function sourceLabel(a,s){
  const src=a?.currentSrc||a?.src||'';
  if(!src)return 'none';
  if(src.startsWith('blob:')){
   try{if(w.__BASAIR_V180_TEST__?.peek?.(Number(s?.page),readerKey())===src)return 'local-page-pack'}catch(_){}
   return s?.exactAyahAudio?'local-ayah-clip':'local-media';
  }
  if(src.startsWith('https://'))try{return new URL(src).pathname.split('/').filter(Boolean).slice(-3).join('/').slice(0,110)}catch(_){}
  return 'device-media';
 }
 function diagnosticState(){
  const {s,el:a,route}=transport(),owned=!!s;
  const audible=!!a&&!a.paused&&!a.ended&&!!(a.currentSrc||a.src),q=owned?view(a):null;
  const intended=mode==='target'&&owned&&!s.specialReciter?targetFor(a):null;
  const naturalMs=plan?.natural>0?Math.round(plan.natural*1000):q?.natural>0?Math.round(q.natural*1000):null;
  const needed=naturalMs>0?naturalMs/wantedMs():null;
  return {time:Date.now(),mode,transport:route||(audible?'unowned-reader-audio':'none'),
   legacyMode:String(w.__BASAIR_R106_AUDIO_QA__?.state?.()?.engine||w.sequenceMode||'').slice(0,36),legacyPlaying:!!w.__BASAIR_R106_AUDIO_QA__?.state?.()?.running,b345Running:!!state()?.running,
   media:a?.id||null,page:Number(s?.page)||selectedPage(),audioPage:Number(s?.audioPage)||null,
   ayah:Number(s?.exactAyah)||null,surah:Number(s?.exactAyahSurah)||null,special:s?.specialReciter||null,
   reciter:readerKey(),source:sourceLabel(a,s),controls:selectedControls(),requestedMs:wantedMs(),
   naturalMs,neededRate:needed,plannedMs:naturalMs>0&&intended>0?naturalMs/intended:null,limited:intended>0&&needed>0&&(needed<MIN||needed>MAX),
   targetRate:intended,propertyRate:finite(a?.playbackRate),defaultRate:finite(a?.defaultPlaybackRate),
   stateRate:finite(s?.audioPlaybackRate),observedRate,measurementSamples:samples,mismatches:mismatch,
   repairAttempts:repairs,decoderRejected,mediaTime:finite(a?.currentTime),mediaDuration:finite(a?.duration),
   readyState:finite(a?.readyState),paused:!!a?.paused,seeking:!!a?.seeking,
   pitch:typeof a?.preservesPitch==='boolean'?a.preservesPitch:null,
   verification:decoderRejected?'decoder-mismatch':!owned&&audible?'unowned':(mismatch>=2?'clock-mismatch':
    samples>0&&observedRate!=null?'measured':audible?'measuring':owned?'waiting':'idle')};
 }
 function audit(event,force=false){
  const q=diagnosticState(),now=performance.now();if(!force&&now-lastAuditAt<2500)return;
  if(q.transport==='none')return;lastAuditAt=now;
  lastAudio={...q,event};trace.push({event,time:q.time,mode:q.mode,transport:q.transport,page:q.page,ayah:q.ayah,reciter:q.reciter,source:q.source,targetRate:q.targetRate,propertyRate:q.propertyRate,observedRate:q.observedRate,verification:q.verification});
  if(trace.length>24)trace.shift();
  try{w.localStorage.setItem(diagnosticKey,JSON.stringify({version:1,lastAudio,trace}))}catch(_){}
 }
 function diagnostics(){return {current:diagnosticState(),lastAudio,trace:trace.slice()}}

 const isPage=p=>Number.isInteger(p)&&p>=1&&p<=604;
 // A source assignment can precede a WebView metadata event by a full task.
 // Only the real source owned by the current transport is authoritative.
 function sameSource(a,b){if(!a||!b)return false;try{return new URL(a,d.baseURI).href===new URL(b,d.baseURI).href}catch(_){return a===b}}
 function matchedSource(s,a,route){
  if(!a?.currentSrc||!sameSource(a.currentSrc,a.src)||a.readyState<1)return null;
  if(route==='native'){
   const exact=!!(s.exactAyahAudio||s.rasterExactFollow),list=exact?s.exactAudioSources:s.audioSources,idx=Number(exact?s.exactAudioSourceIndex:s.audioSourceIndex);
   if(!Array.isArray(list)||!Number.isInteger(idx)||idx<1||!sameSource(a.currentSrc,list[idx-1]))return null;
  }else if(route==='colored'&&!sameSource(a.currentSrc,s.sources?.[s.sourceIndex-1]))return null;
  else if(route==='legacy-page'&&s.source&&!sameSource(a.currentSrc,s.source))return null;
  return a.currentSrc;
 }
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
  // The old V173 page follow is still a real entry point on older
  // navigation flows. Recognize only its authored whole-page transport;
  // never retime unrelated Hifz, selected-verse, teacher or player audio.
  const a=E('tilawaAudio'),old=w.__BASAIR_R106_AUDIO_QA__?.state?.(),p=Number(old?.audioPage);
  if(old?.running===true&&old.engine==='audioPage'&&isPage(p)&&d.body?.classList.contains('reader-active')&&!d.body.matches('.h25-hifz,.h90-review,.h100-teacher')){
   return {el:a,s:{running:true,mode:'audio',page:p,audioPage:p,generation:old.audioSession,
    paused:!!a?.paused,source:old.source,progress:a?.duration>0?Number(a.currentTime)/a.duration:0},route:'legacy-page'};
  }
  // A player audible in the reader without a recognized follow owner is
  // diagnosed, not controlled. Prefer the real active reader media.
  const other=d.body?.classList.contains('reader-active')?[...d.querySelectorAll('audio')].find(x=>!x.paused&&!x.ended&&!!x.currentSrc):null;
  return {el:a&&!a.paused&&!a.ended?a:other||a,s:null,route:null};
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
 function primePageDuration(pageOverride){
  if(mode!=='target')return;
  const p=isPage(pageOverride)?pageOverride:selectedPage(),k=readerKey();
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
  if(s.specialReciter)return {requestedMs,reason:'special-reciter',natural:0};
  const loading={requestedMs,reason:'loading',natural:0};
  const source=matchedSource(s,a,route);if(!source)return loading;
  if(route==='colored'){
   const natural=Number(a.duration);
   if(s.pending||!Number.isFinite(natural)||!(natural>0))return loading;
   return {requestedMs,reason:null,natural,position:Number(a.currentTime)||0,route,source};
  }
  if(route==='legacy-page'){
   const natural=Number(a.duration),p=Number(s.page);
   if(!isPage(p)||!Number.isFinite(natural)||!(natural>0))return loading;
   rememberDuration(p,readerKey(),natural);
   return {requestedMs,reason:null,natural,position:Number(a.currentTime)||0,route,source};
  }
  const page=Number(s.page), generation=s.generation, reciter=readerKey();
  if(pageClock&&(pageClock.generation!==generation||pageClock.page!==page||pageClock.reciter!==reciter))pageClock=null;
  // audioEnding is a controller transition flag, NOT a media readiness flag.
  // The verified source may already have metadata before play() resolves.
  // Waiting on audioEnding on Android permits an audible wrong-rate prefix.
  if(Number(s.audioPage)!==page)return loading;
  const exact=s.exactAyahAudio||s.rasterExactFollow;
  if(exact){
   const timeline=exactTimeline(s,reciter,page),verified=Number(timeline?.total)||0;
   const natural=verified||pageClock?.duration||wholePageDurations.get(cacheKey(page,reciter));
   if(!Number.isFinite(natural)||!(natural>0))return {requestedMs,reason:probe?'loading':'verse-clip',natural:0};
   const row=verified&&timeline.items?.find(x=>Number(x.s)===s.exactAyahSurah&&Number(x.a)===s.exactAyah);
   return {requestedMs,reason:null,natural,route:'ayah',source,approximate:!verified,
     position:row?row.start+limit((Number(a.currentTime)||0)/a.duration,0,1)*row.duration:null};
  }
  const natural=Number(a.duration);
  if(!Number.isFinite(natural)||!(natural>0))return loading;
  pageClock={page,generation,reciter,duration:natural};
  // Only the page route and a confirmed timeline supply a whole-page clock.
  if(!s.exactAyahAudio&&!s.rasterExactFollow)rememberDuration(page,reciter,natural);
  return {requestedMs,reason:null,natural,position:Number(a.currentTime)||0,route:'page',source};
 }
 // Lock the verified whole-page duration for the session/page/reciter.
 // A source or ayah change must not temporarily restore legacy playback speed.
 function planKey(){
  const {s,route,el}=transport();
  // A manual retarget can restart a generation while the page and reciter
  // stay unchanged. The page plan must not revert to a per-ayah rate.
  return s&&el?[route,Number(s.page),readerKey(),s.specialReciter||''].join('|'):null;
 }
 function pace(a,t=view(a)){
  const {s}=transport(),k=planKey();if(!k||s?.specialReciter){plan=null;return null}
  if(plan?.key!==k)plan=null;
  if(!plan&&!t.reason&&Number.isFinite(t.natural)&&t.natural>0)
   plan={key:k,natural:t.natural,route:t.route,source:t.source,approximate:!!t.approximate};
  if(!plan){const {s}=transport(),p=Number(s?.page),reciter=readerKey(),timeline=!s?.specialReciter&&exactTimeline(s,reciter,p);
   const known=Number(timeline?.total)||(!s?.specialReciter&&wholePageDurations.get(cacheKey(p,reciter)));
   if(known>0)plan={key:k,natural:known,route:timeline?'ayah':'cached-page',approximate:!timeline};}
  // Promote an estimate only when the real route supplies authoritative
  // whole-page or exact-clip metadata. A same-page retarget must not drop
  // the old rate while the new media element is loading.
  if(plan&&!t.reason&&Number.isFinite(t.natural)&&t.natural>0&&!t.approximate&&
      (plan.approximate||plan.route!==t.route||Math.abs(plan.natural-t.natural)>.025)){
   // Different verified alternatives can include different pauses. Replace
   // cached/probed duration with the recording actually being decoded.
   plan={key:k,natural:t.natural,route:t.route,source:t.source,approximate:false};
  }
  if(!plan)return null;
  const chosen=limit(plan.natural*1000/t.requestedMs,MIN,MAX),page=Number(s?.page);
  if(isPage(page))continuity={page,reciter:readerKey(),requestedMs:t.requestedMs,rate:chosen};
  return chosen;
 }
 // The sole rate selector shared by the original native reader and colored route.
 function isFollowMedia(a){const {s,el}=transport();return !!s&&!!a&&a===el}
 function owns(a){const {s}=transport();return mode==='target'&&isFollowMedia(a)&&!s.specialReciter}
 function targetFor(a){
  const {s}=transport();
  if(!owns(a))return null;
  const verified=pace(a);if(verified!==null)return verified;
  const q=continuity,p=Number(s.page);return q&&q.reciter===readerKey()&&q.requestedMs===wantedMs()&&(p===q.page||p===q.page+1)?q.rate:null;
 }
 function applyRate(a,fallback,force=false){
  if(!a)return null;
  if(applying)return Number(a.playbackRate)||null;
  const target=targetFor(a),rate=target??Number(fallback);
  if(!Number.isFinite(rate)||rate<=0)return null;
  applying=true;
  try{
   try{if('preservesPitch' in a&&a.preservesPitch!==true)a.preservesPitch=true;if('webkitPreservesPitch' in a&&a.webkitPreservesPitch!==true)a.webkitPreservesPitch=true}catch(_){}
   try{if(force||Math.abs(Number(a.defaultPlaybackRate)-rate)>.0001)a.defaultPlaybackRate=rate}catch(_){}
   try{if(force||Math.abs(Number(a.playbackRate)-rate)>.0001){a.playbackRate=rate;rateWrites++}}catch(_){}
  }finally{applying=false}
  return Number(a.playbackRate)||rate;
 }
 function commitAtMediaEvent(a,event){
  if(!owns(a))return;
  const {s,route}=transport(),src=matchedSource(s,a,route),rate=targetFor(a);
  if(!src||!(rate>0))return;
  const token=[planKey(),src,s.generation??'',s.exactPlaybackToken??'',rate.toFixed(6),event].join('|');
  // Android can reset its playback parameters on native decoder start even
  // while the JS property still reports the desired number. Recommit once
  // per metadata/start edge, never on every timeupdate or animation frame.
  if(mediaCommit===token)return;
  mediaCommit=token;applyRate(a,rate,true);
 }
 function repairDecoder(a,desired){
  if(!owns(a)||a.paused||a.seeking||a.readyState<3)return;
  // A repeated identical value is a native no-op on affected WebViews.
  // Send one bounded nearby speed (never a 1x pulse), then the real rate
  // through the same playbackRate API used by the proven manual control.
  // No pause, seek, reload, clock invention or skipped phonemes.
  const nudge=desired>.53?Math.max(MIN,desired-.02):Math.min(MAX,desired+.02);
  applying=true;try{a.playbackRate=nudge;rateWrites++}catch(_){}finally{applying=false}
  applyRate(a,desired,true);
 }
 function effectiveTargetMs(a){
  const target=targetFor(a);return target>0&&plan?.natural>0?plan.natural*1000/target:null;
 }
 function observeClock(a,desired,repairAllowed){
  if(!a||!(desired>0)||a.paused||a.seeking||a.readyState<3||!a.currentSrc){clock=null;return}
  const key=[mode,planKey(),a.id,a.currentSrc,desired.toFixed(5)].join('|'),now=performance.now(),position=Number(a.currentTime);
  if(repairKey!==key){repairKey=key;repairs=0;decoderRejected=false;lastRepair=0}
  if(!clock||clock.key!==key){clock={key,now,position};observedRate=null;mismatch=0;samples=0;return}
  const dt=(now-clock.now)/1000,delta=position-clock.position;
  if(dt<1.35)return;
  clock={key,now,position};
  // Seeking and source-change events reset the sample. A forward rate
  // larger than 1.75 is precisely what this device diagnostic must see.
  if(dt>8||delta<0||!Number.isFinite(delta)||delta/dt>16){observedRate=null;mismatch=0;samples=0;return}
  observedRate=delta/dt;samples++;
  if(Math.abs(observedRate-desired)>Math.max(.08,desired*.17))mismatch++;else{mismatch=0;decoderRejected=false}
  if(mismatch>=2&&repairAllowed){
   if(repairs===0){
    // One bounded retry only; keep the measured failure visible if the
    // Android decoder ignores the property. Never force a 1x pulse.
    repairs=1;lastRepair=now;mismatch=0;repairDecoder(a,desired);audit('decoder-retry',true);
   }else if(now-lastRepair>=2300&&!decoderRejected){decoderRejected=true;audit('decoder-mismatch',true)}
  }
  audit('media-sample');
 }
 function status(){
  const {s,el:a}=transport(),q=view(a),requestedMs=q.requestedMs,selected=selectedPage();
  const unowned=!s&&!!a&&!a.paused&&!a.ended&&!!a.currentSrc,preview=!s&&mode==='target'&&!unowned,k=readerKey(),known=preview&&wholePageDurations.get(cacheKey(selected,k));
  const desired=mode==='target'?(preview?(known>0?limit(known*1000/requestedMs,MIN,MAX):null):pace(a,q)):null;
  const natural=preview?Number(known)||0:plan?.natural||q.natural;
  const nativeRate=Number(a?.playbackRate)||voice(),measured=Number.isFinite(observedRate)&&observedRate>0?observedRate:null;
  const actualRate=preview?null:nativeRate,clockMismatch=mismatch>=2;
  const verification=decoderRejected?'decoder-mismatch':clockMismatch?'clock-mismatch':observedRate!=null&&samples>0?'measured':'measuring';
  const active=!preview&&mode==='target'&&owns(a)&&!a.paused&&!a.seeking&&a.readyState>=3&&desired!==null&&!clockMismatch&&!decoderRejected&&observedRate!=null&&Math.abs(observedRate-desired)<=Math.max(.08,desired*.17)&&Math.abs(nativeRate-desired)<.003;
  const plannedMs=natural>0&&desired>0?natural*1000/desired:null;
  const effectiveMs=natural>0&&!preview&&actualRate>0?natural*1000/(measured||actualRate):null;
  const needed=natural>0?natural*1000/requestedMs:0;
  return {mode,active,preview,unowned,ready:desired!==null,requestedMs,plannedMs,effectiveMs,actualRate,targetRate:desired,naturalMs:natural>0?natural*1000:null,verification,measurementSamples:samples,decoderRejected,
   observedRate:preview?null:measured,clockMismatch,rateWrites,approximate:!!(q.approximate||plan?.approximate),route:q.route||null,
   remainingSeconds:Number.isFinite(q.position)&&natural>0&&!preview?Math.max(0,Math.ceil((natural-q.position)/(clockMismatch&&measured?measured:nativeRate))):null,
   minMs:natural>0?natural*1000/MAX:null,maxMs:natural>0?natural*1000/MIN:null,
   limited:desired!==null&&(needed<MIN-1e-3||needed>MAX+1e-3),
   reason:unowned?'unowned-reader-audio':mode==='target'&&decoderRejected?'decoder-mismatch':mode==='target'&&clockMismatch?'clock-mismatch':preview?(['arkani','minshawy_teacher'].includes(k)?'special-reciter':known>0?null:preflight?.p===selected&&preflight.k===k?'loading':'not-ready'):
     desired!==null&&!q.reason&&!active?(a?.paused?'paused':a?.readyState<3?'loading':observedRate==null?'measuring':'clock-mismatch'):q.reason};
 }
 function emit(){
  if(busy)return;busy=true;
  queueMicrotask(()=>{
   busy=false;const q=status(),k=JSON.stringify(q);
   if(last!==k){last=k;d.dispatchEvent(new CustomEvent('basair:p371-audio-page-time',{detail:q}))}
  });
 }
 function reconcile(){
  if(applying)return;
  resolvePageDuration();
  const {el,s}=transport(),v=view(el);
  if(s&&el){
   if(owns(el)){
    const desired=pace(el,v),chosen=targetFor(el);
    if(chosen!==null)try{applyRate(el,chosen);observeClock(el,desired??chosen,desired!==null)}catch(_){}
    else resetClock(true);
    const next=Number(s.page)+1;
    if(desired!==null&&!s.paused&&Number(s.progress)>=.45&&isPage(next)&&!wholePageDurations.has(cacheKey(next,readerKey()))&&(!preflight||preflight.p===next)){nextWarm=cacheKey(next,readerKey());primePageDuration(next)}
   }else if(mode==='voice'||s.specialReciter){
    // Observational comparison only: the established voice route retains
    // its own playback controls, without any automatic repair or write.
    observeClock(el,Number(el.playbackRate)||voice(),false);
   }
  }else{
   plan=null;continuity=null;nextWarm='';
   if(el&&!el.paused&&!el.ended&&el.currentSrc){observeClock(el,Number(el.playbackRate)||1,false);audit('unowned-reader-audio')}
   else resetClock(true);
  }
  if(mode==='target'&&!s&&E('sequenceSheetV10')?.getAttribute('aria-hidden')==='false')primePageDuration();
  emit();
 }
 function setMode(next){
  if(next!=='voice'&&next!=='target')return false;
  const cur=transport(),a=cur.el,was=mode==='target';mode=next;
  try{w.localStorage.setItem(key,next)}catch(_){}
  mediaCommit='';resetClock(true);if(next==='voice'){plan=null;continuity=null;stopProbe();cancelPreflight()}
  if(next==='target'){previewAttempt=null;primePageDuration()}
  const s=cur.s;
  if(a&&s?.running&&s.mode==='audio'&&(was||next==='target')){
   try{applyRate(a,voice())}catch(_){}
  }
  audit('timing-mode',true);emit();return true;
 }
 const pageControls=['sequenceSpeedV10','v180ReaderSpeed','pageSpeed','overlayPageSpeed'];
 function settings(e){
  const el=e.target;
  if(el?.id==='sequenceReciterV17'){queueMicrotask(primePageDuration);return;}
  if(pageControls.includes(el?.id)){
   if(el.tagName==='SELECT'&&Number.isFinite(Number(el.value))&&Number(el.value)>0){
    // Page time still controls silent follow. Explicit voice mode is independent:
    // legacy mirror SELECT events must not silently switch it to target mode.
    queueMicrotask(()=>{reconcile();primePageDuration()});
   }else queueMicrotask(reconcile);
   return;
  }
  if(['sequenceAudioRateV174','v180ReaderAudioRate'].includes(el?.id))queueMicrotask(reconcile);
 }
 const primeFromInput=e=>{if(e.target?.closest?.('#dockSequence,#sequenceAudioV10'))queueMicrotask(primePageDuration)};
 d.addEventListener('pointerdown',primeFromInput,true);d.addEventListener('click',primeFromInput,true);
 for(const n of ['change','input'])d.addEventListener(n,settings,true);
 for(const n of ['loadstart','loadedmetadata','durationchange','canplay','play','playing','emptied','ended','pause','waiting','ratechange','seeking','seeked','timeupdate'])
  d.addEventListener(n,e=>{
   if(e.target.id!=='tilawaAudio'&&e.target.id!=='p212DedicatedPageAudio'&&e.target!==transport().el)return;
   if(['ended','pause'].includes(n))audit(n,true);
   if(['loadstart','emptied','seeking','seeked','waiting','pause','ended'].includes(n))resetClock(['loadstart','emptied','ended'].includes(n));
   if(['loadstart','emptied','ended','pause'].includes(n))mediaCommit='';
   if(['loadedmetadata','canplay','playing'].includes(n))commitAtMediaEvent(e.target,n);
   reconcile();
   if(['loadedmetadata','playing'].includes(n))audit(n,true);
  },true);
 function pulse(){reconcile();timer=w.setTimeout(pulse,400)}
 w.addEventListener('pagehide',()=>{w.clearTimeout(timer);stopProbe();cancelPreflight()});
 w.addEventListener('pageshow',e=>{if(e.persisted){w.clearTimeout(timer);pulse()}});
 w[name]=Object.freeze({status,setMode,primePageDuration,targetFor,owns,isFollowMedia,applyRate,effectiveTargetMs,diagnostics,minRate:MIN,maxRate:MAX});
 pulse();
})(window,document);
