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
 await open(5);
 const slow=120.973061/240,fast=120.973061/120;
 await preview('0.25',slow);
 if(mode==='full'){
  await p.evaluate(()=>{window.__full={};document.addEventListener('playing',e=>{if(e.target.id==='tilawaAudio'&&!__full.start){__full.start=performance.now();__full.src=e.target.currentSrc}},true);document.addEventListener('ended',e=>{if(e.target.id==='tilawaAudio'&&e.target.currentSrc===__full.src)__full.end=performance.now()},true);});
  await start();await rate(slow);
  await p.waitForFunction(()=>__full.end>0,null,{timeout:260000});
  let elapsed=await p.evaluate(()=> (__full.end-__full.start)/1000);console.log('FULL PAGE5 elapsed',elapsed);assert.ok(Math.abs(elapsed-240)<8);
  await p.waitForFunction(()=>__BASAIR_B345_SEQUENCE__.state.page===6&&document.getElementById('tilawaAudio').currentTime>.4,null,{timeout:20000});console.log('NEXT PAGE',await status());await stop();
 }else if(mode==='next'){
  await start();await rate(slow);
  const pt=await p.evaluate(()=>{const hits=[...document.querySelectorAll('.r33PrintShell[data-r33-print-page="5"] .ayahHit[data-selectayah="29"]')];const hit=hits.find(x=>{let b=x.getBoundingClientRect();return b.width>0&&b.height>0&&b.top>0&&b.bottom<innerHeight});let b=hit?.getBoundingClientRect();return b?[b.left+b.width/2,b.top+b.height/2]:null});assert.ok(pt,'genuine last ayah29 hit');await p.touchscreen.tap(...pt);
  await p.waitForFunction(()=>{let s=__BASAIR_B345_SEQUENCE__.state;return s.exactAyahAudio&&s.exactAyah===29},null,{timeout:18000});await rate(slow);
  await p.evaluate(()=>{window.__handoff=[];window.__handTimer=setInterval(()=>{let s=__BASAIR_B345_SEQUENCE__.state,a=document.getElementById('tilawaAudio');if(s.page===6&&!a.paused&&!a.ended&&a.currentTime>0&&a.currentTime<7)window.__handoff.push({r:a.playbackRate,t:a.currentTime,src:a.currentSrc,active:__BASAIR_P371_AUDIO_PAGE_TIME__.status().active})},40)});
  await p.waitForFunction(()=>{let s=__BASAIR_B345_SEQUENCE__.state,a=document.getElementById('tilawaAudio');return s.page===6&&a.currentSrc.includes('Page006.mp3')&&!a.paused&&a.currentTime>.35},null,{timeout:70000});
  const expected=134.896327/240;await p.waitForFunction(expected=>{let s=__BASAIR_P371_AUDIO_PAGE_TIME__.status();return s.ready&&s.active&&Math.abs(s.targetRate-expected)<.03},expected,{timeout:20000});await rate(expected);
  const trace=await p.evaluate(()=>{clearInterval(__handTimer);return __handoff.filter(x=>x.src.includes('Page006.mp3'))});console.log('HANDOFF',JSON.stringify({samples:trace.length,min:Math.min(...trace.map(x=>x.r)),max:Math.max(...trace.map(x=>x.r)),first:trace[0]}));assert.ok(trace.length>0&&trace.every(x=>x.r<.7),'no return to 1x on audible next page');await stop();
 }else if(mode==='clip'){
  await start();await rate(slow);
  const pt=await p.evaluate(()=>{const hits=[...document.querySelectorAll('.r33PrintShell[data-r33-print-page="5"] .ayahHit[data-selectayah="28"]')];const hit=hits.find(x=>{let b=x.getBoundingClientRect();return b.width>0&&b.height>0&&b.top>0&&b.bottom<innerHeight});let b=hit?.getBoundingClientRect();return b?[b.left+b.width/2,b.top+b.height/2]:null});assert.ok(pt);await p.touchscreen.tap(...pt);
  await p.waitForFunction(()=>{let s=__BASAIR_B345_SEQUENCE__.state;return s.exactAyahAudio&&s.exactAyah===28},null,{timeout:16000});await rate(slow);
  await p.waitForFunction(()=>{let s=__BASAIR_B345_SEQUENCE__.state,a=document.getElementById('tilawaAudio');return s.exactAyahAudio&&s.exactAyah===29&&!a.paused&&a.currentTime>.3},null,{timeout:50000});await rate(slow);await stop();
 }else{
  await start();await rate(slow);await p.setViewportSize({width:820,height:388});await p.evaluate(()=>__BASAIR_RC20__.open());await tap('#p412LandscapeToggle');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible,null,{timeout:20000});await rate(slow);
  await tap('#p415FollowPause');await p.waitForFunction(()=>document.getElementById('tilawaAudio').paused);await tap('#p415FollowPause');await p.waitForFunction(()=>!document.getElementById('tilawaAudio').paused);await rate(slow);
  await tap('#p412Close');await stop();await p.setViewportSize({width:393,height:740});await tap('#dockSequence');await preview('0.5',fast);await start();await rate(fast);await stop();
 }
 console.log('PASS CASE',mode);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
