const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const dir=__dirname,root=path.resolve('.'),origin='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/';
const www=dir+'/upgrade/www',profile=dir+'/upgrade/profile';fs.mkdirSync(www,{recursive:true});
function setup(source){const s=dir+'/'+source;for(const entry of fs.readdirSync(s)){if(entry==='p121')continue;const f=www+'/'+entry;if(fs.existsSync(f))fs.unlinkSync(f);fs.symlinkSync(s+'/'+entry,f,fs.statSync(s+'/'+entry).isDirectory()?'dir':'file')}fs.mkdirSync(www+'/p121',{recursive:true});for(const entry of fs.readdirSync(s+'/p121')){const f=www+'/p121/'+entry;if(fs.existsSync(f))fs.unlinkSync(f);fs.symlinkSync(s+'/p121/'+entry,f,fs.statSync(s+'/p121/'+entry).isDirectory()?'dir':'file')}}
(async()=>{let c;try{
 const boot=async(ver)=>{
 c=await chromium.launchPersistentContext(profile,{executablePath:root+'/p356/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files','--allow-universal-access-from-files'],viewport:{width:393,height:740},isMobile:true,hasTouch:true});
 await c.route('https://**/*',async r=>{const u=r.request().url();if(u.startsWith(origin)){const n=u.slice(origin.length),f=n==='release.json'?dir+'/release280.json':dir+'/serve/'+n;if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}})}
 const n=u.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];if(n)for(const s of ['/p356/','/p369/pages/']){const f=root+s+n+'.jpg';if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}})}return r.abort()});
 const p=c.pages()[0];await p.goto(pathToFileURL(www+'/index.html').href,{waitUntil:'commit'});await p.waitForFunction(()=>window.BasairUniversalOTA&&window.__BASAIR_FACTORY_START__);await p.evaluate(()=>__BASAIR_FACTORY_START__);await p.waitForFunction(ver=>BasairUniversalOTA.baseVersion===ver,ver);return p;
 };
 setup('base/assets/www');let p=await boot(713);
 await p.waitForFunction(()=>window.BasairUniversalOTA?.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح')),null,{timeout:35000});
 await p.evaluate(async()=>{let x=await BasairUniversalOTA.check();if(x.newer)await BasairUniversalOTA.install(x,'manual')});
 await p.reload({waitUntil:'commit'});await p.waitForFunction(()=>window.BasairUniversalOTA?.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح')),null,{timeout:35000});
 assert.ok(await p.evaluate(async()=>!!await BasairUniversalOTA.readAsset('tilawa','modules/tilawa/p420/p371-audio-page-time.js')));
 await p.evaluate(async()=>{await basairPack.downloadPage(5);__BASAIR_TILAWA_STEP132__.enter();openPage(5)});
 await p.waitForFunction(()=>document.querySelector('#pageReading img[data-mushaf-page="5"]')?.naturalWidth>0);
 await p.locator('#dockSequence').filter({visible:true}).first().tap();await p.locator('#sequenceReciterV17').selectOption('maher');await p.locator('#sequenceSpeedV10').selectOption('0.25');
 await p.waitForFunction(()=>localStorage.getItem('basair:tilawa:page-rate:v2')==='0.25'&&localStorage.getItem('v170Speed')==='0.25');
 const snapshot=p=>p.evaluate(async()=>{let db=await new Promise((yes,no)=>{let q=indexedDB.open('basair-mushaf-pack-v2-original');q.onsuccess=()=>yes(q.result);q.onerror=()=>no(q.error)});let blob=await new Promise((yes,no)=>{let q=db.transaction('pages','readonly').objectStore('pages').get(5);q.onsuccess=()=>yes(q.result);q.onerror=()=>no(q.error)});db.close();let h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');return {reciter:localStorage.getItem('v170Reciter'),speed:localStorage.getItem('v170Speed'),page:localStorage.getItem('basair:lastPage'),hash:h}});
 let before=await snapshot(p);console.log('V713+OTA280',before);await c.close();c=null;
 setup('web');p=await boot(714);await p.waitForFunction(()=>window.BasairUniversalOTA?.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح')),null,{timeout:35000});let after=await snapshot(p);assert.deepEqual(after,before);
 let a=await p.evaluate(async()=>[!!await BasairUniversalOTA.readAsset('tilawa','modules/tilawa/p421/p371-audio-page-time.js'),!!await BasairUniversalOTA.readAsset('tilawa','modules/tilawa/p420/p412-landscape-spread.js'),(await BasairUniversalOTA.check()).newer]);assert.deepEqual(a,[true,true,false]);
 console.log('V714 factory281 activated; same reciter, duration, page, verified offline raster',after);console.log('PASS V713 OTA280 -> V714 native-core upgrade preservation');
}finally{if(c)await c.close()}})().catch(e=>{console.error(e);process.exitCode=1})
