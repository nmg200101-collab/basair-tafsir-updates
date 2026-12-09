/* P314 external Tilawa index. Only controls in the home/external index:
 * one deliberate selection goes directly to the native selected destination;
 * never navigate through an intermediate reader page or the saved position.
 */
(function(w,d){
 'use strict';
 if(d.currentScript?.dataset.basairP121!=='tilawa'||w.__BASAIR_P314_EXTERNAL_INDEX__)return;
 const ids={page:'v137PageInput',surah:'v137SurahSelect',ayah:'v137AyahInput',quick:'v137IndexOpen',legacy:'pageJumpInput',legacyOpen:'pageJumpBtn'};
 const E=id=>d.getElementById(id);
 const stats={page:0,surah:0,rejected:0,last:null};
 let mode='surah',configured=false, gridPending=false;
 function int(raw,limit){
  const plain=String(raw??'').replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/[٠-٩۰-۹]/g,c=>{
   const code=c.charCodeAt(0);return String(code-(code>=1776?1776:1632));
  });
  const n=/^[0-9]{1,3}$/.test(plain)?Number(plain):0;
  return n>=1&&n<=limit?n:0;
 }
 function view(){return E('tilawaIndex')}
 function active(target){const h=view();return h?.classList.contains('active')&&h.contains(target)}
 function toText(input){
  if(!input||input.dataset.p314Numeric==='1')return;
  const prior=input.value;
  input.type='text';input.inputMode='numeric';input.autocomplete='off';input.spellcheck=false;input.maxLength=12;
  input.value=prior;input.dataset.p314Numeric='1';
 }
 function init(){
  if(!E(ids.page)?.readOnly)toText(E(ids.page));
  toText(E(ids.ayah));toText(E(ids.legacy));
  configured=!!E(ids.quick);
 }
 function fail(input,msg){
  stats.rejected++;
  input?.setCustomValidity?.(msg);input?.reportValidity?.();
  if(typeof w.toast==='function')w.toast(msg);
 }
 function directPage(n){
  const core=w.__BASAIR_TILAWA_B265_POLISH__;
  const g=core?.currentGoal?.()||'tilawa';
  const a=Array.isArray(w.LOCAL_PAGE_RANGES)?Number(w.LOCAL_PAGE_RANGES[n-1]?.[0]):0;
  const q=w.LOCAL_QURAN||w.Q||[];
  const row=a&&q.find(r=>a>=r.ayahs?.[0]?.g&&a<=r.ayahs?.at(-1)?.g);
  const focus=row?{surah:Number(row.n),ayah:a-Number(row.ayahs[0].g)+1}:undefined;
  w.__BASAIR_READING_GOAL__=g;
  if(focus?.surah)core?.savePosition?.(g,{s:focus.surah,a:focus.ayah,p:n});
  stats.page++;stats.last={page:n};mode='surah';
  w.openPage(n,focus);
 }
 function page(input){
  const n=int(input?.value,604);
  if(!n){fail(input,'أدخل رقم صفحة صحيحًا من ١ إلى ٦٠٤');return}
  if(typeof w.openPage!=='function')return;
  directPage(n);
 }
 function surah(){
  const select=E(ids.surah),ayah=E(ids.ayah);
  const s=int(select?.value,114);
  if(!s){fail(select,'اختر سورة من الفهرس');return}
  const catalog=w.LOCAL_QURAN||w.Q;
  const row=catalog?.[s-1];
  const max=Number(row?.count||row?.ayahs?.length||ayah?.max)||286;
  const n=int(ayah?.value,Math.min(286,max));
  if(!n){fail(ayah,'أدخل رقم آية صحيحًا في السورة المختارة');return}
  if(typeof w.openMushafFromSurah!=='function')return;
  const readingGoal=w.__BASAIR_TILAWA_STEP137__?.currentGoal?.();
  if(readingGoal)w.__BASAIR_READING_GOAL__=readingGoal;
  stats.surah++;stats.last={surah:s,ayah:n};w.openMushafFromSurah(s,n);
 }
 function editing(e){
  const x=e.target;if(!active(x)||![ids.page,ids.legacy,ids.ayah,ids.surah].includes(x.id))return;
  x.setCustomValidity?.('');
  if(x.id===ids.surah&&e.type==='change'){
   const ayah=E(ids.ayah);if(ayah){ayah.value='1';ayah.setCustomValidity?.('')}
   mode='surah';
  }else if(x.id===ids.ayah||x.id===ids.page)mode=x.id===ids.page?'page':'surah';
 }
 function stop(e){e.preventDefault();e.stopImmediatePropagation()}
 function click(e){
  const b=e.target?.closest?.('button');if(!b)return;
  const panel=b.closest('#v135ToolPanel[data-b265-panel="pages"]');
  if(panel&&view()?.classList.contains('active')&&typeof w.openPage==='function'){
   const n=int(b.dataset.b265Page,604),close=panel.querySelector('[data-b265-close]');
   if(n&&close){
    stop(e);if(gridPending)return;gridPending=true;
    let timer,obs;
    const finish=()=>{
     if(!panel.classList.contains('hidden'))return;
     obs.disconnect();w.clearTimeout(timer);gridPending=false;
     if(!E('mushafReader')?.classList.contains('active'))directPage(n);
    };
    obs=new MutationObserver(finish);obs.observe(panel,{attributes:true,attributeFilter:['class']});
    timer=w.setTimeout(()=>{obs.disconnect();gridPending=false},800);
    close.click();finish();return;
   }
  }
  if(!active(b))return;
  if(b.id===ids.quick&&typeof w.openPage==='function'&&typeof w.openMushafFromSurah==='function'){
   stop(e);if(mode==='page')page(E(ids.page));else surah();return
  }
  if(b.id===ids.legacyOpen&&typeof w.openPage==='function'){stop(e);page(E(ids.legacy))}
  // Native one-tap surah/page cards already use the direct route and remain
  // native, including search-result cards and accessibility click handling.
 }
 function key(e){
  const x=e.target;
  if(e.key!=='Enter'||e.isComposing||e.repeat||!active(x))return;
  if(!x.readOnly&&[ids.page,ids.legacy].includes(x.id)&&typeof w.openPage==='function'){stop(e);page(x)}
  else if(x.id===ids.ayah&&typeof w.openMushafFromSurah==='function'){stop(e);surah()}
 }
 w.addEventListener('input',editing,true);w.addEventListener('change',editing,true);
 w.addEventListener('click',click,true);w.addEventListener('keydown',key,true);
 init();if(!configured)d.addEventListener('DOMContentLoaded',init,{once:true});
 w.__BASAIR_P314_EXTERNAL_INDEX__=Object.freeze({status:()=>({...stats,mode,configured})});
})(window,document);
