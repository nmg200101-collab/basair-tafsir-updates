/* P466 scope: static printed pages 1–2 only. The original source aspect,
 * native page positioning, hit boxes and option/zoom ownership are untouched. */
(function(w,d){
'use strict';
if(d.currentScript?.dataset.basairP121!=='tilawa'||w.__BASAIR_P466_MATTE__)return;
const E=id=>d.getElementById(id);let node=null,raf=0;
function clear(){if(node){node.removeAttribute('data-p466-opening-matte');node=null}}
function update(){
 raf=0;const reader=E('mushafReader'),reading=E('pageReading'),b=d.body;
 const page=Number(reading?.querySelector('.localPageStage>img[data-mushaf-page]')?.dataset.mushafPage);
 const scale=w.__BASAIR_B330_ZOOM__?.scale?.()??Number(b?.getAttribute('data-b274-mushaf-scale')||100);
 const staticPrint=reader?.classList.contains('active')&&b?.classList.contains('reader-active')&&reading?.querySelector('.localPageStage>img[data-mushaf-page]')&&
 !b.matches('.stableDigital,.reader-continuous,.b313RasterZoom,.h25-hifz,.h90-review,.h100-teacher')&&scale===100&&
 !w.__BASAIR_B345_SEQUENCE__?.state?.running&&!w.__BASAIR_P213_FOLLOW__?.status()&&!w.__BASAIR_P412_SPREAD__?.status?.().visible;
 if(!staticPrint||(page!==1&&page!==2)){clear();return}
 if(node!==reading){clear();node=reading}
 if(node.getAttribute('data-p466-opening-matte')!==String(page))node.setAttribute('data-p466-opening-matte',String(page));
}
function schedule(){if(!raf)raf=w.requestAnimationFrame(update)}
function start(){
 const relevant='#mushafReader,#pageReading,#mushafPage,#mushafText,.localPageStage,img[data-mushaf-page]';
 new MutationObserver(rows=>{
  if(rows.some(r=>r.type==='attributes'?(r.target===d.body||r.target.matches?.(relevant)):r.target.matches?.(relevant)||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.(relevant)||n.querySelector?.(relevant)))))schedule()
 }).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-mushaf-page','data-p228-skin','data-p233-edition','data-b274-mushaf-scale','data-b313-active','hidden']});
 w.addEventListener('resize',schedule,{passive:true});w.visualViewport?.addEventListener('resize',schedule,{passive:true});d.addEventListener('visibilitychange',schedule);schedule()
}
w.__BASAIR_P466_MATTE__=Object.freeze({version:466,status:()=>({page:Number(node?.getAttribute('data-p466-opening-matte'))||0}),refresh:schedule});
if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true})
})(window,document);
