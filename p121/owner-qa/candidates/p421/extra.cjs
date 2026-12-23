const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js');
const fs=require('fs'),os=require('os'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const dir=__dirname,root=path.resolve('.'),origin='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/';
const mode=process.env.CASE||'short';const media=(r,f)=>{
 const b=fs.readFileSync(f),h={'access-control-allow-origin':'*','content-type':'audio/mpeg','accept-ranges':'bytes'};
 const rng=r.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);if(!rng)return r.fulfill({body:b,headers:{...h,'content-length':String(b.length)}});
 const a=+rng[1],z=Math.min(b.length-1,rng[2]?+rng[2]:b.length-1);if(a>z)return r.fulfill({status:416,headers:{...h,'content-range':'bytes */'+b.length}});
 return r.fulfill({status:206,body:b.subarray(a,z+1),headers:{...h,'content-length':String(z-a+1),'content-range':`bytes ${a}-${z}/${b.length}`}});
};
(async()=>{
 let b=await chromium.launch({executablePath:root+'/p356/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files','--allow-universal-access-from-files']});
 try{
 const c=await b.newContext({viewport:{width:393,height:740},isMobile:true,hasTouch:true});
 await c.route('https://**/*',async r=>{
 const u=r.request().url();if(u.startsWith(origin)){const n=u.slice(origin.length),f=n==='release.json'?dir+'/release280.json':dir+'/serve/'+n;if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}})}
 const n=u.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];
 if(n)for(const base of ['/p356/','/p369/pages/']){const f=root+base+n+'.jpg';if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}})}
 const a=u.match(/\/(Page\d{3}|\d{6})\.mp3$/)?.[1];
 if(a){const f=[root+'/p357/'+(u.includes('/Alafasy_64kbps/')?'Alafasy_64kbps/':u.includes('/Alafasy_128kbps/')?'Alafasy_128kbps/':'')+a+'.mp3',root+'/p376/media/'+a+'.mp3',root+'/p362-follow/media/'+a+'.mp3'].find(x=>fs.existsSync(x));if(f)return media(r,f)}
 return r.abort();
 });
 const p=await c.newPage();p.on('pageerror',e=>console.log('PAGEERROR',e.message));await p.goto(pathToFileURL(dir+'/web/index.html').href,{waitUntil:'commit'});
 await p.waitForFunction(()=>window.BasairUniversalOTA&&window.__BASAIR_FACTORY_START__);
 await p.evaluate(()=>window.__BASAIR_FACTORY_START__);
 await p.waitForFunction(()=>BasairUniversalOTA.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح')),null,{timeout:35000});
 const boot=await p.evaluate(async()=>[BasairUniversalOTA.baseVersion,!!(await BasairUniversalOTA.readAsset('tilawa','modules/tilawa/p421/p371-audio-page-time.js')),!!(await BasairUniversalOTA.readAsset('tilawa','modules/tilawa/p420/p412-landscape-spread.js'))]);
 assert.deepEqual(boot,[714,true,true]);console.log('BOOT',boot);
 const tap=s=>p.locator(s).filter({visible:true}).first().tap({timeout:15000});
 const status=()=>p.evaluate(()=>__BASAIR_P371_AUDIO_PAGE_TIME__.status());
 const open=async n=>{
  await p.evaluate(async n=>{for(const q of [n-1,n,n+1])await basairPack.downloadPage(q);__BASAIR_TILAWA_STEP132__.enter();openPage(n)},n);
  await p.waitForFunction(n=>document.querySelector('#pageReading img[data-mushaf-page]')?.dataset.mushafPage===String(n),n,{timeout:15000});await tap('#dockSequence');
  await p.locator('#sequenceReciterV17').selectOption('maher');
 };
 const preview=async (v,expected)=>{
  await p.locator('#sequenceSpeedV10').selectOption(v);
  await p.waitForFunction(expected=>{let s=__BASAIR_P371_AUDIO_PAGE_TIME__.status();return s.preview&&s.ready&&Math.abs(s.targetRate-expected)<.03},expected,{timeout:25000});
  const s=await status();const view=await p.evaluate(()=>({visible:getComputedStyle(document.getElementById('sequenceAudioRateV174')).display!=='none',auto:document.getElementById('p371AutoRate')?.textContent,note:document.getElementById('p371ClockNote')?.textContent}));assert.equal(view.visible,false);console.log('PREVIEW',s.requestedMs,s.plannedMs,s.targetRate,view);
 };
 const start=async ()=>{await tap('#sequenceAudioV10');await p.waitForFunction(()=>{let a=document.getElementById('tilawaAudio');return __BASAIR_B345_SEQUENCE__.state.running&&a.currentTime>.35&&!a.paused},null,{timeout:18000})};
 const rate=async expected=>{
  const q=await p.evaluate(async()=>{let a=document.getElementById('tilawaAudio');let c=a.currentTime,t=performance.now();await new Promise(r=>setTimeout(r,6000));return {observed:(a.currentTime-c)/((performance.now()-t)/1000),prop:a.playbackRate,defaultRate:a.defaultPlaybackRate,legacy:window.v174AudioRate?.()??null,core:__BASAIR_B345_SEQUENCE__.state.audioPlaybackRate,own:Object.getOwnPropertyDescriptor(a,'playbackRate')!==undefined,ownDefault:Object.getOwnPropertyDescriptor(a,'defaultPlaybackRate')!==undefined,ownPlay:Object.getOwnPropertyDescriptor(a,'play')!==undefined,clock:__BASAIR_P371_AUDIO_PAGE_TIME__.status()}});
  console.log('ACTUAL',JSON.stringify(q));assert.ok(Math.abs(q.observed-expected)<.1);assert.ok(Math.abs(q.prop-expected)<.03);if(q.legacy!=null)assert.ok(Math.abs(q.legacy-expected)<.03);assert.ok(Math.abs(q.core-expected)<.03);assert.equal(q.own,false);assert.equal(q.ownDefault,false);assert.equal(q.ownPlay,false);assert.ok(!q.clock.clockMismatch);
 };
 const stop=()=>p.evaluate(()=>__BASAIR_B345_SEQUENCE__.stop('qa-stop'));

 if(mode==='colored'){
  await p.evaluate(()=>__BASAIR_DOWNLOADS_V211__.open());
  const imp=p.locator('#p384OptionalPrint input[type=file]');await imp.waitFor({state:'attached'});await imp.setInputFiles(root+'/p384/Basair-Tajwid-604.basaircolor');
  await p.waitForFunction(()=>document.querySelector('#p384OptionalPrint p')?.textContent.includes('حُفظت الطبعة'),null,{timeout:120000});
  await p.evaluate(async()=>{__BASAIR_DOWNLOADS_V211__.close();await basairPack.downloadPage(5);await basairPack.downloadPage(6);__BASAIR_TILAWA_STEP132__.enter();openPage(5)});
  await p.waitForFunction(()=>document.querySelector('#pageReading img[data-mushaf-page="5"]')?.naturalWidth>0);
  assert.ok(await p.evaluate(()=>__BASAIR_RC18__.setPrint('tajwid',false)));
  await p.waitForFunction(()=>document.querySelector('#pageReading .rc18TajwidRaster')?.currentSrc.startsWith('blob:'));
  await tap('#dockSequence');await p.locator('#sequenceReciterV17').selectOption('maher');await preview('0.25',120.973061/240);await tap('#sequenceAudioV10');
  await p.waitForFunction(()=>{let q=__BASAIR_P371_AUDIO_PAGE_TIME__.status();return q.active},null,{timeout:25000});
  const obs=await p.evaluate(async()=>{const state=__BASAIR_B345_SEQUENCE__.state,which=state.running?'tilawaAudio':'p212DedicatedPageAudio',a=document.getElementById(which),ct=a.currentTime,t=performance.now();await new Promise(r=>setTimeout(r,5000));return {which,actual:a.playbackRate,measured:(a.currentTime-ct)/((performance.now()-t)/1000),own:!!Object.getOwnPropertyDescriptor(a,'playbackRate'),clock:__BASAIR_P371_AUDIO_PAGE_TIME__.status()}});
  console.log('COLORED',obs);assert.ok(Math.abs(obs.measured-120.973061/240)<.12);assert.equal(obs.own,false);
 }else{
  await open(5);await p.locator('#sequenceReciterV17').selectOption('alafasy');await preview('0.5',145.293061/120);await start();await rate(145.293061/120);await stop();
  await tap('#dockSequence');await p.locator('#sequenceSpeedV10').selectOption('0.5');await tap('#sequenceSilentV10,#sequenceSilentV178');await p.waitForFunction(()=>__BASAIR_B345_SEQUENCE__.state.running&&__BASAIR_B345_SEQUENCE__.state.mode==='silent');
  assert.equal(await p.evaluate(()=>__BASAIR_B345_SEQUENCE__.state.selectedDurationMs),120000);console.log('SILENT unchanged 120000ms');await stop();
 }
 console.log('PASS CASE',mode);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
