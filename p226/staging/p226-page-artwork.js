/* P226 audited standard and multi-surah decorative panels. Default OFF.
 * Preserve every original header, Quran line, ayah number and marginal marker.
 * Unreviewed pages must keep their intact source artwork. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P226_PAGE_ARTWORK__)return;
 const NS='http://www.w3.org/2000/svg';
 const profiles=Object.freeze({
  4:{size:310070,sha:'92d7a5e492f86432ffc3de839669645002ee6ce4',left:[[70,1135]],right:[[70,1135]],heads:[]},
  106:{size:318390,sha:'76d4398e505077cfa2cf5229c4c81daeb314c9c1',left:[[70,515],[705,1135]],right:[[70,1135]],heads:[430]},
  604:{size:294207,sha:'d3802d3a5335331c5d2ca0ab5e41de6605733cda',left:[[70,1135]],right:[[70,1135]],heads:[73,359,715]}
 });
 let enabled=false,epoch=0;
 function el(tag,attrs){const n=d.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n}
 function zones(p){
  const x=profiles[p];if(!x)return [];
  return [[12,10,80,38],[715,10,80,38],[20,1156,318,36],[469,1156,318,36],
   ...x.left.map(([a,b])=>[10,a,37,b-a]),...x.right.map(([a,b])=>[760,a,37,b-a]),
   ...x.heads.flatMap(y=>[[83,y+8,160,58],[564,y+8,160,58]])];
 }
 function overlay(page){
  const svg=el('svg',{viewBox:'0 0 807 1205',preserveAspectRatio:'none',class:'p226-page-overlay','aria-hidden':'true',focusable:'false'});
  for(const [x,y,width,height] of zones(page)){
   svg.appendChild(el('rect',{x,y,width,height,rx:2,fill:'var(--p226-dark)'}));
   svg.appendChild(el('rect',{x:x+2,y:y+2,width:width-4,height:height-4,rx:2,fill:'none',stroke:'var(--p226-gold)','stroke-width':1.5}));
   const vertical=height>width,step=48,len=vertical?height:width,n=Math.max(1,Math.floor(len/step));
   for(let i=0;i<n;i++){
    const cx=vertical?x+width/2:x+width*(i+.5)/n,cy=vertical?y+height*(i+.5)/n:y+height/2;
    const R=Math.min(10,width/2-5,height/2-5),r=R*.55;
    const points=Array.from({length:16},(_,j)=>{const a=j*Math.PI/8-Math.PI/2,rad=j%2?r:R;return (cx+Math.cos(a)*rad).toFixed(2)+','+(cy+Math.sin(a)*rad).toFixed(2)}).join(' ');
    svg.appendChild(el('polygon',{points,fill:'var(--p226-main)',stroke:'var(--p226-gold)','stroke-width':1}));
   }
  }
  return svg
 }
 async function decorate(page,art,img){
  const p=profiles[page],verify=w.__BASAIR_P226_OPENING__?.verifyPinned,token=epoch;
  if(!enabled||!p||!verify||!art||!await verify({size:p.size,sha:p.sha,width:807,height:1205},img)||!enabled||epoch!==token||!art.isConnected||!art.contains(img))return false;
  if(art.querySelector('.p226-page-overlay'))return true;
  art.appendChild(overlay(page));art.dataset.pageArtwork='verified-preview';return true
 }
 function setTrial(on){
  if(typeof on!=='boolean')return false;
  ++epoch;enabled=on;
  if(!on){for(const n of d.querySelectorAll('.p226-page-overlay'))n.remove();for(const n of d.querySelectorAll('[data-page-artwork]'))delete n.dataset.pageArtwork}
  return true
 }
 w.__BASAIR_P226_PAGE_ARTWORK__=Object.freeze({decorate,setTrial,status:()=>({enabled,pages:Object.keys(profiles).map(Number)}),zones});
})(window,document);
