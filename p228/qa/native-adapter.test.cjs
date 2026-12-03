/* P228 mock tests for adapter state and native selection, NOT Android acceptance. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../staging/p228-native-edition.js'),'utf8');
function make(initial={}){
 const storage=new Map(Object.entries(initial)),attrs=new Map(),classes=new Set(['active','reader-active']),calls=[];
 const r={classList:{contains:c=>classes.has(c)},getAttribute:k=>attrs.get(k)||null,setAttribute:(k,v)=>attrs.set(k,v),hasAttribute:k=>attrs.has(k),removeAttribute:k=>attrs.delete(k)};
 const d={body:{classList:{contains:c=>classes.has(c)}},getElementById:id=>id==='mushafReader'?r:null,querySelectorAll:()=>[],addEventListener(){},removeEventListener(){}};
 const w={localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},MutationObserver:class{observe(){}disconnect(){}},requestAnimationFrame(){},alert(){},__BASAIR_P189_NATIVE_TOOLS__:{select:async k=>{calls.push(k);storage.set('stableFont','original');storage.set('v129PrintMode','original');classes.delete('stableDigital');return true}}};
 new Function('window','document',src)(w,d);
 return {api:w.__BASAIR_P228_NATIVE__,w,attrs,classes,storage,calls};
}
(async()=>{
 let n=0;const check=(name,ok)=>{assert.ok(ok,name);console.log('PASS '+name);n++};
 let x=make();check('default untouched',!x.attrs.has('data-p228-skin'));
 check('native original selection',await x.api.choose()&&x.calls.join()==='original'&&x.attrs.get('data-p228-skin')==='green');
 check('palette whitelist',!x.api.color('red')&&x.api.color('blue')&&x.attrs.get('data-p228-skin')==='blue');
 x.api.leave();check('old edition deselection',!x.attrs.has('data-p228-skin')&&x.storage.get('basair.p228.skin')==='off');
 x=make();x.w.__BASAIR_P189_NATIVE_TOOLS__.select=async()=>false;check('native refusal leaves state unchanged',!await x.api.choose()&&!x.attrs.has('data-p228-skin'));
 x=make({'stableFont':'digital'});x.classes.add('stableDigital');check('switch digital via native selection',await x.api.choose()&&x.calls.join()==='original'&&!x.classes.has('stableDigital'));
 x=make();x.classes.add('h25-hifz');check('hifz isolated',!await x.api.choose()&&x.calls.length===0);
 x=make({'basair.p228.skin':'on','basair.p228.palette':'brown'});x.api.mount();check('persisted original palette',x.attrs.get('data-p228-skin')==='brown');
 x.api.dispose();check('dispose removes skin',!x.attrs.has('data-p228-skin'));
 x=make();let resolve;x.w.__BASAIR_P189_NATIVE_TOOLS__.select=()=>new Promise(r=>resolve=r);const p=x.api.choose();x.api.leave();resolve(true);check('later selection wins',!await p&&!x.attrs.has('data-p228-skin'));
 x=make({'v129PrintMode':'tajwid','basair.p228.skin':'on'});x.api.mount();check('colored edition remains untouched',!x.attrs.has('data-p228-skin')&&!x.api.status().selected);
 console.log(n+'/11 mock cases passed');
})().catch(e=>{console.error(e);process.exitCode=1});
