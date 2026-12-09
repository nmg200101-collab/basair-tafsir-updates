/* Non-owning edition controls: preserve native handlers and isolate only internal palette clicks. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P314_EDITION_TOOLS__)return;
 let ready=false,raf=0,watch;
 const E=id=>d.getElementById(id),bound=new WeakSet();
 function mount(){
  raf=0;
  const tools=E('v14PrintQuick'),grid=tools?.querySelector('.v14PrintQuickGrid');
  ready=!!(grid?.querySelector(':scope>#p228NativeEdition')&&grid.querySelector(':scope>button[data-v14-print="original"]')&&grid.querySelector(':scope>button[data-v14-print="tajwid"]'));
  if(!ready)return;
  if(!bound.has(tools)){
   // Stock rail auto-closes 150ms after any bubbled button click outside
   // its older tools. Let P243's target handlers finish, but prevent its
   // own newer buttons from scheduling that unrelated rail-close timer.
   tools.addEventListener('click',e=>{
    if(e.target?.closest?.('#p243FrameColor,#p243FramePalette'))e.stopPropagation()
   });
   bound.add(tools);
  }
  if(!grid.hasAttribute('role'))grid.setAttribute('role','group');
  if(!grid.hasAttribute('aria-label'))grid.setAttribute('aria-label','اختيار طبعة المصحف')
 }
 function queue(){if(!raf)raf=w.requestAnimationFrame(mount)}
 function start(){
  watch=new w.MutationObserver(records=>{
   const tools=E('v14PrintQuick'),rail=E('ayahSideRail');
   if(records.some(r=>tools?.contains(r.target)||r.target===rail||[...r.addedNodes].some(n=>n.nodeType===1&&(n.id==='ayahSideRail'||n.id==='v14PrintQuick'))))queue()
  });
  watch.observe(d.body,{childList:true,subtree:true});
  mount()
 }
 w.__BASAIR_P314_EDITION_TOOLS__=Object.freeze({mounted:()=>ready});
 if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);
