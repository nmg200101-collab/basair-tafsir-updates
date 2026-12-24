const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{pathToFileURL}=require('node:url');
const fixture=process.env.FIXTURE_ROOT||'/workspace/scratch/86497fd55a7f';
const web=process.env.V716_WEB||__dirname+'/web-root/assets/www';
const local=n=>fs.existsSync(path.join(__dirname,n))?path.join(__dirname,n):path.resolve(__dirname,'../../modules/tilawa/p423',n);
const media=(r,f)=>{const b=fs.readFileSync(f),h={'access-control-allow-origin':'*','content-type':'audio/mpeg','accept-ranges':'bytes'},rng=r.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);if(!rng)return r.fulfill({body:b,headers:{...h,'content-length':String(b.length)}});const st=+rng[1],end=Math.min(b.length-1,rng[2]?+rng[2]:b.length-1);if(st>end)return r.fulfill({status:416,headers:{...h,'content-range':'bytes */'+b.length}});return r.fulfill({status:206,body:b.subarray(st,end+1),headers:{...h,'content-length':String(end-st+1),'content-range':'bytes '+st+'-'+end+'/'+b.length}})};
(async()=>{
const b=await chromium.launch({executablePath:fixture+'/p356/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files','--allow-universal-access-from-files']});
try{
const ctx=await b.newContext({viewport:{width:369,height:730},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});
let delayMedia=0;
await ctx.route('https://**/*',async r=>{
 const u=r.request().url(),n=u.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];
 if(n)for(const s of ['/p356/','/p369/pages/']){const f=fixture+s+n+'.jpg';if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}})}
 const m=u.match(/\/(Page\d{3}|\d{6})\.mp3$/)?.[1];
 if(m){const f=[fixture+'/p357/'+(u.includes('/Alafasy_64kbps/')?'Alafasy_64kbps/':u.includes('/Alafasy_128kbps/')?'Alafasy_128kbps/':'')+m+'.mp3',fixture+'/p376/media/'+m+'.mp3',fixture+'/p362-follow/media/'+m+'.mp3'].find(x=>fs.existsSync(x));if(f){if(delayMedia&&m==='Page005')await new Promise(r=>setTimeout(r,delayMedia));return media(r,f)}}
 return r.abort()
});
const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGEERROR',e.message));
const tap=sel=>p.locator(sel).filter({visible:true}).first().tap({timeout:12000});
await p.goto(pathToFileURL(web+'/index.html').href,{waitUntil:'commit'});
await p.waitForFunction(()=>window.BasairUniversalOTA&&window.__BASAIR_FACTORY_START__);
await p.evaluate(()=>window.__BASAIR_FACTORY_START__);
await p.waitForFunction(()=>BasairUniversalOTA.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح')),null,{timeout:35000});
assert.equal(await p.evaluate(()=>BasairUniversalOTA.baseVersion),716);
// Use immutable, locally built V716 factory bytes as they stand; no test module injection.

await p.waitForFunction(()=>window.__BASAIR_P412_SPREAD__&&window.__BASAIR_P415_LANDSCAPE_FOLLOW__&&window.__BASAIR_P399_DIGITAL_INK__,null,{timeout:30000});
await p.evaluate(async()=>{for(const n of [5,6])await basairPack.downloadPage(n);__BASAIR_TILAWA_STEP132__.enter();openPage(5)});
await p.waitForFunction(()=>document.querySelector('#pageReading img[data-mushaf-page="5"]')?.naturalWidth>0);
await p.evaluate(()=>__BASAIR_RC20__.open());
if(await p.locator('#p423DisplayFonts').isVisible())await tap('#p423DisplayFonts');
await tap('#v181FontPrimary [data-v181font="'+(process.env.FONT||'digital')+'"]');
await p.evaluate(()=>__BASAIR_RC20__.close());
await p.waitForFunction(()=>document.body.classList.contains('stableDigital'));
assert.equal(await p.evaluate(()=>__BASAIR_P316_SHADE__.change('word')),true);
await tap('#ayahSideHandle');await p.evaluate(()=>document.getElementById('p412LandscapeToggle').click());await p.setViewportSize({width:698,height:348});
await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible&&__BASAIR_P412_SPREAD__.status().fit?.ok,null,{timeout:30000});console.log('DIGITAL SPREAD READY',await p.evaluate(()=>__BASAIR_P412_SPREAD__.status()));
const snapshot=()=>p.evaluate(()=>{
 const z=__BASAIR_P415_LANDSCAPE_FOLLOW__.session(),st=__BASAIR_P415_LANDSCAPE_FOLLOW__.status(),o=document.querySelector('#basairP412Spread'),l=o.querySelector('.p412-spread>.p412-leaf[data-page="5"]'),v=[...l.querySelectorAll('[data-p415-ayah]')],words=[...l.querySelectorAll('[data-p415-word]')],other=[...o.querySelectorAll('.p412-spread>.p412-leaf:not([data-page="5"]) [data-p415-ayah]')];const n=words[0],m=v.find(w=>w!==n),a=document.getElementById('tilawaAudio'),cue=__BASAIR_P350_CUE__?.visual?.();
 return {st,session:z&&{page:z.page,mode:z.mode,key:z.key,paused:z.paused,progress:z.s.progress},words:words.map(x=>[+x.dataset.s,+x.dataset.selectayah,+x.dataset.wordpos,x.textContent]),ayah:v.map(x=>[+x.dataset.s,+x.dataset.selectayah,+x.dataset.wordpos]),other:other.length,first:l.querySelector('.quranWord[data-wordpos]')?.textContent,wordBG:n&&getComputedStyle(n).backgroundColor,ayahBG:m&&getComputedStyle(m).backgroundColor,inkBox:n&&getComputedStyle(n).boxShadow,visible:!o.hidden,media:{time:a.currentTime,paused:a.paused,rate:a.playbackRate},cue:cue?.word&&[+cue.word.dataset.s,+cue.word.dataset.selectayah,+cue.word.dataset.wordpos],cueMark:cue?.mark}
});
const enforce=z=>{assert.equal(z.words.length,1,JSON.stringify(z));assert.ok(z.ayah.length>0);assert.equal(z.other,0);assert.ok(z.ayah.every(x=>x[0]===z.words[0][0]&&x[1]===z.words[0][1]));assert.notEqual(z.wordBG,z.ayahBG);assert.ok(z.wordBG!=='rgba(0, 0, 0, 0)'&&z.inkBox!=='none');assert.equal(z.st.word,z.words[0][2]);};
const watchFirst=()=>p.evaluate(()=>{window.__inkFirst=null;window.__inkStart=performance.now();const o=document.querySelector('#basairP412Spread');window.__inkWatch?.disconnect();window.__inkWatch=new MutationObserver(()=>{const w=o.querySelector('.p412-spread>.p412-leaf[data-page="5"] [data-p415-word]');if(!o.hidden&&w&&!window.__inkFirst){const a=document.getElementById('tilawaAudio');window.__inkFirst={elapsed:performance.now()-window.__inkStart,s:+w.dataset.s,a:+w.dataset.selectayah,pos:+w.dataset.wordpos,text:w.textContent,src:__BASAIR_P415_LANDSCAPE_FOLLOW__.status().source,media:a.currentTime,mediaPaused:a.paused}}});window.__inkWatch.observe(o,{attributes:true,subtree:true,attributeFilter:['hidden','data-p415-word']})});
const first=()=>p.evaluate(()=>window.__inkFirst);
const readyWord=()=>p.waitForFunction(()=>!document.querySelector('#basairP412Spread').hidden&&document.querySelector('#basairP412Spread .p412-spread>.p412-leaf[data-page="5"] [data-p415-word]'),null,{timeout:12000});
const start=async(mode)=>{
 await tap('#p415FollowOpen');await p.waitForFunction(()=>document.getElementById('sequenceSheetV10').classList.contains('open'));
 await p.locator('#sequenceSpeedV10').selectOption('0.25');
 if(mode==='audio'){await p.locator('#sequenceReciterV17').selectOption('maher');await p.locator('#p371AudioTimingMode').selectOption('target')}
 await watchFirst();await tap(mode==='audio'?'#sequenceAudioV10,#sequenceAudioV178':'#sequenceSilentV10,#sequenceSilentV178');await readyWord();
 await p.waitForFunction(()=>!!window.__inkFirst);const q=await first();console.log('FIRST '+mode,JSON.stringify(q));assert.equal(q.s,2);assert.equal(q.a,25);assert.equal(q.pos,1);assert.ok(q.elapsed<2000,JSON.stringify(q));
 let now=await snapshot();enforce(now);console.log('ACTIVE '+mode,JSON.stringify(now));
};
if(process.env.MODE!=='audio'){await start('silent');
if(process.env.DIAG_ONLY){await p.waitForTimeout(2200);console.log('NATIVE START DIAG',await p.evaluate(()=>{const s=__BASAIR_B345_SEQUENCE__.state,h=document.getElementById('stableDigitalHost'),n=h.querySelector('.quranWord');return {page:s.page,progress:s.progress,heartbeat:s.heartbeat,surfaceBusy:s.surfaceBusy,normalAnchorFontPx:s.normalAnchorFontPx,lastReason:s.lastReason,staticPage:h.dataset.b327Page,staticFont:h.dataset.b327FontSize,fit:h.dataset.p423Layout,actualFont:n&&getComputedStyle(n).fontSize,stack:!!document.getElementById('b345NormalStack'),ready:document.querySelectorAll('#b345NormalStack [data-b345-ready="1"]').length}}));return}
try{await p.waitForFunction(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.status().word>1,null,{timeout:18000})}catch(e){console.log('SILENT CLOCK DIAG',await p.evaluate(()=>{const s=__BASAIR_B345_SEQUENCE__.state;return {page:s.page,progress:s.progress,pageStartAt:s.pageStartAt,duration:s.selectedDurationMs,surfaceBusy:s.surfaceBusy,normalReady:s.normalPreloadPending,lastReason:s.lastReason,anchor:s.normalAnchorFontPx,staticFont:document.getElementById('stableDigitalHost')?.dataset.b327FontSize,stackReady:document.querySelectorAll('#b345NormalStack .b345ExactPage[data-b345-ready=1]').length,clock:performance.now()}}));throw e}let z=await snapshot();enforce(z);console.log('SILENT MOVEMENT',JSON.stringify(z));
await tap('#p415FollowPause');await p.waitForFunction(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.paused);
const held=await snapshot();await p.waitForTimeout(900);let held2=await snapshot();assert.deepEqual(held2.words,held.words);console.log('SILENT HOLD PASS',JSON.stringify(held2.words));
await tap('#p415FollowPause');await p.waitForFunction(()=>!__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.paused);
// Real landscape tap to choose the next verse, not a test-only state patch.
await p.evaluate(()=>{window.__retargetInk=null;const o=document.querySelector('#basairP412Spread');window.__rtWatch=new MutationObserver(()=>{const n=o.querySelector('.p412-spread>.p412-leaf[data-page="5"] [data-p415-word][data-selectayah="26"]');if(n&&!window.__retargetInk)window.__retargetInk={s:+n.dataset.s,a:+n.dataset.selectayah,w:+n.dataset.wordpos};});window.__rtWatch.observe(o,{attributes:true,subtree:true,attributeFilter:['data-p415-word']})});
await tap('#basairP412Spread .p412-spread>.p412-leaf[data-page="5"] .quranWord[data-s="2"][data-selectayah="26"][data-wordpos="1"]');
await p.waitForFunction(()=>!!window.__retargetInk||(__BASAIR_P415_LANDSCAPE_FOLLOW__.status().ayah===26&&__BASAIR_P415_LANDSCAPE_FOLLOW__.status().word>0),null,{timeout:8000}).catch(async e=>{console.log('RETARGET DIAG',await p.evaluate(()=>{let s=__BASAIR_B345_SEQUENCE__.state;return {selectedSurah:window.selectedSurah,selectedAyah:window.selectedTilawaAyah,retargets:s.digitalRetargets,hold:s.manualHoldPage,progress:s.progress,reason:s.lastReason,paint:__BASAIR_P415_LANDSCAPE_FOLLOW__.status(),rt:window.__retargetInk}}));throw e;});
const rt=await p.evaluate(()=>window.__retargetInk||{s:__BASAIR_P415_LANDSCAPE_FOLLOW__.status().surah,a:26,w:__BASAIR_P415_LANDSCAPE_FOLLOW__.status().word});assert.equal(rt.s,2);assert.equal(rt.a,26);assert.ok(rt.w>=1);console.log('RETARGET OBSERVER',rt);
console.log('SILENT RETARGET PASS',JSON.stringify(await snapshot()));
// Public mode preference is the actual P316 setting action (not a test hook).
await p.evaluate(()=>__BASAIR_P316_SHADE__.change('ayah'));await p.waitForFunction(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.status().word===0&&__BASAIR_P415_LANDSCAPE_FOLLOW__.status().hasInk);
await p.evaluate(()=>__BASAIR_P316_SHADE__.change('word'));await readyWord();console.log('MODE SWITCH PASS');
await tap('#p415FollowStop');await p.waitForFunction(()=>!__BASAIR_P415_LANDSCAPE_FOLLOW__.session()&&!document.querySelector('#basairP412Spread .p412-spread>.p412-leaf [data-p415-ayah]'));
}
let z;
if(process.env.MODE==='silent')return;
// Reset actual canonical page through user route for full-page audio start.
await p.evaluate(()=>openPage(5));await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===5);
delayMedia=900;
await start('audio');
delayMedia=0;
await p.waitForFunction(()=>{const s=__BASAIR_P415_LANDSCAPE_FOLLOW__.status();const a=document.getElementById('tilawaAudio');return a.currentTime>1&&!a.paused&&s.word>0&&!s.guide},null,{timeout:22000}).catch(async e=>{console.log('AUDIO DIAG',JSON.stringify(await snapshot()));throw e});
await p.waitForFunction(()=>{const s=__BASAIR_P415_LANDSCAPE_FOLLOW__.status();return s.word>1&&!s.guide},null,{timeout:18000});
z=await snapshot();enforce(z);console.log('AUDIO MOVEMENT',JSON.stringify(z));
const owner=await p.evaluate(()=>__BASAIR_P350_CUE__?.visual?.()?.word?.dataset?.wordpos||0);if(owner){await p.waitForFunction(()=>{const s=__BASAIR_P415_LANDSCAPE_FOLLOW__.status(),w=__BASAIR_P350_CUE__?.visual?.()?.word;return w&&s.word===+w.dataset.wordpos&&s.ayah===+w.dataset.selectayah&&s.surah===+w.dataset.s},null,{timeout:5000});console.log('P350 WORD ID MATCH PASS',JSON.stringify(await snapshot()))}else{assert.ok(['audio-clock','audio-exact-clock','audio-owner'].includes(z.st.source));console.log('Canonical P350 visual not yet available under spread; verified live audio-clock fallback active',z.st.source)}
await tap('#p415FollowPause');await p.waitForFunction(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.paused);
let audioHold=await snapshot();await p.waitForTimeout(900);let audioHold2=await snapshot();assert.deepEqual(audioHold.words,audioHold2.words);assert.ok(Math.abs(audioHold.media.time-audioHold2.media.time)<.05);console.log('AUDIO HOLD PASS');
await tap('#p412Night');await p.waitForFunction(()=>document.body.classList.contains('dark'));z=await snapshot();enforce(z);await p.screenshot({path:__dirname+'/landscape-word-night.png'});console.log('NIGHT PASS',z.wordBG,z.ayahBG);
await tap('#p415FollowPause');await p.waitForFunction(()=>!__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.paused);
await tap('#p415FollowStop');await p.waitForFunction(()=>!__BASAIR_P415_LANDSCAPE_FOLLOW__.session()&&!document.querySelector('#basairP412Spread .p412-spread>.p412-leaf [data-p415-ayah]'));
console.log('PASS digital landscape '+(process.env.MODE||'silent/audio')+' word + ayah shadow');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
