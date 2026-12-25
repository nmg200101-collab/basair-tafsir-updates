/* P433 — preparation dialog owns only its own visible Android Back.
 * V719 MainActivity calls window.bqNativeBack&&bqNativeBack(). P89 and
 * B345 can reassign that function later. While this modal is visible, a
 * temporary property retains those real assignments behind one modal
 * guard; release restores the latest native owner, not a stale wrapper.
 * No navigation history, reader settings, audio clocks or prep data writes. */
((w,d)=>{
 'use strict';if(w.__BASAIR_P433_PREP_BACK__)return;
 const KEY='bqNativeBack',E=id=>d.getElementById(id),prep=()=>w.__BASAIR_P429_PREP__;
 const view=()=>d.querySelector('.view.active')?.id||'';
 const nativeDedup=330;
 let active=false,mode='',initialView='',descriptor=null,owner=null,cooldownUntil=0,timer=0,closing=false;
 let panelObserver=null,observedPanel=null;
 const observedViews=new WeakSet(),viewObservers=[];
 const stat={opened:0,nativeClosed:0,keyClosed:0,viewClosed:0,lateOwners:0,duplicates:0,restored:0,installErrors:0,delegate:0};
 function isOpen(){try{const p=E('p429PreparePanel');return prep()?.isOpen?.()===true&&!!p&&!p.hidden}catch(_){return false}}
 function stableBack(){stat.delegate++;try{return w.__BASAIR_NAV_P79__?.back?.('p433-prep-predecessor')??false}catch(_){return false}}
 // The native wrappers can capture this guard as their predecessor. After
 // the modal and dedup have ended, go directly to the already established
 // navigation coordinator, never recurse into whichever wrapper is latest.
 function nativeGuard(){
  // P439 central dispatcher gives visible higher layers precedence.
  if(w.__BASAIR_P439_BACK__)return w.__BASAIR_P439_BACK__.back('android-hardware');
  if(isOpen()){
   cooldownUntil=Date.now()+nativeDedup;close('native');deferRelease();return false;
  }
  if(Date.now()<cooldownUntil){stat.duplicates++;return false}
  release();return stableBack();
 }
 function getNative(){return isOpen()||Date.now()<cooldownUntil?nativeGuard:owner}
 function setNative(next){
  if(next===nativeGuard)return;
  if(next!==owner){owner=next;stat.lateOwners++}
 }
 function install(){
  if(active)return true;
  descriptor=Object.getOwnPropertyDescriptor(w,KEY);owner=w[KEY];
  try{
   if(!descriptor||descriptor.configurable){
    Object.defineProperty(w,KEY,{configurable:true,enumerable:descriptor?.enumerable??true,get:getNative,set:setNative});
    mode='scoped-accessor';active=true;return true;
   }
   // An unusual non-configurable but writable native property still allows
   // a temporary ordinary wrapper. A view-change observer closes the modal
   // rather than letting it leak into a different view if overwritten.
   if(descriptor.writable){w[KEY]=nativeGuard;mode='ordinary-fallback';active=w[KEY]===nativeGuard;return active}
  }catch(_){stat.installErrors++}
  stat.installErrors++;return false;
 }
 function release(){
  if(!active)return;
  if(timer){w.clearTimeout(timer);timer=0}
  const current=Object.getOwnPropertyDescriptor(w,KEY),next=owner;
  try{
   if(mode==='scoped-accessor'&&current?.get===getNative&&current?.set===setNative){
    // The original native function is a data property in actual V719.
    // Preserve that descriptor shape and the newest real owner; never
    // restore a captured function which delegated back into itself.
    if(descriptor&&('value' in descriptor))Object.defineProperty(w,KEY,{...descriptor,value:next===nativeGuard?stableBack:next});
    else if(descriptor&&descriptor.get){Object.defineProperty(w,KEY,descriptor);if(descriptor.set&&next!==nativeGuard)w[KEY]=next}
    else Object.defineProperty(w,KEY,{value:next===nativeGuard?stableBack:next,writable:true,enumerable:true,configurable:true});
    stat.restored++;
   }else if(mode==='ordinary-fallback'&&w[KEY]===nativeGuard){w[KEY]=next===nativeGuard?stableBack:next;stat.restored++}
  }catch(_){stat.installErrors++}
  active=false;mode='';descriptor=null;owner=null;cooldownUntil=0;
 }
 function deferRelease(){
  if(timer)w.clearTimeout(timer);
  const delay=Math.max(0,cooldownUntil-Date.now());
  timer=w.setTimeout(()=>{timer=0;if(!isOpen()&&Date.now()>=cooldownUntil)release()},delay+8);
 }
 function close(reason){
  if(closing||!isOpen())return false;
  closing=true;
  try{const ok=prep()?.close?.()===true||!isOpen();if(ok){if(reason==='native')stat.nativeClosed++;else if(reason==='key')stat.keyClosed++;else if(reason==='view')stat.viewClosed++;}return ok}
  finally{closing=false;if(!isOpen())closed()}
 }
 function opened(){
  bindPanel();if(!isOpen())return false;
  if(w.__BASAIR_P439_BACK__){if(!initialView){initialView=view();stat.opened++}return true;}
  if(!active){initialView=view();stat.opened++;install()}
  else if(!initialView){initialView=view();stat.opened++}
  return active;
 }
 function closed(){
  if(isOpen())return false;
  initialView='';
  if(Date.now()<cooldownUntil)deferRelease();else release();
  return true;
 }
 function onView(){
  if(!isOpen())return;
  const now=view();if(initialView&&now&&now!==initialView)close('view');else if(!initialView)initialView=now;
 }
 function bindViews(){for(const v of d.querySelectorAll('.view'))if(!observedViews.has(v)){
  observedViews.add(v);const o=new MutationObserver(onView);o.observe(v,{attributes:true,attributeFilter:['class']});viewObservers.push(o)
 }}
 function bindPanel(){const p=E('p429PreparePanel');if(p===observedPanel)return;
  panelObserver?.disconnect();observedPanel=p;if(!p)return;
  panelObserver=new MutationObserver(()=>{if(isOpen())opened();else closed()});panelObserver.observe(p,{attributes:true,attributeFilter:['hidden','aria-hidden']})
 }
 function start(){
  bindPanel();bindViews();if(isOpen())opened();
  // Prep calls opened()/closed() synchronously. One observer on the
  // actual dialog and one per static view is sufficient; no global DOM
  // observer or polling while the reader is active.
 }
 w.addEventListener('keydown',e=>{if(w.__BASAIR_P439_BACK__||!isOpen()||!['Escape','BrowserBack'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();cooldownUntil=Date.now()+nativeDedup;close('key');deferRelease()},true);
 w.addEventListener('pagehide',()=>{if(isOpen())close('view');release();panelObserver?.disconnect();for(const o of viewObservers)o.disconnect()});
 w.__BASAIR_P433_PREP_BACK__=Object.freeze({opened,closed,status:()=>({...stat,active,mode,view:initialView,open:isOpen(),remainingDedup:Math.max(0,cooldownUntil-Date.now())})});
 if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);
