/* P229: migrate only the legacy optional printed edition to the native P228 reader.
   Never alters the updater's trial state, Quran data, or other edition settings. */
(function(w,d){
 'use strict';
 if(d.currentScript?.dataset.basairP121!=='tilawa'||w.__BASAIR_P229_MIGRATION__)return;
 const PREF='basair.p228.skin',PALETTE='basair.p228.palette',OLD='basair.p226.original.palette',DONE='basair.p229.migrated';
 const E=id=>d.getElementById(id),read=k=>{try{return w.localStorage.getItem(k)}catch(_){return null}},write=(k,v)=>{try{w.localStorage.setItem(k,v)}catch(_){}};
 const state={phase:'checking',legacy:false,attempts:0,lastError:''};
 let queued=false,busy=false,observer=null,timer=null,retired=false,paletteToApply=null,retryAfter=0;
 function stored(){return new Promise(resolve=>{try{const q=w.indexedDB.open('basair:p121:universal:db',1);q.onsuccess=()=>{const db=q.result;try{const r=db.transaction('meta','readonly').objectStore('meta').get('state');r.onsuccess=()=>{db.close();resolve(r.result||null)};r.onerror=()=>{db.close();resolve(null)}}catch(_){db.close();resolve(null)}};q.onerror=()=>resolve(null)}catch(_){resolve(null)}})}
 function priorLegacy(s){return !!s?.previous?.tilawa?.assets?.some(a=>/\/p22[67]-(print-reader|native-edition-entry|ota-entry)\.js$/.test(a.path))}
 function nativeReader(){const b=d.body,r=E('mushafReader');return !!(b?.classList.contains('reader-active')&&r?.classList.contains('active')&&!['h25-hifz','h90-review','h100-teacher','stableDigital'].some(c=>b.classList.contains(c)))}
 function original(){return (read('stableFont')||'original')==='original'&&['original','muallam'].includes(read('v129PrintMode')||'original')}
 function playing(){return !!(w.__BASAIR_B345_SEQUENCE__?.state?.running||w.__BASAIR_P213_FOLLOW__?.status()||w.__BASAIR_P212_TAJWID_STATIC_FOLLOW__?.status()?.running||E('tilawaAudio')?.paused===false)}
 function retireLegacy(){try{w.__BASAIR_P227_ENTRY__?.dispose();w.__BASAIR_P226_OTA_ENTRY__?.dispose();w.__BASAIR_P226_READER__?.uninstall()}catch(e){state.lastError=String(e?.message||e)}for(const id of ['p226Reader','p226Entry','p227EditionEntry'])E(id)?.remove()}
 function label(){const el=E('p228NativeEdition');if(el){el.setAttribute('data-p229-version','155');el.title='الطبعة الأصلية الجديدة — التحديث 155'}}
 function queue(){if(queued)return;queued=true;w.requestAnimationFrame(()=>{queued=false;run()})}
 async function run(){
  const delivery=w.__BASAIR_P228_DELIVERY__?.status(),api=w.__BASAIR_P228_NATIVE__;
  if(delivery?.phase!=='active'||!api)return;
  if(!retired){retireLegacy();retired=true;}
  if(paletteToApply){api.color(paletteToApply);paletteToApply=null;}label();
  if(state.phase!=='pending'||busy||Date.now()<retryAfter||!nativeReader()||!original()||playing())return;
  if(read(PREF)==='off'||read(DONE)==='1'){state.phase='kept-choice';return}
  busy=true;state.attempts++;
  try{const ok=await api.choose();if(ok!==true)throw Error(api.status().lastError||'native selection not ready');write(DONE,'1');state.phase='migrated';label()}
  catch(e){state.lastError=String(e?.message||e);if(state.attempts>=5)state.phase='manual-choice';else{const delay=500*state.attempts;retryAfter=Date.now()+delay;timer=w.setTimeout(queue,delay)}}finally{busy=false}
 }
 w.__BASAIR_P229_MIGRATION__=Object.freeze({status:()=>({...state})});
 async function start(){const s=await stored(),old=read(OLD);state.legacy=priorLegacy(s)||['green','blue','brown'].includes(old);if(state.legacy&&!read(PALETTE)&&['green','blue','brown'].includes(old))paletteToApply=old;state.phase=state.legacy&&read(PREF)===null&&read(DONE)!=='1'?'pending':'kept-choice';observer=new MutationObserver(queue);observer.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-p228-skin']});d.addEventListener('click',queue,true);queue();w.addEventListener('pagehide',()=>{observer?.disconnect();if(timer!==null)w.clearTimeout(timer);d.removeEventListener('click',queue,true)},{once:true})}
 start().catch(e=>{state.phase='manual-choice';state.lastError=String(e?.message||e)});
})(window,document);
