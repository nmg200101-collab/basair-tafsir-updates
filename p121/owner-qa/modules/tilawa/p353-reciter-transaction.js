/* Keep the active reader and verse until the replacement source is ready. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P353_RECITER__)return;
const E=id=>d.getElementById(id),ctl=()=>w.__BASAIR_B345_SEQUENCE__;
const special=k=>k==='arkani'||k==='minshawy_teacher';
let seq=0, job=null, runningKey='', last=null, resumeHook=null, hintTimer=0;
const pref=()=>{try{return localStorage.getItem('v170Reciter')||''}catch(_){return ''}};
function note(text){
 const host=E('mushafReader');if(!host?.classList.contains('active'))return;
 let n=E('p353ReciterStatus');if(!n){n=d.createElement('div');n.id='p353ReciterStatus';n.setAttribute('role','status');
  n.style.cssText='position:fixed;inset:auto 14px max(84px,env(safe-area-inset-bottom)) 14px;z-index:2147481200;background:#174e43;color:#fff;padding:10px 14px;border-radius:10px;text-align:center;pointer-events:none;direction:rtl';d.body.append(n)}
 n.textContent=text;clearTimeout(hintTimer);hintTimer=setTimeout(()=>n.remove(),3800)
}
function showKey(k,persist){
 const p=E('sequenceReciterV17'),q=E('v180ReaderReciter');
 for(const n of [p,q])if(n&&[...n.options].some(x=>x.value===k))n.value=k;
 if(persist)try{localStorage.setItem('v170Reciter',k)}catch(_){}
}
function valid(q){
 const s=ctl()?.state;
 return job===q&&q.id===seq&&s===q.s&&s.running&&s.mode==='audio'&&s.generation===q.gen&&s.page===q.page&&E('tilawaAudio')===q.m
}
function same(x,y){return x&&y&&x.s===y.s&&x.a===y.a}
function target(s,m,old){
 const page=+s.page,span=w.BASAIR_PAGE_RANGES?.[page-1],p=E('sequenceReciterV17');
 if(!span||+s.audioPage!==page||m.seeking||m.ended||s.audioEnding)return null;
 let t;
 if(s.exactAyahAudio&&+s.exactAyahPage===page)t={s:s.exactAyahSurah,a:s.exactAyah};
 else if(s.specialReciter)t=w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample({s,a:m,p:page});
 else if(old==='maher'){
   const previous=p.value;
   try{p.value=old;t=w.__BASAIR_P259_CLOCK__?.target(s,m)}finally{p.value=previous}
 }
 if(!Number.isInteger(+t?.s)||!Number.isInteger(+t?.a))return null;
 const g=+(w.LOCAL_QURAN||w.Q)?.[t.s-1]?.ayahs?.[t.a-1]?.g;
 return Number.isInteger(g)&&g>=span[0]&&g<=span[1]?{s:+t.s,a:+t.a}:null
}
function probe(url,q){
 return new Promise(resolve=>{
  if(!url||!valid(q)){resolve(false);return}
  const a=d.createElement('audio');let done=false;
  const finish=ok=>{
   if(done)return;done=true;clearTimeout(timeout);
   a.removeEventListener('loadeddata',check);a.removeEventListener('canplay',check);a.removeEventListener('error',bad);
   try{a.removeAttribute('src');a.load()}catch(_){}
   resolve(ok)
  };
  const check=()=>finish(a.readyState>=2&&Number.isFinite(a.duration)&&a.duration>0);
  const bad=()=>finish(false), timeout=setTimeout(bad,2600);
  a.addEventListener('loadeddata',check);a.addEventListener('canplay',check);a.addEventListener('error',bad);
  a.preload='auto';a.src=url;try{a.load()}catch(_){bad()}
 })
}
function clean(q){
 if(resumeHook?.q!==q)return;
 const {m,play,own,wrapper}=resumeHook;resumeHook=null;
 if(m.play===wrapper){if(own)Object.defineProperty(m,'play',own);else delete m.play}
 return play
}
async function preflight(q){
 const p=E('sequenceReciterV17'),{t,next,page}=q,c=ctl(),sp=w.__BASAIR_SPECIAL_RECITER_R62__;
 if(next==='minshawy_teacher'){
  const tpage=await sp?.teacherPage?.(page);
  return !!tpage?.items?.some(x=>+x.s===t.s&&+x.a===t.a)&&await probe(tpage.url,q)
 }
 if(next==='arkani'){
  await sp?.arkaniResolveRead?.();
  const timing=await sp?.arkaniTiming?.(t.s);
  return Number.isFinite(Number(timing?.[t.a]?.start))&&await probe(sp?.arkaniTrackUrl?.(t.s),q)
 }
 const prepared=p.value;let urls;
 try{p.value=next;urls=c?._test?.exactAyahUrls?.(t.s,t.a)}
 finally{p.value=prepared}
 const tests=[...new Set(urls||[])].filter(u=>/^https:\/\/(?:www\.)?everyayah\.com\/data\//.test(u)).slice(0,4);
 if(!tests.length)return false;
 return new Promise(resolve=>{
  let left=tests.length;for(const url of tests)probe(url,q).then(ok=>{if(ok)resolve(true);else if(--left===0)resolve(false)})
 })
}
function handoff(q){
 if(!valid(q)||q.s.paused||!same(q.t,target(q.s,q.m,q.old)))return Promise.resolve(false);
 clean(q);q.committing=true;
 const s=q.s,m=q.m,c=ctl(),{t,page,next}=q,oldSource=m.currentSrc||m.src;
 let confirm,finish;
 const result=new Promise(resolve=>{
   finish=ok=>{clearTimeout(timeout);m.removeEventListener('playing',confirm);resolve(ok)};
   confirm=()=>{
    if(!valid(q)){finish(false);return}
    if((m.currentSrc||m.src)!==oldSource&&
       (special(next)?s.specialReciter===next:s.exactAyahAudio&&+s.exactAyah===t.a&&+s.exactAyahSurah===t.s)){
      runningKey=next;last={state:'playing',from:q.old,to:next,page,...t};finish(true)
    }
   };
   const timeout=setTimeout(()=>finish(false),8000);
   m.addEventListener('playing',confirm)
 });
 try{
   showKey(next,true);m.pause();
   if(s.specialReciter!==next){
    s.specialReciter='';s.specialPlan=null;s.specialTeacherPage=null;s.specialTeacherIndex=-1;
    s.specialSegmentIndex=0;s.specialTransition=false;s.specialPrimePromise=null;
   }
   s.rasterTimedFollow=false;s.p342Motion=null;s.manualHoldPage=page;s.manualHoldUntil=performance.now()+550;
   if(c?._test?.startExactAyahAudio?.(t.s,t.a,page,s.progress)!==true)finish(false);
 }catch(_){finish(false)}
 return result.then(ok=>{
   q.committing=false;
   if(!ok&&job===q&&s.generation===q.gen){showKey(q.old,true);note('تعذّر تشغيل القارئ الجديد.');last={state:'handoff-failed',page,...t}}
   return ok
 })
}
function onResume(q){
 const m=q.m,play=m.play,own=Object.getOwnPropertyDescriptor(m,'play');
 if(own&&!own.configurable){note('استأنف التلاوة أولًا ثم بدّل القارئ.');return}
 if(typeof play!=='function')return;
 const wrapper=function(){
   const go=valid(q)&&!q.s.paused&&same(q.t,target(q.s,m,q.old));
   clean(q);
   if(!go)return play.apply(m,arguments);
   return handoff(q).then(ok=>{if(!ok)throw Error('reciter handoff failed')})
 };
 Object.defineProperty(m,'play',{configurable:true,writable:true,value:wrapper});resumeHook={m,play,own,wrapper,q};
 last={state:'queued',page:q.page,...q.t};note('سيبدأ القارئ الجديد من نفس الآية عند الاستئناف.')
}
function onChoose(e){
 const el=e.target;
 if(!['sequenceReciterV17','v180ReaderReciter'].includes(el?.id))return;
 const p=E('sequenceReciterV17'),m=E('tilawaAudio'),s=ctl()?.state;
 if(!p||!m)return;
 if(!s?.running||s.mode!=='audio'){if(job)clean(job);job=null;runningKey='';return}
 const next=el.value,old=runningKey||s.specialReciter||pref();
 if(!old||![...p.options].some(x=>x.value===next))return;
 if(job?.committing&&valid(job)){e.stopImmediatePropagation();showKey(job.next,true);note('انتظر حتى يبدأ صوت القارئ الجديد.');return}
 if(job)clean(job);
 seq++;job=null;
 e.stopImmediatePropagation();showKey(old,true);
 if(old===next)return;
 const t=target(s,m,old);
 if(s.surfaceBusy||s.audioEnding){note('انتظر حتى يستقر الصوت ثم اختر القارئ.');return}
 if(!t||typeof ctl()?._test?.startExactAyahAudio!=='function'){note('حدّد آيةً ثم أعد اختيار القارئ.');last={state:'unknown-verse',page:s.page};return}
 if(special(next)&&ctl()._test?.b107RepeatState?.().mode!=='page'){note('أوقف تكرار الآية أو السورة قبل اختيار هذا القارئ.');return}
 const q=job={id:seq,s,gen:s.generation,page:s.page,t,next,old,m};
 last={state:'checking',page:q.page,...t};note('جارٍ تجهيز صوت القارئ الجديد…');
 let check;
 Promise.race([preflight(q),new Promise(r=>{check=setTimeout(()=>r(false),5500)})]).catch(()=>false).then(ready=>{
  clearTimeout(check);
  if(!valid(q))return;
  if(!ready){last={state:'unavailable',page:q.page,...t};job=null;note('تعذّر تحميل صوت القارئ الجديد. بقي القارئ الحالي.');return}
  if(!same(q.t,target(s,m,old))){last={state:'verse-changed',page:q.page};job=null;note('انتقلت التلاوة إلى آية جديدة. أعد اختيار القارئ للبدء منها.');return}
  if(s.paused)onResume(q);else handoff(q);
 })
}
d.addEventListener('change',onChoose,true);
d.addEventListener('playing',e=>{
 if(e.target?.id==='tilawaAudio'&&ctl()?.state?.running)runningKey=E('sequenceReciterV17')?.value||pref();
},true);
w.addEventListener('pagehide',()=>{if(job)clean(job);job=null;clearTimeout(hintTimer)});
w.__BASAIR_P353_RECITER__=Object.freeze({status:()=>last&&{...last}});
})(window,document);
