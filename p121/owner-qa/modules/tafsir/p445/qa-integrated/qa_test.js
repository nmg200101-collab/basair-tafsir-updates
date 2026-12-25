const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path'),assert=require('assert');
const base=path.resolve('p445-fixture/assets/www'),out=path.resolve('p445-narration/qa'),overlay=path.resolve('p445-fixture/overlay301');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{let f=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'');if(!f)f='index.html';let src=(f==='p121/factory-seq238-data.js'||f==='p121/universal-updates.js')?path.join(out,path.basename(f)):path.join(base,f);if(!fs.existsSync(src)||!fs.statSync(src).isFile()){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':mime[path.extname(src)]||'application/octet-stream'});fs.createReadStream(src).pipe(res)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
 const browser=await chromium.launch({executablePath:path.resolve('p445-fixture/browser/deb/usr/lib/chromium/chromium-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let err=[],passed=0;
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const page=await ctx.newPage();page.on('pageerror',e=>{err.push(String(e));console.error('PAGE',String(e))});
 await page.route('https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/**',async r=>{let key=new URL(r.request().url()).pathname.split('/p121/owner-qa/')[1];let f=key&&path.join(overlay,key);if(f&&fs.existsSync(f)&&fs.statSync(f).isFile())await r.fulfill({path:f,contentType:'application/json',headers:{'access-control-allow-origin':'*'}});else await r.abort()});
 await page.route('https://**/*',async r=>{if(r.request().url().startsWith('https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/'))await r.fallback();else await r.abort()});
 // Controlled native and media callback harness. No synthetic Quran and no
 // allegation of Android audio output: exercise exact API and events only.
 await page.addInitScript(()=>{
  window.__tts=[];window.__ttsStops=0;
  window.BasairNativeArabicTts={capabilities:()=>JSON.stringify({ready:true,voices:[{name:'qa-ar',lang:'ar-SA',localService:true}]}),speak:(id,text,rate,voice)=>{window.__tts.push({id,text,rate,voice});return true},stop:()=>{window.__ttsStops++}};
  window.__media=[];
  const proto=HTMLMediaElement.prototype;
  const nativeSrc=Object.getOwnPropertyDescriptor(proto,'src');
  Object.defineProperty(proto,'src',{configurable:true,get(){return this.__mockRecitationSrc??nativeSrc.get.call(this)},set(v){if(String(v).includes('everyayah.com/')){this.__mockRecitationSrc=String(v);return}nativeSrc.set.call(this,v)}});
  proto.play=function(){if(this.src.includes('everyayah.com')){window.__media.push(this);return Promise.resolve()}return Promise.resolve()};
  proto.pause=function(){if(this.src.includes('everyayah.com'))this.__qaPaused=true};
  proto.load=function(){};
  localStorage.setItem('basair:tafsir:natiq:p132:prefs',JSON.stringify({mode:'tafsir',sections:'all',rate:0.95,autoNext:false,voiceURI:'native:qa-ar',reciterId:'follow',p140ReligiousGuide:false,showShade:true,followSpeech:false}));
 });
 const ev=(event)=>page.evaluate(ev=>{let t=window.__tts.at(-1);window.__BASAIR_P133_NATIVE_TTS_EVENT__(t.id,ev)},event);
 const api=()=>page.evaluate(()=>window.__BASAIR_TAFSIR_NATIQ_P132__.status());
 async function expect(cond,msg){assert(cond,msg);passed++;console.log('PASS',passed,msg)}
 try{
  await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>window.__BASAIR_TAFSIR_NATIQ_P132__?.version==='P445-EXACT-NARRATION-LOCATION'&&window.__BASAIR_P436_SOURCE__&&window.__BASAIR_P437_PACKAGES__,{},{timeout:30000});
  console.log('APP',await page.evaluate(()=>({ota:BasairUniversalOTA.activeModules,reader:window.__BASAIR_TAFSIR_STEP2__?.state(),core:!!window.__BASAIR_TAFSIR_CORE__})));
  const r=await page.evaluate(async()=>{const x=window.__BASAIR_P435_EXPANDED__;let c=await x.checkContentUpdate();return x.installContentUpdate(c.digest)});
  await expect(r.installed===6,'exact signed live expanded feed + six packs installed');
  await page.evaluate(()=>window.__BASAIR_TAFSIR_STEP2__.open(1,3,'basair'));
  await page.waitForSelector('#tafsirReader.active #tafsirAyahs .v194T2Ayah .p144MicButton',{timeout:20000});
  await page.waitForFunction(()=>{let row=document.querySelector('#tafsirAyahs .v194T2Ayah');return window.__BASAIR_TAFSIR_NATIQ_P132__.segments(row).some(s=>s.text)});
  // User long press on original mic opens settings.
  const mic=page.locator('#tafsirAyahs .v194T2Ayah .p144MicButton').first();
  await mic.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(300);let b=await mic.boundingBox();console.log('mic',b,await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.outerHTML.slice(0,140),{x:b.x+b.width/2,y:b.y+b.height/2}));await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForTimeout(650);await page.mouse.up();
  await page.waitForSelector('#p144VoicePanel:not([hidden])');
  await expect(await page.locator('[data-p445-switch="showShade"]').getAttribute('aria-checked')==='true'&&await page.locator('[data-p445-switch="followSpeech"]').getAttribute('aria-checked')==='false','settings retain independent shade/follow toggles');
  await page.locator('[data-p132-close]').click();await page.waitForTimeout(970);
  await mic.click();await page.waitForFunction(()=>window.__tts.length>0);
  await expect((await api()).running&&!(await api()).sounding&&!(await page.locator('[data-p445-spoken]').count()),'no claimed speaking or shadow before native start event');
  await ev('start');await page.waitForFunction(()=>window.__BASAIR_TAFSIR_NATIQ_P132__.status().sounding);
  await expect((await api()).location.ayah===3&&await page.locator('#p445SpeechDock[data-phase="playing"]').count()===1&&await page.locator('[data-p445-spoken="active"]').count()===1,'actual native-start highlights the correct concise ayah location');
  const before=await page.evaluate(()=>({scroll:document.scrollingElement.scrollTop,count:__tts.length,chunk:__tts.at(-1).text}));
  await page.locator('#p445SpeechDock [data-p445-pause]').click();
  await expect((await api()).paused&&!(await api()).sounding&&await page.locator('[data-p445-spoken="paused"]').count()===1,'pause stops native chunk and retains paused location');
  await page.evaluate(()=>window.scrollBy(0,180));await page.waitForTimeout(100);
  const manual=await page.evaluate(()=>document.scrollingElement.scrollTop);
  await page.locator('#p445SpeechDock [data-p445-pause]').click();await page.waitForFunction(n=>window.__tts.length>n,before.count);
  await expect(await page.evaluate(t=>__tts.at(-1).text===t,before.chunk),'resume replays same interrupted clause (native lacks word boundary pause)');
  await ev('start');
  await expect(Math.abs(await page.evaluate(()=>document.scrollingElement.scrollTop)-manual)<3,'disabled follow never forces scroll on resumed voice');
  let n=await page.evaluate(()=>__tts.length);await ev('end');await page.waitForFunction(n=>__tts.length>n,n,{timeout:3000});
  await ev('start');
  await expect(await page.evaluate(()=>{let h=CSS.highlights.get('p445-spoken-passage');return !!h&&[...h].some(r=>r.toString().trim().length>0)}),'spoken prose clause highlighted by exact DOM Range');await page.screenshot({path:path.join(out,'concise-active.png')});
  await page.locator('#p445SpeechDock [data-p445-stop]').click();
  await expect(!(await api()).running&&await page.locator('[data-p445-spoken]').count()===0&&await page.locator('#p445SpeechDock[hidden]').count()===1,'stop clears active shade and dock');
  // Switch to expanded using exact installed source; same original microphone.
  await page.evaluate(()=>window.__BASAIR_TAFSIR_STEP2__.open(1,4,'basair-expanded'));
  await page.waitForFunction(()=>document.querySelector('#tafsirAyahs [data-t5-type="basair-expanded"][data-p434-source-status="verified-source"]'));
  const xm=page.locator('#tafsirAyahs .v194T2Ayah .p144MicButton').first();
  await xm.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(300);b=await xm.boundingBox();console.log('xm',b,await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.outerHTML.slice(0,140),{x:b.x+b.width/2,y:b.y+b.height/2}));await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForTimeout(650);await page.mouse.up();await page.waitForSelector('#p144VoicePanel:not([hidden])');
  await page.locator('[data-p445-switch="showShade"]').click();await page.locator('[data-p445-switch="followSpeech"]').click();await page.locator('[data-p132-option="mode"]').selectOption('recitation');await page.locator('[data-p144-next-switch]').click();
  await page.locator('[data-p132-close]').click();await page.waitForTimeout(1000);
  await xm.click();await page.waitForFunction(()=>__media.length>0);
  await expect((await api()).running&&!(await api()).sounding,'expanded recitation awaits real media playing signal');
  const initialMedia=await page.evaluate(()=>({src:__media.at(-1).src,rate:__media.at(-1).playbackRate,count:__media.length}));
  await expect(initialMedia.src.endsWith('/001004.mp3')&&initialMedia.rate===1,'correct Quran audio URL and natural speed (recorded Quran, not TTS)');
  await page.evaluate(()=>__media.at(-1).dispatchEvent(new Event('playing')));
  await expect((await api()).location.ayah===4&&await page.locator('[data-p445-spoken]').count()===0,'shade disabled: active voice status remains, no text shadow');await page.screenshot({path:path.join(out,'expanded-active.png')});
  // Pause reciter and resume via media bridge; only mark playing when callback arrives.
  await page.locator('#p445SpeechDock [data-p445-pause]').click();await expect((await api()).paused,'recording pauses');
  await page.locator('#p445SpeechDock [data-p445-pause]').click();
  await expect(!(await api()).paused&&!(await api()).sounding,'recording resume waits for playback confirmation');
  await page.evaluate(()=>__media.at(-1).dispatchEvent(new Event('playing')));await page.waitForFunction(()=>window.__BASAIR_TAFSIR_NATIQ_P132__.status().sounding);
  let previousCount=await page.evaluate(()=>__media.length);let row4=await page.locator('#tafsirAyahs .v194T2Ayah').first().getAttribute('data-t5-a');
  await page.evaluate(()=>__media.at(-1).dispatchEvent(new Event('ended')));
  await page.waitForFunction(n=>__media.length>n,previousCount,{timeout:12000});
  await page.evaluate(()=>__media.at(-1).dispatchEvent(new Event('playing')));await page.waitForFunction(()=>window.__BASAIR_TAFSIR_NATIQ_P132__.status().location?.ayah===5);
  await expect(await page.evaluate(()=>__media.at(-1).src.endsWith('/001005.mp3'))&&await page.locator('#tafsirAyahs .v194T2Ayah[data-t5-a="4"]').count()===1,'next audio ayah is exact and previous verse is retained');
  await page.locator('#p445SpeechDock [data-p445-stop]').click();
  await expect(!(await api()).running&&await page.locator('#p445SpeechDock[hidden]').count()===1,'expanded stop works after transition');
  await expect(err.length===0,'zero JS page errors');
  console.log('RESULT',passed,'PASS');
 }catch(e){console.error('FAIL',e.stack);console.log('STATE',await api().catch(()=>null));console.log('DOM',await page.evaluate(()=>{return {text:document.querySelector('#tafsirAyahs')?.innerText.slice(0,900),panel:document.querySelector('#p144VoicePanel')?.hidden,active:document.querySelector('#tafsirReader')?.className,tts:__tts,media:__media.map(x=>x.src),dock:document.querySelector('#p445SpeechDock')?.innerText,frame:document.querySelector('#p144SpeechFrame')?.innerText}}).catch(()=>null));process.exitCode=1}
 finally{await page.screenshot({path:path.join(out,'last-screen.png')}).catch(()=>{});await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
