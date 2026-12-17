/* Keep selected New Original's verified audible lines below the upper edge. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P372_ZOOM_LINE__)return;
const E=id=>d.getElementById(id);
function followState(v){
 const s=w.__BASAIR_B345_SEQUENCE__?.state,r=E('mushafReader'),a=E('tilawaAudio');
 if(!s?.running||s.mode!=='audio'||s.scaleMode!=='zoom'||s.paused||s.surfaceBusy||s.userScrolling||
    (s.manualHoldPage===s.page&&performance.now()<s.manualHoldUntil)||!a||a.paused||a.seeking||a.ended||a.readyState<2||
    !r?.matches('.active[data-p362-print-shade]')||!v.matches('#printEditionViewport[data-b313-active="1"]')||d.hidden)return null;
 const p=Number(s.page);
 const aKey=s.exactAyahAudio&&Number(s.exactAyahPage)===p?s.exactAyahSurah+':'+s.exactAyah:null;
 const t=aKey?null:w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample({s,a,p})||w.__BASAIR_P259_CLOCK__?.target(s,a);
 const key=aKey||(!t?.gap&&t?.s&&t?.a&&(t.page==null||+t.page===p)?t.s+':'+t.a:null);
 if(!key)return null;
 const box=v.querySelector('.p360AyahPaint[data-ayah="'+p+':'+key+'"]');
 const rows=box&&[...box.children].map(n=>n.getBoundingClientRect()).filter(n=>n.height>1&&n.width>1);
 if(!rows?.length)return null;
 const vr=v.getBoundingClientRect(), top=Math.min(...rows.map(n=>n.top)), bottom=Math.max(...rows.map(n=>n.bottom));
 const hs=rows.map(n=>n.height).sort((a,b)=>a-b),pad=Math.min(hs[hs.length>>1]*2,vr.height*.27);
 if(bottom-top>vr.height-pad-12)return null; // don't pin a verse larger than the screen
 return Math.max(0,v.scrollTop+top-vr.top-v.clientTop-pad);
}
const stats={caps:0};let current;
function bind(){
 const v=E('printEditionViewport');if(!v||v===current||Object.hasOwn(v,'scrollTo'))return;
 const native=v.scrollTo;if(typeof native!=='function')return;
 Object.defineProperty(v,'scrollTo',{configurable:true,writable:true,value:function(opts,y){
  if(this===v&&opts&&typeof opts==='object'&&Number.isFinite(opts.top)&&opts.top>v.scrollTop){
   const rail=followState(v);if(rail!=null&&opts.top>Math.max(v.scrollTop,rail)){
    stats.caps++;opts={...opts,top:Math.max(v.scrollTop,rail)};
   }
  }
  return native.apply(this,typeof opts==='object'?[opts]:arguments);
 }});current=v;
}
const obs=new MutationObserver(bind);
if(d.body)obs.observe(d.body,{childList:true,subtree:true});
bind();w.__BASAIR_P372_ZOOM_LINE__=Object.freeze({status:()=>({...stats})});
})(window,document);
