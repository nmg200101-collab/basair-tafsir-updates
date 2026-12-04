/* P228 complete edition bootstrap. Explicit trusted catalog input only.
 * No fake production approvals: caller supplies reviewed, signed resources.
 * All pages, all palettes and exact source identities must be present.
 */
(function(w){
 'use strict';
 if(w.__BASAIR_P228_BOOTSTRAP__)return;
 const colors=['green','blue','brown'],hash=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
 let running=false;
 function entries(bundle,catalog){
  if(bundle?.schema!=='p228-complete-edition-v1'||bundle.status!=='reviewed'||catalog?.schema!=='p228-source-word-catalog-v1'||catalog.wordCount!==77432||catalog.pages?.length!==604||bundle.pages?.length!==604)return null;
  const out=[];
  for(let i=0;i<604;i++){
   const p=bundle.pages[i],source=catalog.pages[i],n=i+1;
   if(p?.page!==n||source?.page!==n||p.sourceHash!==source.sourceSha256||!hash(p.sourceHash)||p.profile?.status!=='reviewed'||p.profile.marginalMarksPreserved!==true||p.profile.sourceWidth!==source.sourceSize[0]||p.profile.sourceHeight!==source.sourceSize[1]||p.profile.sourceSha256!==p.sourceHash)return null;
   for(const color of colors){
    const a=p.assets?.[color];
    if(!a||a.status!=='reviewed'||a.palette!==color||!hash(a.sha256)||typeof a.path!=='string'||!a.path||a.path.includes('..')||!Number.isInteger(a.width)||!Number.isInteger(a.height))return null;
    if(p.compose===true&&(n<3||a.width!==725||a.height!==1234||p.meta?.page!==n))return null;
    if(!p.compose&&(a.width!==p.profile.width||a.height!==p.profile.height))return null;
    out.push({page:n,palette:color,profile:p.profile,sourceHash:p.sourceHash,compose:p.compose===true,meta:p.meta,asset:a,path:a.path});
   }
  }
  return out;
 }
 function start(bundle,load){
  if(running||typeof load!=='function')return false;
  const catalog=w.__BASAIR_P228_SOURCE_WORD_CATALOG__,route=w.__BASAIR_P228_SOURCE_ROUTE__,life=w.__BASAIR_P228_V4_LIFECYCLE__,rows=entries(bundle,catalog);
  if(!rows||!route||!life||!route.install(catalog))return false;
  if(!life.start(rows,load)){route.uninstall();return false}
  running=true;return true;
 }
 function stop(){if(!running)return;w.__BASAIR_P228_V4_LIFECYCLE__?.stop();w.__BASAIR_P228_SOURCE_ROUTE__?.uninstall();running=false}
 w.__BASAIR_P228_BOOTSTRAP__=Object.freeze({entries,start,stop,status:()=>({running,life:w.__BASAIR_P228_V4_LIFECYCLE__?.status()})});
})(window);
