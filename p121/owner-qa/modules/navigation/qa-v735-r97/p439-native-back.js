/* P439 one stable Android Back bridge, preserving existing owner close APIs.
   No page/ayah rendering, storage, audio timing or source changes. */
((w,d)=>{'use strict';if(w.__BASAIR_P439_BACK__)return;
const E=id=>d.getElementById(id),view=()=>d.querySelector('.view.active')?.id||'home';
const A=k=>w[k],invoke=(a,k,...args)=>{if(typeof a?.[k]!=='function')return false;a[k](...args);return true};
const click=id=>{let n=E(id);if(!n||typeof n.click!=='function')return false;n.click();return true};
const visible=e=>{if(!e||e.hidden||e.closest('[hidden]')||e.getAttribute('aria-hidden')==='true')return false;let s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)!==0&&!!e.getClientRects().length};
const sub=(id,selector)=>()=>{let b=E(id)?.querySelector(selector);if(!b)return false;b.click();return true};
const layers=[],cl=b=>()=>click(b),fn=(k,m)=>()=>invoke(A(k),m);
function L(id,flag,close){layers.push({id,flag,close})}
L('p474Context','hidden',fn('__BASAIR_P468_VIEW__','closeContext'));
L('p468VectorPreview','hidden',fn('__BASAIR_P468_VIEW__','close'));
L('basairUniversalP121Dialog','hidden',cl('buP121Close'));
L('p437Brightness','hidden',fn('__BASAIR_P437_BRIGHTNESS__','close'));
L('p429PreparePanel','hidden',fn('__BASAIR_P429_PREP__','close'));
L('p425Insights','hidden',fn('__BASAIR_P425_INSIGHTS__','close'));
L('b300WordMeaningOverlay','show',fn('__BASAIR_B250_STABILITY__','closeMeaning'));
L('stableMeaning','show',fn('__BASAIR_B250_STABILITY__','closeMeaning'));
L('b252R92ResetSheet','hidden',fn('__BASAIR_R92_TILAWA_STABILITY__','closeTransient'));
L('b252DivineActionSheet','hidden',fn('__BASAIR_R92_TILAWA_STABILITY__','closeTransient'));
L('ayahSideRail','open',()=>invoke(A('__BASAIR_R92_TILAWA_STABILITY__'),'back')||invoke(A('__BASAIR_RC20__'),'close'));
L('sheet','open',cl('closeSheet'));
L('sequenceSheetV10','open',cl('sequenceCloseV10'));
L('quranSearchSheet','open',()=>A('__BASAIR_R99_PAGE_SEARCH__')?.consumeBack?.()===true||invoke(w,'closeQuranSearch')||click('qSearchClose'));
L('fontSheet','open',()=>invoke(w,'closeFontSheet'));L('navSheet','open',()=>invoke(w,'closeNavSheet'));
L('textSelectSheet','open',()=>invoke(w,'closeTextSelect'));L('readerMoreSheet','open',cl('readerMoreClose'));
L('readerOverlay','open',()=>invoke(w,'closeReaderOverlay'));
L('v211DownloadSheet','open',()=>invoke(A('__BASAIR_DOWNLOADS_V211__'),'close')||click('v211Close'));
L('bqp89Follow','hidden',fn('__BASAIR_P89_FOLLOW__','close'));
L('v194T109Search','show',()=>click('v194T109SearchBack')||click('v194T109SearchClose'));
L('v194T103Library','show',cl('v194T103LibraryBack'));
L('v135ToolPanel','b265Panel',sub('v135ToolPanel','button[data-b265-close]'));
L('b265ExportSheet','open',sub('b265ExportSheet','button[data-b265-export-close]'));
L('b271TopicEditorSheet','open',sub('b271TopicEditorSheet','button[data-b271-topic-editor-close]'));
L('v194H17More','show',sub('v194H17More','.sheetHead button'));
L('v194H17VoicePanel','show',sub('v194H17VoicePanel','.head button'));
L('h90Sheet','show',cl('h90SheetBack'));
L('h74TajweedSheet','open',()=>invoke(A('__BASAIR_HIFZ_STEP78__'),'back')||click('h74Close'));
L('h100Summary','show',fn('__BASAIR_HIFZ_STEP100__','back'));
L('h100Setup','show',fn('__BASAIR_HIFZ_STEP100__','back'));
for(const [id,c,b] of [['h120Sheet','show','h120Close'],['h72Sheet','show','h72Close'],['h46Report','open','h46ReportClose'],['h47IndexSheet','open','h47Close'],['h184Tools','show','h184Close'],['h184Info','show','h184InfoClose'],['h25SessionSheet','open','h25CloseSet'],['v194HL','show','v194HLClose'],['h14DownloadsSheet','h18Open','h14DlClose'],['v183Diag','show','v183DiagClose']])L(id,c,cl(b));
const opened=new WeakMap(),watched=new WeakMap();let stamp=0;
// A closed class-controlled layer cannot be a Back target. Check its
// flag before reading styles/rects; actual OPEN layers retain the same
// visibility, z-order and owner validation. Avoid forced layout on taps.
const live=(x,e)=>!!e&&(x.flag==='hidden'||e.classList.contains(x.flag))&&visible(e);
function note(x,e){if(live(x,e)){if(!opened.has(e))opened.set(e,++stamp)}else opened.delete(e)}
function discover(){for(const x of layers){let e=E(x.id);if(!e)continue;note(x,e);if(!watched.has(e)){let o=new MutationObserver(()=>note(x,e));o.observe(e,{attributes:true,attributeFilter:['hidden','class','aria-hidden']});watched.set(e,o)}}}
function z(e){let v=0;for(let a=e;a&&a!==d.body;a=a.parentElement){let n=Number(getComputedStyle(a).zIndex);if(Number.isFinite(n))v=Math.max(v,n)}return v}
function choose(){discover();let list=[];for(const x of layers){let e=E(x.id);if(live(x,e))list.push({...x,e})}
 let t=A('__BASAIR_P436_TAFSIR__'),e=t?.backLayer?.();if(visible(e)&&!list.some(x=>x.e===e)){if(!opened.has(e))opened.set(e,++stamp);list.push({id:e.id,e,close:()=>t.consumeBack()})}
 list.sort((a,b)=>z(b.e)-z(a.e)||(opened.get(b.e)||0)-(opened.get(a.e)||0)||((a.e.compareDocumentPosition(b.e)&Node.DOCUMENT_POSITION_FOLLOWING)?1:-1));return list[0]||null}
let nav=w.__BASAIR_NAV_P79__,busy=false,lastAt=0,log=[],ignored=0;
function record(source,target){log.push({source,target,view:view()});if(log.length>100)log.shift()}
function back(source='android-hardware'){
 const now=Date.now();if(busy||now-lastAt<330){record(source,'duplicate');return false}busy=true;lastAt=now;
 try{let x=choose();if(x){record(source,x.id);if(!x.close())record(source,'owner-unavailable:'+x.id);return false}
 // A visible or pending horizontal reader is an orientation surface, not
 // a new section. The same real close control owns native Android Back;
 // higher modal layers still close first through choose().
 let spread=w.__BASAIR_P412_SPREAD__?.routeStatus?.();
 if(view()==='mushafReader'&&spread?.enabled&&w.matchMedia('(orientation: landscape)').matches&&(spread.visible||spread.pending)&&click('p412Close')){record(source,'p412-landscape-close');return false}
 if(view()==='quranLibrary'){let lib=A('__BASAIR_QURAN_LIBRARY_V1__');if(typeof lib?._test?.navigation?.back==='function'){record(source,'library-owner');lib._test.navigation.back('hardware');return false}}
 let t=A('__BASAIR_P436_TAFSIR__');if(t?.hasBack?.()&&t.consumeBack()){record(source,'tafsir-scoped');return false}
 let s=A('__BASAIR_R109_SELECTED__');if(s?.active?.()){record(source,'selected-recitation');invoke(s,'back');return false}
 let f=A('__BASAIR_B345_SEQUENCE__');if(view()==='mushafReader'&&f?.state?.running){invoke(f,'stop','native-back');record(source,'follow-stop-before-reader-exit')}
 if(['hifz','h24Hub','mushafReader'].includes(view())){let a=A('__BASAIR_HIFZ_STEP100__'),b=A('__BASAIR_HIFZ_STEP90__');if(a?.state?.().active){record(source,'teacher-owner');invoke(a,'back');return false}if(b?.active?.()&&typeof b.back==='function'){record(source,'review-owner');b.back();return false}}
 record(source,'p79-section');return nav?.back?.(source)??false
 }catch(e){record(source,'owner-error:'+String(e).slice(0,100));return false}finally{busy=false}
}
const native=()=>back('android-hardware');
const get=()=>native,set=n=>{if(n!==native)ignored++};
function install(){if(!nav)nav=w.__BASAIR_NAV_P79__;let q=Object.getOwnPropertyDescriptor(w,'bqNativeBack');if(!q||q.configurable)Object.defineProperty(w,'bqNativeBack',{configurable:true,enumerable:q?.enumerable??true,get,set});if(nav&&w.__BASAIR_NAV_P79__===nav)w.__BASAIR_NAV_P79__=Object.freeze({...nav,back});discover()}
let scheduled=false;function later(){if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;discover()})}}
d.addEventListener('click',later,true);
w.addEventListener('keydown',e=>{if(!['Escape','BrowserBack'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();back('keyboard')},true);
w.__BASAIR_P439_BACK__=Object.freeze({back,status:()=>({target:choose()?.id||'',ignored,trace:log.slice(),native:w.bqNativeBack===native}),version:439});
if(d.body)install();else d.addEventListener('DOMContentLoaded',install,{once:true});
})(window,document);
