/* BASAIR P370 — all page-time controls feed the same follow clock. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P370_PAGE_TIME__)return;
 const ids=['sequenceSpeedV10','v180ReaderSpeed','pageSpeed','overlayPageSpeed'];
 const E=id=>d.getElementById(id);
 function matchingOption(el,value){
  return el&&Array.from(el.options||[]).find(o=>o.value!==''&&Number(o.value)===value);
 }
 function chosen(e){
  const source=e.target;
  if(!ids.includes(source?.id)||source.tagName!=='SELECT'||!source.value)return;
  const rate=Number(source.value), master=E(ids[0]);
  if(!Number.isFinite(rate)||rate<=0||!matchingOption(master,rate))return;
  const canonical=matchingOption(master,rate).value;
  for(const id of ids){
   const el=E(id),opt=matchingOption(el,rate);
   if(opt&&el.value!==opt.value)el.value=opt.value;
  }
  try{w.localStorage.setItem('v170Speed',canonical)}catch(_){}
 }
 for(const type of ['input','change'])d.addEventListener(type,chosen,true);
 w.__BASAIR_P370_PAGE_TIME__=Object.freeze({installed:true});
})(window,document);
