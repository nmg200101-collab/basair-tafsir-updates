/* P227: expose the existing P226 reader in the native primary print cards. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P227_ENTRY__)return;
 const id='p227EditionEntry', sel=k=>`[data-v129-print="${k}"],[data-v14-print="${k}"]`;
 let observer=null,pending=false,disposed=false,busy=false,mounts=0,lastError='';
 function findGroup(){
  const originals=Array.from(d.querySelectorAll(sel('original')));
  for(const original of originals){
   let group=original.parentElement;
   for(let depth=0;group&&group!==d.body&&depth<3;depth++,group=group.parentElement){
    const colored=group.querySelector(sel('tajwid'));
    if(colored&&colored!==original){
     if(original.getClientRects().length&&colored.getClientRects().length)return {group,original};
     break;
    }
   }
  }
  return null;
 }
 function message(s){lastError=s;w.alert(s)}
 async function launch(){
  if(busy)return;busy=true;
  const api=w.__BASAIR_P226_READER__;
  try{
   if(!api||typeof api.open!=='function'||typeof api.setOpeningTrial!=='function')throw Error('محرك الطبعة الجديدة غير محمّل. أعد تشغيل التطبيق بعد التحديث.');
   api.setOpeningTrial(true);
   const result=await api.open();
   if(result!==true){api.close?.();throw Error('تعذر فتح الطبعة الجديدة. أوقف التلاوة الحالية وتحقق من تنزيل صفحة المصحف.');}
   lastError='';
  }catch(e){message(String(e?.message||e));}finally{busy=false}
 }
 function ensure(){
  if(disposed||!d.body?.classList.contains('reader-active'))return false;
  if(['h25-hifz','h90-review','h100-teacher'].some(c=>d.body.classList.contains(c)))return false;
  const target=findGroup();if(!target)return false;
  let button=d.getElementById(id);
  if(button?.parentElement===target.group)return true;
  if(button)button.remove();
  button=d.createElement('button');button.id=id;button.type='button';
  button.className=Array.from(target.original.classList).filter(c=>!['on','active','selected','p188PrintSelected'].includes(c)).join(' ');
  button.setAttribute('aria-label','الطبعة الأصلية الجديدة');
  button.style.cssText='min-width:0;white-space:normal;line-height:1.35;';
  const icon=d.createElement('span');icon.textContent='۞';icon.setAttribute('aria-hidden','true');icon.style.cssText='display:block;font-size:22px;line-height:1.3;color:inherit';
  const label=d.createElement('span');label.textContent='الأصلية الجديدة';label.style.display='block';
  button.append(icon,label);button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();launch()});
  target.group.appendChild(button);mounts++;return true;
 }
 function schedule(){if(disposed||pending)return;pending=true;(w.requestAnimationFrame||w.setTimeout)(()=>{pending=false;ensure()});}
 function start(){if(disposed||!d.body)return false;if(!observer){observer=new w.MutationObserver(schedule);observer.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','style','aria-hidden']});d.addEventListener('click',schedule,true);}schedule();return true;}
 function dispose(){disposed=true;observer?.disconnect();observer=null;d.removeEventListener('click',schedule,true);d.getElementById(id)?.remove();}
 w.__BASAIR_P227_ENTRY__=Object.freeze({start,ensure,dispose,status:()=>({mounted:!!d.getElementById(id),mounts,lastError,readerLoaded:!!w.__BASAIR_P226_READER__})});
 if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);
