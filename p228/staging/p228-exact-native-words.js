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
  if(nodes.length!==entry.words.length||!nodes.length)return null;
  const out=[],seen=new Set(),[x0,y0,x1,y1]=profile.crop;
  for(const [k,l,t,r,b] of entry.words){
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
 function install(layer,rows){
  if(!rows?.length||!layer?.isConnected||rows.some(x=>!layer.contains(x.n)))return null;
  const priority=touchPriority(rows);if(!priority)return null;
  const saved=layer.style.cssText,wrapper=d.createElement('div'),undo=[];
  wrapper.className='p228ExactWordGeometry';wrapper.style.cssText='position:absolute!important;inset:0!important;pointer-events:none!important;margin:0!important;padding:0!important;transform:none!important;';
  function dispose(){for(const f of undo.reverse())f();undo.length=0;wrapper.remove();layer.style.cssText=saved}
  try{
   for(const [i,{n,rect}] of rows.entries()){
    const anchor=d.createComment('p228-native-word-origin'),css=n.style.cssText;n.parentNode.insertBefore(anchor,n);
    undo.push(()=>{n.style.cssText=css;if(anchor.parentNode)anchor.replaceWith(n)});
    wrapper.appendChild(n);
    n.style.setProperty('z-index',String(priority[i]),'important');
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
 w.__BASAIR_P228_EXACT_NATIVE_WORDS__=Object.freeze({prepare,install,touchPriority});
})(window,document);
