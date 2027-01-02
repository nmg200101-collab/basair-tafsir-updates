/* Basair static print: share the viewport fitting of the new edition, preserving centered proportional Tajwid art and native hit-coordinate space. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P311_STATIC_PRINT_FIT__)return;
 const E=id=>d.getElementById(id);
 const eligible='html body.reader-active:is([data-v144-print="original"],[data-v144-print="tajwid"]):not(.stableDigital,.reader-continuous,.b313RasterZoom,.h25-hifz,.h90-review,.h100-teacher,[data-b345-sequence-surface],[data-b313-print-viewport]) #mushafReader.active:not([data-p228-skin],[data-p233-edition]) #pageReading';
 const q=eligible+'[data-p311-print-fit]';
 const original='html body.reader-active[data-v144-print="original"]:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher) #mushafReader.active:not([data-p228-skin],[data-p233-edition])';
 const transition='html body.reader-active[data-p412-ordinary-transition="1"]:not(.stableDigital,.b313RasterZoom,.h25-hifz,.h90-review,.h100-teacher,[data-b345-sequence-surface],[data-b313-print-viewport]) #mushafReader.active:not([data-p228-skin],[data-p233-edition]) #pageReading #mushafPage.mushafPage';
 const style=d.createElement('style');
 style.id='p311StaticPrintFitStyle';
 style.textContent=`
 ${q}{align-items:flex-start!important}
 ${original} .localPageStage:before,${original} .localPageStage:after{content:none!important;display:none!important}
 ${q}[data-p311-print-fit="original"] #mushafPage>#mushafText.localRasterPage>.localPageStage{
   border:0!important;border-radius:0!important;box-shadow:none!important;padding:0!important
 }
 ${q}[data-p311-print-fit="original"] #mushafPage.mushafPage{background:var(--mushaf-paper,#fffdf5)!important}
 ${q}[data-p311-print-fit="original"] #mushafPage#mushafPage>#mushafText.localRasterPage>.localPageStage>img[data-mushaf-page]{transition:none!important}
 ${q}[data-p311-print-fit="original"] #mushafPage>.localRasterPage>.localPageStage{
   --p311-raster-tone:brightness(var(--b106-page-luminance,1))
 }
 html body.dark.reader-active[data-v144-print="original"]:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher) #mushafReader.active:not([data-p228-skin],[data-p233-edition]) #pageReading[data-p311-print-fit="original"] #mushafPage>.localRasterPage>.localPageStage{
   --p311-raster-tone:invert(.92) hue-rotate(145deg) saturate(.58) brightness(calc(.72 * var(--b106-page-luminance,1))) contrast(1.12)
 }
 html body.dark.reader-active[data-v144-print="original"]:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher) #mushafReader#mushafReader.active:not([data-p228-skin],[data-p233-edition]) #mushafText#mushafText.localRasterPage>.localPageStage>img[data-mushaf-page]{
   filter:invert(.92) hue-rotate(145deg) saturate(.58) brightness(calc(.72 * var(--readerBrightness,1))) contrast(calc(1.12 * var(--readerContrast,1)))!important;
   transition:none!important
 }
 ${q}>.mushafWrap{
   box-sizing:border-box!important;display:flex!important;margin:0!important;
   height:var(--p311-available)!important;min-height:0!important;max-height:100%!important;
   padding:0!important;align-items:center!important;justify-content:center!important
 }
 ${q} #mushafPage.mushafPage{
   box-sizing:border-box!important;flex:0 0 auto!important;
   width:var(--p311-shared-width)!important;height:var(--p311-height)!important;
   aspect-ratio:var(--p427-old-print-ratio,725 / 1234)!important;min-width:0!important;min-height:0!important;
   max-width:100%!important;max-height:100%!important;margin:0 auto!important
 }
 ${q} #mushafPage>#mushafText.localRasterPage,
 ${q} #mushafPage>#mushafText.localRasterPage>.localPageStage{
   box-sizing:border-box!important;width:100%!important;height:100%!important;
   min-width:0!important;min-height:0!important;max-width:100%!important;max-height:100%!important;
   margin:0!important;aspect-ratio:720 / 1280!important;transition:none!important
 }
 ${q}[data-p311-print-fit="original"] #mushafPage>#mushafText.localRasterPage,
 ${q}[data-p311-print-fit="original"] #mushafPage>#mushafText.localRasterPage>.localPageStage{
   aspect-ratio:var(--p427-old-print-ratio)!important
 }
 ${q}[data-p311-print-fit="original"] #mushafPage .localPageStage>img[data-mushaf-page]{
   object-fit:contain!important;object-position:50% 50%!important
 }
 /* During the actual horizontal ordinary-print handoff, keep the existing
    decoded page (including its own hit layer) within the physical viewport.
    P311's own measured marker may transiently reset while the native reader
    changes bounds. The proven edition/page marker is independent of that
    transient fit flag, and this is the same DOM owner, not a clone/snapshot. */
 @media(orientation:landscape){
   ${transition}{position:fixed!important;inset:auto!important;top:50%!important;left:50%!important;transform:translate(-50%,-50%)!important;margin:0!important;box-sizing:border-box!important;height:max(40px,calc(100vh - 96px))!important;height:max(40px,calc(100dvh - 96px))!important;width:calc(max(40px,100vh - 96px) * var(--p412-native-aspect))!important;width:calc(max(40px,100dvh - 96px) * var(--p412-native-aspect))!important;max-height:calc(100dvh - 96px)!important;max-width:calc(100vw - 12px)!important;min-width:0!important;min-height:0!important;aspect-ratio:var(--p412-native-aspect)!important}
   ${transition}>#mushafText.localRasterPage,${transition}>#mushafText.localRasterPage>.localPageStage{width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;max-width:100%!important;max-height:100%!important;margin:0!important;aspect-ratio:var(--p412-native-aspect)!important}
   ${transition} .localPageStage>img[data-mushaf-page]{object-fit:contain!important;object-position:50% 50%!important}
 }
 ${q}[data-p311-print-fit="tajwid"] #mushafPage>#mushafText.localRasterPage{
   justify-content:center!important;align-items:center!important;
   background:var(--mushaf-paper,#fffdf5)!important
 }
 ${q}[data-p311-print-fit="tajwid"] #mushafPage>#mushafText.localRasterPage>.localPageStage{
   width:var(--p311-colored-width)!important;flex:0 0 auto!important
 }
 ${q} #mushafPage>#mushafText .localPageStage.rc18-tajwid-ready>.rc18TajwidRaster{
   /* This legacy image-only zoom cropped artwork against the fixed stage.
      Keep the complete image aligned to its native ornament and hit layer. */
   transform:none!important
 }`;
 (d.head||d.documentElement).append(style);
 const own=['--p311-available','--p311-colored-width','--p311-height','--p311-shared-width','--p427-old-print-ratio','--b313-reading-height'];
 let af=0,node=null,tracked=[],toneImage=null;
 const toneObserver=new w.MutationObserver(()=>syncTone(toneImage));
 const toneValue='var(--p311-raster-tone)';
 function syncTone(im){
   if(!im||im!==toneImage)return;
   if(im.style.getPropertyValue('filter')!==toneValue)im.style.setProperty('filter',toneValue,'important');
 }
 function ownTone(im){
   if(toneImage!==im){
    toneObserver.disconnect();
    if(toneImage?.style.getPropertyValue('filter')===toneValue){
     const value=w.__BASAIR_R106_PAGE_LIGHT__?.get?.()??100;
     toneImage.style.setProperty('filter','brightness('+(value/100).toFixed(2)+')','important');
    }
    toneImage=im;
    if(im)toneObserver.observe(im,{attributes:true,attributeFilter:['style']});
   }
   syncTone(im);
 }
 const box=n=>n?.getBoundingClientRect();
 const ro=new w.ResizeObserver(queue);
 function reset(){
   ownTone(null);if(!node)return;
   node.removeAttribute('data-p311-print-fit');
   for(const k of own)node.style.removeProperty(k);
   node=null;
 }
 function queue(){if(!af)af=w.requestAnimationFrame(update)}
 function update(){
  af=0;
  const b=d.body,r=E('mushafReader'),reading=E('pageReading'),dock=E('mushafDock'),targets=[r,reading,dock].filter(Boolean);
  if(targets.length!==tracked.length||targets.some((t,i)=>t!==tracked[i])){
    ro.disconnect();for(const t of targets)ro.observe(t);tracked=targets
  }
  const scale=w.__BASAIR_B330_ZOOM__?.scale?.()||Number(b?.getAttribute('data-b274-mushaf-scale')||100);
  if(scale!==100||w.__BASAIR_B345_SEQUENCE__?.state?.running||!reading?.matches(eligible)||
     !reading.querySelector(':scope>.mushafWrap>#mushafPage>#mushafText.localRasterPage>.localPageStage>img[data-mushaf-page],:scope>.mushafWrap>#printEditionViewport[data-b313-active="0"]>#mushafPage>#mushafText.localRasterPage>.localPageStage>img[data-mushaf-page]')){reset();return}
  const rr=box(reading),dr=box(dock);
  if(!rr?.width||!rr.height){reset();return}
  const ds=dr&&w.getComputedStyle(dock),vv=w.visualViewport;
  const visibleDock=ds&&ds.display!=='none'&&ds.visibility==='visible'&&Number(ds.opacity)>0&&dr.width&&dr.top>rr.top&&dr.top<rr.bottom+16;
  const end=vv?.height?Math.min(w.innerHeight,vv.offsetTop+vv.height):w.innerHeight;
  const start=Math.max(rr.top,vv?.offsetTop||0);
  let available=Math.min(end,rr.bottom,visibleDock?dr.top:Infinity)-start;
  if(!(available>0)){reset();return}
  const im=reading.querySelector('.localPageStage>img[data-mushaf-page]');
  const page=Number(im?.dataset.mushafPage),mode=b.getAttribute('data-v144-print');
  // The ordinary original uses the actual decoded authored page ratio, not
  // the older hard-coded shell ratio (725/1234). The fill raster and word
  // overlays must share its true physical geometry; otherwise P425 rightly
  // refuses the distorted native portrait and retains the handoff forever.
  // Tajwid/other editions retain their existing authored shell contract.
  const decoded=im?.complete&&im.naturalWidth>0&&im.naturalHeight>0&&page>=1&&page<=604;
  // Exact ordinary portrait: the old landscape --b313-reading-height can
  // temporarily make reading.bottom itself wrong (Kahf p293: 301px).
  // Measure the actual visible dock and viewport, not that stale old box.
  const portraitDock=mode==='original'&&decoded&&w.innerWidth<w.innerHeight&&(!vv||vv.width<vv.height)&&ds?.display!=='none'&&ds?.visibility==='visible'&&Number(ds?.opacity)>0&&dr?.width>0&&dr.top>start+180&&dr.top<end;
  if(node!==reading){reset();node=reading}
  if(portraitDock){
   available=Math.floor(Math.min(end,dr.top)-start-3);
   const val=available+'px';if(reading.style.getPropertyValue('--b313-reading-height')!==val)reading.style.setProperty('--b313-reading-height',val);
  }else reading.style.removeProperty('--b313-reading-height');

  const ratio=(mode==='original'&&decoded)||(page<=2&&page>=1&&im?.naturalWidth&&im?.naturalHeight)?im.naturalWidth/im.naturalHeight:725/1234;
  const usableWidth=Math.min(w.innerWidth,vv?.width||w.innerWidth,r.clientWidth||rr.width);
  let fw=Math.min(usableWidth,available*ratio),fh=fw/ratio;
  if(mode==='original'&&decoded){
   // The source image and normalized hit-layer inhabit the inside of the
   // bordered page shell. Fit that inner box to the exact source ratio,
   // then include the measured border/padding in the outer dimensions.
   const shell=E('mushafPage'),cs=shell&&w.getComputedStyle(shell),px=k=>parseFloat(cs?.[k])||0;
   const ix=px('borderLeftWidth')+px('borderRightWidth')+px('paddingLeft')+px('paddingRight');
   const iy=px('borderTopWidth')+px('borderBottomWidth')+px('paddingTop')+px('paddingBottom');
   // R105: intentional safe margin only for the ordinary original portrait.
   // The art and native hit layer remain exactly proportional, centered in
   // the full reading box; no source pixels are removed. Native zoom/follow
   // own their own geometry above, and landscape/tajwid are unchanged.
   const upright=w.innerWidth<w.innerHeight&&(!vv||vv.width<vv.height);
   const inset=upright?Math.max(6,Math.min(10,Math.round(usableWidth*.024))):0;
   const iw=Math.min(usableWidth-ix-inset*2,(available-iy-inset*2)*ratio);
   if(!(iw>0)){reset();return}
   fw=iw+ix;fh=iw/ratio+iy;
  }
  const sh=fh-4;
  if(!(sh>0)){reset();return}
  if(node!==reading){reset();node=reading}
  reading.style.setProperty('--p427-old-print-ratio',String(ratio));
  [available,sh*720/1280+4,fh,fw].forEach((n,i)=>{
   const val=Math.floor(n*64)/64+'px';
   if(reading.style.getPropertyValue(own[i])!==val)reading.style.setProperty(own[i],val)
  });
  if(reading.getAttribute('data-p311-print-fit')!==mode)reading.setAttribute('data-p311-print-fit',mode);
  ownTone(mode==='original'&&decoded?im:null);
 }
 const mo=new w.MutationObserver(events=>{
   const r=E('mushafReader'),reading=E('pageReading');
   if(events.some(e=>e.type==='attributes'?(e.target===d.body||e.target===r||e.target===reading||e.target===E('mushafDock')||e.target===E('printEditionViewport')):
       e.target===reading||e.target===E('mushafText')))queue()
 });
 mo.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:[
  'class','hidden','data-v144-print','data-p228-skin','data-p233-edition',
  'data-b274-mushaf-scale','data-b345-sequence-surface','data-b313-print-viewport','data-b313-active'
 ]});
 // A decoded original can become available after its initial shell fit;
 // one real image load is sufficient to re-evaluate geometry without polling.
 d.addEventListener('load',e=>{if(d.body?.getAttribute('data-v144-print')==='original'&&e.target?.matches?.('#mushafReader .localPageStage>img[data-mushaf-page]'))queue()},true);
 w.addEventListener('resize',queue,{passive:true});
 w.visualViewport?.addEventListener('resize',queue,{passive:true});
 w.__BASAIR_P311_STATIC_PRINT_FIT__=Object.freeze({active:()=>!!node,refresh:queue,refreshNow:()=>{if(af)w.cancelAnimationFrame(af);af=0;update()}});
 queue();
})(window,document);
