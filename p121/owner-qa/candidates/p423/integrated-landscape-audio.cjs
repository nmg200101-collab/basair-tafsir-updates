const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root='/workspace/shared/p423-integrated',fixture='/workspace/scratch/86497fd55a7f',web=root+'/web-root/assets/www';
const media=(r,f)=>{const b=fs.readFileSync(f),h={'access-control-allow-origin':'*','content-type':'audio/mpeg','accept-ranges':'bytes'},rng=r.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);if(!rng)return r.fulfill({body:b,headers:{...h,'content-length':String(b.length)}});const st=+rng[1],end=Math.min(b.length-1,rng[2]?+rng[2]:b.length-1);if(st>end)return r.fulfill({status:416,headers:{...h,'content-range':'bytes */'+b.length}});return r.fulfill({status:206,body:b.subarray(st,end+1),headers:{...h,'content-length':String(end-st+1),'content-range':'bytes '+st+'-'+end+'/'+b.length}})};
(async()=>{
const b=await chromium.launch({executablePath:fixture+'/p356/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files','--allow-universal-access-from-files']});
try{
const c=await b.newContext({viewport:{width:369,height:730},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});
await c.route('https://**/*',async r=>{
 const u=r.request().url(),n=u.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];
 if(n)for(const s of ['/p356/','/p369/pages/']){const f=fixture+s+n+'.jpg';if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}})}
 const m=u.match(/\/(Page\d{3}|\d{6})\.mp3$/)?.[1];
 if(m){const f=[fixture+'/p357/'+(u.includes('/Alafasy_64kbps/')?'Alafasy_64kbps/':u.includes('/Alafasy_128kbps/')?'Alafasy_128kbps/':'')+m+'.mp3',fixture+'/p376/media/'+m+'.mp3',fixture+'/p362-follow/media/'+m+'.mp3'].find(x=>fs.existsSync(x));if(f)return media(r,f)}
 return r.abort()
});
const p=await c.newPage();p.on('pageerror',e=>console.log('PAGEERROR',e.message));
const tap=s=>p.locator(s).filter({visible:true}).first().tap({timeout:12000});
const state=()=>p.evaluate(()=>({s:__BASAIR_P415_LANDSCAPE_FOLLOW__.session(),spread:__BASAIR_P412_SPREAD__.status(),clock:__BASAIR_P371_AUDIO_PAGE_TIME__.status(),media:document.getElementById('tilawaAudio').currentTime}));
const rate=async()=>p.evaluate(async()=>{const a=document.getElementById('tilawaAudio'),x=a.currentTime,t=performance.now();await new Promise(r=>setTimeout(r,4500));return (a.currentTime-x)/((performance.now()-t)/1000)});
await p.goto(pathToFileURL(web+'/index.html').href,{waitUntil:'commit'});
await p.waitForFunction(()=>window.BasairUniversalOTA&&window.__BASAIR_FACTORY_START__);
await p.evaluate(()=>window.__BASAIR_FACTORY_START__);
await p.waitForFunction(()=>BasairUniversalOTA.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح')),null,{timeout:35000});
assert.equal(await p.evaluate(()=>BasairUniversalOTA.baseVersion),716);
await p.waitForFunction(()=>__BASAIR_P412_SPREAD__&&__BASAIR_P415_LANDSCAPE_FOLLOW__&&__BASAIR_P371_AUDIO_PAGE_TIME__);
await p.evaluate(async()=>{for(const n of [5,6])await basairPack.downloadPage(n);__BASAIR_TILAWA_STEP132__.enter();openPage(5)});
await p.waitForFunction(()=>document.querySelector('#pageReading img[data-mushaf-page="5"]')?.naturalWidth>0);
await tap('#ayahSideHandle');await p.evaluate(()=>document.getElementById('p412LandscapeToggle').click());await p.setViewportSize({width:698,height:348});
await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible,null,{timeout:30000});
const rects=await p.evaluate(()=>{const o=document.getElementById('basairP412Spread'),b=o.querySelector('.p412-spread'),r=x=>{const q=x.getBoundingClientRect();return [q.left,q.right,q.top,q.bottom]};return{right:r(o.querySelector('header')),left:r(o.querySelector('footer')),leaves:[...b.querySelectorAll(':scope>.p412-leaf')].map(x=>[+x.dataset.page,...r(x)])}});
console.log('SIDE GEOMETRY',JSON.stringify(rects));assert.deepEqual(rects.leaves.map(x=>x[0]),[5,6]);assert.ok(rects.right[0]>=Math.max(...rects.leaves.map(x=>x[2]))-1);assert.ok(rects.left[1]<=Math.min(...rects.leaves.map(x=>x[1]))+1);
await tap('#p415FollowOpen');await p.waitForFunction(()=>document.getElementById('sequenceSheetV10').classList.contains('open'));
await p.locator('#sequenceReciterV17').selectOption('maher');await p.locator('#sequenceSpeedV10').selectOption('0.25');await p.locator('#p371AudioTimingMode').selectOption('target');
await p.waitForFunction(()=>__BASAIR_P371_AUDIO_PAGE_TIME__.status().preview&&__BASAIR_P371_AUDIO_PAGE_TIME__.status().ready,null,{timeout:18000});
await tap('#sequenceAudioV10');await p.waitForFunction(()=>{const a=document.getElementById('tilawaAudio');return a.currentTime>.4&&!a.paused&&__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.page===5&&__BASAIR_P412_SPREAD__.status().visible},null,{timeout:30000});
let speed=await rate();let s=await state();console.log('ACTIVE',JSON.stringify({speed,page:s.s.page,spread:s.spread,clock:s.clock}));assert.ok(Math.abs(speed-.50405442)<.08);assert.ok(s.clock.active);
await tap('#p415FollowPause');await p.waitForFunction(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.paused&&document.getElementById('tilawaAudio').paused);
const paused=await state();await p.waitForTimeout(650);let paused2=await state();assert.ok(Math.abs(paused2.media-paused.media)<.05);assert.equal(paused2.s.page,5);console.log('PAUSE PASS',paused.media,paused2.media);
await tap('#p412PageTools');await p.waitForFunction(()=>document.getElementById('ayahSideRail').classList.contains('open'));await p.evaluate(()=>__BASAIR_RC20__.close());await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible);assert.ok((await state()).s.paused);console.log('SIDE PAGE TOOLS PASS');
await tap('#p415FollowPause');await p.waitForFunction(()=>!__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.paused&&!document.getElementById('tilawaAudio').paused);speed=await rate();s=await state();assert.ok(Math.abs(speed-.50405442)<.08);assert.ok(s.clock.active);console.log('RESUME PASS',speed);
await tap('#p412Night');await p.waitForFunction(()=>document.body.classList.contains('dark'));assert.ok((await state()).s.page===5);console.log('NIGHT PASS');
await p.screenshot({path:root+'/integrated-landscape-audio.png'});
await tap('#p415FollowStop');await p.waitForFunction(()=>!__BASAIR_P415_LANDSCAPE_FOLLOW__.session()&&document.getElementById('tilawaAudio').paused);
await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible);assert.equal((await state()).spread.shown,5);console.log('STOP PASS');
await tap('#p412HideBars');await p.waitForFunction(()=>document.getElementById('basairP412Spread').classList.contains('p412-immersive'));await tap('#p412ShowBars');await p.waitForFunction(()=>!document.getElementById('basairP412Spread').classList.contains('p412-immersive'));console.log('FULLSCREEN PASS');
await tap('#p412Close');await p.waitForFunction(()=>!__BASAIR_P412_SPREAD__.status().enabled);assert.equal(await p.evaluate(()=>+document.getElementById('readerPageInput').value),5);
console.log('PASS V716 local browser landscape audio side controls and page retention')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})

