/* P228 actual native decorative layer, limited to the verified ordinary page 3.
 * Retains native image, word/ayah hit layers, page size and scroll ownership.
 * Staging only: no changes to active manifest. */
(function(w,d){
 'use strict';
 const api=()=>w.__BASAIR_P228_APPROVED_ORDINARY__, head=()=>w.__BASAIR_P228_APPROVED_HEADER__;
 const mounted=new Map(),pending=new Map(),cache=new Map();
 const colors=['green','blue','brown'];
 const selector='.localPageStage > img[data-mushaf-page="3"],.continuousImagePage > img[data-mushaf-page="3"],.r33PrintShell[data-r33-print-page="3"][data-print-edition="original"] > img.r33PrintImage';
 let observer,resize,queued=false,disposed=false,revision=0,failures=0;
 function palette(){const r=d.getElementById('mushafReader'),v=r?.getAttribute('data-p228-skin');return colors.includes(v)&&d.body?.classList.contains('reader-active')&&!['stableDigital','h25-hifz','h90-review','h100-teacher'].some(c=>d.body.classList.contains(c))?v:null}
 function source(img){return img.currentSrc||img.src||''}
 function valid(img){const pin=head()?.page3;return !!(img?.isConnected&&img.matches(selector)&&img.complete&&pin&&img.naturalWidth===pin.width&&img.naturalHeight===pin.height&&img.offsetParent===img.parentElement&&img.offsetWidth>0&&img.offsetHeight>0)}
 function geometry(img,layer){if(!valid(img))return false;const values={left:img.offsetLeft+'px',top:img.offsetTop+'px',width:img.offsetWidth+'px',height:img.offsetHeight+'px'};for(const [k,v] of Object.entries(values))if(layer.style[k]!==v)layer.style[k]=v;return true}
 function remove(img){const item=mounted.get(img);if(!item)return;resize?.unobserve(img);item.layer.remove();mounted.delete(img)}
 async function transparentFrame(blob,p){
  // Compose using exact protected-pixel checked renderer, then erase the
  // protected rectangle to ensure all actual glyphs remain native.
  const full=await api().compose(3,blob,p);if(!full)return null;
  const bm=await createImageBitmap(full);
  try{
   const pin=head().page3,c=d.createElement('canvas');c.width=pin.width;c.height=pin.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(bm,0,0);
   const q=pin.protected;ctx.clearRect(q.x,q.y,q.width,q.height);
   const pixels=ctx.getImageData(q.x,q.y,q.width,q.height).data;
   for(let i=3;i<pixels.length;i+=4)if(pixels[i]!==0)throw Error('opaque protected pixel');
   return await new Promise(r=>c.toBlob(r,'image/png'));
  }finally{bm.close()}
 }
 async function attach(img,p){
  if(!valid(img)||pending.has(img))return false;
  const src=source(img),token=revision;pending.set(img,token);
  try{
   const original=await (await fetch(src)).blob();
   if(!await api().verify(original,head().page3))return false;
   let url=cache.get(p);
   if(!url){const blob=await transparentFrame(original,p);if(!blob)return false;
    if(disposed)return false;
    url=cache.get(p);if(!url){url=URL.createObjectURL(blob);cache.set(p,url)}
   }
   const probe=new Image();probe.src=url;await probe.decode();
   const layer=d.createElement('div');
   const q=head().page3.protected, p3=head().page3;
   const x=q.x/p3.width*100,y=q.y/p3.height*100,r=(q.x+q.width)/p3.width*100,b=(q.y+q.height)/p3.height*100;
   // Four independent decorative strips. No element paints or occupies the text rectangle.
   for(const [l,t,rr,bb] of [[0,0,100,y],[0,b,100,100],[0,y,x,b],[r,y,100,b]]){
    const strip=d.createElement('div');
    const sw=rr-l,sh=bb-t;
    strip.style.cssText='position:absolute!important;pointer-events:none!important;display:block!important;box-sizing:border-box!important;margin:0!important;padding:0!important;border:0!important;background-color:transparent!important;background-repeat:no-repeat!important;';
    strip.style.setProperty('left',l+'%','important');strip.style.setProperty('top',t+'%','important');strip.style.setProperty('width',sw+'%','important');strip.style.setProperty('height',sh+'%','important');
    strip.style.setProperty('background-image','url("'+url+'")','important');strip.style.setProperty('background-size',(10000/sw)+'% '+(10000/sh)+'%','important');
    strip.style.setProperty('background-position',(sw===100?0:l/(100-sw)*100)+'% '+(sh===100?0:t/(100-sh)*100)+'%','important');layer.appendChild(strip);
   }
   if(disposed||token!==revision||palette()!==p||!valid(img)||source(img)!==src||mounted.has(img))return false;
   layer.className='p228NativeDecoration';layer.setAttribute('aria-hidden','true');
   layer.style.cssText='position:absolute!important;display:block!important;max-width:none!important;max-height:none!important;pointer-events:none!important;object-fit:fill!important;margin:0!important;padding:0!important;border:0!important;transform:none!important;z-index:1!important;background:transparent!important;box-shadow:none!important;';
   if(!geometry(img,layer))return false;
   img.insertAdjacentElement('afterend',layer);mounted.set(img,{layer,p,src});resize?.observe(img);return true;
  }catch(e){failures++;return false}finally{pending.delete(img);if(!disposed&&palette()!==p)queue()}
 }
 function sync(){
  const p=palette();for(const [img,v] of mounted)if(!p||v.p!==p||source(img)!==v.src||!geometry(img,v.layer)||!v.layer.isConnected)remove(img);
  if(disposed||!p||!api()||!head())return;
  for(const img of d.querySelectorAll('#mushafReader '+selector.split(',').join(',#mushafReader ')))if(valid(img)&&!mounted.has(img)&&!pending.has(img))attach(img,p)
 }
 function queue(){if(disposed||queued)return;queued=true;w.requestAnimationFrame(()=>{queued=false;sync()})}
 function start(){if(disposed||observer||!d.body)return false;resize=new ResizeObserver(queue);observer=new MutationObserver(queue);observer.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','src','data-p228-skin','data-image-ready','data-b345-ready','data-mushaf-page']});d.addEventListener('load',queue,true);w.addEventListener('resize',queue);queue();return true}
 function dispose(){disposed=true;revision++;observer?.disconnect();resize?.disconnect();d.removeEventListener('load',queue,true);w.removeEventListener('resize',queue);for(const img of mounted.keys())remove(img);for(const url of cache.values())URL.revokeObjectURL(url);cache.clear()}
 w.__BASAIR_P228_NATIVE_DECORATION__=Object.freeze({start,sync,dispose,status:()=>({mounted:mounted.size,pending:pending.size,failures,palette:palette()})});
 if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);
