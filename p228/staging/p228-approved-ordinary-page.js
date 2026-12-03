/* P228 approved ordinary page proof, exact source page 3 ONLY.
 * This module is deliberately not an automatic native mount.
 * Draw decorative pixels outside the protected original text rectangle.
 * Fail closed on wrong source or unsupported page. */
(function(w,d){
 'use strict';
 const API=()=>w.__BASAIR_P228_APPROVED_HEADER__;
 let serial=0;
 function svgImage(svg){
  return new Promise((resolve,reject)=>{
   const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})),img=new Image();
   img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};
   img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('decorative asset unavailable'))};img.src=url;
  })
 }
 async function verify(blob,pin){
  if(!(blob instanceof Blob)||blob.size!==pin.size||!w.crypto?.subtle)return false;
  const b=new Uint8Array(await blob.arrayBuffer()),prefix=new TextEncoder().encode('blob '+b.length+'\0'),raw=new Uint8Array(prefix.length+b.length);
  raw.set(prefix);raw.set(b,prefix.length);
  if(b[0]!==255||b[1]!==216)return false;
  const hash=Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-1',raw)),x=>x.toString(16).padStart(2,'0')).join('');
  return hash===pin.gitBlob;
 }
 async function compose(page,original,palette='green'){
  const api=API();if(!api||page!==3)return null;
  const pin=api.page3;
  if(!await verify(original,pin))return null;
  const id='p228v'+(++serial),head=api.header(2,'البقرة',palette,id+'h'),frame=api.ordinaryFrame(palette,id+'f');
  if(!head||!frame)return null;
  const url=URL.createObjectURL(original);
  try{
   const img=new Image();img.src=url;await img.decode();
   if(img.naturalWidth!==pin.width||img.naturalHeight!==pin.height)return null;
   const [hf,ff]=await Promise.all([svgImage(head),svgImage(frame)]);
   const c=d.createElement('canvas');c.width=pin.width;c.height=pin.height;
   const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
   const p=pin.protected;
   ctx.drawImage(img,0,0);const before=ctx.getImageData(p.x,p.y,p.width,p.height).data;
   ctx.drawImage(ff,0,0,pin.width,pin.height);
   // Header is confined to the original top decorative band.
   ctx.drawImage(hf,0,0,pin.width,59);
   // Footer replaces only decoration, with page number from the verified page.
   ctx.fillStyle='#fff9e7';ctx.strokeStyle='#c59b42';ctx.lineWidth=2;
   ctx.beginPath();ctx.roundRect(350,1151,107,43,9);ctx.fill();ctx.stroke();
   ctx.fillStyle='#1f1913';ctx.font='29px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('٣',403.5,1174);
   const after=ctx.getImageData(p.x,p.y,p.width,p.height).data;
   if(before.length!==after.length||before.some((v,i)=>v!==after[i]))throw Error('protected Quran pixels changed');
   return new Promise(resolve=>c.toBlob(resolve,'image/png'));
  }finally{URL.revokeObjectURL(url)}
 }
 w.__BASAIR_P228_APPROVED_ORDINARY__=Object.freeze({compose,verify});
})(window,document);
