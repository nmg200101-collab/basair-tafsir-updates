/* P228 V4 native surface adapter. Only independently certified assets may be mounted.
 * Original image, native hit nodes, native selection listeners and scroll host survive.
 * Never swaps the source resolver or owns playback. Explicit invocation only. */
(function(w,d){
 'use strict';
 const registry=new Map(),rejections=new WeakMap();
 const warm=new Map(),maxWarm=6,maxHoldMs=1800;
 let shown=null,previewHits=0,lastPaint=null,held=null,holds=0,handoffs=0,layerRebinds=0,retainedFrames=0,layoutPasses=0;
 const boxOf=n=>{const q=n.getBoundingClientRect();return {left:q.left,top:q.top,width:q.width,height:q.height}};
 function place(node,r){
  for(const [k,v] of Object.entries(r))node.style.setProperty(k,v+'px','important')
 }
 function putInside(node,box,outer){
  if(node&&box)place(node,{left:box.left-outer.left,top:box.top-outer.top,width:box.width,height:box.height})
 }
 function releaseHold(){
  const current=held;if(!current)return;
  held=null;w.clearTimeout(current.timer);
  current.layer.remove();
  for(const node of [current.row.base,current.row.trim]){
   if(!node)continue;
   node.remove();
   for(const k of ['left','top','width','height'])node.style.removeProperty(k);
  }
 }
 function handoff(root,img,page){
  // Preserve the last real, already decoded page only during static reading.
  // The visual has no hit targets or accessible duplicate Quran content.
  if(!root){releaseHold();lastPaint=null;return}
  const stage=img?.parentElement;
  const base=stage?.querySelector(':scope>.p228V4NativeSurface,:scope>.p234VerifiedPage:not(.p234VerifiedTrim)');
  if(base?.complete&&base.naturalWidth){
   if(held){releaseHold();handoffs++}
   const outer=boxOf(base);
   if(outer.width>0&&outer.height>0){
    const trim=stage.querySelector(':scope>.p233EditionTrim,:scope>.p234VerifiedTrim');
    lastPaint={root,img,page,outer,trim:trim?boxOf(trim):null};
   }
   return
  }
  if(stage?.querySelector('.pageDownloadPlaceholder')){releaseHold();lastPaint=null;return}
  if(held){
   if(img&&page===held.page)releaseHold(); // A quick return can immediately reuse this decoded page in its own stage.
   return
  }
  const old=lastPaint;
  if(!old||old.root!==root||img&&old.page===page||!img&&old.img.isConnected)return;
  lastPaint=null;
  const row=warm.get(old.page);
  if(!row?.ready||!row.base.complete)return;
  if(shown===row)clearShown();
  const layer=d.createElement('div');
  layer.className='p248PageHandoff';layer.dataset.fromPage=String(old.page);
  layer.setAttribute('aria-hidden','true');
  // Fixed geometry tracks the previously painted viewport, independent of the
  // native page container that is being replaced. Do not expose new hit targets early.
  layer.style.cssText='position:fixed!important;z-index:8!important;isolation:isolate;overflow:hidden;pointer-events:auto;outline:0;border:0;margin:0;padding:0;background:#f8f5ec;';
  place(layer,old.outer);
  putInside(row.base,old.outer,old.outer);
  putInside(row.trim,old.trim,old.outer);
  layer.append(row.base);if(row.trim&&old.trim)layer.append(row.trim);
  root.append(layer);held={layer,row,page:old.page,timer:w.setTimeout(releaseHold,maxHoldMs)};holds++;
 }
 function clearShown(){if(!shown)return;shown.base.remove();shown.trim?.remove();shown=null}
 function discard(row){if(held?.row===row)releaseHold();if(shown===row)clearShown();row.base.remove();row.trim?.remove();w.URL.revokeObjectURL(row.url)}
 function clearPreviews(){releaseHold();lastPaint=null;clearShown();for(const row of warm.values())discard(row);warm.clear()}
 function earlyGreen(){
  try{return (w.localStorage.getItem('basair.p228.palette')||'green')==='green'&&
   (w.localStorage.getItem('basair:p243:frame-color:v1')||'original')==='original'}catch(_){return false}
 }
 function preview(img,page){
  const host=img?.parentElement;
  const row=host?.matches('.localPageStage')&&Number(img.dataset.mushafPage)===page&&
     !host.querySelector(':scope>.p228V4NativeSurface')?warm.get(page):null;
  if(!row?.ready||!host.isConnected||row.early&&!earlyGreen()){clearShown();return false}
  if(held?.row===row)releaseHold();
  const r=fit(row.base.naturalWidth,row.base.naturalHeight,img.offsetWidth,img.offsetHeight,'contain');
  if(!r||!Number.isFinite(r.width)||r.width<=0||r.height<=0)return false;
  const exact={left:img.offsetLeft+r.x,top:img.offsetTop+r.y,width:r.width,height:r.height};
  place(row.base,exact);
  if(row.trim)place(row.trim,exact);
  if(shown===row&&row.base.parentElement===host)return true;
  clearShown();host.append(row.base);if(row.trim)host.append(row.trim);
  shown=row;previewHits++;if(held){releaseHold();handoffs++}return true
 }
 function remember(page,blob,trim,profile,early=false,painted=false,proof=true){
  if(!Number.isInteger(page))return Promise.resolve(false);
  const prior=warm.get(page);
  if(prior){
   if(!prior.early||early||(!painted&&earlyGreen()))return prior.job;
   // The real verified overlay is already laid out: only now exchange the
   // plain startup raster for the full reusable base and matching tint.
   warm.delete(page);discard(prior);
  }
  const url=w.URL.createObjectURL(blob),base=d.createElement('img');base.alt='';base.setAttribute('aria-hidden','true');
  base.className='p234VerifiedPage';base.dataset.p234Page=page;base.src=url;
  const tint=trim?.cloneNode(false);
  if(tint){tint.className='p234VerifiedPage p234VerifiedTrim';tint.src=url;
   const copy=['clip-path','mask-image','mask-size','mask-repeat','mask-position','-webkit-mask-image','-webkit-mask-size','-webkit-mask-repeat','-webkit-mask-position'].map(k=>[k,tint.style.getPropertyValue(k),tint.style.getPropertyPriority(k)]);
   tint.removeAttribute('style');for(const [k,v,priority] of copy)if(v)tint.style.setProperty(k,v,priority);}
  const row={base,trim:tint,url,ready:false,job:null,early};
  warm.set(page,row);if(warm.size>maxWarm){const key=warm.keys().next().value;discard(warm.get(key));warm.delete(key)}
  // Decode while the exact source checksum runs, but never make the
  // preview eligible until that check and the pixel dimensions succeed.
  row.job=Promise.all([base.decode(),tint?.decode(),proof,trim?.p322MaskReady]).then(([, ,checked])=>{
   if(warm.get(page)!==row)return false;
   if(!checked||profile&&(base.naturalWidth!==profile.width||base.naturalHeight!==profile.height)){warm.delete(page);discard(row);return false}
   row.ready=true;return true
  },()=>{if(warm.get(page)===row){warm.delete(page);discard(row)}return false});
  return row.job;
 }
 const maskDecodes=new Map();
 function prepareMask(url){
  if(!maskDecodes.has(url)){
   const im=new w.Image();im.src=url;
   maskDecodes.set(url,im.decode().catch(()=>false));
   if(maskDecodes.size>24)maskDecodes.delete(maskDecodes.keys().next().value);
  }
  return maskDecodes.get(url);
 }
 function headingSides(p){
  const sheet=p?.cleanFrame,c=w.__BASAIR_P228_SOURCE_WORD_CATALOG__?.pages?.[p?.page-1];
  if(!sheet||sheet.page!==p.page||sheet.sourceSha256!==p.sourceSha256||
     c?.sourceSha256!==p.sourceSha256||c.page!==p.page||!Array.isArray(c.words)||
     ![p.width,p.height,p.x,p.y].every(Number.isInteger)||p.x<18||p.width<p.x+677)return [];
  const rows=sheet.headings?.filter(h=>h.top===false&&Number.isInteger(h.y0)&&Number.isInteger(h.y1)&&
   h.y0>=0&&h.y1<=1072&&h.y1>h.y0&&!c.words.some(([,l,t,r,b])=>Math.floor(t-67)<h.y1&&Math.ceil(b-67)>h.y0))||[];
  // Only ornaments to either side of the title cartouche. Leave the central
  // title and its immediate surround byte-for-byte unchanged.
  return rows.flatMap(h=>[0,471].map(x=>[p.x+x,p.y+h.y0,206,h.y1-h.y0]));
 }
 function decorate(trim,profile,ordinary){
   const safeMask=ordinary?w.__BASAIR_P228_V4_COMPOSER__?.tintMask?.(profile):'';
   const headings=ordinary?headingSides(profile):[];
   if(safeMask||headings.length){
    let masks=safeMask?[safeMask]:[],wait=[];
    const match=safeMask&&/^url\("([^"]+)"\)$/.exec(safeMask);
    if(match)wait.push(prepareMask(match[1]));
    if(headings.length){
     const c=d.createElement('canvas');c.width=profile.width;c.height=profile.height;
     const x=c.getContext('2d');
     if(x){
      x.fillStyle='#fff';
      if(!safeMask){
       x.fillRect(0,0,c.width,98);x.fillRect(0,c.height-64,c.width,64);
       x.fillRect(0,98,18,c.height-162);x.fillRect(c.width-18,98,18,c.height-162);
      }
      for(const r of headings)x.fillRect(...r);
      const url=c.toDataURL('image/png');masks.push('url("'+url+'")');wait.push(prepareMask(url));
     }
    }
    if(masks.length){
     for(const prefix of ['', '-webkit-']){
      trim.style.setProperty(prefix+'mask-image',masks.join(','),'important');
      trim.style.setProperty(prefix+'mask-size','100% 100%','important');
      trim.style.setProperty(prefix+'mask-repeat','no-repeat','important');
      trim.style.setProperty(prefix+'mask-position','center','important');
     }
     trim.p322MaskReady=Promise.all(wait);return;
    }
   }
   const x=ordinary?18/profile.width*100:3.5,top=ordinary?98/profile.height*100:3.5,bottom=ordinary?64/profile.height*100:3.5;
   const X=100-x,B=100-bottom;
   trim.style.clipPath='polygon(evenodd,0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,'+
     x+'% '+top+'%,'+x+'% '+B+'%,'+X+'% '+B+'%,'+X+'% '+top+'%,'+x+'% '+top+'%)';
 }

 function primeBase(page,blob,dims,proof=true){
  if(!(blob instanceof w.Blob)||!Number.isInteger(dims?.width)||!Number.isInteger(dims?.height))return Promise.resolve(false);
  return remember(page,blob,null,dims,true,false,proof);
 }
 function prime(page,blob,profile,ordinary=true){
  if(!profile||profile.status!=='reviewed'||profile.marginalMarksPreserved!==true||!(blob instanceof Blob))return Promise.resolve(false);
  const trim=d.createElement('img');decorate(trim,profile,ordinary);
  return remember(page,blob,trim,profile)
 }
 function reject(img,reason){if(img)rejections.set(img,reason);return false}
 const valid=(n)=>Number.isFinite(n)&&n>0;
 // Source-space affine transform; not a claim of native word-box accuracy.
 function fit(w0,h0,bw,bh,mode){
  if(![w0,h0,bw,bh].every(valid))return null;
  const k=mode==='fill'?null:Math.min(bw/w0,bh/h0),width=k===null?bw:w0*k,height=k===null?bh:h0*k;
  return {x:(bw-width)/2,y:(bh-height)/2,width,height};
 }
 function mapping(source,dest,profile){
  if(!source||!dest||!profile||![profile.sourceWidth,profile.sourceHeight,profile.width,profile.height,profile.scale].every(valid))return null;
  const sx=dest.width/profile.width*profile.scale*profile.sourceWidth/source.width,sy=dest.height/profile.height*profile.scale*profile.sourceHeight/source.height;
  return {sx,sy,tx:dest.x+(profile.x-profile.crop[0]*profile.scale)*dest.width/profile.width-source.x*sx,ty:dest.y+(profile.y-profile.crop[1]*profile.scale)*dest.height/profile.height-source.y*sy};
 }
 function saveStyle(n,k,v){const prior=n.style.getPropertyValue(k),priority=n.style.getPropertyPriority(k);n.style.setProperty(k,v,'important');return ()=>prior?n.style.setProperty(k,prior,priority):n.style.removeProperty(k)}
 function restore(img){const q=registry.get(img);if(!q)return false;registry.delete(img);q.ro?.disconnect();q.mo?.disconnect();for(const f of q.undo.reverse())f();q.overlay.remove();q.trim?.remove();w.__BASAIR_P228_EXACT_NATIVE_WORDS__?.resumeOriginal?.(img);return true}
 async function hash(blob){const local=w.__BASAIR_P244_OFFLINE__?.digest;if(local)return local(blob);return Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('')}
 async function mount(img,options){
  if(!img||registry.has(img)||!img.isConnected||!img.complete||!w.crypto?.subtle)return reject(img,'image not ready');
  rejections.delete(img);
  const {profile,blob,asset,sourceHash,wordGeometry,sourceRouteRequired=false,trimDecoration=false,ordinary=false,page=0,stillCurrent=()=>true}=options||{},host=img.parentElement;
  if(!profile||profile.status!=='reviewed'||profile.marginalMarksPreserved!==true||!Array.isArray(profile.crop)||profile.crop.length!==4||!blob||!asset||asset.status!=='reviewed'||!/^[0-9a-f]{64}$/.test(sourceHash)||!/^[0-9a-f]{64}$/.test(asset.sha256)||img.naturalWidth!==profile.sourceWidth||img.naturalHeight!==profile.sourceHeight)return false;
  if(!host||img.offsetParent!==host||!['relative','absolute','fixed','sticky'].includes(w.getComputedStyle(host).position))return reject(img,'layout: image host not ready');
  const originalSrc=img.currentSrc||img.src;
  const url=w.URL.createObjectURL(blob),overlay=d.createElement('img');overlay.alt='';overlay.setAttribute('aria-hidden','true');overlay.className='p228V4NativeSurface';overlay.src=url;
  const decoded=overlay.decode().then(()=>true,()=>false);
  let originalSuspended=false;const abort=reason=>{w.URL.revokeObjectURL(url);if(originalSuspended)w.__BASAIR_P228_EXACT_NATIVE_WORDS__?.resumeOriginal?.(img);return reason?reject(img,reason):false};
  const sourceFor=w.__BASAIR_P244_OFFLINE__?.sourceFor;
  const original=sourceFor?sourceFor(originalSrc):w.fetch(originalSrc).then(r=>r.blob());
  const [originalProof,renderProof]=await Promise.all([original.then(hash),hash(blob)]).catch(()=>[]);
  if(originalProof!==sourceHash||renderProof!==asset.sha256||!stillCurrent())return abort();
  w.__BASAIR_P228_EXACT_NATIVE_WORDS__?.suspendOriginal?.(img);originalSuspended=true;
  let rebuilt=null;
  const staticLayer=host.querySelector(':scope>.stableWordLayer');
  if(sourceRouteRequired){
   const route=w.__BASAIR_P228_SOURCE_ROUTE__,api=w.__BASAIR_P228_EXACT_NATIVE_WORDS__;
   if(!route?.active()||!wordGeometry||route.pageFor(wordGeometry.ayahRange[0])!==wordGeometry.page)return abort('source route identity mismatch');
   if(staticLayer&&!api?.prepare(staticLayer,wordGeometry,profile,sourceHash)){
    // V695 stableBindWords is private and attaches delegated handlers to the original root.
    // Preserve that root rather than trying to call a nonexistent global or replacing listeners.
    const nodes=await route.buildNativeWords(wordGeometry.page,wordGeometry);
    if(!nodes||!img.isConnected||!staticLayer.isConnected||staticLayer.parentElement!==host||!route.active())return abort('native word reconstruction or attachment failed');
    const holder=d.createElement('div');holder.className='p228SourceRebuiltWords';holder.append(...nodes);
    if(!api.prepare(holder,wordGeometry,profile,sourceHash))return abort('reconstructed word geometry rejected');
    rebuilt={layer:staticLayer,holder};
   }
  }
  if(!await decoded)return abort();
  if(!stillCurrent()||overlay.naturalWidth!==profile.width||overlay.naturalHeight!==profile.height||!img.isConnected||originalSrc!==(img.currentSrc||img.src))return abort()
  overlay.style.cssText='position:absolute!important;display:block!important;object-fit:contain!important;object-position:center!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;pointer-events:none!important;z-index:2!important;background:transparent!important;';
  const trim=trimDecoration?d.createElement('img'):null;
  if(trim){
   trim.className='p233EditionTrim';trim.alt='';trim.setAttribute('aria-hidden','true');trim.src=url;
   trim.style.cssText=overlay.style.cssText;
   trim.style.setProperty('z-index','3','important');
   trim.style.setProperty('filter','var(--p233-frame-filter,none)','important');
   trim.style.setProperty('visibility','var(--p233-frame-visibility,hidden)','important');
   decorate(trim,profile,ordinary);
   // Never expose a green base for one frame while its matching tinted
   // image or CSS matte first decodes during a custom-color page turn.
   if(!earlyGreen()){
    if(!await Promise.all([trim.decode(),trim.p322MaskReady]).then(()=>true,()=>false)||!stillCurrent()||
       !img.isConnected||img.parentElement!==host||originalSrc!==(img.currentSrc||img.src))return abort();
   }
  }
  const q={overlay,trim,undo:[()=>w.URL.revokeObjectURL(url)],layers:new Map(),exactWords:null,follow:false,raf:0};
  q.undo.push(()=>{if(q.raf)w.cancelAnimationFrame(q.raf)});
  function resetExact(key,node){
   // Undo only our adapter on the detached node. The live verified raster
   // and its blob URL are independent from temporary native hit layers.
   const existing=q[key];if(!existing||existing.node===node)return;
   q.layers.delete(existing.node);existing.api.dispose();q[key]=null;
  }
  function sync(){
   if((sourceRouteRequired&&!w.__BASAIR_P228_SOURCE_ROUTE__?.active())||!img.isConnected||!host.isConnected||originalSrc!==(img.currentSrc||img.src)){restore(img);return false}
   layoutPasses++;const st=w.getComputedStyle(img),mode=st.objectFit;
   if(!['fill','contain','scale-down'].includes(mode)||!['50% 50%','center center'].includes(st.objectPosition))return reject(img,'unsupported image fit');
   if(!img.offsetWidth||!img.offsetHeight)return reject(img,'layout: image box not ready');
   const bw=img.offsetWidth,bh=img.offsetHeight,src=fit(profile.sourceWidth,profile.sourceHeight,bw,bh,mode==='fill'?'fill':'contain'),dst=fit(profile.width,profile.height,bw,bh,'contain');
   if(!src||!dst)return false;
   q.projection=wordGeometry&&overlay.isConnected&&Object.freeze({page,sha:sourceHash,width:profile.width,height:profile.height,x:profile.x,y:profile.y,scale:profile.scale,crop:Object.freeze([...profile.crop])});
   src.x+=img.offsetLeft;src.y+=img.offsetTop;dst.x+=img.offsetLeft;dst.y+=img.offsetTop;
   const m=mapping(src,dst,profile);if(!m)return false;
   const exact={left:dst.x,top:dst.y,width:dst.width,height:dst.height};
   place(overlay,exact);
   if(trim)place(trim,exact);
   const layers=Array.from(host.children).filter(n=>n.matches('.ayahHitLayer,.stableWordLayer'));
   // R33 printed follow owns its ayah highlights and has no static word layer.
   // Only allow the explicit native original follow shell; static contract stays strict.
   const follow=host.matches('.r33PrintShell[data-print-edition="original"]')&&img.matches('img.r33PrintImage');
   q.follow=follow;
   if(!layers.some(n=>n.matches('.ayahHitLayer'))||(!follow&&!layers.some(n=>n.matches('.stableWordLayer'))))return reject(img,'layout: native layers not ready');
   // Native replacement or removal invalidates previous hit-node binding.
   if(follow&&wordGeometry)resetExact('exactAyahs',layers.find(n=>n.matches('.ayahHitLayer')));
   if([...q.layers.keys()].some(n=>!layers.includes(n)))return reject(img,'layout: native layers replaced');
   for(const n of layers){
    if(n.offsetParent!==host)return reject(img,'layout: '+n.className+' offset parent not ready');
    if(wordGeometry&&n.matches('.ayahHitLayer')){
     if(!q.exactAyahs){
      const api=w.__BASAIR_P228_EXACT_AYAHS__,rows=api?.prepare(wordGeometry,profile,sourceHash);
      const a=api?.install(n,rows,follow);if(!a)return reject(img,'exact ayah geometry rejected');
      q.exactAyahs={node:n,api:a};q.layers.set(n,true);
       if(follow){if(q.hadAyahs)layerRebinds++;q.hadAyahs=true}
       if(!q.ayasUndo){q.ayasUndo=true;q.undo.push(()=>{q.exactAyahs?.api.dispose();q.exactAyahs=null})}
     }
     if(!q.exactAyahs.api.sync(dst))return reject(img,'layout: ayah layer replaced');
     continue;
    }
    if(wordGeometry&&n.matches('.stableWordLayer')){
     if(!q.exactWords){
      const api=w.__BASAIR_P228_EXACT_NATIVE_WORDS__,rows=api?.prepare(n,wordGeometry,profile,sourceHash);
      const a=api?.install(n,rows);if(!a)return reject(img,'exact word geometry rejected');
      q.exactWords=a;q.layers.set(n,true);q.undo.push(()=>a.dispose());
     }
     if(!q.exactWords.sync(dst))return reject(img,'layout: word layer replaced');
     continue;
    }
    if(!q.layers.has(n)){
     const c=w.getComputedStyle(n);
     // The native word layer is inset (observed 17,43,316,546 on a 350x627 image).
     // Both layers share the parent coordinate space, not identical dimensions.
     if(c.transform!=='none'||!valid(n.offsetWidth)||!valid(n.offsetHeight)||
        n.offsetLeft<src.x-2||n.offsetTop<src.y-2||
        n.offsetLeft+n.offsetWidth>src.x+src.width+2||
        n.offsetTop+n.offsetHeight>src.y+src.height+2)return false;
     const undoOrigin=saveStyle(n,'transform-origin','0 0'),undoTransform=saveStyle(n,'transform','none'),undoZ=saveStyle(n,'z-index',n.matches('.stableWordLayer')?'4':(follow?'6':'3'));
     q.undo.push(undoOrigin,undoTransform,undoZ);q.layers.set(n,true);
    }
    const x=m.tx+(m.sx-1)*n.offsetLeft,y=m.ty+(m.sy-1)*n.offsetTop;
    n.style.setProperty('transform','matrix('+[m.sx,0,0,m.sy,x,y].join(',')+')','important');
   }
   return true;
  }
  registry.set(img,q);
  if(rebuilt){
   const {layer,holder}=rebuilt,originals=Array.from(layer.childNodes);
   q.undo.push(()=>layer.replaceChildren(...originals));
   try{layer.replaceChildren(holder)}catch(e){restore(img);return reject(img,'native word reconstruction failed: '+String(e?.message||e))}
  }
  img.insertAdjacentElement('afterend',overlay);
  if(trim)overlay.insertAdjacentElement('afterend',trim);
  if(!sync()){restore(img);return reject(img,rejections.get(img)||'initial native layer synchronization failed')}
  q.undo.push(saveStyle(img,'opacity','0'));
  if(host.matches('.localPageStage')){
   remember(page,blob,trim,profile,false,true);clearShown();
   // Commit replacement and release the outgoing tint in the same task.
   // Different-width pages must never present both sets of rails in one paint.
   if(held){releaseHold();handoffs++}
  }
  for(const n of Array.from(host.children).filter(n=>n.matches('.stableFrame')))q.undo.push(saveStyle(n,'visibility','hidden'));
  let priorBox='';
  const positionKey=()=>[img.offsetLeft,img.offsetTop,img.offsetWidth,img.offsetHeight,host.clientWidth,host.clientHeight,w.getComputedStyle(img).objectFit].join('|');
  priorBox=positionKey();
  function refresh(force=false){
   q.force=q.force||force===true;
   if(q.raf)return;
   q.raf=w.requestAnimationFrame(()=>{
    q.raf=0;
    if(registry.get(img)!==q)return;
    // ResizeObserver and native child-list refresh may fire in the
    // same Android rotation frame. Keep the valid raster at its old
    // size until a nonzero committed box exists; never remove it merely
    // because orientation temporarily collapsed a node.
    const key=positionKey(),forced=q.force;q.force=false;
    if(!forced&&key===priorBox)return;
    if(!img.isConnected||!host.isConnected||originalSrc!==(img.currentSrc||img.src)){restore(img);return}
    if(!img.offsetWidth||!img.offsetHeight){retainedFrames++;return}
    if(sync()){priorBox=key;return}
    if(registry.get(img)!==q)return;
    const reason=rejections.get(img)||'';
    if(q.follow||reason.startsWith('layout:')&&!forced){retainedFrames++;return}
    restore(img);
   });
  }
  q.ro=new ResizeObserver(refresh);q.ro.observe(img);q.ro.observe(host);
  q.mo=new MutationObserver(records=>{
   for(const record of records)for(const group of [record.addedNodes,record.removedNodes])
    for(const n of group)if(n.nodeType===1&&(n===img||n===overlay||n===trim||n.matches('.ayahHitLayer,.stableWordLayer'))){refresh(true);return;}
   // Ephemeral highlight/selection guides carry no page geometry.
  });q.mo.observe(host,{childList:true});
  return true;
 }
 w.__BASAIR_P228_V4_SURFACE__=Object.freeze({fit,mapping,mount,restore,preview,prime,primeBase,handoff,clearPreviews,decoratePreview:decorate,wordProjection:img=>registry.get(img)?.projection||null,failure:img=>rejections.get(img)||'',status:()=>({mounted:registry.size,previewHits,warmed:warm.size,holds,handoffs,holding:held?.page||0,layerRebinds,retainedFrames,layoutPasses})});
})(window,document);
