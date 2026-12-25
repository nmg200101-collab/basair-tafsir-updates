/* P178 — V719's normal Back owner misses these real Tafsir-owned layers.
 * Install a temporary guard only while a verified Tafsir panel is visible.
 * Close its original button, then restore the latest native owner. No
 * shared-navigation changes, no document-wide subtree observation or polling. */
((w,d)=>{'use strict';if(w.__BASAIR_TAFSIR_P178_BACK__)return;
 const E=id=>d.getElementById(id),KEY='bqNativeBack',tafsir=()=>E('tafsirReader')?.classList.contains('active')===true||E('tafsirIndex')?.classList.contains('active')===true;
 const layers=[['p144VoicePanel','[data-p132-close]','hidden'],['basairTafsirR2NoteSheet','[data-r2-note-close]','class'],['v194TFWord','#v194TFWordClose','class'],['basairTafsirB232FavoritesPanel','#basairTafsirB232FavoritesClose','class']];
 const open=x=>{const p=E(x[0]);return !!p&&(x[2]==='hidden'?!p.hidden:p.classList.contains('show'))},top=()=>layers.find(open),shown=()=>!!top();
 let active=false,desc=null,owner=null,until=0,timer=0,bodyObs,closing=false;const bindings=new Map(),views=[];const count={opens:0,closed:0,restores:0,late:0,viewClosed:0,duplicate:0,errors:0,closedLayers:{}};
 function fallback(){return w.__BASAIR_NAV_P79__?.back?.('p178-tafsir-predecessor')??false}
 function guard(){if(Date.now()<until){count.duplicate++;return false}if(shown()&&tafsir()){until=Date.now()+330;close(false);defer();return false}release();return fallback()}
 function get(){return shown()&&tafsir()||Date.now()<until?guard:owner}
 function set(n){if(n!==guard&&n!==owner){owner=n;count.late++}}
 function install(){if(active||!tafsir()||!shown())return;const old=Object.getOwnPropertyDescriptor(w,KEY);if(old&&!('value' in old))return; // P433 owns a separate modal. Never stack accessors.
  if(old&&!old.configurable)return;desc=old;owner=w[KEY];try{Object.defineProperty(w,KEY,{configurable:true,enumerable:old?.enumerable??true,get,set});active=true;count.opens++}catch(_){count.errors++}}
 function release(){if(!active)return;if(timer){clearTimeout(timer);timer=0}try{const old=Object.getOwnPropertyDescriptor(w,KEY);if(old?.get===get&&old?.set===set){Object.defineProperty(w,KEY,{...(desc||{configurable:true,writable:true,enumerable:true}),value:owner===guard?fallback:owner});count.restores++}}catch(_){count.errors++}active=false;desc=null;owner=null;until=0}
 function defer(){clearTimeout(timer);timer=setTimeout(()=>{if(Date.now()>=until&&!shown())release()},Math.max(0,until-Date.now())+12)}
 function close(viewChange){if(closing)return;const x=top();if(!x)return;closing=true;try{E(x[0])?.querySelector(x[1])?.click();if(!open(x)){if(viewChange)count.viewClosed++;else count.closed++;count.closedLayers[x[0]]=(count.closedLayers[x[0]]||0)+1}}finally{closing=false}if(!shown()){if(Date.now()<until)defer();else release()}}
 function sync(){if(tafsir()){if(shown())install();else if(Date.now()<until)defer();else release()}else if(shown())close(true)}
 function bind(){for(const x of layers){const p=E(x[0]),prev=bindings.get(x[0]);if(p===prev?.node)continue;prev?.obs.disconnect();if(p){const obs=new MutationObserver(sync);obs.observe(p,{attributes:true,attributeFilter:[x[2]]});bindings.set(x[0],{node:p,obs})}else bindings.delete(x[0])}sync()}
 function onView(){if(tafsir()){if(!bodyObs){bodyObs=new MutationObserver(bind);bodyObs.observe(d.body,{childList:true})}bind()}else{for(let i=0;i<layers.length&&shown();i++)close(true);bodyObs?.disconnect();bodyObs=null;for(const v of bindings.values())v.obs.disconnect();bindings.clear();release()}}
 function init(){for(const id of ['tafsirIndex','tafsirReader']){const r=E(id);if(!r)continue;const o=new MutationObserver(onView);o.observe(r,{attributes:true,attributeFilter:['class']});views.push(o)}onView()}
 w.addEventListener('keydown',e=>{if(!tafsir()||!shown()||!['Escape','BrowserBack'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();guard()},true);
 w.addEventListener('pagehide',()=>{for(let i=0;i<layers.length&&shown();i++)close(true);release();bodyObs?.disconnect();for(const v of bindings.values())v.obs.disconnect();for(const o of views)o.disconnect()});
 w.__BASAIR_TAFSIR_P178_BACK__=Object.freeze({status:()=>({...count,active,shown:shown(),layer:top()?.[0]||''})});if(d.body)init();else d.addEventListener('DOMContentLoaded',init,{once:true});
})(window,document);
