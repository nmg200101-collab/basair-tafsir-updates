/* P228 V4 general composition candidate. Explicit invocation only.
 * Refuse any unreviewed source crop or template. Original reader untouched. */
(function(w,d){
 'use strict';
 const CROP=[65,67,742,1139],W=725,H=1234,X=24,Y=98;
 const hashOK=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
 const surahCounts=Object.freeze([7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6]);
 const ar=n=>String(n).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[+c]);
 function validBands(v){return Array.isArray(v)&&v.every((b,i)=>Array.isArray(b)&&b.length===2&&b.every(Number.isInteger)&&b[0]>=0&&b[1]<=1072&&b[0]<b[1]&&(i===0||v[i-1][1]<=b[0]))}
 function geometry(p){const l=p?.leftBands??[],r=p?.rightBands??[];if(!validBands(l)||!validBands(r))return null;const width=W+(l.length?65:0)+(r.length?65:0),x=X+(l.length?65:0);return p.width===width&&p.height===H&&p.x===x&&p.y===Y&&p.scale===1?{width,x,l,r}:null}
 function profileOK(p,m,a,c){
  return !!(p&&p.status==='reviewed'&&p.page===m?.page&&Number.isInteger(p.page)&&p.page>=3&&p.page<=604&&p.sourceWidth===807&&p.sourceHeight===1205&&p.crop?.length===4&&p.crop.every((v,i)=>v===CROP[i])&&p.marginalMarksPreserved===true&&!!geometry(p)&&hashOK(p.sourceSha256)&&a?.status==='reviewed'&&a.palette===c&&['green','blue','brown'].includes(c)&&a.width===W&&a.height===H&&hashOK(a.sha256));
 }
 function labels(m){
  if(!m||!Number.isInteger(m.page)||m.page<3||m.page>604||typeof m.juz!=='string'||!m.juz.trim()||!Array.isArray(m.surahs)||!m.surahs.length)return null;
  if(m.surahs.some(s=>!Number.isInteger(s.number)||s.number<1||s.number>114||typeof s.name!=='string'||!s.name.trim()||!Number.isInteger(s.first)||!Number.isInteger(s.last)||s.first<1||s.last<s.first))return null;
  const s=m.surahs[0],multi=m.surahs.length>1;
  return {title:'سورة '+s.name.replace(/^سورة\s+/,'')+(multi?' + '+ar(m.surahs.length-1):''),leftLabel:multi?'السور':'آياتها',leftValue:ar(multi?m.surahs.length:surahCounts[s.number-1]),rightLabel:multi?'أولها':'ترتيبها',rightValue:ar(s.number),juz:m.juz,page:ar(m.page),multi};
 }
 function cleanPaper(p){let n=0;for(let i=0;i<p.length;i+=4){const lo=Math.min(p[i],p[i+1],p[i+2]),hi=Math.max(p[i],p[i+1],p[i+2]);if(lo>=248&&hi-lo<=5&&p[i+3]===255){p[i]=p[i+1]=p[i+2]=255;n++}}return n}
 async function digest(b){return Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await b.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('')}
 async function compose({original,template,profile,meta,asset,palette='green'}){
  if(!profileOK(profile,meta,asset,palette)||!original||!template||!w.Blob||!(original instanceof w.Blob)||!(template instanceof w.Blob)||!w.crypto?.subtle)return null;
  const m=labels(meta),g=geometry(profile);if(!m||!g||await digest(original)!==profile.sourceSha256||await digest(template)!==asset.sha256)return null;
  let im,bg;
  try{
   im=await w.createImageBitmap(original);bg=await w.createImageBitmap(template);
   if(im.width!==807||im.height!==1205||bg.width!==W||bg.height!==H)return null;
   const canvas=d.createElement('canvas');canvas.width=g.width;canvas.height=H;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
   ctx.fillStyle='#fff';ctx.fillRect(0,0,g.width,H);
   ctx.drawImage(bg,0,0,W,98,0,0,g.width,98);
   ctx.drawImage(bg,0,1170,W,64,0,1170,g.width,64);
   ctx.drawImage(bg,0,98,18,1072,0,98,18,1072);
   ctx.drawImage(bg,707,98,18,1072,g.width-18,98,18,1072);
   ctx.drawImage(im,65,67,677,1072,g.x,Y,677,1072);
   for(const [spans,from,to] of [[g.l,0,g.x-65],[g.r,742,g.x+677]])for(const [lo,hi] of spans)ctx.drawImage(im,from,Y-31+lo,65,hi-lo,to,Y+lo,65,hi-lo);
   const q=ctx.getImageData(g.x,Y,677,1072),before=new Uint8ClampedArray(q.data);cleanPaper(q.data);ctx.putImageData(q,g.x,Y);
   const after=ctx.getImageData(g.x,Y,677,1072).data;
   for(let i=0;i<before.length;i+=4){
    const lo=Math.min(before[i],before[i+1],before[i+2]),hi=Math.max(before[i],before[i+1],before[i+2]),paper=lo>=248&&hi-lo<=5&&before[i+3]===255;
    for(let k=0;k<4;k++)if(after[i+k]!==((paper&&k<3)?255:before[i+k]))throw Error('protected pixel mismatch')
   }
   // Verify each retained band independently against the actual original raster.
   const verifyCanvas=d.createElement('canvas');verifyCanvas.width=807;verifyCanvas.height=1205;
   const vc=verifyCanvas.getContext('2d',{willReadFrequently:true});if(!vc)return null;vc.drawImage(im,0,0);
   for(const [spans,from,to] of [[g.l,0,g.x-65],[g.r,742,g.x+677]])for(const [lo,hi] of spans){
    const a=vc.getImageData(from,67+lo,65,hi-lo).data,b=ctx.getImageData(to,Y+lo,65,hi-lo).data;
    if(a.length!==b.length||a.some((v,i)=>v!==b[i]))throw Error('protected margin mismatch');
   }
   ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#171b16';ctx.font='bold 28px serif';ctx.fillText(m.title,g.width/2,51,315);
   ctx.fillStyle='#fff';ctx.font='bold 14px serif';ctx.fillText(m.leftLabel,140*g.width/W,38,58);ctx.fillText(m.leftValue,140*g.width/W,55,58);ctx.fillText(m.rightLabel,585*g.width/W,38,58);ctx.fillText(m.rightValue,585*g.width/W,55,64);
   ctx.fillStyle='#171b16';ctx.font='bold 24px serif';ctx.fillText(m.page,g.width/2,1208,48);
   return await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  }finally{im?.close();bg?.close()}
 }
 w.__BASAIR_P228_V4_COMPOSER__=Object.freeze({profileOK,geometry,labels,cleanPaper,compose});
})(window,document);
