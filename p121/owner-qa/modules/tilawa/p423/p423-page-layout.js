/* P423: a single exact-line typesetter. Quran text and line maps are read-only.
   It fits a complete authored page using one font size and measured word/badge
   boxes. No per-line scaling, word reordering, rewriting or random wrap. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P423_PAGE_LAYOUT__)return;
const ratio=807/1205, marker='data-p423-layout';
const put=(n,k,v)=>n.style.setProperty(k,String(v),'important');
const rect=n=>n.getBoundingClientRect();
const getStyle=n=>w.getComputedStyle(n);
const number=(n,f)=>Number.isFinite(Number(n))?Number(n):f;
const cap=(v,l,h)=>Math.max(l,Math.min(h,v));
const rowsOf=h=>Array.from(h.querySelectorAll(':scope>.exactLine'));
const textOf=r=>r.querySelector(':scope>.b327UnicodeLine');
const attrs=(h,ok,meta={})=>{h.setAttribute(marker,ok?'pass':'fail');h.setAttribute('data-b327-fit',ok?'pass':'fail');if(meta.size>0)h.setAttribute('data-b327-font-size',meta.size.toFixed(3));if(meta.rows)h.setAttribute('data-b327-line-count',String(meta.rows));if(meta.minFill!=null)h.setAttribute('data-b327-min-fill',meta.minFill.toFixed(3));};
// Selected storage is the existing canonical RC19 preference. Legacy
// root --stable-font writers can transiently restore Uthmani when Kufi
// routes through digital; never infer the selection from those writes.
function selectedKey(){try{return localStorage.getItem('stableFont')||'uthmani'}catch(_){return 'uthmani'}}
const families={uthmani:"'BasairUthmanicHafs','Traditional Arabic','Noto Naskh Arabic',serif",digital:"'Noto Naskh Arabic','Noto Sans Arabic','Arial',sans-serif",amiri:"'Amiri Quran','Amiri','Traditional Arabic',serif",ruqaa:"'Aref Ruqaa','Ruqaa','Arabic Typesetting','Traditional Arabic',cursive",kufi:"'Noto Kufi Arabic','Noto Sans Arabic',Tahoma,Arial,sans-serif",traditional:"'Traditional Arabic','Noto Naskh Arabic','Amiri',serif",hifz:"'Noto Naskh Arabic','Amiri Quran','Traditional Arabic',serif"};
function chosenFamily(){return families[selectedKey()]||getStyle(d.documentElement).getPropertyValue('--stable-font').trim()}
const profile=p=>({lh:cap(number(p?.lh,1.15),1.06,1.35),minGap:cap(number(p?.minGap,.13),.09,.25),maxGap:cap(number(p?.maxGap,.45),.25,.62)});
const glyphs=r=>Array.from(r.querySelectorAll('.quranWord,.ayahMedallion'));
function inkBox(n){
 const g=rect(n);if(!n.textContent.trim())return g;
 const a=d.createRange();a.selectNodeContents(n);const t=a.getBoundingClientRect();
 return {left:Math.min(g.left,t.left),right:Math.max(g.right,t.right),top:Math.min(g.top,t.top),bottom:Math.max(g.bottom,t.bottom)};
}
function proof(host){
 const rows=rowsOf(host),hr=rect(host);if(!rows.length||hr.width<30||hr.height<60)return {ok:false,reason:'no-visible-page'};
 let words=0,badges=0,minFill=1;
 for(const r of rows){
  let rr=rect(r);if(rr.width<10||rr.height<3)return {ok:false,reason:'no-visible-row'};
  const line=textOf(r),ns=glyphs(r);
  const rs=ns.length?ns.map(inkBox):r.textContent.trim()?[(function(){const a=d.createRange();a.selectNodeContents(r);return a.getBoundingClientRect()})()]:[];
  let left=Infinity,right=-Infinity;
  for(const x of rs){
   // Whole glyph range, not just the flex wrapper, must stay inside the authored row.
   if(x.left<rr.left+.45||x.right>rr.right-.45||x.top<rr.top-.35||x.bottom>rr.bottom+.35)return {ok:false,reason:'glyph-overflow',row:r.dataset.b327Line};
   left=Math.min(left,x.left);right=Math.max(right,x.right);
  }
  for(const n of ns){if(n.classList.contains('ayahMedallion')){badges++;if(!/^[٠-٩0-9۰-۹]+$/.test(n.textContent.trim()))return {ok:false,reason:'invalid-ayah-badge',row:r.dataset.b327Line};}else words++}
  if(line&&ns.length>1&&Number.isFinite(left))minFill=Math.min(minFill,(right-left)/rr.width);
 }
 return {ok:true,rows:rows.length,words,badges,minFill};
}
function fit(host,p,opts={}){
 if(!host||!host.isConnected)return false;
 const rows=rowsOf(host),lines=rows.map(textOf).filter(Boolean),pr=profile(p);
 if(!lines.length||host.clientWidth<30||host.clientHeight<60)return false;
 const portrait=opts.surface!=='landscape';
 const opening=rows.length===8&&rows[0].classList.contains('surah-header');
 // Keep native page geometry so scrolling/zoom and follow-reading aren't disrupted.
 // A minimum clear inset derives from the actual frame, not from the chosen font.
 const frame=host.querySelector(':scope>.stableFrame'),fs=frame?getStyle(frame):null;
 const bw=fs?Math.max(...['borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth'].map(k=>parseFloat(fs[k])||0)):0;
 const x=Math.ceil(Math.max(6,bw+4,host.clientWidth*.041)),y=Math.ceil(Math.max(portrait?8:12,bw+4,host.clientHeight*.034));
 put(host,'padding',y+'px '+x+'px');put(host,'box-sizing','border-box');
 put(host,'grid-template-rows','repeat(15,minmax(0,1fr))');
 put(host,'-webkit-text-size-adjust','none');put(host,'text-size-adjust','none');
 host.style.setProperty('--p412-lh',pr.lh);
 // B327 map rows contain exact word spans. Preserve those nodes and all data-*,
 // including the special stop signs and the verse marker.
 for(const [i,r] of rows.entries()){
   for(const [k,v] of Object.entries({'display':'flex','width':'100%','height':'100%','min-width':'0','min-height':'0','max-width':'100%','box-sizing':'border-box','align-items':'center','justify-content':'center','white-space':'nowrap','letter-spacing':'normal','overflow':'visible','padding':'0','margin':'0','transform':'none'}))put(r,k,v);
   // Opening pages have eight authored rows and their reference print places
   // the heading above a centered, narrower calligraphic body. Preserve map
   // row identifiers; only set their physical positions within the frame.
   if(opening){put(r,'grid-row',i===0?'2':String(i+4));put(r,'width',i===0?'67%':'76%');put(r,'justify-self','center');}
   const line=textOf(r);if(!line)continue;
   for(const [k,v] of Object.entries({'display':'inline-flex','direction':'rtl','align-items':'center','flex-wrap':'nowrap','flex':'0 0 auto','white-space':'nowrap','width':'max-content','max-width':'none','padding':'0','margin':'0','box-sizing':'border-box','letter-spacing':'normal','transform':'none','text-indent':'0','justify-content':'center'}))put(line,k,v);
   for(const token of line.querySelectorAll(':scope>.b327Token')){
    for(const [k,v] of Object.entries({'display':'inline-flex','align-items':'center','flex':'0 0 auto','white-space':'nowrap','margin':'0','padding':'0','gap':'.10em','min-width':'max-content','letter-spacing':'normal','transform':'none'}))put(token,k,v);
   }
   for(const n of line.querySelectorAll('.quranWord')){
    // Full orthographic string stays in a single shaping run.
    for(const [k,v] of Object.entries({'display':'inline-block','flex':'0 0 auto','margin':'0','padding':'0','letter-spacing':'normal','font-kerning':'normal','font-feature-settings':'normal','font-weight':'400','text-indent':'0','transform':'none'}))put(n,k,v);
   }
   for(const n of line.querySelectorAll('.ayahMedallion')){
    // Clear numeric medallions always fit the line. Keep the user's color/style.
    for(const [k,v] of Object.entries({'display':'inline-grid','place-items':'center','flex':'0 0 auto','width':'auto','min-width':'1.70em','height':'1.70em','box-sizing':'border-box','line-height':'1','padding':'0 .12em','margin':'0 .06em','transform':'none','font-family':'Tahoma,Arial,sans-serif','font-weight':'700'}))put(n,k,v);
   }
 }
 const exemplar=host.querySelector('.quranWord');
 if(exemplar){
   const selectedFamily=chosenFamily();
   const offered=selectedFamily||getStyle(exemplar).fontFamily,parts=offered.split(',').map(x=>x.trim()).filter(Boolean),generic=/^(serif|sans-serif|cursive|system-ui|monospace|fantasy)$/i;
   if(!parts.some(x=>x.replace(/['"]/g,'').toLowerCase()==='noto naskh arabic')){
    const selected=parts.findIndex(x=>generic.test(x));parts.splice(selected<0?parts.length:selected,0,'"Noto Naskh Arabic"');
   }
   const family=parts.join(',');
   for(const r of rows){put(r,'font-family',family);const line=textOf(r);if(line){put(line,'font-family',family);for(const n of line.querySelectorAll('.b327Token,.quranWord'))put(n,'font-family',family);}}
 }
 const sizes=rows.map(r=>rect(r).height).filter(v=>v>0),rh=Math.min(...sizes);
 const regular=rows.concat(lines,...lines.map(line=>Array.from(line.querySelectorAll('.b327Token,.quranWord'))));
 const badges=lines.flatMap(line=>Array.from(line.querySelectorAll('.ayahMedallion')));
 for(const n of regular){put(n,'font-size','var(--p423-measure-font,2px)');put(n,'line-height',pr.lh);}
 for(const n of badges)put(n,'font-size','var(--p423-measure-badge,1.34px)');
 if(!Number.isFinite(rh))return false;
 const gap=(s)=>s*pr.minGap;
 function measure(s){
  host.style.setProperty('--p412-font',s.toFixed(3)+'px');
  host.style.setProperty('--p423-measure-font',s.toFixed(3)+'px');
  host.style.setProperty('--p423-measure-badge',(s*.67).toFixed(3)+'px');
  for(const line of lines)put(line,'column-gap',gap(s).toFixed(3)+'px');
  // During search, measure the complete row's ink and line wrapper only;
  // final validation still checks every glyph and badge individually.
  for(const r of rows){
   const line=textOf(r)||r,rr=rect(r),a=d.createRange();a.selectNodeContents(line);const t=a.getBoundingClientRect();
   if(t.left<rr.left+.6||t.right>rr.right-.6||t.top<rr.top-.25||t.bottom>rr.bottom+.25)return false;
  }
  return true;
 }
 // Estimate from page height, then binary-search the *entire* page.
 // No shape transform, unlike the old moving-page fallback.
 // Stable optical ceiling for the selected font and actual page geometry,
 // independent of page content. Sparse pages must *not* increase their font
 // compared with normal printed pages. Only dense rows may reduce it safely.
 const baseWidth=host.clientWidth-2*x;
 let optical=1;
 try{const c=d.createElement('canvas').getContext('2d'),phrase='بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  c.font='400 100px "Noto Naskh Arabic"';const ref=c.measureText(phrase).width;
  c.font='400 100px '+(exemplar?getStyle(exemplar).fontFamily:chosenFamily());const cur=c.measureText(phrase).width;
  if(ref>0&&cur>0)optical=cap(ref/cur,.9,1.09);
 }catch(_){}
 const target=Math.max(2,Math.min(42,baseWidth*(opening?.043:.046),rh*.52)*optical);
 let lo=2,hi=target,best=0;
 if(measure(hi))best=hi;
 else{
  if(!measure(lo)){attrs(host,false);return false;}
  for(let i=0;i<10;i++){const m=(lo+hi)/2;if(measure(m)){best=m;lo=m}else hi=m}
 }
 best=Math.max(2,(best||lo)*.985);measure(best);
 // All regular rows share one font. Justify only via bounded word spacing,
 // leaving genuinely short/heading rows centered instead of stretching letters.
 for(const line of lines){
  const ts=Array.from(line.querySelectorAll(':scope>.b327Token'));if(ts.length<2)continue;
  const sum=ts.reduce((a,t)=>a+rect(t).width,0),available=rect(line.parentElement).width-2;
  const desired=(available-sum)/(ts.length-1);
  const g=cap(desired,gap(best),best*pr.maxGap);put(line,'column-gap',g.toFixed(3)+'px');
 }
 let q=proof(host);
 if(!q.ok){measure(best);q=proof(host);for(let i=0;i<6&&!q.ok;i++){best*=.97;measure(best);q=proof(host)}}
 // The follow engine clones the first committed page's innerHTML, not
 // its parent variables. Materialize literal pixels once after the final fit.
 for(const n of regular)put(n,'font-size',best.toFixed(3)+'px');
 for(const n of badges)put(n,'font-size',(best*.67).toFixed(3)+'px');
 attrs(host,q.ok,{size:best,rows:rows.length,minFill:q.minFill});host.setAttribute('data-p423-font-target',target.toFixed(3));host.setAttribute('data-p423-font-shrink',(best/target).toFixed(4));
 if(q.ok){host.setAttribute('data-p423-surface',portrait?'portrait':'landscape');try{host.setAttribute('data-p423-font-key',localStorage.getItem('stableFont')||'uthmani')}catch(_){}host.setAttribute('data-p423-words',String(q.words));host.setAttribute('data-p423-badges',String(q.badges));}
 return q.ok;
}
// Older P340/P342 and R86 wrappers could independently re-scale a
// moving line after a valid static fit. Claim only the existing exact
// 100% digital reader surfaces, never Hifz, teacher, raster or zoom.
const bridge=w.__BASAIR_B327_LAYOUT_BRIDGE__,originalFit=w.b327FitAndJustify;
const eligible=h=>h?.matches('#stableDigitalHost.b327ExactDigital,#b345NormalStack > .b345ExactPage:not(.r33PrintShell)')&&
 d.body?.classList.contains('stableDigital')&&!d.body.matches('.h25-hifz,.h90-review,.h100-teacher')&&w.b327Is100?.()!==false&&!!h.querySelector('.b327UnicodeLine');
const moving=h=>h?.matches('#b345NormalStack > .b345ExactPage:not(.r33PrintShell)');
const run=h=>fit(h,w.b327Profile?.(),{surface:'portrait'});
if(typeof originalFit==='function')w.b327FitAndJustify=function(h){return eligible(h)?run(h):originalFit.apply(this,arguments)};
if(bridge&&typeof bridge.fit==='function'){
 const oldFit=bridge.fit,oldBind=bridge.bind;
 bridge.fit=function(h){return eligible(h)?run(h):oldFit.apply(this,arguments)};
 if(typeof oldBind==='function')bridge.bind=function(h){
  const result=oldBind.apply(this,arguments);
  // First committed clone inherits already-proven literal row metrics.
  // Never resize it if the clone geometry is identical. If legacy bind
  // changed anything or its geometry differs, refit before it is visible.
  if(eligible(h)&&moving(h)&&!h.hasAttribute('data-b345-ready')){
   const scaled=[...h.querySelectorAll('.b327UnicodeLine')].some(n=>n.style.transform&&n.style.transform!=='none');
   if(scaled||!proof(h).ok)run(h);
   else{h.setAttribute(marker,'pass');h.setAttribute('data-p423-surface','portrait');}
  }
  return result;
 };
}
function selectKufi(){
 if(w.b327Is100?.()===false||typeof w.b327RenderDigital!=='function'||d.body?.matches('.h25-hifz,.h90-review,.h100-teacher')||w.__BASAIR_B345_SEQUENCE__?.state?.running)return false;
 const page=Number(w.currentPage)||Number(d.getElementById('readerPageInput')?.value);
 if(!Number.isInteger(page)||page<1||page>604)return false;
 try{
  localStorage.setItem('stableFont','kufi');d.body.classList.add('stableDigital');d.body.setAttribute('data-rc19-font','kufi');
  d.documentElement.style.setProperty('--stable-font',families.kufi);
  w.b327RenderDigital(page,{surah:w.selectedSurah,ayah:w.selectedTilawaAyah});
  w.v181SyncFontButtons?.();for(const b of d.querySelectorAll('[data-stfont],[data-final-font]'))b.classList.toggle('on',(b.dataset.stfont||b.dataset.finalFont)==='kufi');
  return true;
 }catch(_){return false;}
}
w.__BASAIR_P423_PAGE_LAYOUT__=Object.freeze({version:'P423.7',ratio,fit,proof,selectKufi});
 // RC19's Kufi branch can change the root family on the already committed
 // page without replacing its inline measured spans. Refit only on an actual
 // font-family change; never poll or restart the reader/follow controller.
 let familyKey=selectedKey()+'|'+chosenFamily(),generation=0;
 function refitCurrent(){
  const token=++generation;
  w.requestAnimationFrame(()=>w.requestAnimationFrame(()=>{
   if(token!==generation)return;
   const h=d.getElementById('stableDigitalHost');
   if(!w.__BASAIR_B345_SEQUENCE__?.state?.running&&eligible(h)&&h.dataset.b328State==='ready'&&h.getBoundingClientRect().width>30&&
      Number(h.dataset.b327Page)===Number(d.getElementById('readerPageInput')?.value||w.currentPage))run(h);
  }));
 }
 function refreshSelection(){
  const next=selectedKey()+'|'+chosenFamily();
  if(next!==familyKey){familyKey=next;refitCurrent();}
 }
 new MutationObserver(refreshSelection).observe(d.documentElement,{attributes:true,attributeFilter:['style']});
 if(d.body)new MutationObserver(refreshSelection).observe(d.body,{attributes:true,attributeFilter:['data-rc19-font']});
 d.addEventListener('click',e=>{if(e.target?.closest?.('[data-v181font],[data-stfont],[data-final-font]'))queueMicrotask(refreshSelection)},true);
 d.fonts?.addEventListener?.('loadingdone',refitCurrent);
})(window,document);
