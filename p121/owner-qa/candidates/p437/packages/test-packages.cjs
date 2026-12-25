const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),assert=require('assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const common=process.env.P437_COMMON||'/workspace/shared/p437-common',root=common+'/fixture/assets/www',ota=common+'/ota296',R=__dirname,O=R+'/candidate',D=R+'/data',concise=process.env.P437_CONCISE||R+'/data/basair-tafsir-v1.basairtafsir',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const release=JSON.parse(Buffer.from(JSON.parse(fs.readFileSync(ota+'/release.json')).payload,'base64'));
assert.equal(release.sequence,296);for(const m of release.modules)for(const a of m.assets){const b=fs.readFileSync(ota+'/'+a.path);assert.equal(b.length,a.size);assert.equal(sha(b),a.sha256)}
assert.equal(sha(fs.readFileSync(concise)),'4e9d4b34fa398a2399c160f476dea121c46818441bdd8af3f504f2aa329bbba4');
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer((q,s)=>{let u=decodeURIComponent(new URL(q.url,'http://localhost').pathname);let n=path.resolve(root,'.'+u);if(!n.startsWith(root+'/')||!fs.existsSync(n)||!fs.statSync(n).isFile()){s.statusCode=404;return s.end()}s.setHeader('content-type',mime[path.extname(n)]||'application/octet-stream');fs.createReadStream(n).pipe(s)});
const base='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/',rawBase='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/1b623ccb4e5686a2797361ec1152a1d1434aae50/public-assets/tafsir-muyassar/v1/surahs/';
let ctx,p,errs=[],calls=[],delayMS=220,failSurahs=new Set(),results=[];
const pass=(n,x)=>{results.push(n);console.log('PASS',n,JSON.stringify(x))},st=()=>p.evaluate(()=>__BASAIR_P437_PACKAGES__.status()),wait=(fn,...args)=>p.waitForFunction(fn,...args,{timeout:40000});
async function ready(){await p.waitForFunction(()=>window.BasairUniversalOTA?.activeModules?.includes('tilawa'),null,{timeout:90000});for(let i=0;i<90;i++){if(!(await p.evaluate(()=>BasairUniversalOTA.info())).pending)return;await p.waitForTimeout(1000)}throw Error('trial not committed')}
async function inject(){await p.addStyleTag({path:O+'/p437-tafsir-packages.css'});await p.addScriptTag({path:O+'/p437-tafsir-packages.js'})}
async function openCenter(){
 await p.evaluate(()=>openHome());await p.locator('#bqStandaloneHome [data-bq="tafsir"].bq-card-target').click({timeout:20000});
 const entry=p.locator('#bqP26TafsirDownloads');await entry.waitFor({state:'visible',timeout:15000});await entry.click();
 await p.locator('#p437Packages').waitFor({state:'visible',timeout:15000});await p.waitForFunction(()=>__BASAIR_P437_PACKAGES__.status().expanded==='pending',null,{timeout:30000});
}
async function pick(payload){
 await p.locator('#p437PkgInput').setInputFiles(payload);
 await p.waitForFunction(()=>__BASAIR_P437_PACKAGES__.status().busy,null,{timeout:10000});
 await p.waitForFunction(()=>!__BASAIR_P437_PACKAGES__.status().busy,null,{timeout:90000});
 return st()
}
async function nativeBack(){await p.evaluate(()=>bqNativeBack());await p.waitForTimeout(180);assert.equal(await p.locator('#v194T107LibraryCenter.show').count(),0);assert.equal(await p.evaluate(()=>document.querySelector('.view.active')?.id),'tafsirIndex')}
(async()=>{
 await new Promise(r=>server.listen(Number(process.env.P437_PORT)||0,'127.0.0.1',r));
 ctx=await chromium.launchPersistentContext(process.env.P437_PROFILE||R+'/profile-'+Date.now(),{executablePath:common+'/browser/deb/usr/lib/chromium/chromium-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],viewport:{width:390,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 p=ctx.pages()[0]||await ctx.newPage();p.on('pageerror',e=>{errs.push(String(e));console.log('PAGEERR',String(e))});
 // Candidate engine is evaluated before the signed baseline engine sets its once-only guard.
 await p.addInitScript({path:O+'/p437-tafsir-offline.js'});
 await p.route('**/*',async r=>{const u=r.request().url();
  if(u.startsWith('http://127.0.0.1:'+server.address().port+'/'))return r.continue();
  if(u.startsWith(base)){const f=ota+'/'+u.slice(base.length);if(fs.existsSync(f)){return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':u.endsWith('.json')?'application/json':'application/octet-stream'},body:fs.readFileSync(f)})}}
  if(u.startsWith(rawBase)){const s=Number(u.slice(rawBase.length,rawBase.length+3));calls.push(s);await new Promise(ok=>setTimeout(ok,delayMS));const f=D+'/surahs/'+String(s).padStart(3,'0')+'.json';if(failSurahs.has(s)||!fs.existsSync(f)){try{return await r.fulfill({status:503,headers:{'access-control-allow-origin':'*'},body:''})}catch(_){return}}try{return await r.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:fs.readFileSync(f)})}catch(_){return}}
  return r.abort()
 });
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html',{waitUntil:'domcontentloaded',timeout:90000});await ready();
 const info=()=>p.evaluate(()=>BasairUniversalOTA.info());if((await info()).sequence!==296){assert.equal((await info()).sequence,292);try{await p.evaluate(async()=>BasairUniversalOTA.install(await BasairUniversalOTA.check(),'manual'))}catch(e){console.log('INSTALL_RACE',await info());if(!(await info()).pending)throw e}await p.reload({waitUntil:'domcontentloaded',timeout:90000});await ready()}assert.equal((await info()).sequence,296);assert.equal((await info()).modules.length,2);await inject();await openCenter();
 assert.equal(await p.locator('#p437Packages .p437PkgCard').count(),3);assert.equal(await p.locator('#p437Packages .p437PkgReferences [data-source]').count(),7);assert.equal(await p.locator('#v194T107LibraryScroll > :not(#p437Packages):visible').count(),0);
 await p.screenshot({path:R+'/packages-light.png'});
 pass('signed_OTA296_real_index_entry_and_10_sources',await st());
 if(process.env.P437_FINAL_SMOKE==='1'){
 const q=await st();assert.equal(q.muyassar.verifiedSurahs,114);assert(q.conciseInstalled);
 const details=p.locator('#p437Packages .p437PkgReferences');const summary=details.locator('button.p437PkgToggle');if((await summary.getAttribute('aria-expanded'))!=='true')await summary.click();
 console.log('REFERENCE_DETAIL',await summary.getAttribute('aria-expanded'));
 assert.equal(await summary.getAttribute('aria-expanded'),'true');await p.locator('#p437PkgRef-saadi').waitFor({state:'visible',timeout:10000});
 const bad=await pick({name:'unapproved.bqtafx',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schema:'basair-expanded-pack-v1',source:'basair-expanded'}))});assert(bad.messageError);assert.equal(bad.muyassar.verifiedSurahs,114);assert(bad.message.includes('١'));pass('final_candidate_reference_details_and_precise_rejection',bad);
 await nativeBack();assert.equal(errs.length,0);console.log('FINAL_SMOKE_PASS',errs);return
 }
 let q=await pick(concise);console.log('IMPORT_DEBUG',JSON.stringify(q),await p.evaluate(()=>({i:__BASAIR_P323_IMPORT__.status(),el:!!document.getElementById('p323ImportInput'),k:__BASAIR_P323_KNOWLEDGE__.status()})));assert(q.conciseInstalled);assert(!q.messageError);pass('authentic_concise_direct_import_actual_P323',q);
 q=await pick(concise);assert(!q.messageError);assert(q.message.includes('١'));pass('duplicate_concise',q);
 q=await pick(D+'/surahs/001.json');assert.equal(q.muyassar.verifiedSurahs,1);assert.equal(q.muyassar.verifiedBytes,3924);pass('authentic_muyassar_direct_JSON',q);
 const corrupt=Buffer.from(fs.readFileSync(D+'/surahs/001.json'));corrupt[corrupt.length-7]^=1;
 q=await pick({name:'001.json',mimeType:'application/json',buffer:corrupt});assert(q.messageError);assert.equal(q.muyassar.verifiedSurahs,1);pass('tampered_local_file_rejected_prior_retained',q);
 q=await pick({name:'unapproved.bqtafx',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schema:'basair-expanded-pack-v1',source:'basair-expanded'}))});assert(q.messageError);assert.equal(q.expanded,'pending');pass('unapproved_expanded_rejected',q);
 await p.locator('#p437PkgMuyDownload').click();await p.waitForFunction(()=>__BASAIR_P437_PACKAGES__.status().muyassar.verifiedSurahs>=3,null,{timeout:30000});await p.locator('#p437PkgMuyPause').click();await p.waitForFunction(()=>{let t=__BASAIR_P437_PACKAGES__.status().muyassar;return t.paused&&!t.running},null,{timeout:30000});
 let paused=await st();assert(paused.muyassar.verifiedSurahs>=3&&paused.muyassar.verifiedSurahs<114);const verifiedBefore=await p.evaluate(async()=>{let a=[];for(let s=1;s<=114;s++)if((await __BASAIR_P434_TAFSIR_OFFLINE__.readMuyassar(s))?.verified)a.push(s);return a});pass('pause_preserves_verified_surahs',paused);
 await nativeBack();await p.reload({waitUntil:'domcontentloaded',timeout:90000});await ready();await inject();await openCenter();q=await st();assert.equal(q.muyassar.verifiedSurahs,paused.muyassar.verifiedSurahs);assert(q.conciseInstalled);pass('restart_preserves_concise_and_muyassar',q);
 delayMS=2;calls=[];failSurahs=new Set([114]);await p.locator('#p437PkgMuyDownload').click();await p.waitForFunction(()=>!__BASAIR_P437_PACKAGES__.status().muyassar.running&&__BASAIR_P437_PACKAGES__.status().muyassar.failed===1,null,{timeout:90000});q=await st();assert.equal(q.muyassar.verifiedSurahs,113);assert.equal(calls.filter(x=>verifiedBefore.includes(x)).length,0);assert(q.muyassar.failed===1);assert((await p.locator('#p437PkgMuyDownload').innerText()).includes('إعادة المحاولة'));pass('resume_only_missing_then_failure_retry_label',q);
 failSurahs.clear();calls=[];await p.locator('#p437PkgMuyDownload').click();await p.waitForFunction(()=>__BASAIR_P437_PACKAGES__.status().muyassar.verifiedSurahs===114&&!__BASAIR_P437_PACKAGES__.status().muyassar.running,null,{timeout:30000});q=await st();assert.deepEqual(calls,[114]);assert.equal(q.muyassar.verifiedBytes,2548274);assert.equal(q.muyassar.verifiedAyahs,6236);pass('retry_one_missing_114_verified',q);
 q=await pick(D+'/muyassar-v1.basairmuyassar');assert(!q.messageError);assert.equal(q.muyassar.verifiedSurahs,114);assert(q.message.includes('١١٤'));pass('full_authentic_bundle_duplicate',q);
 const badBundle=Buffer.from(fs.readFileSync(D+'/muyassar-v1.basairmuyassar'));badBundle[badBundle.length-5]^=1;q=await pick({name:'bad.basairmuyassar',mimeType:'application/octet-stream',buffer:badBundle});assert(q.messageError);assert.equal(q.muyassar.verifiedSurahs,114);pass('tampered_full_bundle_no_corruption',q);
 await p.locator('#p437Packages .p437PkgReferences button.p437PkgToggle').click();await p.screenshot({path:R+'/packages-complete.png'});await nativeBack();pass('actual_native_back_to_index',await p.evaluate(()=>document.querySelector('.view.active')?.id));assert.equal(errs.length,0);console.log('MATRIX',results.length,'JS_ERRORS',errs);
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(ctx)await ctx.close();server.close()});
