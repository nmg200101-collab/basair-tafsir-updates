/* A static, decoded raster is authoritative when normal print follow starts.
 * Do not promote a warmed neighbor or a hidden digital host to the open page. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P375_START_PAGE__)return;
 const stats={checked:0,reconciled:0};
 const E=id=>d.getElementById(id);
 const buttons='#sequenceAudio,#sequenceAudioV10,#sequenceAudioV178,#sequenceAudioB336,#sequenceAudioB337,#sequenceAudioB338,#sequenceAudioB339,#sequenceAudioB340,#sequenceAudioB345,[data-b336-sequence="audio"],[data-b337-sequence="audio"],[data-b338-sequence="audio"],[data-b339-sequence="audio"],[data-b340-sequence="audio"],[data-b345-sequence="audio"]';
 function sync(e){
  const b=e.target?.closest?.(buttons),r=E('mushafReader'),input=E('readerPageInput'),s=w.__BASAIR_B345_SEQUENCE__?.state;
  if(!b||b.disabled||e.type==='keydown'&&!['Enter',' '].includes(e.key)||!input||!s||s.running||s.surfaceBusy||
    !r?.classList.contains('active')||!d.body.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)')||
    w.__BASAIR_PRINT_FOLLOW_100__?.active?.()!==true||
    w.__BASAIR_PRINT_FOLLOW_100__?.edition?.()!=='original'||w.__BASAIR_PRINT_FOLLOW_100__?.frozenActive?.())return;
  const reading=E('pageReading'),image=reading?.querySelector('#mushafText.localRasterPage .localPageStage > img[data-mushaf-page]');
  const p=Number(image?.dataset.mushafPage);
  if(!image?.complete||image.naturalWidth<100||!Number.isInteger(p)||p<1||p>604||
    image.parentElement.querySelector('.pageDownloadPlaceholder'))return;
  // A New Original overlay can cover the stock raster but has the same
  // static page identity. Never use its hidden neighboring preloads.
  const face=image.parentElement.querySelector(':scope>.p228V4NativeSurface,:scope>.p234VerifiedPage:not(.p234VerifiedTrim)')||image;
  if(!face.complete||face.naturalWidth<100||!face.checkVisibility({visibilityProperty:true,opacityProperty:true}))return;
  const v=r.getBoundingClientRect(),q=face.getBoundingClientRect();
  if(q.width<100||q.height<100||Math.min(v.bottom,q.bottom)-Math.max(v.top,q.top)<Math.min(v.height,q.height)*.65)return;
  stats.checked++;
  const old=Number(w.currentPage)||0;
  if(Number(input.value)!==p||old&&old!==p){
   input.value=String(p);if(old&&old!==p)w.currentPage=p;stats.reconciled++;
  }
 }
 for(const type of ['pointerdown','touchstart','keydown'])w.addEventListener(type,sync,{capture:true,passive:true});
 w.__BASAIR_P375_START_PAGE__=Object.freeze({status:()=>({...stats})});
})(window,document);
