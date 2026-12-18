/* Basair: pure viewport rail shared by trusted digital/print paint owners. */
(function(root){
 'use strict';
 const finite=Number.isFinite, good=r=>r&&finite(r.top)&&finite(r.bottom)&&r.bottom>r.top;
 function policy({current,wanted,viewport,header,lines,mark,cue,maxScroll=Infinity}={}){
  if(!finite(current)||!finite(wanted)||!good(viewport)||!(maxScroll>=0)||
     !mark||!Array.isArray(lines)||!lines.length||!lines.every(good))return null;
  const top=good(header)&&header.top<=viewport.top+2&&header.bottom>viewport.top
    ?Math.min(viewport.bottom,header.bottom):viewport.top;
  if(viewport.bottom-top<12)return null;
  // Lines are in reading order, projected into viewport CSS pixels. A
  // same-verse word/timing owner must attest to an exact ongoing line.
  const known=cue?.verified===true&&cue.mark===mark&&
    Number.isInteger(cue.index)&&cue.index>=0&&cue.index<lines.length;
  const anchor=known?lines[cue.index]:lines.reduce((a,b)=>a.top<=b.top?a:b);
  const rim=Math.min(14,Math.max(3,Math.min((anchor.bottom-anchor.top)*.24,(viewport.bottom-top)*.04)));
  const hard=current+anchor.top-top-1, preferred=hard-rim;
  // Never send the reader backwards, even to recover padding. A caller
  // with an explicit seek or manual movement must bypass this function.
  const ceiling=Math.max(current,Math.min(maxScroll,preferred));
  const target=Math.max(current,Math.min(wanted,ceiling));
  return {target,ceiling,hard,obstruction:top,padding:rim,line:known?cue.index:null,
    clipped:anchor.top<top+1||anchor.bottom>viewport.bottom};
 }
 // DOM adapter: only visible top-edge chrome with horizontal overlap.
 function sticky(reader,viewport,row){
  const d=reader.ownerDocument,w=d.defaultView,top=viewport.top;
  const candidates=[...d.querySelectorAll('#bqUnifiedSectionHeaderP26,.app > header.top,#mushafReader > .readerHead,#mushafReader > .readerNav,#mushafReader > #easyUiBar')].
   map(node=>({node,box:node.getBoundingClientRect()})).sort((a,b)=>a.box.top-b.box.top);
  let bottom=top+(reader.clientTop||0);
  for(const {node,box:b} of candidates){
   if(!good(b)||b.top>bottom+2||b.bottom<=bottom||b.bottom>viewport.bottom-48||
      b.left>=row.right||b.right<=row.left)continue;
   const css=w.getComputedStyle(node);
   if(css.visibility==='visible'&&+css.opacity>.01)bottom=b.bottom;
  }
  return bottom>top?{top,bottom}:null;
 }
 const api=Object.freeze({policy,sticky});
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.__BASAIR_P387_READING_LINE__=api;
})(typeof window==='object'?window:globalThis);
