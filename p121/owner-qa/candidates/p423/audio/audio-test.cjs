const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const fixture='/workspace/scratch/86497fd55a7f',base='/workspace/shared/p423-base/assets/www',out=__dirname;
const media=(r,f)=>{const b=fs.readFileSync(f),h={'access-control-allow-origin':'*','content-type':'audio/mpeg','accept-ranges':'bytes'},rng=r.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);if(!rng)return r.fulfill({body:b,headers:{...h,'content-length':String(b.length)}});const st=+rng[1],end=Math.min(b.length-1,rng[2]?+rng[2]:b.length-1);if(st>end)return r.fulfill({status:416,headers:{...h,'content-range':'bytes */'+b.length}});return r.fulfill({status:206,body:b.subarray(st,end+1),headers:{...h,'content-length':String(end-st+1),'content-range':'bytes '+st+'-'+end+'/'+b.length}})};
(async()=>{
const test=process.env.CASE||'candidate',candidate=test!=='base'&&!process.env.BASE_ONLY;
const b=await chromium.launch({executablePath:fixture+'/p356/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files','--allow-universal-access-from-files']});
try{
 const c=await b.newContext({viewport:{width:393,height:740},isMobile:true,hasTouch:true});
 await c.addInitScript(({divergence})=>{
  const proto=HTMLMediaElement.prototype,rate=Object.getOwnPropertyDescriptor(proto,'playbackRate');
  const pretend=new WeakMap();window.__qaRates=[];
  Object.defineProperty(proto,'playbackRate',{...rate,get(){
   if(divergence&&this.id==='tilawaAudio'&&pretend.has(this))return pretend.get(this);
   return rate.get.call(this);
  },set(v){
   const s=window.__BASAIR_B345_SEQUENCE__?.state;
   if(this.id==='tilawaAudio'&&window.__qaRates.length<4000)window.__qaRates.push({v,s:!!s?.running,p:s?.page,src:this.currentSrc?.split('/').pop(),ending:s?.audioEnding,ready:this.readyState,mode:window.__BASAIR_P371_AUDIO_PAGE_TIME__?.status?.()?.mode,stack:new Error().stack.split('\n').slice(2,7)});
   if(divergence&&this.id==='tilawaAudio'&&s?.running&&s.mode==='audio'){
    pretend.set(this,v);return rate.set.call(this,1);
   }
   return rate.set.call(this,v);
  }});
  // Test-only deliberately ignored-speed decoder. Keep actual real audio
  // clock 1x while property reports selected rate. No production code.
  if(divergence)document.addEventListener('playing',e=>{if(e.target.id==='tilawaAudio')rate.set.call(e.target,1)},true);
 },{divergence:test==='divergence'});
 await c.route('https://**/*',async r=>{
  const u=r.request().url(),n=u.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];
  if(n)for(const s of ['/p356/','/p369/pages/']){const f=fixture+s+n+'.jpg';if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}})}
  const m=u.match(/\/(Page\d{3}|\d{6})\.mp3$/)?.[1];
  if(m){if(test==='cold'&&u.includes('Maher_AlMuaiqly')&&m==='Page005'&&(!await r.request().frame()?.page()?.evaluate(()=>window.__BASAIR_B345_SEQUENCE__?.state?.running).catch(()=>false))) {await new Promise(ok=>setTimeout(ok,1600));if(r.request().isNavigationRequest())return r.abort()}const src=fixture+'/p357/'+(u.includes('/Alafasy_64kbps/')?'Alafasy_64kbps/':u.includes('/Alafasy_128kbps/')?'Alafasy_128kbps/':'')+m+'.mp3'; const f=[src,fixture+'/p376/media/'+m+'.mp3',fixture+'/p362-follow/media/'+m+'.mp3'].find(x=>fs.existsSync(x));if(f){console.log('MEDIA',u);return media(r,f)}}
  return r.abort();
 });
 const p=await c.newPage();p.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await p.goto(pathToFileURL((candidate?out+'/web':base)+'/index.html').href,{waitUntil:'commit'});
 await p.waitForFunction(()=>window.BasairUniversalOTA&&window.__BASAIR_FACTORY_START__&&window.__BASAIR_B345_SEQUENCE__);
 await p.evaluate(()=>window.__BASAIR_FACTORY_START__);
 await p.waitForFunction(()=>window.__BASAIR_P371_AUDIO_PAGE_TIME__&&BasairUniversalOTA.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح')),null,{timeout:30000});
 console.log('FACTORY',await p.evaluate(()=>({apk:BasairUniversalOTA.baseVersion,candidate:typeof __BASAIR_P371_AUDIO_PAGE_TIME__.diagnostics,api:!!window.__BASAIR_R106_AUDIO_QA__})));
 const tap=s=>p.locator(s).filter({visible:true}).first().tap({timeout:15000});
 const status=()=>p.evaluate(()=>__BASAIR_P371_AUDIO_PAGE_TIME__.status());
 const diagnostics=()=>p.evaluate(()=>__BASAIR_P371_AUDIO_PAGE_TIME__.diagnostics?.());
 const open=async()=>{await p.evaluate(async()=>{for(const n of [5,6])await basairPack.downloadPage(n);__BASAIR_TILAWA_STEP132__.enter();openPage(5)});await p.waitForFunction(()=>document.querySelector('#pageReading img[data-mushaf-page]')?.dataset.mushafPage==='5');await tap('#dockSequence');await p.locator('#sequenceReciterV17').selectOption('maher')};
 const setTime=v=>p.locator('#sequenceSpeedV10').selectOption(v);
 const start=async()=>{await tap('#sequenceAudioV10');await p.waitForFunction(()=>{const a=document.getElementById('tilawaAudio');return a.currentTime>.4&&!a.paused&&__BASAIR_B345_SEQUENCE__.state.running},null,{timeout:20000})};
 const stop=async()=>p.evaluate(()=>__BASAIR_B345_SEQUENCE__.stop('qa-stop'));
 const mediaClock=async seconds=>p.evaluate(async ms=>{const a=document.getElementById('tilawaAudio'),t=a.currentTime,wall=performance.now();await new Promise(r=>setTimeout(r,ms));return (a.currentTime-t)/((performance.now()-wall)/1000)},seconds*1000);
 const mode=async v=>p.locator('#p371AudioTimingMode').selectOption(v);
 await open();await setTime(test==='full-fast'?'0.75':'0.25');await mode('target');
 if(test!=='cold')await p.waitForFunction(expected=>{const x=__BASAIR_P371_AUDIO_PAGE_TIME__.status();return x.preview&&x.ready&&Math.abs(x.targetRate-expected)<.02},test==='full-fast'?120.973061/80:.50405442,{timeout:18000});
 console.log('PREVIEW',JSON.stringify(await status()));
 if(test==='full'||test==='full-fast')await p.evaluate(()=>{window.__qaFull={};document.addEventListener('playing',e=>{if(e.target.id==='tilawaAudio'&&e.target.currentSrc.endsWith('Page005.mp3')&&!__qaFull.begin)__qaFull.begin=performance.now()},true);document.addEventListener('ended',e=>{if(e.target.id==='tilawaAudio'&&e.target.currentSrc.endsWith('Page005.mp3'))__qaFull.end=performance.now()},true)});
 if(test==='legacy'){
  const callable=await p.evaluate(()=>typeof window.__BASAIR_V174_TEST__?.startAudio);assert.equal(callable,'function');
  await p.evaluate(()=>window.__BASAIR_V174_TEST__.startAudio()); // exact existing V174 UI handler, no state fabrication
  await p.waitForFunction(()=>{const a=document.getElementById('tilawaAudio');return !a.paused&&a.currentTime>.4},null,{timeout:16000});
 }else await start();
 if(test==='cold'){
  const measured=await mediaClock(5),st=await status(),rows=await p.evaluate(()=>__qaRates.filter(x=>x.s&&x.mode==='target'));
  console.log('COLD',JSON.stringify({measured,st,rows:rows.slice(0,12)}));
  assert.ok(Math.abs(measured-.50405442)<.08&&st.active);
  assert.equal(rows.some(x=>x.ready>=1&&Math.abs(x.v-.50405442)<.02&&x.ending),candidate,'cold-start owner rate must be set before transition flag clears only on P423');
  await stop();
 }else if(test==='target-change'){
  await p.evaluate(()=>{let e=document.getElementById('sequenceSpeedV10');e.value='0.75';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});
  let v=await mediaClock(5),st=await status();console.log('TARGET PAGE CHANGE',JSON.stringify({v,st}));assert.equal(st.mode,'target');assert.equal(st.requestedMs,80000);assert.ok(Math.abs(v-(120.973061/80))<.12&&st.active);await stop();
  await tap('#dockSequence');await p.locator('#sequenceReciterV17').selectOption('alafasy');await p.locator('#sequenceSpeedV10').selectOption('0.5');await start();v=await mediaClock(5);st=await status();console.log('READER CHANGED',JSON.stringify({v,st}));assert.equal(st.requestedMs,120000);assert.ok(Math.abs(v-st.targetRate)<.12&&st.active);assert.equal((await diagnostics()).current.reciter,'alafasy');await stop();
 }else if(test==='manual-change'){
  await stop();await tap('#dockSequence');await mode('voice');await p.locator('#sequenceAudioRateV174').selectOption('1.25');await start();
  let v=await mediaClock(3);assert.ok(Math.abs(v-1.25)<.12);
  await p.evaluate(()=>{let e=document.getElementById('sequenceSpeedV10');e.value='0.75';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});
  v=await mediaClock(3);let st=await status();
  console.log('MANUAL PAGE CHANGE',JSON.stringify({v,st}));assert.equal(st.mode,'voice');assert.equal(st.requestedMs,80000);assert.ok(Math.abs(v-1.25)<.12);
  await stop();
 }else if(test==='full'||test==='full-fast'){
  await p.waitForFunction(()=>window.__qaFull.end>0,null,{timeout:test==='full-fast'?105000:270000});
  const seconds=await p.evaluate(()=>(__qaFull.end-__qaFull.begin)/1000);console.log('FULL PAGE5 WALL',seconds);assert.ok(Math.abs(seconds-(test==='full-fast'?80:240))<5);
  await p.waitForFunction(()=>{const s=__BASAIR_B345_SEQUENCE__.state,a=document.getElementById('tilawaAudio');return s.page===6&&a.currentTime>.4&&!a.paused},null,{timeout:20000});
  const measured=await mediaClock(6),st=await status(),d=await diagnostics();console.log('PAGE6',JSON.stringify({measured,st,d}));
  assert.ok(Math.abs(measured-(test==='full-fast'?134.896327/80:.562068029))<.1);assert.ok(st.active);await stop();
 }else if(test==='retarget'){
  const pt=await p.evaluate(()=>{const els=[...document.querySelectorAll('.r33PrintShell[data-r33-print-page="5"] .ayahHit[data-selectayah="28"]')],b=els.map(n=>n.getBoundingClientRect()).find(q=>q.top>25&&(q.top+q.bottom)/2<innerHeight-110&&q.height>1);return b&&[b.x+b.width/2,b.y+b.height/2]});
  console.log('REAL RETARGET',pt);assert.ok(pt);await p.touchscreen.tap(...pt);
  await p.waitForFunction(()=>{const s=__BASAIR_B345_SEQUENCE__.state,a=document.getElementById('tilawaAudio');return s.exactAyahAudio&&s.exactAyah===28&&!s.audioEnding&&!a.paused&&a.currentTime>.3},null,{timeout:12000});
  let measured=await mediaClock(5),d=await diagnostics(),st=await status();console.log('CLIP28',JSON.stringify({measured,d,st}));assert.ok(Math.abs(measured-.50405442)<.08);assert.equal(d.current.ayah,28);assert.ok(st.active);
  await p.waitForFunction(()=>{const s=__BASAIR_B345_SEQUENCE__.state,a=document.getElementById('tilawaAudio');return s.exactAyahAudio&&s.exactAyah===29&&!s.audioEnding&&!a.paused&&a.currentTime>.3},null,{timeout:45000});
  measured=await mediaClock(5);d=await diagnostics();st=await status();console.log('CLIP29',JSON.stringify({measured,d,st}));assert.ok(Math.abs(measured-.50405442)<.08);assert.equal(d.current.ayah,29);assert.ok(st.active);await stop();
 }else if(test==='legacy'){
  const measured=await mediaClock(6),d=await diagnostics(),st=await status();console.log('LEGACY',JSON.stringify({measured,d,st}));assert.equal(d.current.transport,'legacy-page');assert.ok(st.active&&Math.abs(measured-.50405442)<.09);
 }else if(test==='divergence'){
  await p.waitForFunction(()=>__BASAIR_P371_AUDIO_PAGE_TIME__.status().decoderRejected===true,null,{timeout:25000});
  const st=await status(),d=await diagnostics();console.log('DIVERGENCE',JSON.stringify({st,d}));
  assert.equal(st.active,false);assert.ok(Math.abs(st.observedRate-1)<.1);assert.ok(Math.abs(st.targetRate-.50405442)<.02);assert.equal(d.current.repairAttempts,1);
  await stop();await tap('#dockSequence');await p.locator('.p422-audio-check summary').tap();
  const txt=await p.locator('#p422AudioDiagnosticText').textContent();console.log('PERSISTED UI',txt);assert.ok(txt.includes('آخر تشغيل محفوظ'));assert.ok(txt.includes('المشغّل لم يطبق')||txt.includes('اختلاف'));
 }else{
  const measured=await mediaClock(6),st=await status();const rows=await p.evaluate(()=>__qaRates.filter(x=>x.s&&x.mode==='target'));
  const wrong=rows.filter(x=>Math.abs(x.v-.50405442)>.02&&x.stack.some(y=>y.includes('tilawa-r106-controls.js')));
  console.log('TARGET',JSON.stringify({measured,st,writes:rows.slice(0,15),r106Wrong:wrong}));
  if(!candidate){console.log('BASE observed page-time', measured,st);}
  else{
   assert.equal(wrong.length,0,'R106 cannot overwrite target');assert.ok(st.active&&st.measurementSamples>=2&&Math.abs(st.observedRate-.50405442)<.08);assert.ok(Math.abs(measured-.50405442)<.08);
   const d=await diagnostics();console.log('DIAGNOSTIC',JSON.stringify(d));assert.equal(d.current.reciter,'maher');assert.equal(d.current.page,5);assert.equal(d.current.transport,'native');assert.equal(d.current.controls.canonical,'0.25');assert.equal(d.current.requestedMs,240000);
   await stop();await tap('#dockSequence');await mode('voice');await p.locator('#sequenceAudioRateV174').selectOption('1');await start();let v=await mediaClock(4);console.log('VOICE 1X',v,await status());assert.ok(Math.abs(v-1)<.1);await stop();
   await tap('#dockSequence');await mode('voice');await p.locator('#sequenceAudioRateV174').selectOption('1.25');await start();v=await mediaClock(4);console.log('VOICE 1.25X',v,await status());assert.ok(Math.abs(v-1.25)<.12);await stop();
  }
 }
 console.log('PASS',test);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
