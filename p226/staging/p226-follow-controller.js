/* P226 audio/reader orchestration. No native coordinator registration. */
(function(root){
 'use strict';
 if(root.__BASAIR_P226_FOLLOW__)return;
 function create({core,makeAudio,eligible=()=>true,onState=()=>{},onError=()=>{}}){
  let epoch=0,active=false,request=null,transition=false;
  const status=()=>({active,transition,request:request?{...request}:null,audio:audio.status()});
  const emit=()=>onState(status());
  function stop(){++epoch;active=false;transition=false;request=null;audio.stop();core.audioEnd();emit();return true}
  function fail(message){if(!active)return false;++epoch;active=false;transition=false;request=null;audio.stop();core.audioEnd(message);emit();onError(message);return false}
  const audio=makeAudio({
   onProgress:(p,s)=>{if(!active)return;if(!eligible()){stop();return}core.audioProgress(s.page,p)},
   onState:()=>{if(active)emit()},
   onError:fail,
   onComplete:async s=>{
    if(!active||s.page!==core.status().page)return;
    if(!eligible()){stop();return}
    const token=epoch;
    if(s.page===604){stop();return}
    transition=true;emit();core.audioEnd();
    try{
     const ok=await core.advance();
     if(token!==epoch||!active)return;
     if(!ok||core.status().page!==s.page+1||!eligible())return fail('تعذر الانتقال إلى الصفحة التالية');
     if(!core.beginAudio())return fail('تعذر بدء متابعة الصفحة');
     transition=false;emit();
     const started=await audio.start({...request,page:s.page+1});
     if(token===epoch&&active&&!started)fail('تعذر تشغيل تسجيل الصفحة التالية');
    }catch(e){if(token===epoch)fail(String(e))}
   }
  });
  async function start(req){
   if(active||!eligible()||core.status().phase!=='ready'||!req||req.repeatMode!=='page')return false;
   const token=++epoch;request={...req};active=true;transition=false;
   if(!core.beginAudio()){active=false;request=null;return false}
   emit();
   try{const ok=await audio.start({...request,page:core.status().page});
    if(token!==epoch||!active)return false;
    if(!ok)return fail('تعذر تشغيل تسجيل الصفحة');
    return true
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
