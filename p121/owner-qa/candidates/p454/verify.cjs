/* Local acceptance through real V720 / signed OTA306, with only candidate
 * module bytes substituted in a private browser's isolated runtime store.
 * No production signing, publishing, or claims of physical Android QA. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),assert=require('node:assert/strict');
const root=path.resolve('p452-fixture/assets/www'), env=JSON.parse(fs.readFileSync('p452-fixture/release306.json')),m=JSON.parse(Buffer.from(env.payload,'base64'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'), sleep=ms=>new Promise(r=>setTimeout(r,ms));
const all=new Map(),factory=JSON.parse(fs.readFileSync(root+'/p121/factory-seq238-data.js','utf8').split('=',1)[0]?fs.readFileSync(root+'/p121/factory-seq238-data.js','utf8').slice(fs.readFileSync(root+'/p121/factory-seq238-data.js','utf8').indexOf('=')+1).trim().replace(/;$/,''):'{}');
for(const mod of m.modules)for(const a of mod.assets){let b=['p452-fixture/overlay306/','p452-fixture/overlay305/','p451-integrated/','p452-fixture/overlay304/'].map(f=>f+a.path).filter(f=>fs.existsSync(f)).map(f=>fs.readFileSync(f)).find(b=>b.length===a.size&&sha(b)===a.sha256);if(!b)b=Buffer.from(factory[a.path]||'','base64');assert(b.length===a.size&&sha(b)===a.sha256,'bad '+a.path);all.set(a.path,b)}
const pub=fs.readFileSync(root+'/p121/universal-updates.js','utf8').match(/\bPUB\s*=\s*['"]([^'"]+)['"]/)[1];assert(crypto.verify('RSA-SHA256',Buffer.from(env.payload,'base64'),{key:Buffer.from(pub,'base64'),format:'der',type:'spki'},Buffer.from(env.signature,'base64')));console.log('VERIFIED signed 306 assets',all.size);
const mime=f=>f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.json')?'application/json':f.endsWith('.html')?'text/html':f.endsWith('.png')?'image/png':f.endsWith('.jpg')?'image/jpeg':f.endsWith('.woff2')?'font/woff2':'application/octet-stream';
const changed={'modules/tilawa/p442/p442-offline-storage.js':'p454-offline-storage.js','modules/tilawa/p432/p310-local-page-worker.js':'p454-local-page-worker.js'};
(async()=>{const server=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';try{if(fs.statSync(f).isFile()){r.writeHead(200,{'Content-Type':mime(f)});return fs.createReadStream(f).pipe(r)}}catch(_){}r.writeHead(404);r.end()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const profile=path.resolve('p454-prep/profiles/run-'+process.pid),errors=[],reads=new Map(),native=process.env.NATIVE==='1',N=+(process.env.PAGES||12),baseline=process.env.BASELINE==='1';
 let ctx,p;
 async function launch(){
  ctx=await chromium.launchPersistentContext(profile,{executablePath:process.env.CHROMIUM||path.resolve('p452-fixture/browser/deb/usr/lib/chromium/chromium-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await ctx.addInitScript(({native})=>{window.addEventListener('basair-p121-module-error',e=>window.qaModuleError?.(e.detail));if(!localStorage.getItem('p454qa')){localStorage.setItem('p454qa','1');localStorage.setItem('basair:p429:prep-enabled','off');localStorage.setItem('stableFont','original');localStorage.setItem('v129PrintMode','original');localStorage.setItem('basair.p228.skin','off')}if(native)window.BasairNativeMushaf={importStatus:()=>JSON.stringify({available:true,total:604})}}, {native});
  await ctx.route('https://**/*',r=>{const u=new URL(r.request().url()),s=u.pathname.split('/p121/owner-qa/')[1],h={'Access-Control-Allow-Origin':'*'};if(s){const data=s==='release.json'?Buffer.from(JSON.stringify(env)):all.get(s);if(data)return r.fulfill({status:200,headers:{...h,'Content-Type':mime(s),'Content-Length':String(data.length)},body:data})}
   const page=u.hostname==='basair-offline.invalid'?u.pathname.match(/^\/mushaf\/(\d+)$/)?.[1]:u.pathname.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];if(page){let n=+page,f=path.resolve('p454-prep/fixtures/'+n+'.jpg');reads.set(n,(reads.get(n)||0)+1);if(fs.existsSync(f))return r.fulfill({status:200,path:f,headers:{...h,'Content-Type':'image/jpeg'}})}
   return r.fulfill({status:404,headers:h})});
  p=ctx.pages()[0]||await ctx.newPage();p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERROR',e.message)});await p.exposeFunction('qaModuleError',e=>{errors.push(e.message);console.log('MODULE_ERROR',JSON.stringify(e))});
 }
 const base='http://127.0.0.1:'+server.address().port+'/';
 const status=()=>p.evaluate(()=>__BASAIR_P429_PREP__.status()), off=()=>p.evaluate(()=>__BASAIR_P244_OFFLINE__.status()).catch(()=>null), ready=async()=>p.waitForFunction(()=>window.__BASAIR_P429_PREP__&&window.__BASAIR_P230_RESOURCES__&&window.BasairUniversalOTA,null,{timeout:30000});
 try{
 await launch();await p.goto(base,{waitUntil:'domcontentloaded'});await ready();await p.evaluate(()=>window.__BASAIR_FACTORY_START__);
 // Root already verified actual original signed306 activation and cold recovery.
 // Inject exact signed306 module bytes in this isolated QA browser so this
 // regression is focused on prep, not repetition of updater QA.
 const replacements=baseline?[]:Object.entries(changed).map(([p,f])=>{const b=fs.readFileSync('p454-prep/candidate/'+f);return {path:p,b:b.toString('base64'),sha:sha(b)}});
 await p.evaluate(async({manifest,replacements})=>{
  const active={};for(const m of manifest.modules){const assets=m.assets.map(a=>({...a})),files={};
   for(const a of assets){let file=replacements.find(x=>x.path===a.path),b;if(file){b=Uint8Array.from(atob(file.b),c=>c.charCodeAt(0)).buffer;a.size=b.byteLength;a.sha256=file.sha}else{const r=await fetch('https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/'+a.path);if(!r.ok)throw Error('QA asset '+a.path);b=await r.arrayBuffer()}files[a.path]=b}
   active[m.id]={version:m.version,assets,files}
  }
  let db=await new Promise((res,rej)=>{let q=indexedDB.open('basair:p121:universal:db',1);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
  await new Promise((res,rej)=>{let t=db.transaction('meta','readwrite');t.objectStore('meta').put({active,previous:null,trial:null,highestSequence:306},'state');t.oncomplete=res;t.onerror=()=>rej(t.error)});db.close();
 },{manifest:m,replacements});
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 await p.waitForFunction(async()=>{let x=await BasairUniversalOTA.info();return x.appVersion===720&&x.sequence===306&&!x.pending&&x.modules.some(m=>m.id==='tilawa'&&m.version===414)},null,{timeout:30000});
 if(!baseline)await p.waitForFunction(()=>typeof __BASAIR_P244_OFFLINE__?.readVerifiedSource==='function',null,{timeout:20000});console.log('QA activated exact signed306 base + isolated candidate',!baseline);
 // Actual local source downloads, not generated fake page images. Native
 // simulation uses exact known route and SHA-verified files, never claims
 // actual Android native package import.
 if(!native){await p.evaluate(async n=>{for(let i=1;i<=n;i++){const q=await basairPack.downloadPage(i);if(!q?.blob)throw Error('source download '+i)}},N);console.log('downloaded actual pages',N)}
 await p.locator('#bqStandaloneHome .bq-medallion[data-bq="tilawa"]').click();await p.waitForSelector('#tilawaIndex.active #p450SessionSelect');
 await p.evaluate(()=>{stableSetFont('original',false);openPage(3)});await p.waitForFunction(()=>document.querySelector('#mushafReader.active img[data-mushaf-page="3"]')?.naturalWidth>0,null,{timeout:25000}).catch(async e=>{console.log('READER_DEBUG',await p.evaluate(()=>({views:[...document.querySelectorAll('.view.active')].map(x=>x.id),body:document.body.className,stable:localStorage.getItem('stableFont'),page:document.getElementById('readerPageInput')?.value,imgs:[...document.querySelectorAll('#mushafReader img')].map(x=>[x.src,x.dataset.mushafPage,x.naturalWidth]).slice(0,4),stage:document.querySelector('#mushafText')?.textContent?.slice(0,100)})));await p.screenshot({path:'p454-prep/reader-debug.png'});throw e});
 if(process.env.NEWVIEW){await p.evaluate(()=>{localStorage.setItem('hifzClonePos',JSON.stringify({s:114,a:3}));__BASAIR_RC20__.open()});await p.locator('#p423DisplayPrints').click();await p.waitForSelector('#p228NativeEdition');await p.locator('#p228NativeEdition').click();await p.waitForFunction(()=>document.querySelector('#mushafReader.active .localPageStage .p228V4NativeSurface')?.naturalWidth>0||+document.querySelector('#mushafReader.active .p266VerifiedCanvas')?.dataset.p266Page===3,null,{timeout:30000});console.log('NEW PRINT page3 ready');}
 await p.evaluate(()=>__BASAIR_RC20__.open());await p.waitForSelector('#p429PrepareTool');await p.locator('#p429PrepareTool').click();await p.waitForSelector('#p429PreparePanel[open]');assert(await p.locator('#p429PrepareRows').isVisible());
 let before=await status();console.log('BEFORE',JSON.stringify(before));
 if(process.env.STORAGE){await p.evaluate(()=>{window.__qaOriginalEstimate=navigator.storage.estimate.bind(navigator.storage);Object.defineProperty(navigator.storage,'estimate',{configurable:true,value:async()=>({quota:100*1024*1024,usage:99*1024*1024})})})}

 let row=p.locator('#p429PrepareRows [data-mode="new-original"]').locator('..').locator('button');await row.click();let started=Date.now();
 if(process.env.STORAGE){await p.waitForFunction(()=>__BASAIR_P429_PREP__.status().editions.find(x=>x.mode==='new-original').state==='storage',null,{timeout:30000});const low=await status();console.log('LOW_STORAGE',JSON.stringify(low.editions.find(x=>x.mode==='new-original')));assert(low.editions.find(x=>x.mode==='new-original').prepared<N);const inv=await p.evaluate(()=>__BASAIR_P244_OFFLINE__.preparedInventory());if(!native)assert(inv.source.length>=N);await p.evaluate(()=>{Object.defineProperty(navigator.storage,'estimate',{configurable:true,value:window.__qaOriginalEstimate});__BASAIR_P429_PREP__.resume()});}

 // Wait for actual new print completion of bounded installed subset, not
 // a fake 604. While preparation runs, leave the panel and navigate.
 const getNew=s=>s.editions.find(x=>x.mode==='new-original');
 const goal=native?+(process.env.GOAL||604):N;let prev=-1,t=Date.now(),navigated=false,restarted=false,elapsed=0;
 while(Date.now()-started<+(process.env.TIMEOUT||240000)){
  const s=await status(),q=getNew(s);if(q.prepared!==prev){prev=q.prepared;if(prev%10<2||prev===goal||prev<5)console.log('PROGRESS',Math.round((Date.now()-started)/1000),JSON.stringify(q),JSON.stringify((await off())?.cache))}
  if(q.prepared>=Math.min(4,goal)&&!navigated&&!process.env.NO_NAV){await p.evaluate(()=>{__BASAIR_P429_PREP__.close();__BASAIR_RC20__.close();openPage(4)});await p.waitForFunction(()=>document.querySelector('#mushafReader.active img[data-mushaf-page="4"]')?.naturalWidth>0,null,{timeout:25000});assert.equal(await p.evaluate(()=>+document.getElementById('readerPageInput').value),4);
 if(process.env.NEWVIEW){await p.waitForFunction(()=>document.querySelector('#mushafReader.active .localPageStage .p228V4NativeSurface')?.naturalWidth>0||+document.querySelector('#mushafReader.active .p266VerifiedCanvas')?.dataset.p266Page===4,null,{timeout:30000});assert.equal(await p.evaluate(()=>localStorage.getItem('basair.p228.skin')),'on');assert.equal(await p.evaluate(()=>localStorage.getItem('hifzClonePos')),JSON.stringify({s:114,a:3}));console.log('NEW PRINT page4 ready, Hifz sentinel unchanged');}
 navigated=true;console.log('NAVIGATED during prep');await p.evaluate(()=>__BASAIR_P429_PREP__.show())}
  if(q.prepared>=Math.min(8,goal)&&!baseline&&!restarted&&!process.env.NO_RESTART){let old=q.prepared;await p.waitForTimeout(750);await ctx.close();await launch();await p.goto(base,{waitUntil:'domcontentloaded'});await ready();await p.waitForFunction(old=>__BASAIR_P429_PREP__.status().editions.find(x=>x.mode==='new-original').prepared>=Math.max(0,old-2),old,{timeout:30000});restarted=true;console.log('RESUMED',old,getNew(await status()).prepared);await p.evaluate(()=>__BASAIR_P429_PREP__.show());continue}
  if(q.prepared>=goal){elapsed=Date.now()-started;break}
  if(q.state==='storage'){console.log('STOP_STORAGE',JSON.stringify(await off()));break}
  await sleep(300)
 }
 let after=await status(),q=getNew(after);console.log('RESULT',JSON.stringify({goal,elapsed,actual:q,all:after,cache:await off(),readRequests:[...reads.values()].reduce((a,b)=>a+b,0),unique:reads.size,errors}));
 if(!baseline){assert.equal(q.prepared,goal,'actual verified preparation count');assert(!errors.length,'page/module errors');if(!native)assert.equal(q.percent,Math.floor(goal*100/604));let inv=await p.evaluate(()=>__BASAIR_P244_OFFLINE__.preparedInventory());assert(inv.renderReceipts?.length>=Math.max(0,goal-2),'atomic proof count');console.log('RECEIPTS',inv.renderReceipts.length,'render rows',inv.render.length);assert(inv.render.length>=Math.max(0,goal-2));}
 await p.screenshot({path:'p454-prep/qa-'+(baseline?'baseline':native?'native':'partial')+'.png'});console.log('PASS',native?'native fixture':'partial',goal,elapsed);
 }finally{if(ctx)await ctx.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
