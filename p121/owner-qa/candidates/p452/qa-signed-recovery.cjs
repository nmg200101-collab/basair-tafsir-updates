/* P452: exact signed OTA305 boot vs interrupted adoption, no state mutation. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),assert=require('assert');
const root=path.resolve('p452-fixture/assets/www'), manifests={304:path.resolve('p451-integrated/old304.json'),305:path.resolve('p451-integrated/release305.json')};
if(process.env.RECOVERY_MANIFEST)manifests[306]=path.resolve(process.env.RECOVERY_MANIFEST);
const only=process.env.SCENARIO||'both';
const overlay=n=>path.resolve('p452-fixture/overlay'+n), exe=process.env.CHROMIUM||'/usr/bin/chromium';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), sha=b=>crypto.createHash('sha256').update(b).digest('hex'),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const raw=fs.readFileSync(path.join(root,'p121/factory-seq238-data.js'),'utf8'),factory=JSON.parse(raw.slice(raw.indexOf('=')+1).trim().replace(/;$/,''));
const env={},m={},all={};let pass=0;function ok(v,s){assert(v,s);console.log('PASS',++pass,s)}
for(const seq of Object.keys(manifests).map(Number)){
 env[seq]=JSON.parse(fs.readFileSync(manifests[seq]));m[seq]=JSON.parse(Buffer.from(env[seq].payload,'base64').toString());
 all[seq]=new Map();let total=0;
 for(const mod of m[seq].modules)for(const a of mod.assets){
  const candidates=[path.join(overlay(seq),a.path),path.resolve('p451-integrated',a.path),path.join(overlay(seq===305?304:305),a.path),path.join(overlay(304),a.path)];
  let b=candidates.filter(f=>fs.existsSync(f)).map(f=>fs.readFileSync(f)).find(b=>b.length===a.size&&sha(b)===a.sha256);
  if(!b)b=Buffer.from(factory[a.path]||'','base64');
  assert(b.length===a.size&&sha(b)===a.sha256,'bad/missing exact '+seq+' '+a.path);all[seq].set(a.path,b);total++;
 }
 ok(total===(seq===304?144:seq===305?146:m[306].modules.reduce((n,x)=>n+x.assets.length,0)),seq+' exact asset SHA/length '+total);
 const src=fs.readFileSync(path.join(root,'p121/universal-updates.js'),'utf8'),key=src.match(/\bPUB\s*=\s*['"]([^'"]+)['"]/)[1];
 ok(crypto.verify('RSA-SHA256',Buffer.from(env[seq].payload,'base64'),{key:Buffer.from(key,'base64'),format:'der',type:'spki'},Buffer.from(env[seq].signature,'base64')),'signed '+seq+' verified V720 key');
}
const mime=f=>f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.json')?'application/json':f.endsWith('.html')?'text/html':f.endsWith('.woff2')?'font/woff2':f.endsWith('.png')?'image/png':f.endsWith('.jpg')?'image/jpeg':'application/octet-stream';
const versions=x=>Object.fromEntries(x.modules.map(a=>[a.id,a.version]));
const read=async p=>p.evaluate(async()=>{const db=await new Promise((r,j)=>{const q=indexedDB.open('basair:p121:universal:db',1);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});try{return await new Promise((r,j)=>{const q=db.transaction('meta','readonly').objectStore('meta').get('state');q.onsuccess=()=>{const x=q.result;r({highest:x.highestSequence,trial:x.trial,active:Object.fromEntries(Object.entries(x.active||{}).map(([k,v])=>[k,v.version])),previous:Object.fromEntries(Object.entries(x.previous||{}).map(([k,v])=>[k,v.version]))})};q.onerror=()=>j(q.error)})}finally{db.close()}});
const wait=async(f,desc,limit=60000)=>{const start=Date.now();while(Date.now()-start<limit){try{let v=await f();if(v)return v}catch(e){}await sleep(100)}throw Error('timeout '+desc)};
(async()=>{let server,browser;try{
 server=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';try{if(fs.statSync(f).isFile()){r.writeHead(200,{'Content-Type':mime(f)});return fs.createReadStream(f).pipe(r)}}catch(_){}r.writeHead(404);r.end()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch({executablePath:exe,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 async function scenario(interrupted){let seq=304,errors=[],moduleErrors=[];const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const p=await ctx.newPage();p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERROR',e.message)});
 await p.exposeFunction('qaModuleError',e=>{moduleErrors.push(e);console.log('MODULE_ERROR',JSON.stringify(e))});
 await p.addInitScript(()=>window.addEventListener('basair-p121-module-error',e=>window.qaModuleError(e.detail)));
 await ctx.route('https://raw.githubusercontent.com/**',r=>{const u=new URL(r.request().url()),s=u.pathname.split('/p121/owner-qa/')[1],headers={'Access-Control-Allow-Origin':'*'};const data=s==='release.json'?fs.readFileSync(manifests[seq]):all[seq].get(s);return data?r.fulfill({status:200,headers:{...headers,'Content-Type':mime(s),'Content-Length':String(data.length)},body:data}):r.fulfill({status:404,headers})});
 await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|raw\.githubusercontent\.com).*/,r=>r.abort());
 const info=()=>p.evaluate(()=>BasairUniversalOTA.info());
 const active=async n=>wait(async()=>{let x=await info();return x.sequence===n&&!x.pending&&versions(x).tilawa===(n===306?m[306].modules.find(a=>a.id==='tilawa').version:n===305?413:412)&&versions(x).tafsir===(n===306?m[306].modules.find(a=>a.id==='tafsir').version:n===305?63:n===304?62:58)},'active '+n);
 await p.goto(base,{waitUntil:'domcontentloaded'});await active(300);ok(true,'factory300 genuine commit '+(interrupted?'interrupt scenario':'clean scenario'));
 const install=async n=>{seq=n;const c=await p.evaluate(()=>BasairUniversalOTA.check());ok(c.manifest.sequence===n&&c.newer,'signed '+n+' offered');await p.evaluate(c=>BasairUniversalOTA.install(c,'manual'),c);const staged=await read(p);ok(staged.trial?.status==='pending'&&staged.highest===n,'genuine signed '+n+' staged');};
 await install(304);await p.reload({waitUntil:'domcontentloaded'});await active(304);ok(true,'OTA304 actual activation');
 const old=await info();
 await install(305);await p.reload({waitUntil:'domcontentloaded'});
 if(interrupted){
  // No store edits; second real reload before original 10-second adoption interval.
  await wait(async()=>{let s=await read(p);return s.trial?.status==='running'&&s.trial.seq===305},'running305',8000);
  console.log('BEFORE_INTERRUPT',JSON.stringify(await read(p)));
  await p.reload({waitUntil:'domcontentloaded'});
  const rolled=await wait(async()=>{let s=await read(p);return !s.trial&&s.highest===305&&s.active.tilawa===412&&s.active.tafsir===62?s:null},'rollback mismatch',15000);
  ok(rolled.highest===305&&rolled.active.tilawa===412&&rolled.active.tafsir===62,'REPRODUCED old modules + highest305 after interrupted boot');
  await wait(()=>p.evaluate(()=>window.BasairUniversalOTA?.activeModules?.includes('tilawa')),'rollback scripts');
  const no=await p.evaluate(()=>BasairUniversalOTA.check());
  ok(no.manifest.sequence===305&&no.newer===false&&no.changes.some(x=>x.id==='tilawa')&&no.changes.some(x=>x.id==='tafsir'),'same signed update falsely not offered despite both newer versions');
  await p.evaluate(()=>BasairUniversalOTA.open());await wait(()=>p.locator('#buP121Version').textContent().then(x=>x.includes('305')),'false UI305');
  ok(!await p.evaluate(()=>!!window.__BASAIR_P450_TILAWA_SESSIONS__),'new sessions absent while UI says305');
  console.log('ROLLBACK',JSON.stringify(rolled));
  if(manifests[306]){
    // Recovery with a genuinely signed higher release only, never modify IDB.
    const sent=await p.evaluate(()=>{const x={legacy:localStorage.getItem('basair:last'),hifz:localStorage.getItem('hifzClonePos')};localStorage.setItem('hifzClonePos',JSON.stringify({s:114,a:3}));return x});
    await install(306);await p.reload({waitUntil:'domcontentloaded'});await active(306);
    await wait(()=>p.evaluate(()=>window.__BASAIR_P450_TILAWA_SESSIONS__?.status().ready),'recover session ready');
    const x=await info();ok(x.sequence===306&&!x.pending&&versions(x).tilawa===m[306].modules.find(a=>a.id==='tilawa').version&&versions(x).tafsir===m[306].modules.find(a=>a.id==='tafsir').version,'actual signed higher306 recovers both rolled modules');
    ok(await p.evaluate(()=>localStorage.getItem('hifzClonePos')===JSON.stringify({s:114,a:3})),'Hifz sentinel survives signed recovery');
    await p.locator('#bqStandaloneHome .bq-medallion[data-bq="tilawa"]').click();await p.waitForSelector('#tilawaIndex.active #p450SessionSelect');ok(true,'recovered actual Tilawa selector');
    const bytes=await p.evaluate(async()=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await BasairUniversalOTA.readAsset('tafsir','modules/tafsir/p449/p449-tafsir-packages.js'))),x=>x.toString(16).padStart(2,'0')).join(''));
    ok(bytes===sha(all[306].get('modules/tafsir/p449/p449-tafsir-packages.js')),'recovered Tafsir import script exact');
    await p.reload({waitUntil:'domcontentloaded'});await active(306);ok(true,'recovery persists cold reboot');
  }
 }else{
  await active(305);const x=await info();ok(x.sequence===305&&!x.pending&&versions(x).tilawa===413&&versions(x).tafsir===63,'clean actual signed305 commits both intended versions');
  await wait(()=>p.evaluate(()=>window.__BASAIR_P450_TILAWA_SESSIONS__?.status().ready),'session owner ready');ok(true,'new session script evaluated');
  const receipt=await p.evaluate(async()=>{let a=[];for(const [m,f] of [['tilawa','modules/tilawa/p450/p450-session.js'],['tilawa','modules/tilawa/p450/p450-session.css'],['tafsir','modules/tafsir/p449/p449-source.js'],['tafsir','modules/tafsir/p449/p445-expanded.js'],['tafsir','modules/tafsir/p449/p449-tafsir-packages.js'],['tafsir','modules/tafsir/p449/p449-tafsir-packages.css']]){const b=await BasairUniversalOTA.readAsset(m,f);a.push({f,sha:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')})}return a});
  ok(receipt.every(v=>sha(all[305].get(v.f))===v.sha),'six exact new bytes from actual active stores');
  await p.locator('#bqStandaloneHome .bq-medallion[data-bq="tilawa"]').click();await p.waitForSelector('#tilawaIndex.active #p450SessionSelect');ok(true,'actual Tilawa entry shows new selector');
  await p.reload({waitUntil:'domcontentloaded'});await active(305);await wait(()=>p.evaluate(()=>window.__BASAIR_P450_TILAWA_SESSIONS__?.status().ready),'cold ready');ok(true,'clean305 survives cold reload');
 }
 ok(!errors.length&&!moduleErrors.length,'zero page/module errors '+(interrupted?'interrupt':'clean'));await ctx.close(); }
 if(only!=='interrupt')await scenario(false);if(only!=='clean')await scenario(true);console.log('RESULT',pass,'PASS');
 }finally{await browser?.close();await new Promise(r=>server?server.close(r):r())}})().catch(e=>{console.error(e);process.exitCode=1});
