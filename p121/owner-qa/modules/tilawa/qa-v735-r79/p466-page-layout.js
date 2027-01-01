/* P426: restore stable P424 selected-family layout and natural full-width lines; retain P425 glyph ink safety.
   Ordinary geometry is the reviewed New Original P228 composer (725x1234,
   x24/y98/677x1072); opening dimensions are the archived 843x1140 originals.
   Quran text and authored row/word/ayah positions are read-only. Runtime font
   calibration uses exact, non-rendered reference rows from the verified maps;
   no glyph stretching, per-page optical sizing, rewriting or random wrap. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P423_PAGE_LAYOUT__)return;
const ratio=725/1234, marker='data-p423-layout';
 // Quiet only the idle ordinary reader's automatic current-ayah background when the user's setting is none.
 // Actual word taps/verse selection, explicit visual styles and follow surfaces retain their existing effects.
 const idleCss=d.createElement('style');idleCss.id='p731-idle-ink';idleCss.textContent=`body.reader-active.stableDigital #stableDigitalHost[data-p731-quiet="1"] .quranWord.current:not(.stableFlash){background:transparent!important;box-shadow:none!important}`;(d.head||d.documentElement).append(idleCss);
 function syncIdleInk(host=d.getElementById('stableDigitalHost')){
  if(!host||host.id!=='stableDigitalHost')return;
  let style;try{style=localStorage.getItem('v194s2AyahStyle')}catch(_){}
  const follow=!!w.__BASAIR_B345_SEQUENCE__?.state?.running||!!d.getElementById('v177SilentReader')?.classList.contains('show');
  const quiet=(!style||style==='none')&&!follow&&!host.hasAttribute('data-p731-user-focus')&&!d.body.matches('.h25-hifz,.h90-review,.h100-teacher');
  if(quiet){if(host.dataset.p731Quiet!=='1')host.dataset.p731Quiet='1'}else host.removeAttribute('data-p731-quiet');
 }
 // B227 owns word-click at window capture and stops propagation before document capture.
 // Observe the actual tap without consuming it, using the same <=18px criterion as B244.
 const focusItem=e=>e.target?.closest?.('#stableDigitalHost .quranWord,#stableDigitalHost .ayahMedallion');
 let focusDown=null;
 function beginFocus(e){const item=focusItem(e);focusDown=item&&e.isPrimary!==false&&e.button===0?{id:e.pointerId,item,x:e.clientX,y:e.clientY}:null}
 function moveFocus(e){const q=focusDown;if(q&&q.id===e.pointerId&&((e.clientX-q.x)**2+(e.clientY-q.y)**2)>324)focusDown=null}
 function endFocus(e){const q=focusDown;focusDown=null;if(!q||q.id!==e.pointerId||focusItem(e)!==q.item||((e.clientX-q.x)**2+(e.clientY-q.y)**2)>324)return;const host=q.item.closest('#stableDigitalHost');if(host?.isConnected){host.dataset.p731UserFocus='1';syncIdleInk(host)}}
 w.addEventListener('pointerdown',beginFocus,{capture:true,passive:true});
 w.addEventListener('pointermove',moveFocus,{capture:true,passive:true});
 w.addEventListener('pointerup',endFocus,{capture:true,passive:true});
 w.addEventListener('pointercancel',()=>{focusDown=null},{capture:true,passive:true});
 d.addEventListener('click',e=>{if(e.target?.closest?.('#dockSequence,#sequenceSheetV10'))d.getElementById('stableDigitalHost')?.removeAttribute('data-p731-quiet')},true);
 // Watch only the existing live reader/control, never the full page tree or a timer.
 function watchIdle(){const b=d.body,seq=d.getElementById('dockSequence');if(!b)return;const ob=new MutationObserver(()=>syncIdleInk());ob.observe(b,{attributes:true,attributeFilter:['class','data-v194s2-ayah']});if(seq)ob.observe(seq,{attributes:true,attributeFilter:['class','aria-pressed','aria-label'],childList:true});syncIdleInk()}
 if(d.body)watchIdle();else d.addEventListener('DOMContentLoaded',watchIdle,{once:true});
const PRINT=Object.freeze({w:725,h:1234,x:24,y:98,tw:677,th:1072});
const OPEN=Object.freeze({w:843,h:1140});
// Digital pages are an editable-text reader, not raster scans. Use one
// ordinary outer sheet aspect for every page in both orientations. Raster
// print adapters keep their own verified natural image ratios unchanged.
const pageRatio=()=>ratio;
// Physical opening line boxes measured from the archived 843x1140 originals.
// The first heading is separate, and the seven authored body rows follow.
const OPEN_ROWS=Object.freeze([[275,145,293,78],[262,381,319,58],[228,437,387,56],[190,490,463,55],[180,543,483,55],[185,595,473,55],[228,648,387,55],[262,700,319,65]]);
// Keep real opening row identities and horizontal calligraphic proportions.
// On a digital page place those authentic eight rows in the same full-height
// ordinary sheet as all other digital pages. Row centers are distributed
// within the opening body band; width and line-box height are proportional,
// glyphs are never stretched and exact measured proof remains mandatory.
const OPEN_DIGITAL_SCALE=PRINT.w/OPEN.w*1.52;
const openingRow=i=>{const [x,y,w,h]=OPEN_ROWS[i],first=OPEN_ROWS[1][1],last=OPEN_ROWS.at(-1),bottom=last[1]+last[3],mid=(first+bottom)/2;
  const rw=w*OPEN_DIGITAL_SCALE,rh=h*OPEN_DIGITAL_SCALE;
  const center=PRINT.h/2+(y+h/2-mid)/(bottom-first)*PRINT.h*.58;
  return [PRINT.w/2+(x-OPEN.w/2)*OPEN_DIGITAL_SCALE,i===0?PRINT.h*.085:center-rh/2,rw,rh];
};
const openingCss=d.createElement('style');openingCss.id='p433-digital-header';openingCss.textContent=`
@media (orientation:portrait){
 body.reader-active.stableDigital:not(.h25-hifz,.h90-review,.h100-teacher) #mushafPage:has(#stableDigitalHost[data-p423-layout="pass"])>#v194s3SurahBadge:not(.b227Meaning){top:2px!important}
 body.reader-active.stableDigital:not(.h25-hifz,.h90-review,.h100-teacher) #mushafPage:has(#stableDigitalHost[data-p423-layout="pass"])>#v194s3SurahBadge:not(.b227Meaning)>small{transform:translate(-50%,0)!important}
 body.reader-active.stableDigital:not(.h25-hifz,.h90-review,.h100-teacher) #mushafPage:has(#stableDigitalHost[data-p423-layout="pass"])>#v194s3SurahBadge:not(.b227Meaning)>b{transform:none!important}
 body.reader-active.stableDigital:not(.h25-hifz,.h90-review,.h100-teacher) #mushafReader.active #mushafPage:has(#stableDigitalHost[data-p423-layout="pass"])>#p428PortraitPageNo:not([hidden]){top:2px!important;transform:none!important}
}`;(d.head||d.documentElement).append(openingCss);
// Calibrated longest lines across locally available Naskh, Kufi, Sans,
// DejaVu and Nastaliq families; exact token strings are copied byte-for-byte
// from the map, not reconstructed. IDs accompany each to enable integrity QA.
const ANCHOR_ROWS=[[130,1,["قُلْ","أَىُّ","شَىْءٍ","أَكْبَرُ","شَهَـٰدَةًۭ ۖ","قُلِ","ٱللَّهُ ۖ","شَهِيدٌۢ","بَيْنِى","وَبَيْنَكُمْ ۚ","وَأُوحِىَ","إِلَىَّ","هَـٰذَا"]],[377,14,["مِنْ","غَيْرِ","سُوٓءٍۢ ۖ","فِى","تِسْعِ","ءَايَـٰتٍ","إِلَىٰ","فِرْعَوْنَ","وَقَوْمِهِۦٓ ۚ","إِنَّهُمْ","كَانُوا۟","قَوْمًۭا","فَـٰسِقِينَ ١٢"]],[460,2,["أَوَّلَ","ٱلْمُسْلِمِينَ ١٢","قُلْ","إِنِّىٓ","أَخَافُ","إِنْ","عَصَيْتُ","رَبِّى","عَذَابَ","يَوْمٍ","عَظِيمٍۢ ١٣"]],[519,2,["مِنْ","حَبْلِ","ٱلْوَرِيدِ ١٦","إِذْ","يَتَلَقَّى","ٱلْمُتَلَقِّيَانِ","عَنِ","ٱلْيَمِينِ","وَعَنِ","ٱلشِّمَالِ","قَعِيدٌۭ ١٧"]],[552,4,["عَلَى","ٱللَّهِ","ٱلْكَذِبَ","وَهُوَ","يُدْعَىٰٓ","إِلَى","ٱلْإِسْلَـٰمِ ۚ","وَٱللَّهُ","لَا","يَهْدِى","ٱلْقَوْمَ","ٱلظَّـٰلِمِينَ ٧"]],[566,1,["خَـٰشِعَةً","أَبْصَـٰرُهُمْ","تَرْهَقُهُمْ","ذِلَّةٌۭ ۖ","وَقَدْ","كَانُوا۟","يُدْعَوْنَ","إِلَى","ٱلسُّجُودِ","وَهُمْ","سَـٰلِمُونَ ٤٣"]],[567,11,["ٱلْخَالِيَةِ ٢٤","وَأَمَّا","مَنْ","أُوتِىَ","كِتَـٰبَهُۥ","بِشِمَالِهِۦ","فَيَقُولُ","يَـٰلَيْتَنِى","لَمْ","أُوتَ","كِتَـٰبِيَهْ ٢٥"]],[569,12,["وَٱلَّذِينَ","هُم","بِشَهَـٰدَٰتِهِمْ","قَآئِمُونَ ٣٣","وَٱلَّذِينَ","هُمْ","عَلَىٰ","صَلَاتِهِمْ","يُحَافِظُونَ ٣٤"]],[570,1,["فَلَآ","أُقْسِمُ","بِرَبِّ","ٱلْمَشَـٰرِقِ","وَٱلْمَغَـٰرِبِ","إِنَّا","لَقَـٰدِرُونَ ٤٠","عَلَىٰٓ","أَن","نُّبَدِّلَ","خَيْرًۭا","مِّنْهُمْ"]],[570,3,["يُوعَدُونَ ٤٢","يَوْمَ","يَخْرُجُونَ","مِنَ","ٱلْأَجْدَاثِ","سِرَاعًۭا","كَأَنَّهُمْ","إِلَىٰ","نُصُبٍۢ","يُوفِضُونَ ٤٣"]],[576,7,["وَلَا","يَرْتَابَ","ٱلَّذِينَ","أُوتُوا۟","ٱلْكِتَـٰبَ","وَٱلْمُؤْمِنُونَ ۙ","وَلِيَقُولَ","ٱلَّذِينَ","فِى","قُلُوبِهِم","مَّرَضٌۭ"]],[576,12,["نَفْسٍۭ","بِمَا","كَسَبَتْ","رَهِينَةٌ ٣٨","إِلَّآ","أَصْحَـٰبَ","ٱلْيَمِينِ ٣٩","فِى","جَنَّـٰتٍۢ","يَتَسَآءَلُونَ ٤٠"]],[577,10,["يُرِيدُ","ٱلْإِنسَـٰنُ","لِيَفْجُرَ","أَمَامَهُۥ ٥","يَسْـَٔلُ","أَيَّانَ","يَوْمُ","ٱلْقِيَـٰمَةِ ٦","فَإِذَا","بَرِقَ","ٱلْبَصَرُ ٧"]],[578,3,["كَلَّآ","إِذَا","بَلَغَتِ","ٱلتَّرَاقِىَ ٢٦","وَقِيلَ","مَنْ ۜ","رَاقٍۢ ٢٧","وَظَنَّ","أَنَّهُ","ٱلْفِرَاقُ ٢٨","وَٱلْتَفَّتِ"]],[579,3,["وَيَتِيمًۭا","وَأَسِيرًا ٨","إِنَّمَا","نُطْعِمُكُمْ","لِوَجْهِ","ٱللَّهِ","لَا","نُرِيدُ","مِنكُمْ","جَزَآءًۭ","وَلَا","شُكُورًا ٩"]],[579,9,["وَيُسْقَوْنَ","فِيهَا","كَأْسًۭا","كَانَ","مِزَاجُهَا","زَنجَبِيلًا ١٧","عَيْنًۭا","فِيهَا","تُسَمَّىٰ","سَلْسَبِيلًۭا ١٨"]],[585,5,["عَنْهُ","تَلَهَّىٰ ١٠","كَلَّآ","إِنَّهَا","تَذْكِرَةٌۭ ١١","فَمَن","شَآءَ","ذَكَرَهُۥ ١٢","فِى","صُحُفٍۢ","مُّكَرَّمَةٍۢ ١٣"]],[591,2,["وَٱلسَّمَآءِ","وَٱلطَّارِقِ ١","وَمَآ","أَدْرَىٰكَ","مَا","ٱلطَّارِقُ ٢","ٱلنَّجْمُ","ٱلثَّاقِبُ ٣","إِن","كُلُّ"]],[597,11,["ٱلْإِنسَـٰنَ","لَيَطْغَىٰٓ ٦","أَن","رَّءَاهُ","ٱسْتَغْنَىٰٓ ٧","إِنَّ","إِلَىٰ","رَبِّكَ","ٱلرُّجْعَىٰٓ ٨","أَرَءَيْتَ"]],[597,13,["بِٱلتَّقْوَىٰٓ ١٢","أَرَءَيْتَ","إِن","كَذَّبَ","وَتَوَلَّىٰٓ ١٣","أَلَمْ","يَعْلَم","بِأَنَّ","ٱللَّهَ","يَرَىٰ ١٤","كَلَّا","لَئِن"]]];
const densityCache=new Map();
const verifiedFamily='BasairVerifiedNaskhP425', inkCache=new Map(), clusterCache=new Map();
let verifiedReady=false,verifiedLoad=null,ctxInk=null,fontEpoch=0;
const fits=new WeakMap();let fitRuns=0,fitReuses=0;const fitMisses={};let latestMiss;const fontEvents=[];
function installVerifiedFont(){
 if(verifiedLoad||!w.FontFace||!d.fonts)return;
 // Use precisely the already signed P423 WOFF2 bytes; never ask Android
 // for a system family that happens to share the same name.
 const rule=[...d.querySelectorAll('style[data-basair-p121]')].map(x=>x.textContent||'')
  .find(x=>x.includes('Offline fallback: Noto Naskh Arabic Regular')&&x.includes('data:font/woff2;base64,'));
 const source=rule?.match(/src:(url\(data:font\/woff2;base64,[A-Za-z0-9+/=]+\)\s*format\(["']woff2["']\))/);
 if(!source)return;
 try{
  const face=new FontFace(verifiedFamily,source[1],{weight:'400',style:'normal',display:'block'});
  d.fonts.add(face);
  verifiedLoad=face.load().then(()=>{verifiedReady=true;fontEpoch++;densityCache.clear();clusterCache.clear();inkCache.clear();return true},()=>false);
 }catch(_){}
}
installVerifiedFont();
function measureCtx(){return ctxInk||(ctxInk=d.createElement('canvas').getContext('2d'))}
function clusterSafe(family,word){
 // U+06DF and related Quran signs must combine with the authored word.
 // An isolated-font fallback can visibly insert a dotted-circle glyph.
 if(!verifiedReady||!/[ۖ-ۭ]/u.test(word))return true;
 const key=family+'|'+word;if(clusterCache.has(key))return clusterCache.get(key);
 let ok=true;
 try{
  const ctx=measureCtx();if(!ctx)return true;
  ctx.direction='rtl';ctx.textAlign='left';
  const plain=word.replace(/[۟-ۤۧ-۪ۨ-ۭ]/gu,'');
  if(plain!==word){
   ctx.font='400 100px "'+verifiedFamily+'"';const ref=ctx.measureText(word).width-ctx.measureText(plain).width;
   ctx.font='400 100px '+family;const delta=ctx.measureText(word).width-ctx.measureText(plain).width;
   // Correct zero-advance combining signs must not add a new spacing glyph.
   ok=Number.isFinite(delta)&&Math.abs(delta-ref)<=12;
  }
 }catch(_){}
 if(clusterCache.size>4096)clusterCache.clear();clusterCache.set(key,ok);return ok;
}
function anchorMetrics(family,pr){
 const key=family+'|'+pr.minGap;
 if(densityCache.has(key))return densityCache.get(key);
 let norm=0,fixed=0;
 try{
  const ctx=d.createElement('canvas').getContext('2d');
  if(!ctx)return {norm:28,fixed:10};
  for(const [, , tokens] of ANCHOR_ROWS){
   let width=0,badges=0;
   for(const raw of tokens){
    const m=raw.trim().match(/^(.*?)(?:\s+([٠-٩]+))$/),word=m?m[1]:raw;
    ctx.font='400 100px '+family;
    width+=ctx.measureText(word).width/100;
    if(m){
     ctx.font='700 67px Tahoma,Arial,sans-serif';
     width+=Math.max(1.70*.67,ctx.measureText(m[2]).width/100+.24*.67)+.12*.67+.10;
     badges++;
    }
   }
   norm=Math.max(norm,width+Math.max(0,tokens.length-1)*pr.minGap);
   fixed=Math.max(fixed,badges*2);
  }
 }catch(_){return {norm:28,fixed:10}}
 // One stable conservative ceiling per actual available font family,
 // not per page. Fixed badge border cost is accounted in CSS pixels.
 const result={norm:Math.max(10,norm)*1.012,fixed};
 densityCache.set(key,result);return result;
}
function sheetGeometry(host,opening){
 const p=opening?OPEN:PRINT, w=host.clientWidth,h=host.clientHeight;
 const scale=Math.min(w/p.w,h/p.h);
 const ox=(w-p.w*scale)/2,oy=(h-p.h*scale)/2;
 const x=opening?ox:ox+PRINT.x*scale, y=opening?oy+70*scale:oy+PRINT.y*scale;
 const b=opening?oy+70*scale:oy+(PRINT.h-PRINT.y-PRINT.th)*scale;
 return {ref:p.w+'x'+p.h,scale,ox,oy,x,y,b,tw:opening?p.w*scale:PRINT.tw*scale,th:opening?p.h*scale:PRINT.th*scale};
}
const put=(n,k,v)=>{v=String(v);if(n.style.getPropertyValue(k)!==v||n.style.getPropertyPriority(k)!=='important')n.style.setProperty(k,v,'important')};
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
function selectedKey(host){if(host?.id==='r1ListenExact'&&host.dataset.p498HifzFont==='uthmani')return 'uthmani';try{return localStorage.getItem('stableFont')||'uthmani'}catch(_){return 'uthmani'}}
const families={uthmani:"'BasairUthmanicHafs','Traditional Arabic','Noto Naskh Arabic',serif",digital:"'Noto Naskh Arabic','Noto Sans Arabic','Arial',sans-serif",amiri:"'Amiri Quran','Amiri','Traditional Arabic',serif",ruqaa:"'Aref Ruqaa','Ruqaa','Arabic Typesetting','Traditional Arabic',cursive",kufi:"'Noto Kufi Arabic','Noto Sans Arabic',Tahoma,Arial,sans-serif",traditional:"'Traditional Arabic','Noto Naskh Arabic','Amiri',serif",hifz:"'Noto Naskh Arabic','Amiri Quran','Traditional Arabic',serif"};
function chosenFamily(host){return families[selectedKey(host)]||getStyle(d.documentElement).getPropertyValue('--stable-font').trim()}
 // Aref Ruqaa Regular, original SIL OFL file. Missing Quran signs use one verified Naskh shaping run.
 const RUQAA_CMAP=[[32,126],[160,255],[305,305],[338,339],[567,567],[710,710],[730,730],[732,732],[768,772],[776,776],[778,778],[807,807],[1548,1548],[1563,1563],[1567,1567],[1569,1594],[1600,1624],[1626,1626],[1632,1642],[1646,1649],[1652,1652],[1657,1657],[1662,1662],[1670,1670],[1672,1672],[1678,1678],[1681,1681],[1685,1685],[1688,1688],[1696,1697],[1700,1700],[1705,1705],[1708,1708],[1711,1711],[1717,1717],[1722,1723],[1725,1726],[1728,1729],[1734,1734],[1740,1740],[1742,1743],[1746,1749],[1761,1761],[1776,1785],[1890,1890],[2289,2289],[8211,8212],[8216,8218],[8220,8222],[8226,8226],[8230,8230],[8249,8250],[8260,8260],[8308,8308],[8364,8364],[8467,8467],[8472,8472],[8486,8486],[8706,8706],[8710,8710],[8722,8722],[8725,8725],[64830,64831]];
 function ruqaaWholeWord(word){return Array.from(word).every(c=>RUQAA_CMAP.some(([a,b])=>c.codePointAt(0)>=a&&c.codePointAt(0)<=b))}
const profiles={uthmani:{lh:1.13,minGap:.13,maxGap:.62},digital:{lh:1.17,minGap:.14,maxGap:.64},amiri:{lh:1.16,minGap:.13,maxGap:.62},traditional:{lh:1.17,minGap:.13,maxGap:.64},ruqaa:{lh:1.18,minGap:.14,maxGap:.66},kufi:{lh:1.16,minGap:.13,maxGap:.62},hifz:{lh:1.16,minGap:.13,maxGap:.63}};
const profile=(p,host)=>{const q=profiles[selectedKey(host)]||p;return {lh:cap(number(q?.lh,1.15),1.06,1.35),minGap:cap(number(q?.minGap,.13),.09,.25),maxGap:cap(number(q?.maxGap,.62),.4,.76)}};
const glyphs=r=>Array.from(r.querySelectorAll('.quranWord,.ayahMedallion'));
function inkBox(n,range){
 const g=rect(n),word=n.textContent;if(!word.trim())return g;
 const a=range||d.createRange();a.selectNodeContents(n);const t=a.getBoundingClientRect();
 let left=Math.min(g.left,t.left),right=Math.max(g.right,t.right),top=Math.min(g.top,t.top),bottom=Math.max(g.bottom,t.bottom);
 if(!n.classList.contains('ayahMedallion')){
  try{
   const st=getStyle(n),font=(st.fontStyle||'normal')+' '+(st.fontWeight||'400')+' '+st.fontSize+' '+st.fontFamily;
   const k=font+'|'+word;let m=inkCache.get(k);
   if(!m){
    const ctx=measureCtx();ctx.font=font;ctx.direction='rtl';ctx.textAlign='left';ctx.textBaseline='alphabetic';
    const x=ctx.measureText(word);
    m={w:x.width,l:x.actualBoundingBoxLeft,r:x.actualBoundingBoxRight,a:x.actualBoundingBoxAscent,b:x.actualBoundingBoxDescent,fa:x.fontBoundingBoxAscent,fb:x.fontBoundingBoxDescent};
    if(inkCache.size>12000)inkCache.clear();inkCache.set(k,m);
   }
   // Range measures advance boxes, not the shaping ink hanging outside
   // them. Derive the physical overhang and respect ancestor zoom scale.
   if(m.w>0&&Number.isFinite(m.l)&&Number.isFinite(m.r)&&t.width>0){
    const sx=t.width/m.w;
    left=Math.min(left,t.left-Math.max(0,m.l*sx));
    right=Math.max(right,t.right+Math.max(0,(m.r-m.w)*sx));
   }
   if(Number.isFinite(m.fa)&&Number.isFinite(m.fb)&&m.fa+m.fb>0&&t.height>0){
    const sy=t.height/(m.fa+m.fb),base=t.top+m.fa*sy;
    if(Number.isFinite(m.a))top=Math.min(top,base-m.a*sy);
    if(Number.isFinite(m.b))bottom=Math.max(bottom,base+m.b*sy);
   }
  }catch(_){}
 }
 return {left,right,top,bottom};
}
// Frame geometry/edges are invariant during a read-only layout pass.
// Read once per pass, never across a style write, and keep the exact limits.
function frameBounds(host){
 const frame=host.querySelector(':scope>.stableFrame');
 if(!frame)return null;
 const fr=rect(frame),fs=getStyle(frame),fx=fr.width/Math.max(1,frame.offsetWidth);
 const l=parseFloat(fs.borderLeftWidth)||0,r=parseFloat(fs.borderRightWidth)||0;
 return fr.width>1&&Number.isFinite(fx)?{left:fr.left+(l+2)*fx,right:fr.right-(r+2)*fx}:null;
}
function safeBounds(host,row,rr=rect(row),frame=frameBounds(host)){
 const sx=rr.width/Math.max(1,row.clientWidth),margin=Number(host.dataset.p425Gutter)||2;
 let left=rr.left+margin*sx,right=rr.right-margin*sx;
 if(frame){left=Math.max(left,frame.left);right=Math.min(right,frame.right)}
 return {left,right,top:rr.top,bottom:rr.bottom};
}
function* proofSteps(host,prewarm=false){
 const rows=rowsOf(host),hr=rect(host);if(!rows.length||hr.width<30||hr.height<60)return {ok:false,reason:'no-visible-page'};
 let words=0,badges=0,minFill=1;const frame=frameBounds(host),range=d.createRange();
 for(const r of rows){
  let rr=rect(r);if(rr.width<10||rr.height<3)return {ok:false,reason:'no-visible-row'};
  if(rr.left<hr.left-1||rr.right>hr.right+1||rr.top<hr.top-1||rr.bottom>hr.bottom+1)return {ok:false,reason:'row-outside-sheet',row:r.dataset.b327Line};
  const line=textOf(r),ns=glyphs(r);
  const rs=ns.length?ns.map(n=>inkBox(n,range)):r.textContent.trim()?[(function(){range.selectNodeContents(r);return range.getBoundingClientRect()})()]:[];
  let left=Infinity,right=-Infinity,bounds=safeBounds(host,r,rr,prewarm?frameBounds(host):frame);
  for(const x of rs){
   // Whole glyph range, not just the flex wrapper, must stay inside the authored row.
   if(x.left<bounds.left-.15||x.right>bounds.right+.15||x.top<rr.top-.35||x.bottom>rr.bottom+.35)return {ok:false,reason:'glyph-overflow',row:r.dataset.b327Line,overflow:[bounds.left-x.left,x.right-bounds.right,rr.top-x.top,x.bottom-rr.bottom].map(z=>Math.max(0,Math.round(z*1000)/1000))};
   left=Math.min(left,x.left);right=Math.max(right,x.right);
  }
  for(const n of ns){if(n.classList.contains('ayahMedallion')){badges++;if(!/^[٠-٩0-9۰-۹]+$/.test(n.textContent.trim()))return {ok:false,reason:'invalid-ayah-badge',row:r.dataset.b327Line};}else words++}
  if(line&&ns.length>1&&Number.isFinite(left))minFill=Math.min(minFill,(right-left)/rr.width);yield;
 }
 return {ok:true,rows:rows.length,words,badges,minFill};
}
function drain(g){let q;do{q=g.next()}while(!q.done);return q.value}
function proof(host){return drain(proofSteps(host))}
function relevantFamilies(){
 return new Set((chosenFamily()+',"'+verifiedFamily+'"').split(',').map(x=>x.trim().replace(/^['"]|['"]$/g,'').toLowerCase()));
}
function fontReady(){
 if(!d.fonts)return true;const families=relevantFamilies();
 return ![...d.fonts].some(f=>f.status==='loading'&&families.has(String(f.family).replace(/^['"]|['"]$/g,'').toLowerCase()));
}
const measureKey=(host,surface)=>[surface,selectedKey(host),chosenFamily(host),w.devicePixelRatio,host.clientWidth,host.clientHeight,host.getBoundingClientRect().width.toFixed(3),host.getBoundingClientRect().height.toFixed(3),host.dataset.b327Page||host.closest('[data-page]')?.dataset.page||'',host.getAttribute('style')||''].join('|');
function fittedNodes(host){return [...host.querySelectorAll(':scope>.stableFrame,:scope>.exactLine,.b327UnicodeLine,.b327Token,.quranWord,.ayahMedallion')]}
function stamp(host,surface){
 const nodes=fittedNodes(host);return {key:measureKey(host,surface),epoch:fontEpoch,nodes,styles:nodes.map(x=>x.getAttribute('style')||''),ink:nodes.map(x=>x.matches('.quranWord,.ayahMedallion')?x.textContent:'')};
}
function validFit(host,surface){
 const q=fits.get(host),fail=(kind,detail)=>{fitMisses[kind]=(fitMisses[kind]||0)+1;latestMiss={kind,detail};return false};
 if(!q)return fail('no-stamp');if(host?.dataset.p423Layout!=='pass')return fail('state',host.dataset.p423Layout);
 const key=measureKey(host,surface||host.dataset.p423Surface);
 const geometryChanged=q.key!==key;
 if(geometryChanged){
  const a=q.key.split('|'),b=key.split('|');
  // The unchanged portrait host can regain a few vertical CSS pixels after
  // closing landscape bars. Only a tiny height-only change with identical
  // font, width, style, DPR and page identity is eligible for reproof.
  if(host.id!=='stableDigitalHost'||a[0]!=='portrait'||b[0]!=='portrait'||a.length!==b.length||Math.abs(+a[5]-+b[5])>3||Math.abs(+a[7]-+b[7])>3||a.some((x,i)=>i!==5&&i!==7&&x!==b[i]))return fail('key',[q.key,key].map(x=>x.slice(0,1100)));
 }
 const nodes=fittedNodes(host);
 if(nodes.length!==q.nodes.length)return fail('length');
 const at=nodes.findIndex((n,i)=>n!==q.nodes[i]||(n.getAttribute('style')||'')!==q.styles[i]||(q.ink[i]&&n.textContent!==q.ink[i]));
 if(at>=0)return fail('nodes',{at,class:nodes[at].className});
 // A relevant face may finish loading while the same sheet is visible.
 // Re-measure actual ink once. Retain the literal fitted layout if it
 // still proves safe; only a failed proof requires a complete refit.
 if(q.epoch!==fontEpoch||geometryChanged){if(!proof(host).ok)return fail('font-ink');q.epoch=fontEpoch;q.key=key;}
 return true;
}
function* fitSteps(host,p,opts={}){
 if(!host||!host.isConnected)return false;
 const surface=opts.surface==='landscape'?'landscape':'portrait';
 // Do not refit an already proven portrait sheet to the temporary
 // hidden landscape viewport. Its exact old geometry is preserved for
 // returning to portrait. A new or moving page still takes real proof.
 if(surface==='portrait'&&host.id==='stableDigitalHost'&&host.dataset.b328State==='ready'&&fits.has(host)&&w.__BASAIR_P412_SPREAD__?.status?.().enabled&&w.matchMedia('(orientation: landscape)').matches&&!w.__BASAIR_B345_SEQUENCE__?.state?.running)return true;
 if(validFit(host,surface)){fitReuses++;if(surface==='portrait')syncIdleInk(host);return true}
 fits.delete(host);fitRuns++;
 if(selectedKey(host)==='ruqaa'&&!verifiedReady)return false; // Never render partial Quran clusters before the whole-word fallback is verified.
  const rows=rowsOf(host),lines=rows.map(textOf).filter(Boolean),pr=profile(p,host);
 if(!lines.length||host.clientWidth<30||host.clientHeight<60)return false;
 const portrait=opts.surface!=='landscape';
 const p497Legacy=portrait&&selectedKey()==='uthmani'&&(host.id==='stableDigitalHost'||opts.prewarm===true)&&!d.body.matches('.h25-hifz,.h90-review,.h100-teacher')&&!w.__BASAIR_B345_SEQUENCE__?.state?.running&&w.matchMedia('(orientation:portrait)').matches&&(!w.__BASAIR_P412_SPREAD__?.status?.().visible||w.__BASAIR_P412_SPREAD__?.status?.().handoff==='portrait');
 const opening=rows.length===8&&rows[0].classList.contains('surah-header');
 const page=Number(host.dataset.b327Page||host.dataset.b345Page||host.closest('[data-page]')?.dataset.page||0), openingLive=opening&&(page===1||page===2);
 if(openingLive){host.setAttribute('data-p432-opening','balanced');host.setAttribute('data-p433-opening-source','843x1140')}else{host.removeAttribute('data-p432-opening');host.removeAttribute('data-p433-opening-source')}
 // Preserve the outer native reader box for its existing scroll engine.
 // The centered visible print sheet and the text rectangle retain *exact*
 // reference proportions in either orientation without resizing the scroller.
 const sourceOpening=opening&&!openingLive;
 const g=sheetGeometry(host,sourceOpening),frame=host.querySelector(':scope>.stableFrame');
 if(!Number.isFinite(g.scale)||g.scale<=0)return false;
 // The decorative digital header lacks the original raster's ornate 98px
 // panel: use its actual 48px header allowance and keep the footer slot.
 // Opening sheets retain their independently authored eight-row geometry.
 const y=sourceOpening?g.y:g.oy+48*g.scale,b=g.b;
 put(host,'padding',y.toFixed(3)+'px '+g.x.toFixed(3)+'px '+b.toFixed(3)+'px');
 host.setAttribute('data-p425-gutter',Math.max(opening?1.25:2,(opening?5:14)*g.scale).toFixed(3));
 put(host,'box-sizing','border-box');put(host,'position','relative');
 put(host,'grid-template-rows','repeat(15,minmax(0,1fr))');
 if(frame)put(frame,'inset',Math.max(1,g.oy).toFixed(3)+'px '+Math.max(1,g.ox).toFixed(3)+'px');
 host.setAttribute('data-p424-print-ref',g.ref);
 host.setAttribute('data-p424-text-rect',[g.x,y,g.tw,host.clientHeight-y-b].map(x=>x.toFixed(3)).join(','));
 put(host,'-webkit-text-size-adjust','none');put(host,'text-size-adjust','none');
 host.style.setProperty('--p412-lh',pr.lh);
 // B327 map rows contain exact word spans. Preserve those nodes and all data-*,
 // including the special stop signs and the verse marker.
 for(const [i,r] of rows.entries()){yield;
   for(const [k,v] of Object.entries({'display':'flex','width':'100%','height':'100%','min-width':'0','min-height':'0','max-width':'100%','box-sizing':'border-box','align-items':'center','justify-content':'center','white-space':'nowrap','letter-spacing':'normal','overflow':'visible','padding':'0','margin':'0','transform':'none'}))put(r,k,v);
   // Opening pages have eight authored rows and their reference print places
   // the heading above a centered, narrower calligraphic body. Preserve map
   // row identifiers; only set their physical positions within the frame.
   if(opening){
    let [x,y,width,height]=openingLive?openingRow(i):OPEN_ROWS[i];
    // Ruqaa's actual ascender/descender ink can exceed the smaller
    // opening-page line box. Reserve part of the existing inter-row
    // whitespace, keeping each authored center and width unchanged.
    // Both neighboring boxes together consume at most 70% of each gap;
    // all final word/badge ink proofs still use the strict native bounds.
    if(openingLive&&selectedKey(host)==='ruqaa'&&i>0){
     const prev=openingRow(i-1),next=i+1<OPEN_ROWS.length?openingRow(i+1):null;
     const upper=y-(prev[1]+prev[3]),lower=next?next[1]-(y+height):upper;
     const extra=Math.max(0,Math.min(height*.30,Math.min(upper,lower)*.70));
     y-=extra/2;height+=extra;
    }
    for(const [k,v] of Object.entries({'position':'absolute','grid-row':'auto',
      'left':(g.ox+x*g.scale).toFixed(3)+'px','top':(g.oy+y*g.scale).toFixed(3)+'px',
      'width':(width*g.scale).toFixed(3)+'px','height':(height*g.scale).toFixed(3)+'px',
      'max-width':'none','justify-self':'center'}))put(r,k,v);
   }else{
    for(const k of ['position','left','top','justify-self'])r.style.removeProperty(k);
   }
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
   const selectedFamily=chosenFamily(host);
   const offered=selectedFamily||getStyle(exemplar).fontFamily,parts=offered.split(',').map(x=>x.trim()).filter(Boolean),generic=/^(serif|sans-serif|cursive|system-ui|monospace|fantasy)$/i;
   if(!parts.some(x=>x.replace(/['"]/g,'').toLowerCase()==='noto naskh arabic')){
    const selected=parts.findIndex(x=>generic.test(x));parts.splice(selected<0?parts.length:selected,0,'"Noto Naskh Arabic"');
   }
   let family=parts.join(',');
   // P424 selected font stack is the visual baseline. The signed CSS already
   // supplies Noto Naskh Arabic, so do not override it with an alias or reorder
   // native Arabic faces. Only use the verified alias for an unsafe cluster.
   for(const r of rows){yield;
    put(r,'font-family',family);const line=textOf(r);
    if(line){put(line,'font-family',family);for(const n of line.querySelectorAll('.b327Token,.quranWord')){
     let selected=family;
     if(n.classList.contains('quranWord')&&verifiedReady){
      // Whole word fallback, not a separated combining character. The
      // high rounded zero and other high Quran annotations must be drawn
      // together with their base letters even on native partial fonts.
      const risky=/[ۣ۪ۭ۟۠ۡۢۤۧۨ۫۬]/u.test(n.textContent);
      // Official Hafs V3 cmap lacks the precomposed Alef-with-madda U+0622
      // in three authored words (pages 568/587/602). Use the verified
      // entire-word fallback rather than breaking cursive joining.
      const hafsMadda=selectedKey(host)==='uthmani'&&n.textContent.includes('آ');
      const k=selectedKey(host);
       if(hafsMadda||k==='ruqaa'&&!ruqaaWholeWord(n.textContent)||risky&&!['digital','hifz','ruqaa'].includes(k))selected='"'+verifiedFamily+'"';
      else if(!clusterSafe(family,n.textContent))selected='"'+verifiedFamily+'"';
     }
     put(n,'font-family',selected);
    }}
   }
 }
 const sizes=rows.map(r=>rect(r).height).filter(v=>v>0),rh=Math.min(...sizes);
 const regular=rows.concat(lines,...lines.map(line=>Array.from(line.querySelectorAll('.b327Token,.quranWord'))));
 const badges=lines.flatMap(line=>Array.from(line.querySelectorAll('.ayahMedallion')));
 for(const n of regular){yield;
  put(n,'font-size','var(--p423-measure-font,2px)');put(n,'line-height',pr.lh);
  // Android WebView text autosizing can independently boost descendants
  // after the parent fit. Explicitly disable it on every measured box.
  put(n,'-webkit-text-size-adjust','none');put(n,'text-size-adjust','none');
  put(n,'font-size-adjust','none');put(n,'overflow','visible');
 }
 for(const n of badges){yield;
  put(n,'font-size','var(--p423-measure-badge,1.34px)');
  put(n,'-webkit-text-size-adjust','none');put(n,'text-size-adjust','none');
 }
 if(!Number.isFinite(rh))return false;
 const gap=(s)=>s*pr.minGap;
 function* measure(s,ratioProbe){
  host.style.setProperty('--p412-font',s.toFixed(3)+'px');
  host.style.setProperty('--p423-measure-font',s.toFixed(3)+'px');
  host.style.setProperty('--p423-measure-badge',(s*.67).toFixed(3)+'px');
  for(const line of lines)put(line,'column-gap',gap(s).toFixed(3)+'px');
  // During search, measure the complete row's ink and line wrapper only;
  // final validation still checks every glyph and badge individually.
  let pass=true,ratio=1;const frame=frameBounds(host),a=d.createRange();
  for(const r of rows){yield;
   const line=textOf(r)||r,rr=rect(r);a.selectNodeContents(line);const t=a.getBoundingClientRect();
   const bounds=safeBounds(host,r,rr,opts.prewarm?frameBounds(host):frame);
   if(t.left<bounds.left+.6||t.right>bounds.right-.6||t.top<rr.top-.25||t.bottom>rr.bottom+.25){
    pass=false;if(!ratioProbe)return false;
    // Conservative estimate only. The DOM measurement and exact proof remain mandatory.
    if(t.width>0)ratio=Math.min(ratio,(bounds.right-bounds.left-1.2)/t.width);
    if(t.height>0)ratio=Math.min(ratio,(rr.height+.5)/t.height);
   }
  }
  return ratioProbe?{pass,ratio}:pass;
 }
 // Ordinary sheets all use one actual-family ceiling at the same sheet
 // scale. Dense pages do not choose a new large/small size. The DOM proof
 // remains the last safety check for a font unavailable during calibration.
 const baseWidth=Math.min(...(openingLive?rows.slice(1):rows).map(r=>rect(r).width).filter(v=>v>0));
 const fam=exemplar?getStyle(exemplar).fontFamily:chosenFamily(host),density=anchorMetrics(fam,pr);
 const usable=Math.max(10,g.tw-2*(Number(host.dataset.p425Gutter)||2)-2);
 const regularTarget=(usable-2-density.fixed)/density.norm;
 // Strict worst-line scale is a safe lower reference, not the normal
 // visual size: that would leave all other lines unnecessarily tiny.
 // A fixed ordinary optical ceiling for each actual family is at most
 // 18% above that reference. Only an exceptionally dense page may reduce
 // the entire page's size, using the measured proof; all baselines remain.
 // Ordinary portrait Hafs keeps one optical ceiling per page, with the same exact authored row proof.
 const normal=g.tw*(p497Legacy&&!opening ? .056 : .052);
 const target=Math.max(2,Math.min(42,openingLive?baseWidth*.115:opening?baseWidth*.092:normal,rh*(openingLive?.70:opening?.62:.57)));
 let lo=2,hi=target,best=0;
 const manual=portrait&&(host.id==='stableDigitalHost'||opts.prewarm===true)&&!d.body.matches('.h25-hifz,.h90-review,.h100-teacher')&&!w.__BASAIR_B345_SEQUENCE__?.state?.running;
 if(manual){
  const probe=(yield* measure(hi,true));
  if(probe.pass)best=hi;
  else{
   const guess=cap(hi*probe.ratio*.995,2,hi);
   if(guess<hi&&(yield* measure(guess))){
    best=guess;lo=guess;
    // Resolve the small remaining interval with a few steps. Under estimated
    // font size must remain near the previously signed 8/10-step result.
    const tolerance=target/256;
    for(let j=0;j<10&&hi-lo>tolerance;j++){const m=(lo+hi)/2;if((yield* measure(m))){best=m;lo=m}else hi=m}
   }else{
    hi=guess;if(!(yield* measure(lo))){attrs(host,false);return false;}
    for(let j=0;j<10&&hi-lo>target/256;j++){const m=(lo+hi)/2;if((yield* measure(m))){best=m;lo=m}else hi=m}
   }
  }
 }else if((yield* measure(hi)))best=hi;
 else{
  if(!(yield* measure(lo))){attrs(host,false);return false;}
  for(let i=0;i<(p497Legacy?8:10);i++){const m=(lo+hi)/2;if((yield* measure(m))){best=m;lo=m}else hi=m}
 }
 best=Math.max(2,(best||lo)*.985);(yield* measure(best));
 // All regular rows share one font. Justify only via bounded word spacing,
 // leaving genuinely short/heading rows centered instead of stretching letters.
 function* distribute(size,quick){
  const plan=[],initialFrame=frameBounds(host);
  for(const line of lines){yield;
   const ts=Array.from(line.querySelectorAll(':scope>.b327Token'));if(ts.length<2)continue;
   const sum=ts.reduce((a,t)=>a+rect(t).width,0),rr=rect(line.parentElement),bounds=safeBounds(host,line.parentElement,rr,opts.prewarm?frameBounds(host):initialFrame);
   const margin=Math.max(bounds.left-rr.left,rr.right-bounds.right);
   const available=rr.width-2*margin-2;
   const desired=(available-sum)/(ts.length-1),natural=(sum+gap(size)*(ts.length-1))/available;
   // Restore balanced full-line spacing within the signed Hafs profile's .62em bound. No glyph stretch.
    const align=line.parentElement.dataset.b327Align;
    // Verified authored full rows expand word gaps (not letters). Centered
    // and opening rows retain the original bounded positioning.
    const baseLimit=p497Legacy&&!opening?pr.maxGap:opening?pr.maxGap:ts.length>=4&&natural>=.58?Math.max(pr.maxGap,.90):pr.maxGap;
    const limit=size*(!opening&&align==='justify'&&ts.length>=3&&natural>=.40?Math.max(baseLimit,2.25):baseLimit);
   plan.push({line,row:line.parentElement,gap:cap(desired,gap(size),limit)});
  }
  // Preserve the exact old spacing and ink checks, but batch every
  // read and write across the page instead of forcing layout 15 times.
  for(const x of plan)put(x.line,'column-gap',x.gap.toFixed(3)+'px');
  if(quick)return;
  for(let i=0;i<8;i++){
   const work=[],frame=frameBounds(host),range=d.createRange();
   for(const x of plan){yield;const rr=rect(x.row),b=safeBounds(host,x.row,rr,opts.prewarm?frameBounds(host):frame),boxes=glyphs(x.row).map(n=>inkBox(n,range));
    if(boxes.every(z=>z.left>=b.left-.10&&z.right<=b.right+.10))continue;
    const current=parseFloat(getStyle(x.line).columnGap)||gap(size);
    const qty=x.line.querySelectorAll(':scope>.b327Token').length;
    const overflow=Math.max(0,...boxes.map(z=>Math.max(b.left-z.left,z.right-b.right)));
    const next=Math.max(gap(size),qty>1&&x.row.dataset.b327Align==='justify'?current-(2*overflow+.45)/(qty-1):current*.86);
    if(next<current-.01)work.push([x,next]);
   }
   if(!work.length)break;
   for(const [x,next] of work){x.gap=next;put(x.line,'column-gap',next.toFixed(3)+'px')}
  }
 }
 yield* distribute(best,p497Legacy||manual);
 let q=yield* proofSteps(host,!!opts.prewarm);
 if((p497Legacy||manual)&&!q.ok){yield* distribute(best,false);q=yield* proofSteps(host,!!opts.prewarm)}
 if(!q.ok){for(let i=0;i<10&&!q.ok&&best>2.01;i++){best=Math.max(2,best*.97);yield* measure(best);yield* distribute(best);q=yield* proofSteps(host,!!opts.prewarm)}}
 // The follow engine clones the first committed page's innerHTML, not
 // its parent variables. Materialize literal pixels once after the final fit.
 for(const n of regular){yield;put(n,'font-size',best.toFixed(3)+'px')}
 for(const n of badges){yield;put(n,'font-size',(best*.67).toFixed(3)+'px')}
 attrs(host,q.ok,{size:best,rows:rows.length,minFill:q.minFill});host.setAttribute('data-p423-font-target',target.toFixed(3));host.setAttribute('data-p423-font-shrink',(best/target).toFixed(4));host.setAttribute('data-p424-safe-font',(regularTarget*.985).toFixed(3));
 if(q.ok){host.setAttribute('data-p423-surface',portrait?'portrait':'landscape');try{host.setAttribute('data-p423-font-key',selectedKey(host))}catch(_){}host.setAttribute('data-p423-words',String(q.words));host.setAttribute('data-p423-badges',String(q.badges));}
 if(q.ok){fits.set(host,stamp(host,surface));if(portrait)syncIdleInk(host)}
 return q.ok;
}
function fit(host,p,opts={}){return drain(fitSteps(host,p,opts))}
const stagedProof=new WeakMap();
function prepareAsync(host,p,guard,opts={}){
 const gen=fitSteps(host,p,{surface:opts.surface==='landscape'?'landscape':'portrait',prewarm:true});let maxSlice=0,steps=0;
 return new Promise(resolve=>{
  function next(deadline){
   if(!guard()||!host.isConnected){resolve(null);return}
   if(w.navigator.scheduling?.isInputPending?.()){queue();return}
   const start=performance.now();let q;
   try{
    do{q=gen.next();steps++;if(q.done)break}while(performance.now()-start<4&&(!deadline||deadline.timeRemaining()>3)&&!w.navigator.scheduling?.isInputPending?.());
    maxSlice=Math.max(maxSlice,performance.now()-start);
    if(q.done){
     if(q.value!==true||!guard()){resolve(null);return}
     const rec={page:Number(host.dataset.b327Page),font:selectedKey(host),epoch:fontEpoch,w:host.clientWidth,h:host.clientHeight,rows:Number(host.dataset.b327LineCount),words:Number(host.dataset.p423Words),badges:Number(host.dataset.p423Badges),maxSlice,steps};
     stagedProof.set(host,rec);resolve(rec);return
    }
   }catch(e){resolve(null);return}
   queue()
  }
  function queue(){if(w.requestIdleCallback)w.requestIdleCallback(next,{timeout:120});else w.setTimeout(()=>next(null),0)}
  queue()
 })
}
function adoptPrepared(h){
 const r=stagedProof.get(h);stagedProof.delete(h);
 if(!r||r.page!==Number(h.dataset.b327Page)||r.font!==selectedKey(h)||r.epoch!==fontEpoch||r.w!==h.clientWidth||Math.abs(r.h-h.clientHeight)>3||!fontReady()||h.dataset.p423Layout!=='pass')return false;
 const q=proof(h);
 if(!q.ok||q.rows!==r.rows||q.words!==r.words||q.badges!==r.badges)return false;
 fits.set(h,stamp(h,'portrait'));syncIdleInk(h);return true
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
   // The old moving clone copied only innerHTML; its row tracks/padding
   // belonged to another box. Reapply the same fixed geometry before
   // painting; the deterministic ceiling keeps identical literal metrics.
   if(scaled||!h.hasAttribute('data-p424-print-ref')||!proof(h).ok)run(h);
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
w.__BASAIR_P423_PAGE_LAYOUT__=Object.freeze({version:'P433.1',ratio,pageRatio,fit,proof,validFit,prepareAsync,adoptPrepared,selectKufi,fontReady,fontEpoch:()=>fontEpoch,performance:()=>({fitRuns,fitReuses,fitMisses,latestMiss,fontEvents:fontEvents.slice(-20),fontEpoch}),verifiedFont:()=>({ready:verifiedReady,family:verifiedFamily}),ensureVerifiedForRuqaa:()=>verifiedReady?Promise.resolve(true):verifiedLoad||Promise.resolve(false)});
 // RC19's Kufi branch can change the root family on the already committed
 // page without replacing its inline measured spans. Refit only on an actual
 // font-family change; never poll or restart the reader/follow controller.
 let familyKey=selectedKey()+'|'+chosenFamily(),generation=0;
 function refitCurrent(){
  const token=++generation;
  w.requestAnimationFrame(()=>w.requestAnimationFrame(()=>{
   if(token!==generation)return;
   // The canonical page transaction will fit and verify its destination.
   // Don't refit the previous committed sheet against a newly selected
   // face while that transaction is already preparing the actual page.
   if((w.__BASAIR_P487_BUFFER__?.requestedPage?.()??w.__BASAIR_P487_BUFFER__?.status?.().requested))return;
   const h=d.getElementById('stableDigitalHost');
   if(!w.__BASAIR_B412_SPREAD__?.status?.().visible&&!w.__BASAIR_B345_SEQUENCE__?.state?.running&&eligible(h)&&h.dataset.b328State==='ready'&&h.getBoundingClientRect().width>30&&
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
 d.fonts?.addEventListener?.('loadingdone',e=>{
  const names=[...(e.fontfaces||[])].map(f=>String(f.family).replace(/^['"]|['"]$/g,'').toLowerCase()),families=relevantFamilies();
  fontEvents.push(names);if(fontEvents.length>20)fontEvents.shift();
  if(!names.some(n=>families.has(n)))return;
  fontEpoch++;densityCache.clear();clusterCache.clear();inkCache.clear();refitCurrent();
 });
 verifiedLoad?.then(ok=>{if(ok)refitCurrent()});
})(window,document);

