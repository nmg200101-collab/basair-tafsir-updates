/* P428: official fresh Tilawa digital default and verified portrait page identity.
   P423 display group: move native controls, never duplicate them or replace
   their handlers. Prints, digital fonts and landscape orientation are peers. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P423_DISPLAY_TOOLS__)return;
const E=id=>d.getElementById(id),KEY='basair:p423:display-tools-tab:v1';
const PREF='basair:p428:tilawa-font-choice:v1',AUTO='basair:p428:last-digital-font:v1';
const digitalFonts=['uthmani','digital','amiri','ruqaa','kufi','traditional'];
 const displayedFonts=new Set(['uthmani','digital','ruqaa']);let fontRequest=0;
 async function selectKnownFont(k){
  const token=++fontRequest,reg=w.__BASAIR_P465_FONTS__;
  if(!reg?.ensure||!(await reg.ensure(k))){if(token===fontRequest&&scoped())w.toast?.('تعذر تجهيز الخط؛ بقي الخط الحالي');return false}
  if(k==='ruqaa'&&!(await w.__BASAIR_P423_PAGE_LAYOUT__?.ensureVerifiedForRuqaa?.())){if(token===fontRequest&&scoped())w.toast?.('تعذر تجهيز علامات القرآن؛ بقي الخط الحالي');return false}
  if(token!==fontRequest||!scoped()||!E('mushafReader')?.classList.contains('active'))return false;
  if(w.__BASAIR_B345_SEQUENCE__?.state?.running)return false;
  const engine=w.__BASAIR_RC19__;if(engine?.setFont)engine.setFont(k,false);else if(typeof w.stableSetFont==='function')w.stableSetFont(k,false);else return false;
  if(get('stableFont')!==k)return false;
  put(PREF,'selected');put(AUTO,k);tab('fonts');
  for(const b of d.querySelectorAll('#p423DisplayFontPane [data-v181font]')){const active=b.dataset.v181font===k;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))}
  return true;
 }
const get=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const scoped=()=>w.__BASAIR_READER_ISOLATION_493__?.status?.().section!=='hifz'&&!d.body?.matches('.h25-hifz,.h90-review,.h100-teacher');
// Archive only the old colored/Tajwid edition in Tilawa. Never remove its
// optional package, recorded downloads, or the separate Hifz preferences.
const ARCHIVED='button[data-v14-print="tajwid"],button[data-v129-print="tajwid"]';
function migrateArchived(){
 if(!scoped()){for(const b of d.querySelectorAll('[data-p428-archived-style]')){b.style.removeProperty('display');b.removeAttribute('data-p428-archived-style');}return false;}
 for(const [key,field] of [['basair:tilawa-resume:v1','print'],['basair:reader-isolation:493:prefs:tilawa','v129PrintMode']]){
  try{const x=JSON.parse(get(key));if(x?.[field]==='tajwid'){x[field]='original';if(field==='print')x.newEdition=false;put(key,JSON.stringify(x));}}catch(_){}
 }
 const body=d.body,root=d.documentElement;
 for(const b of d.querySelectorAll(ARCHIVED))if(b.style.getPropertyValue('display')!=='none'){b.style.setProperty('display','none','important');b.setAttribute('data-p428-archived-style','1');}
 const stale=get('v129PrintMode')==='tajwid'||body?.getAttribute('data-v144-print')==='tajwid'||root.getAttribute('data-v686-print-intent')==='tajwid';
 if(!stale)return false;
 const f=get('stableFont');
 if(!digitalFonts.includes(f)&&body?.classList.contains('reader-active')&&typeof w.v129SetPrint==='function')w.v129SetPrint('original',false);
 put('v129PrintMode','original');
 for(const [n,a] of [[body,'data-v144-print'],[root,'data-v686-print-intent'],[root,'data-v684-print']])
  if(n?.getAttribute(a)==='tajwid')n.setAttribute(a,'original');
 if(body?.classList.contains('v129Muallam')){body.classList.remove('v129Muallam');body.classList.add('v129Original');}
 for(const b of d.querySelectorAll(ARCHIVED)){b.classList.remove('on');b.setAttribute('aria-pressed','false');}
 return true;
}
let archiveQueued=0;
function queueArchive(){if(!archiveQueued)archiveQueued=w.requestAnimationFrame(()=>{archiveQueued=0;migrateArchived()});}
function watchArchive(){
 const obs=new MutationObserver(queueArchive);
 obs.observe(d.body,{attributes:true,attributeFilter:['class','data-v144-print']});
 obs.observe(d.documentElement,{attributes:true,attributeFilter:['data-v686-print-intent','data-v684-print']});
 migrateArchived();
}
const pageNumber=n=>Number.isInteger(+n)&&+n>=1&&+n<=604?+n:0;
const digit=n=>String(n).replace(/[0-9]/g,x=>'٠١٢٣٤٥٦٧٨٩'[+x]);
function enterDefault(){
 // Existing checkpoints and non-default print/font choices are not migrated:
 // V717's legacy boot always writes 'original', including on a fresh install.
 if(!scoped()||get(PREF))return;
 const f=get('stableFont'),p=get('v129PrintMode');
 if(digitalFonts.includes(f)){put(AUTO,f);put(PREF,'existing');return;}
 if((f&&f!=='original')||(p&&p!=='original')||get('basair.p228.skin')==='on'||
    get('basair:tilawa-resume:v1')||get('basair:lastPage')||get('basair:reader-isolation:493:prefs:tilawa')||
    get('basair:reader-isolation:493:tilawaPage')){put(PREF,'existing');return;}
 // Establish the official choice before the canonical reader is opened.
 // No render, page/ayah mutation, print mode reset or cross-section write.
 put('stableFont','uthmani');put(AUTO,'uthmani');put(PREF,'default');
 d.body.setAttribute('data-rc19-font','uthmani');
 d.documentElement.style.setProperty('--stable-font',"'BasairUthmanicHafs','Traditional Arabic','Noto Naskh Arabic',serif");
 for(const b of d.querySelectorAll('[data-v181font],[data-stfont],[data-final-font]'))
  b.classList.toggle('on',(b.dataset.v181font||b.dataset.stfont||b.dataset.finalFont)==='uthmani');
}
function selectDigitalDefault(){
 // An intentional press on the fonts tab requests the automatic-font area;
 // keep any current digital selection. A print selection itself is untouched
 // until the user enters that area.
 if(!scoped()||digitalFonts.includes(get('stableFont')))return;
 const k=digitalFonts.includes(get(AUTO))?get(AUTO):'uthmani';
 if(w.__BASAIR_B345_SEQUENCE__?.state?.running)return;
 const page=pageNumber(E('readerPageInput')?.value)||pageNumber(w.currentPage);
 if(!page)return;
 if(k==='kufi'&&w.__BASAIR_P423_PAGE_LAYOUT__?.selectKufi?.())return;
 const engine=w.__BASAIR_RC19__;
 if(engine?.setFont)engine.setFont(k,false);
 else if(typeof w.stableSetFont==='function')w.stableSetFont(k,false);
 put(AUTO,k);put(PREF,'selected');
}
function captureChoice(e){
 if(!scoped())return;
 if(e.target?.closest?.(ARCHIVED)){e.preventDefault();e.stopImmediatePropagation();return;}
 const item=e.target?.closest?.('[data-v181font],[data-stfont],[data-final-font],[data-v129-print],[data-v14-print],[data-p243-frame],[data-p314-edition]');
 if(item){migrateArchived();const k=item.dataset.v181font||item.dataset.stfont||item.dataset.finalFont;
  // One owner for the visible page-tools row; preload before committing through original setter.
  if(item.closest('#p423DisplayFontPane')&&displayedFonts.has(k)&&E('ayahSideRail')?.classList.contains('open')){e.preventDefault();e.stopImmediatePropagation();void selectKnownFont(k).catch(()=>w.toast?.('تعذر تغيير الخط؛ بقي الخط الحالي'));return;}
  put(PREF,'selected');if(digitalFonts.includes(k))put(AUTO,k);else if(k==='auto')put(AUTO,'uthmani');
 }
 if(e.target?.closest?.('[data-bq="tilawa"],[data-bq="resume"],[data-module="tilawa"],[data-nav="tilawa"],[data-p327-resume],#p327Resume,#v117ResumeCard'))enterDefault();
}
d.addEventListener('click',captureChoice,true);
let selected='',queued=0,watch=null,railWatch=null,group=null;
try{selected=localStorage.getItem(KEY)||''}catch(_){}
const el=(tag,cls,txt)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
const btn=(id,txt,aria)=>{const n=el('button','p423-display-tab',txt);n.id=id;n.type='button';if(aria)n.setAttribute('aria-label',aria);return n};
const css=el('style');css.id='p423DisplayToolsStyle';css.textContent=`
#ayahSideRail #p423DisplayTools{box-sizing:border-box;direction:rtl;min-width:0;width:100%;margin:3px 0 8px!important;padding:9px!important;border:1px solid color-mix(in srgb,var(--green,#125d46) 28%,var(--line,#c6d8cd));border-radius:15px;background:var(--paper2,#f6faf6);color:var(--ink,#173b30);box-shadow:0 2px 9px #0000000b}
html body:not(.h25-hifz):not(.h90-review):not(.h100-teacher) #ayahSideRail #p423DisplayTools button[data-v14-print="tajwid"],html body:not(.h25-hifz):not(.h90-review):not(.h100-teacher) button[data-v14-print="tajwid"],html body:not(.h25-hifz):not(.h90-review):not(.h100-teacher) button[data-v129-print="tajwid"]{display:none!important}
@media(orientation:portrait){body.v132TilawaSession.reader-active #mushafDock #dockSequence{margin:0!important;min-height:0!important;height:37px!important;max-height:100%!important;box-sizing:border-box!important}}
#p423DisplayTools .p423-display-heading{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:0 0 7px;line-height:1.25}
#p423DisplayTools .p423-display-heading b{font-size:.79rem;color:var(--green,#125d46);font-weight:800}
#p423DisplayTools .p423-display-heading small{font-size:.56rem;color:var(--muted,#65756d);text-align:left;white-space:normal}
#p423DisplayTools .p423-display-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;align-items:stretch;margin:0 0 8px}
#p423DisplayTools .p423-display-tab,#p423LandscapeSlot #p412LandscapeToggle{width:100%!important;min-width:0!important;min-height:40px!important;line-height:1.15!important;box-sizing:border-box!important;padding:5px 4px!important;margin:0!important;border:1px solid var(--line,#c5d7cd)!important;border-radius:9px!important;color:var(--ink,#173b30)!important;background:var(--paper,#fff)!important;font:inherit;font-size:.65rem!important;font-weight:800!important;text-align:center!important;white-space:normal!important;overflow-wrap:anywhere}
#p423DisplayTools .p423-display-tab[aria-selected="true"],#p423LandscapeSlot #p412LandscapeToggle[aria-pressed="true"]{color:#fff!important;background:var(--green,#125d46)!important;border-color:var(--green,#125d46)!important}
#p430PrepareSlot{display:flex;align-items:center;gap:7px;min-width:0;margin-top:7px;border-top:1px solid var(--line,#c5d7cd);padding:7px 1px 1px;color:var(--ink,#173b30)}
#p431PrepCopy{flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 6px;align-items:center;font-size:.66rem;line-height:1.3}
#p431PrepType{font-weight:700;min-width:0;overflow-wrap:anywhere}
#p431PrepPct{font-weight:800;color:var(--green,#125d46);white-space:nowrap;font-variant-numeric:tabular-nums}
#p429PreparePanel:not([hidden]){z-index:1000003!important}
#p431PrepMeter{grid-column:1/-1;overflow:hidden;height:3px;width:100%;background:var(--line,#c5d7cd);border-radius:3px;border:none;accent-color:#21755f}
#p430PrepareSlot #p429PrepareTool{flex:none;min-height:34px!important;width:auto!important;min-width:40px!important;box-sizing:border-box!important;margin:0!important;padding:5px 5px!important;border:0!important;background:transparent!important;color:var(--green,#125d46)!important;font-size:0!important;font-weight:700!important;text-align:center!important}
#p430PrepareSlot #p429PrepareTool:after{content:'التفاصيل ‹';font-size:.62rem;white-space:nowrap}
body.reader-active:not(.h25-hifz):not(.h90-review):not(.h100-teacher) > #p429PrepareBand,body:has(#ayahSideRail.open) > #p429PrepareBand,body:has(#ayahSideRail.show) > #p429PrepareBand{display:none!important}
#p423LandscapeSlot{display:flex;align-items:stretch;min-width:0}
#p423LandscapeSlot #p412LandscapeToggle:before{content:'◫';font-size:.87rem;display:inline-block;margin-inline-end:5px;vertical-align:middle}
#p423DisplayTools [role="tabpanel"][hidden]{display:none!important}
#p423DisplayTools [role="tabpanel"]{min-width:0}
#ayahSideRail.rc20ToolsRail #p423DisplayTools #v14PrintQuick,#ayahSideRail.rc20ToolsRail #p423DisplayTools #v181FontPrimary{box-sizing:border-box!important;min-width:0!important;width:100%!important;margin:0!important;padding:0!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important}
#ayahSideRail.rc20ToolsRail #p423DisplayTools #v14PrintQuick .v14PrintQuickHead,#ayahSideRail.rc20ToolsRail #p423DisplayTools #v181FontPrimary>.v181FontHead,#ayahSideRail.rc20ToolsRail #p423DisplayTools #v181FontPrimary>.rc20SectionToggle{display:none!important}
#p423DisplayTools #v14PrintQuick .v14PrintQuickGrid{gap:5px!important;grid-template-columns:repeat(3,minmax(0,1fr))!important}
#ayahSideRail.rc20ToolsRail #p423DisplayTools #v14PrintQuick .v14PrintQuickGrid>button{min-height:48px!important;padding:4px!important;border-radius:9px!important}
#p423DisplayTools #v14PrintQuick #p243FrameColor{min-height:39px!important;max-width:100%!important}
#p423DisplayTools #v181FontPrimary .v181FontSize{padding:0!important;margin:0 0 5px!important}
#p423DisplayTools #v181FontPrimary .v181FontChoices{gap:5px!important;grid-template-columns:repeat(3,minmax(0,1fr))!important}
#ayahSideRail.rc20ToolsRail #p423DisplayTools #v181FontPrimary .v181FontChoices>button{min-height:43px!important;padding:5px 3px!important;border-radius:9px!important}
#p423DisplayTools #v181FontPrimary .v181FontChoices>button b{font-size:.63rem!important}
#p423DisplayTools #v181FontPrimary .v181FontChoices>button small{font-size:.46rem!important}
#p423DisplayTools #v181FontPrimary [data-rc20-open="0"] .rc20VisualBody{display:none!important}
#p423DisplayTools #p423SizeExpand{width:100%!important;min-height:42px!important;padding:7px 10px!important;margin:4px 0!important;border:1px solid var(--line,#c5d7cd)!important;border-radius:10px!important;background:var(--paper,#fffdf8)!important;color:var(--ink,#173b30)!important;text-align:right!important;font-size:.68rem!important;font-weight:750!important;display:flex!important;align-items:center;justify-content:space-between}
#p423DisplayTools #p423SizeExpand:after{content:'⌄';opacity:.8}
#p423DisplayTools #p423SizeExpand[aria-expanded="true"]:after{content:'⌃'}
#p423DisplayTools #v181FontPrimary[data-p423-sizes-open="0"]>#v181FontReset,#p423DisplayTools #v181FontPrimary[data-p423-sizes-open="0"]>#b273MushafScale{display:none!important}
#ayahSideRail #p423DisplayTools #v181FontPrimary>.v181FontChoices{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important}
#ayahSideRail #p423DisplayTools #v181FontPrimary>.v181FontChoices>button{min-height:44px!important;max-width:none!important;width:100%!important;min-width:0!important;padding:5px 3px!important}
#ayahSideRail #p423DisplayTools #v181FontPrimary>.v181FontChoices>button small{font-size:.46rem!important;white-space:normal!important}
@media(max-width:320px){#p423DisplayTools{padding:6px!important}#p423DisplayTools .p423-display-heading small{font-size:.5rem}#p423DisplayTools .p423-display-tab,#p423LandscapeSlot #p412LandscapeToggle{font-size:.59rem!important}}
`;d.head.append(css);
// A single non-interactive label uses the committed page's ID, not the
// selected ayah. It is external to the text host/fit and landscape leaf DOM.
const portraitCSS=el('style');portraitCSS.id='p428PortraitPageStyle';portraitCSS.textContent=`
#p428PortraitPageNo{display:none!important}
@media (orientation:portrait){
 body.reader-active.stableDigital:not(.h25-hifz):not(.h90-review):not(.h100-teacher) #mushafReader.active #mushafPage>#p428PortraitPageNo:not([hidden]){position:absolute!important;top:0!important;transform:translateY(-8px)!important;right:8px!important;z-index:65!important;display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;height:20px!important;max-width:24%!important;padding:1px 6px!important;border:1px solid rgba(163,142,91,.82)!important;border-radius:999px!important;white-space:nowrap!important;overflow:hidden!important;background:#fcfaf2!important;color:#3f584f!important;font:800 10px/1 Tahoma,Arial,sans-serif!important;pointer-events:none!important;box-shadow:0 1px 2px #0001!important}
 body.dark.reader-active.stableDigital #mushafPage>#p428PortraitPageNo:not([hidden]){color:#f0e6cb!important;background:#282a24!important;border-color:rgba(165,143,89,.72)!important}
}
`;d.head.append(portraitCSS);
let label=null,numberWatch=null,hostWatch=null,numberQueued=0,observedHost=null;
function syncNumber(){
 numberQueued=0;
 const shell=E('mushafPage'),host=E('stableDigitalHost'),badge=E('v194s3SurahBadge');
 if(!shell)return;
 if(host!==observedHost){hostWatch?.disconnect();observedHost=host;
  if(host){hostWatch=new MutationObserver(queueNumber);hostWatch.observe(host,{attributes:true,attributeFilter:['data-b327-page','data-b328-state','class'],childList:true});}
 }
 if(!label||label.parentElement!==shell){label=el('span');label.id='p428PortraitPageNo';label.hidden=true;shell.append(label);}
 const n=pageNumber(host?.dataset.b327Page);
 const ready=scoped()&&d.body.classList.contains('stableDigital')&&E('mushafReader')?.classList.contains('active')&&
  n&&host.dataset.b328State==='ready'&&n===pageNumber(E('readerPageInput')?.value)&&!badge?.classList.contains('b227Meaning')&&
  !w.__BASAIR_P412_SPREAD__?.status?.().visible&&w.matchMedia('(orientation:portrait)').matches;
 if(ready){const t='الصفحة '+digit(n);if(label.textContent!==t)label.textContent=t;label.dataset.page=String(n);}
 if(label.hidden===!!ready)label.hidden=!ready;
}
function queueNumber(){if(!numberQueued)numberQueued=w.requestAnimationFrame(syncNumber)}
function watchNumber(){
 const shell=E('mushafPage');if(!shell)return;
 numberWatch=new MutationObserver(queueNumber);numberWatch.observe(shell,{childList:true,attributes:true,attributeFilter:['class']});
 const badge=E('v194s3SurahBadge');if(badge)numberWatch.observe(badge,{attributes:true,attributeFilter:['class']});
 numberWatch.observe(d.body,{attributes:true,attributeFilter:['class','data-rc19-font']});
 const reader=E('mushafReader');if(reader)numberWatch.observe(reader,{attributes:true,attributeFilter:['class']});
 w.addEventListener('resize',queueNumber,{passive:true});syncNumber();
}
function save(k){selected=k;try{localStorage.setItem(KEY,k)}catch(_){}}
function tab(k,persist=true){
 if(!group||(k!=='prints'&&k!=='fonts'))return false;
 if(persist&&selected!==k)save(k);else selected=k;
 const prints=k==='prints',p=E('p423DisplayPrintPane'),f=E('p423DisplayFontPane');
 if(p.hidden===prints)p.hidden=!prints;if(f.hidden!==prints)f.hidden=prints;
 const ps=String(prints),fs=String(!prints),pb=E('p423DisplayPrints'),fb=E('p423DisplayFonts');if(pb.getAttribute('aria-selected')!==ps)pb.setAttribute('aria-selected',ps);if(fb.getAttribute('aria-selected')!==fs)fb.setAttribute('aria-selected',fs);
 return true;
}
function status(){
 const font=E('v181FontPrimary'),print=E('v14PrintQuick'),orientation=E('p412LandscapeToggle');
 return {mounted:!!group?.isConnected,tab:selected,prints:print?.parentElement?.id,fonts:font?.parentElement?.id,orientation:orientation?.parentElement?.id,onePrint:d.querySelectorAll('#v14PrintQuick').length===1,oneFont:d.querySelectorAll('#v181FontPrimary').length===1,oneLandscape:d.querySelectorAll('#p412LandscapeToggle').length===1};
}
let prepLabel=null,prepWatch=null;
function syncPrep(){
 const snapshot=w.__BASAIR_P429_PREP__?.status?.(),status=snapshot?.overall,type=E('p431PrepType'),pct=E('p431PrepPct'),meter=E('p431PrepMeter');
 if(status&&type&&pct&&meter){
  const state={complete:'تم التهيئة',preparing:'جاري التهيئة',paused:'متوقفة',storage:'التخزين منخفض',missing:'غير مكتملة',waiting:'بانتظار التهيئة'}[status.state]||'بانتظار التهيئة';
  const percent=Math.max(0,Math.min(100,Number(status.percent)||0)),t='تهيئة التطبيق · '+state,v=String(percent)+'%';
  if(type.textContent!==t)type.textContent=t;if(pct.textContent!==v)pct.textContent=v;if(!meter.hasAttribute('value')||meter.value!==percent)meter.value=percent;
  if(meter.getAttribute('aria-label')!==t)meter.setAttribute('aria-label',t);
 }
 const source=E('p429PrepareLabel');if(source&&source!==prepLabel){prepWatch?.disconnect();prepLabel=source;prepWatch=new MutationObserver(syncPrep);prepWatch.observe(source,{childList:true,characterData:true,subtree:true})}
}
function compactSizes(font){
 // Keep both independent existing size engines and their own controls;
 // keep quick size visible; collapse larger zoom/reset controls without reparent or clone.
 const choices=font.querySelector(':scope>.v181FontChoices');if(!choices)return;
 if(choices.style.getPropertyValue('grid-template-columns')!=='repeat(3, minmax(0px, 1fr))')choices.style.setProperty('grid-template-columns','repeat(3,minmax(0,1fr))','important');
 let toggle=E('p423SizeExpand');if(!toggle){
  toggle=btn('p423SizeExpand','تكبير الصفحة وإعادة الضبط');toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-controls','p423DisplayFontPane');font.dataset.p423SizesOpen='0';
  toggle.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();
   const owner=toggle.closest('#v181FontPrimary');if(!owner)return;const on=owner.dataset.p423SizesOpen!=='1';owner.dataset.p423SizesOpen=on?'1':'0';toggle.setAttribute('aria-expanded',String(on));
  });
 }
 if(toggle.previousElementSibling!==choices)choices.after(toggle);
}
function mount(){
 queued=0;
 const rail=E('ayahSideRail'),print=E('v14PrintQuick'),font=E('v181FontPrimary');
 if(!rail||!print||!font)return false;
 if(!group||!group.isConnected){
  group=el('section');group.id='p423DisplayTools';group.setAttribute('aria-label','عرض المصحف');
  const heading=el('div','p423-display-heading');heading.append(el('b','','عرض المصحف'),el('small','','الطبعات · الخطوط · اتجاه العرض'));
  const nav=el('div','p423-display-nav'),p=btn('p423DisplayPrints','الطبعات'),f=btn('p423DisplayFonts','الخطوط'),orient=el('div');orient.id='p423LandscapeSlot';
  p.setAttribute('role','tab');f.setAttribute('role','tab');p.setAttribute('aria-controls','p423DisplayPrintPane');f.setAttribute('aria-controls','p423DisplayFontPane');
  const prep=el('div');prep.id='p430PrepareSlot';nav.append(p,f,orient);
  const copy=el('div');copy.id='p431PrepCopy';const type=el('span','','تهيئة التطبيق');type.id='p431PrepType';const pct=el('span','','—');pct.id='p431PrepPct';const meter=el('progress');meter.id='p431PrepMeter';meter.max=100;meter.setAttribute('aria-label','نسبة تهيئة المحتوى المثبت');copy.append(type,pct,meter);prep.append(copy);
  const pp=el('div'),fp=el('div');pp.id='p423DisplayPrintPane';fp.id='p423DisplayFontPane';pp.setAttribute('role','tabpanel');fp.setAttribute('role','tabpanel');pp.setAttribute('aria-labelledby',p.id);fp.setAttribute('aria-labelledby',f.id);
  group.append(heading,nav,pp,fp,prep);
  group.addEventListener('click',e=>{
   if(e.target?.closest?.('[data-v181font="kufi"]')&&w.__BASAIR_P423_PAGE_LAYOUT__?.selectKufi?.()){e.preventDefault();e.stopPropagation();}
  },true);
  const head=rail.querySelector(':scope>.ayahSideHead');rail.insertBefore(group,head?.nextSibling||rail.firstChild);
  p.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();tab('prints')});
  f.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();tab('fonts');selectDigitalDefault()});
  if(!['prints','fonts'].includes(selected)){let mode='original';try{mode=localStorage.getItem('stableFont')||mode}catch(_){}selected=mode==='original'?'prints':'fonts';}
  tab(selected,false);
 }
 // Existing owners occasionally normalize the rail. Relocate only if moved,
 // with no copies and no changes to their event registrations or state.
 const pp=E('p423DisplayPrintPane'),fp=E('p423DisplayFontPane');
 if(print.parentElement!==pp)pp.append(print);
 if(font.parentElement!==fp)fp.append(font);compactSizes(font);
  const k=get('stableFont');for(const b of font.querySelectorAll('[data-v181font]')){const active=b.dataset.v181font===k;b.classList.toggle('on',active);if(b.getAttribute('aria-pressed')!==String(active))b.setAttribute('aria-pressed',String(active));}
 if(font.getAttribute('data-rc20-open')!=='1')font.setAttribute('data-rc20-open','1');
 // Legacy cards have their own full-window titles. The grouped card already
 // supplies these headings; suppress only the duplicate decorative titles.
 for(const n of [print.querySelector('.v14PrintQuickHead'),font.querySelector(':scope>.v181FontHead'),font.querySelector(':scope>.rc20SectionToggle')])if(n&&n.style.getPropertyValue('display')!=='none')n.style.setProperty('display','none','important');
 const orientation=E('p412LandscapeToggle'),slot=E('p423LandscapeSlot');if(orientation&&orientation.parentElement!==slot)slot.append(orientation);
 const prep=E('p429PrepareTool'),prepSlot=E('p430PrepareSlot');if(prep&&prepSlot&&prep.parentElement!==prepSlot)prepSlot.append(prep);if(prep&&prep.getAttribute('aria-describedby')!=='p431PrepType p431PrepPct')prep.setAttribute('aria-describedby','p431PrepType p431PrepPct');syncPrep();
 // Reopen at this compact group, without forcing a scroll jump inside it.
 const heading=rail.querySelector(':scope>.ayahSideHead');if(heading&&heading.nextElementSibling!==group)heading.insertAdjacentElement('afterend',group);
 return true;
}
function queue(){if(!queued)queued=w.requestAnimationFrame(mount)}
function start(){
 const rail=E('ayahSideRail');if(rail&&!railWatch){railWatch=new MutationObserver(queue);railWatch.observe(rail,{attributes:true,attributeFilter:['class']});}
 watch=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'&&([...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(['ayahSideRail','v14PrintQuick','v181FontPrimary','p412LandscapeToggle','p429PrepareTool','p423DisplayTools'].includes(n.id)||n.querySelector?.('#v14PrintQuick,#v181FontPrimary,#p412LandscapeToggle,#p429PrepareTool')))))){queue();queueArchive()}});
 watch.observe(d.body,{childList:true,subtree:true});mount();watchNumber();enterDefault();watchArchive();
}
w.__BASAIR_P423_DISPLAY_TOOLS__=Object.freeze({mount,tab,status});
if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);
