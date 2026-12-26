/* After full native-like QA, reopen same persisted origin/profile and
 * independently read/hash all 602 expected generated PNGs.
 */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const profile=path.resolve(process.env.QA_PROFILE||'p454-prep/profiles/run-5'),root=path.resolve('p452-fixture/assets/www'),index=path.join(profile,'Default/IndexedDB');
const host=fs.readdirSync(index).find(x=>/^http_127\.0\.0\.1_\d+\.indexeddb\.leveldb$/.test(x));assert(host,'test profile origin missing');const port=+host.match(/_(\d+)\.indexeddb/)[1];
const mime=f=>f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.json')?'application/json':f.endsWith('.html')?'text/html':f.endsWith('.png')?'image/png':f.endsWith('.jpg')?'image/jpeg':f.endsWith('.woff2')?'font/woff2':'application/octet-stream';
(async()=>{let ctx;const server=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';try{if(fs.statSync(f).isFile()){r.writeHead(200,{'Content-Type':mime(f)});return fs.createReadStream(f).pipe(r)}}catch(_){}r.writeHead(404);r.end()});await new Promise((resolve,reject)=>{server.on('error',reject);server.listen(port,'127.0.0.1',resolve)});
 try{ctx=await chromium.launchPersistentContext(profile,{executablePath:process.env.CHROMIUM||path.resolve('p452-fixture/browser/deb/usr/lib/chromium/chromium-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{window.BasairNativeMushaf={importStatus:()=>JSON.stringify({available:true,total:604})}});
 await ctx.route('https://**/*',r=>{const u=new URL(r.request().url()),page=u.hostname==='basair-offline.invalid'?u.pathname.match(/^\/mushaf\/(\d+)$/)?.[1]:u.pathname.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];if(page){const f=path.resolve('p454-prep/fixtures/'+page+'.jpg');if(fs.existsSync(f))return r.fulfill({path:f,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'image/jpeg'}})}return r.fulfill({status:404,headers:{'Access-Control-Allow-Origin':'*'}})});
 const p=ctx.pages()[0]||await ctx.newPage();p.on('pageerror',e=>console.log('PAGE_ERROR',e.message));await p.goto('http://127.0.0.1:'+port+'/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__BASAIR_P429_PREP__?.status().editions.find(x=>x.mode==='new-original').prepared===604,null,{timeout:30000});
 if(process.env.REPLACE_STATUS_FIX){
  const bytes=fs.readFileSync('p454-prep/candidate/p454-offline-storage.js'),data={b:bytes.toString('base64'),sha:require('crypto').createHash('sha256').update(bytes).digest('hex')};
  await p.evaluate(async data=>{const db=await new Promise((r,j)=>{const q=indexedDB.open('basair:p121:universal:db',1);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});await new Promise((r,j)=>{const t=db.transaction('meta','readwrite'),o=t.objectStore('meta'),q=o.get('state');q.onsuccess=()=>{const s=q.result,v=s.active.tilawa,path='modules/tilawa/p442/p442-offline-storage.js',b=Uint8Array.from(atob(data.b),c=>c.charCodeAt(0));v.files[path]=b.buffer;const a=v.assets.find(x=>x.path===path);a.size=b.length;a.sha256=data.sha;o.put(s,'state')};t.oncomplete=r;t.onerror=()=>j(t.error)});db.close()},data);
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__BASAIR_P429_PREP__?.status().editions.find(x=>x.mode==='new-original').prepared===604,null,{timeout:30000});
 }

 const cold=await p.evaluate(()=>__BASAIR_P429_PREP__.status());console.log('COLD',JSON.stringify(cold));if(cold.mode==='new-original')assert.equal(cold.state,'complete');
 const audit=await p.evaluate(async()=>{const store=__BASAIR_P244_OFFLINE__,res=__BASAIR_P230_RESOURCES__,bundle=await res.prepareBundle(),inv=await store.preparedInventory(),keys=new Set(inv.renderReceipts),failed=[];let bytes=0,checked=0;
 for(const page of bundle.pages){if(!page.compose)continue;const a=page.assets.green,k=store.cacheKey(page.page,'green',page.sourceHash,a.sha256);if(!keys.has(k)){failed.push([page.page,'no atomic receipt']);continue}const row=await store.get(k);if(!row?.committed||!(row.blob instanceof Blob)||await store.digest(row.blob)!==row.asset.sha256){failed.push([page.page,'blob not verified']);continue}bytes+=row.blob.size;checked++}
 const opening=[];for(let i=1;i<=2;i++){let page=bundle.pages[i-1],raw=await store.readVerifiedSource(i,page.sourceHash),art=await res.image(page.assets.green);opening.push(!!raw.blob&&await store.digest(art)===page.assets.green.sha256)}
 return {checked,bytes,receiptKeys:keys.size,renderRows:inv.render.length,opening,failed,reads:store.status().reads,writes:store.status().writes}});
 console.log('AUDIT',JSON.stringify(audit));assert.equal(audit.checked,602);assert.equal(audit.receiptKeys,602);assert(!audit.failed.length&&audit.opening.every(Boolean));assert.equal(audit.writes,0);console.log('PASS cold process restart + all exact committed PNG hashes');
 }finally{if(ctx)await ctx.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
