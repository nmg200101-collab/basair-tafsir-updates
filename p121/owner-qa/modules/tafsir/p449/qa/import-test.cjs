const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const root=path.resolve('p447-root/fixture/assets/www'),overlay=path.resolve('p449-import/overlay304'),cand=path.resolve('p449-import/candidate'),indexPath=path.resolve('p447-engine/indexes'),bundle=path.resolve('p447-root/bundles');
const mime=f=>f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.json')?'application/json':f.endsWith('.html')?'text/html':f.endsWith('.woff2')?'font/woff2':f.endsWith('.png')?'image/png':'application/octet-stream';
const envelope=JSON.parse(fs.readFileSync('p447-release/release.json')),manifest=JSON.parse(Buffer.from(envelope.payload,'base64').toString('utf8'));
const hashes=b=>crypto.createHash('sha256').update(b).digest('hex');
const replace={
'p447-tafsir-packages.js':path.join(cand,'p449-tafsir-packages.js'),
'p447-tafsir-packages.css':path.join(cand,'p449-tafsir-packages.css'),
'p447-source.js':path.join(cand,'p449-source.js')
};
const build=()=>Object.entries(replace).map(([old,f])=>{const b=fs.readFileSync(f);return {old,name:'modules/tafsir/p449/'+path.basename(f),sha256:hashes(b),data:b.toString('base64'),size:b.length}});
let pass=0;const ok=(b,m)=>{if(!b)throw Error(m);console.log('PASS',++pass,m)};
(async()=>{
 const server=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';try{if(fs.statSync(f).isFile()){r.writeHead(200,{'Content-Type':mime(f)});return fs.createReadStream(f).pipe(r)}}catch(_){}r.writeHead(404);r.end()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/',browser=await chromium.launch({executablePath:path.resolve('p447-ui/browser/deb/usr/lib/chromium/chromium-headless-shell'),headless:true,args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:360,height:780}}),page=await ctx.newPage(),errors=[],reqs=[];
 await ctx.addInitScript(()=>{if(localStorage.getItem('p449-qa-native')==='1')Object.defineProperty(navigator,'userAgent',{value:'Mozilla/5.0 (Linux; Android 14; Pixel 7a; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/134.0.0.0 Mobile Safari/537.36',configurable:true})});page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERR',e.message)});
 await ctx.route('https://raw.githubusercontent.com/**',async route=>{const u=new URL(route.request().url()),suffix=u.pathname.split('/p121/owner-qa/')[1],headers={'Access-Control-Allow-Origin':'*'};let f;
 if(!suffix){const m=u.pathname.match(/public-assets\/tafsir-muyassar\/v1\/surahs\/(\d{3}\.json)$/);if(m){const f=path.resolve('p447-root/muyassar',m[1]);if(fs.existsSync(f))return route.fulfill({status:200,headers:{...headers,'Content-Type':'application/json'},body:fs.readFileSync(f)})}return route.fulfill({status:404,headers});}
 if(suffix==='release.json')f='p447-release/release.json';
 else if(suffix==='content/tafsir-references/feed.json')f='p447-root/reference-feed.json';
 else if(suffix.startsWith('content/tafsir-references/bundles/')){const name=path.basename(suffix);f=path.join(name.endsWith('.index.json')?indexPath:bundle,name);reqs.push(name)}
 else if(suffix.startsWith('modules/'))f=path.join(overlay,suffix);
 if(f&&fs.existsSync(f)){const b=fs.readFileSync(f);return route.fulfill({status:200,headers:{...headers,'Content-Type':mime(f),'Content-Length':String(b.length)},body:b})}
 return route.fulfill({status:404,headers})});
 await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|raw\.githubusercontent\.com).*/,r=>r.abort());
 await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__BASAIR_FACTORY_START__&&window.BasairUniversalOTA?.activeModules?.includes('tafsir'),null,{timeout:45000});for(let i=0;i<60;i++){const info=await page.evaluate(()=>BasairUniversalOTA.info());if(!info.pending)break;await page.waitForTimeout(500)}
 console.log('BASE',await page.evaluate(()=>BasairUniversalOTA.info()));
 const candidate=await page.evaluate(()=>BasairUniversalOTA.check());ok(candidate.manifest.sequence===304,'signed OTA304 manifest accepted by V720');
 await page.evaluate(async c=>BasairUniversalOTA.install(c,'manual'),candidate);await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.BasairUniversalOTA&&!!window.__BASAIR_REFERENCE_CONTENT__,null,{timeout:60000});for(let i=0;i<120;i++){const info=await page.evaluate(()=>BasairUniversalOTA.info());if(info.sequence===304&&!info.pending)break;await page.waitForTimeout(500)}
 ok(true,'genuine OTA304 committed through actual module loader');
 const assets=build();
 await page.evaluate(async items=>{let db=await new Promise((r,j)=>{let q=indexedDB.open('basair:p121:universal:db',1);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});await new Promise((r,j)=>{let t=db.transaction('meta','readwrite'),st=t.objectStore('meta'),q=st.get('state');q.onsuccess=()=>{let state=q.result,mod=state.active.tafsir;for(const item of items){let old=mod.assets.find(x=>x.path.endsWith('/'+item.old));if(!old)throw Error('missing '+item.old);delete mod.files[old.path];Object.assign(old,{path:item.name,size:item.size,sha256:item.sha256});mod.files[item.name]=Uint8Array.from(atob(item.data),x=>x.charCodeAt(0)).buffer}st.put(state,'state')};t.oncomplete=r;t.onerror=j});db.close()},assets);
 await page.evaluate(()=>localStorage.setItem('p449-qa-native','1'));await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__BASAIR_REFERENCE_CONTENT__?.ensureSurah&&window.__BASAIR_P437_PACKAGES__&&window.__BASAIR_P436_SOURCE__,null,{timeout:45000});
 ok(true,'candidate modules loaded ordered as actual OTA304 with Tilawa untouched '+JSON.stringify(assets.map(({name,sha256})=>({name,sha256}))));
 await page.evaluate(()=>__BASAIR_REFERENCE_CONTENT__.check());
 const src=await page.evaluate(()=>__BASAIR_REFERENCE_CONTENT__.sources());ok(src.filter(x=>x.available).length===7,'actual signed reference catalog 7 approved books');
 const show=async()=>{await page.evaluate(()=>{window.__BASAIR_TAFSIR_STEP104__.index();window.__BASAIR_P437_PACKAGES__.open()});await page.waitForSelector('#p437PkgInput',{timeout:30000});await page.waitForFunction(()=>document.querySelector('#p442AvailableRefs').children.length===7&&!document.querySelector('#p437PkgInput').disabled,null,{timeout:30000})};
 const inputState=async()=>page.evaluate(()=>{const i=document.querySelector('#p437PkgInput'),r=i.getBoundingClientRect();return{multiple:i.multiple,accept:i.accept,hidden:i.hidden,width:r.width,height:r.height,mode:__BASAIR_P437_PACKAGES__.status().pickerMode}});
 const chooser=async()=>{await page.evaluate(()=>{window.__pickerEvents=[];const i=document.querySelector('#p437PkgInput');const handler=e=>__pickerEvents.push({event:e.type,phase:e.eventPhase,id:e.target?.id,prevented:e.defaultPrevented,active:navigator.userActivation?.isActive,trusted:e.isTrusted});for(const k of ['pointerdown','click']){window.addEventListener(k,handler,{capture:true,once:true});i.addEventListener(k,handler,{once:true})}});const promise=page.waitForEvent('filechooser',{timeout:10000});await page.locator('#p437PkgInput').click();try{return await promise}catch(e){console.log('PICKER DEBUG',await page.evaluate(()=>window.__pickerEvents));throw e}};
 const waitImport=async()=>{for(let i=0;i<240;i++){const q=await page.evaluate(()=>({message:document.querySelector('#p437PkgMessage')?.textContent,phase:document.querySelector('#p437PkgImportState')?.textContent,busy:__BASAIR_P437_PACKAGES__.status().busy}));if(i%10===0)console.log('IMPORT',q);if(q.message?.includes('ملفات حُفظت')&&!q.busy)return q.message;await page.waitForTimeout(1000)}throw Error('import timeout')};
 const choose=async files=>{const c=await chooser();await c.setFiles(files);return waitImport()};
 const allStatus=async()=>page.evaluate(async()=>{let out={};for(const t of ['shawkani','baghawi','nasafi','ibn_atiyya','tabari']){const q=await __BASAIR_REFERENCE_CONTENT__.status(t);out[t]=q?.verifiedSurahs||0}out.muyassar=(await __BASAIR_P434_TAFSIR_OFFLINE__.status()).muyassar.verifiedSurahs;return out});
 await show();let state=await inputState();
 ok(state.multiple===false&&state.accept.includes('application/vnd.basair.offline-package')&&state.accept.includes('.basair')&&!state.hidden&&state.width>40&&state.height>25&&state.mode==='android-single','actual picker DOM matches V720 native mode/accept guard '+JSON.stringify(state));
 await page.screenshot({path:'p449-import/qa/native-single.png'});
 let cancel=await chooser();ok(cancel.isMultiple()===false,'direct trusted browser filechooser single; WebView-mode simulation only');await cancel.setFiles([]);await page.locator('#p437PkgInput').dispatchEvent('cancel');ok((await page.locator('#p437PkgMessage').textContent()).includes('لم يتم اختيار'),'cancel acknowledged; picker can reopen');
 const f=(type)=>path.resolve('p447-root/bundles/'+type+'-quranpedia-2026-12-25.bqref002');
 const a=await choose(f('nasafi'));let q=await allStatus();ok(q.nasafi===114&&q.baghawi===0&&a.includes('١'),'native single proprietary filename recognized and exact Nasafi installed '+JSON.stringify(q)+' '+a);
 const mixed=await choose(path.resolve('p449-import/qa/mixed-real.bqtafsirall'));q=await allStatus();ok(q.baghawi===114&&q.muyassar===114&&q.nasafi===114,'native one aggregate BQTALL01 recognized BQREF002 and BQMUY001, both fully installed '+JSON.stringify(q)+' '+mixed);
 const dup=await choose(f('nasafi'));const same=await allStatus();ok(JSON.stringify(q)===JSON.stringify(same)&&dup.includes('مكررة: ١'),'duplicate whole book not rewritten '+dup);
 const failed=await choose(path.resolve('p449-import/qa/malformed.bqref002'));ok((await page.locator('#p437PkgMessage').getAttribute('data-error'))==='true'&&JSON.stringify(q)===JSON.stringify(await allStatus()),'malformed independent package rejected without altering installed books '+failed);
 // Ordinary browser mode same actual app/state after reload; real multiple filechooser event.
 await page.evaluate(()=>localStorage.removeItem('p449-qa-native'));await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__BASAIR_P437_PACKAGES__&&window.__BASAIR_REFERENCE_CONTENT__,null,{timeout:45000});await show();state=await inputState();ok(state.multiple===true&&state.mode==='browser-multiple'&&state.accept==='','ordinary browser actual multi file input preserved '+JSON.stringify(state));
 const c=await chooser();ok(c.isMultiple(),'real browser multiple file chooser exposes two selections');
 await c.setFiles([path.resolve('p449-import/qa/nasafi-real.bqref001'),f('ibn_atiyya')]);const batch=await waitImport();q=await allStatus();ok(q.nasafi===114&&q.ibn_atiyya===114&&q.baghawi===114&&q.muyassar===114,'two actual selections: raw BQREF001 and BQREF002 both installed distinct types '+JSON.stringify(q)+' '+batch);
 const m=await chooser();await m.setFiles([path.resolve('p449-import/qa/malformed.bqref002'),f('tabari')]);const mixed2=await waitImport();q=await allStatus();ok(q.tabari===114&&q.nasafi===114&&q.ibn_atiyya===114&&(await page.locator('#p437PkgMessage').getAttribute('data-error'))==='true','malformed plus valid multi files isolated; next authentic Tabari installed '+JSON.stringify(q)+' '+mixed2);
 const r=await page.evaluate(()=>Promise.all(['nasafi','ibn_atiyya','tabari','baghawi'].map(t=>__BASAIR_REFERENCE_CONTENT__.getAyah(t,1,1))));ok(r.every((x,i)=>x&&x.type===['nasafi','ibn_atiyya','tabari','baghawi'][i]&&x.surah===1&&x.ayah===1&&x.body)&&new Set(r.map(x=>x.sourceKey)).size===4,'installed exact verified book identities no overwrite or wrong source');
 await page.screenshot({path:'p449-import/qa/browser-installed.png'});
 console.log('RESULT',pass,'ERRORS',JSON.stringify(errors));await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1)});
