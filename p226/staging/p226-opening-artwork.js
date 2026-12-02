/* P226 experimental opening artwork. Only exact, pinned original JPEGs.
 * Default off. No alteration of underlying Quran bytes; no generated Quran text.
 * Requires visual acceptance of the two protected regions before release. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P226_OPENING__)return;
 const NS='http://www.w3.org/2000/svg';
 const pins=Object.freeze({1:Object.freeze({size:426798,sha:'d74878bf53a618d70bb770730df87acdde24025d'}),2:Object.freeze({size:432348,sha:'7f1fabab86348840d7c813714891d846b0f7109e'})});
 // Coordinates on both 843x1140 original images; intentionally generous
 // protected windows encompassing title and entire verse/medallion field.
 const title='M320 147 H523 V225 H320 Z';
 const verses='M298 366 H545 L583 396 L602 434 L634 461 L646 510 V642 L626 680 L604 711 L568 751 L530 775 H313 L275 751 L239 711 L217 680 L197 642 V510 L209 461 L241 434 L260 396 Z';
 const outer='M0 0 H843 V1140 H0 Z';
 let enabled=false;
 function node(tag,attrs={}){
  const n=d.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n
 }
 function star(x,y,outer,inner){
  const points=Array.from({length:16},(_,i)=>{const a=i*Math.PI/8-Math.PI/2,r=i%2?inner:outer;return (x+Math.cos(a)*r).toFixed(2)+','+(y+Math.sin(a)*r).toFixed(2)}).join(' ');
  return node('polygon',{points,fill:'var(--p226-dark)',stroke:'#d8b96e','stroke-width':2});
 }
 function overlay(){
  const svg=node('svg',{viewBox:'0 0 843 1140',preserveAspectRatio:'none',class:'p226-opening-overlay','aria-hidden':'true',focusable:'false'});
  // All solid artwork is outside the two explicit protected windows.
  svg.appendChild(node('path',{d:outer+' '+title+' '+verses,fill:'var(--p226-dark)','fill-rule':'evenodd'}));
  for(const [x,y,width,height,sw] of [[10,10,823,1120,4],[21,21,801,1098,2],[35,35,773,1070,3]]){
   svg.appendChild(node('rect',{x,y,width,height,fill:'none',stroke:'#d8b96e','stroke-width':sw}));
  }
  // Minimal geometric medallions instead of flowers; never in text windows.
  for(const [x,y] of [[72,72],[771,72],[72,1068],[771,1068],[421.5,80],[421.5,1000],[100,325],[743,325],[100,815],[743,815]]){
   svg.appendChild(star(x,y,27,16));svg.appendChild(star(x,y,15,8));
  }
  // Thin surrounding lines stay outside the protected content.
  svg.appendChild(node('path',{d:'M130 310 H713 M130 830 H713 M421.5 256 V310 M421.5 830 V926',fill:'none',stroke:'#c5a04d','stroke-width':3}));
  // Outlines outside the preserved pixels, with no stroke over either window.
  svg.appendChild(node('path',{d:'M308 135 H535 V237 H308 Z',fill:'none',stroke:'#d8b96e','stroke-width':4}));
  svg.appendChild(node('path',{d:'M288 354 H555 L594 386 L614 424 L646 451 L658 506 V646 L638 690 L616 721 L578 763 L534 787 H309 L265 763 L227 721 L205 690 L185 646 V506 L197 451 L229 424 L249 386 Z',fill:'none',stroke:'#d8b96e','stroke-width':4}));
  return svg;
 }
 // Git blob identity check; the fallback permits file:// Android WebViews
 // that do not expose SubtleCrypto. Not used for signing or authentication.
 function gitBlobSha1(raw){
  const prefix='blob '+raw.byteLength+'\0',n=prefix.length+raw.byteLength,total=Math.ceil((n+9)/64)*64,bytes=new Uint8Array(total);
  for(let i=0;i<prefix.length;i++)bytes[i]=prefix.charCodeAt(i);
  bytes.set(new Uint8Array(raw),prefix.length);bytes[n]=128;
  const dv=new DataView(bytes.buffer);dv.setUint32(total-8,Math.floor(n*8/4294967296));dv.setUint32(total-4,(n*8)>>>0);
  const h=[0x67452301,0xefcdab89,0x98badcfe,0x10325476,0xc3d2e1f0],words=new Int32Array(80),rol=(v,b)=>(v<<b)|(v>>>(32-b));
  for(let off=0;off<total;off+=64){
   for(let i=0;i<16;i++)words[i]=dv.getInt32(off+i*4);
   for(let i=16;i<80;i++)words[i]=rol(words[i-3]^words[i-8]^words[i-14]^words[i-16],1);
   let [a,b,c,d,e]=h;
   for(let i=0;i<80;i++){
    const f=i<20?(b&c)|(~b&d):i<40?b^c^d:i<60?(b&c)|(b&d)|(c&d):b^c^d,k=i<20?0x5a827999:i<40?0x6ed9eba1:i<60?0x8f1bbcdc:0xca62c1d6,t=(rol(a,5)+f+e+k+words[i])|0;
    e=d;d=c;c=rol(b,30);b=a;a=t;
   }
   [a,b,c,d,e].forEach((v,i)=>h[i]=(h[i]+v)|0);
  }
  return h.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('');
 }
 async function verify(page,img,source=src=>w.fetch(src)){
  const pin=pins[page];
  if(!pin||!img||img.naturalWidth!==843||img.naturalHeight!==1140)return false;
  const src=img.currentSrc||img.src;
  if(typeof src!=='string'||!src.startsWith('blob:'))return false;
  try{
   const response=await source(src);if(!response.ok)return false;
   const raw=await response.arrayBuffer();if(raw.byteLength!==pin.size)return false;
   return gitBlobSha1(raw)===pin.sha&&(img.currentSrc||img.src)===src
  }catch(_){return false}
 }
 async function decorate(page,artwork,img){
  if(!enabled||!artwork||!await verify(page,img)||!enabled||!artwork.isConnected||!artwork.contains(img))return false;
  if(artwork.querySelector('.p226-opening-overlay'))return true;
  artwork.appendChild(overlay());artwork.dataset.openingArtwork='verified-preview';return true
 }
 function setTrial(on){
  if(typeof on!=='boolean')return false;
  enabled=on;
  if(!on){for(const n of d.querySelectorAll('.p226-opening-overlay'))n.remove();for(const n of d.querySelectorAll('[data-opening-artwork]'))delete n.dataset.openingArtwork}
  return true
 }
 w.__BASAIR_P226_OPENING__=Object.freeze({version:226,decorate,setTrial,status:()=>({enabled}),pins,verify});
})(window,document);
