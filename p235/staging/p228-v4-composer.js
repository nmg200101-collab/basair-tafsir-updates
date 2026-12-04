/* P228 V4 general composition candidate. Explicit invocation only.
 * Refuse any unreviewed source crop or template. Original reader untouched. */
(function(w,d){
 'use strict';
 const CROP=[65,67,742,1139],W=725,H=1234,X=24,Y=98;
 const hashOK=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
 const ar=n=>String(n).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[+c]);
 function validBands(v){return Array.isArray(v)&&v.every((b,i)=>Array.isArray(b)&&b.length===2&&b.every(Number.isInteger)&&b[0]>=0&&b[1]<=1072&&b[0]<b[1]&&(i===0||v[i-1][1]<=b[0]))}
 function geometry(p){const l=p?.leftBands??[],r=p?.rightBands??[];if(!validBands(l)||!validBands(r))return null;const extra=p.wideFrame===true?80:0,width=W+extra+(l.length?65:0)+(r.length?65:0),x=X+extra/2+(l.length?65:0);return p.width===width&&p.height===H&&p.x===x&&p.y===Y&&p.scale===1?{width,x,l,r}:null}
 function pInvalidReference(p,g){return g.width!==725||g.x!==24||g.l.length||g.r.length||p.cleanFrame?.headings?.length||p.cleanFrame?.markers?.some(m=>m.type!=='quarter')}
 function profileOK(p,m,a,c){
  return !!(p&&p.status==='reviewed'&&p.page===m?.page&&Number.isInteger(p.page)&&p.page>=3&&p.page<=604&&p.sourceWidth===807&&p.sourceHeight===1205&&p.crop?.length===4&&p.crop.every((v,i)=>v===CROP[i])&&p.marginalMarksPreserved===true&&!!geometry(p)&&hashOK(p.sourceSha256)&&a?.status==='reviewed'&&a.palette===c&&['green','blue','brown'].includes(c)&&a.width===W&&a.height===H&&hashOK(a.sha256));
 }
 function labels(m){
  if(!m||!Number.isInteger(m.page)||m.page<3||m.page>604||typeof m.juz!=='string'||!m.juz.trim()||!Array.isArray(m.surahs)||!m.surahs.length)return null;
  if(m.surahs.some(s=>!Number.isInteger(s.number)||s.number<1||s.number>114||typeof s.name!=='string'||!s.name.trim()||!Number.isInteger(s.first)||!Number.isInteger(s.last)||s.first<1||s.last<s.first))return null;
  const s=m.surahs[0],multi=m.surahs.length>1;
  return {title:'سورة '+s.name.replace(/^سورة\s+/,'')+(multi?' + '+ar(m.surahs.length-1):''),leftLabel:multi?'السور':'الآيات',leftValue:multi?ar(m.surahs.length):(s.first===s.last?ar(s.first):ar(s.first)+'–'+ar(s.last)),rightLabel:'الجزء',rightValue:ar(m.juz.trim().replace(/^الجزء\s*/,'')),juz:m.juz,page:ar(m.page),multi};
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
 // Exact labels and numbering extracted from the owner's approved page 3.
 // These two patches never overlap the protected Quran text raster.
 const approvedPage3=[
  [125,30,'iVBORw0KGgoAAAANSUhEUgAAACkAAAAeCAYAAACxHzfjAAAFk0lEQVR42s2Ye3BMZxTAf3cfubvZPD2CiEdJUG2oDPUIKsariVY9mpFWtMkfYqh6zZh6tMp0qi9MdWhNUVpVo6UxzGAEGUSIeATxiBCsRHYl2bDZzWazubd/iDvZ7G5UJ+k4/9y555x77m++c879zncFSboluwjB6dKDSo8ogEYFutShNIe8HN6VYstD1CoVapWaMmulYnNsOUkttQhOAclZgcNZhLO0GLvxApUlWdQ4y2jdeSCCw2mTRW0NutS3nhtArVKRHBvPgUunMD2q8LBP6h9H0uAxDOvZj4IHd0na8CnFFjODIqPZPnMFU9cvJbfoGkmDx7IqcRYhwUGAhA4NuKpxmHK4c34XmuC0Mf95lX5NW8HkAXG8tnSaV8g9ucfYk3uMdsGt3OxTB40molUYE/uPILfoGh8OS6B9cGvmbl/NxqN/49iylzpXENrWI+g1/nVUTUGEGgIRBMGn3SXVAaDT+vn0eaNXDIXf7SFt5ERFV1pZDsCJGxcBeFhfAhlXzj6JlzoBw6w4DLOGI9e6PCEDRD2HFq1jyoCRZHyynm+mzvEJUFpZBoDYBGR4SBu0ag3fT1vIooRkAPKLbwNQaa9yg25Yr09FP3M8msZKnZ+Iv6jDbLWwO+cohy6fBkAQBJa+ncKuMxkUlN4DoESB1LrFaBsUir+fjrtlD9h55jAGnZ7psfGsnJyGJEvsv5AFgCRLbnC+kuYBWWatZPgXaciyzPHrFxT9m30Gs2xCKrfMxQrkg3rIhukO8Q/g9PLNrD6wgw0ZfyHLMpsy9/LL8X0sSkhm5eQ0AnUGJFmi0HQfALPVAoAse4dU0r3746/pGBpW7+zpnXevkBpXLX06RSq6EosnZKDeQIeQNsR06en2fJ0ksWrfNhJ/WMK8cUlcuFtARdUjAOX6dGV9Qka170R4SBuftVVsMfPjkd1Etotw0wHotaKiM5ab2Jl9mN4du3mNc+7OdWwOOxGhYYQaAgEor4d82og+IUssD1k7bT79uvRw6+hAnT+vRnRn/rgkhkRGc8tcTMNnXFIdXduGKzqDqONwfg4qlWeBtQ0KJX3et8zdvoafM9NZlTi7voGsADhdtU3X5NYT+9k6YznZy7dQ7azB6rARpA9wS6Wx3MSmzHTlvsZVS1ZBHismzWDZhFTsTgfB+gAAvtq/ze1FG1MWkzhwFNVOBz+lLMYg6pTaflxtxyXVUSdJTUPuPH0YgI9GJxLVvhNB+gAqqh5hrDCRXXiFY1dzOZJ/1iMlc39bw9a0z+jbKYoqh53sm5c5du0cmzP3uvm9EtENvZ+I3k9ElmUeV9vYVO9TabPyZ84Rn6UmiCmxMi+4qJorkCAIfDAsAVGjZV3yQrqHRTQbpKa5AiX0jWVjymKCdAamDBhJVkEet8z3m2cBmjPdsT36klWQR4h/gLLlvXCQL3xNtqSoDQO6fz4jbiJqlRpRq6VjaBhR7TtjLDe1yAt1Wj9WTknjxI2LyndR1GhpikEzvFcMa9+f7xEsekkSN0uNzQ45b2wSC8a9R/792/x+6iAAz2JQSbLE2aKrVNqrcLpqMZabcEl1FJlLWqa+6rfc2aPeVXTPYvBonJiuPdm/cC3hc+JbBDKyXQSXvtyBSlDx0oJ3lHGvKQaPxukQ0sZtqmluKTTd5+ClJ4P0yN79vfo0ZvCA9FNr0fuJBIj6FgP9I/sQAEOi+ni1N2bwgLQ67AAMioxuMciM/BxkWXabTZti8NgWn9bIuD6DycjP8RrEseXksz81TfxcsNis3C0vJVBn8GpvzOABef3BHWw1DqYPjWdl+iYeV9ueC+DfirHc5PPg1ZjBI911ksTxG+eVibylxGKzKuftZzF4nYJ2nTnCgbxsTt281HJdbjZSVW33aW/I4HXAEATB64nx/5SGDP8AylB1q+Nly8YAAAAASUVORK5CYII='],
  [295,36,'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'],
  [568,31,'iVBORw0KGgoAAAANSUhEUgAAAB4AAAAcCAYAAAB2+A+pAAADzUlEQVR42tWWfUzUdRzHX7/jB3d6nRIwggKCBHxYAgWZehEquSudJJKEGEvswUEPMsi2dBUNK+ZmsyfXstLswYWNZRiTwPXoRCxbKpsuxkJADuSOo7vjOO5+9+2PO28jZTw0rvXefn/8Ptv7+/p+Pvv8Pp+fpC7WC6ZRq1KXYrZbaW47x4YlBl7PL2XRy8WoJmIOUqmmBH1mZT61W3eReFMMAJsyVxM1O5zcjKzxwZuzcqh/bg9atWbS4CvWAQDUcrDv3QJA0/nT44Mz56Zxa0Q0M0ImDz7f1e4FB4cAYLSYAOi3WpDHzXhfFRG6UPp9t52MLvZ04FLc/oyvniFJjJ+xEIKS7DwWJy70xx7LyqHllQM0V35EmaHAf/A/5VLcXLjcgVr2ZtznK70QPnBMWCQ/7HiPrjePcu+8O0aZ598cz/Y1m8hNzwIgOjSCdx99npTYRNLikql++GnO7PyEdRnLCQ6Sr1PuNoJlb9xsGwTAIzxe8MEtlWQkLECrnkHhEsMo4yWTEbtzmLy7VgBgsg1SWbuP2ypySShfywffH2FOZAyfl1ZxaU8ddeW72Woo8PvberuQVUF+L4Dbo6BKiorlBs1MYsvWkLnzSb441TgKbHcOs7v+U2LCIlmcuJARt4vqox9jtJjQqjVc7Omgy9wHwI1aHalxSbT6mkqSJIZdI7g9CgCWISsAI24XpO3YKJyuEXHw52/Eq1/vF/W/nxCfnTgm1MV6/6N7Ypn4w9gpFI8i/nLYRbe5Tww5h8VV1f7ynUjZXijsTodwK4roNveJhrPNwjo8JIQQYuPeF4W6WC+Stz0kXIpbqIv1Ql42Px2XolCkX+Wv/6GT347KesTtorW7nRBZJi48Cp1mJmbbIC3trbzTeJi6334C4KkDu3jWUMCcyFsI180G4HjraY6c+dGbsd3K4Zbj3mrkvFEh3B6Fjv4ejBYTNqcDlaTCIzwAhGlnsW11ESXZeSSUP8iA3TrqUtGhEby/+QW27K/m8sCVCX9qcsO55muCj+gf4K2iCuxOB2HaWUiSRNVXH14DBViXsZyVt9/NPcmp1JxqmjBYGmtJlGTn8dLaxxl02Njb9CVvN9YgxPX3SXr8PH7988Kkhos03dtpLKn4j/T/AmuCQ3gtv5SQMWb0tIHLDBsov7+Q9YuyAwtWSZJ3YNy3PrDgmpYmPMLDnfFziQ6NCBy4rbeLY2e9g2fFgozAdvWhkw0ALE1KCSy4qbUFIYT/DzJg4AG7lQ6TEZ1GOyW//G+GQKepF1+DBxY8YLeiCCXw4La+TmyOoSl5/wYdwZE3Xpj5awAAAABJRU5ErkJggg=='],
  [358,1199,'iVBORw0KGgoAAAANSUhEUgAAAAwAAAAQCAYAAAAiYZ4HAAABl0lEQVR42o3QvUtbcRTG8a+JIV6XqNikNUnjW6oiSAYVcVBLJ4eigwjFQmkR0VKk/0k3dVARpSpCERHxDYJ0sGZoKVS7VK02KVULiV6DIeT+OE73IqgkD5zhwPlwDgdRupz825cXfT1yfPRTROkiSpfl5QUZGf0gonRZWpqXnt5uEaWLDeDNwFvCW5+ZnJrGTDT2l5mPcwBkMhm+RCIA2FKpFF+/fQdg4dMihqEASKfTHP4+Ih5PsL0TwTAUSinyNU3D7/MRjcWIxxOsbWzytL2NldV1ABoaWzAMRUlJMXa7HRvA61cvrVP6B98RrA/xY3cPwNr4rKMdgDxRuuiXl4SaWrm6SnEzFeUBEucXlAceMzU+xkOPG8yvDL8fEo/XLR6vW7yBR/K8q1NOTw6sr5llgXB4xQKzsxO3Bs2ymetbW5pxOBwA/No/4L5YwOl0UldbA8Dp2f/sACBYXQVAMpnMDVRVVgBYp2UFPm8ZAMVFRbkBl8sFgN/vyw1oWgEANU+C94I8UbqYjYjwJxrjQWkphYXaneAaLubawqAk9xEAAAAASUVORK5CYII=']
 ];
 async function drawApprovedPage3(ctx){
  for(const [x,y,encoded] of approvedPage3){
   const raw=Uint8Array.from(w.atob(encoded),c=>c.charCodeAt(0)),blob=new w.Blob([raw],{type:'image/png'});
   const glyphs=await w.createImageBitmap(blob);try{ctx.drawImage(glyphs,x,y)}finally{glyphs.close()}
  }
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
   reviseHeadings(ctx,g,profile,meta,palette);
   if(profile.cleanFrame){
    const final=ctx.getImageData(g.x,Y,677,1072).data,allowed=new Uint8Array(1072);
    for(const h of profile.cleanFrame.headings)allowed.fill(1,h.y0,h.y1);
    for(let i=0;i<final.length;i++)if(!allowed[Math.floor(i/(677*4))]&&final[i]!==after[i])throw Error('non-heading pixel changed');
   }
   if(profile.approvedReference){
    if(profile.page!==3||pInvalidReference(profile,g))throw Error('approved reference geometry mismatch');
    await drawApprovedPage3(ctx);
   }else{
   ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#171b16';ctx.font='bold 28px serif';ctx.fillText(m.title,g.width/2,51,315);
   ctx.fillStyle='#fff';ctx.font='bold 14px serif';ctx.fillText(m.leftLabel,140*g.width/W,38,58);ctx.fillText(m.leftValue,140*g.width/W,55,58);ctx.fillText(m.rightLabel,585*g.width/W,38,58);ctx.fillText(m.rightValue,585*g.width/W,55,64);
   ctx.fillStyle='#171b16';ctx.font='bold 24px serif';ctx.fillText(m.page,g.width/2,1208,48);
   footerMarks(ctx,g,profile,palette);
   }
   return await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  }finally{im?.close();bg?.close()}
 }
 w.__BASAIR_P228_V4_COMPOSER__=Object.freeze({profileOK,geometry,labels,cleanPaper,cleanFrameOK,compose});
})(window,document);
