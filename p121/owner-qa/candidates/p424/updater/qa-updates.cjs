const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),assert=require('assert');
const root=process.env.BASE_WEB||'/workspace/shared/p424-base/extracted/assets/www', work='/workspace/shared/p424-updater';
const live=JSON.parse(fs.readFileSync(work+'/live-283.json','utf8'));
const liveBody=JSON.parse(Buffer.from(live.payload,'base64').toString());
const bytes=new Map(); const getSha=b=>crypto.createHash('sha256').update(b).digest('hex');
const rsa=crypto.generateKeyPairSync('rsa',{modulusLength:3072,publicKeyEncoding:{type:'spki',format:'der'},privateKeyEncoding:{type:'pkcs8',format:'pem'}});
const ed=crypto.generateKeyPairSync('ed25519',{publicKeyEncoding:{type:'spki',format:'der'},privateKeyEncoding:{type:'pkcs8',format:'pem'}});
const core=fs.readFileSync(work+'/universal-updates.js','utf8');
const fixtureCore=core.replace(/var PUB = '[^']+';/,()=> "var PUB = '"+rsa.publicKey.toString('base64')+"';").replace(/var OWNER_ED25519 = '[^']+';/,()=> "var OWNER_ED25519 = '"+ed.publicKey.subarray(-32).toString('base64')+"';");
const mimes={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'};
const overrides=process.env.INTEGRATED?{}:{'/p121/universal-updates.js':'universal-updates.js','/home-v1-clean.js':'home-v1-clean.js','/app-release-info.js':'app-release-info.js'};
let fixture=false, currentEnvelope=live, actualAssetRequests=[], tamperPath=null;
const server=http.createServer((req,res)=>{let u=new URL(req.url,'http://localhost');let name=decodeURIComponent(u.pathname);if(name==='/')name='/index.html';let f=overrides[name]?path.join(work,overrides[name]):path.join(root,name);
 if(!f.startsWith(root)&&!f.startsWith(work)){res.writeHead(403);return res.end();}
 if(name==='/p121/universal-updates.js'&&fixture){res.writeHead(200,{'Content-Type':'text/javascript'});return res.end(fixtureCore);}
 try{const stat=fs.statSync(f);if(!stat.isFile())throw Error();res.writeHead(200,{'Content-Type':mimes[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);}catch(e){res.writeHead(404);res.end();}
});
const startServer=()=>new Promise(r=>server.listen(0,'127.0.0.1',()=>r(server.address().port)));
function asset(id,name,code){const p='modules/'+id+'/p424qa/'+name+'.js',b=Buffer.from(code);bytes.set(p,b);return{path:p,kind:'js',size:b.length,sha256:getSha(b)}}
function envelope(seq,modules,min=717){let now=Date.now(),expiresAt=new Date(now+86400000).toISOString();
 const m={schema:'basair-universal-ota-v1',channel:'owner-qa',applicationId:'app.basair.qurv2',minAppVersion:min,deliveryMode:'notify',restartRequired:true,sequence:seq,id:'P424-QA-FIXTURE-'+seq,title:'QA test only',issuedAt:new Date(now-1000).toISOString(),expiresAt,modules};
 const protectedRows=modules.filter(x=>['tilawa','shared','navigation','reciters','updates'].includes(x.id));
 if(protectedRows.length){const ms=getSha(Buffer.from(JSON.stringify(protectedRows))),proof='basair-universal-protected-v1\napp.basair.qurv2\n'+seq+'\n'+ms+'\n'+expiresAt;m.ownerApproval={schema:1,algorithm:'Ed25519',sequence:seq,expiresAt,modulesSha256:ms,signature:crypto.sign(null,Buffer.from(proof),ed.privateKey).toString('base64')}}
 const payload=Buffer.from(JSON.stringify(m));return{payload:payload.toString('base64'),signature:crypto.sign('RSA-SHA256',payload,rsa.privateKey).toString('base64')}
}
async function route(ctx){await ctx.route('**/*',async r=>{
 const u=new URL(r.request().url());
 if(u.hostname==='127.0.0.1')return r.continue();
 const prefix='/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/';
 if(u.hostname==='raw.githubusercontent.com'&&u.pathname.startsWith(prefix)){
  const p=u.pathname.slice(prefix.length),headers={'access-control-allow-origin':'*','content-type':'application/octet-stream'};
  if(p==='release.json')return r.fulfill({status:200,headers,body:JSON.stringify(currentEnvelope)});
  actualAssetRequests.push(p);let b=bytes.get(p);if(!b)return r.fulfill({status:404,headers,body:'not in QA fixture'});
  if(p===tamperPath)b=Buffer.from(b.map((x,i)=>i===0?(x^1):x));
  return r.fulfill({status:200,headers,body:b});
 }
 return r.abort();
})}
async function boot(page,url){await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForFunction(()=>window.BasairUniversalOTA&&window.__BASAIR_FACTORY_START__);await page.evaluate(()=>window.__BASAIR_FACTORY_START__);await page.waitForFunction(()=>window.BasairUniversalOTA.activeModules.includes('tilawa'),{},{timeout:30000})}
async function settleTrial(page){for(let i=0;i<75;i++){if(!(await page.evaluate(()=>BasairUniversalOTA.info())).pending)return;await new Promise(r=>setTimeout(r,400));}throw Error('factory/update trial did not settle');}
async function run(){
 const port=await startServer(),url='http://127.0.0.1:'+port+'/';
 const b=await chromium.launch({executablePath:'/workspace/scratch/86497fd55a7f/p356/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
 try{
  // First verify the real existing original RSA+Ed25519 manifest under the
  // P424 updater. No synthetic keys in the candidate source.
  let ctx,p;
  if(!process.env.ONLY_FIXTURE){ctx=await b.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true});await route(ctx);p=await ctx.newPage();
  await boot(p,url);
  let check=await p.evaluate(async()=>{let c=await BasairUniversalOTA.check(),i=await BasairUniversalOTA.info();return{newer:c.newer,sequence:c.manifest.sequence,modules:i.modules,version:i.appVersion,installed:i.sequence}});
  assert.equal(check.newer,false);assert.equal(check.sequence,283);assert.equal(check.version,717);assert(check.modules.some(m=>m.id==='tilawa'&&m.version===(process.env.INTEGRATED?401:400)));assert.equal(check.installed,process.env.INTEGRATED?284:283);
  console.log('ORIGINAL RSA+ED283 accepted, already installed and no duplicate download',check);
  await settleTrial(p);
  await p.locator('[data-bq="more"]').filter({visible:true}).first().tap();
  await p.waitForSelector('#bqMoreCenter:not([hidden])');
  await p.locator('#bqMoreCenter [data-bq-page="updates"]').tap();
  await p.waitForSelector('#basairUniversalP121Dialog:not([hidden])');
  assert(await p.evaluate(()=>document.getElementById('bqMoreCenter').hidden));
  assert.equal(await p.locator('#basairUniversalP121Dialog').count(),1);
  assert.equal(await p.locator('#bqMoreCenter > [data-basair-p121-button]').count(),0);
  assert(await p.evaluate(()=>document.querySelector('#p92MenuButton')?.hidden===true));
  assert.equal(await p.locator('#buP121Auto').count(),1);
  await p.waitForFunction(()=>document.querySelector('#buP121Apply').textContent==='فحص التحديثات'&&!document.querySelector('#buP121Apply').disabled);
  await p.locator('#buP121Apply').click();
  await p.waitForFunction(()=>document.querySelector('#buP121Status').textContent.includes('لا توجد تحديثات أحدث'));
  await p.screenshot({path:work+(process.env.INTEGRATED?'/updates-integrated.png':'/updates-original.png')});
  if(process.env.INTEGRATED){const screen=await p.evaluate(()=>document.querySelector('.view.active')?.id);await p.evaluate(()=>window.bqNativeBack());await p.waitForFunction(()=>document.getElementById('basairUniversalP121Dialog').hidden);assert.equal(await p.evaluate(()=>document.querySelector('.view.active')?.id),screen);console.log('ANDROID BACK BRIDGE closes universal dialog without navigating away');}
  console.log('REAL MORE CARD → universal center, no legacy duplicate, check reports current');
  await ctx.close();if(process.env.ONLY_ORIGINAL)return;}
  // Test-only signed multi-section candidate; replace ONLY public keys in this
  // isolated harness. Official signing keys are not read or used.
  fixture=true; const tilawa={...liveBody.modules.find(m=>m.id==='tilawa'),version:401};
  tilawa.assets=[...tilawa.assets,asset('tilawa','probe','window.__p424QaTilawa=true;')];
  const ids=['home','tafsir','library','updates'];const other=ids.map(id=>({id,version:1,assets:[0,1,2].map(i=>asset(id,'probe'+i,'window.__p424Qa_'+id+' = (window.__p424Qa_'+id+'||0)+1;'))}));
  const modules=[...other.slice(0,1),...other.slice(1,2),tilawa,...other.slice(2)];
  const count=modules.reduce((x,m)=>x+m.assets.length,0);assert(count>100);
  currentEnvelope=process.env.ONLY_SECURITY?envelope(283,[]):envelope(284,modules);actualAssetRequests=[];
  ctx=await b.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true});await route(ctx);p=await ctx.newPage();
  await boot(p,url);
  // Wait for factory health trial to settle (production behavior).
  await settleTrial(p);
  await p.evaluate(()=>localStorage.setItem('p424-qa-saved-reading','page-15'));
  let activeExpected=283;
  if(!process.env.ONLY_SECURITY){
  let c=await p.evaluate(async()=>{let c=await BasairUniversalOTA.check();return {newer:c.newer,changes:c.changes.map(x=>x.id),downloadBytes:c.downloadBytes}});
  assert(c.newer&&c.changes.length===5); const expectBytes=[...bytes.values()].reduce((n,b)=>n+b.length,0);
  assert.equal(c.downloadBytes,expectBytes);
  await p.evaluate(()=>BasairUniversalOTA.open());await p.waitForSelector('#basairUniversalP121Dialog:not([hidden])');
  await p.evaluate(()=>BasairUniversalOTA.processSignedUpdate(true));await p.waitForFunction(()=>document.querySelector('#buP121Sections').textContent.includes('التفسير'));
  await p.screenshot({path:work+'/updates-multiple-qa.png'});
  const result=await p.evaluate(async()=>BasairUniversalOTA.install(await BasairUniversalOTA.check(),'manual'));
  assert.equal(result,true);
  assert.equal(actualAssetRequests.length,13);
  assert(actualAssetRequests.every(x=>x.includes('/p424qa/')));
  console.log('TEST-ONLY signed multi-section manifest',count,'files, downloaded only',actualAssetRequests.length,expectBytes,'bytes, no unchanged 93 downloads');
  // Activate the pending package via reload, and observe the actual modules.
  await boot(p,url);
  await settleTrial(p);
  let info=await p.evaluate(async()=>({info:await BasairUniversalOTA.info(),saved:localStorage.getItem('p424-qa-saved-reading'),ran:[window.__p424QaTilawa,window.__p424Qa_home,window.__p424Qa_tafsir,window.__p424Qa_library,window.__p424Qa_updates]}));
  assert.equal(info.info.sequence,284);assert.equal(info.info.modules.length,5);assert.equal(info.saved,'page-15');assert.deepEqual(info.ran,[true,3,3,3,3]);
  console.log('Atomic activation after reload, all five modules ran and reading preference preserved');activeExpected=284;} 
  const broken=asset('library','tampered','window.__qa_bad_should_never_run=true;');tamperPath=broken.path;
  currentEnvelope=envelope(285,[{id:'library',version:2,assets:[broken]}]);
  let rejected=await p.evaluate(async()=>{try{let c;for(let i=0;i<6;i++){c=await BasairUniversalOTA.check();if(c.manifest.sequence===285)break;await new Promise(r=>setTimeout(r,250));}if(c.manifest.sequence!==285)return 'WRONG_FIXTURE_'+c.manifest.sequence;await BasairUniversalOTA.install(c,'manual');return 'BAD_ACCEPT';}catch(e){return e.message}});console.log('Tamper rejection:',rejected);
  assert(rejected.includes('بصمة الملف'));assert.equal((await p.evaluate(()=>BasairUniversalOTA.info())).sequence,activeExpected);
  console.log('Tampered bytes rejected; active state unchanged');
  tamperPath=null;currentEnvelope=envelope(286,[{id:'library',version:2,assets:[broken]}],999);
  let required=await p.evaluate(async()=>{try{await BasairUniversalOTA.check();return 'BAD_ACCEPT';}catch(e){return [e.code,e.requiredVersion,e.message]}});
  assert.equal(required[0],'requires-app');assert.equal(required[1],999);
  currentEnvelope={...currentEnvelope,signature:live.signature};
  let invalid=await p.evaluate(async()=>{try{await BasairUniversalOTA.check();return 'BAD_ACCEPT';}catch(e){return e.message}});
  assert(invalid.includes('رفض التوقيع'));assert.equal((await p.evaluate(()=>BasairUniversalOTA.info())).sequence,activeExpected);
  console.log('Native incompatibility reported only after authenticated manifest; invalid RSA rejected');
  await ctx.close();
 }finally{await b.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1;server.close()});
