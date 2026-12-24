const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const fixture='/workspace/scratch/86497fd55a7f',web=__dirname+'/web-root/assets/www',caseName=process.env.CASE||'audio';
const media=(r,f)=>{const b=fs.readFileSync(f),h={'access-control-allow-origin':'*','content-type':'audio/mpeg','accept-ranges':'bytes'},rng=r.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);if(!rng)return r.fulfill({body:b,headers:{...h,'content-length':String(b.length)}});const st=+rng[1],end=Math.min(b.length-1,rng[2]?+rng[2]:b.length-1);if(st>end)return r.fulfill({status:416,headers:{...h,'content-range':'bytes */'+b.length}});return r.fulfill({status:206,body:b.subarray(st,end+1),headers:{...h,'content-length':String(end-st+1),'content-range':'bytes '+st+'-'+end+'/'+b.length}})};
(async()=>{
 const b=await chromium.launch({executablePath:fixture+'/p356/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files','--allow-universal-access-from-files']});
 try{
 const c=await b.newContext({viewport:{width:369,height:730},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});
 await c.addInitScript(({explicit})=>{
  try{if(!localStorage.getItem('p424TestSeed')){localStorage.setItem('p424TestSeed','yes');localStorage.setItem('basair:tilawa:audio-page-pacing:v1',explicit?'voice':'target');localStorage.setItem('v174AudioRate','1.25');localStorage.setItem('basair:tilawa:page-rate:v2','0.25');localStorage.setItem('v170Speed','0.25')}}catch(_){}
  const prop=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'playbackRate');window.__qaRates=[];
  Object.defineProperty(HTMLMediaElement.prototype,'playbackRate',{...prop,get(){return prop.get.call(this)},set(v){
   if(this.id==='tilawaAudio')window.__qaRates.push({v:Number(v),time:performance.now(),source:this.currentSrc,stack:new Error().stack.split('\n').slice(2,5)});
   return prop.set.call(this,v)
  }});
 },{explicit:caseName==='preserved'});
 await c.route('https://**/*',async r=>{
  const u=r.request().url(),n=u.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];
  if(n)for(const s of ['/p356/','/p369/pages/']){const f=fixture+s+n+'.jpg';if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}})}
  const m=u.match(/\/(Page\d{3}|\d{6})\.mp3$/)?.[1];
  if(m){const f=[fixture+'/p357/'+(u.includes('/Alafasy_64kbps/')?'Alafasy_64kbps/':u.includes('/Alafasy_128kbps/')?'Alafasy_128kbps/':'')+m+'.mp3',fixture+'/p376/media/'+m+'.mp3',fixture+'/p362-follow/media/'+m+'.mp3'].find(x=>fs.existsSync(x));if(f){console.log('MEDIA',u);return media(r,f)}}
  return r.abort()
 });
 const p=await c.newPage();p.on('pageerror',e=>console.log('PAGEERROR',e.message));const tap=s=>p.locator(s).filter({visible:true}).first().tap({timeout:15000});
 const state=()=>p.evaluate(()=>{const s=__BASAIR_B345_SEQUENCE__.state,a=document.getElementById('tilawaAudio');return{page:s.page,progress:s.progress,paused:s.paused,running:s.running,mode:s.mode,media:a.currentTime,duration:a.duration,speed:a.playbackRate,clock:__BASAIR_P371_AUDIO_PAGE_TIME__.status(),writes:__qaRates.length}});
 const measure=ms=>p.evaluate(async ms=>{const a=document.getElementById('tilawaAudio'),x=a.currentTime,t=performance.now();await new Promise(r=>setTimeout(r,ms));return (a.currentTime-x)/((performance.now()-t)/1000)},ms||4000);
 const startAudio=async()=>{await tap('#sequenceAudioV10');await p.waitForFunction(()=>{const s=__BASAIR_B345_SEQUENCE__.state,a=document.getElementById('tilawaAudio');return s.running&&s.mode==='audio'&&a.currentTime>.35&&!a.paused},null,{timeout:20000})};
 const open=async()=>{await tap('#dockSequence');await p.waitForFunction(()=>document.getElementById('sequenceSheetV10').classList.contains('open'));await tap('#p424FollowAudioTab')};
 const stop=async()=>p.evaluate(()=>__BASAIR_B345_SEQUENCE__.stop('qa-stop'));
 const pageTime=async value=>p.evaluate(value=>{let e=document.getElementById('sequenceSpeedV10');e.value=value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},value);
 const explicitRate=async value=>p.evaluate(value=>{let e=document.getElementById('sequenceAudioRateV174');e.value=value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},value);
 await p.goto(pathToFileURL(web+'/index.html').href,{waitUntil:'commit'});
 await p.waitForFunction(()=>window.BasairUniversalOTA&&window.__BASAIR_FACTORY_START__);
 await p.evaluate(()=>window.__BASAIR_FACTORY_START__);
 await p.waitForFunction(()=>BasairUniversalOTA.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح'))&&document.getElementById('p424FollowTabs'),null,{timeout:35000});
 assert.equal(await p.evaluate(()=>BasairUniversalOTA.baseVersion),717);assert.equal(await p.evaluate(async()=>(await BasairUniversalOTA.info()).sequence),284);
 await p.evaluate(async()=>{for(const n of [4,5,6,7])try{await basairPack.downloadPage(n)}catch{};__BASAIR_TILAWA_STEP132__.enter();openPage(5)});
 await p.waitForFunction(()=>document.querySelector('#pageReading img[data-mushaf-page="5"]')?.naturalWidth>0);
 if(caseName==='landscape'){
  await tap('#ayahSideHandle');await p.evaluate(()=>document.getElementById('p412LandscapeToggle').click());await p.setViewportSize({width:698,height:348});await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible,null,{timeout:25000});
  await tap('#p415FollowOpen');await tap('#p424FollowAudioTab')
 }else await open();
 assert.equal(await p.locator('#p371AudioTimingMode').count(),0);
 assert.equal(await p.locator('#sequenceSpeedV10').isVisible(),false);
 assert.equal(await p.locator('#sequenceAudioRateV174').isVisible(),true);assert.equal(await p.locator('#sequenceSheetV10 [data-p424-start-mode="silent"]:visible').count(),0);assert.ok(await p.locator('#sequenceSheetV10 [data-p424-start-mode="audio"]:visible').count()>0);
 await p.waitForFunction(()=>!!document.querySelector('[data-p380-duration="v180SleepTimer"] select'));
 assert.equal(await p.locator('[data-p380-duration="v180SleepTimer"]').isVisible(),true);
 assert.equal(await p.locator('#sequenceAudioRateV174').inputValue(),caseName==='preserved'?'1.25':'1');
 console.log('AUDIO PANEL',await p.locator('#p424FollowHelp').textContent(),await p.locator('[data-p380-duration="v180SleepTimer"] label').first().textContent());
 if(caseName==='silent'){
  await tap('#p424FollowSilentTab');assert.equal(await p.locator('#sequenceSpeedV10').isVisible(),true);assert.equal(await p.locator('#sequenceAudioRateV174').isVisible(),false);assert.equal(await p.locator('#sequenceSheetV10 [data-p424-start-mode="audio"]:visible').count(),0);assert.ok(await p.locator('#sequenceSheetV10 [data-p424-start-mode="silent"]:visible').count()>0);assert.equal(await p.locator('[data-p380-duration="v180SleepTimer"]').isVisible(),true);
  await p.locator('#sequenceSpeedV10').selectOption('6');await tap('#sequenceSilentV10,#sequenceSilentV178,#sequenceSilentB345');
  await p.waitForFunction(()=>__BASAIR_B345_SEQUENCE__.state.running&&__BASAIR_B345_SEQUENCE__.state.mode==='silent');
  const begin=Date.now();await p.waitForFunction(()=>__BASAIR_B345_SEQUENCE__.state.page===6,null,{timeout:26000});
  const elapsed=(Date.now()-begin)/1000,s=await state();console.log('SILENT TURN',elapsed,s);assert.ok(elapsed>=7&&elapsed<25);assert.equal(s.mode,'silent');assert.equal(s.clock.active,false);await stop();
 }else{
  await p.locator('#sequenceReciterV17').selectOption('maher');
  await tap('#p424FollowSilentTab');await p.locator('#sequenceSpeedV10').selectOption('0.25');await tap('#p424FollowAudioTab');assert.equal(await p.locator('#sequenceSpeedV10').isVisible(),false);
  await p.screenshot({path:__dirname+'/follow-panel.png'});
  if(caseName==='full')await p.evaluate(()=>{window.__qaEnds={};document.addEventListener('playing',e=>{if(e.target.id==='tilawaAudio'&&e.target.currentSrc.endsWith('Page005.mp3')&&!__qaEnds.begin)__qaEnds.begin=performance.now()},true);document.addEventListener('ended',e=>{if(e.target.id==='tilawaAudio'&&e.target.currentSrc.endsWith('Page005.mp3'))__qaEnds.end=performance.now()},true)});
  await startAudio();
  const expected=caseName==='preserved'?1.25:1;
  let v=await measure(3500),s=await state();console.log('START 240s',JSON.stringify({v,s}));assert.ok(Math.abs(v-expected)<.1);assert.equal(s.clock.pageDurationLinked,false);assert.equal(s.clock.targetRate,null);assert.equal(s.clock.requestedMs,null);
  if(caseName==='full'){
   await pageTime('0.75');await p.waitForFunction(()=>window.__qaEnds.end>0,null,{timeout:140000});const seconds=await p.evaluate(()=>(__qaEnds.end-__qaEnds.begin)/1000);console.log('FULL NATURAL PAGE5 WALL',seconds);assert.ok(Math.abs(seconds-120.973061)<4);
   await p.waitForFunction(()=>{const s=__BASAIR_B345_SEQUENCE__.state,a=document.getElementById('tilawaAudio');return s.page===6&&a.currentTime>.35&&!a.paused},null,{timeout:30000});
   v=await measure(3500);s=await state();console.log('PAGE6 NATURAL',JSON.stringify({v,s}));assert.ok(Math.abs(v-1)<.1);assert.equal(s.page,6);await stop();
  }else if(caseName==='landscape'){
   const proof=await p.evaluate(()=>({session:__BASAIR_P415_LANDSCAPE_FOLLOW__.session(),ink:__BASAIR_P415_LANDSCAPE_FOLLOW__.status(),spread:__BASAIR_P412_SPREAD__.status()}));
   console.log('LANDSCAPE',JSON.stringify(proof));assert.equal(proof.session.page,5);assert.ok(proof.spread.visible);assert.ok(proof.ink.hasInk||proof.ink.guide);
   await tap('#p415FollowPause');const paused=await state();await p.waitForTimeout(800);const still=await state();assert.ok(still.paused&&Math.abs(still.media-paused.media)<.06&&Math.abs(still.progress-paused.progress)<.003);
   await tap('#p415FollowPause');await p.waitForFunction(()=>!document.getElementById('tilawaAudio').paused);v=await measure(3500);assert.ok(Math.abs(v-1)<.1);console.log('PAUSE RESUME',v);await tap('#p415FollowStop');
  }else if(caseName==='retarget'){
   const pt=await p.evaluate(()=>{const els=[...document.querySelectorAll('.r33PrintShell[data-r33-print-page="5"] .ayahHit[data-selectayah="28"]')],b=els.map(n=>n.getBoundingClientRect()).find(q=>q.top>25&&(q.top+q.bottom)/2<innerHeight-110&&q.height>1);return b&&[b.x+b.width/2,b.y+b.height/2]});
   assert.ok(pt);await p.touchscreen.tap(...pt);await p.waitForFunction(()=>{const s=__BASAIR_B345_SEQUENCE__.state,a=document.getElementById('tilawaAudio');return s.exactAyahAudio&&s.exactAyah===28&&!s.audioEnding&&!a.paused&&a.currentTime>.3},null,{timeout:15000});
   v=await measure(3000);s=await state();console.log('AYAH28',JSON.stringify({v,s}));assert.ok(Math.abs(v-1)<.1);
   await p.waitForFunction(()=>{const s=__BASAIR_B345_SEQUENCE__.state,a=document.getElementById('tilawaAudio');return s.exactAyahAudio&&s.exactAyah===29&&!s.audioEnding&&!a.paused&&a.currentTime>.3},null,{timeout:30000});
   v=await measure(3000);s=await state();console.log('AYAH29',JSON.stringify({v,s}));assert.ok(Math.abs(v-1)<.1&&s.clock.ready&&s.clock.active,'cached ayah clock remains active');await stop();
  }else{
   await pageTime('0.75');v=await measure(3500);let s2=await state();console.log('CHANGED TO80s',JSON.stringify({v,s2}));assert.ok(Math.abs(v-expected)<.1);assert.equal(s2.writes,s.writes,'silent page setting must not write audio rate');
   assert.ok(Math.abs(s2.progress-s2.media/s2.duration)<.055);
   if(caseName==='audio'){
    await explicitRate('1.25');v=await measure(3500);s=await state();assert.ok(Math.abs(v-1.25)<.1);console.log('MANUAL',v);
    await pageTime('0.25');v=await measure(3500);s2=await state();assert.ok(Math.abs(v-1.25)<.1);assert.equal(s2.writes,s.writes);console.log('MANUAL+240s',v);
    await stop();await open();await p.locator('#sequenceReciterV17').selectOption('alafasy');await p.locator('#sequenceAudioRateV174').selectOption('1');await startAudio();v=await measure(3500);s=await state();assert.ok(Math.abs(v-1)<.1);assert.equal(s.clock.reciter,'alafasy');console.log('RECITER CHANGED',v,s.clock);
   }
   await stop();
  }
 }
 console.log('PASS',caseName)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
