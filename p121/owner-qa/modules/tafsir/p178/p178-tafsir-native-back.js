/* P178 — only the existing Tafsir narrator dialog was not in R3's Android
 * Back registry. Respect V719's existing native owner; install a temporary
 * guard while that specific dialog is visible, close via its actual button,
 * restore the most recent native owner on close, and never touch Tilawa. */
((w,d)=>{'use strict';if(w.__BASAIR_TAFSIR_P178_BACK__)return;
 const E=id=>d.getElementById(id),KEY='bqNativeBack',reader=()=>E('tafsirReader')?.classList.contains('active')===true,shown=()=>{const p=E('p144VoicePanel');return !!p&&!p.hidden};
 let active=false,desc=null,owner=null,until=0,timer=0,panel=null,panelObs,bodyObs,readerObs,closing=false;const count={opens:0,closed:0,restores:0,late:0,viewClosed:0,duplicate:0,errors:0};
 function fallback(){return w.__BASAIR_NAV_P79__?.back?.('p178-tafsir-predecessor')??false}
 function guard(){if(shown()){until=Date.now()+330;close(false);defer();return false}if(Date.now()<until){count.duplicate++;return false}release();return fallback()}
 function get(){return shown()||Date.now()<until?guard:owner}
 function set(n){if(n!==guard&&n!==owner){owner=n;count.late++}}
 function install(){if(active||!reader()||!shown())return;const old=Object.getOwnPropertyDescriptor(w,KEY);if(old&&!('value' in old))return; // Another modal guard is already the owner; do not stack accessors.
  if(old&&!old.configurable)return;desc=old;owner=w[KEY];try{Object.defineProperty(w,KEY,{configurable:true,enumerable:old?.enumerable??true,get,set});active=true;count.opens++}catch(_){count.errors++}}
 function release(){if(!active)return;if(timer){clearTimeout(timer);timer=0}try{const old=Object.getOwnPropertyDescriptor(w,KEY);if(old?.get===get&&old?.set===set){Object.defineProperty(w,KEY,{...(desc||{configurable:true,writable:true,enumerable:true}),value:owner===guard?fallback:owner});count.restores++}}catch(_){count.errors++}active=false;desc=null;owner=null;until=0}
 function defer(){clearTimeout(timer);timer=setTimeout(()=>{if(!shown()&&Date.now()>=until)release()},Math.max(0,until-Date.now())+12)}
 function close(viewChange){if(closing||!shown())return;closing=true;try{panel?.querySelector('[data-p132-close]')?.click();if(!shown()){if(viewChange)count.viewClosed++;else count.closed++}}finally{closing=false}if(!shown()){if(Date.now()<until)defer();else release()}}
 function sync(){if(shown()){if(reader())install();else close(true)}else if(Date.now()<until)defer();else release()}
 function bind(){const p=E('p144VoicePanel');if(p!==panel){panelObs?.disconnect();panel=p;if(p){panelObs=new MutationObserver(sync);panelObs.observe(p,{attributes:true,attributeFilter:['hidden']})}}sync()}
 function onView(){if(reader()){if(!bodyObs){bodyObs=new MutationObserver(bind);bodyObs.observe(d.body,{childList:true})}bind()}else{if(shown())close(true);bodyObs?.disconnect();bodyObs=null;panelObs?.disconnect();panel=null;release()}}
 function init(){const r=E('tafsirReader');if(!r)return;readerObs=new MutationObserver(onView);readerObs.observe(r,{attributes:true,attributeFilter:['class']});onView()}
 w.addEventListener('keydown',e=>{if(!reader()||!shown()||!['Escape','BrowserBack'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();until=Date.now()+330;close(false);defer()},true);
 w.addEventListener('pagehide',()=>{if(shown())close(true);release();bodyObs?.disconnect();panelObs?.disconnect();readerObs?.disconnect()});
 w.__BASAIR_TAFSIR_P178_BACK__=Object.freeze({status:()=>({...count,active,shown:shown()})});if(d.body)init();else d.addEventListener('DOMContentLoaded',init,{once:true});
})(window,document);
