"""P478 deterministic source-only integration for V721 and signed OTA315.
The replacement scripts require Android/WebView acceptance; never install in a signed app in-place."""
import hashlib,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
pins={
 'native':('v721/assets/www/p323/offline-import.js','b03594eb06c3bad40738a2feacd357c586b292076dfcdac7bac383177b20bf06'),
 'tafsir':('p474/active/modules/tafsir/p458/p458-tafsir-packages.js','507511d5bd6c9cedeae2a73bd36392e2ed9fd3b5f613398b8cd213296c468e9d'),
 'general':('p474/active/modules/updates/p459/p459-general-downloads.js','1fa14cf0fd6419c7c96f2d0ab47df095d5686f6c972d54fedcc5e40a04a2ccd3')}
def read(k):
 fn,h=pins[k];b=(root/fn).read_bytes();assert hashlib.sha256(b).hexdigest()==h,k;return b.decode()
def rep(s,a,b):
 assert s.count(a)==1,(a,s.count(a));return s.replace(a,b,1)
def emit(name,s):
 p=root/'p478'/name;p.write_text(s);print(p.name,hashlib.sha256(p.read_bytes()).hexdigest())
native=read('native')
ext="""
 // P478: consume the existing verified install handlers from one durable
 // general queue, without copying the immutable staged blob into P362 again.
 async function installStaged(file,onProgress){
  if(busy||batch||rehydrating||result.phase==='paused')throw problem('busy');
  busy=true;render();
  try{
   const out=await locked(async()=>{
    const [legacy]=await readQueue();if(legacy)throw problem('busy');
    const selected=await route(file),{handler,raw}=selected;
    const proof=await handler.install(file,(done,total,phase)=>{setResult({phase,section:handler.section,done,total,message:'جارٍ التحقق والحفظ · '+handler.name});onProgress?.({done,total,phase,type:handler.section})},{raw});
    if(!proof)throw problem('storage');
    setResult({phase:'success',section:handler.section,done:0,total:0,message:'المحتوى الموثق محفوظ دون اتصال'});
    try{w.__BASAIR_DOWNLOADS_V211__?.sync?.();void w.__BASAIR_PACKAGE_VISIBILITY__?.refresh?.()}catch(_){}
    w.dispatchEvent(new Event('basair-package-import-committed'));
    return {section:handler.section,already:proof.already===true,verified:true,size:file.size}
   });if(!out)throw problem('busy');return out
  }finally{busy=false;render()}
 }
 // Read only: distinguish true absent from temporarily inaccessible.
 async function inspectStored(name,store,request){
  return new Promise((ok,no)=>{
   let db,settled=false;const end=(v,e)=>{if(settled)return;settled=true;db?.close();e?no(e):ok(v)};
   const q=w.indexedDB.open(name);q.onupgradeneeded=()=>{q.transaction.abort();end(null)};
   q.onerror=()=>end(null,q.error||problem('storage'));q.onblocked=()=>end(null,problem('storage'));
   q.onsuccess=()=>{db=q.result;if(settled){db.close();return}
    try{const tx=db.transaction(store,'readonly'),r=request(tx.objectStore(store));tx.oncomplete=()=>end(r.result);tx.onerror=tx.onabort=()=>end(null,tx.error||problem('storage'))}catch(e){end(null,e)}
   }
  })
 }
 async function auditStaged(section,size){
  if(section==='pages'){
   if(w.basairNativePackStatus?.().available)return true;
   const keys=await inspectStored(dbName,table,s=>s.getAllKeys());return Array.isArray(keys)&&new Set(keys.filter(v=>Number.isInteger(v)&&v>=1&&v<=604)).size===604
  }
  if(section==='meanings'){const x=await inspectStored('BasairWordMeaningsPackages','packages',s=>s.get('word-meanings-v1'));return x?.bytes===10399078&&x.sha256==='db6025c825fda31a9b2c195ecf7d4eb812a8e3898a7bd8569e23ca0d18c387f3'&&typeof x.text==='string'}
  if(section==='irab'){const x=await inspectStored('BasairIrabOfflineP357','packages',s=>s.get('v705-official-irab'));return x?.file instanceof w.Blob&&x.file.size===size}
  return false
 }
"""
native=rep(native,' w.__BASAIR_P323_IMPORT__=Object.freeze({status:()=>({...result,busy}),register(magic,handler){',ext+'\n w.__BASAIR_P323_IMPORT__=Object.freeze({status:()=>({...result,busy}),installStaged,auditStaged,register(magic,handler){')
emit('p323-candidate.js',native)
s=read('tafsir')
# Bounded source slices in existing queue; both pre-P478 ArrayBuffer rows and new Blob rows are compatible.
s=rep(s,"if(row?.data instanceof ArrayBuffer){chunkCache.set(key,row);","if(row?.data instanceof ArrayBuffer||row?.data instanceof w.Blob){chunkCache.set(key,row);")
s=rep(s,"if(!row||!(row.data instanceof ArrayBuffer)||inChunk+need>row.data.byteLength)err('النسخة المحلية غير مكتملة');out.set(new Uint8Array(row.data,inChunk,need),pos);pos+=need","if(!row||!(row.data instanceof ArrayBuffer||row.data instanceof w.Blob)||inChunk+need>(row.data instanceof w.Blob?row.data.size:row.data.byteLength))err('النسخة المحلية غير مكتملة');const data=row.data instanceof w.Blob?new Uint8Array(await row.data.slice(inChunk,inChunk+need).arrayBuffer()):new Uint8Array(row.data,inChunk,need);out.set(data,pos);pos+=need")
s=rep(s," async text(){return new TextDecoder('utf-8',{fatal:true}).decode(await this.arrayBuffer())}}",""" async text(){return new TextDecoder('utf-8',{fatal:true}).decode(await this.arrayBuffer())},
 async asBlob(){const parts=[];let pos=0;while(pos<len){const abs=start+pos,ci=Math.floor(abs/CHUNK),inChunk=abs%CHUNK,row=await cachedChunk(j,index,ci),need=Math.min(len-pos,CHUNK-inChunk);
  if(!row||!(row.data instanceof ArrayBuffer||row.data instanceof w.Blob))err('النسخة المحلية غير مكتملة');
  const b=row.data instanceof w.Blob?row.data:new w.Blob([row.data]);if(inChunk+need>b.size)err('النسخة المحلية غير مكتملة');
  parts.push(b.slice(inChunk,inChunk+need));pos+=need;if(parts.length%16===0)await delay(0)
 }const b=new w.Blob(parts,{type:'application/vnd.basair.offline-package'});if(b.size!==len)err('حجم الملف غير مطابق');return b}}""")
s=rep(s,"else if(magic==='BQTALL01')err('حزمة متداخلة غير صالحة');return {index,fi,offset,len,kind,expected","else if(magic==='BQTALL01'||magic==='BQALL001')err('حزمة متداخلة غير صالحة');else if(magic==='BQAUCH01')kind='audio';else if(['BASMUS01','BQMEAN01','BQIRAB01'].includes(magic)||len===10399078)kind='device';return {index,fi,offset,len,kind,expected")
s=rep(s,"if(magic!=='BQTALL01'){items.push","if(magic!=='BQTALL01'&&magic!=='BQALL001'){items.push")
s=rep(s,"if(!sameBytes(old?.data,next))err('الملف المحدد لا يطابق الجزء المنسوخ')","const prior=old?.data instanceof w.Blob?await old.data.arrayBuffer():old?.data;if(!sameBytes(prior,next))err('الملف المحدد لا يطابق الجزء المنسوخ')")
s=rep(s,"data:buf});t.objectStore(META).put","data:new w.Blob([buf])});t.objectStore(META).put")
s=rep(s,"item.types=Array.isArray(r.types)?r.types:[];item.surahs=","item.deviceProof=r.deviceProof||item.deviceProof||null;item.types=Array.isArray(r.types)?r.types:[];item.surahs=")
s=rep(s,"if(item.kind==='legacy'&&r.good+r.duplicate===item.expected&&!keys.size)","if(['legacy','device','audio'].includes(item.kind)&&r.good+r.duplicate===item.expected&&!keys.size)")
s=rep(s," const h=new TextDecoder().decode(await f.slice(0,Math.min(8,f.size)).arrayBuffer()),on=q=>opts.progress(q);",""" const h=new TextDecoder().decode(await f.slice(0,Math.min(8,f.size)).arrayBuffer()),on=q=>opts.progress(q);
 if(item.kind==='audio'){
  const api=w.__BASAIR_P479_AUDIO__;if(!api?.install||!api?.audit)throw Error('محرك الصوت المستورد غير جاهز');
  if(opts.shouldPause?.())return {paused:true};const proof=await api.install(await f.asBlob(),on);
  if(!proof?.verified||!await api.audit(proof))throw Error('تعذر تأكيد الملف الصوتي');
  return {good:proof.already?0:1,duplicate:proof.already?1:0,deviceProof:proof}
 }
 if(item.kind==='device'){
  const api=I();if(typeof api?.installStaged!=='function'||typeof api?.auditStaged!=='function')throw Error('محرك استيراد الجهاز غير جاهز');
  if(opts.shouldPause?.())return {paused:true};
  const blob=await f.asBlob(),proof=await api.installStaged(blob,on);
  if(!proof?.verified||!await api.auditStaged(proof.section,proof.size))throw Error('تعذر التأكد من حفظ الحزمة');
  return {good:proof.already?0:1,duplicate:proof.already?1:0,deviceProof:proof}
 }""")
s=rep(s,"async function auditDurableItem(i){\n for","async function auditDurableItem(i){\n if(i.kind==='audio')return !!i.deviceProof?.verified&&await w.__BASAIR_P479_AUDIO__?.audit?.(i.deviceProof)===true;\n if(i.kind==='device'){const p=i.deviceProof;return !!p?.verified&&await I()?.auditStaged?.(p.section,p.size)===true}\n for")
# Use the same existing job identity and resume mechanism: only temporary source chunks are deleted.
# Old verified source stays visible when a new signed catalogue is available.
s=rep(s,"if(q?.catalogKnown===false)text('p437PkgRef-'+key,q.presentSurahs?num(q.presentSurahs)+' سورة محلية · غير مدققة':'لم يتوفر فهرس محلي');return","if(q?.presentSurahs>0)text('p437PkgRef-'+key,num(q.presentSurahs)+' سورة موجودة محليًا · لا حزمة جديدة معتمدة');else if(q?.catalogKnown===false)text('p437PkgRef-'+key,'لم يتوفر فهرس محلي');return")
s=rep(s,"q.updateAvailable?'تحديث متاح · '+total:q.verifiedSurahs","q.updateAvailable?'تحديث متاح · '+num(q.previousSurahs||0)+' سورة من الإصدار السابق محفوظة · '+total:q.verifiedSurahs")
emit('p458-candidate.js',s)
s=read('general')
start=s.index('async function choose(files){');end=s.index('function group(',start)
s=s[:start]+"""async function choose(files){
 if(processing||!files.length)return;
 processing=true;note='جارٍ حفظ الحزم في قائمة الاستيراد الموحدة…';update();
 try{
  if(files.length>20)throw Error('اختر حتى ٢٠ حزمة في دفعة واحدة.');
  const q=Q(),l=L();if(!q?.stage||!l?.installStaged||!l?.auditStaged)throw Error('محرك الاستيراد الموحد غير جاهز');
  if(l.status().busy||l.status().phase==='paused')throw Error('أكمل عملية الاستيراد السابقة أولًا.');
  // Ask for persistent WebView storage, without promising Android cannot evict it.
  try{await w.navigator.storage?.persist?.()}catch(_){}
  await q.stage(files);
  note='الملفات محفوظة في قائمة الاستيراد؛ يمكنك إغلاق النافذة.';
 }catch(e){note=String(e?.message||'تعذر بدء الاستيراد. المحتوى السابق محفوظ.')}
 finally{processing=false;update()}
}
"""+s[end:]
# Interrupted copy needs same file picker, not a disabled button; copying is already exempt.
s=rep(s,"const smart=E('p459SmartPick');if(smart)smart.disabled=processing||!!l?.busy||l?.phase==='paused'||!!q?.busy||pending(q)&&q.phase!=='copying';","const smart=E('p459SmartPick');if(smart)smart.disabled=processing||!!l?.busy||l?.phase==='paused'||!!q?.busy||pending(q)&&q.phase!=='copying';")
# Direct compact general-queue status; no need to open Tafsir to resume.
s=rep(s,"set(E('p459SmartState'),note);","set(E('p459SmartState'),note);\n const resume=E('p478QueueResume'),discard=E('p478QueueDiscard'),statusLine=E('p478QueueStatus'),progress=E('p478QueueProgress');\n if(resume)resume.hidden=!(q&&!q.busy&&['ready','paused','error'].includes(q.phase));\n if(discard)discard.hidden=!(q&&!q.busy&&['copying','paused','error'].includes(q.phase));\n if(statusLine){statusLine.hidden=!q||q.phase==='idle';const done=q?.verifiedUnits||0,total=q?.totalUnits;\n  set(statusLine,q?.phase==='copying'?(q.interruptedCopy?'اختر الملف نفسه لاستئناف النسخ':'جارٍ حفظ نسخة مؤقتة')+' · '+Math.floor(100*(q.stagedBytes||0)/Math.max(1,q.totalBytes||0))+'٪':q?.phase==='complete'?'اكتملت '+done+' وحدة موثقة':q?.phase==='error'?'بقيت حزم معلقة؛ ما تم التحقق منه محفوظ':q?.phase==='paused'?'الاستيراد متوقف مؤقتًا':q?.phase==='running'?'جارٍ التحقق والحفظ · '+done+' / '+(total||'…'):'قائمة استيراد جاهزة')}\n if(progress){progress.hidden=!q||!['copying','running'].includes(q.phase);progress.max=Math.max(1,q?.phase==='copying'?q.totalBytes||1:q?.totalUnits||1);progress.value=q?.phase==='copying'?q.stagedBytes||0:q?.verifiedUnits||0}\n")
s=rep(s,"main?.append(btn);card.append(input,msg,original);input.onchange", "const status=el('p','p478QueueStatus','p459Hint');status.setAttribute('role','status');\n const progress=el('progress','p478QueueProgress','');progress.hidden=true;\n const retry=el('button','p478QueueResume','p459SmartPick','استئناف الاستيراد');retry.type='button';retry.hidden=true;retry.onclick=()=>void Q()?.resume(true);\n const discard=el('button','p478QueueDiscard','p459LegacyPick','إلغاء النسخة المؤقتة فقط');discard.type='button';discard.hidden=true;discard.onclick=()=>{if(w.confirm('إلغاء الملفات المرحلية فقط؟ تبقى جميع الحزم المثبتة.'))void Q()?.discard()};\n main?.append(btn);card.append(input,msg,original,status,progress,retry,discard);input.onchange")
s=rep(s,"if(wrapped.has(h))return 'tafsir';", "if(h==='BQAUCH01')return 'audio';if(wrapped.has(h))return 'tafsir';")
s=rep(s,"const isOpen=sheet.classList.contains('open');","const isOpen=sheet.classList.contains('open');w.__BASAIR_P479_AUDIO__?.mount?.();if(!isOpen&&priorOpen)w.__BASAIR_P479_AUDIO__?.stop?.();")
emit('p459-candidate.js',s)
