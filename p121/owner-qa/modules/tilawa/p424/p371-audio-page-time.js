/* P424: actual reciter audio is the sole audio clock.
 * No page-duration rate, metadata probes, adaptive corrections, or scrolling. */
((w,d)=>{
 'use strict';
 const NAME='__BASAIR_P371_AUDIO_PAGE_TIME__';
 if(w[NAME])return;
 const LEGACY='basair:tilawa:audio-page-pacing:v1',MIGRATION='basair:tilawa:natural-audio:v1';
 const DIAG='basair:tilawa:natural-audio-diagnostic:v1',MIN=.75,MAX=1.75;
 const E=id=>d.getElementById(id);
 const saved=k=>{try{return w.localStorage.getItem(k)}catch(_){return null}};
 const put=(k,v)=>{try{w.localStorage.setItem(k,v)}catch(_){}};
 const finite=n=>n!=null&&Number.isFinite(Number(n))?Number(n):null;
 const validRate=n=>Number.isFinite(Number(n))&&Number(n)>=MIN&&Number(n)<=MAX;
 const limit=n=>validRate(n)?Number(n):1;
 const isPage=p=>Number.isInteger(p)&&p>=1&&p<=604;
 let migrationReset=false;
 // Preserve an explicitly chosen previous manual voice setting. A former
 // automatic page-time preference is not a choice of a particular speed.
 if(saved(MIGRATION)!=='1'){
  migrationReset=saved(LEGACY)!=='voice';
  if(migrationReset||!validRate(saved('v174AudioRate')))put('v174AudioRate','1');
  put(MIGRATION,'1');
 }
 put(LEGACY,'voice');
 function syncMigrated(){
  if(!migrationReset)return;
  for(const id of ['sequenceAudioRateV174','v180ReaderAudioRate']){
   const n=E(id);if(n&&[...n.options||[]].some(o=>Number(o.value)===1))n.value='1';
  }
 }
 syncMigrated();
 d.addEventListener('DOMContentLoaded',syncMigrated,{once:true});
 function selectedVoiceRate(){
  const x=E('sequenceAudioRateV174')?.value;
  return limit(validRate(x)?x:saved('v174AudioRate'));
 }
 function readerKey(){return E('sequenceReciterV17')?.value||saved('v170Reciter')||'alafasy'}
 const state=()=>w.__BASAIR_B345_SEQUENCE__?.state;
 function transport(){
  const s=state();
  if(s?.running&&s.mode==='audio')return {el:E('tilawaAudio'),s,route:'native'};
  if(d.body?.getAttribute('data-p212-tajwid-running')==='1'){
   const t=w.__BASAIR_P212_TAJWID_STATIC_FOLLOW__?.status?.();
   if(t?.running&&t.mode==='audio')return {el:E('p212DedicatedPageAudio'),s:t,route:'colored'};
  }
  const a=E('tilawaAudio'),old=w.__BASAIR_R106_AUDIO_QA__?.state?.(),p=Number(old?.audioPage);
  if(old?.running===true&&old.engine==='audioPage'&&isPage(p)&&d.body?.classList.contains('reader-active')&&!d.body.matches('.h25-hifz,.h90-review,.h100-teacher'))
   return {el:a,s:{running:true,mode:'audio',page:p,audioPage:p,generation:old.audioSession,paused:!!a?.paused,source:old.source},route:'legacy-page'};
  return {el:null,s:null,route:null};
 }
 function sameSource(a,b){if(!a||!b)return false;try{return new URL(a,d.baseURI).href===new URL(b,d.baseURI).href}catch(_){return a===b}}
 function matchedSource(s,a,route){
  if(!s||!a?.currentSrc||a.readyState<1||!sameSource(a.currentSrc,a.src))return false;
  if(route==='native'){
   if(Number(s.audioPage)!==Number(s.page))return false;
   if(s.specialReciter)return true; // existing special transport verifies segment identity itself
   const exact=!!(s.exactAyahAudio||s.rasterExactFollow),list=exact?s.exactAudioSources:s.audioSources,idx=Number(exact?s.exactAudioSourceIndex:s.audioSourceIndex);
   if(!Array.isArray(list)||!Number.isInteger(idx)||idx<1)return false;
   const requested=list[idx-1];
   if(sameSource(a.currentSrc,requested))return true;
   // The existing verified local-audio hook can replace the requested URL
   // synchronously with its prepared exact blob. B345 records the actual
   // result of that particular source assignment; only that generation,
   // page, index and ayah token may authorize it, not any arbitrary blob.
   const proof=s.p424ClockSource;
   return !!proof&&a.currentSrc.startsWith('blob:')&&proof.generation===s.generation&&proof.page===s.page&&proof.audioPage===s.audioPage&&proof.exact===exact&&proof.index===idx&&sameSource(proof.requested,requested)&&sameSource(proof.actual,a.currentSrc)&&(!exact||proof.token===s.exactPlaybackToken&&proof.surah===s.exactAyahSurah&&proof.ayah===s.exactAyah);
  }
  if(route==='colored')return !s.pending&&sameSource(a.currentSrc,s.sources?.[s.sourceIndex-1]);
  if(route==='legacy-page')return !!s.source&&sameSource(a.currentSrc,s.source);
  return false;
 }
 function isFollowMedia(a){const t=transport();return !!a&&!!t.s&&a===t.el}
 function hasClockSource(a){const t=transport();return !!a&&a===t.el&&matchedSource(t.s,a,t.route)}
 let writes=0;
 function applyRate(a,fallback){
  if(!a)return null;
  // Only the real reader transport that calls this API may set its normal
  // manual speed. No observer, page setting, or duration invokes this.
  if(!isFollowMedia(a))return finite(a.playbackRate);
  const rate=selectedVoiceRate();
  try{
   if('preservesPitch' in a&&a.preservesPitch!==true)a.preservesPitch=true;
   if('webkitPreservesPitch' in a&&a.webkitPreservesPitch!==true)a.webkitPreservesPitch=true;
   if(Math.abs(Number(a.playbackRate)-rate)>.0001){a.playbackRate=rate;writes++}
  }catch(_){}
  return finite(a.playbackRate)||rate;
 }
 // Retain compatibility with older core and tools without permitting any
 // legacy caller to request page-time ownership or an artificial clock.
 const targetFor=()=>null,owns=()=>false,effectiveTargetMs=()=>null,primePageDuration=()=>false;
 function setMode(next){return next==='voice'}
 let clock=null,observed=null,samples=0,lastAudit=0,lastAudio=null,timer=0,waiting=new WeakSet(),trace=[];
 try{const q=JSON.parse(saved(DIAG)||'null');if(q?.version===1){lastAudio=q.lastAudio||null;trace=Array.isArray(q.trace)?q.trace.slice(-12):[]}}catch(_){}
 function reset(){clock=null;observed=null;samples=0}
 function measure(){
  const {s,el:a,route}=transport();
  if(!s||!a||!matchedSource(s,a,route)||a.paused||a.ended||a.seeking||s.paused||waiting.has(a)||a.readyState<2){reset();return}
  const n=finite(a.currentTime),now=w.performance.now();
  if(n==null){reset();return}
  const key=[route,s.generation??'',s.page,a.currentSrc,a.playbackRate].join('|');
  if(clock?.key!==key){reset();clock={key,now,n};return}
  const dt=(now-clock.now)/1000,delta=n-clock.n;
  if(dt<1.25)return;
  clock={key,now,n};
  if(dt>8||delta<0||!Number.isFinite(delta)||delta/dt>16){observed=null;samples=0;return}
  observed=delta/dt;samples++;
 }
 function sourceLabel(a){const src=a?.currentSrc||a?.src||'';if(!src)return 'none';if(src.startsWith('blob:'))return 'local-media';try{return new URL(src).pathname.split('/').filter(Boolean).slice(-3).join('/').slice(0,100)}catch(_){return 'device-media'}}
 function diagnosticState(){
  const t=transport(),a=t.el,s=t.s,selected=selectedVoiceRate(),matched=matchedSource(s,a,t.route);
  const natural=matched&&Number(a.duration)>0&&Number.isFinite(Number(a.duration))?Number(a.duration):null;
  const position=matched?finite(a.currentTime):null,property=finite(a?.playbackRate);
  const active=!!s&&!!a&&!s.paused&&!a.paused&&!a.ended&&!a.seeking&&matched&&a.readyState>=2&&!waiting.has(a);
  const mismatch=observed!=null&&samples>=2&&Math.abs(observed-selected)>Math.max(.10,selected*.17);
  const verification=!s?'idle':s.paused||a?.paused?'paused':!active?'waiting':mismatch?'clock-mismatch':samples?'measured':'measuring';
  return {mode:'voice',clockSource:'media',pageDurationLinked:false,active,preview:!s,ready:matched,transport:t.route||'none',route:t.route||null,
   reciter:readerKey(),page:Number(s?.page)||Number(E('readerPageInput')?.value)||0,ayah:Number(s?.exactAyah)||null,surah:Number(s?.exactAyahSurah)||null,special:s?.specialReciter||null,
   source:sourceLabel(a),selectedVoiceRate:selected,actualRate:property,propertyRate:property,defaultRate:finite(a?.defaultPlaybackRate),
   naturalMs:natural==null?null:natural*1000,mediaTime:position,mediaDuration:natural,remainingSeconds:natural!=null&&position!=null&&property>0?Math.max(0,Math.ceil((natural-position)/property)):null,
   observedRate:observed,measurementSamples:samples,clockMismatch:mismatch,verification,paused:!!a?.paused,seeking:!!a?.seeking,readyState:finite(a?.readyState),rateWrites:writes,
   requestedMs:null,plannedMs:null,targetRate:null,effectiveMs:null,limited:false,decoderRejected:false,reason:verification==='waiting'?'loading':verification==='paused'?'paused':verification==='clock-mismatch'?'clock-mismatch':null};
 }
 function audit(event,force=false){
  const q=diagnosticState(),now=w.performance.now();
  if(q.transport==='none'||!force&&now-lastAudit<2500)return;
  lastAudit=now;lastAudio={...q,event,time:Date.now()};
  trace.push({event,time:lastAudio.time,transport:q.transport,page:q.page,ayah:q.ayah,reciter:q.reciter,selectedVoiceRate:q.selectedVoiceRate,propertyRate:q.propertyRate,observedRate:q.observedRate,verification:q.verification});
  if(trace.length>12)trace.shift();put(DIAG,JSON.stringify({version:1,lastAudio,trace}));
 }
 let last='';
 function emit(){const q=diagnosticState(),k=JSON.stringify(q);if(last!==k){last=k;d.dispatchEvent(new CustomEvent('basair:p371-audio-page-time',{detail:q}))}}
 function pulse(){measure();audit('media-sample');emit();timer=w.setTimeout(pulse,500)}
 for(const n of ['loadstart','emptied','loadedmetadata','durationchange','canplay','playing','pause','waiting','seeking','seeked','ended','ratechange','stalled']){
  d.addEventListener(n,e=>{
   const a=e.target;if(!a||!isFollowMedia(a))return;
   if(['waiting','stalled','seeking','loadstart','emptied'].includes(n)){waiting.add(a);reset()}
   if(['canplay','playing','seeked'].includes(n))waiting.delete(a);
   if(['pause','ended','ratechange'].includes(n))reset();
   if(['playing','pause','ended','ratechange'].includes(n))audit(n,true);
   emit();
  },true)
 }
 // Only explicit voice controls are persisted; page controls aren't read.
 for(const event of ['change','input'])d.addEventListener(event,e=>{
  const n=e.target;if(!['sequenceAudioRateV174','v180ReaderAudioRate'].includes(n?.id)||!validRate(n.value))return;
  migrationReset=false;put('v174AudioRate',String(Number(n.value)));
 },true);
 w.addEventListener('pagehide',()=>w.clearTimeout(timer));
 w.addEventListener('pageshow',e=>{if(e.persisted){w.clearTimeout(timer);reset();pulse()}});
 w[NAME]=Object.freeze({status:diagnosticState,diagnostics:()=>({current:diagnosticState(),lastAudio,trace:trace.slice()}),selectedVoiceRate,isFollowMedia,hasClockSource,applyRate,targetFor,owns,effectiveTargetMs,primePageDuration,setMode,minRate:MIN,maxRate:MAX});
 pulse();
})(window,document);
