/* P228 V4 interaction geometry and single highlight — candidate only.
 * Never infer word boxes from digital percentages. Requires source-pixel
 * rectangles, native identities and independently certified page inventory.
 * No automatic mounting or audio timing approximation. */
(function(w){
 'use strict';
 const V4=Object.freeze({sourceWidth:807,sourceHeight:1205,width:725,height:1234,crop:Object.freeze([65,67,742,1139]),x:24,y:98,scale:1});
 const palettes=Object.freeze({green:'#43a66a',gold:'#d5a83e',blue:'#428bc9'});
 const finite=Number.isFinite;
 const validID=m=>m&&Number.isInteger(m.s)&&m.s>=1&&m.s<=114&&Number.isInteger(m.a)&&m.a>0&&Number.isInteger(m.g)&&m.g>0&&Number.isInteger(m.pos)&&m.pos>0&&typeof m.word==='string'&&m.word.length>0;
 const key=m=>[m.s,m.a,m.g,m.pos].join(':');
 function project(box,profile=V4){
  if(!Array.isArray(box)||box.length!==4||!box.every(finite)||!profile||!Array.isArray(profile.crop))return null;
  const [l,t,r,b]=box,[x1,y1,x2,y2]=profile.crop,k=profile.scale;
  if(!finite(k)||k<=0||l<x1||t<y1||r>x2||b>y2||r<=l||b<=t)return null;
  const x=(l-x1)*k+profile.x,y=(t-y1)*k+profile.y,width=(r-l)*k,height=(b-t)*k;
  if(x<0||y<0||x+width>profile.width||y+height>profile.height)return null;
  return Object.freeze({left:x/profile.width*100,top:y/profile.height*100,width:width/profile.width*100,height:height/profile.height*100});
 }
 function prepare(source,native,profile=V4){
  if(!Array.isArray(source)||!Array.isArray(native)||!source.length||source.length!==native.length)return null;
  const ids=new Map();
  for(const m of native){if(!validID(m)||ids.has(key(m)))return null;ids.set(key(m),m)}
  const out=new Map();
  for(const m of source){
   if(!validID(m)||out.has(key(m))||ids.get(key(m))?.word!==m.word)return null;
   const r=project(m.box,profile);if(!r)return null;
   out.set(key(m),Object.freeze({...r,...{s:m.s,a:m.a,g:m.g,pos:m.pos,word:m.word}}));
  }
  return out;
 }
 // Geometry uses percentages relative to the exact composed page rectangle.
 // No selection/audio logic is intercepted. Caller owns validated native events.
 function createLayer(doc,host,map){
  if(!doc||!host||!(map instanceof Map)||!map.size)return null;
  if(doc.defaultView.getComputedStyle(host).position==='static')return null;
  const layer=doc.createElement('div');
  layer.setAttribute('aria-hidden','true');layer.className='p228WordHighlight';
  layer.style.cssText='position:absolute;pointer-events:none;display:none;box-sizing:border-box;border-radius:5px;z-index:3;transition:opacity 100ms linear;mix-blend-mode:multiply;';
  host.appendChild(layer);
  let dead=false,selected=null;
  function clear(){selected=null;layer.style.display='none'}
  function show(identity,opts={}){
   const r=identity&&map.get(key(identity)),color=opts.color??'green',opacity=opts.opacity??.23;
   if(dead||!host.isConnected||!r||identity.word!==r.word||!Object.prototype.hasOwnProperty.call(palettes,color)||!finite(opacity)||opacity<.08||opacity>.42){clear();return false}
   for(const k of ['left','top','width','height'])layer.style[k]=r[k]+'%';
   layer.style.backgroundColor=palettes[color];layer.style.opacity=String(opacity);layer.style.display='block';selected=key(identity);return true
  }
  function dispose(){clear();dead=true;layer.remove()}
  return Object.freeze({show,clear,dispose,selected:()=>selected});
 }
 w.__BASAIR_P228_V4_INTERACTION__=Object.freeze({V4,palettes,project,prepare,createLayer});
})(window);
