/* P228 source-word native node positioning. Preserve actual native nodes and
 * handlers. A complete one-to-one key match is mandatory; no synthetic nodes
 * or word actions. Does not solve incompatible native page ranges. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P228_EXACT_NATIVE_WORDS__)return;
 const selector='.quranWord[data-s][data-selectayah][data-wordpos][data-word]';
 const key=n=>[n.dataset.s,n.dataset.selectayah,n.dataset.wordpos].join(':')+(n.dataset.sourceFragment?'#'+n.dataset.sourceFragment:'');
 // Existing source geometry is indexed by the actual V4 physical parts.
 // Preserve the prior app's canonical lookup roles for merged Arabic words.
 const v4Pairs=Object.freeze({'2:181':3,'8:6':4,'13:37':8,'37:130':3});
 function normalizeV4(entry,sourceHash){
  if(!entry||entry.sourceSha256!==sourceHash||!Array.isArray(entry.words))return null;
  let geo=entry.words;
  // The installed catalog merged the two printed parts لَوْ مَا on page 262,
  // then shifted every following word in the same ayah. Confirm the exact
  // audited raster and original seven-coordinate record before correcting.
  if(entry.page===262){
   if(sourceHash!=='0eb4833606179a6e6a999c3506b0ece482f776a8eb7c20c0b6fe4bbd2f0c7216')return null;
   const old=geo.filter(x=>x[0].startsWith('15:7:'));
   const expected=[
    ['15:7:1',366.32,570.88,411.98,628.26],['15:7:2',298.7,568.7,361.47,627.96],['15:7:3',174.5,575.03,300.34,634.02],['15:7:4',140.82,587.68,170.63,631.86],
    ['15:7:5',83.65,569.91,145.9,620.93],['15:7:6',688.36,661.11,723.93,698.95],['15:7:7',566.52,646.53,682.91,699.42]];
   if(JSON.stringify(old)!==JSON.stringify(expected))return null;
   // Manual source-grid audit: لَوْ lies on the right, مَا on the left;
   // conservative word hit rectangles include ink overlap handled by touchPlan.
   geo=geo.flatMap(row=>{
    if(row[0]==='15:7:1')return [['15:7:1',386.9,570.88,411.98,628.26],['15:7:2',366.32,585,391.6,618.7]];
    if(row[0].startsWith('15:7:'))return [['15:7:'+(Number(row[0].split(':')[2])+1),...row.slice(1)]];
    return [row];
   });
  }
  const out=[],map=new Map();
  for(const row of geo){
   const [k,l,t,r,b]=row,parts=k.split(':'),sa=parts.slice(0,2).join(':'),n=Number(parts[2]),m=v4Pairs[sa];
   if(!m||n<m){out.push(row);continue;}
   const id=sa+':'+(n>m?n-1:n);
   if(sa==='13:37'&&(n===m||n===m+1)){
    out.push([id+'#'+(n===m?1:2),l,t,r,b]);continue;
   }
   if(n===m){const a=[id,l,t,r,b];map.set(id,a);out.push(a);continue;}
   if(n===m+1){const a=map.get(id);if(!a)return null;a[1]=Math.min(a[1],l);a[2]=Math.min(a[2],t);a[3]=Math.max(a[3],r);a[4]=Math.max(a[4],b);continue;}
   out.push([id,l,t,r,b]);
  }
  return out;
 }
 function prepare(layer,entry,profile,sourceHash){
  if(!layer||!entry||entry.sourceSha256!==sourceHash||entry.sourceSize?.[0]!==profile.sourceWidth||entry.sourceSize?.[1]!==profile.sourceHeight||!Array.isArray(entry.words))return null;
  const nodes=Array.from(layer.querySelectorAll(selector)),byKey=new Map();
  for(const n of nodes){const k=key(n);if(byKey.has(k)||!n.dataset.word)return null;byKey.set(k,n)}
  let geometry=entry.words;
  const edition=w.__BASAIR_PAGE_EDITION_ROUTE__;
  if(edition&&edition.v4Page(entry.ayahRange[0])===entry.page&&edition.v4Page(entry.ayahRange[1])===entry.page){
   geometry=normalizeV4(entry,sourceHash);if(!geometry)return null;
  }
  // The original signed reader stores this printed two-part compound as one
  // native word on exactly the confirmed source page. Keep that native node
  // and its event handlers; map its touch rectangle to both printed parts.
  if(geometry===entry.words&&entry.page===451&&sourceHash==='9d930cb24d5f58b4132ae5d27ab694f9dc62841a6cb9efd24e0397a89d4c77de'&&
     entry.ayahRange?.[0]===3915&&entry.ayahRange?.[1]===3941&&nodes.length===115&&geometry.length===116){
   const keys=['37:130:3','37:130:4'],t=byKey.get(keys[0]);
   const a=geometry.find(x=>x[0]===keys[0]),b=geometry.find(x=>x[0]===keys[1]);
   if(t?.dataset.word==='إِلْ يَاسِينَ'&&!byKey.has(keys[1])&&a&&b&&
      a.slice(1).join(',')==='251.07,155.01,284.78,213.77'&&
      b.slice(1).join(',')==='162.81,162.87,248.21,207.45'){
    geometry=geometry.filter(row=>row[0]!==keys[1]).map(row=>row[0]===keys[0]?
     [keys[0],b[1],Math.min(a[2],b[2]),a[3],Math.max(a[4],b[4])]:row);
   }
  }
  if(nodes.length!==geometry.length||!nodes.length)return null;
  const out=[],seen=new Set(),[x0,y0,x1,y1]=profile.crop;
  for(const [k,l,t,r,b] of geometry){
   const n=byKey.get(k);if(!n||seen.has(k)||![l,t,r,b].every(Number.isFinite)||l<x0||t<y0||r>x1||b>y1||r<=l||b<=t)return null;seen.add(k);
   out.push({n,k,rect:[(profile.x+(l-x0)*profile.scale)/profile.width,(profile.y+(t-y0)*profile.scale)/profile.height,(r-l)*profile.scale/profile.width,(b-t)*profile.scale/profile.height]});
  }
  return out;
 }
 // Word glyph bounds can overlap (e.g. a short RTL word under its neighbour).
 // Keep source rectangles and native handlers intact. A word whose centre is
 // inside another rectangle must be above that rectangle for exact hit routing.
 // Assign only the necessary stacking levels; a cycle is not silently accepted.
 function touchPriority(rows){
  const count=rows.length,edges=Array.from({length:count},()=>[]),incoming=Array(count).fill(0),levels=Array(count).fill(0);
  for(let i=0;i<count;i++){
   const [x,y,a,b]=rows[i].rect,cx=x+a/2,cy=y+b/2;
   for(let j=0;j<count;j++){
    if(i===j)continue;
    const [l,t,w,h]=rows[j].rect;
    if(cx>=l&&cx<l+w&&cy>=t&&cy<t+h){edges[j].push(i);incoming[i]++}
   }
  }
  const queue=[];for(let i=0;i<count;i++)if(!incoming[i])queue.push(i);
  for(let k=0;k<queue.length;k++){const i=queue[k];for(const j of edges[i]){levels[j]=Math.max(levels[j],levels[i]+1);if(!--incoming[j])queue.push(j)}}
  return queue.length===count?levels:null;
 }
 // For mutual centre coverage, stacking alone cannot work. Partition intersecting
 // rectangles along the perpendicular bisector of their distinct centres.
 // CSS clipping changes hit regions, not the source rectangle or its native node.
 function touchPlan(rows){
  const levels=touchPriority(rows);
  if(levels)return {levels,clips:rows.map(()=>null)};
  const rects=rows.map(x=>x.rect),centres=rects.map(([x,y,w,h])=>[x+w/2,y+h/2]),clips=[];
  for(let i=0;i<rects.length;i++){
   const [x,y,w,h]=rects[i],[cx,cy]=centres[i];
   let poly=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],changed=false;
   for(let j=0;j<rects.length;j++){
    if(i===j)continue;
    const [l,t,a,b]=rects[j];
    if(Math.min(x+w,l+a)<=Math.max(x,l)||Math.min(y+h,t+b)<=Math.max(y,t))continue;
    const [dx,dy]=centres[j],nx=dx-cx,ny=dy-cy;
    if(Math.abs(nx)+Math.abs(ny)<1e-10)return null;
    const mx=(cx+dx)/2,my=(cy+dy)/2,dist=p=>(p[0]-mx)*nx+(p[1]-my)*ny;
    const next=[];
    for(let k=0;k<poly.length;k++){
     const A=poly[k],B=poly[(k+1)%poly.length],da=dist(A),db=dist(B);
     if(da<=0)next.push(A);
     if((da<=0)!==(db<=0)){const z=da/(da-db);next.push([A[0]+z*(B[0]-A[0]),A[1]+z*(B[1]-A[1])]);}
    }
    if(next.length<3)return null;
    if(poly.some(p=>dist(p)>0))changed=true;
    poly=next;
   }
   clips.push(changed?poly.map(([a,b])=>[(a-x)/w,(b-y)/h]):null);
  }
  return {levels:rows.map(()=>0),clips};
 }
 function install(layer,rows){
  if(!rows?.length||!layer?.isConnected||rows.some(x=>!layer.contains(x.n)))return null;
  const plan=touchPlan(rows);if(!plan)return null;
  const saved=layer.style.cssText,wrapper=d.createElement('div'),undo=[];
  wrapper.className='p228ExactWordGeometry';wrapper.style.cssText='position:absolute!important;inset:0!important;pointer-events:none!important;margin:0!important;padding:0!important;transform:none!important;';
  function dispose(){for(const f of undo.reverse())f();undo.length=0;wrapper.remove();layer.style.cssText=saved}
  try{
   for(const [i,{n,rect}] of rows.entries()){
    const anchor=d.createComment('p228-native-word-origin'),css=n.style.cssText;n.parentNode.insertBefore(anchor,n);
    undo.push(()=>{n.style.cssText=css;if(anchor.parentNode)anchor.replaceWith(n)});
    wrapper.appendChild(n);
    n.style.setProperty('z-index',String(plan.levels[i]),'important');
    // Native word styling may expose a painted/interactive descendant or pseudo
    // element beyond its registered rectangle. Clip every hit node to its
    // actual border box, retaining the polygon for mutual centre coverage.
    n.style.setProperty('clip-path',plan.clips[i]?'polygon('+plan.clips[i].map(([x,y])=>(x*100).toFixed(8)+'% '+(y*100).toFixed(8)+'%').join(',')+')':'inset(0)','important');
    for(const [k,v] of Object.entries({position:'absolute',display:'block',transform:'none',margin:'0',padding:'0',color:'transparent',pointerEvents:'auto',boxSizing:'border-box',minWidth:'0',minHeight:'0',maxWidth:'none',maxHeight:'none',left:rect[0]*100+'%',top:rect[1]*100+'%',width:rect[2]*100+'%',height:rect[3]*100+'%'}))n.style.setProperty(k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),v,'important');
   }
   layer.appendChild(wrapper);
   function sync(dst){
    if(!layer.isConnected||!wrapper.isConnected||rows.some(x=>!wrapper.contains(x.n)))return false;
    for(const [k,v] of Object.entries({position:'absolute',left:dst.x+'px',top:dst.y+'px',width:dst.width+'px',height:dst.height+'px',transform:'none',margin:'0',padding:'0',zIndex:'4',pointerEvents:'none',overflow:'visible'}))layer.style.setProperty(k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),v,'important');
    return true;
   }
   return Object.freeze({sync,dispose,count:rows.length});
  }catch(e){dispose();return null}
 }
 // Reuse the same exact source projection for the original raster.
 // No extra visual layer; move the actual native word nodes and retain their
 // delegated handlers. P273 explicitly suspends this owner during new-skin mount.
 const originals=new Map(),suspended=new WeakSet(),proofs=new Map();
 function originalMode(img){
  const body=d.body,host=img?.parentElement;
  if(!host?.matches('.localPageStage,.continuousImagePage')||!img.isConnected||body?.matches('.stableDigital,.h25-hifz,.h90-review,.h100-teacher'))return false;
  const font=w.localStorage.getItem('stableFont')||'original',print=body?.getAttribute('data-v144-print')||w.localStorage.getItem('v129PrintMode')||'original';
  return font==='original'&&['original','blue'].includes(print)&&!host.querySelector(':scope>.p228V4NativeSurface');
 }
 function shield(host,mode){if(!host)return;host.dataset.v4OriginalGeometry=mode;host.classList.toggle('bqV4GeometryPending',mode==='pending'||mode==='unverified')}
 function disposeOriginal(img,{suspend=false}={}){
  if(suspend)suspended.add(img);
  const old=originals.get(img);
  if(old){originals.delete(img);old.ro?.disconnect();old.ayahs?.dispose();old.words?.dispose();if(old.load)img.removeEventListener('load',old.load)}
  if(suspend)shield(img?.parentElement,'suspended');
 }
 function resumeOriginal(img){if(!img)return;suspended.delete(img);if(img.isConnected)w.requestAnimationFrame(()=>img.parentElement?.matches('.r33PrintShell')?requestFollowOriginal(img):requestOriginal(img))}
 function profileFor(entry){
  const [width,height]=entry.sourceSize;
  return {sourceWidth:width,sourceHeight:height,width,height,x:0,y:0,scale:1,crop:[0,0,width,height]};
 }
 function destFor(img,entry){
  const host=img.parentElement;if(img.offsetParent!==host||!img.offsetWidth||!img.offsetHeight)return null;
  const css=w.getComputedStyle(img),mode=css.objectFit;
  if(!['fill','contain'].includes(mode)||!['50% 50%','center center','center'].includes(css.objectPosition))return null;
  const [sw,sh]=entry.sourceSize,bw=img.offsetWidth,bh=img.offsetHeight;
  const box=w.__BASAIR_P228_V4_SURFACE__?.fit?.(sw,sh,bw,bh,mode);
  if(!box)return null;
  return {x:box.x+img.offsetLeft,y:box.y+img.offsetTop,width:box.width,height:box.height};
 }
 async function sourceProof(img,expected){
  const src=img.currentSrc||img.src;if(!src||!w.crypto?.subtle)return false;
  const k=src+'|'+expected;
  if(proofs.has(k))return proofs.get(k);
  const job=(async()=>{
   try{
    const sourceFor=w.__BASAIR_P244_OFFLINE__?.sourceFor;
    // The existing original reader owns a cached object URL. Never cause
    // a second network fetch for an unverified remote image.
    if(!src.startsWith('blob:')&&!src.startsWith('data:'))return false;
    const blob=sourceFor?await sourceFor(src):await w.fetch(src).then(r=>r.blob());
    if(!blob)return false;
    const digest=Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
    return digest===expected;
   }catch(_){return false}
  })();
  proofs.set(k,job);while(proofs.size>24)proofs.delete(proofs.keys().next().value);return job;
 }
 function requestOriginal(img){
  if(!img||!img.isConnected||suspended.has(img))return false;
  for(const other of originals.keys())if(!other.isConnected)disposeOriginal(other);
  const host=img.parentElement;
  if(!originalMode(img)){disposeOriginal(img);shield(host,'inactive');return false}
  const p=Number(img.dataset.mushafPage),entry=w.__BASAIR_P228_SOURCE_WORD_CATALOG__?.pages?.[p-1];
  const layer=host.querySelector(':scope>.stableWordLayer'),ayahLayer=host.querySelector(':scope>.ayahHitLayer');
  if(!entry||entry.page!==p||!layer||!ayahLayer)return false;
  const src=img.currentSrc||img.src,old=originals.get(img);
  if(old?.src===src&&old.layer===layer&&old.ayahLayer===ayahLayer)return old.promise||true;
  disposeOriginal(img);
  const state={src,layer,ayahLayer};originals.set(img,state);shield(host,'pending');
  if(!img.complete||!img.naturalWidth){state.load=()=>{if(originals.get(img)===state){disposeOriginal(img);requestOriginal(img)}};img.addEventListener('load',state.load,{once:true});return false}
  state.promise=(async()=>{
   const ok=img.naturalWidth===entry.sourceSize[0]&&img.naturalHeight===entry.sourceSize[1]&&await sourceProof(img,entry.sourceSha256);
   if(originals.get(img)!==state||!originalMode(img)||suspended.has(img)||src!==(img.currentSrc||img.src))return false;
   if(!ok){shield(host,'unverified');return false}
   const profile=profileFor(entry),dst=destFor(img,entry),wr=prepare(layer,entry,profile,entry.sourceSha256);
   const ayahApi=w.__BASAIR_P228_EXACT_AYAHS__,ar=ayahApi?.prepare(entry,profile,entry.sourceSha256);
   if(!dst||!wr||!ar){shield(host,'unverified');return false}
   const words=install(layer,wr),ayahs=ayahApi.install(ayahLayer,ar,false);
   if(!words||!ayahs||!words.sync(dst)||!ayahs.sync(dst)){words?.dispose();ayahs?.dispose();shield(host,'unverified');return false}
   state.words=words;state.ayahs=ayahs;
   let last=[dst.x,dst.y,dst.width,dst.height].join('|');
   if(typeof w.ResizeObserver==='function'){
    state.ro=new w.ResizeObserver(()=>{
     if(originals.get(img)!==state)return;
     if(!img.isConnected||!originalMode(img)){disposeOriginal(img);return}
     const box=destFor(img,entry);if(!box)return;
     const key=[box.x,box.y,box.width,box.height].join('|');if(key===last)return;
     if(!words.sync(box)||!ayahs.sync(box)){disposeOriginal(img);shield(host,'unverified');return}last=key;
    });state.ro.observe(img);state.ro.observe(host);
   }
   shield(host,'exact');return true;
  })();return state.promise;
 }
 // The existing R33 original-print follow stack uses source ayah
 // geometry (not word taps). Keep its one native hit layer, no duplicate
 // overlay and no stale old-edition ayah highlights.
 function followOriginalMode(img){
  const host=img?.parentElement;
  return !!(img?.isConnected&&host?.matches('.r33PrintShell[data-print-edition="original"],.r33PrintShell[data-print-edition="blue"]')&&!host.querySelector(':scope>.p228V4NativeSurface'));
 }
 function requestFollowOriginal(img){
  if(!img||!followOriginalMode(img)||suspended.has(img))return false;
  for(const other of originals.keys())if(!other.isConnected)disposeOriginal(other);
  const host=img.parentElement,p=Number(host.dataset.r33PrintPage),entry=w.__BASAIR_P228_SOURCE_WORD_CATALOG__?.pages?.[p-1],ayahLayer=host.querySelector(':scope>.ayahHitLayer');
  if(!entry||entry.page!==p||!ayahLayer||!img.complete||!img.naturalWidth)return false;
  const src=img.currentSrc||img.src,old=originals.get(img);
  if(old?.src===src&&old.ayahLayer===ayahLayer)return old.promise||true;
  disposeOriginal(img);const state={src,ayahLayer};originals.set(img,state);shield(host,'pending');
  state.promise=(async()=>{
   const ok=img.naturalWidth===entry.sourceSize[0]&&img.naturalHeight===entry.sourceSize[1]&&await sourceProof(img,entry.sourceSha256);
   if(originals.get(img)!==state||!followOriginalMode(img)||suspended.has(img)||src!==(img.currentSrc||img.src))return false;
   if(!ok){shield(host,'unverified');return false}
   const profile=profileFor(entry),dest=destFor(img,entry),ayahApi=w.__BASAIR_P228_EXACT_AYAHS__,rows=ayahApi?.prepare(entry,profile,entry.sourceSha256);
   if(!dest||!rows){shield(host,'unverified');return false}
   const ayahs=ayahApi.install(ayahLayer,rows,true);
   if(!ayahs||!ayahs.sync(dest)){ayahs?.dispose();shield(host,'unverified');return false}
   state.ayahs=ayahs;let last=[dest.x,dest.y,dest.width,dest.height].join('|');
   if(typeof w.ResizeObserver==='function'){
    state.ro=new w.ResizeObserver(()=>{
     if(originals.get(img)!==state)return;
     if(!followOriginalMode(img)){disposeOriginal(img);return}
     const box=destFor(img,entry);if(!box)return;
     const key=[box.x,box.y,box.width,box.height].join('|');if(key===last)return;
     if(!ayahs.sync(box)){disposeOriginal(img);shield(host,'unverified');return}last=key;
    });state.ro.observe(img);state.ro.observe(host);
   }
   shield(host,'exact');return true;
  })();return state.promise;
 }
 w.__BASAIR_P228_EXACT_NATIVE_WORDS__=Object.freeze({prepare,install,touchPriority,touchPlan,normalizeV4,requestOriginal,requestFollowOriginal,suspendOriginal:img=>disposeOriginal(img,{suspend:true}),resumeOriginal,statusOriginal:img=>img?.parentElement?.dataset.v4OriginalGeometry||''});
})(window,document);
