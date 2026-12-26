;(()=>{
 if(document.currentScript?.dataset.basairP121!=='tilawa'||window.__BASAIR_P306_OTA__)return;
 // Never compete with the original reader on its first edition selection.
 function install(){
 if(window.__BASAIR_P306_OTA__)return;
 window.__BASAIR_P306_OTA__=true;
 const workerSource="const pageMeta=new Map();let templ,store,openings;\nconst bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));\nconst sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');\nfunction disk(page){\n store??=new Promise((ok,bad)=>{\n  const req=indexedDB.open('basair-mushaf-pack-v2-original',1);\n  req.onupgradeneeded=()=>req.transaction.abort();\n  req.onsuccess=()=>ok(req.result);req.onerror=req.onblocked=()=>bad(req.error);\n });\n return store.then(db=>new Promise((ok,bad)=>{\n  const req=db.transaction('pages','readonly').objectStore('pages').get(page);\n  req.onsuccess=()=>ok(req.result);req.onerror=()=>bad(req.error);\n }));\n}\nasync function cachedBitmap(page,p,original){\n if(page<=2||!p||!(original instanceof Blob)||!(/^[a-f0-9]{64}$/).test(p.sourceHash)||!(/^[a-f0-9]{64}$/).test(p.assetHash)||typeof p.key!=='string'||!p.key.endsWith('|'+page+':green|'+p.sourceHash+'|'+p.assetHash))return null;\n if(await sha(original)!==p.sourceHash)return null;\n let db;try{\n  db=await new Promise((ok,no)=>{const r=indexedDB.open('basair:p244:offline-edition:v1',1);r.onupgradeneeded=()=>r.transaction.abort();r.onsuccess=()=>ok(r.result);r.onerror=r.onblocked=()=>no(Error('no prepared cache'))});\n  const row=await new Promise((ok,no)=>{const r=db.transaction('render','readonly').objectStore('render').get('p243-generic-green-v1|'+p.key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});\n  if(!(row?.blob instanceof Blob)||row.blob.type!=='image/png'||row.blob.size>3000000||!row.blob.size||await sha(row.blob)!==row.sha256)return null;\n  const bit=await createImageBitmap(row.blob);if(bit.width!==p.width||bit.height!==p.height){bit.close();return null}return {bit,blob:row.blob};\n }catch(_){return null}finally{db?.close()}\n}\nonmessage=async ({data:m})=>{\n if(m?.init===true){\n  templ=m.templateBlob instanceof Blob?m.templateBlob:new Blob([Uint8Array.from(atob(m.template),x=>x.charCodeAt(0))],{type:'image/png'});\n  self.__BASAIR_P228_SOURCE_WORD_CATALOG__={pages:m.wordMap};\n  openings=m.openings;\n  for(const row of m.rows)pageMeta.set(row.page,row);\n  return;\n }\n const t=performance.now();let bit,blob;\n try{\n  const original=m.original??(m.local===true?await disk(m.page):null);\n  const hit=m.preparedMiss===true?null:await cachedBitmap(m.page,m.proof,original);bit=hit?.bit;blob=hit?.blob;\n  const cached=!!bit;\n  if(!bit){\n  await loadReview();\n  const row=pageMeta.get(m.page);\n  if(!row||!(original instanceof Blob)||!templ)throw Error('missing exact local source');\n  const profile=m.page===3?{...row.profile,approvedReference:true}:row.profile;\n  if(m.page<=2){\n   const art=new Blob([bytes(openings[m.page-1])],{type:'image/png'});\n   const hashes=await Promise.all([sha(original),sha(art)]);\n   if(hashes[0]!==row.sourceHash||hashes[1]!==row.assets.green.sha256)throw Error('opening identity mismatch');\n   bit=await createImageBitmap(art);blob=art;\n  }else bit=await self.__BASAIR_P228_V4_COMPOSER__.compose({original,template:templ,profile,meta:row.meta,asset:row.assets.green,palette:'green'});\n  if(!bit||bit.width!==profile.width||bit.height!==profile.height)throw Error('invalid composition');\n  }\n  if(!blob){\n   // Keep the same reviewed pixel composition. Encode once in this\n   // worker so the native verified attachment can reuse those bytes.\n   const c=new OffscreenCanvas(bit.width,bit.height);\n   c.getContext('2d').drawImage(bit,0,0);blob=await c.convertToBlob({type:'image/png'});\n  }\n  if(!(blob instanceof Blob)||!blob.size||blob.type!=='image/png'||blob.size>3000000)throw Error('invalid prepared PNG');\n  const pngHash=await sha(blob);\n  if(m.canvas instanceof OffscreenCanvas){\n   m.canvas.width=bit.width;m.canvas.height=bit.height;\n   m.canvas.getContext('bitmaprenderer').transferFromImageBitmap(bit);\n   postMessage({id:m.id,page:m.page,direct:true,cached,workerMs:Math.round(performance.now()-t)});\n  }else postMessage({id:m.id,page:m.page,bit,blob,pngHash,cached,workerMs:Math.round(performance.now()-t)},[bit]);\n }catch(e){bit?.close();postMessage({id:m.id,page:m.page,error:String(e)})}\n};\n\nconst ns='modules/tilawa/', pins={\"modules/tilawa/p261-marker-data-01.js\":\"4a93f23b5e890c9e040059a2109020cefb897e39096b65ece095fa6ac5028d28\",\"modules/tilawa/p261-marker-data-02.js\":\"769e133de2d31aea18d3b4329023adefbe4a49cf2e8db5e039d739713185c2e8\",\"modules/tilawa/p267-marker-data-extension.js\":\"0f2421c03360e20ab3ebdde8f759e49b81bad8feccf8d436e618c4fa83cff9d5\",\"modules/tilawa/p272-p228-v4-composer.js\":\"da7632ad57ba11d789c18a4879e57e6c53ee76d01106903b41639783b4f29088\",\"modules/tilawa/p262-local-bundle.json\":\"c4211f8c21c4c083333a3951c9679a7d6959be2da2e0e826857eddb02b9bd056\",\"modules/tilawa/p262-local-catalog.json\":\"9a8937ec4a25c856906278ab00590a06d0b7cdc2b4eec26e72363b0a8084e59a\",\"modules/tilawa/p262-local-ordinary.json\":\"e7a8d1d4d97ab3184be2855fe86e760a7cd7f90eb558ebf2719f1308a0e9c73a\",\"modules/tilawa/p262-local-opening-1.json\":\"cda3068880bab7903bab9adde1d0a9fc9422b4e9d908b3221e06d9f858287d02\",\"modules/tilawa/p262-local-opening-2.json\":\"f6751ab5b0b691dfc3aee6507640cc95f4eb51a646b2e121b895e268a1652527\"};\nlet reading;\nfunction loadReview(){return reading??=(async()=>{\n const db=await new Promise((ok,no)=>{const r=indexedDB.open('basair:p121:universal:db',1);r.onupgradeneeded=()=>r.transaction.abort();r.onsuccess=()=>ok(r.result);r.onerror=r.onblocked=()=>no(Error('no signed store'))});\n let state;\n try{state=await new Promise((ok,no)=>{const r=db.transaction('meta','readonly').objectStore('meta').get('state');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(Error('no signed assets'))})}finally{db.close()}\n const active=state?.active?.tilawa;\n if(!active||active.version<343)throw Error('unsupported signed update');\n const data={};\n await Promise.all(Object.entries(pins).map(async([file,hash])=>{\n  const b=active.files?.[file];\n  if(!(b instanceof ArrayBuffer)||await sha(new Blob([b]))!==hash)throw Error('incompatible asset '+file);\n  data[file]=new TextDecoder('utf-8',{fatal:true}).decode(b)\n }));\n function read(n,token='={'){\n  const s=data[ns+n],start=s.indexOf(token);\n  if(start<0||!s.includes(';})(window)'))throw Error('asset wrapper changed');\n  return JSON.parse(s.slice(start+1,s.lastIndexOf(';})(window)')));\n }\n const rows=read([\"p261-marker-data-01.js\",\"p261-marker-data-02.js\",\"p267-marker-data-extension.js\",\"p272-p228-v4-composer.js\",\"p262-local-bundle.json\",\"p262-local-catalog.json\",\"p262-local-ordinary.json\",\"p262-local-opening-1.json\",\"p262-local-opening-2.json\"][4]).pages,wordMap=read([\"p261-marker-data-01.js\",\"p261-marker-data-02.js\",\"p267-marker-data-extension.js\",\"p272-p228-v4-composer.js\",\"p262-local-bundle.json\",\"p262-local-catalog.json\",\"p262-local-ordinary.json\",\"p262-local-opening-1.json\",\"p262-local-opening-2.json\"][5]).pages;\n if(rows.length!==604||wordMap.length!==604)throw Error('catalog size');\n const labs=[\"p261-marker-data-01.js\",\"p261-marker-data-02.js\",\"p267-marker-data-extension.js\",\"p272-p228-v4-composer.js\",\"p262-local-bundle.json\",\"p262-local-catalog.json\",\"p262-local-ordinary.json\",\"p262-local-opening-1.json\",\"p262-local-opening-2.json\"].slice(0,4).map((n,i)=>{\n  let t=data[ns+n];\n  if(i===3){\n   t=t.replace(\"return await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));\",\"return canvas.transferToImageBitmap();\");\n   return t.replace(\"})(window,document);\",\"})(self,{createElement:tag=>{if(tag!=='canvas')throw Error('noncanvas');return new OffscreenCanvas(1,1)}});\");\n  }\n  return t.replace('})(window);','})(self);').replace('})(window,document);','})(self,{currentScript:{dataset:{basairP121:\"tilawa\"}}});');\n });\n const url=URL.createObjectURL(new Blob(labs,{type:'text/javascript'}));\n try{importScripts(url)}finally{URL.revokeObjectURL(url)}\n const handle=onmessage;\n await handle({data:{init:true,rows,wordMap,template:read([\"p261-marker-data-01.js\",\"p261-marker-data-02.js\",\"p267-marker-data-extension.js\",\"p272-p228-v4-composer.js\",\"p262-local-bundle.json\",\"p262-local-catalog.json\",\"p262-local-ordinary.json\",\"p262-local-opening-1.json\",\"p262-local-opening-2.json\"][6],'=\"'),openings:[read([\"p261-marker-data-01.js\",\"p261-marker-data-02.js\",\"p267-marker-data-extension.js\",\"p272-p228-v4-composer.js\",\"p262-local-bundle.json\",\"p262-local-catalog.json\",\"p262-local-ordinary.json\",\"p262-local-opening-1.json\",\"p262-local-opening-2.json\"][7],'=\"'),read([\"p261-marker-data-01.js\",\"p261-marker-data-02.js\",\"p267-marker-data-extension.js\",\"p272-p228-v4-composer.js\",\"p262-local-bundle.json\",\"p262-local-catalog.json\",\"p262-local-ordinary.json\",\"p262-local-opening-1.json\",\"p262-local-opening-2.json\"][8],'=\"')]}});\n})();}\n\n";
;(function(){
 if(!window.Worker||!window.OffscreenCanvas||!window.ImageBitmapRenderingContext)return;
 const restored=Number(localStorage.getItem('basair:lastPage'));
 const results=[];
 window.__BASAIR_P275_BOOT__={status:()=>results.slice(-32)};
 let done=false,observer,frame=0,armed=false,requestBlob=null,rejectWorker=null;
 window.__BASAIR_P427_PAGE_WORKER__=Object.freeze({compose:(p,original,sourceHash,assetHash,options)=>{if(!done)include();return requestBlob?requestBlob(p,original,sourceHash,assetHash,options):Promise.resolve(null)}});
 const target='#mushafReader.active .localPageStage';
 const selected=()=>localStorage.getItem('basair.p228.skin')==='on' &&
   (localStorage.getItem('basair.p228.palette')||'green')==='green' &&
   (localStorage.getItem('basair:p243:frame-color:v1')||'original')==='original' &&
   !document.body?.classList.contains('dark');
 function include(prime){
  if(done)return;
  done=true;observer?.disconnect();
  document.removeEventListener('load',queue,true);
  let wk;
  try{const u=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'}));try{wk=new Worker(u)}finally{URL.revokeObjectURL(u)}}
  catch(_){results.push({error:'standalone-worker-unavailable'});return}
  wk.onerror=()=>{results.push({error:'standalone-worker-failed'});rejectWorker?.();wk.terminate()};
  (function earlyWorkerStart(worker,rows,results,prime){
 const record=x=>{if(results.length>=32)results.shift();results.push(x)};
 const watched=new Set(rows.map(r=>r.page)), waiting=new Map();let serial=10000, last=null, decoded=null;
 const sel='#mushafReader.active .localPageStage>img[data-mushaf-page]';
 const ready=new Map(), warming=new Set(),waitBlob=new Map(),blobs=new Map();
 function finishBlob(page,blob){
  const q=waitBlob.get(page);if(q){waitBlob.delete(page);clearTimeout(q.timer);q.resolve(blob)}
 }
 function rememberBlob(page,m){
  if(!(m.blob instanceof Blob)||m.blob.type!=='image/png'||!m.blob.size||m.blob.size>3000000||!m.pngHash)return Promise.resolve(null);
  const p=proof(page),store=window.__BASAIR_P244_OFFLINE__;
  if(!p||!store?.digest)return Promise.resolve(null);
  return store.digest(m.blob).then(hash=>{
   if(hash!==m.pngHash)return null;
   blobs.delete(page);blobs.set(page,m.blob);while(blobs.size>3)blobs.delete(blobs.keys().next().value);
   return m.blob;
  }).catch(()=>null)
 }
 function shared(page,original,options){
  if(blobs.has(page))return Promise.resolve(blobs.get(page));
  if(waitBlob.has(page))return waitBlob.get(page).promise;
  let resolve;const promise=new Promise(ok=>resolve=ok);
  const timer=setTimeout(()=>{finishBlob(page,null)},25000);
  waitBlob.set(page,{promise,resolve,timer});
  if(!warming.has(page)){
   warming.add(page);const id=++serial;
   waiting.set(id,{page,preload:true,start:performance.now()});
   worker.postMessage({id,page,original,local:!original,proof:proof(page),preparedMiss:options?.preparedMiss===true&&original instanceof Blob});
  }
  return promise
 }
 requestBlob=async(page,original,sourceHash,assetHash,options)=>{
  const p=proof(page),store=window.__BASAIR_P244_OFFLINE__;
  if(!p||p.sourceHash!==sourceHash||p.assetHash!==assetHash||!(original instanceof Blob)||!store?.digest||await store.digest(original)!==sourceHash)return null;
  const job=shared(page,original,options);let q;if(options?.background===true)q=await job;else{let timer;try{q=await Promise.race([job,new Promise(ok=>{timer=setTimeout(()=>ok(null),4500)})])}finally{clearTimeout(timer)}}
  return q
 };
 rejectWorker=()=>{requestBlob=null;for(const p of waitBlob.keys())finishBlob(p,null);warming.clear();for(const q of ready.values())q.bit?.close();ready.clear();blobs.clear()};

 function proof(page){
  const p=window.__BASAIR_P230_RESOURCES__?.restartProof?.(page),store=window.__BASAIR_P244_OFFLINE__,composer=window.__BASAIR_P228_V4_COMPOSER__;
  if(!p||!store?.cacheKey||!composer?.revisionFor)return null;
  return {...p,key:store.cacheKey(page,'green',p.sourceHash,p.assetHash)};
 }
 function preload(page){
  if(!watched.has(page)||page<1||ready.has(page)||warming.has(page))return;
  void shared(page,null);
 }
 // OpenPage supplies the already resolved page number before it rebuilds
 // the reading view. Start local worker verification while layout runs.
 window.__BASAIR_P306_PREPARE__=page=>{
  if(selected()&&document.body?.classList.contains('reader-active')&&
     !document.hidden&&!document.body.matches('.reader-continuous,.stableDigital,.dark,.h25-hifz,.h90-review,.h100-teacher')&&
     !window.__BASAIR_B345_SEQUENCE__?.state?.running&&!window.__BASAIR_P213_FOLLOW__?.status()&&
     (window.__BASAIR_B330_ZOOM__?.scale?.()??100)===100)preload(page);
 };
 function selected(){return localStorage.getItem('basair.p228.skin')==='on'&&(localStorage.getItem('basair.p228.palette')||'green')==='green'&&(localStorage.getItem('basair:p243:frame-color:v1')||'original')==='original'}
 if(prime&&watched.has(prime))preload(prime);
 else if(selected()&&!document.body?.classList.contains('dark')){
  const p=Number(localStorage.getItem('basair:lastPage'));
  if(watched.has(p)&&!active())preload(p);
 }
 function active(){
  const b=document.body;
  if(document.hidden||!b?.classList.contains('reader-active')||b.matches('.stableDigital,.reader-continuous,.h25-hifz,.h90-review,.h100-teacher,.dark')||
     (window.__BASAIR_B330_ZOOM__?.scale?.()??100)!==100||window.__BASAIR_B345_SEQUENCE__?.state?.running||window.__BASAIR_P213_FOLLOW__?.status()||
     localStorage.getItem('basair.p228.skin')!=='on'||(localStorage.getItem('basair.p228.palette')||'green')!=='green'||
     (localStorage.getItem('basair:p243:frame-color:v1')||'original')!=='original'||
     localStorage.getItem('stableFont')!=='original'||!['original','muallam'].includes(localStorage.getItem('v129PrintMode')))return null;
  const img=document.querySelector(sel);const n=Number(img?.dataset.mushafPage);
  const current=Number(document.getElementById('readerPageInput')?.value);
  return n===current&&watched.has(n)&&n>=1?img:null;
 }
 function clear(){if(decoded){decoded.canvas.remove();decoded=null}}
 function tick(){
  const img=active();
  if(!img||img!==last)clear();
  const live=img?.parentElement.querySelector('.p228V4NativeSurface');
  if(live?.complete&&live.naturalWidth){clear();last=img;return;}
  if(decoded?.img===img){const canvas=decoded.canvas;Object.assign(canvas.style,img.offsetWidth&&img.offsetHeight?{width:img.offsetWidth+'px',height:img.offsetHeight+'px',left:img.offsetLeft+'px',top:img.offsetTop+'px'}:{width:'100%',height:'100%',left:'0',top:'0'})}
  if(!img||img===last){last=img;return}
  last=img;
  const start=performance.now(),page=Number(img.dataset.mushafPage),id=++serial;
  if(ready.has(page)){
   const src=ready.get(page);ready.delete(page);paint(src,img,page,start);return;
  }
  if(warming.has(page))return;
  if(blobs.has(page)){
   const blob=blobs.get(page);createImageBitmap(blob).then(bit=>paint({bit,page,cached:true,workerMs:0},img,page,start),()=>{});return
  }
  void shared(page,null);
 }
 function paint(m,img,page,start){
  if(!m.bit||img!==last||img!==active()||m.page!==page){m.bit?.close();return}
  const live=img.parentElement.querySelector('.p228V4NativeSurface');
  if(live?.complete&&live.naturalWidth){m.bit.close();return}
  if(img.parentElement.querySelector('.pageDownloadPlaceholder')){m.bit.close();return}
  const canvas=document.createElement('canvas');canvas.width=m.bit.width;canvas.height=m.bit.height;
  canvas.getContext('bitmaprenderer').transferFromImageBitmap(m.bit);
  canvas.className='p266VerifiedCanvas';canvas.dataset.p266Page=page;canvas.dataset.p275Only='1';
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:absolute!important;display:block!important;object-fit:contain!important;object-position:center;max-width:none;max-height:none;pointer-events:none;z-index:2;margin:0;padding:0;border:0';
  clear();decoded={canvas,img};img.parentElement.append(canvas);tick();
  record({fast:page,worker:m.workerMs,cached:m.cached===true,ms:Math.round(performance.now()-start)});
 }
 worker.addEventListener('message',({data:m})=>{
  const q=waiting.get(m.id);if(!q)return;waiting.delete(m.id);
  if(q.preload){
   warming.delete(q.page);
   if(!m.bit||m.page!==q.page){m.bit?.close();finishBlob(q.page,null);record({prefetchError:m.error,page:q.page});return}
   rememberBlob(q.page,m).then(blob=>finishBlob(q.page,blob),()=>finishBlob(q.page,null));
   const current=active();
   record({prefetch:q.page,worker:m.workerMs,cached:m.cached===true,png:m.blob?.size||0,ms:Math.round(performance.now()-q.start)});
   if(current&&current===last&&Number(current.dataset.mushafPage)===q.page){paint(m,current,q.page,q.start);return}
   if(ready.size>=2){const old=ready.keys().next().value;ready.get(old).bit.close();ready.delete(old)}
   ready.set(q.page,m);return;
  }
  paint(m,q.img,q.page,q.start);
 });
 let queued=false;
 const obs=new MutationObserver(records=>{
  const img=active();
  if(decoded&&img!==decoded.img){clear();last=null}
  if(queued||!records.some(r=>r.type==='childList'||['class','src','data-mushaf-page','data-p233-edition'].includes(r.attributeName)))return;
  queued=true;requestAnimationFrame(()=>{queued=false;tick()});
 });
 const activate=()=>obs.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','src','data-mushaf-page','data-p233-edition']});
 if(document.body){activate();requestAnimationFrame(tick)}else document.addEventListener('DOMContentLoaded',()=>{activate();requestAnimationFrame(tick)},{once:true});
}
)(wk,Array.from({length:604},(_,i)=>({page:i+1})),results,prime);
 }
 function check(){
  frame=0;
  if(done)return;
  const stage=document.querySelector(target);
  const number=Number(stage?.querySelector('img[data-mushaf-page]')?.dataset.mushafPage);
  if(!number)return;
  // On a locally rendered original page, prime the optional worker during
  // idle time, before the user changes edition. The worker never paints
  // while the original edition is selected.
  if(!selected()){
   const native=stage.querySelector('img[data-mushaf-page]');
   if(!armed&&number>=3&&number<=604&&localStorage.getItem('stableFont')==='original'&&
     !document.body.classList.contains('dark')&&native?.complete&&native.naturalWidth){
    armed=true;
    const idle=window.requestIdleCallback||((run)=>window.setTimeout(run,120));
    idle(()=>{armed=false;if(!done&&native.isConnected&&Number(native.dataset.mushafPage)===number)include(number)});
   }
   return
  }

  if(number!==restored){include();return}
  const layer=stage.querySelector('.p228V4NativeSurface,.p234VerifiedPage:not(.p234VerifiedTrim),.p266VerifiedCanvas');
  if(layer&&(layer.tagName==='CANVAS'&&Number(layer.dataset.p266Page)===number||
    layer.tagName==='IMG'&&layer.complete&&layer.naturalWidth&&
      (layer.classList.contains('p228V4NativeSurface')||Number(layer.dataset.p234Page)===number))){
    // Let the original reader paint the verified last page before reading
    // or parsing the optional multi-megabyte worker asset.
    requestAnimationFrame(()=>{if(selected())include()});
  }
 }
 function queue(){if(!done&&!frame)frame=requestAnimationFrame(check)}
 function watch(){
  observer=new MutationObserver(queue);
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','src','data-mushaf-page']});
  document.addEventListener('load',queue,true);queue();
 }
 if(selected()&&restored>=1&&restored<=604){include();return}
 if(document.body)watch();else document.addEventListener('DOMContentLoaded',watch,{once:true});
})();

/* Keep one known, already painted page on screen until the next verified
 * image arrives. Neither changes the source nor moves the live reading layer. */
(function(w,d){
 'use strict';
 let held=null;
 const stats={held:0,handoff:0,expired:0,aborted:0};
 const candidates='.p228V4NativeSurface,.p234VerifiedPage:not(.p234VerifiedTrim),.p266VerifiedCanvas';
 const pref=k=>localStorage.getItem(k);
 function regular(r,b=d.body){
  return !d.hidden&&r?.classList.contains('active')&&r.getAttribute('data-p228-skin')==='green'&&r.hasAttribute('data-p233-edition')&&
    b?.classList.contains('reader-active')&&!b.matches('.reader-continuous,.stableDigital,.dark,.b313RasterZoom,.h25-hifz,.h90-review,.h100-teacher,[data-b345-sequence-surface]')&&
    (b.getAttribute('data-b274-mushaf-scale')||b.getAttribute('data-b273-mushaf-scale')||'100')==='100'&&
    pref('basair.p228.skin')==='on'&&(pref('basair:p243:frame-color:v1')||'original')==='original'&&
    !w.__BASAIR_B345_SEQUENCE__?.state?.running&&!w.__BASAIR_P213_FOLLOW__?.status();
 }
 function release(q,reason){
  if(q!==held)return;
  held=null;q.obs?.disconnect();clearTimeout(q.timer);q.canvas.remove();stats[reason]++;
  if(q.frame)cancelAnimationFrame(q.frame);
 }
 function imageReady(n){
  return n?.tagName==='CANVAS'?n.width>0&&n.height>0:n?.complete&&n.naturalWidth>0;
 }
 function before(root,next){
  const r=d.getElementById('mushafReader');
  if(!regular(r)||!r.contains(root)){if(held)release(held,'aborted');return}
  const stage=root.querySelector(':scope>.localPageStage'),native=stage?.querySelector('img[data-mushaf-page]');
  const old=Number(native?.dataset.mushafPage);
  if(!old||old===next)return;
  const art=stage.querySelector(candidates);
  if(!imageReady(art))return; // The most recent still-valid lease stays briefly during rapid flips.
  const rect=art.getBoundingClientRect();
  if(!(rect.width&&rect.height)||getComputedStyle(art).visibility!=='visible')return;
  const width=art.naturalWidth||art.width,height=art.naturalHeight||art.height;
  if(width>1400||height>1900)return;
  const canvas=d.createElement('canvas');canvas.width=width;canvas.height=height;
  try{canvas.getContext('2d',{alpha:false}).drawImage(art,0,0,width,height)}catch(_){return}
  if(held)release(held,'handoff');
  const q=held={canvas,frame:0,obs:null,timer:0};
  canvas.className='p305Transition';canvas.dataset.shownPage=old;
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:fixed!important;display:block!important;z-index:8!important;pointer-events:auto!important;object-fit:contain!important;object-position:center!important;background:#f8f5ec!important;margin:0!important;padding:0!important;border:0!important;';
  for(const [k,v] of Object.entries({left:rect.left,top:rect.top,width:rect.width,height:rect.height}))canvas.style.setProperty(k,v+'px','important');
  r.append(canvas);stats.held++;
  const check=()=>{
   if(q!==held)return;
   if(!regular(r)){release(q,'aborted');return;}
   const a=root.querySelector('.localPageStage');
   if(a?.querySelector('.pageDownloadPlaceholder')){release(q,'aborted');return;}
   const im=a?.querySelector('img[data-mushaf-page]'),front=a?.querySelector(candidates);
   if(+im?.dataset.mushafPage&&imageReady(front)&&front.getBoundingClientRect().width>0&&getComputedStyle(front).visibility==='visible')
    release(q,'handoff');
  };
  const schedule=()=>{if(q===held&&!q.frame)q.frame=requestAnimationFrame(()=>{q.frame=0;check()})};
  q.obs=new MutationObserver(schedule);
  q.obs.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['src','data-mushaf-page']});
  q.obs.observe(r,{attributes:true,attributeFilter:['data-p228-skin','data-p233-edition','data-p243-custom','class']});
  q.obs.observe(d.body,{attributes:true,attributeFilter:['class','data-b345-sequence-surface','data-b274-mushaf-scale','data-b273-mushaf-scale']});
  q.timer=setTimeout(()=>release(q,'expired'),3400);
  schedule();
 }
 w.__BASAIR_P305_HANDOFF__=Object.freeze({before,status:()=>({...stats})});
})(window,document);

 const base=window.openPage;
 if(typeof base==='function')window.openPage=function(p,...args){
  const n=Math.max(1,Math.min(604,Number(p)||1));
  try{
   window.__BASAIR_P306_PREPARE__?.(n);
   const root=document.getElementById('mushafText');
   if(root)window.__BASAIR_P305_HANDOFF__?.before(root,n);
  }catch(_){}
  return base.call(this,p,...args);
 };
} // install
 window.__BASAIR_P427_WORKER_PRIME__=install;
 if(localStorage.getItem('basair.p228.skin')==='on'){install();return}
 const root=document.getElementById('mushafReader');
 if(!root||!window.MutationObserver)return;
 const first=(image)=>{
  if(localStorage.getItem('basair.p228.skin')!=='on'||
     !image?.matches('.localPageStage>.p228V4NativeSurface')||
     !image.complete||!image.naturalWidth)return;
  stop();install();
 };
 const observe=()=>first(root.querySelector('.localPageStage>.p228V4NativeSurface'));
 const observer=new MutationObserver(observe);
 const onload=e=>first(e.target);
 const timer=setTimeout(stop,120000);
 function stop(){clearTimeout(timer);observer.disconnect();root.removeEventListener('load',onload,true)}
 observer.observe(root,{childList:true,subtree:true});
 root.addEventListener('load',onload,true);
 observe();
})();
