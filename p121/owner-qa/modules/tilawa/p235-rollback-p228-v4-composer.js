/* P228 V4 general composition candidate. Explicit invocation only.
 * Refuse any unreviewed source crop or template. Original reader untouched. */
(function(w,d){
 'use strict';
 const CROP=[65,67,742,1139],W=725,H=1234,X=24,Y=98;
 const hashOK=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
 const surahCounts=Object.freeze([7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6]);
 const ar=n=>String(n).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[+c]);
 function validBands(v){return Array.isArray(v)&&v.every((b,i)=>Array.isArray(b)&&b.length===2&&b.every(Number.isInteger)&&b[0]>=0&&b[1]<=1072&&b[0]<b[1]&&(i===0||v[i-1][1]<=b[0]))}
 function geometry(p){const l=p?.leftBands??[],r=p?.rightBands??[];if(!validBands(l)||!validBands(r))return null;const extra=p.wideFrame===true?80:0,width=W+extra+(l.length?65:0)+(r.length?65:0),x=X+extra/2+(l.length?65:0);return p.width===width&&p.height===H&&p.x===x&&p.y===Y&&p.scale===1?{width,x,l,r}:null}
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
 const inks={green:[7,88,60],blue:[22,71,112],brown:[98,69,46]};
 function cleanFrameOK(p,m){
  const v=p.cleanFrame;if(!v)return true;
  const c=w.__BASAIR_P228_SOURCE_WORD_CATALOG__?.pages?.[p.page-1];
  if(!c||c.sourceSha256!==p.sourceSha256||v.sourceSha256!==p.sourceSha256||v.page!==p.page||v.sideGutters!==false||p.width!==(p.wideFrame===true?805:725)||p.x!==(p.wideFrame===true?64:24)||p.leftBands?.length||p.rightBands?.length||!Array.isArray(v.headings)||!Array.isArray(v.markers))return false;
  const starts=m.surahs.filter(x=>x.first===1);
  if(starts.length!==v.headings.length)return false;
  for(const [i,h] of v.headings.entries()){
   if(!Number.isInteger(h.y0)||!Number.isInteger(h.y1)||h.y0<0||h.y1>1072||h.y1<=h.y0||h.surah!==starts[i].number||h.name!==starts[i].name||typeof h.top!=='boolean'||(i>0&&v.headings[i-1].y1>h.y0))return false;
   if(c.words.some(([,l,t,r,b])=>Math.floor(t-67)<h.y1&&Math.ceil(b-67)>h.y0))return false;
   if(h.top!==!c.words.some(([,l,t,r,b])=>Math.floor(t-67)<h.y0))return false;
  }
  return v.markers.every(e=>e.type==='sakt'?typeof e.label==='string'&&e.label.length<=40:['quarter','sajda'].includes(e.type)&&Number.isInteger(e.index)&&m.surahs.some(s=>s.number===e.sura&&e.ayah>=s.first&&e.ayah<=s.last));
 }
 function reviseHeadings(ctx,g,p,m,palette){
  const style=p.cleanFrame;if(!style)return;
  const rgb=inks[palette],color='rgb('+rgb.join(',')+')';
  for(const h of style.headings){
   const y=Y+h.y0,height=h.y1-h.y0;
   if(h.top){
    ctx.fillStyle='#fff';ctx.fillRect(g.x,y,677,height);
    // No second title frame. Retain a plain source-verified title only when
    // it is not already the first surah displayed by the page header.
    if(h.surah!==m.surahs[0].number){ctx.fillStyle=color;ctx.font='bold 30px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';ctx.fillText('سورة '+h.name,g.x+338.5,y+height/2,650)}
   }else{
    const q=ctx.getImageData(g.x,y,677,height),a=q.data;
    for(let i=0;i<a.length;i+=4){const lo=Math.min(a[i],a[i+1],a[i+2]),hi=Math.max(a[i],a[i+1],a[i+2]);if(hi-lo<=18||lo>=245)continue;const lum=a[i]*.299+a[i+1]*.587+a[i+2]*.114,k=Math.max(0,Math.min(1,(255-lum)/170));for(let j=0;j<3;j++)a[i+j]=Math.round(255-(255-rgb[j])*k)}
    ctx.putImageData(q,g.x,y);
   }
  }
 }
 function footerMarks(ctx,g,p,palette){
  const v=p.cleanFrame;if(!v)return;
  // Hizb/quarter data stays in the verified catalog, not on the side frame.
  const labels=v.markers.filter(e=>e.type!=='quarter').map(e=>e.type==='sajda'?'سجدة '+ar(e.ayah):e.label);
  if(!labels.length)return;
  const color='rgb('+inks[palette].join(',')+')';
  ctx.fillStyle='#fff';ctx.fillRect(30,1183,205,42);
  ctx.strokeStyle=color;ctx.lineWidth=1;ctx.strokeRect(30,1183,205,42);
  ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';ctx.font='bold 17px serif';
  const size=Math.min(2,labels.length);for(let i=0;i<size;i++)ctx.fillText(labels[i],132.5,size===1?1204:1194+i*19,195);
  if(labels.length>2)throw Error('too many footer markers');
 }
 async function digest(b){return Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await b.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('')}
 async function compose({original,template,profile,meta,asset,palette='green'}){
  if(!profileOK(profile,meta,asset,palette)||!cleanFrameOK(profile,meta)||!original||!template||!w.Blob||!(original instanceof w.Blob)||!(template instanceof w.Blob)||!w.crypto?.subtle)return null;
  const m=labels(meta),g=geometry(profile);if(!m||!g||await digest(original)!==profile.sourceSha256||await digest(template)!==asset.sha256)return null;
  let im,bg;
  try{
   im=await w.createImageBitmap(original);bg=await w.createImageBitmap(template);
   if(im.width!==807||im.height!==1205||bg.width!==W||bg.height!==H)return null;
   const canvas=d.createElement('canvas');canvas.width=g.width;canvas.height=H;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
   ctx.fillStyle='#fff';ctx.fillRect(0,0,g.width,H);
   if(profile.calmFrame){
    // Draw only the outer frame. The signed template and source are still verified.
    const ink='#07583c', trim='#af9153';
    ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(2,2,g.width-4,H-4);
    ctx.strokeStyle=trim;ctx.lineWidth=1;ctx.strokeRect(8.5,8.5,g.width-17,H-17);
    ctx.fillStyle='#f4f0e3';ctx.fillRect(10,10,g.width-20,71);ctx.fillRect(10,1183,g.width-20,41);
    ctx.strokeStyle=trim;ctx.beginPath();ctx.moveTo(10,81.5);ctx.lineTo(g.width-10,81.5);ctx.moveTo(10,1182.5);ctx.lineTo(g.width-10,1182.5);ctx.stroke();
    ctx.fillStyle=ink;
    for(const cx of [140*g.width/W,585*g.width/W]){
     if(ctx.roundRect){ctx.beginPath();ctx.roundRect(cx-38,23,76,45,8);ctx.fill()}else ctx.fillRect(cx-38,23,76,45);
    }
   }else{
   ctx.drawImage(bg,0,0,W,98,0,0,g.width,98);
   ctx.drawImage(bg,0,1170,W,64,0,1170,g.width,64);
   ctx.drawImage(bg,0,98,18,1072,0,98,18,1072);
   ctx.drawImage(bg,707,98,18,1072,g.width-18,98,18,1072);
   }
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
   reviseHeadings(ctx,g,profile,meta,palette);
   if(profile.cleanFrame){
    const final=ctx.getImageData(g.x,Y,677,1072).data,allowed=new Uint8Array(1072);
    for(const h of profile.cleanFrame.headings)allowed.fill(1,h.y0,h.y1);
    for(let i=0;i<final.length;i++)if(!allowed[Math.floor(i/(677*4))]&&final[i]!==after[i])throw Error('non-heading pixel changed');
   }
   ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#171b16';ctx.font='bold 28px serif';ctx.fillText(m.title,g.width/2,51,315);
   ctx.fillStyle='#fff';ctx.font='bold 14px serif';ctx.fillText(m.leftLabel,140*g.width/W,38,58);ctx.fillText(m.leftValue,140*g.width/W,55,58);ctx.fillText(m.rightLabel,585*g.width/W,38,58);ctx.fillText(m.rightValue,585*g.width/W,55,64);
   ctx.fillStyle='#171b16';ctx.font='bold 24px serif';ctx.fillText(m.page,g.width/2,1208,48);
   footerMarks(ctx,g,profile,palette);
   return await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  }finally{im?.close();bg?.close()}
 }
 w.__BASAIR_P228_V4_COMPOSER__=Object.freeze({profileOK,geometry,labels,cleanPaper,cleanFrameOK,compose});
})(window,document);
