// A silent clock for the actual vector page boundaries. Reuses the current
// native user's page-time setting but never starts/changes the audio engine.
export function nativePageDuration({control,stored,fallback}){
 let v=Number(control);if(!(v>0))v=Number(stored);if(!(v>0))v=Number(fallback)||.5;
 if(!Number.isFinite(v)||v<=0)return null;return 60000/Math.max(.08,v)
}
export function orderedWords(map){
 const sorted=[...map.map.values()].sort((a,b)=>{const k=a.canonicalKeys[0].split(':').map(Number),l=b.canonicalKeys[0].split(':').map(Number);return k[0]-l[0]||k[1]-l[1]||k[2]-l[2]});
 return sorted.map(x=>({target:x.vectorKey,weight:Math.max(1,(x.canonicalText.normalize('NFKC').match(/[\u0621-\u064a\u0671]/g)||[]).length)}))
}
export function createSilentFollow({clock,words,duration,render,paint,clear,notify,cancelRender=()=>{}}){
 let epoch=0,s=null,pending=null;
 const status=()=>s?{page:s.page,paused:s.paused,progress:s.progress,index:s.index,loading:!!pending,durationMs:s.ms}:null;
 function stop(){epoch++;if(pending)cancelRender();s=null;pending=null;clear();notify?.(null)}
 function prep(n){const list=words(n),ms=duration();if(!Array.isArray(list)||!list.length||!Number.isFinite(ms)||ms<=0)throw Error('unverified page/clock');let total=0;const weighted=list.map(x=>({target:x.target,end:(total+=x.weight)}));if(!(total>0))throw Error('invalid weights');return {page:n,list:weighted,total,ms,start:clock(),pauseAt:0,paused:false,progress:0,index:-1}}
 function paintAt(progress){if(!s)return;const p=Math.min(1,Math.max(0,progress));const k=p*s.total;let index=s.list.findIndex(x=>k<x.end);if(index<0)index=s.list.length-1;s.progress=p;s.index=index;paint(s.page,s.list[index].target);notify?.(status())}
 function start(n){if(!Number.isInteger(n)||n<1||n>604||s)return false;try{s=prep(n);paintAt(0);return true}catch(_){stop();return false}}
 function pause(){if(!s||s.paused)return false;s.paused=true;s.pauseAt=clock();notify?.(status());return true}
 function resume(){if(!s||!s.paused)return false;s.start+=clock()-s.pauseAt;s.paused=false;s.pauseAt=0;notify?.(status());return true}
 async function tick(){if(!s||s.paused||pending)return false;const t=s,p=(clock()-t.start)/t.ms;paintAt(p);if(p<1)return true;if(t.page===604){stop();return false}
  const token=epoch;pending=t.page+1;notify?.(status());
  try{const ok=await render(pending);if(token!==epoch||s!==t)return false;if(!ok){stop();return false}
   const next=prep(t.page+1);if(t.paused){next.paused=true;next.pauseAt=clock()}s=next;pending=null;paintAt(0);return true
  }catch(_){if(token===epoch)stop();return false}
 }
 return Object.freeze({start,stop,tick,pause,resume,status})
}
