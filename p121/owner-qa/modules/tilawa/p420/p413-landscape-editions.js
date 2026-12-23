/* Read-only verified edition adapter for QA spread. Load after signed assets, before spread. */
((w)=>{
'use strict';
if(w.__BASAIR_P413_SPREAD_EDITION__)return;
const valid=p=>Number.isInteger(p)&&p>=1&&p<=604;
const hex=/^[a-f0-9]{64}$/;
const checksum=async b=>Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await b.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
function key(reader){
 if(!reader?.hasAttribute('data-p233-edition'))return null;
 const p=reader.getAttribute('data-p228-skin');
 return /^(green|blue|brown)$/.test(p)?'new-original:'+p:'not-supported';
}
async function material(p,k){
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
 const [template,saved]=await Promise.all([r.image(asset),w.__BASAIR_P244_OFFLINE__?.readSaved?.(p)?.catch(()=>null)]);
 if(!(template instanceof w.Blob)||await checksum(template)!==asset.sha256)return null;
 const original=saved instanceof w.Blob?saved:(await w.basairPack?.downloadPage?.(p))?.blob;
 if(!(original instanceof w.Blob)||await checksum(original)!==item.sourceHash)return null;
 if(!shouldCompose)return {blob:template,profile,ordinary:false};
 const result=await composer.compose({original,template,profile:p===3?{...profile,approvedReference:true}:profile,meta:item.meta,asset,palette});
 return result instanceof w.Blob&&result.size>0?{blob:result,profile,ordinary:true}:null;
}
w.__BASAIR_P413_SPREAD_EDITION__=Object.freeze({key,material,leaf:async(p,k)=>(await material(p,k))?.blob||null});
})(window);

