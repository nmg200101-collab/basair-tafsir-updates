/* P228 source ayah hit geometry, grouped on actual source line bands.
 * Keeps native delegated data-s/data-selectayah/data-g contract.
 * Original hit nodes are restored verbatim on detach.
 * Page routing for the 36 incompatible native ranges is NOT changed here. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P228_EXACT_AYAHS__)return;
 function prepare(entry,profile,hash){
  if(!entry||entry.sourceSha256!==hash||entry.sourceSize?.[0]!==profile.sourceWidth||entry.sourceSize?.[1]!==profile.sourceHeight||!Array.isArray(entry.surahs)||!Array.isArray(entry.words))return null;
  const ids=new Map();let g=entry.ayahRange?.[0];
  if(!Number.isInteger(g)||g<1)return null;
  for(const [s,a,b] of entry.surahs){if(![s,a,b].every(Number.isInteger)||s<1||s>114||a<1||b<a)return null;for(let v=a;v<=b;v++)ids.set(s+':'+v,g++)}
  if(g-1!==entry.ayahRange[1])return null;
  const groups=new Map(),[x0,y0,x1,y1]=profile.crop;
  for(const [key,l,t,r,b] of entry.words){
   const parts=key.split(':'),k=parts.slice(0,2).join(':');
   if(!ids.has(k)||![l,t,r,b].every(Number.isFinite)||l<x0||t<y0||r>x1||b>y1||l>=r||t>=b)return null;
   if(!groups.has(k))groups.set(k,[]);
   const list=groups.get(k),center=(t+b)/2,prev=list[list.length-1];
   // Lines have disjoint vertical bands; union adjacent words only within
   // a single line. Use a conservative center-distance and overlap guard.
   if(prev&&Math.abs(center-prev.center)<=Math.min(30,profile.sourceHeight*.025)&&Math.min(b,prev.b)-Math.max(t,prev.t)>0){
    prev.l=Math.min(prev.l,l);prev.t=Math.min(prev.t,t);prev.r=Math.max(prev.r,r);prev.b=Math.max(prev.b,b);
   }else list.push({l,t,r,b,center});
  }
  if(groups.size!==ids.size)return null;
  const out=[];
  for(const [k,rows] of groups){const [s,a]=k.split(':').map(Number);for(const {l,t,r,b} of rows)out.push({s,a,g:ids.get(k),rect:[(profile.x+(l-x0)*profile.scale)/profile.width,(profile.y+(t-y0)*profile.scale)/profile.height,(r-l)*profile.scale/profile.width,(b-t)*profile.scale/profile.height]})}
  return out;
 }
 function install(layer,rows,follow){
  if(!layer?.isConnected||!rows?.length)return null;
  const originals=Array.from(layer.childNodes),css=layer.style.cssText,frag=d.createDocumentFragment(),nodes=[];
  for(const {s,a,g,rect} of rows){
   const n=d.createElement('button');n.type='button';n.className='ayahHit p228ExactAyahHit';n.dataset.s=s;n.dataset.selectayah=a;n.dataset.g=g;n.setAttribute('aria-label','الآية '+a);
   for(const [k,v] of Object.entries({position:'absolute',left:rect[0]*100+'%',top:rect[1]*100+'%',width:rect[2]*100+'%',height:rect[3]*100+'%',margin:'0',padding:'0',pointerEvents:follow?'none':'auto',borderRadius:'4px'}))n.style.setProperty(k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),v,'important');
   frag.appendChild(n);nodes.push(n);
  }
  layer.replaceChildren(frag);
  function dispose(){layer.replaceChildren(...originals);layer.style.cssText=css}
  function sync(dst){
   if(!layer.isConnected||nodes.some(n=>n.parentNode!==layer))return false;
   for(const [k,v] of Object.entries({position:'absolute',inset:'auto',left:dst.x+'px',top:dst.y+'px',width:dst.width+'px',height:dst.height+'px',transform:'none',margin:'0',padding:'0',zIndex:follow?'6':'3',pointerEvents:'none'}))layer.style.setProperty(k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),v,'important');
   return true;
  }
  return Object.freeze({sync,dispose,count:rows.length});
 }
 w.__BASAIR_P228_EXACT_AYAHS__=Object.freeze({prepare,install});
})(window,document);
