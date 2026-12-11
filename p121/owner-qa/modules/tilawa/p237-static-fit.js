/* Fit only the verified new edition's ordinary, full-page static reader.
 * Use the real viewport and dock, not the older edition's shell aspect ratio.
 * Stock zoom keeps an inactive viewport wrapper on return to 100%. */
(function(w,d){
 'use strict';
 if(d.getElementById('p237StaticFitStyle'))return;
 const rootScope='html body.reader-active:not(.stableDigital,.b313RasterZoom,.h25-hifz,.h90-review,.h100-teacher,[data-b345-sequence-surface],[data-b313-print-viewport]) #mushafReader.active[data-p228-skin] #pageReading';
 const scope=rootScope+'[data-p237-static-fit]';
 const styles=d.createElement('style');styles.id='p237StaticFitStyle';
 styles.textContent=`
 ${scope}{box-sizing:border-box!important;align-items:flex-start!important;padding:0!important;height:var(--p237-available)!important;min-height:0!important;max-height:none!important;}
 ${scope}>.mushafWrap{
   box-sizing:border-box!important;display:flex!important;margin:0!important;height:var(--p237-available)!important;min-height:0!important;
   max-height:100%!important;padding:0!important;align-items:center!important;justify-content:center!important;
 }
 ${scope} #mushafPage.mushafPage{
   box-sizing:border-box!important;flex:0 0 auto!important;
   width:var(--p237-page-width)!important;height:var(--p237-page-height)!important;
   aspect-ratio:725 / 1234!important;min-width:0!important;min-height:0!important;
   max-width:100%!important;max-height:100%!important;
   border:0!important;border-radius:0!important;padding:0!important;margin:0 auto!important;
 }
 ${scope} #mushafPage>#mushafText.localRasterPage,
 ${scope} #mushafPage>#mushafText.localRasterPage>.localPageStage{
   box-sizing:border-box!important;width:100%!important;height:100%!important;
   min-width:0!important;min-height:0!important;max-width:100%!important;max-height:100%!important;
   padding:0!important;margin:0!important;border:0!important;border-radius:0!important;
   aspect-ratio:725 / 1234!important;transition:none!important;
 }
 ${scope} #mushafPage .localPageStage::before,${scope} #mushafPage .localPageStage::after{
   content:none!important;display:none!important;
 }`;
 (d.head||d.documentElement).append(styles);
 let queued=0,tracked=[],applied=null;
 const own=['--p237-available','--p237-page-width','--p237-page-height'];
 function reset(){
   if(!applied)return;
   applied.removeAttribute('data-p237-static-fit');
   for(const key of own)applied.style.removeProperty(key);
   applied=null;
 }
 function queue(){if(!queued)queued=w.requestAnimationFrame(update)}
 const ro=new w.ResizeObserver(queue);
 function size(n){const r=n?.getBoundingClientRect();return r?.width&&r.height?r:null}
 function update(){
  queued=0;
  const r=d.getElementById('mushafReader'),dock=d.getElementById('mushafDock'),reading=d.getElementById('pageReading'),b=d.body;
  const nodes=[r,reading,dock].filter(Boolean);
  if(nodes.length!==tracked.length||nodes.some((n,i)=>n!==tracked[i])){ro.disconnect();for(const n of nodes)ro.observe(n);tracked=nodes}
  const scale=b?.getAttribute('data-b274-mushaf-scale')||b?.getAttribute('data-b273-mushaf-scale')||'100';
  if(scale!=='100'||!reading||!reading.matches(rootScope)||
     !reading.querySelector(':scope>.mushafWrap>#mushafPage>#mushafText.localRasterPage>.localPageStage>img[data-mushaf-page],:scope>.mushafWrap>#printEditionViewport[data-b313-active="0"]>#mushafPage>#mushafText.localRasterPage>.localPageStage>img[data-mushaf-page]')||
     w.__BASAIR_B345_SEQUENCE__?.state?.running){reset();return}
  const rr=size(reading);if(!rr){reset();return}
  const vv=w.visualViewport, end=vv&&vv.height?Math.min(w.innerHeight,vv.offsetTop+vv.height):w.innerHeight;
  const dr=size(dock),ds=dr&&w.getComputedStyle(dock);
  const visible=ds&&ds.display!=='none'&&ds.visibility==='visible'&&Number(ds.opacity)>0&&dr.right>0&&dr.left<w.innerWidth&&dr.bottom>rr.top&&dr.top>rr.top;
  // The reading box can shrink to its prior child height; never use its previous bottom as a limit.
  const available=Math.min(end,visible?dr.top:Infinity)-rr.top;
  if(!(available>0)){reset();return}
  if(applied!==reading){reset();applied=reading}
  const width=Math.min(rr.width,available*725/1234);
  // Round down to prevent fractional overflow at the exact dock boundary.
  [available,width,width*1234/725].forEach((n,i)=>{
    const value=Math.floor(n*64)/64+'px';if(reading.style.getPropertyValue(own[i])!==value)reading.style.setProperty(own[i],value)
  });
  if(!reading.hasAttribute('data-p237-static-fit'))reading.setAttribute('data-p237-static-fit','');
 }
 new w.MutationObserver(queue).observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:[
  'class','hidden','data-p228-skin','data-b274-mushaf-scale','data-b273-mushaf-scale','data-b345-sequence-surface','data-b313-print-viewport','data-b313-active'
 ]});
 w.addEventListener('resize',queue,{passive:true});
 w.visualViewport?.addEventListener('resize',queue,{passive:true});
 d.addEventListener('transitionend',e=>{if(e.target.id==='mushafDock'||e.target.id==='mushafReader')queue()},true);
 queue();
})(window,document);
