/* P318 — colored print verse guidance; no word colors or word ribbon. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P318_COLOR_AYAH__)return;
 const reviewed=Object.freeze({3:{"sha":"af60a2eaf0bfe993086e2d1a3ead080d60deca95022da1cd981fb19f3eab1df2","rgba":"1f9d997ad464556dc705cb81083f54a72100eabe61ad242975334b36c24ab77a","page":3,"size":[720,1280],"verses":{"2:6":[[44,153,674,218],[564,215,674,281]],"2:7":[[45,215,525,281],[202,278,675,346]],"2:8":[[44,278,163,346],[87,339,675,410]],"2:9":[[45,402,675,472],[537,464,675,533]],"2:10":[[89,464,495,533],[239,529,676,595]],"2:11":[[38,529,203,595],[94,589,675,659]],"2:12":[[184,652,675,721]],"2:13":[[46,652,148,721],[83,716,675,786],[208,778,675,849]],"2:14":[[46,778,168,849],[45,839,676,911],[365,904,675,973]],"2:15":[[44,904,317,973],[433,965,674,1034]],"2:16":[[42,965,394,1034],[94,1029,675,1102]]}}});
 const proofs=new Map();
 let chip=null,last='',which='';
 const remove=()=>{if(chip)chip.remove();chip=null;last='';which=''};
 function check(img,p,ref){
  const url=img.currentSrc||img.src;
  const expected=new URL('assets/tajweed-pages/tajweed-'+String(p).padStart(3,'0')+'.webp',d.baseURI).href;
  if(!w.crypto?.subtle||!img.complete)return false;
  if(!proofs.has(url)){
   proofs.set(url,false);if(proofs.size>8)proofs.delete(proofs.keys().next().value);
   // file:// WebViews can paint bundled images while fetch(file:) is blocked.
   // Hash the decoded pixels directly; no file access waiver or remote call.
   w.setTimeout(async()=>{
    try{
     if(url!==expected&&!await w.__BASAIR_OPTIONAL_PRINT__?.matches(p,url))throw Error('color pack identity');
     if(!img.complete||(img.currentSrc||img.src)!==url||img.naturalWidth!==ref.size[0]||img.naturalHeight!==ref.size[1])throw Error('color image replaced');
     const c=d.createElement('canvas');[c.width,c.height]=ref.size;
     const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
     const pixels=ctx.getImageData(0,0,c.width,c.height).data;c.width=0;c.height=0;
     const h=await w.crypto.subtle.digest('SHA-256',pixels);
     if(proofs.has(url))proofs.set(url,[...new Uint8Array(h)].map(v=>v.toString(16).padStart(2,'0')).join('')===ref.rgba)
    }catch(_){if(proofs.has(url))proofs.set(url,false)}
   },0)
  }
  return proofs.get(url)===true
 }
 function map(q,st,fit,box){
  const ref=reviewed[q.p],im=q.zoom?q.card.querySelector(':scope>.rc18TajwidRaster[data-page="'+q.p+'"]'):q.img;
  if(!ref||!im||!check(im,q.p,ref))return [];
  const dims=fit(im,ref.size);
  if(!dims)return [];
  const sx=dims.width/ref.size[0],sy=dims.height/ref.size[1];
  return (ref.verses[st]||[]).map(([l,t,r,b])=>({b:box(dims.left+l*sx,dims.top+t*sy,dims.left+r*sx,dims.top+b*sy)}))
 }
 function ribbon(q,t){
  if(q.ed!=='tajwid'||t.kind!=='ayah'){remove();return false}
  const host=d.getElementById('sequenceMiniControl');
  if(!host?.classList.contains('show')){remove();return false}
  if(!chip||chip.parentNode!==host){
   remove();chip=d.createElement('span');chip.id='p318ColorAyah';chip.dir='rtl';chip.setAttribute('aria-label','الآية المقروءة');
   host.prepend(chip)
  }
  const k=q.p+':'+t.s+':'+t.a;
  if(k!==last){chip.textContent='الآية '+String(t.a).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);last=k}
  which=k;return true
 }
 const css=d.createElement('style');css.textContent=`
 #mushafReader :is(.r33PrintShell[data-print-edition="tajwid"],.localPageStage.rc18-tajwid-ready)[data-p316-owner] .ayahHit:is(.b441FollowHit,.bq972-shade-hold,.p257OutgoingShade){visibility:hidden!important}
 #sequenceMiniControl.show:has(#p318ColorAyah){width:max-content!important;min-width:0!important;max-width:calc(100vw - 20px)!important;align-items:center!important}
 #sequenceMiniControl:has(#p318ColorAyah) button{flex-shrink:0}
 #sequenceMiniControl #p318ColorAyah{box-sizing:border-box;min-width:74px;flex:0 1 106px;max-width:min(42vw,190px);display:grid;gap:1px;padding:2px 8px 3px;border-radius:9px;background:#e5f4ef;color:#154d40;text-align:center;line-height:1.2;align-self:center}
 `;d.head.append(css);
 w.__BASAIR_P318_COLOR_AYAH__=Object.freeze({map,ribbon,remove,status:()=>({mode:chip?'ayah-ribbon':'page-or-hidden',key:which,pages:[...Object.keys(reviewed)],verifiedFiles:[...proofs.values()].filter(Boolean).length})});
})(window,document);
