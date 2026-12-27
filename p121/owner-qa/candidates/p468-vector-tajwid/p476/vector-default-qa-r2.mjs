/* P475 isolated integration harness only. Do not include in official loader.
 * Official activation requires signed release, actual device acceptance and
 * specialist Tajwid review. QA trial setting never changes stableFont. */
import {COLORED,LEGACY,decideEdition,entryAnchor,createEntryTransaction} from '../p475/default-policy.mjs';
const w=window,d=document,KEY='basair:p475:qa-vector-choice-v1',PIN='ebf463b62305d99ca47cd8e2bec000ecf45ebe289724a6140c727f857413d646';
if(w.__BASAIR_P469_LOCAL_QA__===true&&w.__BASAIR_P475_ENTRY_TRIAL__===true){
 const api=w.__BASAIR_P468_VIEW__,reader=()=>d.getElementById('mushafReader'),active=()=>reader()?.classList.contains('active')===true;
 let index=null,entered=false,starting=false,choice=null,lastMessage='',nativeStart=0,vectorStart=0;
 try{choice=localStorage.getItem(KEY)}catch(_){}
 const decide=()=>decideEdition({assets:!!index,choice,legacyExplicit:w.__BASAIR_P475_PRIOR_EXPLICIT__===true,qaTrial:true});
 function save(q){choice=q;try{localStorage.setItem(KEY,q)}catch(_){}}
 const showMessage=s=>{lastMessage=s;w.toast?.('تعذر فتح الخط الملون؛ تم الحفاظ على الخط الحالي')};
 const tx=createEntryTransaction({open:n=>api.open(n),close:()=>api.close(),visible:active,route:n=>entryAnchor(index,n),report:showMessage});
 const page=()=>Number(d.getElementById('readerPageInput')?.value)||0;
 async function load(){const url=new URL('../p475/page-anchors.json',import.meta.url);if(url.origin!==location.origin)throw Error('nonlocal anchors');const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('anchor index unavailable');const b=await r.arrayBuffer(),sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');if(sha!==PIN)throw Error('anchor index checksum');index=JSON.parse(new TextDecoder().decode(b));}
 async function enter(){if(starting||!active()||!index||!api)return false;starting=true;nativeStart=page();vectorStart=entryAnchor(index,nativeStart)?.page||0;try{return await tx.enter(nativeStart)}finally{starting=false;mount()}}
 function returnNative(){const v=api.status().current;const target=v===vectorStart?nativeStart:entryAnchor(index,v,'vectorToNative')?.page;save(LEGACY);tx.cancel();api.close();if(target&&target!==page()&&typeof w.openPage==='function')w.openPage(target);return !!target}
 function mount(){if(w.__BASAIR_P476_RETURN__?.status().stage==='restoring')return;if(!active()){if(entered){entered=false;tx.cancel()}return}if(index&&!entered&&page()){entered=true;if(decide().selected===COLORED)void enter()}
 const lists=Array.from(d.querySelectorAll('#vFinalAutoFontsPinned .vFinalAutoGrid,#v181FontPrimary,#stableAppearance .v140DigitalGrid,#fontSheet .fontGrid'));
 const list=lists.find(x=>x.getClientRects().length)||lists[0];if(list){let b=d.getElementById('p475VectorFirst');if(!b){b=d.createElement('button');b.type='button';b.id='p475VectorFirst';b.textContent='العثماني الملوّن — معاينة تجريبية';b.onclick=()=>{save(COLORED);w.closeFontSheet?.();void enter()}}if(b.disabled!==!index)b.disabled=!index;if(b.parentNode!==list||list.firstElementChild!==b)list.prepend(b)}
 const p=d.getElementById('p468VectorPreview');if(p&&!d.getElementById('p475NativeChoice')){const parent=p.querySelector('header');if(parent){const b=d.createElement('button');b.type='button';b.id='p475NativeChoice';b.textContent='اختيار خط آخر';b.onclick=()=>{returnNative();w.openFontSheet?.()};parent.append(b)}}}
 // A native font choice is explicit; preserve it instead of re-opening demo.
 d.addEventListener('click',e=>{if(e.target?.closest?.('[data-stfont],[data-v181font],[data-final-font],[data-v129-print],[data-v14-print],[data-p314-edition]')){save(LEGACY);tx.cancel()}},true);
 let raf=0;const schedule=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;mount()})};const obs=new MutationObserver(schedule);obs.observe(d.body,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
 load().then(mount).catch(()=>{showMessage('anchor index not available');});
 w.__BASAIR_P475_ENTRY__=Object.freeze({status:()=>({decision:decide(),lastMessage,nativeStart,choice,starting}),enter,selectLegacy:returnNative,selectColored(){save(COLORED);return enter()}});
}
