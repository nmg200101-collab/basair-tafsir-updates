/* P428: responsive verified landscape turns, directional local decode and outgoing face reuse. P426: temporary safe inspection fit; P425 reuse verified adjacent spread fits; P424 bidirectional prepared spreads, physical RTL navigation arrows and anchored pinch/pan. Canonical reader owns audio, edition and page. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P412_SPREAD__)return;
 const E=id=>d.getElementById(id), MAX=604, view=w.matchMedia('(orientation: landscape)');
 const isLandscape=()=>{const vv=w.visualViewport;return view.matches&&w.innerWidth>w.innerHeight&&(!vv||Math.abs((vv.scale||1)-1)>.02||vv.width>vv.height)};
 const syncViewport=()=>{overlay?.toggleAttribute('data-p412-portrait-viewport',!isLandscape())};
 // The legacy side handle and the bottom dockTools run the same RC20 rail.
 // Keep the handle as fallback whenever the real dock disappears, including
 // focused/other reading contexts. No extra controls, polling or page owner.
 let dockObserved=null,dockButtonObserved=null,handleObserved=null,dockFrame=0,collapsedHandle=null,dockResize=null;
 const undoCollapsedHandle=()=>{if(collapsedHandle){collapsedHandle.node.inert=collapsedHandle.inert;if(collapsedHandle.aria===null)collapsedHandle.node.removeAttribute('aria-hidden');else collapsedHandle.node.setAttribute('aria-hidden',collapsedHandle.aria);collapsedHandle=null}};
 function checkDockTools(){
  dockFrame=0;
  const root=E('mushafReader'),dock=dockObserved,button=dockButtonObserved,handle=handleObserved;
  const eligible=!!root?.classList.contains('active')&&d.body.matches('.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher,.v180FocusMode,.reader-controls-hidden)')&&!!dock&&!!button&&!!handle&&dock.contains(button)&&!dock.hidden&&!button.hidden&&dock.getAttribute('aria-hidden')!=='true';
  let shown=false;if(eligible){const b=button.getBoundingClientRect(),ds=w.getComputedStyle(dock),bs=w.getComputedStyle(button),vv=w.visualViewport;
   shown=ds.display!=='none'&&ds.visibility==='visible'&&Number(ds.opacity)>0&&bs.display!=='none'&&bs.visibility==='visible'&&Number(bs.opacity)>0&&bs.pointerEvents!=='none'&&b.width>=24&&b.height>=24&&b.left>=0&&b.top>=0&&b.right<=Math.min(w.innerWidth,vv?.width||w.innerWidth)+1&&b.bottom<=Math.min(w.innerHeight,vv?.height||w.innerHeight)+1
  }
  if(collapsedHandle&&(!shown||collapsedHandle.node!==handle))undoCollapsedHandle();
  if(shown&&!collapsedHandle){collapsedHandle={node:handle,inert:handle.inert,aria:handle.getAttribute('aria-hidden')};handle.inert=true;handle.setAttribute('aria-hidden','true')}
  d.body.toggleAttribute('data-p412-dock-tools-available',shown);
 }
 function queueDockTools(){if(!dockFrame)dockFrame=w.requestAnimationFrame(checkDockTools)}
 function watchDockTools(){
  const dock=E('mushafDock'),button=E('dockTools'),handle=E('ayahSideHandle');
  if(dock===dockObserved&&button===dockButtonObserved&&handle===handleObserved)return;
  dockResize?.disconnect();dockObserved=dock;dockButtonObserved=button;handleObserved=handle;
  if(w.ResizeObserver&&(dock||button)){dockResize??=new w.ResizeObserver(queueDockTools);if(dock)dockResize.observe(dock);if(button)dockResize.observe(button)}
  queueDockTools()
 }

 // OTA-only compatibility on the exact installed V735 static page. Do not
 // reload p356-wide.js: its original singleton already owns native wide mode.
 // Scope its existing stylesheet to periods when P412 does NOT own the page.
 // Runtime loader catches a mismatch before committing a signed trial.
 function installOtaStaticGuards(){
  if(w.BasairUniversalOTA?.baseVersion!==735)throw Error('R98 OTA requires exact V735 runtime');
  const wide=E('p356LandscapeStyle'),rc=E('basair-rc20-page-tools-css'),theme=E('theme');
  const legacy='html body.v132TilawaSession.reader-active ';
  const rcAnchor='/* RC20: one calm tools rail, accordion-first, no duplicate legacy page-tool tabs. */';
  if(!wide||!rc||!theme||wide.textContent.split(legacy).length!==6||!rc.textContent.includes(rcAnchor)||rc.textContent.includes('/* R83: compact the existing native controls'))
   throw Error('R98 OTA static V735 ownership/style contract mismatch');
  wide.textContent=wide.textContent.split(legacy).join('html body.v132TilawaSession.reader-active:not([data-p412-native-owner]) ')+
   '\nhtml body[data-p412-native-owner] #p356WideToggle{display:none!important}\n';
  wide.dataset.p412OtaOwnerGate='1';
  // Reproduce the scoped R83/R84 static CSS changes on the existing style
  // node, preserving source order and the original event handlers.
  const compact=`
/* R83: compact the existing native controls; no new sheet or reader layer. */
@media(orientation:portrait){
 html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open{
   top:auto!important;bottom:max(5px,env(safe-area-inset-bottom))!important;height:auto!important;max-height:68dvh!important;
   width:min(93vw,460px)!important;padding:7px 9px 10px!important;border-radius:17px!important;
   overscroll-behavior:contain!important;overflow-y:auto!important;
 }
 html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open .v140SideHead{
   top:-7px!important;padding:4px 4px 6px!important;margin:0 -2px 5px!important;background:var(--paper)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important
 }
 html body:has(#tilawaIndex.active,#mushafReader.active):not(.h25-hifz,.h90-review,.h100-teacher) #v211DownloadSheet.open .v211Panel{
   max-height:72dvh!important;padding-block:8px!important;overscroll-behavior:contain!important
 }
}
/* Existing top night control, not a duplicate button in the reading surface. */
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #sequenceSheetV10.open .sequenceShadeV10{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(14,37,30,.28)!important}
html body.v132TilawaSession.reader-active[data-p412-dock-tools-available]:not(.h25-hifz,.h90-review,.h100-teacher,.v180FocusMode,.reader-controls-hidden) #ayahSideHandle#ayahSideHandle{clip-path:inset(50%)!important;min-width:0!important;min-height:0!important;width:0!important;height:0!important;padding:0!important;border:0!important;overflow:hidden!important}
@media(orientation:portrait){
/* R105: use genuine reserved header flow, not an overlay. The visual
     glyph is small but the one existing button retains its full 44px target. */
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top{display:grid!important;grid-template-columns:minmax(0,1fr) 44px!important;direction:rtl!important;align-items:center!important;gap:4px!important;padding:2px max(6px,env(safe-area-inset-right,0px)) 2px max(6px,env(safe-area-inset-left,0px))!important;min-height:48px!important;height:48px!important;max-height:48px!important;box-sizing:border-box!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top>.v115TopRight{display:none!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top>.v191Brand{grid-column:1!important;grid-row:1!important;display:grid!important;grid-template-columns:minmax(0,calc(50% + 5px)) 34px minmax(0,1fr)!important;align-items:center!important;width:100%!important;min-width:0!important;margin:0!important;padding:0!important;gap:4px!important;overflow:hidden!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top>.v191Brand>img{grid-column:2!important;grid-row:1!important;justify-self:center!important;width:32px!important;height:32px!important;max-width:32px!important;max-height:32px!important;min-width:0!important;margin:0!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top>.v191Brand>span:not(#b265TilawaBrand){grid-column:1!important;grid-row:1!important;min-width:0!important;max-width:100%!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;justify-self:start!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top>.v191Brand>#b265TilawaBrand{grid-column:3!important;grid-row:1!important;min-width:0!important;max-width:100%!important;margin:0!important;padding:0!important;border:0!important;justify-self:end!important;overflow:hidden!important;text-align:right!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top>.v191Brand>#b265TilawaBrand[hidden]{display:none!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top>.v191Brand>#b265TilawaBrand :is(b,small){display:block!important;max-width:100%!important;min-width:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top>.v115TopSide:has(>#theme){grid-column:2!important;grid-row:1!important;display:grid!important;place-items:center!important;width:44px!important;min-width:44px!important;max-width:44px!important;height:44px!important;min-height:44px!important;margin:0!important;padding:0!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top #theme#theme{position:relative!important;inset:auto!important;transform:none!important;min-width:44px!important;min-height:44px!important;width:44px!important;height:44px!important;max-width:44px!important;max-height:44px!important;margin:0!important;padding:0!important;color:var(--green,#176753)!important;background:transparent!important;border:0!important;box-shadow:none!important;border-radius:10px!important;font-size:19px!important;line-height:1!important;z-index:auto!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top>#theme#theme{grid-column:2!important;grid-row:1!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top #theme#theme:focus-visible{outline:2px solid var(--green,#176753)!important;outline-offset:-3px!important}
 html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>header.top.v191Top.v191Top #theme#theme:active{background:var(--soft,#e7eee7)!important}
}
html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>.top.v191Top .v115TopSide:has(>#theme){
 display:flex!important;align-items:center!important;visibility:visible!important;justify-content:flex-start!important
}
html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>.top.v191Top .v115TopSide:has(>#theme)>:not(#theme){display:none!important}
html body.v132TilawaSession.reader-active:not(.basair-easy-ui,.h25-hifz,.h90-review,.h100-teacher)>.app>.top.v191Top #theme{
 display:grid!important;place-items:center!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;touch-action:manipulation
}
`;
  rc.textContent=rc.textContent.replace(rcAnchor,rcAnchor+'\n'+compact)+`
/* R100: owner phone feedback. The existing tools rail is a compact,
   single bottom sheet; keep genuine Quran page visible behind the shade. */
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher):has(#ayahSideRail.rc20ToolsRail.open)>.app>.top.v191Top,html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher):has(#ayahSideRail.rc20ToolsRail.open)>.app>.top.v191Top *{
 pointer-events:none!important;
 /* Keep the native header painted and in its existing layout. The sheet no
    longer overlaps it; the modal shade receives background touches. */
}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideShade.open{
 background:rgba(14,37,30,.18)!important;opacity:1!important;
 backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
 pointer-events:auto!important;
}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open{
 position:fixed!important;inset:auto!important;top:auto!important;right:auto!important;
 left:50%!important;bottom:max(6px,env(safe-area-inset-bottom,0px))!important;
 width:min(96vw,580px)!important;min-width:0!important;max-width:calc(100vw - 10px)!important;
 height:auto!important;min-height:0!important;max-height:66dvh!important;box-sizing:border-box!important;margin:0!important;
 padding:6px 8px 8px!important;border:1px solid var(--line)!important;border-radius:17px!important;
 background:var(--paper)!important;box-shadow:0 -4px 18px #00000018!important;
 overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain!important;
 touch-action:pan-y!important;scrollbar-gutter:stable;transform:translateX(-50%)!important;transition:none!important;z-index:1000002!important;
 display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;align-content:start!important;align-items:start!important;gap:5px!important;
}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open>*{grid-column:1/-1;min-width:0!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open>.v140SideHead{
 position:sticky!important;top:-6px!important;z-index:25!important;margin:-1px 0 1px!important;
 padding:3px 2px!important;min-height:44px!important;background:var(--paper)!important;
 backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open>.v140SideHead b{font-size:.9rem!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open>.v140SideHead small{display:none!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #ayahSideClose{width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p423DisplayTools{margin:0!important;padding:6px!important;border-radius:12px!important;box-shadow:none!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p423DisplayTools .p423-display-heading{margin:0 0 4px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p423DisplayTools .p423-display-nav{gap:4px!important;margin-bottom:4px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p423DisplayTools .p423-display-tab,html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p423LandscapeSlot #p412LandscapeToggle{min-height:44px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p423DisplayTools #v181FontPrimary .v181FontChoices>button,html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p423DisplayTools #p423SizeExpand,html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #v194s2VisualPanel .rc20VisualToggle{min-height:44px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p423DisplayTools #v181FontMinus,html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p423DisplayTools #v181FontPlus{min-width:44px!important;min-height:44px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p423DisplayTools #v181FontPrimary .v181FontSize{margin:0 0 4px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p430PrepareSlot{margin-top:4px!important;padding:4px 0!important;gap:4px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p430PrepareSlot #p429PrepareTool{min-height:44px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open>:is(#b252MeaningTools,#b252DivineColorTools):not([open]){grid-column:auto!important;margin:0!important;min-width:0!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open>:is(#b252MeaningTools,#b252DivineColorTools)[open]{grid-column:1/-1!important;margin:0!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open>:is(#b252MeaningTools,#b252DivineColorTools)>:is(summary,.b252DivineToggle){min-height:44px!important;padding:5px 6px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open>:is(#b252MeaningTools,#b252DivineColorTools) small{overflow-wrap:anywhere}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #v175ToolGroups{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;align-items:start!important;gap:5px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #v175ToolGroups>details[open]{grid-column:1/-1}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #v175ToolGroups>.v175ToolGroup{min-width:0!important;margin:0!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #v175ToolGroups>.v175ToolGroup:not([open]){overflow:hidden!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #v175ToolGroups>.v175ToolGroup[open]{overflow:visible!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #v175ToolGroups>.v175ToolGroup>summary{min-height:44px!important;padding:5px 6px!important;grid-template-columns:26px minmax(0,1fr) 13px!important;gap:4px!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #v175ToolGroups>.v175ToolGroup>summary b{font-size:.70rem!important;overflow-wrap:anywhere}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #v175ToolGroups>.v175ToolGroup>.v175ToolBody,html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #p423DisplayTools [role="tabpanel"]:not([hidden]){overflow:visible!important;max-height:none!important;height:auto!important;min-width:0!important}
html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #b252R92ResetEntry{min-height:44px!important;margin:0!important;padding:5px 6px!important}
@media(max-width:345px){
 html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open>:is(#b252MeaningTools,#b252DivineColorTools){grid-column:1/-1!important}
 html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open #v175ToolGroups{grid-template-columns:minmax(0,1fr)!important}
}
@media(orientation:landscape){
 html body.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher) #ayahSideRail.rc20ToolsRail.open{width:min(92vw,720px)!important;max-height:72dvh!important}
}
`;
  rc.dataset.p412OtaR99='1';rc.dataset.p412OtaR100='1';
  rc.dataset.p412OtaR84='1';
  theme.type='button';
 const syncTheme=()=>{const on=d.body.classList.contains('dark'),reader=d.body.matches('.v132TilawaSession.reader-active:not(.h25-hifz,.h90-review,.h100-teacher)'),label=on?'الوضع النهاري':'الوضع الليلي',icon=reader?(on?'☀':'☾'):'◐';if(theme.getAttribute('aria-label')!==label)theme.setAttribute('aria-label',label);if(theme.getAttribute('aria-pressed')!==String(on))theme.setAttribute('aria-pressed',String(on));if(theme.title!==label)theme.title=label;if(theme.textContent!==icon)theme.textContent=icon;};
 new MutationObserver(()=>{syncTheme();queueDockTools()}).observe(d.body,{attributes:true,attributeFilter:['class']});syncTheme();watchDockTools();
 }
 installOtaStaticGuards();
 function syncLegacyNativeOwner(){
  const b=d.body;if(!b)return;
  const on=ownsNativeSurface();
  if(on){if(!b.hasAttribute('data-p412-native-owner'))b.setAttribute('data-p412-native-owner','1')}
  else if(b.hasAttribute('data-p412-native-owner'))b.removeAttribute('data-p412-native-owner');
 }

 const C=()=>w.__BASAIR_B345_SEQUENCE__, rail=()=>E('ayahSideRail');
 const valid=n=>Number.isInteger(+n)&&+n>=1&&+n<=MAX?+n:0;
 const pref=(k,f)=>{try{return w.localStorage.getItem(k)||f}catch(_){return f}};
 const current=()=>valid(E('readerPageInput')?.value)||valid(w.currentPage)||1;
 const leftOf=p=>p-(p+1)%2;
 const edition=()=>{
  // Read the selected route, not a stale class during a font/print transition.
  const font=pref('stableFont','original'), digital=d.body?.classList.contains('stableDigital');
  if(font!=='original')return digital?'digital:'+font:'not-supported';
  if(digital)return 'not-supported';
  const reader=E('mushafReader'), adapter=w.__BASAIR_P413_SPREAD_EDITION__;
  const newKey=adapter?.key(reader);if(newKey)return newKey;
  if(reader?.hasAttribute('data-p233-edition'))return 'not-supported';
  const k=pref('v129PrintMode','original');
  return k==='original'||k==='muallam'?'original':k==='tajwid'?'tajwid':'not-supported';
 };
 let appearanceKey='',intent=null,inflight=null,retryAt=0,navEpoch=0,zoom=1,canonicalCommit=null,inspection=false;
 const visualZoom=()=>inspection?1:zoom;
 const cache=new Map(),failures=new Map(),warmRetry=new Map(),MAX_WARM=2;
 const verifiedAyahs=new WeakMap();let portraitWarm=null,portraitIdle=0;
 function recordAyahs(leaf,page,profile,hash){
  const catalog=w.__BASAIR_P228_SOURCE_WORD_CATALOG__?.pages?.[page-1];
  if(!profile||catalog?.sourceSha256!==hash)return;
  const rows=w.__BASAIR_P228_EXACT_AYAHS__?.prepare?.(catalog,profile,hash);
  if(!Array.isArray(rows)||!rows.length)return;
  const ratio=profile.width/profile.height;
  if(!Number.isFinite(ratio)||rows.some(r=>!Array.isArray(r.rect)||r.rect.length!==4||r.rect.some(x=>!Number.isFinite(x))||r.rect[0]<-.001||r.rect[1]<-.001||r.rect[0]+r.rect[2]>1.001||r.rect[1]+r.rect[3]>1.001))return;
  verifiedAyahs.set(leaf,Object.freeze({page,ratio,rows:Object.freeze(rows.map(r=>Object.freeze({s:r.s,a:r.a,g:r.g,rect:Object.freeze(r.rect.map(v=>100*v))})))}));
 }
 async function originalAyahs(leaf,page,img,src){
  // Resolve only the bytes of the actual local displayed source. Never
  // download a second external source or infer geometry from a page number.
  try{
   const u=new URL(src,d.baseURI),local=u.protocol==='blob:'||u.protocol==='data:'||u.origin===w.location.origin&&['https:','http:','file:'].includes(u.protocol);
   if(!local)return;
   const catalog=w.__BASAIR_P228_SOURCE_WORD_CATALOG__?.pages?.[page-1],digest=w.__BASAIR_P244_OFFLINE__?.digest;
   if(!catalog||!digest||catalog.sourceSize?.[0]!==img.naturalWidth||catalog.sourceSize?.[1]!==img.naturalHeight)return;
   const blob=await (await w.fetch(src,{cache:'force-cache'})).blob(),hash=await digest(blob);
   if(hash!==catalog.sourceSha256||img.currentSrc!==src&&img.src!==src)return;
   const [width,height]=catalog.sourceSize;recordAyahs(leaf,page,{sourceWidth:width,sourceHeight:height,width,height,x:0,y:0,scale:1,crop:[0,0,width,height]},hash);
  }catch(_){}
 }
 let warmTask=null,navDirection=1,retainedHits=0,obsoleteRenders=0;
 const fitted=new WeakMap();let fitRuns=0,fitReuses=0,firstReadyMs=0,lastReadyMs=0,lastReadyPage=0,lastReadyWarm=false,lastInput=0,lastCommit=0,warmIdle=0,fitIdle=0;
 const fitKinds={foreground:0,destination:0,adjacent:0};let fitBlocked=0,warmBlocked=0;
 const appearanceStamp=()=>[pref('stableFrameStyle','green'),pref('stableFrameColor',''),pref('basair:p243:frame-color:v1',''),d.body.classList.contains('dark'),pref('v129TextColor','auto'),pref('v129Outline','off')].join('|');
 const fitSignature=(k)=>[k,spread?.clientWidth,spread?.clientHeight,visualZoom(),appearanceStamp(),pref('stableFont','original'),w.__BASAIR_P423_PAGE_LAYOUT__?.fontReady?.(),w.__BASAIR_P423_PAGE_LAYOUT__?.fontEpoch?.(),w.__BASAIR_P423_PAGE_LAYOUT__?.verifiedFont?.().ready||false,w.devicePixelRatio].join('|');
 const zoomLevels=[1,1.15,1.35,1.6,2,2.5],MAX_ZOOM=zoomLevels.at(-1),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const normalizedZoom=n=>Number.isFinite(+n)?Math.round(clamp(+n,1,MAX_ZOOM)*1000)/1000:1;
 try{zoom=normalizedZoom(pref('basair:landscape:zoom:v1','1'))}catch(_){}
 let pinch=null,pan=null,gestureBlocked=false,gestureFrame=0,suppressClickUntil=0,lastAnchor=null,pinchCommits=0,panMoves=0;
 const contacts=new Map();
 let enabled=false,shown=0,serial=0,pending='',last='',fitFrame=0,indicator=null;
 let overlay, spread, prev, next, live, toggle, refreshTimer, browse=0, followToken=null, stopPage=0;
 let controlsHidden=false, shownEdition='', switchTarget='', urls=new WeakMap(), checkedAt=0, lastFitProof=null, fitting=false,lastFitSignature='',lastFitNodes=[];
 const dispose=nodes=>{for(const n of nodes||[]){const url=urls.get(n);if(url){URL.revokeObjectURL(url);urls.delete(n)}}};
 function dropEntry(key){const t=cache.get(key);if(!t)return;cache.delete(key);t.p.then(nodes=>{if(!t.claimed)dispose(nodes)},()=>{})}
 function cancelWarm(){
  if(warmIdle){w.clearTimeout(warmIdle);warmIdle=0}
  if(fitIdle){if(w.cancelIdleCallback)w.cancelIdleCallback(fitIdle);else w.clearTimeout(fitIdle);fitIdle=0}
 }
 function dropWarm(){cancelWarm();for(const key of [...cache.keys()])dropEntry(key);failures.clear();warmRetry.clear()}
 function clearSpread(){if(spread){cancelGesture();dispose([...spread.children]);spread.replaceChildren()}}
 const modal=()=>['navSheet','quranSearchSheet','sequenceSheetV10','ayahSideRail','textSelectSheet','markSheet','sheet','tafsirSheet','fontSheet','readerMoreSheet','v194TFWord'].some(id=>E(id)?.classList.contains('open'));
 const orientation=on=>{try{const bridge=w.BasairNativeMushaf;if(typeof bridge?.setReaderLandscape==='function'){bridge.setReaderLandscape(!!on);return true}}catch(_){}return false};
 const follow=()=>w.__BASAIR_P415_LANDSCAPE_FOLLOW__;
 const sheet=()=>E('sequenceSheetV10')?.classList.contains('open');
 const mount=(tag,cls,label)=>{
  const e=d.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;return e;
 };
 function button(cls,label,fn,id){
  const e=mount('button',cls,label);e.type='button';if(id)e.id=id;e.addEventListener('click',fn);return e;
 }
 let t04ScopedCss="",t04Forecast=null,t04Stats={ready:0,cancel:0,fail:0};
 function styles(){
  const s=mount('style');s.textContent=`
   #basairP412Spread[hidden],#p412LandscapeToggle[hidden]{display:none!important}
   #p412LandscapeToggle{width:100%;min-height:44px;text-align:start;border:1px solid currentColor;color:inherit;background:transparent;border-radius:10px;padding:6px 12px}
   #basairP412Spread{position:fixed;inset:0;z-index:1000000;display:grid;grid-template-columns:clamp(41px,6.4vw,57px) minmax(0,1fr) clamp(41px,6.4vw,57px);grid-template-rows:minmax(0,1fr);direction:rtl;gap:3px;padding:max(2px,var(--p412-safe-top,env(safe-area-inset-top,0px))) max(3px,var(--p412-safe-right,env(safe-area-inset-right,0px))) max(2px,var(--p412-safe-bottom,env(safe-area-inset-bottom,0px))) max(3px,var(--p412-safe-left,env(safe-area-inset-left,0px)));box-sizing:border-box;color:var(--p412-chrome-ink,#234c40);background:var(--p412-chrome,#edf3ef);touch-action:pan-y;max-width:none;max-height:none;overflow:hidden}
   #basairP412Spread[data-p496-portrait-hold="1"]{pointer-events:none!important}
   #basairP412Spread[data-p412-portrait-viewport]:not([data-p496-portrait-hold]){display:none!important}
   #basairP412Spread[data-p412-portrait-viewport][data-p496-portrait-hold="1"]{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important}
    #basairP412Spread[data-p412-portrait-viewport][data-p496-portrait-hold="1"]>header,#basairP412Spread[data-p412-portrait-viewport][data-p496-portrait-hold="1"]>footer{display:none!important}
    #basairP412Spread[data-p412-portrait-viewport][data-p496-portrait-hold="1"] .p412-spread{position:relative!important;display:block!important;width:100%!important;height:100%!important;overflow:hidden!important}
    #basairP412Spread[data-p412-portrait-viewport][data-p496-portrait-hold="1"] .p412-leaf:not([data-p496-held-leaf="1"]){display:none!important}
    #basairP412Spread[data-p412-portrait-viewport][data-p496-portrait-hold="1"] .p412-leaf[data-p496-held-leaf="1"]{position:absolute!important;inset:auto!important;top:50%!important;left:50%!important;margin:0!important;transform-origin:center center!important;transform:translate(-50%,-50%) scale(var(--p496-held-scale,1))!important}
   /* Compact rails occupy unused horizontal space, never page height. */
   #basairP412Spread,#basairP412Spread *{-webkit-text-size-adjust:none!important;text-size-adjust:none!important}
   #basairP412Spread>header,#basairP412Spread>footer{position:static!important;inset:auto!important;display:flex!important;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:3px;direction:rtl;min-width:0;min-height:0;width:100%!important;height:100%!important;max-height:none!important;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:2px 0!important;margin:0!important;background:transparent!important;box-sizing:border-box;touch-action:pan-y}
   #basairP412Spread>header::-webkit-scrollbar,#basairP412Spread>footer::-webkit-scrollbar{display:none}
   #basairP412Spread button{flex:0 0 auto;min-height:38px;max-width:100%;width:100%;min-width:0;color:inherit;background:var(--p412-action,#fff);border:1px solid var(--p412-chrome-border,#b9d0c5);border-radius:8px;padding:2px 1px;font:inherit;font-size:clamp(9px,1.45vw,12px)!important;line-height:1.1!important;white-space:normal;overflow-wrap:anywhere;touch-action:manipulation;box-sizing:border-box}
   #basairP412Spread .p412-tool{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px}
   #basairP412Spread .p412-tool span{font-size:17px!important;font-weight:bold;line-height:1!important}
   #basairP412Spread .p412-tool small{font-size:9px!important;line-height:1.04!important}
   #basairP412Spread .p412-tool span{font-size:15px!important}
   #basairP412Spread .p412-tool{min-height:36px;gap:1px}
   #basairP412Spread .p423-inline-ops{display:flex;gap:2px;flex:none;flex-direction:row}
   #basairP412Spread .p423-inline-ops button{flex:1 1 0!important;font-size:10px!important;min-height:30px}
   #basairP412Spread .p423-retry{min-height:28px!important;color:#aa4b27}
   #basairP412Spread .p423-preview-stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;visibility:hidden;pointer-events:none;z-index:-1;overflow:hidden}
   #basairP412Spread .p412-spread{touch-action:none!important;overscroll-behavior:contain;scrollbar-width:none}
   #basairP412Spread .p412-spread::-webkit-scrollbar{display:none}
   #basairP412Spread.p423-zoomed .p412-spread{overflow:auto;justify-content:safe center;align-items:safe center;touch-action:none!important;cursor:grab}
   #basairP412Spread .p412-spread:not(.p414-curling){overflow:hidden}
   #basairP412Spread.p423-zoomed .p412-spread:not(.p414-curling){overflow:auto}
   #basairP412Spread.p426-inspection-fit .p412-spread{overflow:hidden!important;justify-content:center!important;align-items:center!important;cursor:default!important}
   #basairP412Spread .p412-spread.p424-pinching,#basairP412Spread .p412-spread.p424-panning{user-select:none;-webkit-user-select:none;cursor:grabbing}
   #basairP412Spread .p412-spread.p424-pinching{overflow:hidden!important}
   #basairP412Spread .p424-nav{min-height:38px;gap:2px}
   #basairP412Spread .p424-nav svg{display:block;width:20px;height:18px;direction:ltr;flex:none}
   #basairP412Spread .p424-nav small{white-space:nowrap;overflow-wrap:normal}
   #basairP412Spread button:disabled{opacity:.48}
   #basairP412Spread .p412-show-bars{position:absolute;top:max(3px,var(--p412-safe-top,env(safe-area-inset-top,0px)));left:max(3px,var(--p412-safe-left,env(safe-area-inset-left,0px)));width:32px;min-height:38px;z-index:8;opacity:.95}
   #basairP412Spread.p412-immersive{grid-template-columns:0 minmax(0,1fr) 34px;gap:0}
   #basairP412Spread.p412-immersive>header,#basairP412Spread.p412-immersive>footer{visibility:hidden}
   @media(max-height:300px){#basairP412Spread button{min-height:32px;padding:2px 1px}#basairP412Spread .p412-tool span{font-size:14px!important}#basairP412Spread .p412-tool small{font-size:9px!important}}
   .p412-spread{display:flex;direction:rtl;justify-content:center;align-items:center;min-width:0;min-height:0;isolation:isolate;position:relative}
   .p412-leaf{box-sizing:border-box;position:relative;overflow:hidden;display:block;padding:0;width:var(--p412-leaf-width,45%);height:var(--p412-leaf-height,100%);min-width:0;min-height:0;flex:none;color:var(--p412-ink,#151a17);background:var(--p412-paper,#fffdf8);box-shadow:0 1px 6px #0003}
   .p412-leaf[data-side="right"]{border-radius:0 3px 3px 0}
   .p412-leaf[data-side="left"]{border-radius:3px 0 0 3px}
   .p412-leaf img{-webkit-user-drag:none;user-select:none;display:block;max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain}
   body.dark #basairP412Spread .p412-leaf[data-edition="original"]>img{filter:invert(.92) hue-rotate(145deg) saturate(.58) brightness(calc(.72 * var(--b106-page-luminance,1))) contrast(1.12)!important;transition:none!important}
   .p412-leaf .p412-trim{position:absolute;inset:0;pointer-events:none;filter:var(--p412-trim-filter,none);visibility:var(--p412-trim-visibility,hidden)}
   .p412-leaf figcaption{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
   #basairP412Spread .p412-leaf[data-digital="1"] figcaption,#basairP412Spread .p423-page-head{position:absolute;z-index:20;left:50%;transform:translateX(-50%);width:max-content;max-width:76%;height:auto;clip-path:none;direction:rtl;font-family:Tahoma,Arial,sans-serif!important;font-weight:600;line-height:1!important;color:var(--p412-ink,#151a17);background:var(--p412-paper,#fffdf8);padding:0 4px;border:1px solid var(--p412-chrome-border,#b9d0c5);border-radius:6px;box-sizing:border-box;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none}
   #basairP412Spread .p412-leaf[data-digital="1"] figcaption{min-width:19px;font-size:var(--p423-footer-font,7px)!important;bottom:var(--p423-footer-inset,2px)}
   #basairP412Spread .p423-page-head{font-size:var(--p423-header-font,7px)!important;top:var(--p423-header-inset,2px)}
   #basairP412Spread .p412-leaf[data-p412-fit-failure] figcaption,#basairP412Spread .p412-leaf[data-p412-fit-failure] .p423-page-head{display:none!important}
   #basairP412Spread .p412-digital{position:relative;box-sizing:border-box;direction:rtl;display:grid!important;grid-template-rows:repeat(15,minmax(0,1fr))!important;grid-template-columns:minmax(0,1fr)!important;justify-items:stretch;align-items:stretch;overflow:hidden;min-height:0;min-width:0;height:100%!important;width:100%!important;padding:var(--p412-pad-y,14px) var(--p412-pad-x,14px) var(--p412-pad-bottom,14px)!important;font-family:var(--p412-font-family,var(--stable-font,serif))!important;color:var(--p412-ink,#2c261d);background:var(--p412-paper,#fff7e5);visibility:hidden}
   #basairP412Spread .p412-digital[data-p412-fit="ok"]{visibility:visible}
   #basairP412Spread .p412-digital>.stableFrame{inset:1px!important;pointer-events:none!important}
   /* Scope all metrics explicitly. Android WebView text autosizing and native
      reader styles must not reapply portrait sizes to the landscape copy. */
   #basairP412Spread .p412-digital .exactLine{min-width:0!important;width:100%!important;max-width:100%!important;min-height:0!important;height:100%!important;overflow:visible!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0!important;padding:0!important;box-sizing:border-box!important;font-family:var(--p412-font-family,var(--stable-font,serif))!important;font-size:var(--p412-font,8px)!important;line-height:var(--p412-lh,1.14)!important;white-space:nowrap!important;transform:none!important;text-indent:0!important;letter-spacing:normal!important}
   #basairP412Spread .p412-digital .unicodeLine{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex-wrap:nowrap!important;column-gap:var(--p412-gap,.13em)!important;white-space:nowrap!important;width:max-content!important;max-width:none!important;flex:none!important;margin:0!important;padding:0!important;font-family:var(--p412-font-family,var(--stable-font,serif))!important;font-size:var(--p412-font,8px)!important;line-height:var(--p412-lh,1.14)!important;transform:none!important}
   #basairP412Spread .p412-digital .b327Token{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;white-space:nowrap!important;font-family:var(--p412-font-family,var(--stable-font,serif))!important;font-size:var(--p412-font,8px)!important;line-height:var(--p412-lh,1.14)!important;margin:0!important;padding:0!important;gap:.1em!important}
   #basairP412Spread .p412-digital .quranWord{display:inline-block!important;flex:0 0 auto!important;font-family:var(--p412-font-family,var(--stable-font,serif))!important;font-size:var(--p412-font,8px)!important;line-height:var(--p412-lh,1.14)!important;color:var(--p412-ink,inherit)!important;-webkit-text-fill-color:currentColor!important;padding:0!important;margin:0!important;border:0!important;box-shadow:none!important;outline:0!important;transform:none!important;text-indent:0!important}
   #basairP412Spread .p412-digital .ayahMedallion{display:inline-grid!important;place-items:center!important;vertical-align:middle!important;font-family:Tahoma,Arial,sans-serif!important;font-size:calc(var(--p412-font,8px)*.67)!important;font-weight:700!important;line-height:1!important;min-width:1.72em!important;width:auto!important;height:1.72em!important;box-sizing:border-box!important;outline-offset:0!important;border-width:1px!important;padding:0 .12em!important;margin:0 .08em!important;flex:0 0 auto!important;color:var(--p412-mark-ink,#263d33)!important;-webkit-text-fill-color:currentColor!important;background:var(--p412-mark-paper,#fff8e7)!important;transform:none!important;text-indent:0!important}
   #basairP412Spread .p412-digital .exactLine .quranWord.divine{color:var(--p412-divine,inherit)!important;text-shadow:none!important}
   #basairP412Spread .p412-digital .exactLine.surah-header,#basairP412Spread .p412-digital .exactLine.bismillah{font-family:var(--p412-font-family,var(--stable-font,serif))!important;line-height:1.08!important}
   #basairP412Spread .p412-digital .quranWord:not(.divine),#basairP412Spread .p412-digital .ayahMedallion{text-shadow:none!important}
   #basairP412Spread .p412-live{min-width:0;width:100%;text-align:center;font-size:clamp(9px,1.45vw,12px)!important;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:clip;padding:4px 0;box-sizing:border-box;direction:ltr;font-variant-numeric:tabular-nums;font-weight:600;border-radius:6px;background:var(--p412-action,#fff);border:1px solid var(--p412-chrome-border,#b9d0c5)}
   #basairP412Spread .p412-fit-failure{display:none;position:absolute;inset:0;align-items:center;justify-content:center;text-align:center;padding:18px;background:var(--p412-paper,#fffdf8);color:var(--p412-ink,#151a17);font-size:13px}
   #basairP412Spread .p412-leaf[data-p412-fit-failure]>.p412-fit-failure{display:flex}
  `;t04ScopedCss=s.textContent.replaceAll("#basairP412Spread","#t04ForecastStage");(d.head||d.documentElement).append(s);
 }
 function build(){
  if(overlay)return;
  styles();overlay=mount('section');overlay.id='basairP412Spread';overlay.hidden=true;overlay.setAttribute('aria-label','المصحف الأفقي');
  const top=mount('header'), footer=mount('footer');
  const tool=(icon,label,fn,id,aria=label)=>{const b=button('p412-tool','',fn,id);b.append(mount('span','',icon),mount('small','',label));b.setAttribute('aria-label',aria);b.title=aria;return b};
  // Physical arrows are vector paths; RTL Unicode mirroring cannot reverse them.
  const nav=(dir,fn,id)=>{const prevDir=dir===-1,label=prevDir?'السابقة':'التالية',aria=prevDir?'الصفحتان السابقتان نحو اليمين':'الصفحتان التاليتان نحو اليسار';
   const b=button('p412-tool p424-nav','',fn,id);const ns='http://www.w3.org/2000/svg',svg=d.createElementNS(ns,'svg'),path=d.createElementNS(ns,'path');
   svg.setAttribute('viewBox','0 0 24 20');svg.setAttribute('aria-hidden','true');path.setAttribute('d',prevDir?'M3 10 H21 M14 3 L21 10 L14 17':'M21 10 H3 M10 3 L3 10 L10 17');path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','2.8');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);b.append(svg,mount('small','',label));b.setAttribute('aria-label',aria);b.title=aria;return b};
  const act=id=>{overlay.hidden=true;E(id)?.click()};
  top.setAttribute('aria-label','أدوات المصحف');footer.setAttribute('aria-label','التنقل والمتابعة');
  top.append(tool('↩','رجوع',()=>set(false),'p412Close','إنهاء العرض الأفقي'),
   tool('☰','الفهرس',()=>act('dockIndex'),'p412Index'),tool('⌕','بحث',()=>act('dockSearch'),'p412Search'),
   tool('ض','خط/طبعة',()=>{const control=E('p412PageTools');if(control?.dataset.p487Held==='1'){delete control.dataset.p487Held;return}void w.__BASAIR_P423_DISPLAY_TOOLS__?.cycleDisplay?.(control)},'p412PageTools','العرض التالي؛ اضغط مطولًا للخيارات'),
   tool('±','الحجم',()=>setZoom(step(1,true)),'p423Size','حجم الصفحتين: ضغط للتبديل، مطول لاستعادة الملاءمة'));
  indicator=mount('strong','p412-title','المصحف الأفقي');indicator.hidden=true;
  spread=mount('div','p412-spread');
  prev=nav(-1,()=>turn(-1),'p412Prev');
  next=nav(1,()=>turn(1),'p412Next');
  top.prepend(prev);live=mount('span','p412-live');live.setAttribute('role','status');
  const navOps=mount('div','p423-inline-ops');
  const smaller=button('','−',()=>setZoom(step(-1)),'p423SizeDown');smaller.setAttribute('aria-label','تصغير الصفحتين');
  const bigger=button('','+',()=>setZoom(step(1)),'p423SizeUp');bigger.setAttribute('aria-label','تكبير الصفحتين');
  navOps.append(smaller,bigger);top.append(navOps);
  const pause=tool('Ⅱ','إيقاف مؤقت',()=>follow()?.pause(),'p415FollowPause');
  const stop=tool('■','إيقاف',()=>{browse=0;intent=null;follow()?.stop();cancel()},'p415FollowStop');
  const followOptions=tool('⚙','إعدادات',()=>{const sh=E('sequenceSheetV10');if(!sh)return;overlay.hidden=true;sh.style.removeProperty('display');sh.classList.add('open');sh.setAttribute('aria-hidden','false');w.__BASAIR_P371_FOLLOW_SETTINGS__?.apply?.();w.__BASAIR_P371_AUDIO_PAGE_TIME__?.primePageDuration?.()},'p423FollowOptions','إعدادات متابعة التلاوة');
  const retry=tool('↻','إعادة',()=>{retryAt=0;failures.delete(intent?pairKey(intent.p,intent.k):pairKey(follow()?.session()?.page||current(),edition()));refresh()},'p423Retry','إعادة تحميل الصفحتين');retry.hidden=true;retry.classList.add('p423-retry');
  footer.append(next,live,
   tool('▶','متابعة',()=>act('dockSequence'),'p415FollowOpen','متابعة التلاوة'),
   pause,stop,followOptions,
   button('', 'الآية الحالية',()=>{browse=0;intent=null;cancel();refresh()},'p415FollowReturn'),
   tool('▤','التفسير',()=>act('dockTafsirStable'),'p412Tafsir'),
   tool('◐','ليلي',()=>{E('dockNight')?.click();scheduleFit()},'p412Night'),
   tool('⛶','ملء',()=>setBars(true),'p412HideBars'),retry);
  const show=button('p412-show-bars','☰',()=>setBars(false),'p412ShowBars');show.setAttribute('aria-label','إظهار الأدوات');show.hidden=true;
  overlay.append(top,spread,footer,show);
  d.body.append(overlay);w.__BASAIR_P423_DISPLAY_TOOLS__?.bindHold?.(E('p412PageTools'));bindGestures();setZoom(zoom,false);
  E('p423Size')?.addEventListener('contextmenu',e=>{e.preventDefault();setZoom(1)});
  if(w.ResizeObserver)new w.ResizeObserver(scheduleFit).observe(spread);
  d.dispatchEvent(new Event('basair:p412-spread-mounted'));
  overlay.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();turn(e.key==='ArrowRight'?-1:1)}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();set(false)}});
 }
 function setBars(value){w.__BASAIR_P414_CURL__?.cancel?.();controlsHidden=!!value;overlay?.classList.toggle('p412-immersive',controlsHidden);const b=E('p412ShowBars');if(b)b.hidden=!controlsHidden;scheduleFit()}
 const arabFormat=new Intl.NumberFormat('ar',{numberingSystem:'arab'}),arab=n=>arabFormat.format(n);
 function setCounter(p=shown,ayah=0,label=''){
  if(!live||!valid(p))return;
  const pair=[leftOf(p),leftOf(p)+1].filter(valid).map(arab),txt=ayah>0?arab(p)+'·'+arab(ayah):[...pair].reverse().join('–');
  const full=label||(ayah>0?'صفحة '+arab(p)+'، الآية '+arab(ayah):'الصفحتان '+pair.join(' و '));
  if(live.textContent!==txt)live.textContent=txt;if(live.getAttribute('aria-label')!==full){live.setAttribute('aria-label',full);live.title=full}
 }
 function step(dir,cycle=false){
  if(dir>0)return zoomLevels.find(n=>n>zoom+.006)??(cycle?1:MAX_ZOOM);
  return [...zoomLevels].reverse().find(n=>n<zoom-.006)??1;
 }
 function leavesBox(){
  const nodes=[...spread?.querySelectorAll(':scope>.p412-leaf')||[]],rs=nodes.map(n=>n.getBoundingClientRect());
  if(!rs.length)return null;
  const left=Math.min(...rs.map(x=>x.left)),top=Math.min(...rs.map(x=>x.top)),right=Math.max(...rs.map(x=>x.right)),bottom=Math.max(...rs.map(x=>x.bottom));
  return {nodes,left,top,right,bottom,width:right-left,height:bottom-top};
 }
 function anchorAt(x,y){
  const b=leavesBox();if(!b?.width||!b.height)return null;
  const ax=clamp(x,b.left,b.right),ay=clamp(y,b.top,b.bottom);
  return {fx:(ax-b.left)/b.width,fy:(ay-b.top)/b.height,x:ax,y:ay};
 }
 function applyAnchor(anchor){
  const b=leavesBox();if(!b||!anchor)return;
  const px=b.left+b.width*anchor.fx,py=b.top+b.height*anchor.fy;
  // DOM scrollLeft moves the rendered book left when increased, including
  // Chromium RTL negative coordinates. Browser clamps both scroll axes.
  spread.scrollLeft+=px-anchor.x;spread.scrollTop+=py-anchor.y;
  const after=leavesBox();if(after)lastAnchor={target:[anchor.x,anchor.y],error:[after.left+after.width*anchor.fx-anchor.x,after.top+after.height*anchor.fy-anchor.y],scroll:[spread.scrollLeft,spread.scrollTop],range:[spread.scrollWidth-spread.clientWidth,spread.scrollHeight-spread.clientHeight]};
 }
 function setZoom(n,persist=true,anchor=null){
  if(!Number.isFinite(+n))return false;n=normalizedZoom(n);
  if(!anchor&&overlay&&!overlay.hidden&&spread){const r=spread.getBoundingClientRect();anchor=anchorAt(r.left+r.width/2,r.top+r.height/2)}
  zoom=n;if(persist)try{w.localStorage.setItem('basair:landscape:zoom:v1',String(n))}catch(_){}
  overlay?.classList.toggle('p423-zoomed',n!==1);
  const b=E('p423Size');if(b){b.querySelector('small').textContent=n===1?'ملاءمة':Math.round(n*100)+'٪';b.setAttribute('aria-label',n===1?'حجم الصفحتين: ملاءمة':'حجم الصفحتين '+Math.round(n*100)+' بالمئة')}
  if(E('p423SizeDown'))E('p423SizeDown').disabled=n<=1;if(E('p423SizeUp'))E('p423SizeUp').disabled=n>=MAX_ZOOM;
  w.__BASAIR_P414_CURL__?.cancel?.();
  if(overlay&&!overlay.hidden&&spread&&shown){fit();if(anchor&&n>1)applyAnchor(anchor);else if(n===1){spread.scrollLeft=0;spread.scrollTop=0}}
  else scheduleFit();
  return true;
 }
 // Inspection is a display-only clamp, never a persisted zoom change.
 function inspectionFit(on){
  on=!!on;if(inspection===on){if(on&&spread&&!overlay?.hidden&&shown&&(lastFitProof?.width!==spread.clientWidth||lastFitProof?.height!==spread.clientHeight||!lastFitProof?.ok))fit();return true}
  if(on&&(!overlay||overlay.hidden||!spread||!shown))return false;
  inspection=on;overlay?.classList.toggle('p426-inspection-fit',inspection);
  w.__BASAIR_P414_CURL__?.cancel?.();cancelGesture();
  if(spread&&overlay&&!overlay.hidden&&shown){fit();if(on){spread.scrollLeft=0;spread.scrollTop=0}}else scheduleFit();
  return true;
 }
 function consume(e){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
 function capture(id){try{spread.setPointerCapture(id)}catch(_){}}
 function release(id){try{if(spread.hasPointerCapture(id))spread.releasePointerCapture(id)}catch(_){}}
 function clearPreview(){
  if(gestureFrame){w.cancelAnimationFrame(gestureFrame);gestureFrame=0}
  if(pinch)for(const {node,transform,origin} of pinch.faces){node.style.transform=transform;node.style.transformOrigin=origin}
  spread?.classList.remove('p424-pinching');
 }
 function cancelGesture(){
  clearPreview();pinch=null;pan=null;gestureBlocked=false;spread?.classList.remove('p424-panning');
  for(const id of contacts.keys())release(id);contacts.clear();
 }
 function pairContacts(){return [...contacts.values()].slice(0,2)}
 function geometry(a,b){return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,dist:Math.hypot(a.x-b.x,a.y-b.y)}}
 function startPinch(e){
  // Abort only a drag on the current pair, not a pending canonical render.
  if(pending||!available()){gestureBlocked=true;for(const id of contacts.keys())capture(id);consume(e);return}
  w.__BASAIR_P414_CURL__?.cancel?.();pan=null;spread.classList.remove('p424-panning');
  const [a,b]=pairContacts(),g=geometry(a,b),box=leavesBox(),anchor=anchorAt(g.x,g.y);
  if(!box||!anchor||g.dist<8){gestureBlocked=true;consume(e);return}
  pinch={startZoom:zoom,start:g,anchor,target:zoom,mid:g,faces:box.nodes.map(node=>{const r=node.getBoundingClientRect();return{node,transform:node.style.transform,origin:node.style.transformOrigin,ox:anchor.x-r.left,oy:anchor.y-r.top}})};
  spread.classList.add('p424-pinching');for(const id of contacts.keys())capture(id);consume(e);
 }
 function previewPinch(){
  if(!pinch||contacts.size<2)return;
  const [a,b]=pairContacts(),g=geometry(a,b),q=pinch;
  q.mid=g;q.target=normalizedZoom(q.startZoom*g.dist/q.start.dist);
  if(gestureFrame)return;
  gestureFrame=w.requestAnimationFrame(()=>{
   gestureFrame=0;if(pinch!==q)return;
   const sx=q.target/q.startZoom,dx=q.mid.x-q.start.x,dy=q.mid.y-q.start.y;
   for(const f of q.faces){f.node.style.transformOrigin=f.ox+'px '+f.oy+'px';f.node.style.transform='translate('+dx+'px,'+dy+'px) scale('+sx+')'}
  });
 }
 function finishPinch(cancelled){
  const q=pinch;if(!q)return;
  clearPreview();pinch=null;gestureBlocked=contacts.size>0;suppressClickUntil=performance.now()+450;
  if(!cancelled){
   const anchor={...q.anchor,x:q.anchor.x+q.mid.x-q.start.x,y:q.anchor.y+q.mid.y-q.start.y};pinchCommits++;
   setZoom(q.target,true,anchor);
  }
 }
 function bindGestures(){
  spread.addEventListener('pointerdown',e=>{
   if(inspection||!available()||overlay.hidden||!e.pointerType||e.button!==0)return;
   contacts.set(e.pointerId,{x:e.clientX,y:e.clientY,type:e.pointerType});
   if(gestureBlocked){capture(e.pointerId);consume(e);return}
   if(contacts.size>2){if(pinch)finishPinch(true);gestureBlocked=true;for(const id of contacts.keys())capture(id);consume(e);return}
   if(contacts.size===2){if(!pinch)startPinch(e);else{capture(e.pointerId);consume(e)}return}
   if(zoom>1){pan={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,originX:e.clientX,originY:e.clientY}}
  },true);
  spread.addEventListener('pointermove',e=>{
   const old=contacts.get(e.pointerId);if(!old)return;
   contacts.set(e.pointerId,{...old,x:e.clientX,y:e.clientY});
   if(pinch){previewPinch();consume(e);return}if(gestureBlocked){consume(e);return}
   if(pan?.id!==e.pointerId)return;
   const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
   if(!pan.moved&&Math.hypot(e.clientX-pan.originX,e.clientY-pan.originY)<4)return;
   if(!pan.moved)capture(e.pointerId);pan.moved=true;spread.classList.add('p424-panning');spread.scrollLeft-=dx;spread.scrollTop-=dy;pan.x=e.clientX;pan.y=e.clientY;panMoves++;consume(e);
  },{capture:true,passive:false});
  const end=e=>{
   if(!contacts.has(e.pointerId))return;contacts.delete(e.pointerId);
   if(pinch){if(contacts.size<2)finishPinch(e.type==='pointercancel');consume(e);return}
   if(gestureBlocked){if(!contacts.size)gestureBlocked=false;suppressClickUntil=performance.now()+450;consume(e);return}
   if(pan?.id===e.pointerId){const moved=pan.moved;pan=null;spread.classList.remove('p424-panning');if(moved){suppressClickUntil=performance.now()+380;consume(e)}}
  };
  spread.addEventListener('pointerup',end,true);spread.addEventListener('pointercancel',end,true);
  // A pointer can leave the book before capture during an ordinary fit-mode
  // swipe. Drop its tracking record without interfering with P414 release.
  w.addEventListener('pointerup',e=>{if(!spread.contains(e.target))end(e)},true);
  w.addEventListener('pointercancel',e=>{if(!spread.contains(e.target))end(e)},true);
  spread.addEventListener('click',e=>{if(performance.now()<suppressClickUntil){consume(e)}},true);
 }
 function cancel(){serial++;pending='';inflight=null;w.__BASAIR_P414_CURL__?.cancel?.();}
 function syncLabel(){
  if(!toggle)return;const compact=toggle.parentElement?.id==='p423LandscapeSlot',title=compact?(enabled?'أفقي ✓':'أفقي'):(enabled?(isLandscape()?'المصحف الأفقي: مفعّل':'المصحف الأفقي: أدر الجهاز'):'المصحف الأفقي');const aria=enabled?'إيقاف عرض المصحف الأفقي':'تفعيل عرض المصحف الأفقي';if(toggle.getAttribute('aria-label')!==aria)toggle.setAttribute('aria-label',aria);
  if(toggle.textContent!==title)toggle.textContent=title;
  if(toggle.getAttribute('aria-pressed')!==String(enabled))toggle.setAttribute('aria-pressed',String(enabled));
 }
 let portraitHold=null;
 function p496ManualDigital(){
  return edition().startsWith('digital:')&&zoom===1&&!pinch&&!C()?.state?.running&&w.b327Is100?.()!==false&&E('mushafReader')?.classList.contains('active')&&!d.body.matches('.h25-hifz,.h90-review,.h100-teacher');
 }
 function p496ManualHold(){
  // Ordinary, already decoded print may keep the real verified face during
  // rotation just like a manually fitted digital face. Follow/zoom and
  // decorated editions keep their proven prior recovery path.
  return p496ManualDigital()||edition()==='original'&&zoom===1&&!pinch&&!C()?.state?.running&&w.b327Is100?.()!==false&&E('mushafReader')?.classList.contains('active')&&!d.body.matches('.h25-hifz,.h90-review,.h100-teacher');
 }
 function p496FitHeld(){
  if(!portraitHold||isLandscape())return;
  // Keep the SAME actual previously verified leaf and its exact typesetting.
  // Only viewport transform of whole sheet; no cloned/reflowed glyphs.
  const x=portraitHold,scale=Math.min((w.innerWidth-12)/x.w,(w.innerHeight-12)/x.h);
  if(Number.isFinite(scale)&&scale>0)overlay.style.setProperty('--p496-held-scale',String(scale));
 }
 function p496BeginPortrait(p){
  if(portraitHold)return true;
  if(!p496ManualHold()||!overlay||overlay.hidden||!lastFitProof?.ok)return false;
  const leaf=lastFitNodes.find(n=>+n.dataset.page===+p), proof=lastFitProof.leaves.find(n=>n.page===+p);
  const host=leaf?.querySelector(':scope>.p412-digital'),im=leaf?.querySelector(':scope>img');
  if(!leaf?.isConnected||!proof||leaf.clientWidth!==proof.width||leaf.clientHeight!==proof.height||!leaf.clientWidth||!leaf.clientHeight)return false;
  if(leaf.dataset.digital==='1'){
   if(!host||host.dataset.p412Fit!=='ok')return false;
  }else{
   if(shownEdition!=='original'||!im?.complete||!im.naturalWidth||!im.naturalHeight||Math.abs(leaf.clientWidth/leaf.clientHeight/(im.naturalWidth/im.naturalHeight)-1)>.02)return false;
  }
  const r=leaf.getBoundingClientRect();if(!(r.width>0&&r.height>0))return false;
  portraitHold={p:+p,leaf,w:r.width,h:r.height,inert:overlay.inert,aria:overlay.getAttribute('aria-hidden')};
  overlay.dataset.p496PortraitHold='1';leaf.dataset.p496HeldLeaf='1';
  overlay.inert=true;overlay.setAttribute('aria-hidden','true');p496FitHeld();
  return true;
 }
 function ownsNativeSurface(){return !!E('mushafReader')?.classList.contains('active')&&(enabled||!!portraitHold||!!overlay&&!overlay.hidden)}
 function p496ReleasePortrait(keep=false){
  const x=portraitHold;if(!x)return false;portraitHold=null;
  x.leaf.removeAttribute('data-p496-held-leaf');overlay.removeAttribute('data-p496-portrait-hold');
  overlay.style.removeProperty('--p496-held-scale');overlay.inert=x.inert;
  if(x.aria===null)overlay.removeAttribute('aria-hidden');else overlay.setAttribute('aria-hidden',x.aria);
  if(!keep){overlay.hidden=true;if(!enabled){setBars(false);syncLegacyNativeOwner();w.__BASAIR_P356_WIDE__?.refresh?.()}}
  syncLegacyNativeOwner();return true;
 }
 let nativeTransitionPage=0;
 function syncNativeTransition(){
  const p=current(),ordinary=enabled&&edition()==='original'&&zoom===1&&!pinch&&!C()?.state?.running&&w.b327Is100?.()!==false&&E('mushafReader')?.classList.contains('active')&&!d.body.matches('.h25-hifz,.h90-review,.h100-teacher');
  if(!ordinary){nativeTransitionPage=0;d.body?.removeAttribute('data-p412-ordinary-transition');d.body?.style.removeProperty('--p412-native-aspect');return}
  const im=E('mushafReader')?.querySelector('.localPageStage>img[data-mushaf-page="'+p+'"]');
  if(im?.complete&&im.naturalWidth>0&&im.naturalHeight>0){nativeTransitionPage=p;const ratio=String(im.naturalWidth/im.naturalHeight);if(d.body.style.getPropertyValue('--p412-native-aspect')!==ratio)d.body.style.setProperty('--p412-native-aspect',ratio);if(d.body.getAttribute('data-p412-ordinary-transition')!=='1')d.body.setAttribute('data-p412-ordinary-transition','1')}
  else if(nativeTransitionPage!==p){nativeTransitionPage=0;d.body?.removeAttribute('data-p412-ordinary-transition');d.body?.style.removeProperty('--p412-native-aspect')}
 }
 function set(value){
  t04Cancel();if(rail()?.classList.contains('open'))w.__BASAIR_RC20__?.close?.();enabled=!!value;if(enabled)syncLegacyNativeOwner();syncNativeTransition();intent=null;canonicalCommit=null;retryAt=0;cancel();syncLabel();
  if(!enabled){switchTarget='';overlay?.removeAttribute('data-p488-switching');inspectionFit(false);cancelWarm();browse=0;followToken=null;stopPage=0;if(overlay){cancelGesture();if(!portraitHold&&!p496BeginPortrait(current())){overlay.hidden=true;setBars(false)}}orientation(false);syncLegacyNativeOwner();w.__BASAIR_P356_WIDE__?.refresh?.();return}if(portraitHold)p496ReleasePortrait(true);
  const native=orientation(true);if(native||isLandscape())w.__BASAIR_RC20__?.close?.();refresh();
 }
 function ensureTool(){
  const slot=E('p423LandscapeSlot'),g=slot||E('v175ToolGroups');if(!g)return;
  if(!toggle){toggle=button('', 'المصحف الأفقي',()=>set(!enabled),'p412LandscapeToggle');syncLabel()}
  if(toggle.parentElement!==g){const font=E('v181FontPrimary');if(slot)slot.append(toggle);else if(font?.parentElement===g)font.after(toggle);else g.prepend(toggle);syncLabel()}
 }
 function imgFor(src,background=false){
  if(typeof src!=='string'||!src)return Promise.reject(Error('missing image'));
  return new Promise((ok,no)=>{
   const img=new Image();let settled=false,decoding=false;
   const timer=w.setTimeout(()=>done(false),7000);
   function done(q){if(settled)return;settled=true;w.clearTimeout(timer);img.onload=img.onerror=null;q?ok(img):no(Error('image unavailable'))}
   const decoded=()=>{if(decoding)return;decoding=true;if(!img.naturalWidth){done(false);return}if(typeof img.decode==='function')img.decode().then(()=>done(img.naturalWidth>0),()=>done(false));else done(true)};
   img.onload=decoded;img.onerror=()=>done(false);img.alt='';img.draggable=false;img.decoding='async';img.fetchPriority=background?'low':'high';img.src=src;
   if(img.complete&&img.naturalWidth>0)decoded();
  });
 }
 async function leaf(page,k,side,background=false){
  const b=mount('figure','p412-leaf');b.dataset.edition=k;b.dataset.page=page;b.dataset.side=side;b.style.margin='0';b.setAttribute('aria-label','صفحة '+new Intl.NumberFormat('ar').format(page));
  const label=mount('figcaption','',new Intl.NumberFormat('ar',{numberingSystem:'arab'}).format(page));
  if(k.startsWith('digital:')){
   const api=w.__BASAIR_B327_LAYOUT_BRIDGE__;
   if(!api?.load||!api?.render)throw Error('no digital source');
   const map=api.cached?.(page)||await api.load(page);
   if(!map?.lines?.length)throw Error('no exact page map');
   const sheet=mount('div','p412-digital');sheet.innerHTML=api.render(map,page);
   // Use verified verse metadata for numeric badges; don't rely on an ornamental codepoint.
   for(const mark of sheet.querySelectorAll('.ayahMedallion')){const n=+mark.dataset.selectayah;if(Number.isInteger(n)&&n>0&&n<=286){if(!/[0-9٠-٩۰-۹]/.test(mark.textContent))mark.textContent=new Intl.NumberFormat('ar',{numberingSystem:'arab'}).format(n)}}
   sheet.append(mount('div','stableFrame'));b.dataset.ratio=w.__BASAIR_P423_PAGE_LAYOUT__?.pageRatio?.(page)||w.__BASAIR_P423_PAGE_LAYOUT__?.ratio||725/1234;b.dataset.digital='1';const fail=mount('div','p412-fit-failure','تعذر ضبط الخط بأمان. أعد فتح أدوات الصفحة أو اختر خطًا آخر.');b.append(sheet,label,fail);
   // Verified surah metadata only; mixed-surah pages or authored surah
   // headers (including openings 1 and 2) retain their original maps.
   if(page>2&&!map.lines.some(l=>/surah/.test(String(l.type)))){
    const surahs=new Set(map.lines.flatMap(l=>(l.words||[]).map(v=>Number(String(v.location||'').split(':')[0])).filter(n=>Number.isInteger(n)&&n>=1&&n<=114)));
    if(surahs.size===1){const n=[...surahs][0],entry=w.LOCAL_QURAN?.[n-1],name=Number(entry?.n)===n?entry.name:null;if(typeof name==='string'&&/[؀-ۿ]/.test(name))b.append(mount('div','p423-page-head',/^سورة\s/.test(name)?name:'سورة '+name))}
   }
  }else if(k.startsWith('new-original:')){
   const data=await w.__BASAIR_P413_SPREAD_EDITION__?.material(page,k,{background});
   if(!(data?.blob instanceof Blob))throw Error('new edition page unavailable');
   const url=URL.createObjectURL(data.blob);urls.set(b,url);
   // P413 material has already verified the source digest and approved
   // palette/profile. Independently retain exact normalized ayah geometry
   // with the actual leaf, not the hidden portrait DOM.
   try{const img=await imgFor(url,background);b.dataset.ratio=img.naturalWidth/img.naturalHeight;b.append(img);
    if(img.naturalWidth===data.profile?.width&&img.naturalHeight===data.profile?.height)recordAyahs(b,page,data.profile,data.profile.sourceSha256);
    const trim=img.cloneNode(false);trim.className='p412-trim';trim.setAttribute('aria-hidden','true');
    w.__BASAIR_P228_V4_SURFACE__?.decoratePreview?.(trim,data.profile,data.ordinary);
    if(trim.style.clipPath||trim.style.maskImage||trim.style.webkitMaskImage)b.append(trim);
    b.append(label);
   }catch(e){dispose([b]);throw e}
  }else{
   const src=k==='tajwid'?await w.__BASAIR_OPTIONAL_PRINT__?.page(page):await w.__BASAIR_PRINT_BRIDGE__?.resolvePage(page);
   const img=await imgFor(src,background);b.dataset.ratio=img.naturalWidth/img.naturalHeight;b.append(img,label);
   if(k==='original')void originalAyahs(b,page,img,src);
  }
  return b;
 }
 async function leaves(start,k,background=false){
  const nodes=await Promise.allSettled([start,start+1].filter(valid).map((n,i)=>leaf(n,k,i?'left':'right',background)));if(nodes.some(x=>x.status==='rejected')){dispose(nodes.filter(x=>x.status==='fulfilled').map(x=>x.value));throw Error('incomplete spread')}return nodes.map(x=>x.value);
 }
 const pairKey=(p,k)=>leftOf(p)+'|'+k;
 function noteFailure(key){const attempts=Math.min(8,1+(failures.get(key)?.attempts||0));const after=performance.now()+Math.min(15000,250*2**attempts);failures.delete(key);failures.set(key,{attempts,after});while(failures.size>8)failures.delete(failures.keys().next().value);return after}
 function warmPair(start,k){
  if(!valid(start))return null;const key=pairKey(start,k);if(cache.has(key))return cache.get(key);
  if((failures.get(key)?.after||0)>performance.now()||(failures.get(key)?.attempts||0)>=3||(warmRetry.get(key)||0)>performance.now())return null;
  while(cache.size>=MAX_WARM)dropEntry(cache.keys().next().value);
  const t={key,p:null,nodes:null,claimed:false};cache.set(key,t);
  t.p=leaves(start,k,true).then(nodes=>{
   // A dropped entry must not republish itself; callers wishing to use the
   // pending decode claim it before disposal via claimWarm.
   failures.delete(key);if(cache.get(key)===t)t.nodes=nodes;
   return nodes;
  },()=>{if(cache.get(key)===t)cache.delete(key);warmRetry.set(key,performance.now()+5000);return null})
   .finally(()=>{if(warmTask===t)warmTask=null});
  warmTask=t;
  return t;
 }
 function prepareAdjacent(start,k){
  // Existing visible-surface ownership is authoritative, including the brief
  // period after a modal opens but before refresh() hides the spread.
  if(!available()){warmBlocked++;return}
  // The current pair and user input always win. Preload only one
  // neighboring pair at a time after a stable idle interval; never start
  // four independent compositions or a network download on rotation.
  const desired=[start-2,start+2].filter(valid).map(p=>pairKey(p,k));
  for(const key of cache.keys())if(!desired.includes(key))dropEntry(key);
  const fast=k.startsWith('new-original:');
  if(warmIdle||fitIdle||pending||warmTask||performance.now()-Math.max(lastInput,lastCommit)<(fast?25:550))return;
  const idle=()=>{
    if(!available()){warmBlocked++;return false}
    return !pending&&!overlay.hidden&&!pinch&&!pan?.moved&&
      !w.__BASAIR_P425_ORIENTATION__?.status?.().active&&!w.__BASAIR_P414_CURL__?.status?.()?.active&&!w.navigator.scheduling?.isInputPending?.()&&shown===start&&shownEdition===k;
  };
  const nextPage=[start+navDirection*2,start-navDirection*2].filter(valid).find(p=>!cache.has(pairKey(p,k))&&(warmRetry.get(pairKey(p,k))||0)<performance.now());
  if(nextPage!=null&&!([...cache.values()].some(t=>!t.nodes))){
   warmIdle=w.setTimeout(()=>{warmIdle=0;if(idle())warmPair(nextPage,k)},fast?35:180);return;
  }
  if(!k.startsWith('digital:')||zoom!==1)return;
  const sig=fitSignature(k),t=[start+2,start-2].filter(valid).map(p=>cache.get(pairKey(p,k))).find(t=>t?.nodes&&t.fitStamp!==sig&&!t.fitting);
  if(t){const prepare=deadline=>{fitIdle=0;if(!idle()||cache.get(t.key)!==t||deadline&&deadline.timeRemaining()<12&&!deadline.didTimeout)return;
    t.fitting=true;try{if(prepareFit(t.nodes,k,'adjacent'))t.fitStamp=sig}catch(_){}finally{t.fitting=false}};
   fitIdle=w.requestIdleCallback?w.requestIdleCallback(prepare,{timeout:1300}):w.setTimeout(prepare,220)
  }
 }
 function retainFaces(start,k,nodes,around){
  if(!nodes?.length||!k.startsWith('new-original:')||Math.abs(start-around)!==2||
     nodes.length!==2||nodes.some((n,i)=>+n.dataset.page!==start+i||!n.querySelector('img')?.naturalWidth)){dispose(nodes);return}
  const key=pairKey(start,k);if(cache.has(key)){dispose(nodes);return}
  // Always prefer the exact neighbors of the newly committed pair.
  const desired=[around-2,around+2].filter(valid).map(p=>pairKey(p,k));
  for(const old of cache.keys())if(!desired.includes(old))dropEntry(old);
  while(cache.size>=MAX_WARM)dropEntry(cache.keys().next().value);
  cache.set(key,{key,p:Promise.resolve(nodes),nodes,retained:true,claimed:false});
 }
 function primeDirection(dir){
  if(![-1,1].includes(dir)||!shown||!available()||zoom!==1||pending||intent)return;
  const k=shownEdition;if(!k.startsWith('new-original:')||!valid(shown+dir*2))return;
  navDirection=dir;
  if(warmIdle){w.clearTimeout(warmIdle);warmIdle=0}
  if(!warmTask&&!cache.has(pairKey(shown+dir*2,k)))warmPair(shown+dir*2,k);
 }
 function claimWarm(start,k){
  const key=pairKey(start,k),t=cache.get(key);if(t){t.claimed=true;cache.delete(key);if(t.retained)retainedHits++}
  return t;
 }
 function appearance(nodesRoot=spread,k=shownEdition){
  const source=E('stableDigitalHost'), page=E('mushafPage'), reader=E('mushafReader');
  const dark=d.body.classList.contains('dark');
  overlay.style.setProperty('--p412-chrome',dark?'#13251e':'#edf3ef');
  overlay.style.setProperty('--p412-chrome-ink',dark?'#e4eee6':'#234c40');
  overlay.style.setProperty('--p412-action',dark?'#263c31':'#fff');
  overlay.style.setProperty('--p412-chrome-border',dark?'#536f61':'#b9d0c5');
  const rstyle=reader&&w.getComputedStyle(reader);
  spread.style.setProperty('--p412-trim-filter',reader?.hasAttribute('data-p243-custom')?'url(#basairP243OnlyEmerald)':rstyle?.getPropertyValue('--p233-frame-filter')||'none');
  spread.style.setProperty('--p412-trim-visibility',reader?.hasAttribute('data-p243-custom')?'visible':rstyle?.getPropertyValue('--p233-frame-visibility')||'hidden');
  if(!k.startsWith('digital:'))return;
  const style=source&&w.getComputedStyle(source),paper=page&&w.getComputedStyle(page);
  const useful=c=>c&&c!=='transparent'&&c!=='rgba(0, 0, 0, 0)';
  const word=source?.querySelector('.quranWord:not(.divine)'),ws=word&&w.getComputedStyle(word);
  const divine=source?.querySelector('.quranWord.divine'),ds=divine&&w.getComputedStyle(divine);
  const ink=useful(ws?.color)?ws.color:(style?.color||paper?.color);
  spread.style.setProperty('--p412-ink',useful(ink)?ink:(dark?'#f1eadb':'#151a17'));
  const bg=style?.backgroundColor;spread.style.setProperty('--p412-paper',useful(bg)?bg:(dark?'#18231d':'#fffdf8'));
  if(ws?.fontFamily)spread.style.setProperty('--p412-font-family',ws.fontFamily);
  if(useful(ds?.color))spread.style.setProperty('--p412-divine',ds.color);
  
  const sourceMark=source?.querySelector('.ayahMedallion');
  const st=sourceMark&&getComputedStyle(sourceMark), markBG=st?.backgroundColor;
  // Read actual active canonical mark color; invisible/same-color glyphs must not carry over.
  spread.style.setProperty('--p412-mark-paper',useful(markBG)?markBG:(dark?'#263e33':'#fff8e7'));
  spread.style.setProperty('--p412-mark-ink',dark?'#fff3d4':useful(st?.color)&&st.color!==markBG?st.color:'#263d33');
  if(st)nodesRoot.querySelectorAll('.ayahMedallion').forEach(m=>{for(const [k,v] of [['border-color',st.borderColor],['outline-color',st.outlineColor],['border-radius',st.borderRadius]])m.style.setProperty(k,v,'important')});
  const f=source?.querySelector('.stableFrame'),fs=f&&w.getComputedStyle(f);
  if(fs)for(const n of nodesRoot.querySelectorAll('.stableFrame')){
   for(const k of ['background-image','background-color','border-style','border-color','box-shadow','border-radius','visibility'])n.style.setProperty(k,fs.getPropertyValue(k),'important');
   n.style.setProperty('border-width',fs.borderTopWidth,'important');
  }
 }
 // Every final glyph and badge must be contained by its own row after
 // bounded justification, not only by the pre-fit box. Check the actual
 // browser layout (including Android text zoom) with a safety inset.
 function rowProof(row){
  const rr=row.getBoundingClientRect(), line=row.querySelector('.unicodeLine');
  const nodes=line?[...line.querySelectorAll('.quranWord,.ayahMedallion')]:[];
  if(!nodes.length&&row.textContent.trim()){
   const range=d.createRange();range.selectNodeContents(row);const r=range.getBoundingClientRect();return r.width>0&&r.left>=rr.left+1&&r.right<=rr.right-1&&r.top>=rr.top-.3&&r.bottom<=rr.bottom+.3;
  }
  if(!nodes.length)return true;
  // Some native inline styles give the line wrapper full width; only the actual rendered ink is authoritative.
  return nodes.every(n=>{
   const g=n.getBoundingClientRect();if((n.classList.contains('ayahMedallion')&&g.width<=0)||g.height<=0||g.left<rr.left+1||g.right>rr.right-1||g.top<rr.top-.3||g.bottom>rr.bottom+.3)return false;
   const range=d.createRange();range.selectNodeContents(n);const t=range.getBoundingClientRect();
   return !n.textContent.trim()||(t.width>=0&&t.left>=rr.left+1&&t.right<=rr.right-1&&t.top>=rr.top-.5&&t.bottom<=rr.bottom+.5);
  });
 }
 function fitSheet(sh,prof){
  const rows=[...sh.querySelectorAll('.exactLine')],lines=[...sh.querySelectorAll('.unicodeLine')];
  if(!rows.length||!sh.clientWidth||!sh.clientHeight)return false;
  const frame=sh.querySelector('.stableFrame'),fs=frame&&w.getComputedStyle(frame);
  const frameWidth=Math.max(0,...['borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth'].map(k=>parseFloat(fs?.[k])||0));
  const padX=Math.ceil(Math.max(12,frameWidth+7,sh.clientWidth*.047));
  const padY=Math.ceil(Math.max(11,frameWidth+6,sh.clientHeight*.035));
  sh.style.setProperty('--p412-pad-x',padX+'px');sh.style.setProperty('--p412-pad-y',padY+'px');sh.style.setProperty('--p412-pad-bottom',padY+'px');
  const rowH=Math.min(...rows.map(r=>r.getBoundingClientRect().height).filter(v=>v>0));
  const minGap=Math.max(.1,Number(prof.minGap)||.13),maxGap=Math.max(minGap,Math.min(.55,Number(prof.maxGap)||.62));
  const apply=size=>{sh.style.setProperty('--p412-font',size.toFixed(3)+'px');lines.forEach(n=>n.style.setProperty('--p412-gap',(size*minGap).toFixed(3)+'px'))};
  const ok=()=>rows.every(rowProof);
  let lo=2,hi=Math.max(3,Math.min(48,rowH/Math.max(1,Number(prof.lh)||1.13)));
  apply(lo);if(!ok())return false;
  for(let j=0;j<12;j++){const m=(lo+hi)/2;apply(m);if(ok())lo=m;else hi=m}
  // Leave subpixel safety for diacritics on the device pixel grid.
  const size=Math.max(2,lo*.98);apply(size);
  for(const line of lines){
   const ts=[...line.querySelectorAll(':scope>.b327Token')];if(ts.length<2)continue;
   const sum=ts.reduce((n,t)=>n+t.getBoundingClientRect().width,0),desired=(line.parentElement.clientWidth-6-sum)/(ts.length-1);
   if(desired>=size*minGap)line.style.setProperty('--p412-gap',Math.min(size*maxGap,desired).toFixed(3)+'px');
  }
  if(!ok()){apply(size);if(!ok())return false}
  return true;
 }
 function measured(){
  if(!spread)return false;const xs=[...spread.querySelectorAll(':scope>.p412-leaf>.p412-digital')];
  return xs.length===0||xs.every(x=>x.dataset.p412Fit==='ok'&&(w.__BASAIR_P423_PAGE_LAYOUT__?.validFit?.(x,'landscape')||w.__BASAIR_P423_PAGE_LAYOUT__?.proof?.(x)?.ok||(!w.__BASAIR_P423_PAGE_LAYOUT__&&[...x.querySelectorAll('.exactLine')].every(rowProof))));
 }
 function fitNodes(nodes,k,root,purpose='foreground'){
   if(!nodes.length||spread.clientWidth<20||spread.clientHeight<20)return false;
   appearance(root,k);
   const digital=k.startsWith('digital:'),vw=spread.clientWidth,vh=spread.clientHeight;
   // Both digital and printed paper retain their authored aspect ratio.
   // A zoom above fit is intentionally scrollable, never text distortion.
   const ratio=x=>x.dataset.digital==='1'?(w.__BASAIR_P423_PAGE_LAYOUT__?.pageRatio?.(+x.dataset.page)||w.__BASAIR_P423_PAGE_LAYOUT__?.ratio||+x.dataset.ratio||725/1234):Number(x.dataset.ratio)||720/1280;
   const h=visualZoom()*Math.min(vh,vw/Math.max(.1,nodes.reduce((sum,x)=>sum+ratio(x),0)));
   nodes.forEach(x=>{x.style.setProperty('--p412-leaf-height',h+'px');x.style.setProperty('--p412-leaf-width',h*ratio(x)+'px')});
   const prof=typeof w.b327Profile==='function'?w.b327Profile():{lh:1.13,minGap:.13,maxGap:.62};
   spread.style.setProperty('--p412-lh',prof.lh||1.13);
   let all=true;
   for(const leaf of nodes){
    const sh=leaf.querySelector(':scope>.p412-digital');if(!sh)continue;
    const api=w.__BASAIR_P423_PAGE_LAYOUT__,sig=fitSignature(k)+'|'+sh.clientWidth+'x'+sh.clientHeight;
    let ok=false;
    // Do not re-measure and rebuild a warmed exact sheet merely because it
    // moved from an invisible stage into the real spread. The actual ink
    // must still prove safe at its new on-screen position.
    if(sh.dataset.p412Fit==='ok'&&(api?.validFit?.(sh,'landscape')||(t04SameFit(fitted.get(sh),sig,api)&&api?.proof?.(sh)?.ok))){ok=true;fitReuses++}
    else {fitRuns++;fitKinds[purpose]++;ok=api?.fit?.(sh,prof,{surface:'landscape'})??fitSheet(sh,prof);if(ok)fitted.set(sh,sig);else fitted.delete(sh)}
    const ss=w.getComputedStyle(sh);for(const [side,pad] of [['header',parseFloat(ss.paddingTop)||0],['footer',parseFloat(ss.paddingBottom)||0]]){
     const px=Math.max(5,Math.min(11,Math.floor(pad*.55),Math.floor(pad-4))),inset=Math.max(1,(pad-px-2)/2);
     leaf.style.setProperty('--p423-'+side+'-font',px+'px');leaf.style.setProperty('--p423-'+side+'-inset',inset+'px');
    }
    leaf.toggleAttribute('data-p412-fit-failure',!ok);sh.dataset.p412Fit=ok?'ok':'failed';all=all&&ok;
   }
   return all;
 }
 function prepareFit(nodes,k,purpose='destination'){
   if(!nodes.length)return false;
   const wasHidden=overlay.hidden,oldVis=overlay.style.visibility,retain=!!shownEdition&&shownEdition!==k&&!wasHidden;
   const priorSpread=retain?spread.getAttribute('style'):null,priorOverlay=retain?overlay.getAttribute('style'):null;
   if(wasHidden){overlay.style.visibility='hidden';overlay.hidden=false}
   const stage=mount('div','p423-preview-stage');stage.setAttribute('aria-hidden','true');
   stage.append(...nodes);spread.append(stage);
   try{return fitNodes(nodes,k,stage,purpose)}finally{for(const node of nodes)node.remove();stage.remove();
    if(retain){for(const [n,value] of [[spread,priorSpread],[overlay,priorOverlay]])if(value===null)n.removeAttribute('style');else n.setAttribute('style',value)}
    if(wasHidden){overlay.hidden=true;overlay.style.visibility=oldVis}}
 }
 function fit(){
  if(!overlay||overlay.hidden||portraitHold||!isLandscape()||fitting||pinch||shownEdition&&shownEdition!==edition()||w.__BASAIR_P414_CURL__?.status?.()?.active)return;
  if(!available()){fitBlocked++;return}
  fitting=true;
  try{
   const nodes=[...spread.querySelectorAll(':scope>.p412-leaf')],sig=fitSignature(shownEdition);
   if(lastFitProof?.ok&&sig===lastFitSignature&&nodes.length===lastFitNodes.length&&nodes.every((n,i)=>n===lastFitNodes[i]))return;
   if(!fitNodes(nodes,shownEdition,spread)||!nodes.length){if(!nodes.length)return}
   lastFitProof={ok:measured(),width:spread.clientWidth,height:spread.clientHeight,zoom:visualZoom(),leaves:nodes.map(x=>({page:+x.dataset.page,width:x.clientWidth,height:x.clientHeight,digital:x.dataset.digital==='1',font:x.querySelector('.p412-digital')?.style.getPropertyValue('--p412-font')||null}))};
   lastFitSignature=sig;lastFitNodes=nodes;checkedAt=performance.now();
  }finally{fitting=false}
 }
 function scheduleFit(){if(!fitFrame)fitFrame=w.requestAnimationFrame(()=>{fitFrame=0;fit()})}
 function available(){
  const root=E('mushafReader');return enabled&&isLandscape()&&root?.classList.contains('active')&&!modal()&&!rail()?.classList.contains('open')&&!sheet()&&(!C()?.state?.running||!!follow()?.session());
 }
 function updateNav(){
  const p=intent?.p||inflight?.p||shown;
  if(prev)prev.disabled=p<=1;if(next)next.disabled=p+1>=MAX;
 }
 function showRetry(show){const b=E('p423Retry');if(b)b.hidden=!show}
 function isCurrentIntent(nav){return !nav||intent?.id===nav.id}
 async function render(p,k,commit,opts={}){
  const start=leftOf(p),key=pairKey(p,k),nav=opts.nav;
  if(pending||!valid(start)||(!commit&&key===last)||!isCurrentIntent(nav))return;
  if(!nav&&(failures.get(key)?.after||0)>performance.now())return;
  cancelWarm();const token=++serial,began=performance.now();pending=key;inflight={p:start,k};updateNav();showRetry(false);
  let nodes=null;
  try{
   const warm=claimWarm(start,k),wasWarm=!!warm?.nodes;
   nodes=(warm?await warm.p:null)||await leaves(start,k);
   if(token!==serial||!available()||edition()!==k||!isCurrentIntent(nav)){
    if(token===serial&&edition()===k&&intent?.k===k){obsoleteRenders++;retainFaces(start,k,nodes,leftOf(intent.p))}
    else dispose(nodes);nodes=null;return
   }
   // Prepare the complete destination before removing the current real faces.
   // If proof fails, leave those old faces readable and offer native retry.
   if(k.startsWith('digital:')&&shown&&!overlay.hidden&&!prepareFit(nodes,k))throw Error('unproven destination fit');
   const dir=(start-shown)/2, adjacent=Math.abs(dir)===1&&shownEdition===k;
   if(adjacent&&zoom===1&&!pinch&&!overlay.hidden&&shown){
    // Every face must have decoded material (or measured digital ink). No blank
    // paper placeholder is allowed even when metadata/image loading is delayed.
    const prepared=!k.startsWith('digital:')||nodes.every(n=>n.querySelector('.p412-digital')?.dataset.p412Fit==='ok');
    if(prepared&&!opts.gesture){
     await w.__BASAIR_P414_CURL__?.transition?.(spread,nodes,dir,{auto:!!opts.auto});
    }
   }
   if(token!==serial||!available()||edition()!==k||!isCurrentIntent(nav)||(opts.auto&&leftOf(follow()?.session()?.page||current())!==start)){dispose(nodes);nodes=null;return}
   if(k.startsWith('digital:')&&overlay.hidden&&p496ManualDigital()){
    const oldVis=overlay.style.visibility,oldNodes=[...spread.children];
    overlay.style.visibility='hidden';overlay.hidden=false;
    try{
     spread.replaceChildren(...nodes);
     if(!fitNodes(nodes,k,spread,'destination')||!measured())throw Error('unproven attached destination');
    }finally{
     spread.replaceChildren(...oldNodes);overlay.hidden=true;overlay.style.visibility=oldVis;
    }
   }
   if(commit){if(typeof w.openPage!=='function'){dispose(nodes);nodes=null;return}canonicalCommit={p,k,until:performance.now()+1200};w.openPage(p)}
   // Remove all prior surfaces and put both ready leaves into the DOM atomically.
   // Explicitly cancel a held curl before revoking old face object URLs.
   w.__BASAIR_P414_CURL__?.cancel?.();cancelGesture();
   const previous=[...spread.children],oldStart=shown,oldEdition=shownEdition;
   spread.replaceChildren();
   if(oldEdition===k&&k.startsWith('new-original:'))retainFaces(oldStart,k,previous,start);else dispose(previous);
   lastFitProof=null;lastFitSignature='';lastFitNodes=[];spread.replaceChildren(...nodes);nodes=null;
   shown=start;last=key;shownEdition=k;switchTarget='';overlay.removeAttribute('data-p488-switching');lastCommit=performance.now();
   if(nav&&intent?.id===nav.id)intent=null;
   failures.delete(key);retryAt=0;showRetry(false);updateNav();
   indicator.textContent='المصحف الأفقي';
   setCounter(start);
   overlay.hidden=false;spread.scrollTop=0;spread.scrollLeft=0;
   fit();if(lastFitProof?.ok){lastReadyMs=Math.round(performance.now()-began);lastReadyPage=start;lastReadyWarm=wasWarm;if(!firstReadyMs)firstReadyMs=lastReadyMs}follow()?.paint(spread,k,browse,opts.auto);prepareAdjacent(start,k);
   d.fonts?.ready?.then(scheduleFit,()=>{});
  }catch(_){
   if(nodes)dispose(nodes);
   if(token===serial&&available()){
    retryAt=noteFailure(key);showRetry(true);
    if(!overlay.hidden){live.textContent='انتظار';live.title='تعذّر تجهيز الصفحتين مؤقتًا · إعادة المحاولة';live.setAttribute('aria-label',live.title)}
   }
  }finally{
   if(token===serial){pending='';inflight=null;updateNav();w.__BASAIR_P414_CURL__?.cancel?.();queueMicrotask(refresh)}
  }
 }
 function turn(dir,gesture=false){
  if(!available()||!shown||shownEdition!==edition()||![-1,1].includes(dir))return false;
  lastInput=performance.now();cancelWarm();
  const k=edition(),base=intent?.k===k?leftOf(intent.p):inflight?.k===k?leftOf(inflight.p):shown,p=base+dir*2;
  if(!valid(p))return false;
  navDirection=dir;
  const session=follow()?.session();stopPage=0;retryAt=0;failures.delete(pairKey(p,k));showRetry(false);
  if(p===shown&&k===shownEdition){intent=null;if(session)browse=shown;cancel();updateNav();return true}
  intent={id:++navEpoch,p,k,browse:!!session,gesture:!!gesture&&base===shown&&!pending};
  // A newer intent supersedes an automatic/default button animation.
  // Do not cancel the completed interactive curl that will perform this
  // exact first turn; its real target is already prepared.
  if(pending&&!gesture&&w.__BASAIR_P414_CURL__?.status?.().active)w.__BASAIR_P414_CURL__?.cancel?.();
  if(session)browse=p;updateNav();
  if(!pending)refresh();
  return true;
 }
 function t04SameFit(old,sig,api){
  if(old===sig)return true;
  if(!old||!api?.fontReady?.()||!api?.verifiedFont?.().ready)return false;
  // FontFaceSet loadingdone may advance the epoch after identical attached
  // geometry was already proved. Reuse only if every other field matches;
  // actual ink is proved again by fitNodes before this result is accepted.
  const a=old.split('|'),b=sig.split('|');
  if(a.length!==b.length||a.length!==16)return false;
  a[a.length-4]=b[b.length-4];return a.every((x,i)=>x===b[i]);
 }
 function t04Cancel(){
  const z=t04Forecast;if(!z)return;t04Forecast=null;
  for(const n of z.nodes)if(n.parentNode===z.root)n.remove();
  z.root.remove();z.css.remove();t04Stats.cancel++;
 }
 async function t04ForecastFit(t,k,start){
  if(!t?.nodes?.length||enabled||isLandscape()||pending||warmTask||d.hidden||t04Forecast||!k.startsWith('digital:')||zoom!==1||last===t.key||cache.get(t.key)!==t||current()!==start&&leftOf(current())!==start)return;
  if(C()?.state?.running||modal()||sheet()||rail()?.classList.contains('open')||!E('mushafReader')?.classList.contains('active'))return;
  const api=w.__BASAIR_P423_PAGE_LAYOUT__;if(!api?.prepareAsync||!api.fontReady?.())return;
  build();
  if(!overlay.hidden||!t04ScopedCss)return;
  // Forecast only the rotated viewport dimensions. These invisible sheets
  // are discarded on any state/input change; the real attached pair is
  // independently checked in fitNodes before becoming visible.
  const W=w.innerHeight,H=w.innerWidth,railWidth=Math.max(41,Math.min(57,W*.064)),cw=Math.floor(W-2*railWidth-12),ch=Math.floor(H-4);
  if(cw<100||ch<80)return;
  const css=mount('style');css.textContent=t04ScopedCss;d.head.append(css);
  const root=mount('div','p412-spread');root.id='t04ForecastStage';root.inert=true;root.setAttribute('aria-hidden','true');
  root.style.cssText='position:fixed!important;inset:auto!important;left:-30000px!important;top:0!important;width:'+cw+'px!important;height:'+ch+'px!important;display:flex!important;visibility:hidden!important;pointer-events:none!important;contain:layout paint style!important;overflow:hidden!important;padding:0!important;gap:0!important;';
  appearance(root,k);
  for(const prop of Array.from(spread.style)){if(prop.startsWith('--p412-'))root.style.setProperty(prop,spread.style.getPropertyValue(prop))}
  const nodes=t.nodes,z={root,css,nodes};t04Forecast=z;
  const h=Math.min(ch,cw/nodes.reduce((sum,n)=>sum+(api.pageRatio?.(+n.dataset.page)||+n.dataset.ratio||725/1234),0));
  for(const n of nodes){n.style.setProperty('--p412-leaf-height',h+'px');n.style.setProperty('--p412-leaf-width',h*(api.pageRatio?.(+n.dataset.page)||+n.dataset.ratio||725/1234)+'px')}
  root.append(...nodes);d.body.append(root);
  const valid=()=>t04Forecast===z&&!enabled&&!isLandscape()&&!d.hidden&&!pending&&edition()===k&&leftOf(current())===start&&cache.get(t.key)===t&&E('mushafReader')?.classList.contains('active')&&!modal()&&!sheet()&&!rail()?.classList.contains('open')&&!C()?.state?.running&&zoom===1;
  try{
   for(const leaf of nodes){const sh=leaf.querySelector('.p412-digital');if(!valid()||!sh)return;const rec=await api.prepareAsync(sh,w.b327Profile?.(),valid,{surface:'landscape'});if(!valid()||!rec||!api.proof(sh).ok){t04Stats.fail++;return}sh.dataset.p412Fit='ok'}
   if(valid()){
    // Only an exact match for actual spread/leaf dimensions, same appearance
    // and font epoch may reuse this forecast. fitNodes always proves attached
    // glyph ink again; any mismatch uses unchanged full fit.
    const stamp=[k,cw,ch,visualZoom(),appearanceStamp(),pref('stableFont','original'),api.fontReady?.(),api.fontEpoch?.(),api.verifiedFont?.().ready||false,w.devicePixelRatio].join('|');
    for(const leaf of nodes){const sh=leaf.querySelector('.p412-digital');fitted.set(sh,stamp+'|'+sh.clientWidth+'x'+sh.clientHeight)}
    t04Stats.ready++;
   }
  }finally{if(t04Forecast===z){t04Forecast=null;for(const n of nodes)if(n.parentNode===root)n.remove();root.remove();css.remove()}}
 }
 function cancelPortraitWarm(){if(portraitIdle){w.clearTimeout(portraitIdle);portraitIdle=0}portraitWarm=null;}
 function warmPortrait(){
  const r=E('mushafReader');
  if(!r?.classList.contains('active')||isLandscape()||d.hidden||C()?.state?.running||modal()||rail()?.classList.contains('open')||sheet()||zoom!==1){cancelPortraitWarm();return;}
  const p=current(),k=edition(),start=leftOf(p),key=pairKey(p,k);
  if(!valid(start)||!(k.startsWith('digital:')||k.startsWith('new-original:'))||last===key||cache.has(key)||warmTask)return;
  if(portraitWarm===key)return;
  cancelPortraitWarm();portraitWarm=key;
  // One bounded local decode of the actual facing pair after the portrait
  // has settled, not a second preparation scheduler and never remote sync.
  portraitIdle=w.setTimeout(()=>{portraitIdle=0;
   if(!enabled&&!isLandscape()&&!d.hidden&&!C()?.state?.running&&!modal()&&!sheet()&&!rail()?.classList.contains('open')&&edition()===k&&pairKey(current(),k)===key&&r.classList.contains('active')&&!warmTask){const t=warmPair(start,k);if(t)t.p?.then(()=>setTimeout(()=>t04ForecastFit(t,k,start),0))}
  },650);
 }
 function refresh(){
  syncViewport();watchDockTools();ensureTool();syncLabel();syncLegacyNativeOwner();syncNativeTransition();
  if(!enabled){if(!E('mushafReader')?.classList.contains('active')){p496ReleasePortrait();cancelPortraitWarm();if(shown){dropWarm();clearSpread();shown=0;last='';shownEdition=''}}else cancelPortraitWarm();return}
  cancelPortraitWarm();
  if(!E('mushafReader')?.classList.contains('active')){p496ReleasePortrait();set(false);return}
  const k=edition(), yes=available(), session=follow()?.session();
  const open=E('p415FollowOpen'), pause=E('p415FollowPause'), stop=E('p415FollowStop'), resume=E('p415FollowReturn'),opts=E('p423FollowOptions');
  if(open)open.hidden=!!session||!follow();
  if(pause){pause.hidden=!session;const label=pause.querySelector('small');if(label&&label.textContent!==(session?.paused?'استئناف':'إيقاف مؤقت'))label.textContent=session?.paused?'استئناف':'إيقاف مؤقت';const icon=pause.querySelector('span');if(icon&&icon.textContent!==(session?.paused?'▶':'Ⅱ'))icon.textContent=session?.paused?'▶':'Ⅱ';const statusLabel=label?.textContent||'إيقاف مؤقت';if(pause.getAttribute('aria-label')!==statusLabel)pause.setAttribute('aria-label',statusLabel)}
  if(stop)stop.hidden=!session;if(opts)opts.hidden=!session;
  if(resume)resume.hidden=!session||!browse;
  if(session){if(followToken!==session.key){browse=0;intent=null;followToken=session.key;}stopPage=session.page;}
  else if(followToken){browse=0;intent=null;followToken=null;}
  if(!session&&stopPage&&current()!==stopPage)stopPage=0;
  if(!yes||k==='not-supported'){
   if(pending)cancel();if(overlay&&!overlay.hidden){cancelGesture();if(!isLandscape()&&(portraitHold||p496BeginPortrait(current())))p496FitHeld();else{p496ReleasePortrait();overlay.hidden=true}}
   return;
  }
  build();syncViewport();if(portraitHold)p496ReleasePortrait(true);
  // An edition change is one transaction, not a repeated cache reset
  // every polling tick. Retain the already verified old pair until the new
  // pair is ready; failed fetches keep their existing retry backoff.
  if(shownEdition&&shownEdition!==k){
   if(intent&&intent.k!==k)intent=null;
   if(switchTarget!==k){switchTarget=k;dropWarm();overlay.dataset.p488Switching='1';
    if(!lastFitProof?.ok||!spread.children.length)overlay.hidden=true;
    else if(!overlay.hidden){live.textContent='جارٍ التبديل';live.setAttribute('aria-label','جارٍ تجهيز العرض التالي')}
   }
  }else if(switchTarget){switchTarget='';overlay.removeAttribute('data-p488-switching');setCounter(shown)}
  if(intent){
   if(intent.k!==k){intent=null;return}
   if(!pending&&performance.now()>=retryAt)render(intent.p,k,!intent.browse,{nav:intent,gesture:intent.gesture});
   return;
  }
  if(canonicalCommit&&(k!==canonicalCommit.k||leftOf(current())===leftOf(canonicalCommit.p)||performance.now()>canonicalCommit.until))canonicalCommit=null;
  const p=session?(browse||session.page):(canonicalCommit?.p||stopPage||current()),key=pairKey(p,k);
  if(last===key){
    const ap=[pref('stableFrameStyle','green'),pref('stableFrameColor',''),pref('basair:p243:frame-color:v1',''),d.body.classList.contains('dark'),pref('v129TextColor','auto'),pref('v129Outline','off')].join('|');
    if(overlay.hidden||appearanceKey!==ap){appearanceKey=ap;overlay.hidden=false;scheduleFit()}
    if(!session&&!pending&&!retryAt)setCounter(shown);follow()?.paint(spread,k,browse,false);if(!pending&&!pinch)prepareAdjacent(shown,k);
    if(!pinch&&k.startsWith('digital:')&&!pending&&performance.now()-checkedAt>2400){checkedAt=performance.now();if(lastFitSignature!==fitSignature(k))scheduleFit()}return
  }
  if(!pending)render(p,k,false,{auto:!!session&&!browse&&shown>0&&leftOf(p)===shown+2});
 }
 function start(){
  if(refreshTimer)return;
  ensureTool();
  const tick=()=>{refresh();refreshTimer=w.setTimeout(tick,d.hidden?1200:enabled?130:650)};
  tick();
  view.addEventListener('change',()=>{t04Cancel();if(enabled&&isLandscape()&&rail()?.classList.contains('open'))w.__BASAIR_RC20__?.close?.();refresh()});
  let orientationFrame=0,lastViewportLandscape=isLandscape();const viewportChanged=()=>{syncViewport();queueDockTools();const next=isLandscape();if(next!==lastViewportLandscape){lastViewportLandscape=next;t04Cancel();if(!next&&edition()==='original'&&p496ManualHold())w.__BASAIR_P311_STATIC_PRINT_FIT__?.refreshNow?.();refresh()}if(!orientationFrame)orientationFrame=w.requestAnimationFrame(()=>{orientationFrame=0;p496FitHeld();scheduleFit()})};
  w.addEventListener('resize',viewportChanged,{passive:true});w.visualViewport?.addEventListener('resize',viewportChanged,{passive:true});d.fonts?.addEventListener?.('loadingdone',scheduleFit);w.addEventListener('pagehide',()=>{t04Cancel();p496ReleasePortrait();cancelPortraitWarm();dropWarm();clearSpread()});
 }
 w.__BASAIR_P412_SPREAD__=Object.freeze({
  // Hot readers need state only. No scroll geometry, cache enumeration, or
  // diagnostic snapshots in frequently scheduled orientation/follow tasks.
  ownsNativeSurface,
  routeStatus:()=>({enabled,visible:!!overlay&&!overlay.hidden,handoff:portraitHold?'portrait':null,heldPage:portraitHold?.p||0,shown,pending,queued:intent?.p||0,edition:edition(),renderedEdition:shownEdition,fit:lastFitProof,zoom,inspectionFit:inspection,effectiveZoom:visualZoom(),gestureActive:!!pinch||gestureBlocked||!!pan?.moved,pinching:!!pinch,retryAt}),
  status:()=>({enabled,visible:!!overlay&&!overlay.hidden,handoff:portraitHold?'portrait':null,heldPage:portraitHold?.p||0,shown,pending,queued:intent?.p||0,edition:edition(),renderedEdition:shownEdition,fit:lastFitProof,zoom,inspectionFit:inspection,effectiveZoom:visualZoom(),gestureActive:!!pinch||gestureBlocked||!!pan?.moved,pinching:!!pinch,pinchCommits,panMoves,anchor:lastAnchor,pan:[spread?.scrollLeft||0,spread?.scrollTop||0],warm:([...cache.values()].map(t=>({key:t.key,ready:!!t.nodes}))),retryAt,forecast:{...t04Stats},performance:{firstReadyMs,lastReadyMs,lastReadyPage,lastReadyWarm,fitRuns,fitReuses,fitKinds:{...fitKinds},fitBlocked,warmBlocked,retainedHits,obsoleteRenders,warming:!!warmTask}}),
  ayahGeometry:leaf=>verifiedAyahs.get(leaf)||null,
  pair:page=>valid(page)?[leftOf(page),leftOf(page)+1].filter(valid):[],
  previewLeaves:dir=>{if(zoom!==1)return null;const t=cache.get(pairKey(shown+dir*2,shownEdition));if(!t?.nodes)return null;return t.nodes.every(n=>n.dataset.digital==='1'?n.querySelector('.p412-digital')?.dataset.p412Fit==='ok':n.querySelector('img')?.naturalWidth>0)?t.nodes:null},
  turn,primeDirection,counter:setCounter,inspectionFit,beginPortraitHandoff:p496BeginPortrait,releasePortraitHandoff:p496ReleasePortrait
 });
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);

