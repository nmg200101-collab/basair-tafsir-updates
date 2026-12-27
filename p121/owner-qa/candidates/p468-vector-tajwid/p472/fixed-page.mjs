// Source geometry is laid out once in native page units. The viewport may
// only apply a uniform view transform, never reflow, crop or stretch ink.
export function lockPrintedPage(page){
 const W=page.width,H=page.height;
 if(!Number.isFinite(W)||!Number.isFinite(H)||W<=0||H<=0)throw Error('invalid authored page size');
 const L=page.layout({viewportW:W,viewportH:H,padTop:0,padBottom:0,padLeft:0,padRight:0,lineSpacing:1,fillHeight:false,gridLines:0,cropLeft:0,cropRight:0,maxAspectSlack:0,bannerZoom:1,surahFrames:true});
 if(L.reflowed||L.scale!==1||L.offsetX!==0||L.offsetY!==0||Math.abs(L.contentW-W)>1e-3||Math.abs(L.contentH-H)>1e-3||L.lineDy.some(d=>Math.abs(d)>1e-3)||L.omitted?.size||L.repeats?.length)throw Error('printed geometry not preserved');
 return L;
}
export function fitPrintedPage(page,W,H,pad=0){
 if(![W,H,pad,page.width,page.height].every(Number.isFinite)||pad<0||W<=2*pad||H<=2*pad||page.width<=0||page.height<=0)throw Error('invalid frame size');
 const scale=Math.min((W-2*pad)/page.width,(H-2*pad)/page.height);
 const width=page.width*scale,height=page.height*scale;
 return {width,height,scale,offsetX:(W-width)/2,offsetY:(H-height)/2};
}
