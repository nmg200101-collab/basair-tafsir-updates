// QA only. Preserve the originating vector page, not the last Tafsir page.
// A native popup is always handled before the Tafsir reader exit.
export function createTafsirReturn({view,close,open,launch,restoreNative,report}){
 let ticket=null,seq=0,restoring=false;
 const valid=q=>Number.isInteger(q?.surah)&&q.surah>=1&&q.surah<=114&&Number.isInteger(q.ayah)&&q.ayah>=1;
 function cancel(){seq++;ticket=null}
 async function restore(t){
  if(!t||ticket!==t||restoring)return false;
  restoring=true;ticket=null;
  try{
   await restoreNative(t.native,t.nativeFocus);
   if(t.id!==seq||view()!=='mushafReader')return false;
   if(!await open(t.vector))throw Error('vector reopen refused');
   return true;
  }catch(e){report('تعذر استئناف الصفحة الملونة؛ بقي المصحف الأصلي متاحًا');return false}
  finally{restoring=false}
 }
 return {
  async enter({q,vector,native,nativeFocus=q,owner}){
   if(ticket||restoring||view()!=='mushafReader'||!valid(q)||!Number.isInteger(vector)||vector<1||vector>604||!Number.isInteger(native)||native<1||native>604||typeof owner?.open!=='function')return false;
   const t={id:++seq,q:{...q},vector,native,nativeFocus:{...nativeFocus},state:'opening'};ticket=t;close();
   try{
    const result=await launch(owner,t.q);
    if(ticket!==t)return false;
    if(result===false||view()!=='tafsirReader'){
     if(view()==='mushafReader')await restore(t);else cancel();
     report('تعذر فتح مصدر التفسير المحدد');return false;
    }
    t.state='reading';return true;
   }catch(e){if(ticket===t&&view()==='mushafReader')await restore(t);else if(ticket===t)cancel();report('تعذر فتح مصدر التفسير المحدد');return false}
  },
  afterBack(before){const t=ticket,now=view();if(!t||t.state!=='reading'||before!=='tafsirReader')return false;
   if(now==='tafsirReader')return false; // inner dialog closed only
   if(now==='tafsirIndex'||now==='mushafReader'){void restore(t);return true}
   cancel();return false;
  },
  observe(){if(ticket?.state!=='reading')return;const v=view();if(v==='tafsirIndex'||v==='mushafReader')void restore(ticket);else if(v!=='tafsirReader')cancel()},
  cancel,
  status:()=>({stage:restoring?'restoring':ticket?.state||'idle',vector:ticket?.vector||null,reference:ticket?.q?{s:ticket.q.surah,a:ticket.q.ayah}:null})
 };
}
