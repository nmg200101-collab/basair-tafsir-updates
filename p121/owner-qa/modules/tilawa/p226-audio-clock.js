/* P226 private media clock. Actual recording time, no native playback writes. */
(function(root){
 'use strict';
 if(root.__BASAIR_P226_AUDIO__)return;
 function create({resolvePlan,createMedia=()=>new Audio(),onProgress=()=>{},onComplete=()=>{},onError=()=>{},onState=()=>{},timeoutMs=12000}){
  if(typeof resolvePlan!=='function')throw Error('recording resolver required');
  let epoch=0,media=null,dispose=null,phase='idle',plan=null,index=0,round=1,count=1,rate=1,ending=false,progress=0;
  const status=()=>({phase,page:plan?.page??null,index,round,count,progress,rate});
  const emit=()=>onState(status());
  function bounded(p,label){let timer;return Promise.race([Promise.resolve(p),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label+' timeout')),timeoutMs)})]).finally(()=>clearTimeout(timer))}
  function detach(){const old=media;media=null;if(dispose){dispose();dispose=null}if(old){try{old.pause();old.removeAttribute('src');old.load()}catch(_){}}}
  function stop(){++epoch;detach();phase='idle';plan=null;ending=false;progress=0;emit();return true}
  function fail(token,e){if(token!==epoch)return false;++epoch;detach();phase='error';ending=false;emit();onError(String(e));return false}
  function check(p){
   if(!p||!Number.isInteger(p.page)||p.page<1||p.page>604||!Array.isArray(p.segments)||!p.segments.length||p.index!==0)throw Error('invalid whole-page recording');
   for(const s of p.segments){
    if(!Array.isArray(s.sources)||!s.sources.length||!s.sources.every(x=>typeof x==='string'&&x.trim())||!Number.isFinite(s.start)||s.start<0||!(s.end===null||Number.isFinite(s.end)&&s.end>s.start))throw Error('invalid segment');
   }
   if(p.segments.length>1&&p.segments.some(s=>s.end===null))throw Error('unknown multi-segment timing');
   if(p.initial!==p.segments[0].start)throw Error('whole-page start required');
   return p;
  }
  function tick(token){
   if(token!==epoch||phase!=='playing'||!media||!plan)return;
   const s=plan.segments[index],end=s.end??media.duration,at=media.currentTime;
   if(!Number.isFinite(end)||end<=s.start||!Number.isFinite(at))return;
   const lengths=plan.segments.map((x,i)=>(x.end??(i===index?end:NaN))-x.start);
   if(lengths.every(x=>Number.isFinite(x)&&x>0)){
    const total=lengths.reduce((a,b)=>a+b,0),prior=lengths.slice(0,index).reduce((a,b)=>a+b,0);
    progress=Math.max(progress,Math.min(1,(prior+Math.min(lengths[index],Math.max(0,at-s.start)))/total));onProgress(progress,status());
   }
   if(at>=end-.025)finishSegment(token);
  }
  async function finishSegment(token){
   if(token!==epoch||phase!=='playing'||ending)return;
   ending=true;detach();
   if(index+1<plan.segments.length){index++;ending=false;await segment(token);return}
   progress=1;onProgress(1,status());if(token!==epoch)return;
   if(count===Infinity||round<count){round++;index=0;progress=0;onProgress(0,status());if(token!==epoch)return;ending=false;await segment(token);return}
   phase='completed';ending=false;emit();onComplete(status());
  }
  async function segment(token){
   const spec=plan.segments[index];phase='loading';emit();let lastError='recording unavailable';
   for(const src of spec.sources){
    if(token!==epoch)return false;
    const m=createMedia();media=m;const listeners=[];
    const listen=(k,f)=>{m.addEventListener(k,f);listeners.push([k,f])};
    let timer=null,abort=()=>{};
    dispose=()=>{clearTimeout(timer);for(const [k,f] of listeners)m.removeEventListener(k,f);abort()};
    try{
     await new Promise((resolve,reject)=>{
      let done=false;const complete=(err)=>{if(done)return;done=true;clearTimeout(timer);err?reject(err):resolve()};
      abort=()=>complete(Error('cancelled'));
      listen('loadedmetadata',()=>complete());
      listen('error',()=>complete(Error('media source failed')));
      timer=setTimeout(()=>complete(Error('metadata timeout')),timeoutMs);
      m.preload='auto';m.src=src;m.load();
      if(m.readyState>=1)complete();
     });
     if(token!==epoch||media!==m)return false;
     const end=spec.end??m.duration;
     if(!Number.isFinite(end)||end<=spec.start||!Number.isFinite(m.duration)||m.duration+.2<end)throw Error('recording duration mismatch');
     m.playbackRate=rate;m.currentTime=spec.start;
     listen('timeupdate',()=>{if(media===m)tick(token)});
     listen('ended',()=>{if(token===epoch&&media===m&&phase==='playing'){if(m.currentTime+.25>=end)finishSegment(token);else fail(token,Error('recording ended before verified boundary'))}});
     listen('error',()=>{if(token===epoch&&media===m&&phase==='playing')fail(token,Error('recording interrupted'))});
     await bounded(m.play(),'play');if(token!==epoch||media!==m)return false;
     phase='playing';emit();tick(token);return true;
    }catch(e){lastError=String(e);if(token!==epoch)return false;detach()}
   }
   return fail(token,lastError);
  }
  async function start(request){
   if(!request||!['page','ayah'].includes(request.repeatMode)||![1,2,3,5,Infinity].includes(request.repeatCount)||!Number.isFinite(request.rate)||request.rate<.75||request.rate>1.75)return false;
   stop();const token=epoch;phase='loading';rate=request.rate;count=request.repeatCount;round=1;index=0;emit();
   try{
    let timer;const p=await Promise.race([Promise.resolve().then(()=>resolvePlan(request)),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('recording plan timeout')),timeoutMs)})]).finally(()=>clearTimeout(timer));
    if(token!==epoch)return false;plan=check(p);if(plan.page!==request.page)throw Error('recording page mismatch');if(request.repeatMode==='ayah'&&(plan.scope!=='ayah'||plan.target?.g!==request.target?.g))throw Error('recording ayah mismatch');if(request.repeatMode==='page'&&plan.scope==='ayah')throw Error('page recording scope mismatch');return await segment(token);
   }catch(e){return fail(token,e)}
  }
  function pause(){if(phase!=='playing'||!media)return false;phase='paused';media.pause();emit();return true}
  async function resume(){if(phase!=='paused'||!media)return false;const token=epoch,m=media;try{await bounded(m.play(),'resume');if(token!==epoch||media!==m)return false;phase='playing';emit();tick(token);return true}catch(e){return fail(token,e)}}
  return Object.freeze({start,pause,resume,stop,status})
 }
 root.__BASAIR_P226_AUDIO__=Object.freeze({create});
})(typeof window!=='undefined'?window:globalThis);
