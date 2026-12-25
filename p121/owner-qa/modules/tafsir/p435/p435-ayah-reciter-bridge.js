/* P435 — Tafsir-only exact ayah recording adapter, using the app's V170 catalogue.
 * Never sets Tilawa state, reciter preferences or its audio element.
 * No default-reciter substitution when the requested identity is unknown.
 */
(function(w,d){'use strict';
 if(w.__BASAIR_TAFSIR_AYAH_RECITER_BRIDGE__)return;
 var E=id=>d.getElementById(id), active=null;
 function catalogue(){return w.V170_RECITERS||{}}
 function chosen(){
  var select=E('sequenceReciterV17'),key=select&&select.value;
  try{key=key||w.localStorage.getItem('v170Reciter')}catch(_){}
  return key||'alafasy';
 }
 function selected(key){
  if(key==='follow')key=chosen();
  var r=catalogue()[key],option=E('sequenceReciterV17')?.querySelector('option[value="'+String(key).replace(/[^a-z0-9_-]/gi,'')+'"]');
  if((!r||!r.name)&&!option)return null;
  return {id:key,name:r?.name||option.textContent};
 }
 function list(){return Object.keys(catalogue()).filter(id=>Array.isArray(catalogue()[id]?.paths)&&catalogue()[id].paths.length).map(selected).filter(Boolean)}
 function valid(s,a){
  var q=w.__BASAIR_TAFSIR_CORE__?.q,cur=q?.[s-1],count=Number(cur?.count||cur?.ayahs?.length);
  return Number.isInteger(s)&&s>=1&&s<=114&&Number.isInteger(a)&&a>=1&&Number.isInteger(count)&&a<=count;
 }
 function urls(req){
  var s=Number(req.surah),a=Number(req.ayah),id=req.reciterId,rec=catalogue()[id];
  if(!valid(s,a)||!rec||!Array.isArray(rec.paths)||id==='arkani')return [];
  // B345 is the exact-ayah route for the currently selected reciter.
  // Explicit narrator selection uses the same V170 path registry, read-only.
  var result=[],file=String(s).padStart(3,'0')+String(a).padStart(3,'0')+'.mp3';
  if(id===chosen()){
   try{
    var exact=w.__BASAIR_B345_SEQUENCE__?._test?.exactAyahUrls?.(s,a)||[];
    exact.forEach(u=>{if(typeof u==='string'&&u.endsWith('/'+file)&&rec.paths.some(p=>u.includes('/data/'+encodeURI(p)+'/'))&&/^https:\/\/(www\.)?everyayah\.com\/data\//.test(u))result.push(u)});
   }catch(_){}
  }
  rec.paths.forEach(p=>{
   if(typeof p!=='string'||!/^[-a-zA-Z0-9_]+$/.test(p))return;
   ['https://everyayah.com/data/','https://www.everyayah.com/data/'].forEach(prefix=>result.push(prefix+encodeURI(p)+'/'+file));
  });
  return [...new Set(result)];
 }
 function availability(req){var available=urls(req).length>0;return {available,reason:available?'':'لا يتوفر تسجيل مستقل للآية بصوت القارئ المحدد'};}
 function playOne(req){
  var s=Number(req.surah),a=Number(req.ayah),reciterId=req.reciterId,paths=urls(req);
  if(!paths.length)throw Error('لا يتوفر تسجيل مستقل للآية بصوت القارئ المحدد');
  if(active)active.stop();
  var audio=d.createElement('audio'),done=false,idx=0,generation=0,timer=0,resolve,reject;
  audio.preload='auto';audio.playbackRate=1;
  var ended=new Promise((ok,no)=>{resolve=ok;reject=no});ended.catch(()=>{});
  function settle(error){
   if(done)return;done=true;generation++;w.clearTimeout(timer);
   audio.removeEventListener('ended',onEnded);audio.removeEventListener('error',onError);
   audio.removeEventListener('playing',onPlaying);
   try{audio.pause();audio.removeAttribute('src');audio.load()}catch(_){}
   if(active===handle)active=null;
   if(error)reject(error);else resolve();
  }
  function onEnded(){settle()}
  function onError(){tryNext()}
  function onPlaying(){w.clearTimeout(timer)}
  function tryNext(){
   if(done)return;w.clearTimeout(timer);
   var g=++generation;
   if(idx>=paths.length){settle(Error('تعذر تشغيل تسجيل الآية؛ تحقق من الاتصال أو اختر قارئًا آخر'));return}
   try{audio.pause();audio.src=paths[idx++];audio.playbackRate=1;
    timer=w.setTimeout(()=>{if(!done&&g===generation)tryNext()},10000);
    var promise=audio.play();if(promise&&typeof promise.catch==='function')promise.catch(()=>{if(!done&&g===generation)tryNext()});
   }catch(_){if(g===generation)tryNext()}
  }
  var handle={surah:s,ayah:a,reciterId,verified:true,ended,stop:()=>settle(Error('cancelled'))};
  active=handle;
  audio.addEventListener('ended',onEnded);audio.addEventListener('error',onError);audio.addEventListener('playing',onPlaying);
  tryNext();return handle;
 }
 w.__BASAIR_TAFSIR_AYAH_RECITER_BRIDGE__={version:'P435-V170-EXACT-ONLY',selected,list,availability,playOne,diagnostics:()=>({exactAyahCatalogAvailable:list().length>0,catalogue:'V170',active:!!active})};
})(window,document);
