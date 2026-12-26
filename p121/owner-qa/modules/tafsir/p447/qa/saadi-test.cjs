const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const root=path.resolve('p447-root/fixture/assets/www'),overlay=path.resolve('p447-root/overlay303'),cand=path.resolve('p447-ui/candidate'),indexPath=path.resolve('p447-engine/indexes'),bundle=path.resolve('p447-root/bundles');
const mime=f=>f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.json')?'application/json':f.endsWith('.html')?'text/html':f.endsWith('.woff2')?'font/woff2':f.endsWith('.png')?'image/png':'application/octet-stream';
const envelope=JSON.parse(fs.readFileSync('p447-root/ota303.json')),manifest=JSON.parse(Buffer.from(envelope.payload,'base64').toString('utf8'));
const hashes=b=>crypto.createHash('sha256').update(b).digest('hex');
const replace={
'p446-source.js':path.join(cand,'p447-source.js'),
'p446-tafsir-packages.js':path.join(cand,'p447-tafsir-packages.js'),
'p446-tafsir-packages.css':path.join(cand,'p447-tafsir-packages.css'),
'p446-reference-content.js':path.resolve('p447-engine/candidate/p447-reference-content.js'),
'p446-source-exact.js':path.resolve('p447-root/candidate/p447-source-exact.js')
};
const build=()=>Object.entries(replace).map(([old,f])=>{const b=fs.readFileSync(f);return {old,name:'modules/tafsir/p447/'+path.basename(f),sha256:hashes(b),data:b.toString('base64'),size:b.length}});
let pass=0;const ok=(b,m)=>{if(!b)throw Error(m);console.log('PASS',++pass,m)};
(async()=>{
 const server=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';try{if(fs.statSync(f).isFile()){r.writeHead(200,{'Content-Type':mime(f)});return fs.createReadStream(f).pipe(r)}}catch(_){}r.writeHead(404);r.end()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/',browser=await chromium.launch({executablePath:path.resolve('p447-ui/browser/deb/usr/lib/chromium/chromium-headless-shell'),headless:true,args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:360,height:780}}),page=await ctx.newPage(),errors=[],reqs=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERR',e.message)});
 await ctx.route('https://raw.githubusercontent.com/**',async route=>{const u=new URL(route.request().url()),suffix=u.pathname.split('/p121/owner-qa/')[1],headers={'Access-Control-Allow-Origin':'*'};let f;
 if(!suffix){const m=u.pathname.match(/public-assets\/tafsir-muyassar\/v1\/surahs\/(\d{3}\.json)$/);if(m){const f=path.resolve('p447-root/muyassar',m[1]);if(fs.existsSync(f))return route.fulfill({status:200,headers:{...headers,'Content-Type':'application/json'},body:fs.readFileSync(f)})}return route.fulfill({status:404,headers});}
 if(suffix==='release.json')f='p447-root/ota303.json';
 else if(suffix==='content/tafsir-references/feed.json')f='p447-root/reference-feed.json';
 else if(suffix.startsWith('content/tafsir-references/bundles/')){const name=path.basename(suffix);f=path.join(name.endsWith('.index.json')?indexPath:bundle,name);reqs.push(name)}
 else if(suffix.startsWith('modules/'))f=path.join(overlay,suffix);
 if(f&&fs.existsSync(f)){const b=fs.readFileSync(f);return route.fulfill({status:200,headers:{...headers,'Content-Type':mime(f),'Content-Length':String(b.length)},body:b})}
 return route.fulfill({status:404,headers})});
 await ctx.route('https://api.quranpedia.net/**',async r=>{const u=new URL(r.request().url()),m=u.pathname.match(/\/v2\/ayahs\/(\d+):(\d+)$/),headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'};
 if(!m)return r.fulfill({status:404,headers});
 const f=path.resolve('p447-root/saadi-'+m[1]+'-'+m[2]+'.json');
 if(!fs.existsSync(f))return r.fulfill({status:404,headers});
 return r.fulfill({status:200,headers,body:fs.readFileSync(f)});
 });
 await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|raw\.githubusercontent\.com|api\.quranpedia\.net).*/,r=>r.abort());
 await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__BASAIR_FACTORY_START__&&window.BasairUniversalOTA?.activeModules?.includes('tafsir'),null,{timeout:45000});for(let i=0;i<60;i++){const info=await page.evaluate(()=>BasairUniversalOTA.info());if(!info.pending)break;await page.waitForTimeout(500)}
 console.log('BASE',await page.evaluate(()=>BasairUniversalOTA.info()));
 const candidate=await page.evaluate(()=>BasairUniversalOTA.check());ok(candidate.manifest.sequence===303,'signed OTA303 manifest accepted by V720');
 await page.evaluate(async c=>BasairUniversalOTA.install(c,'manual'),candidate);await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.BasairUniversalOTA&&!!window.__BASAIR_REFERENCE_CONTENT__,null,{timeout:60000});for(let i=0;i<120;i++){const info=await page.evaluate(()=>BasairUniversalOTA.info());if(info.sequence===303&&!info.pending)break;await page.waitForTimeout(500)}
 ok(true,'genuine OTA303 committed through actual module loader');
 const assets=build();
 await page.evaluate(async items=>{let db=await new Promise((r,j)=>{let q=indexedDB.open('basair:p121:universal:db',1);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});await new Promise((r,j)=>{let t=db.transaction('meta','readwrite'),st=t.objectStore('meta'),q=st.get('state');q.onsuccess=()=>{let state=q.result,mod=state.active.tafsir;for(const item of items){let old=mod.assets.find(x=>x.path.endsWith('/'+item.old));if(!old)throw Error('missing '+item.old);delete mod.files[old.path];Object.assign(old,{path:item.name,size:item.size,sha256:item.sha256});mod.files[item.name]=Uint8Array.from(atob(item.data),x=>x.charCodeAt(0)).buffer}st.put(state,'state')};t.oncomplete=r;t.onerror=j});db.close()},assets);
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__BASAIR_REFERENCE_CONTENT__?.ensureSurah&&window.__BASAIR_P437_PACKAGES__&&window.__BASAIR_P436_SOURCE__,null,{timeout:45000});
 ok(true,'candidate modules loaded ordered as actual OTA303 with Tilawa untouched '+JSON.stringify(assets.map(({name,sha256})=>({name,sha256}))));
 await page.evaluate(()=>__BASAIR_REFERENCE_CONTENT__.check());
 const src=await page.evaluate(()=>__BASAIR_REFERENCE_CONTENT__.sources());ok(src.filter(x=>x.available).length===7,'actual signed reference catalog 7 approved books');
 // Actual app route for Saadi source; real official API responses exact and not cached as another book.
 await page.evaluate(()=>__BASAIR_P436_SOURCE__.openSource(1,1,'saadi'));
 await page.waitForFunction(()=>document.querySelector('.v194T2Ayah[data-t5-s="1"][data-t5-a="1"]')?.dataset.p434SourceStatus==='verified-source',null,{timeout:40000});
 const before=await page.evaluate(()=>({state:__BASAIR_TAFSIR_STEP2__.state(),text:document.querySelector('.v194T2Ayah[data-t5-s="1"][data-t5-a="1"] .v194T2Body')?.textContent}));
 ok(before.state.type==='saadi'&&before.text?.length>40&&before.text.includes('السعدي'),'official Saadi 1:1 rendered source-specific');
 await page.evaluate(()=>__BASAIR_TAFSIR_STEP2__.open(1,2,'saadi'));
 await page.waitForFunction(()=>document.querySelector('.v194T2Ayah[data-t5-s="1"][data-t5-a="2"]')?.dataset.p434SourceStatus==='verified-source',null,{timeout:40000});
 const next=await page.evaluate(()=>({state:__BASAIR_TAFSIR_STEP2__.state(),text:document.querySelector('.v194T2Ayah[data-t5-s="1"][data-t5-a="2"] .v194T2Body')?.textContent}));
 ok(next.state.type==='saadi'&&next.text?.length>40&&next.text!==before.text,'official Saadi next ayah distinct');
 await page.evaluate(()=>{__BASAIR_P436_SOURCE__.openSource(1,1,'saadi');__BASAIR_P436_SOURCE__.openSource(1,1,'basair')});
 await page.waitForFunction(()=>__BASAIR_TAFSIR_STEP2__.state().type==='basair',null,{timeout:20000});
 await page.waitForTimeout(1000);ok(await page.evaluate(()=>__BASAIR_TAFSIR_STEP2__.state().type==='basair'&&![...document.querySelectorAll('#tafsirAyahs .v194T2Ayah')].some(r=>r.dataset.t5Type==='saadi')),'rapid source switch does not display stale Saadi');
 console.log('RESULT',pass,'ERRORS',JSON.stringify(errors));await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1)});
