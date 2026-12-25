const {chromium}=require('playwright'), fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),assert=require('assert/strict');
const D=__dirname,R=path.dirname(D),B=R+'/p433-base',www=B+'/assets/www',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const APK=B+'/V719.apk';assert.equal(sha(fs.readFileSync(APK)),'3bd6886677d8f6fe35c41d4bcab0a30a36a6906b2dc2ec5ac7b2b8fa3fbcdff5');
const orig=JSON.parse(Buffer.from(JSON.parse(fs.readFileSync(B+'/release292.json')).payload,'base64'));assert.equal(orig.sequence,292);
const upd=fs.readFileSync(www+'/p121/universal-updates.js','utf8'),desc=upd.match(/var FACTORY=(\{.*?\});\n/)[1],factory=JSON.parse(desc);
assert.equal(factory.sequence,292);assert.deepEqual(factory.module,orig.modules[0]);
const raw=fs.readFileSync(www+'/p121/factory-seq238-data.js','utf8'),seed=JSON.parse(raw.slice(raw.indexOf('=')+1).trim().replace(/;$/,''));
for(const a of factory.module.assets){const bytes=Buffer.from(seed[a.path],'base64');assert.equal(bytes.length,a.size);assert.equal(sha(bytes),a.sha256)}
let candidate=structuredClone(factory),data=structuredClone(seed);
for(const a of candidate.module.assets){const n=path.basename(a.path);if(!['p273-offline-storage.js','p423-display-tools.js'].includes(n))continue;const bytes=fs.readFileSync(D+'/'+n),old=a.path;a.path='modules/tilawa/p433/'+n;a.sha256=sha(bytes);a.size=bytes.length;delete data[old];data[a.path]=bytes.toString('base64')}
const backFile=process.env.P433_BACK;if(backFile){const bytes=fs.readFileSync(backFile),name='modules/tilawa/p433/p433-preparation-back.js';candidate.module.assets.push({path:name,kind:'js',size:bytes.length,sha256:sha(bytes)});data[name]=bytes.toString('base64')}
candidate.sequence=293;candidate.module.version=410;
const pack=fs.readFileSync(B+'/Basair-Mushaf-Hafs-604.basair');assert.equal(sha(pack),'b6bb3e7c5f0bcadbc154a86dbc374ab8419c4a749d05c736571d6859c2548f7d');
const hashes=JSON.parse(fs.readFileSync(www+'/p323/offline-import.js','utf8').match(/const approvedHashes=Object.freeze\((\[[^\]]+\])\)/)[1]);let off=8+604*4,rows=[];for(let i=0;i<604;i++){let len=pack.readUInt32LE(8+i*4),b=pack.subarray(off,off+len);off+=len;assert.equal(sha(b),hashes[i]);rows.push(b)}assert.equal(off,pack.length);
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{let u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);res.setHeader('cache-control','no-store');
 if(u==='/__seed.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>fixture source import</title>')}
 if(u==='/__pack24'){res.setHeader('content-type','application/json');return res.end(JSON.stringify(rows.slice(0,24).map(b=>b.toString('base64'))))}
 if(u==='/p121/universal-updates.js'){res.setHeader('content-type',mime['.js']);return res.end(upd.replace('var FACTORY='+desc+';','var FACTORY='+JSON.stringify(candidate)+';'))}
 if(u==='/p121/factory-seq238-data.js'){res.setHeader('content-type',mime['.js']);return res.end('window.__BASAIR_FACTORY_247__='+JSON.stringify(data)+';')}
 const f=path.resolve(www,'.'+u);if(!f.startsWith(www+'/'))return res.writeHead(403).end();try{res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f))}catch(_){res.writeHead(404).end()}
});
const status=p=>p.evaluate(()=>__BASAIR_P429_PREP__.status());
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let runningContext;
async function test(kind,addr){
 const profile=D+'/profile-'+kind+'-'+Date.now(),errors=[],nativeRequests=new Set();
 async function launch(){
  const c=await chromium.launchPersistentContext(profile,{executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],viewport:{width:364,height:768},deviceScaleFactor:2.66,isMobile:true,hasTouch:true});
  runningContext=c;
  if(kind==='native')await c.addInitScript(()=>{window.BasairNativeMushaf={importStatus:()=>JSON.stringify({state:'verified',available:true,pages:604})}});
  await c.route('https://**/*',r=>{const u=new URL(r.request().url());if(kind==='native'&&u.hostname==='basair-offline.invalid'&&/^\/mushaf\/\d+$/.test(u.pathname)){const n=Number(u.pathname.split('/').pop());assert(n>=1&&n<=604);nativeRequests.add(n);return r.fulfill({status:200,contentType:'image/jpeg',headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'},body:rows[n-1]})}return r.abort()});
  const p=c.pages()[0]||await c.newPage();p.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERR',e.message)});
  if(process.env.THROTTLE){const cd=await c.newCDPSession(p);await cd.send('Emulation.setCPUThrottlingRate',{rate:Number(process.env.THROTTLE)})}
  return {c,p}
 }
 let {c,p}=await launch();
 if(kind==='partial24'){await p.goto(addr+'/__seed.html');await p.evaluate(async()=>{const rows=await(await fetch('/__pack24')).json(),db=await new Promise((ok,no)=>{const q=indexedDB.open('basair-mushaf-pack-v2-original',1);q.onupgradeneeded=()=>q.result.createObjectStore('pages');q.onsuccess=()=>ok(q.result);q.onerror=no});await new Promise((ok,no)=>{let t=db.transaction('pages','readwrite');rows.forEach((v,i)=>t.objectStore('pages').put(new Blob([Uint8Array.from(atob(v),c=>c.charCodeAt(0))],{type:'image/jpeg'}),i+1));t.oncomplete=ok;t.onerror=no});db.close()})}
 async function settle(){await p.goto(addr+'/index.html',{waitUntil:'commit'});try{await p.waitForFunction(()=>!!window.__BASAIR_P429_PREP__&&!!window.BasairUniversalOTA&&document.body.classList.contains('bq-home-visible'),null,{timeout:45000})}catch(e){console.log('BOOT DIAG',JSON.stringify(await p.evaluate(async()=>({url:location.href,body:document.body.className,views:[...document.querySelectorAll('.view.active')].map(x=>x.id),prep:window.__BASAIR_P429_PREP__?.status?.(),ota:await window.BasairUniversalOTA?.info?.(),text:document.body.innerText.slice(0,1500),ready:document.readyState}))));throw e}await p.waitForFunction(async()=>{let q=await BasairUniversalOTA.info();return q.sequence===293&&!q.pending},null,{timeout:90000});await p.waitForFunction(()=>__BASAIR_P429_PREP__.status().overall.sourceKnown)}
 const expected=kind==='none'?604:kind==='partial24'?652:1812,denom=kind==='none'?604:1812;
 await settle();assert.equal(await p.locator('#p429PrepareBand').count(),1);await p.waitForSelector('#p429PrepareBand',{state:'visible'});assert.equal(await p.locator('#p429PrepareBand').evaluate(e=>e.previousElementSibling?.classList.contains('bq-head')),true);
 assert.equal((await status(p)).enabled,true);let initial=await status(p);console.log(kind,'HOME automatic start',JSON.stringify(initial));
 let timer=setInterval(async()=>{try{console.log(kind,'progress',JSON.stringify((await status(p)).overall),JSON.stringify((await status(p)).editions.map(q=>[q.mode,q.prepared,q.state])))}catch{}},15000);
 const t=Date.now();await p.waitForFunction(({expected,denom})=>{const s=__BASAIR_P429_PREP__.status();return s.overall.total===denom&&s.overall.prepared===expected&&s.editions.every(q=>['complete','missing'].includes(q.state))},{expected,denom},{timeout:900000});clearInterval(timer);
 let q=await status(p);assert.equal(q.overall.percent,Math.floor(expected*100/denom));assert.equal(q.editions.find(e=>e.mode==='digital').prepared,604);
 if(kind==='partial24'){assert.equal(q.editions.find(e=>e.mode==='original').prepared,24);assert.equal(q.editions.find(e=>e.mode==='new-original').prepared,24);assert.equal(q.overall.state,'missing')}
 if(kind==='native'){assert.equal(nativeRequests.size,604);assert.equal(q.editions.find(e=>e.mode==='new-original').prepared,604)}
 const band=await p.locator('#p429PrepareLabel').textContent();assert(band.includes(q.overall.percent+'%'));assert.equal(await p.locator('#p429PrepareProgress').evaluate(e=>e.max),denom);
 await p.locator('#p429PrepareBand button').tap();await p.waitForSelector('#p429PreparePanel',{state:'visible'});assert.equal(await p.locator('#p429PrepareRows [data-mode]').count(),3);assert((await p.locator('#p433PrepOverallDetail').textContent()).includes(expected+'/'+denom));
 if(backFile){await p.waitForTimeout(1500);await p.evaluate(()=>window.bqNativeBack());assert.equal(await p.locator('#p429PreparePanel').isVisible(),false);assert.equal(await p.evaluate(()=>document.body.classList.contains('bq-home-visible')),true)}else await p.locator('#p429PreparePanel button').filter({hasText:'العودة'}).tap();
 console.log(kind,'prepared',Date.now()-t,'ms',JSON.stringify(q.overall),JSON.stringify(await p.evaluate(()=>__BASAIR_P244_OFFLINE__.status().cache)));
 await c.close();runningContext=null;({c,p}=await launch());await settle();
 await p.waitForFunction(({expected,denom})=>{let s=__BASAIR_P429_PREP__.status();return s.overall.prepared===expected&&s.overall.total===denom},{expected,denom},{timeout:120000});
 const restored=await status(p);assert.equal(restored.overall.prepared,expected);assert.equal(await p.evaluate(()=>__BASAIR_P244_OFFLINE__.status().writes),0);
 assert.deepEqual(errors,[]);console.log(kind,'cold restart restored',JSON.stringify(restored.overall),'writes=0','native fetch unique',nativeRequests.size);
 await c.close();runningContext=null;
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let addr='http://127.0.0.1:'+server.address().port;for(const kind of (process.argv.slice(2).length?process.argv.slice(2):['none','partial24','native']))await test(kind,addr);console.log('PASS real V719 HOME preparation fixture')})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(runningContext)await runningContext.close();server.close()});
