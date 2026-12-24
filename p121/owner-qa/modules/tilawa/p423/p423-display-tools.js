/* P423 display group: move native controls, never duplicate them or replace
   their handlers. Prints, digital fonts and landscape orientation are peers. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P423_DISPLAY_TOOLS__)return;
const E=id=>d.getElementById(id),KEY='basair:p423:display-tools-tab:v1';
let selected='',queued=0,watch=null,railWatch=null,group=null;
try{selected=localStorage.getItem(KEY)||''}catch(_){}
const el=(tag,cls,txt)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
const btn=(id,txt,aria)=>{const n=el('button','p423-display-tab',txt);n.id=id;n.type='button';if(aria)n.setAttribute('aria-label',aria);return n};
const css=el('style');css.id='p423DisplayToolsStyle';css.textContent=`
#ayahSideRail #p423DisplayTools{box-sizing:border-box;direction:rtl;min-width:0;width:100%;margin:3px 0 8px!important;padding:9px!important;border:1px solid color-mix(in srgb,var(--green,#125d46) 28%,var(--line,#c6d8cd));border-radius:15px;background:var(--paper2,#f6faf6);color:var(--ink,#173b30);box-shadow:0 2px 9px #0000000b}
#p423DisplayTools .p423-display-heading{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:0 0 7px;line-height:1.25}
#p423DisplayTools .p423-display-heading b{font-size:.79rem;color:var(--green,#125d46);font-weight:800}
#p423DisplayTools .p423-display-heading small{font-size:.56rem;color:var(--muted,#65756d);text-align:left;white-space:normal}
#p423DisplayTools .p423-display-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;align-items:stretch;margin:0 0 8px}
#p423DisplayTools .p423-display-tab,#p423LandscapeSlot #p412LandscapeToggle{width:100%!important;min-width:0!important;min-height:40px!important;line-height:1.15!important;box-sizing:border-box!important;padding:5px 4px!important;margin:0!important;border:1px solid var(--line,#c5d7cd)!important;border-radius:9px!important;color:var(--ink,#173b30)!important;background:var(--paper,#fff)!important;font:inherit;font-size:.65rem!important;font-weight:800!important;text-align:center!important;white-space:normal!important;overflow-wrap:anywhere}
#p423DisplayTools .p423-display-tab[aria-selected="true"],#p423LandscapeSlot #p412LandscapeToggle[aria-pressed="true"]{color:#fff!important;background:var(--green,#125d46)!important;border-color:var(--green,#125d46)!important}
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
@media(max-width:320px){#p423DisplayTools{padding:6px!important}#p423DisplayTools .p423-display-heading small{font-size:.5rem}#p423DisplayTools .p423-display-tab,#p423LandscapeSlot #p412LandscapeToggle{font-size:.59rem!important}}
`;d.head.append(css);
function save(k){selected=k;try{localStorage.setItem(KEY,k)}catch(_){}}
function tab(k,persist=true){
 if(!group||(k!=='prints'&&k!=='fonts'))return false;
 if(persist)save(k);else selected=k;
 const prints=k==='prints',p=E('p423DisplayPrintPane'),f=E('p423DisplayFontPane');
 p.hidden=!prints;f.hidden=prints;
 E('p423DisplayPrints').setAttribute('aria-selected',String(prints));E('p423DisplayFonts').setAttribute('aria-selected',String(!prints));
 return true;
}
function status(){
 const font=E('v181FontPrimary'),print=E('v14PrintQuick'),orientation=E('p412LandscapeToggle');
 return {mounted:!!group?.isConnected,tab:selected,prints:print?.parentElement?.id,fonts:font?.parentElement?.id,orientation:orientation?.parentElement?.id,onePrint:d.querySelectorAll('#v14PrintQuick').length===1,oneFont:d.querySelectorAll('#v181FontPrimary').length===1,oneLandscape:d.querySelectorAll('#p412LandscapeToggle').length===1};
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
  nav.append(p,f,orient);
  const pp=el('div'),fp=el('div');pp.id='p423DisplayPrintPane';fp.id='p423DisplayFontPane';pp.setAttribute('role','tabpanel');fp.setAttribute('role','tabpanel');pp.setAttribute('aria-labelledby',p.id);fp.setAttribute('aria-labelledby',f.id);
  group.append(heading,nav,pp,fp);
  group.addEventListener('click',e=>{
   if(e.target?.closest?.('[data-v181font="kufi"]')&&w.__BASAIR_P423_PAGE_LAYOUT__?.selectKufi?.()){e.preventDefault();e.stopPropagation();}
  },true);
  const head=rail.querySelector(':scope>.ayahSideHead');rail.insertBefore(group,head?.nextSibling||rail.firstChild);
  p.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();tab('prints')});
  f.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();tab('fonts')});
  if(!['prints','fonts'].includes(selected)){let mode='original';try{mode=localStorage.getItem('stableFont')||mode}catch(_){}selected=mode==='original'?'prints':'fonts';}
  tab(selected,false);
 }
 // Existing owners occasionally normalize the rail. Relocate only if moved,
 // with no copies and no changes to their event registrations or state.
 const pp=E('p423DisplayPrintPane'),fp=E('p423DisplayFontPane');
 if(print.parentElement!==pp)pp.append(print);
 if(font.parentElement!==fp)fp.append(font);
 if(font.getAttribute('data-rc20-open')!=='1')font.setAttribute('data-rc20-open','1');
 // Legacy cards have their own full-window titles. The grouped card already
 // supplies these headings; suppress only the duplicate decorative titles.
 for(const n of [print.querySelector('.v14PrintQuickHead'),font.querySelector(':scope>.v181FontHead'),font.querySelector(':scope>.rc20SectionToggle')])if(n&&n.style.getPropertyValue('display')!=='none')n.style.setProperty('display','none','important');
 const orientation=E('p412LandscapeToggle'),slot=E('p423LandscapeSlot');if(orientation&&orientation.parentElement!==slot)slot.append(orientation);
 // Reopen at this compact group, without forcing a scroll jump inside it.
 const heading=rail.querySelector(':scope>.ayahSideHead');if(heading&&heading.nextElementSibling!==group)heading.insertAdjacentElement('afterend',group);
 return true;
}
function queue(){if(!queued)queued=w.requestAnimationFrame(mount)}
function start(){
 const rail=E('ayahSideRail');if(rail&&!railWatch){railWatch=new MutationObserver(queue);railWatch.observe(rail,{attributes:true,attributeFilter:['class']});}
 watch=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'&&([...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(['ayahSideRail','v14PrintQuick','v181FontPrimary','p412LandscapeToggle','p423DisplayTools'].includes(n.id)||n.querySelector?.('#v14PrintQuick,#v181FontPrimary,#p412LandscapeToggle'))))))queue()});
 watch.observe(d.body,{childList:true,subtree:true});mount();
}
w.__BASAIR_P423_DISPLAY_TOOLS__=Object.freeze({mount,tab,status});
if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);
