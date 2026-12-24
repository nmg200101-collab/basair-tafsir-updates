/* P428: shared verified worker for landscape page composition; decode no longer waits for durable cache write. Read-only verified edition adapter for QA spread. Load after signed assets, before spread. */
((w)=>{
'use strict';
if(w.__BASAIR_P413_SPREAD_EDITION__)return;
const valid=p=>Number.isInteger(p)&&p>=1&&p<=604;
const hex=/^[a-f0-9]{64}$/;
const checksum=async b=>w.__BASAIR_P244_OFFLINE__?.digest?w.__BASAIR_P244_OFFLINE__.digest(b):Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await b.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
function key(reader){
 if(!reader?.hasAttribute('data-p233-edition'))return null;
 const p=reader.getAttribute('data-p228-skin');
 return /^(green|blue|brown)$/.test(p)?'new-original:'+p:'not-supported';
}
const pending=new Map();
function material(p,k,opts={}){
 const key=p+'|'+k+(opts.background?'|local':'');if(pending.has(key))return pending.get(key);
 const job=produce(p,k,opts).finally(()=>{if(pending.get(key)===job)pending.delete(key)});pending.set(key,job);return job;
}
async function produce(p,k,opts={}){
 if(!valid(p))return null;
 const m=/^new-original:(green|blue|brown)$/.exec(k);
 if(!m)return null;
 const palette=m[1],r=w.__BASAIR_P230_RESOURCES__,composer=w.__BASAIR_P228_V4_COMPOSER__;
 if(!r?.prepareBundle||!r?.image||!composer?.compose)return null;
 const item=(await r.prepareBundle())?.pages?.[p-1],profile=item?.profile,asset=item?.assets?.[palette];
 if(item?.page!==p||profile?.status!=='reviewed'||profile.marginalMarksPreserved!==true||
    !hex.test(item.sourceHash)||profile.sourceSha256!==item.sourceHash||
    asset?.status!=='reviewed'||asset.palette!==palette||!hex.test(asset.sha256))return null;
 const shouldCompose=p>2, path=(shouldCompose?'ordinary-blank':'opening-'+p)+'-'+palette+'.png';
 if(item.compose!==shouldCompose||asset.path!==path||!(shouldCompose?
    asset.width===725&&asset.height===1234&&item.meta?.page===p:
    asset.width===profile.width&&asset.height===profile.height))return null;
 const store=w.__BASAIR_P244_OFFLINE__,saved=await store?.readSaved?.(p)?.catch(()=>null);
 const original=saved instanceof w.Blob?saved:opts.background||w.navigator.onLine===false?null:(await w.basairPack?.downloadPage?.(p))?.blob;
 if(!(original instanceof w.Blob)||await checksum(original)!==item.sourceHash)return null;
 const artwork=async()=>{const template=await r.image(asset);return template instanceof w.Blob&&await checksum(template)===asset.sha256?template:null};
 if(!shouldCompose){const template=await artwork();return template?{blob:template,profile,ordinary:false}:null}
 const id=store?.cacheKey?.(p,palette,item.sourceHash,asset.sha256);
 const work=async()=>{
  const cached=id&&await store.get(id);if(cached)return cached;
  // Reuse the existing local worker which verifies the exact original and
  // approved green template by digest before encoding. Never run an
  // unverified raster or a different palette through the worker.
  if(palette==='green')w.__BASAIR_P427_WORKER_PRIME__?.();
  const worker=palette==='green'?w.__BASAIR_P427_PAGE_WORKER__:null;
  let blob=worker?await worker.compose(p,original,item.sourceHash,asset.sha256).catch(()=>null):null;
  if(!(blob instanceof w.Blob)){
   const template=await artwork();if(!template)return null;
   blob=await composer.compose({original,template,profile:p===3?{...profile,approvedReference:true}:profile,meta:item.meta,asset,palette});
  }
  if(!(blob instanceof w.Blob)||!blob.size)return null;
  const sha256=await checksum(blob),row={blob,asset:{status:'reviewed',sha256},committed:false};
  // Validated pixels are already ready. Persist them without making the
  // interactive turn wait for the strict IndexedDB disk transaction.
  if(id)void store.saveRendered(id,blob,sha256).then(ok=>{row.committed=ok},()=>{});
  return row;
 };
 let row=id&&store?.coalesceRender?await store.coalesceRender(id,work):await work();
 if(!row&&id&&store?.coalesceRender)row=await store.coalesceRender(id,work);
 return row?.blob?{blob:row.blob,profile,ordinary:true}:null;
}
w.__BASAIR_P413_SPREAD_EDITION__=Object.freeze({key,material,leaf:async(p,k)=>(await material(p,k))?.blob||null});
})(window);

