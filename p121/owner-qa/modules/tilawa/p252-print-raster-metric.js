/* P252: verified R33 raster-only normal geometry prerequisite.
 * P205 remains the metric owner for the colored raster route when available.
 * B345 lockNormalRenderer requires normalAnchorFontPx > 0 even when R33
 * draws raster pages. Without it the B327 fallback switches to stableDigital.
 * Wrap the existing P205 descriptor; never change native fonts, rendering,
 * scroll position, clocks, or existing non-P228 edition routes. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P228_RASTER_METRIC__)return;
 let state=null,prior=null,wrapped=null,reads=0,attempts=0;
 const key='normalAnchorFontPx';
 function eligible(s){
  const b=d.body,r=d.getElementById('mushafReader'),p=w.__BASAIR_PRINT_FOLLOW_100__;
  if(!s?.running||s.scaleMode!=='normal'||!b?.classList.contains('reader-active')||b.classList.contains('stableDigital')||!r?.classList.contains('active')||['h25-hifz','h90-review','h100-teacher'].some(c=>b.classList.contains(c)))return false;
  try{return w.localStorage.getItem('stableFont')==='original'&&['original','muallam','blue','tajwid'].includes(w.localStorage.getItem('v129PrintMode')||'original')&&p?.active()===true&&['original','blue','tajwid'].includes(p.edition())&&p.scale()===100}catch(_){return false}
 }
 function install(){
  const s=w.__BASAIR_B345_SEQUENCE__?.state;
  if(!s)return false;
  if(s===state&&Object.getOwnPropertyDescriptor(s,key)?.get===wrapped)return true;
  // Ensure the pre-existing P205 accessor is installed first. Preserve it.
  w.__BASAIR_P205_ORIGINAL_PRINT_PARITY__?.install?.();
  const old=Object.getOwnPropertyDescriptor(s,key);
  if(!old?.configurable||typeof old.get!=='function'||typeof old.set!=='function')return false;
  const get=function(){const n=old.get.call(this);if(Number(n)>0||!eligible(s))return n;reads++;return 18};
  Object.defineProperty(s,key,{configurable:old.configurable,enumerable:old.enumerable,get,set:function(x){old.set.call(this,x)}});
  state=s;prior=old;wrapped=get;return true;
 }
 function restore(){if(state&&Object.getOwnPropertyDescriptor(state,key)?.get===wrapped)Object.defineProperty(state,key,prior);state=prior=wrapped=null}
 function boot(){if(!install()&&++attempts<70)w.setTimeout(boot,150)}
 w.__BASAIR_P228_RASTER_METRIC__=Object.freeze({install,restore,status:()=>({installed:!!state,eligible:eligible(state),fallbackReads:reads,attempts})});
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window,document);
