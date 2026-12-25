/* P435 — Tafsir-only exact ayah recording adapter, using the app's V170 catalogue.
 * Never sets Tilawa state, reciter preferences or its audio element.
 * No default-reciter substitution when the requested identity is unknown.
 */
(function(w,d){'use strict';
 var former=w.__BASAIR_TAFSIR_AYAH_RECITER_BRIDGE__;if(former?.version==='P445-V170-EXACT-PLAYBACK')return;try{former?.stop?.()}catch(_){}
 var E=id=>d.getElementById(id), active=null;
 // V719 embeds V170_RECITERS in the private app IIFE; it is not a window
 // property. Keep the exact approved V170 registry (index.html 2485 + 4159)
 // as a read-only mirror of the source actually used by B345, no new provider.
 var approved={
 alafasy:{name:'مشاري راشد العفاسي',paths:['Alafasy_128kbps','Alafasy_64kbps']},
 husary:{name:'محمود خليل الحصري',paths:['Husary_128kbps','Husary_64kbps']},
 minshawy:{name:'محمد صديق المنشاوي',paths:['Minshawy_Murattal_128kbps','Menshawi_32kbps']},
 abdulbasit:{name:'عبدالباسط عبدالصمد',paths:['Abdul_Basit_Murattal_192kbps','Abdul_Basit_Murattal_64kbps']},
 sudais:{name:'عبدالرحمن السديس',paths:['Abdurrahmaan_As-Sudais_192kbps','Abdurrahmaan_As-Sudais_64kbps']},
 maher:{name:'ماهر المعيقلي',paths:['MaherAlMuaiqly128kbps','Maher_AlMuaiqly_64kbps']},
 shuraym:{name:'سعود الشريم',paths:['Saood_ash-Shuraym_128kbps','Saood_ash-Shuraym_64kbps']},
 minshawy_teacher:{name:'محمد صديق المنشاوي · المعلم مع ترديد الأطفال',paths:['Minshawy_Teacher_128kbps']}
 };
 function catalogue(){return approved}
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
  var audio=d.createElement('audio'),done=false,idx=0,generation=0,timer=0,resolve,reject,resolveStart,startedOnce=false,paused=false,isPlaying=false,playObservers=new Set();
  audio.preload='auto';audio.playbackRate=1;
  var ended=new Promise((ok,no)=>{resolve=ok;reject=no});ended.catch(()=>{});
  var started=new Promise(ok=>{resolveStart=ok});
  function settle(error){
   if(done)return;done=true;generation++;w.clearTimeout(timer);if(!startedOnce)resolveStart(false);report(false);playObservers.clear();
   audio.removeEventListener('ended',onEnded);audio.removeEventListener('error',onError);
   audio.removeEventListener('playing',onPlaying);audio.removeEventListener('waiting',onWaiting);
   try{audio.pause();audio.removeAttribute('src');audio.load()}catch(_){}
   if(active===handle)active=null;
   if(error)reject(error);else resolve();
  }
  function onEnded(){settle()}
  function report(on){isPlaying=on;playObservers.forEach(fn=>{try{fn(on)}catch(_){}})}
  function onWaiting(){report(false)}
  function onError(){if(!paused){report(false);tryNext()}}
  function onPlaying(){w.clearTimeout(timer);if(paused){audio.pause();return}if(!startedOnce){startedOnce=true;resolveStart(true)}report(true)}
  function tryNext(){
   if(done||paused)return;w.clearTimeout(timer);report(false);
   var g=++generation;
   if(idx>=paths.length){settle(Error('تعذر تشغيل تسجيل الآية؛ تحقق من الاتصال أو اختر قارئًا آخر'));return}
   try{audio.pause();audio.src=paths[idx++];audio.playbackRate=1;
    timer=w.setTimeout(()=>{if(!done&&g===generation)tryNext()},10000);
    var promise=audio.play();if(promise&&typeof promise.catch==='function')promise.catch(()=>{if(!done&&g===generation)tryNext()});
   }catch(_){if(g===generation)tryNext()}
  }
  function pause(){if(done||paused)return;paused=true;generation++;w.clearTimeout(timer);report(false);try{audio.pause()}catch(_){}}
  function resume(){if(done||!paused)return;paused=false;var g=++generation;
   try{if(!audio.src){tryNext();return}timer=w.setTimeout(()=>{if(!done&&!paused&&g===generation)tryNext()},10000);
    var promise=audio.play();if(promise?.catch)promise.catch(()=>{if(!done&&!paused&&g===generation)tryNext()});
   }catch(_){tryNext()}
  }
  var handle={surah:s,ayah:a,reciterId,verified:true,started,ended,pause,resume,subscribe:function(fn){playObservers.add(fn);if(isPlaying)fn(true);return ()=>playObservers.delete(fn)},stop:()=>settle(Error('cancelled'))};
  active=handle;
  audio.addEventListener('ended',onEnded);audio.addEventListener('error',onError);audio.addEventListener('playing',onPlaying);audio.addEventListener('waiting',onWaiting);
  tryNext();return handle;
 }
 w.__BASAIR_TAFSIR_AYAH_RECITER_BRIDGE__={version:'P445-V170-EXACT-PLAYBACK',selected,list,availability,playOne,stop:()=>active?.stop(),diagnostics:()=>({exactAyahCatalogAvailable:list().length>0,catalogue:'V170',active:!!active})};
})(window,document);

