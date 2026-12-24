const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict'),crypto=require('crypto');
const home=__dirname,base=process.env.P425_QA_ROOT||path.resolve(home,'../p425'),web=base+'/base/assets/www',
 signed=path.resolve(home,'../p426-integration/signed286'),prior=path.resolve(home,'../p425-publish-qa/signed285');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),envBytes=fs.readFileSync(signed+'/release.json');
assert.equal(sha(envBytes),'864d43cce27dd08bf9e0f3c2f715200603c4917200adb877176f108c422f4775');
const env=JSON.parse(envBytes),payload=Buffer.from(env.payload,'base64'),manifest=JSON.parse(payload);
const updater=fs.readFileSync(web+'/p121/universal-updates.js','utf8'),rsa=Buffer.from(updater.match(/var PUB = '([^']+)'/)[1],'base64'),ed=Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),Buffer.from(updater.match(/var OWNER_ED25519 = '([^']+)'/)[1],'base64')]);
assert.equal(crypto.verify('sha256',payload,{key:rsa,format:'der',type:'spki'},Buffer.from(env.signature,'base64')),true);
const a=manifest.ownerApproval,scope=manifest.modules.filter(x=>['tilawa','shared','navigation','reciters','updates'].includes(x.id)),digest=sha(JSON.stringify(scope));
assert.equal(a.modulesSha256,digest);assert.equal(crypto.verify(null,Buffer.from('basair-universal-protected-v1\n'+manifest.applicationId+'\n'+manifest.sequence+'\n'+digest+'\n'+a.expiresAt),{key:ed,format:'der',type:'spki'},Buffer.from(a.signature,'base64')),true);
const mod=manifest.modules.find(x=>x.id==='tilawa');assert.equal(manifest.sequence,286);assert.equal(mod.version,403);assert.equal(mod.assets.length,95);
const factory=fs.readFileSync(web+'/p121/factory-seq238-data.js','utf8'),raw=JSON.parse(factory.slice(factory.indexOf('{'),factory.lastIndexOf('}')+1));
const files={};for(const a of mod.assets){const f=signed+'/ota-assets/'+a.path,old=prior+'/ota-assets/'+a.path,b=fs.existsSync(f)?fs.readFileSync(f):fs.existsSync(old)?fs.readFileSync(old):Buffer.from(raw[a.path],'base64');assert.equal(b.length,a.size);assert.equal(sha(b),a.sha256);files[a.path]=b.toString('base64')}
console.log('LIVE OTA286 original RSA/Ed25519 +95 asset bytes verified, no trust changes');

// Only exact component bytes, verified individually by the respective QA.
const plan=JSON.parse(fs.readFileSync(home+'/plan427.json'));
for(const x of plan){
 const i=mod.assets.findIndex(a=>a.path===x.oldPath);
 assert.ok(i>=0,x.oldPath);
 const b=fs.readFileSync(path.resolve(home,x.file));
 assert.equal(sha(b),x.sha256);
 delete files[x.oldPath];
 mod.assets[i]={path:x.newPath,kind:x.kind,size:b.length,sha256:x.sha256};
 files[x.newPath]=b.toString('base64');
}
console.log('Combined candidate',plan.map(x=>[x.newPath,x.sha256]));

const fixture=Buffer.from(JSON.stringify({module:mod,sequence:286,files}));
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(u==='/__seed'){res.writeHead(200,{'content-type':'text/html'});return res.end('<!doctype html><title>QA seed</title>')}
 if(u==='/__fixture'){res.writeHead(200,{'content-type':'application/json','content-length':fixture.length});return res.end(fixture)}
 const f=path.resolve(web,'.'+u);if(!f.startsWith(web+'/')){res.writeHead(403);return res.end()}
 try{const st=fs.statSync(f);if(!st.isFile())throw Error('not file');res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream','content-length':st.size});fs.createReadStream(f).pipe(res)}catch(_){res.writeHead(404);res.end()}
});
const state=async()=>{const db=await new Promise((ok,no)=>{const q=indexedDB.open('basair:p121:universal:db',1);q.onsuccess=()=>ok(q.result);q.onerror=no});const v=await new Promise((ok,no)=>{const r=db.transaction('meta').objectStore('meta').get('state');r.onsuccess=()=>ok(r.result);r.onerror=no});db.close();return {seq:v.highestSequence,version:v.active.tilawa.version,assets:v.active.tilawa.assets.length,trial:v.trial}}
async function signedBaseline(p,address){
 await p.goto(address+'/__seed');await p.evaluate(async()=>{const x=await(await fetch('/__fixture')).json(),files={};for(const a of x.module.assets){const b=Uint8Array.from(atob(x.files[a.path]),x=>x.charCodeAt(0)),digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b))).map(x=>x.toString(16).padStart(2,'0')).join('');if(digest!==a.sha256||b.length!==a.size)throw Error('verified fixture mismatch');files[a.path]=b.buffer}
 const db=await new Promise((ok,no)=>{const q=indexedDB.open('basair:p121:universal:db',1);q.onupgradeneeded=()=>q.result.createObjectStore('meta');q.onsuccess=()=>ok(q.result);q.onerror=no});await new Promise((ok,no)=>{const t=db.transaction('meta','readwrite'),o=t.objectStore('meta'),r=o.get('state');r.onsuccess=()=>{if(r.result?.active?.tilawa)throw Error('nonempty QA profile');o.put({active:{tilawa:{version:x.module.version,assets:x.module.assets,files}},previous:null,trial:null,highestSequence:x.sequence},'state')};t.oncomplete=ok;t.onerror=no});db.close()});
 await p.goto(address+'/index.html',{waitUntil:'commit'});await p.waitForFunction(()=>window.__BASAIR_P425_INSIGHTS__&&window.__BASAIR_P412_SPREAD__&&window.__BASAIR_P371_FOLLOW_SETTINGS__?.version===427,null,{timeout:90000});const v=await p.evaluate(state);assert.deepEqual(v,{seq:286,version:403,assets:95,trial:null});console.log('LIVE BASE ACTIVE',v)
}

(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const address='http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch({executablePath:base+'/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const c=await b.newContext({viewport:{width:364,height:768},deviceScaleFactor:2.66,isMobile:true,hasTouch:true});
  await c.route('https://**/*',r=>r.abort());
  const p=await c.newPage();p.setDefaultTimeout(45000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await signedBaseline(p,address);
  const tap=s=>p.locator(s).filter({visible:true}).first().tap();
  const status=()=>p.evaluate(()=>({s:__BASAIR_B345_SEQUENCE__.state.running,mode:__BASAIR_B345_SEQUENCE__.state.mode,page:__BASAIR_B345_SEQUENCE__.state.page,starts:__BASAIR_B345_SEQUENCE__.state.starts,spread:__BASAIR_P412_SPREAD__.status(),orientation:__BASAIR_P425_ORIENTATION__.status()}));
  const portrait=async n=>p.waitForFunction(n=>{let h=document.getElementById('stableDigitalHost');return +h?.dataset.b327Page===n&&h.dataset.b328State==='ready'&&h.dataset.p423Layout==='pass'&&!__BASAIR_P425_ORIENTATION__.status().visible},n,{timeout:60000});
  await p.evaluate(()=>{localStorage.setItem('stableFont','amiri');document.body.classList.add('stableDigital');openPage(5)});
  await portrait(5);
  await p.evaluate(()=>document.querySelector('#dockSequence').click());
  await p.waitForSelector('#sequenceSheetV10.open');
  await tap('#p424FollowSilentTab');await p.locator('#sequenceSpeedV10').selectOption('0.33');
  let old=await status();
  await tap('#sequenceSheetV10 [data-p427-primary="silent"]');
  await p.waitForFunction(()=>__BASAIR_B345_SEQUENCE__.state.running&&__BASAIR_B345_SEQUENCE__.state.mode==='silent');
  let active=await status();assert.equal(active.starts,old.starts+1);assert.equal(active.page,5);
  console.log('COMBINED PORTRAIT DIRECT START',active);
  await p.evaluate(()=>document.getElementById('p412LandscapeToggle').click());
  await p.setViewportSize({width:768,height:364});
  await p.waitForFunction(()=>{let s=__BASAIR_P412_SPREAD__.status();return s.visible&&s.shown===5&&!s.pending&&s.fit?.ok&&!__BASAIR_P425_ORIENTATION__.status().visible},null,{timeout:60000});
  active=await status();assert.equal(active.starts,old.starts+1);assert.equal(active.s,true);assert.equal(active.mode,'silent');
  console.log('COMBINED ROTATE WHILE FOLLOWING',active);
  await tap('#p423FollowOptions');await p.waitForSelector('#sequenceSheetV10.open');
  await tap('#p424FollowAudioTab');assert.equal((await status()).starts,old.starts+1);
  await tap('#sequenceCloseV10');await tap('#p415FollowStop');
  await p.waitForFunction(()=>!__BASAIR_B345_SEQUENCE__.state.running);
  await tap('#p412Close');await p.setViewportSize({width:364,height:768});await portrait(5);
  assert.equal((await status()).starts,old.starts+1);
  assert.deepEqual(errors,[]);
  await p.screenshot({path:home+'/combined-portrait.png'});
  console.log('PASS P427 combined direct controls + rotation + silent follow continuity',await status());
 } finally {await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
