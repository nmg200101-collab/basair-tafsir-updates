/* P228 static native opening integration candidate. Explicit QA only.
 * Exact source and proof image pins, geometry and all native word identities
 * must pass before altering the stage. Does not modify scroll/audio ownership. */
(function(w,d){
 'use strict';
 const pins=Object.freeze({"1":{"green":{"width":843,"height":1140,"size":1028310,"sha":"a89f535bf60b2291a255cea47c9ad9255020aae8"},"blue":{"width":843,"height":1140,"size":1007210,"sha":"83e6fac5b54677443cc3bd31c5a672da1d9b0c9e"},"brown":{"width":843,"height":1140,"size":1005863,"sha":"437d7a68ff4cf203889c59d55bdef4b0cab64c18"}},"2":{"green":{"width":843,"height":1140,"size":1065495,"sha":"1066a64c96bec5987d88c14fb9533fb3b7c22f53"},"blue":{"width":843,"height":1140,"size":1043188,"sha":"a5691215d26e22d39583485ebf2a5fbd7068ec26"},"brown":{"width":843,"height":1140,"size":1041772,"sha":"6f05aac7885f0cbd392e8d5b9760f365c106f541"}}});
 const mounted=new WeakMap();
 function geometry(stage,img){
  if(!stage||!img||img.offsetParent!==stage||w.getComputedStyle(stage).position==='static')return null;
  const {offsetLeft:x,offsetTop:y,offsetWidth:width,offsetHeight:height}=img;
  return [x,y,width,height].every(Number.isFinite)&&width>0&&height>0?{x,y,width,height}:null;
 }
 function position(n,g,z){for(const [k,v] of Object.entries({position:'absolute',left:g.x+'px',top:g.y+'px',width:g.width+'px',height:g.height+'px',margin:'0',padding:'0',transform:'none',zIndex:String(z),pointerEvents:'none'}))n.style[k]=v}
 function ready(page,stage,img){return !!([1,2].includes(page)&&stage?.isConnected&&img&&stage.contains(img)&&Number(img.getAttribute('data-mushaf-page'))===page&&stage.matches('.localPageStage,.continuousImagePage')&&!stage.closest('#b345NormalStack'))}
 async function attach(page,stage,proofBlob,palette='green'){
  if(![1,2].includes(page)||!Object.prototype.hasOwnProperty.call(pins[page],palette)||!stage?.querySelector||mounted.has(stage))return null;
  const img=stage.querySelector(':scope > img[data-mushaf-page]');
  if(!ready(page,stage,img)||!(proofBlob instanceof Blob)||proofBlob.type!=='image/png')return null;
  const source=w.__BASAIR_P226_OPENING__,am=w.__BASAIR_P228_HIT_MAP__,wm=w.__BASAIR_P228_WORD_MAP__;
  if(!source||!am||!wm)return null;
  const nativeAyah=stage.querySelector(':scope > .ayahHitLayer'),nativeWord=stage.querySelector(':scope > .stableWordLayer');
  if(!nativeAyah||!nativeWord||!geometry(stage,img))return null;
  const selectedSource=img.currentSrc||img.src;
  if(!await source.verify(page,img))return null;
  const url=URL.createObjectURL(proofBlob),art=new Image();art.src=url;
  let committed=false,restorers=[],wrapper=null,ayah=null,restored=false;
  const restore=()=>{if(restored)return;restored=true;for(const f of restorers.reverse())try{f()}catch(_){}restorers=[];art.remove();ayah?.remove();wrapper?.remove();URL.revokeObjectURL(url);mounted.delete(stage)};
  try{
   await art.decode();if(!await source.verifyPinned(pins[page][palette],art))return null;
   if(!ready(page,stage,img)||(img.currentSrc||img.src)!==selectedSource||!stage.contains(nativeAyah)||!stage.contains(nativeWord)||mounted.has(stage))return null;
   const g=geometry(stage,img),words=wm.match(page,'reference',nativeWord);
   ayah=am.prepare(page,'reference',nativeAyah);
   if(!g||!words||!ayah)return null;
   for(const n of [nativeAyah,nativeWord]){const css=n.style.cssText;restorers.push(()=>{n.style.cssText=css})}
   wrapper=d.createElement('div');wrapper.className='p228MappedWords';wrapper.style.cssText='position:absolute;inset:0;pointer-events:none';
   for(const {node,rect} of words){
    const anchor=d.createComment('p228-original-word-position'),css=node.style.cssText;
    node.parentNode.insertBefore(anchor,node);
    restorers.push(()=>{node.style.cssText=css;if(anchor.parentNode)anchor.replaceWith(node)});
    wrapper.appendChild(node);
    node.style.cssText+=';position:absolute!important;display:block!important;transform:none!important;margin:0!important;padding:0!important;pointer-events:auto!important;color:transparent!important;';
    for(const k of ['left','top','width','height'])node.style.setProperty(k,rect[k].toFixed(5)+'%','important');
   }
   nativeWord.appendChild(wrapper);
   nativeAyah.style.setProperty('display','none','important');
   art.alt='صفحة المصحف الأصلية بتصميم بصائر';art.className='p228VerifiedOpening';
   position(art,g,2);position(ayah,g,3);position(nativeWord,g,4);
   stage.appendChild(art);stage.appendChild(ayah);
   for(const n of ayah.querySelectorAll('.ayahHit'))n.style.pointerEvents='auto';
   const resize=()=>{const q=geometry(stage,img);if(!q||!ready(page,stage,img)||(img.currentSrc||img.src)!==selectedSource){restore();return false}position(art,q,2);position(ayah,q,3);position(nativeWord,q,4);return true};
   const ro=new ResizeObserver(resize);ro.observe(img);restorers.push(()=>ro.disconnect());
   mounted.set(stage,{restore,resize,page,palette});committed=true;return mounted.get(stage);
  }finally{if(!committed)restore()}
 }
 function detach(stage){const a=mounted.get(stage);if(!a)return false;a.restore();return true}
 w.__BASAIR_P228_OPENING_NATIVE__=Object.freeze({attach,detach,geometry,pins});
})(window,document);
