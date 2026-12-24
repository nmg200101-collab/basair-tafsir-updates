const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js'),fs=require('fs'),os=require('os'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{execFileSync}=require('node:child_process'),crypto=require('crypto');
const D='/workspace/shared/p424-rebuild/signed',fixture='/workspace/scratch/86497fd55a7f',origin='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/';
const d=fs.mkdtempSync(path.join(os.tmpdir(),'basair-v717-signed-upgrade-')),www=path.join(d,'assets/www'),profile=path.join(d,'profile');
const extract=apk=>execFileSync('unzip',['-qo',apk,'assets/www/*','-d',d]);
let c;
async function boot(){
 c=await chromium.launchPersistentContext(profile,{executablePath:fixture+'/p356/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files','--allow-universal-access-from-files'],viewport:{width:369,height:730},isMobile:true,hasTouch:true});
 await c.route('https://**/*',async r=>{
 const u=r.request().url(),relative=u.startsWith(origin)?u.slice(origin.length):'';
 const f=relative==='release.json'?D+'/release.json':relative?D+'/ota-assets/'+relative:null;
 if(f&&fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}});
 const n=u.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];if(n)for(const s of ['/p356/','/p369/pages/']){const f=fixture+s+n+'.jpg';if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}});}
 return r.abort()
 });
 const p=c.pages()[0];p.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await p.goto(pathToFileURL(www+'/index.html').href,{waitUntil:'commit'});
 await p.waitForFunction(()=>window.BasairUniversalOTA&&window.__BASAIR_FACTORY_START__&&window.__BASAIR_TILAWA_STEP132__,null,{timeout:30000});await p.evaluate(()=>window.__BASAIR_FACTORY_START__);
 await p.waitForFunction(()=>BasairUniversalOTA.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح'))||BasairUniversalOTA.activeModules.includes('tilawa'),null,{timeout:35000});
 for(let i=0;i<80;i++){let settled=await p.evaluate(async()=>{const d=await new Promise((a,b)=>{let r=indexedDB.open('basair:p121:universal:db',1);r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)});const st=await new Promise((a,b)=>{let t=d.transaction('meta','readonly'),q=t.objectStore('meta').get('state');q.onsuccess=()=>a(q.result);q.onerror=()=>b(q.error)});d.close();return !st.trial});if(settled)break;if(i===79)throw Error('factory trial did not settle');await p.waitForTimeout(400)}
 return p;
}
const snapshot=p=>p.evaluate(async()=>{
 const get=(db,store,act)=>new Promise((yes,no)=>{const o=indexedDB.open(db);o.onerror=()=>no(o.error);o.onsuccess=()=>{const tx=o.result.transaction(store,'readonly'),r=act(tx.objectStore(store));tx.oncomplete=()=>{o.result.close();yes(r.result)};tx.onerror=()=>no(tx.error)}})
 const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
 const st=await get('basair:p121:universal:db','meta',s=>s.get('state'));
 const pages=await get('basair-mushaf-pack-v2-original','pages',s=>s.getAllKeys());let h=await get('basair-mushaf-pack-v2-original','pages',s=>s.get(5));
 return {base:BasairUniversalOTA.baseVersion,seq:st.highestSequence,module:st.active.tilawa.version,keys:pages,page5:h&&await hash(await h.arrayBuffer()),font:localStorage.getItem('stableFont'),custom:localStorage.getItem('p424:qa-user-preference')};
});
(async()=>{
 extract('/workspace/shared/p424-rebuild/V716.apk');let p=await boot();assert.equal(await p.evaluate(()=>BasairUniversalOTA.baseVersion),716);
 await p.evaluate(async()=>{await basairPack.downloadPage(5);await basairPack.downloadPage(6);localStorage.setItem('p424:qa-user-preference','preserve');localStorage.setItem('stableFont','digital')});
 const prior=await snapshot(p);assert.equal(prior.seq,283);assert.equal(prior.module,400);assert.ok(prior.keys.includes(5)&&prior.page5);
 let rejects=await p.evaluate(async()=>{try{await BasairUniversalOTA.check();return false}catch(e){return String(e.message)}});
 assert.ok(rejects);console.log('V716 rejects incompatible OTA without applying',rejects);
 const afterReject=await snapshot(p);assert.deepEqual(afterReject,prior);await c.close();c=null;
 extract(D+'/Basair-Quran-v717.apk');p=await boot();
 const now=await snapshot(p);assert.equal(now.base,717);assert.equal(now.seq,284);assert.equal(now.module,401);assert.deepEqual(now.keys,prior.keys);assert.equal(now.page5,prior.page5);assert.equal(now.custom,prior.custom);
 const check=await p.evaluate(async()=>{const x=await BasairUniversalOTA.check();return{seq:x.manifest.sequence,min:x.manifest.minAppVersion,module:x.manifest.modules[0].version,count:x.manifest.modules[0].assets.length,newer:x.newer,changes:x.changes.length}});
 assert.deepEqual(check,{seq:284,min:717,module:401,count:93,newer:false,changes:0});console.log('ACTUAL VERIFIED CHECK',check);
 const assets=await p.evaluate(async()=>{
 const db=await new Promise((a,b)=>{let o=indexedDB.open('basair:p121:universal:db',1);o.onsuccess=()=>a(o.result);o.onerror=()=>b(o.error)});
 const s=await new Promise((a,b)=>{let t=db.transaction('meta','readonly'),q=t.objectStore('meta').get('state');q.onsuccess=()=>a(q.result);q.onerror=()=>b(q.error)});db.close();
 const m=s.active.tilawa;let failures=[];for(const a of m.assets){let bytes=m.files[a.path];if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==a.size){failures.push(a.path);continue}const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(hash!==a.sha256)failures.push(a.path)}return {count:m.assets.length,failures};
 });assert.deepEqual(assets,{count:93,failures:[]});
 assert.ok(await p.evaluate(()=>!!window.__BASAIR_P423_PAGE_LAYOUT__&&!!window.__BASAIR_P423_DISPLAY_TOOLS__&&!!window.__BASAIR_P415_LANDSCAPE_FOLLOW__));
 console.log('PASS signed V716→V717 same-profile local page data preserved; signed OTA284 recognized with no redundant downgrade/download; all 93 installed assets SHA verified');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(c)await c.close();fs.rmSync(d,{recursive:true,force:true})});
