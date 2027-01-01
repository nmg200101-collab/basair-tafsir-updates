/* P423: mirror the canonical reading clock and exact B327 word identity, including first-entry cue. Never own audio, clocks or canonical page jumps. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P415_LANDSCAPE_FOLLOW__)return;
 const E=id=>d.getElementById(id),N=(x,min,max)=>Number.isInteger(+x)&&+x>=min&&+x<=max?+x:0;
 const evidence=()=>w.__BASAIR_P416_VERIFIED_INK__;
 const ctl=()=>w.__BASAIR_B345_SEQUENCE__,color=()=>w.__BASAIR_P212_TAJWID_STATIC_FOLLOW__;
 let marked=null,ink=null,stamp='',last=null,lastCall=null,paintFrame=0,audioSeen='';
 function session(){
  const c=ctl(),s=c?.state;
  if(s?.running&&N(s.page,1,604)&&['audio','silent'].includes(s.mode))
    return {page:+s.page,paused:!!s.paused,mode:s.mode,key:'b345:'+s.generation,s,owner:c,type:'native'};
  const t=color()?.status?.();
  if(t?.running&&N(t.page,1,604)&&['audio','silent'].includes(t.mode))
    return {page:+t.page,paused:!!t.paused,mode:t.mode,key:'colored:'+t.starts,s:t,owner:color(),type:'colored'};
  return null;
 }
 const css=d.createElement('style');css.textContent=`
 #basairP412Spread [hidden]{display:none!important}
 #basairP412Spread .p412-leaf[data-p415-active]{outline:1px solid #a87135;outline-offset:-2px}
 #basairP412Spread .p412-spread>.p412-leaf .quranWord[data-p415-ayah]{background:rgba(27,139,112,.20)!important;box-shadow:inset 0 0 0 1px rgba(18,109,86,.24)!important;border-radius:.2em!important}
 #basairP412Spread .p412-spread>.p412-leaf .quranWord[data-p415-word]{background:rgba(231,169,42,.48)!important;box-shadow:inset 0 0 0 1px rgba(147,96,17,.68)!important;border-radius:.2em!important}
 body:is(.night,.dark) #basairP412Spread .p412-spread>.p412-leaf .quranWord[data-p415-ayah]{background:rgba(83,218,173,.21)!important;box-shadow:inset 0 0 0 1px rgba(109,215,177,.35)!important}
 body:is(.night,.dark) #basairP412Spread .p412-spread>.p412-leaf .quranWord[data-p415-word]{background:rgba(255,204,81,.42)!important;box-shadow:inset 0 0 0 1px rgba(255,222,135,.68)!important}
 /* Keep user-selected text/font/color intact; backgrounds never reflow. */
 #basairP412Spread .p415-print-ink{position:absolute;pointer-events:none;z-index:2;overflow:hidden}
 #basairP412Spread .p415-print-ink i{position:absolute;background:#78b79465;border-radius:3px}
 #basairP412Spread :is(#p415FollowPause,#p415FollowStop,#p415FollowReturn){font-size:clamp(9px,1.7vw,13px);max-width:130px}
 `;(d.head||d.documentElement).append(css);
 function shadeOff(){
  const m=w.__BASAIR_P316_SHADE__?.status?.()?.mode;
  return m==='off'||d.body.classList.contains('bq942-guide-off')||w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.()?.enabled===false||['data-bq916-shade','data-bq945-shade'].some(k=>d.documentElement.getAttribute(k)==='off');
 }
 function verse(s,a,p,word=0){
  if(!(N(s,1,114)&&N(a,1,286)))return null;
  let g;try{g=w.globalFor?.(s,a)}catch(_){};g=Number(g)||Number(w.LOCAL_QURAN?.[+s-1]?.ayahs?.[+a-1]?.g)||0;
  const range=w.BASAIR_PAGE_RANGES?.[p-1];
  if(range&&Number(g)>0&&(+g<+range[0]||+g>+range[1]))return null;
  return {s:+s,a:+a,word:N(word,1,286)};
 }
 function rootFor(p){
  const r=E('mushafReader');
  return r?.querySelector('#b345NormalStack [data-b345-page="'+p+'"],#b274LargeTextHost .b345ZoomPage[data-b345-page="'+p+'"],#printEditionViewport .localPageStage:has(>img[data-mushaf-page="'+p+'"])');
 }
 const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
 const cache=new WeakMap();
 const weight=n=>Math.max(1,String(n.dataset.word||n.textContent||'').replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\sـ٠-٩0-9]/g,'').length);
 function exactWords(leaf){
  let c=cache.get(leaf);if(c&&leaf.contains(c.list[0]))return c;
  const list=[],byVerse=new Map(),seen=new Set();
  for(const n of leaf.querySelectorAll('.quranWord[data-s][data-selectayah][data-wordpos]')){
   const v=verse(n.dataset.s,n.dataset.selectayah,+leaf.dataset.page,n.dataset.wordpos);
   if(!v?.word||!/[\u0621-\u064a\u0671]/.test(n.textContent))continue;
   const key=v.s+':'+v.a,id=key+':'+v.word;if(seen.has(id))continue;seen.add(id);
   list.push(n);const xs=byVerse.get(key)||[];if(!xs.length)byVerse.set(key,xs);xs.push(n);
  }
  c={list,byVerse};cache.set(leaf,c);return c;
 }
 function wordsFor(leaf,v){return exactWords(leaf).byVerse.get(v.s+':'+v.a)||[]}
 function exactNode(n,leaf,p,word=true){
  if(!n?.dataset)return null;const v=verse(n.dataset.s,n.dataset.selectayah,p,word?n.dataset.wordpos:0);if(!v)return null;
  const xs=wordsFor(leaf,v);if(!xs.length)return null;
  if(v.word&&!xs.some(x=>+x.dataset.wordpos===v.word))return null;
  return v;
 }
 function fromFraction(t,leaf,p,source){
  if(!t||t.gap||t.page!=null&&+t.page!==p)return null;
  const v=verse(t.s,t.a,p);if(!v)return null;
  const xs=wordsFor(leaf,v);if(!xs.length)return null;
  if(t.word&&xs.some(x=>+x.dataset.wordpos===+t.word))v.word=+t.word;
  else if(Number.isFinite(t.f)){
   const weights=xs.map(weight),x=weights.reduce((sum,n)=>sum+n,0)*clamp(t.f);let sum=0;
   const n=xs[weights.findIndex(y=>(sum+=y)>x)]||xs.at(-1);
   v.word=+n.dataset.wordpos;
  }
  // Same text-weighted within-verse fraction as P350, not independent timestamps.
  return {...v,source,guide:!!t.guide};
 }
 function primeVerse(q,leaf){
  const {s,page:p}=q;
  // Newly committed canonical page: pre-play guide, not measured media time.
  // Never bring the first verse back late during a running or paused source.
  const pending=s.pendingDigitalRetarget;
  if(pending&&+pending.page===p){const v=fromFraction({s:pending.s,a:pending.a,f:0,guide:true},leaf,p,'entry-retarget');if(v)return v}
  if(s.exactAyahAudio&&+s.exactAyahPage===p&&!s.audioPlaying)
   return fromFraction({s:s.exactAyahSurah,a:s.exactAyah,f:0,guide:true},leaf,p,'entry-exact');
  const first=exactWords(leaf).list[0];
  const old=last&&last.page===p&&last.session===q.key;
  const a=E('tilawaAudio'),initial=Number(s.progress||0)<=.008;
  if(audioSeen===q.key+':'+p||old&&!last.verse?.guide||q.paused||!initial||s.audioPlaying&&a?.currentTime>.45)return null;
  if(!s.audioPlaying||s.audioEnding||(+s.audioPage===p&&a?.currentTime<=.45)){
   const v=exactNode(first,leaf,p);return v?{...v,guide:true,source:'entry-page'}:null;
  }
  return null;
 }
 function digitTarget(q,leaf){
  const r=E('mushafReader'),s=q.s,p=q.page;
  if(q.mode==='silent'){
   // Existing canonical weighted silent cursor on the ready exact B327
   // landscape leaf, without depending on hidden portrait card readiness.
   const v=w.__BASAIR_P399_DIGITAL_INK__?.silentCue(r,s,leaf),n=v?.word||v?.line;
   const t=exactNode(n,leaf,p);return t?{...t,source:'silent-owner'}:primeVerse(q,leaf);
  }
  const a=E('tilawaAudio'),cue=w.__BASAIR_P350_CUE__?.visual?.();
  const mark=String(cue?.mark||'').split(':');
  // P350 uses generation:page:surah:ayah:token:scaleMode, not page:s:a.
  if(Number(mark[0])===Number(s.generation)&&+mark[1]===p&&String(mark[4])===String(s.exactPlaybackToken??'')){
   const t=exactNode(cue?.word||cue?.line||cue?.words?.[0],leaf,p,!!cue?.word);
   if(t&&+mark[2]===t.s&&+mark[3]===t.a&&t.word)return {...t,source:'audio-owner'};
   // Ayah identity remains valid when word mode is deliberately off.
   if(t&&+mark[2]===t.s&&+mark[3]===t.a&&w.__BASAIR_P316_SHADE__?.status?.()?.mode==='ayah')return {...t,source:'audio-owner'};
  }
  if(s.exactAyahAudio&&+s.exactAyahPage===p){
   const v=verse(s.exactAyahSurah,s.exactAyah,p);
   if(!v||!wordsFor(leaf,v).length)return null;
   // Same exact clip identity check as the native P350 cursor. Preserve
   // a paused/buffering word rather than jumping back to its first word.
   const input=s.exactAudioSources?.[s.exactAudioSourceIndex-1],src=a?.currentSrc;
   let matched=false;try{const clock=w.__BASAIR_P371_AUDIO_PAGE_TIME__;matched=clock?.hasClockSource?clock.hasClockSource(a):!!input&&!!src&&a.src===src&&new URL(input,d.baseURI).href===new URL(src,d.baseURI).href}catch(_){}
   if(matched&&!a.seeking&&!s.audioEnding&&Number.isFinite(a.duration)&&a.duration>0&&Number.isFinite(a.currentTime))
    return fromFraction({...v,f:clamp(a.currentTime/a.duration)},leaf,p,'audio-exact-clock');
   if(last?.session===q.key&&last.page===p&&last.verse?.s===v.s&&last.verse?.a===v.a&&(q.paused||!s.audioPlaying))return last.verse;
   if(!s.audioPlaying||s.audioEnding)return fromFraction({...v,f:0,guide:true},leaf,p,'entry-exact');
   return {...v,source:'audio-exact-ayah'};
  }
  if(+s.audioPage===p&&!s.audioEnding){
   const sample=w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample({s,a,p})||w.__BASAIR_P259_CLOCK__?.target(s,a)||w.__BASAIR_P400_ALAFASY__?.target(s,a,p)||evidence()?.sample(q);
   if(sample?.gap)return null;
   const v=fromFraction(sample,leaf,p,'audio-clock');if(v)return v;
  }
  if(cue?.mark==='gap'&&s.audioPlaying&&a?.currentTime>.45)return null;
  const h=rootFor(p),layer=h?.querySelector('[data-active-verse]');
  const native=/^(\d+):(\d+):(\d+)$/.exec(layer?.dataset.activeVerse||'');
  if(native&&+native[1]===p&&!s.audioEnding&&a&&!a.seeking){
   const v=fromFraction({s:native[2],a:native[3],word:layer.querySelector('[data-word]')?.dataset.word},leaf,p,'audio-native');if(v)return v;
  }
  return primeVerse(q,leaf);
 }
 // Native raster leaves retain the reviewed exact ayah rectangles. The
 // visible spread is not governed by hidden portrait viewport positions.
 const printWeights=new WeakMap();let printAnchor=null;
 function printGroups(geometry){
  let q=printWeights.get(geometry);if(q)return q;
  const by=new Map();for(const row of geometry.rows){
   const key=row.s+':'+row.a;if(!by.has(key)){
    const entry=w.LOCAL_QURAN?.[row.s-1]?.ayahs?.[row.a-1],raw=String(entry?.t||entry?.text||'');
    const weight=Math.max(1,raw.replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\sـ٠-٩0-9]/g,'').length);
    by.set(key,{s:row.s,a:row.a,g:row.g,weight,rects:[]});
   }
   by.get(key).rects.push(row.rect);
  }
  const items=[...by.values()].sort((a,b)=>a.g-b.g);let total=0;
  for(const item of items){item.from=total;total+=item.weight;item.end=total}
  q={items,total,by};printWeights.set(geometry,q);return q;
 }
 function silentPrint(q,geometry){
  const p=q.page,s=q.s,groups=printGroups(geometry),progress=clamp(s.progress),count=Number(s.printRetargets)||0;
  if(!groups.total)return null;
  if(printAnchor&&(printAnchor.p!==p||printAnchor.gen!==s.generation))printAnchor=null;
  if(count>0&&(!printAnchor||printAnchor.count!==count)){
   const g=Number(w.__BASAIR_P401_SILENT_RATE__?.recentAyah?.(p,s)||0)||
    (s.lastReason==='print-ayah-retarget'?Number(w.selectedGlobal)||0:0);
   const item=groups.items.find(x=>x.g===g);
   if(item)printAnchor={p,gen:s.generation,count,progress,from:item.from/groups.total};
  }
  if(printAnchor&&progress<printAnchor.progress-.035)printAnchor=null;
  const f=printAnchor?printAnchor.from+(1-printAnchor.from)*clamp((progress-printAnchor.progress)/Math.max(.001,1-printAnchor.progress)):progress;
  const item=groups.items.find(x=>x.end>f*groups.total)||groups.items.at(-1);
  return item?{s:item.s,a:item.a,page:p,source:'silent-page-clock'}:null;
 }
 function nativePrint(q,kind,leaf){
  const {s,page:p}=q,c=rootFor(p);if(q.type!=='native'||kind==='tajwid')return null;
  const geometry=w.__BASAIR_P412_SPREAD__?.ayahGeometry?.(leaf);
  let pick=null;
  if(q.mode==='silent'&&geometry?.page===p){
   pick=silentPrint(q,geometry);
  }else if(q.mode==='audio'){
   const a=E('tilawaAudio');
   // The canonical exact selected-ayah clip is authoritative even during
   // loading. No independent playback rate, page timer or inferred timing.
   if(s.exactAyahAudio&&+s.exactAyahPage===p)pick={s:s.exactAyahSurah,a:s.exactAyah,page:p,guide:!s.audioPlaying,source:'audio-exact-ayah'};
   else if(+s.audioPage===p&&!s.audioEnding&&!a?.seeking){
    pick=w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample({s,a,p})||w.__BASAIR_P259_CLOCK__?.target(s,a)||w.__BASAIR_P400_ALAFASY__?.target(s,a,p)||evidence()?.sample(q);
    if(pick?.gap)return null;
    if(pick)pick={...pick,source:'audio-owner-clock'};
   }
   // First entry may show the first verified ayah as a guide, not as
   // falsely timed ink. Never use it again once the source has played.
   if(!pick&&geometry?.page===p&&!s.audioPlaying&&!q.paused&&Number(s.progress||0)<=.008&&audioSeen!==q.key+':'+p){
    const first=printGroups(geometry).items[0];if(first)pick={s:first.s,a:first.a,page:p,guide:true,source:'entry-page'};
   }
  }else if(c){
   // Older unverified geometry uses its existing actual visible hit route
   // only. Do not synthesize any raster coordinates from a text map.
   if(kind.startsWith('new-original:'))pick=w.__BASAIR_P360_NEW_PRINT_SHADE__?.target(s,E('tilawaAudio'),p,c);
   if(!pick){const selection=c.querySelector('.ayahHit.b441FollowHit[data-s][data-selectayah],.ayahHit.bq972-shade-hold[data-s][data-selectayah]');if(selection)pick={s:selection.dataset.s,a:selection.dataset.selectayah,guide:true};}
  }
  if(!pick||pick.gap||pick.page!=null&&+pick.page!==p)return null;
  const v=verse(pick.s,pick.a,p);if(!v)return null;
  if(geometry?.page===p){
   const item=printGroups(geometry).by.get(v.s+':'+v.a);
   if(!item?.rects.length)return null;
   return {...v,guide:!!pick.guide,source:pick.source||'verified-leaf',rects:item.rects,ratio:geometry.ratio};
  }
  if(!c)return null;
  const ref=kind.startsWith('new-original:')?c.querySelector('.p228V4NativeSurface,.p234VerifiedPage:not(.p234VerifiedTrim)'):c.querySelector(':scope>.r33PrintImage,img[data-mushaf-page="'+p+'"],img[data-p234-page="'+p+'"]:not(.p234VerifiedTrim)');
  if(!ref?.naturalWidth)return null;
  const boxes=[...c.querySelectorAll('.ayahHit[data-s="'+v.s+'"][data-selectayah="'+v.a+'"],.p228ExactAyahHit[data-s="'+v.s+'"][data-selectayah="'+v.a+'"]')];
  if(!boxes.length)return null;
  const bounds=ref.getBoundingClientRect();
  if(bounds.width<40||bounds.height<40)return null;
  const rects=boxes.map(n=>n.getBoundingClientRect()).map(x=>[x.left-bounds.left,x.top-bounds.top,x.width,x.height])
    .filter(([x,y,a,b])=>a>1&&b>1&&x>=-2&&y>=-2&&x+a<=bounds.width+2&&y+b<=bounds.height+2)
    .map(([x,y,a,b])=>[100*x/bounds.width,100*y/bounds.height,100*a/bounds.width,100*b/bounds.height]);
  if(!rects.length)return null;
  return {...v,guide:!!pick.guide,source:pick.source||'native-hit',rects,ratio:ref.naturalWidth/ref.naturalHeight};
 }
 function clearInk(){
  if(marked){for(const x of marked.querySelectorAll('[data-p415-ayah],[data-p415-word]')){x.removeAttribute('data-p415-ayah');x.removeAttribute('data-p415-word')}}
  ink?.remove();ink=null;stamp='';
 }
 function paint(book,kind,browse){
  lastCall={book,kind,browse};
  const q=session(),leaf=q&&!browse&&book.querySelector(':scope>.p412-leaf[data-page="'+q.page+'"]');
  if(leaf!==marked){clearInk();marked?.removeAttribute('data-p415-active');marked=leaf||null;}
  if(!leaf){last=null;return}
  marked.setAttribute('data-p415-active','');
  if(shadeOff()){clearInk();last=null;return}
  const digital=kind.startsWith('digital:'),colored=kind==='tajwid';
  // A raster ink box follows the temporarily scaled leaf as-is during pinch;
  // do not remeasure screen-pixel geometry until its exact layout commits.
  if(!digital&&(w.__BASAIR_P412_SPREAD__?.routeStatus?.()??w.__BASAIR_P412_SPREAD__?.status?.())?.pinching)return;
  const v=colored?evidence()?.colorRect(leaf.querySelector('img'),q.page,
   q.mode==='audio'?evidence()?.sample(q):evidence()?.silentColor(q.page,q.s.progress)):
   digital?digitTarget(q,leaf):nativePrint(q,kind,leaf);
  const label=E('basairP412Spread')?.querySelector('.p412-live');
  const readyMedia=E(q.type==='colored'?'p212DedicatedPageAudio':'tilawaAudio');
  const suffix=v?' · '+(v.guide?'متابعة عند الآية ':'الآية ')+new Intl.NumberFormat('ar',{numberingSystem:'arab'}).format(v.a):
   (q.mode==='audio'&&readyMedia?.currentTime>1.3?' · التظليل التفصيلي غير متاح هنا':'');
  const txt='صفحة '+new Intl.NumberFormat('ar',{numberingSystem:'arab'}).format(q.page)+suffix;
  if(label&&w.__BASAIR_P412_SPREAD__?.counter)w.__BASAIR_P412_SPREAD__.counter(q.page,v?.a||0,txt);else if(label&&label.textContent!==txt)label.textContent=txt;
  if(!v){if(q.paused&&last?.page===q.page&&last.session===q.key)return;clearInk();last=null;return}
  const m=w.__BASAIR_P316_SHADE__?.status?.()?.mode,word=digital&&m==='word'?v.word:0;
  const key=q.key+':'+q.page+':'+v.s+':'+v.a+':'+word+':'+(v.guide?'guide':'actual');
  if(digital){
   if(q.mode==='audio'&&!v.guide)audioSeen=q.key+':'+q.page;
   if(key===stamp){last={page:q.page,session:q.key,verse:v};return;}
   clearInk();stamp=key;last={page:q.page,session:q.key,verse:v};
   for(const n of wordsFor(leaf,v)){
    n.setAttribute('data-p415-ayah','');if(word&&+n.dataset.wordpos===word)n.setAttribute('data-p415-word','');
   }
   return;
  }
  if(q.mode==='audio'&&!v.guide)audioSeen=q.key+':'+q.page;
  const img=leaf.querySelector('img'),dest=img?.getBoundingClientRect(),b=leaf.getBoundingClientRect();
  if(!img?.naturalWidth||!dest?.width||Math.abs(img.naturalWidth/img.naturalHeight-v.ratio)>.017){clearInk();last=null;return}
  const r=img.naturalWidth/img.naturalHeight,ww=Math.min(dest.width,dest.height*r),hh=ww/r;
  const loc=[dest.left-b.left+(dest.width-ww)/2,dest.top-b.top+(dest.height-hh)/2,ww,hh].map(n=>Math.round(n*10)/10);
  const next=key+'|'+loc.join(',')+'|'+JSON.stringify(v.rects);if(next===stamp)return;
  clearInk();stamp=next;last={page:q.page,session:q.key,verse:v};
  ink=d.createElement('div');ink.className='p415-print-ink';ink.setAttribute('aria-hidden','true');
  ['left','top','width','height'].forEach((k,i)=>ink.style[k]=loc[i]+'px');
  for(const [x,y,width,height] of v.rects){
   const a=d.createElement('i');Object.assign(a.style,{left:x+'%',top:y+'%',width:width+'%',height:height+'%'});ink.append(a);
  }
  leaf.append(ink);
 }
 d.addEventListener('click',e=>{
  const n=e.target.closest?.('#basairP412Spread .p412-spread > .p412-leaf .quranWord[data-s][data-selectayah]');
  const z=session(),leaf=n?.closest('.p412-leaf');
  if(!leaf||z?.type!=='native'||w.__BASAIR_P414_CURL__?.status?.()?.active)return;
  const p=+leaf.dataset.page,v=verse(n.dataset.s,n.dataset.selectayah,p);if(!v)return;
  const g=Number(n.dataset.g)||Number(w.globalFor?.(v.s,v.a))||0;
  if(z.owner.retargetDigitalAyah?.({page:p,s:v.s,a:v.a,g,progress:0}))
   E('p415FollowReturn')?.click();
  scheduleInk();
 });
 function scheduleInk(){
  if(paintFrame)return;
  paintFrame=w.requestAnimationFrame(()=>{
   paintFrame=0;const x=lastCall,status=w.__BASAIR_P412_SPREAD__?.routeStatus?.()??w.__BASAIR_P412_SPREAD__?.status?.();
   if(!x?.book?.isConnected||!status?.visible||status.edition!==x.kind)return;
   paint(x.book,x.kind,x.browse);
  });
 }
 for(const n of ['loadstart','loadedmetadata','loadeddata','playing','timeupdate','seeking','seeked','pause','ended']){
  d.addEventListener(n,e=>{if(e.target===E('tilawaAudio'))scheduleInk()},true);
 }
 const changes=new MutationObserver(scheduleInk);
 changes.observe(d.documentElement,{attributes:true,attributeFilter:['data-bq916-shade','data-bq945-shade']});
 changes.observe(d.body,{attributes:true,attributeFilter:['class']});
 d.addEventListener('click',e=>{if(e.target?.closest?.('#p316ShadeTools,#sequenceAudioV10,#sequenceSilentV10,#p415FollowStop,#p415FollowPause'))scheduleInk()},true);
 w.addEventListener('pagehide',()=>{if(paintFrame)w.cancelAnimationFrame(paintFrame);paintFrame=0;changes.disconnect();clearInk()});
 w.__BASAIR_P415_LANDSCAPE_FOLLOW__=Object.freeze({session,paint,
  pause:()=>{const x=session();if(x?.type==='colored')x.owner.pause();else if(x)E('sequenceMiniPause')?.click()},
  stop:()=>session()?.owner.stop?.('landscape-user-stop'),
  status:()=>({marked:+marked?.dataset?.page||0,surah:last?.verse?.s||0,ayah:last?.verse?.a||0,word:+marked?.querySelector('[data-p415-word]')?.dataset.wordpos||0,source:last?.verse?.source||null,guide:!!last?.verse?.guide,hasInk:!!ink||!!marked?.querySelector('[data-p415-ayah]')})
 });
})(window,document);
