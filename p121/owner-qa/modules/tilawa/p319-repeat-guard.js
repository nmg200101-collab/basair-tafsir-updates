/* P319: do not silently start ordinary page audio when selected repeat is incompatible. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P319_REPEAT_GUARD__)return;
 const E=id=>d.getElementById(id),root='sequenceSheetV10',id='p319RepeatNotice';
 let last='',disabled=new Set();
 function message(){
  const b=d.body,c=w.__BASAIR_B345_SEQUENCE__;
  if(!b?.classList.contains('reader-active')||['h25-hifz','h90-review','h100-teacher'].some(x=>b.classList.contains(x))||c?.state?.running)return '';
  const mode=E('sequenceRepeatModeR107')?.value,k=E('sequenceReciterV17')?.value;
  if(mode!=='ayah'&&mode!=='surah')return '';
  if(k==='arkani'||k==='minshawy_teacher')return 'تكرار الآية أو السورة غير متاح لهذا القارئ. اختر «الصفحة الحالية» أو قارئًا آخر.';
  if(mode==='surah'){
   const s=Number(w.selectedSurah),first=Number(w.LOCAL_QURAN?.[s-1]?.ayahs?.[0]?.g);
   const shown=Number(E('readerPageInput')?.value||w.currentPage);
   let start=Number(w.pageForGlobal?.(first));
   if(first>0&&!(start>=1&&start<=604)&&Array.isArray(w.BASAIR_PAGE_RANGES)){
    const i=w.BASAIR_PAGE_RANGES.findIndex(row=>Number(row?.[0])<=first&&Number(row?.[1])>=first);
    start=i+1
   }
   if(first>0&&start>=1&&start<=604&&shown>=1&&shown<=604&&shown!==start)return 'لتكرار السورة كاملة، افتح صفحتها الأولى ثم ابدأ التلاوة.';
  }
  return '';
 }
 function update(){
  const box=E(root);
  if(!box)return;
  const text=message();
  for(const b of [...disabled])if(!text||!box.contains(b)){b.disabled=false;b.removeAttribute('data-p319-repeat-block');disabled.delete(b)}
  let n=E(id);
  if(text){
   const buttons=box.querySelectorAll('#sequenceAudioV10,#sequenceAudioV178,[data-b345-sequence="audio"]');
   for(const b of buttons){
    if(!b.disabled){b.disabled=true;b.dataset.p319RepeatBlock='1';disabled.add(b)}
   }
   if(!n){
    n=d.createElement('p');n.id=id;n.setAttribute('role','status');
    n.style.cssText='padding:7px 9px;margin:4px 0;color:var(--ink,#24332b);background:#f6edd5;border-radius:8px;line-height:1.55;font-size:.78rem';
    (buttons[0]?.parentElement||box.querySelector('.sequencePanelV10'))?.insertAdjacentElement('afterend',n)
   }
   if(n.textContent!==text)n.textContent=text
  }else n?.remove();
  last=text
 }
 const style=d.createElement('style');style.textContent='#sequenceSheetV10 [data-p319-repeat-block]{pointer-events:none!important;opacity:.58!important}';d.head.append(style);
 d.addEventListener('change',e=>{if(e.target?.closest?.('#'+root))update()},true);
 for(const type of ['click','touchend','pointerup'])d.addEventListener(type,e=>{
  if(e.target?.closest?.('#dockSequence,#playSeq,#sequenceMainBtn,#'+root))w.setTimeout(update,0)
 },true);
 const zone=E(root);
 if(zone)new MutationObserver(update).observe(zone,{attributes:true,attributeFilter:['aria-hidden','class']});
 w.__BASAIR_P319_REPEAT_GUARD__=Object.freeze({update,status:()=>({blocked:!!last,message:last,buttons:disabled.size})});
 update()
})(window,document);
