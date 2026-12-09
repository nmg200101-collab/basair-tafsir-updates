/* P228 source-word native node positioning. Preserve actual native nodes and
 * handlers. A complete one-to-one key match is mandatory; no synthetic nodes
 * or word actions. Does not solve incompatible native page ranges. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P228_EXACT_NATIVE_WORDS__)return;
 const selector='.quranWord[data-s][data-selectayah][data-wordpos][data-word]';
 const key=n=>[n.dataset.s,n.dataset.selectayah,n.dataset.wordpos].join(':');
 function prepare(layer,entry,profile,sourceHash){
  if(!layer||!entry||entry.sourceSha256!==sourceHash||entry.sourceSize?.[0]!==profile.sourceWidth||entry.sourceSize?.[1]!==profile.sourceHeight||!Array.isArray(entry.words))return null;
  const nodes=Array.from(layer.querySelectorAll(selector)),byKey=new Map();
  for(const n of nodes){const k=key(n);if(byKey.has(k)||!n.dataset.word)return null;byKey.set(k,n)}
  let geometry=entry.words;
  // The original signed reader stores this printed two-part compound as one
  // native word on exactly the confirmed source page. Keep that native node
  // and its event handlers; map its touch rectangle to both printed parts.
  if(entry.page===451&&sourceHash==='9d930cb24d5f58b4132ae5d27ab694f9dc62841a6cb9efd24e0397a89d4c77de'&&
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
 w.__BASAIR_P228_EXACT_NATIVE_WORDS__=Object.freeze({prepare,install,touchPriority,touchPlan});
})(window,document);
