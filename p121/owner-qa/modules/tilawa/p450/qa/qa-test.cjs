/* P450 actual V720 + signed live OTA304 + local candidate-only appended assets.
 * Run from project workspace: node p450-session/qa/qa-test.cjs
 * All network is blocked except the exact pinned OTA304 bytes served locally.
 * No protected release signing or publication. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),assert=require('assert');
const root=path.resolve('p447-root/fixture/assets/www'),overlay=path.resolve('p449-import/overlay304'),cand=path.resolve('p450-session/candidate');
const exe=path.resolve('p447-ui/browser/deb/usr/lib/chromium/chromium-headless-shell');
const manifestPath=path.resolve('p447-release/release.json');
const envelope=JSON.parse(fs.readFileSync(manifestPath)),manifest=JSON.parse(Buffer.from(envelope.payload,'base64').toString());
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),mime=f=>f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.json')?'application/json':f.endsWith('.html')?'text/html':f.endsWith('.woff2')?'font/woff2':f.endsWith('.png')?'image/png':f.endsWith('.jpg')?'image/jpeg':'application/octet-stream';
const assetFiles=['p450-session.css','p450-session.js'].map(name=>{let b=fs.readFileSync(path.join(cand,name));return{path:'modules/tilawa/p450/'+name,kind:name.split('.').at(-1),size:b.length,sha256:sha(b),data:b.toString('base64')}});
let pass=0;function ok(v,desc){assert(v,desc);console.log('PASS',++pass,desc)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let errors=[],browser,server;
 try{
  const raw=fs.readFileSync(path.join(root,'p121/factory-seq238-data.js'),'utf8');
  const factory=JSON.parse(raw.slice(raw.indexOf('=')+1).trim().replace(/;$/,''));
  let verified=0;
  for(const mod of manifest.modules)for(const a of mod.assets){const f=path.join(overlay,a.path);let b=fs.existsSync(f)?fs.readFileSync(f):Buffer.from(factory[a.path]||'','base64');assert(b.length===a.size&&sha(b)===a.sha256,'exact OTA304 '+a.path);verified++}
  ok(manifest.sequence===304&&manifest.modules.find(m=>m.id==='tilawa').version===412&&verified===144,'144 actual OTA304 asset hashes/lengths match');
  const appSig=fs.readFileSync(path.join(root,'p121/universal-updates.js'),'utf8'),key=appSig.match(/\bPUB\s*=\s*['"]([^'"]+)['"]/)[1];
  ok(crypto.verify('RSA-SHA256',Buffer.from(envelope.payload,'base64'),{key:Buffer.from(key,'base64'),format:'der',type:'spki'},Buffer.from(envelope.signature,'base64')),'OTA304 original RSA signature validated against V720 key');
  server=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';try{if(fs.statSync(f).isFile()){r.writeHead(200,{'Content-Type':mime(f)});return fs.createReadStream(f).pipe(r)}}catch(_){}r.writeHead(404);r.end()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port+'/';
  browser=await chromium.launch({executablePath:exe,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await ctx.newPage();page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERR',e.message)});
  await ctx.route('https://raw.githubusercontent.com/**',route=>{const u=new URL(route.request().url()),suffix=u.pathname.split('/p121/owner-qa/')[1],headers={'Access-Control-Allow-Origin':'*'};let f=suffix==='release.json'?manifestPath:suffix?.startsWith('modules/')?path.join(overlay,suffix):null;if(f&&fs.existsSync(f)){let b=fs.readFileSync(f);return route.fulfill({status:200,headers:{...headers,'Content-Type':mime(f),'Content-Length':String(b.length)},body:b})}return route.fulfill({status:404,headers})});
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|raw\.githubusercontent\.com).*/,r=>r.abort());
  const wait=async(fn,desc,limit=45000)=>{const start=Date.now();while(Date.now()-start<limit){const v=await page.evaluate(fn).catch(()=>false);if(v)return v;await sleep(130)}throw Error('timeout '+desc)};
  const info=()=>page.evaluate(()=>BasairUniversalOTA.info());
  await page.goto(base,{waitUntil:'domcontentloaded'});await wait(()=>window.BasairUniversalOTA?.activeModules?.includes('tilawa'),'factory start');
  for(let i=0;i<100;i++){if(!(await info()).pending)break;await sleep(150)}
  ok((await info()).sequence===300&&!(await info()).pending,'actual V720 factory300 boot committed');
  const release=await page.evaluate(()=>BasairUniversalOTA.check());ok(release.manifest.sequence===304,'signed OTA304 accepted by actual update loader');
  await page.evaluate(c=>BasairUniversalOTA.install(c,'manual'),release);await page.reload({waitUntil:'domcontentloaded'});await wait(()=>window.BasairUniversalOTA?.activeModules?.includes('tilawa'),'OTA304 boot');
  for(let i=0;i<180;i++){const x=await info();if(x.sequence===304&&!x.pending)break;await sleep(300)}
  ok((await info()).sequence===304&&!(await info()).pending,'genuine OTA304 active');
  // Seed the old position only; P450 must migrate this into normal Tilawa.
  const seeded=await page.evaluate(()=>{const p=__BASAIR_P327_READER__.map(2,6);const x={v:1,s:2,a:6,p,font:'uthmani',print:'original',newEdition:false,scale:100,reciter:'alafasy',scroll:null};localStorage.setItem('basair:last',JSON.stringify({s:2,a:6}));localStorage.setItem('basair:lastPage',JSON.stringify(p));localStorage.setItem('basair:tilawa-resume:v1',JSON.stringify(x));localStorage.setItem('stableFont','uthmani');localStorage.setItem('v129PrintMode','original');localStorage.setItem('hifzClonePos',JSON.stringify({s:114,a:3}));return x});
  // Local QA only: append candidate bytes in the actual active module, keep
  // every signed baseline module/asset unchanged; no release signature forged.
  await page.evaluate(async list=>{let db=await new Promise((r,j)=>{let q=indexedDB.open('basair:p121:universal:db',1);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});await new Promise((r,j)=>{let t=db.transaction('meta','readwrite'),st=t.objectStore('meta'),q=st.get('state');q.onsuccess=()=>{let state=q.result,mod=state.active.tilawa;for(const a of list){let {data,...item}=a;mod.assets.push(item);mod.files[item.path]=Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer}st.put(state,'state')};t.oncomplete=r;t.onerror=j});db.close()},assetFiles);
  await page.reload({waitUntil:'domcontentloaded'});await wait(()=>window.__BASAIR_P450_TILAWA_SESSIONS__?.status().ready,'new P450 owner ready');
  const status=()=>page.evaluate(()=>__BASAIR_P450_TILAWA_SESSIONS__.status());
  const view=()=>page.evaluate(()=>document.querySelector('.view.active')?.id);
  let s=await status();ok(s.mode==='tilawa'&&s.last==='tilawa'&&s.records.tilawa.checkpoint.s===seeded.s&&s.records.tilawa.checkpoint.a===seeded.a&&s.records.tilawa.checkpoint.p===seeded.p&&!s.records.review&&!s.records.memorize,'legacy checkpoint migrated only into normal Tilawa');
  const openIndex=async()=>{await page.locator('#bqStandaloneHome .bq-medallion[data-bq="tilawa"]').click();await page.waitForSelector('#tilawaIndex.active #p450SessionSelect',{timeout:20000})};
  const waitPlace=async(k,p)=>{await wait(()=>window.__BASAIR_P450_TILAWA_SESSIONS__?.status()?.ordinary,'reader active');for(let i=0;i<120;i++){let x=await status();if(!x.pending&&x.mode===k&&x.records[k]?.checkpoint.p===p&&await page.evaluate(p=>Number(document.getElementById('readerPageInput').value)===p,p))return x;await sleep(200)}throw Error('checkpoint '+k+' '+p+' '+JSON.stringify(await status()))};
  const select=async(k,p)=>{await page.locator('#p450SessionSelect').selectOption(k);return waitPlace(k,p)};
  const backIndex=async()=>{await page.evaluate(()=>window.bqNativeBack());await page.waitForSelector('#tilawaIndex.active #p450SessionSelect',{timeout:20000})};
  const goPage=async(k,p)=>{await page.locator('#v137PageInput').click();const button=page.locator('[data-b265-page="'+p+'"]');await button.waitFor({state:'visible',timeout:15000});await button.click();return waitPlace(k,p)};
  await openIndex();
  const layout=await page.evaluate(()=>{let r=document.getElementById('p450SessionRow'),a=document.getElementById('r108Entry'),b=document.getElementById('p450SessionCard'),x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return{sameRow:Math.abs(x.top-y.top)<2,children:r.children.length,clip:r.scrollWidth>r.clientWidth+2,widths:[x.width,y.width],options:[...document.getElementById('p450SessionSelect').options].map(o=>o.value)}});
  ok(layout.sameRow&&layout.children===2&&!layout.clip&&layout.widths.every(x=>x>95)&&layout.options.join(',')===',tilawa,review,memorize','compact side-by-side existing recording card + three session choices: '+JSON.stringify(layout));
  await page.screenshot({path:'p450-session/qa/index.png'});
  await page.locator('#r108EntryButton').click();await page.waitForSelector('#r108Sheet:not([hidden])',{timeout:15000});await page.evaluate(()=>window.bqNativeBack());await page.waitForSelector('#r108Sheet[hidden]',{state:'attached',timeout:15000});ok(await view()==='tilawaIndex','existing selected-recordings open and native Back preserved');await sleep(400);
  await select('tilawa',seeded.p);s=await status();
  ok(s.records.tilawa.checkpoint.a===seeded.a&&await page.evaluate(()=>document.getElementById('mushafReader').dataset.p450Session==='tilawa'&&!__BASAIR_B345_SEQUENCE__.state.running&&document.getElementById('tilawaAudio').paused),'normal legacy exact ayah resume without playing');
  await backIndex();await goPage('tilawa',3);await backIndex();await select('review',1);
  ok((await status()).records.tilawa.checkpoint.p===3&&(await status()).records.review.checkpoint.p===1,'review begins independently; normal progress unchanged');
  await backIndex();await goPage('review',4);await backIndex();await select('memorize',1);await backIndex();await goPage('memorize',5);
  s=await status();ok(s.records.tilawa.checkpoint.p===3&&s.records.review.checkpoint.p===4&&s.records.memorize.checkpoint.p===5&&s.last==='memorize','three independent checkpoints through actual reader index/back routes');
  ok(await page.evaluate(()=>!document.body.matches('.h25-hifz,.h90-review,.h100-teacher')&&__BASAIR_READER_ISOLATION_493__.status().section==='tilawa'&&JSON.parse(localStorage.getItem('hifzClonePos')).a===3),'review and new memorization are still ordinary Tilawa; isolated Hifz sentinel unchanged');
  await backIndex();await sleep(420);await page.evaluate(()=>window.bqNativeBack());await page.waitForSelector('#home.active',{state:'attached',timeout:20000});
  await page.locator('#bqStandaloneHome [data-bq="follow-options"]').click();
  await page.waitForSelector('#bqp89Follow:not([hidden]) #p450FollowSessions [data-p450-resume="review"]',{timeout:20000});
  ok(await page.evaluate(()=>{let h=document.querySelector('#bqp89Follow #bqp89Cards');return h.querySelectorAll('[data-p450-resume]').length===3&&h.querySelectorAll('[data-p89-go]').length===4&&h.querySelector('[data-p89-go="hifz"]')&&h.querySelector('[data-p89-go="audio"]')&&h.querySelector('[data-p89-go="tafsir"]')&&h.querySelector('[data-p89-go="library"]')}),'three Tilawa cards in existing P89 dialog; other four original entries retained');
  await page.screenshot({path:'p450-session/qa/home-options.png'});
  await page.locator('#p450FollowSessions [data-p450-resume="review"]').click();await waitPlace('review',4);
  ok(await page.evaluate(()=>document.getElementById('bqp89Follow').hidden&&!__BASAIR_B345_SEQUENCE__.state.running&&__BASAIR_P371_AUDIO_PAGE_TIME__.status().pageDurationLinked===false),'Home explicit review resume closes existing dialog, no autoplay; natural media policy preserved');
  // Use the real protected controller and verify start/stop keeps the
  // current identity. No audible native Android/remote audio assertion.
  const started=await page.evaluate(()=>{__BASAIR_P371_FOLLOW_SETTINGS__?.selectMode?.('silent');return __BASAIR_B345_SEQUENCE__.startSilent()});
  await wait(()=>__BASAIR_B345_SEQUENCE__.state.running,'protected silent follow running',20000);
  ok((await status()).mode==='review'&&await page.evaluate(()=>__BASAIR_B345_SEQUENCE__.state.mode==='silent'&&document.getElementById('tilawaAudio').paused),'existing silent follow starts in reviewed session without changing identity');
  await page.evaluate(()=>__BASAIR_B345_SEQUENCE__.stop());await wait(()=>!__BASAIR_B345_SEQUENCE__.state.running,'protected stop');
  ok((await status()).mode==='review','same identity after protected follow stop');
  const prefs0=await page.evaluate(()=>({font:localStorage.getItem('stableFont'),print:localStorage.getItem('v129PrintMode'),rate:__BASAIR_P371_AUDIO_PAGE_TIME__.selectedVoiceRate()}));
  await page.setViewportSize({width:844,height:390});await sleep(500);await page.setViewportSize({width:390,height:844});await sleep(850);
  ok((await status()).mode==='review'&&await page.evaluate(()=>document.querySelector('#mushafReader.active')&&Number(document.getElementById('readerPageInput').value)===4),'viewport landscape/portrait transition retains review position (native force-orientation not simulated)');
  // Cold offline local document restart; no upstream URL allowed.
  await backIndex();await sleep(420);await page.evaluate(()=>window.bqNativeBack());await page.waitForSelector('#home.active',{state:'attached',timeout:20000});
  await page.reload({waitUntil:'domcontentloaded'});await wait(()=>window.__BASAIR_P450_TILAWA_SESSIONS__?.status().ready,'cold offline reload');
  s=await status();ok(s.records.tilawa.checkpoint.p===3&&s.records.review.checkpoint.p===4&&s.records.memorize.checkpoint.p===5,'all records survive offline cold reload');
  await page.locator('#bqStandaloneHome [data-bq="follow-options"]').click();await page.waitForSelector('[data-p450-resume="memorize"]',{timeout:20000});await page.locator('[data-p450-resume="memorize"]').click();await waitPlace('memorize',5);
  const prefs1=await page.evaluate(()=>({font:localStorage.getItem('stableFont'),print:localStorage.getItem('v129PrintMode'),rate:__BASAIR_P371_AUDIO_PAGE_TIME__.selectedVoiceRate()}));
  ok(JSON.stringify(prefs0)===JSON.stringify(prefs1),'font, print and selected natural audio rate stay shared across sessions/restart');
  await backIndex();await sleep(420);await page.evaluate(()=>window.bqNativeBack());await page.waitForSelector('#home.active',{state:'attached',timeout:20000});
  await page.locator('#bqStandaloneHome [data-bq="resume"]').click();await waitPlace('memorize',5);
  ok((await status()).last==='memorize','existing direct Continue resumes the last actual identity');
  ok(errors.length===0,'zero JS page errors');
  console.log('RESULT',pass,'PASS',JSON.stringify(assetFiles.map(({path,size,sha256})=>({path,size,sha256}))));
 }catch(e){console.error('FAIL',e.stack);process.exitCode=1}
 finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
