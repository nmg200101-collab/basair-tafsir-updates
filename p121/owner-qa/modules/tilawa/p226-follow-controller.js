/* P226 audio/reader orchestration. No native coordinator registration. */
(function(root){
 'use strict';
 if(root.__BASAIR_P226_FOLLOW__)return;
 function create({core,makeAudio,exact=null,eligible=()=>true,onState=()=>{},onError=()=>{}}){
  let epoch=0,active=false,request=null,transition=false,target=null,round=1;
  const status=()=>({active,transition,request:request?{...request}:null,target:target?{...target}:null,round,audio:audio.status()});
  const emit=()=>onState(status());
  function stop(){++epoch;active=false;transition=false;request=target=null;audio.stop();core.audioEnd();emit();return true}
  function fail(message){if(!active)return false;++epoch;active=false;transition=false;request=target=null;audio.stop();core.audioEnd(message);emit();onError(message);return false}
  const audio=makeAudio({
   onProgress:(p,s)=>{if(!active)return;if(!eligible()){stop();return}core.audioProgress(s.page,p,request.repeatMode==='page')},
   onState:()=>{if(active)emit()},
   onError:fail,
   onComplete:async s=>{
    if(!active||s.page!==core.status().page)return;
    if(!eligible()){stop();return}
    const token=epoch,scope=request.repeatMode;
    if(scope==='ayah'){stop();return}
    let next=null,p=s.page+1;
    if(scope==='surah'){
     next=exact.next(target);
     if(!next){
      if(request.repeatCount!==Infinity&&round>=request.repeatCount){stop();return}
      next=exact.target(target.s,1);round++;
     }
     if(!next)return fail('تعذر تحديد الآية التالية');
     p=next.page;
    }else if(s.page===604){stop();return}
    transition=true;emit();core.audioEnd();
    try{
     const ok=p===core.status().page?true:scope==='page'?await core.advance():await core.open(p);
     if(token!==epoch||!active)return;
     if(!ok||core.status().page!==p||!eligible())return fail('تعذر الانتقال إلى الصفحة المطلوبة');
     if(!core.beginAudio())return fail('تعذر بدء المتابعة');
     target=next;if(target)core.audioFocus(target);
     transition=false;emit();await play(token);
    }catch(e){if(token===epoch)fail(String(e))}
   }
  });
  async function play(token){
   const scope=request.repeatMode;
   const req={...request,page:core.status().page,repeatMode:scope==='page'?'page':'ayah',target:target?{...target}:undefined,repeatCount:scope==='surah'?1:request.repeatCount};
   const ok=await audio.start(req);
   if(token!==epoch||!active)return false;
   if(!ok)return fail('تعذر تشغيل التسجيل المطلوب');
   return true;
  }
  async function start(req){
   if(active||!eligible()||core.status().phase!=='ready'||!req||!['page','ayah','surah'].includes(req.repeatMode)||![1,2,3,5,Infinity].includes(req.repeatCount)||!Number.isFinite(req.rate)||req.rate<.75||req.rate>1.75)return false;
   let first=null;
   if(req.repeatMode!=='page'){
    if(!exact?.supports(req.reciter))return false;
    first=exact.target(Number(req.surah),req.repeatMode==='surah'?1:Number(req.ayah));
    if(!first)return false;
   }
   const token=++epoch;request={...req};target=first;round=1;active=true;transition=!!first&&first.page!==core.status().page;emit();
   try{
    if(transition){const ok=await core.open(first.page);if(token!==epoch||!active)return false;if(!ok||!eligible())return fail('تعذر فتح صفحة الآية')}
    if(!core.beginAudio())return fail('تعذر بدء المتابعة');
    if(target)core.audioFocus(target);
    transition=false;emit();return await play(token)
   }catch(e){return token===epoch?fail(String(e)):false}
  }
  function pause(){if(!active||transition||!audio.pause())return false;const ok=core.audioPause();if(!ok)stop();emit();return ok}
  async function resume(){if(!active||transition||!eligible())return false;const token=epoch;
   if(!core.audioResume())return false;
   const ok=await audio.resume();
   if(token!==epoch||!active)return false;
   if(!ok)return fail('تعذر استئناف الصوت');
   emit();return true
  }
  return Object.freeze({start,pause,resume,stop,status,guard:()=>{if(active&&!eligible())stop();return active}})
 }
 root.__BASAIR_P226_FOLLOW__=Object.freeze({create});
})(typeof window!=='undefined'?window:globalThis);
