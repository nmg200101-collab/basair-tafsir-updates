/* Digital follow ink: reproduce existing painter geometry in HTML for Android
   WebView; silent word uses the existing silent playback cursor. No geometry
   writes to the reader, transport, timeline, content, or user preferences. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P399_DIGITAL_INK__)return;
 const E=id=>d.getElementById(id);
 const style=d.createElement('style');
 style.textContent=`
 body.reader-active.stableDigital #mushafReader .p399DigitalInk{position:absolute!important;inset:0!important;z-index:38!important;overflow:hidden!important;pointer-events:none!important;visibility:visible!important;opacity:1!important}
 body.reader-active.stableDigital #mushafReader .p399DigitalInk>i{position:absolute!important;display:block!important;box-sizing:border-box!important;pointer-events:none!important;border-radius:5px!important;background:rgba(27,139,112,.13)!important;border:1px solid rgba(18,109,86,.22)!important}
 body.reader-active.stableDigital #mushafReader .p399DigitalInk>i[data-word]{background:rgba(231,169,42,.22)!important;border-color:rgba(147,96,17,.52)!important}
 body:is(.night,.dark).reader-active.stableDigital #mushafReader .p399DigitalInk>i{background:rgba(83,218,173,.14)!important;border-color:rgba(109,215,177,.28)!important}
 body:is(.night,.dark).reader-active.stableDigital #mushafReader .p399DigitalInk>i[data-word]{background:rgba(255,204,81,.20)!important;border-color:rgba(255,222,135,.52)!important}
 /* Manual selection state remains usable for commands, but never paints
    a second verse while the silent cursor owns the live reading shade. */
 body.reader-active.stableDigital #mushafReader[data-p403-silent-ink] :is(.quranWord,.word,.v160Ayah,.ayahText):not(.ayahMedallion,.v160AyahNo,[data-p399-silent-word]):is(.current,.stableFlash){
   background:transparent!important;box-shadow:none!important;outline:none!important;text-shadow:none!important;animation:none!important
 }
 body.reader-active.stableDigital #mushafReader[data-p403-silent-ink] :is(.p345FirstWord,.b441FollowHit,.b441FollowAyah,.b441FollowWord,.bq972-shade-hold,.p257OutgoingShade):not(.ayahMedallion,.v160AyahNo,[data-p399-silent-word]){
   background:transparent!important;box-shadow:none!important;outline:none!important;text-shadow:none!important
 }
 #mushafReader[data-p403-silent-ink] #playerNow:has(+.p403FollowingVerse){display:none!important}
 #mushafReader .p403FollowingVerse{min-width:0;text-align:center;font-size:.76rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

 body.reader-active.stableDigital #mushafReader[data-p403-silent-ink] .quranWord[data-p399-silent-word]{
  background:rgba(231,169,42,.24)!important;box-shadow:inset 0 0 0 1px rgba(147,96,17,.52)!important;border-radius:4px!important}
 body:is(.night,.dark).reader-active.stableDigital #mushafReader[data-p403-silent-ink] .quranWord[data-p399-silent-word]{
  background:rgba(255,204,81,.20)!important;box-shadow:inset 0 0 0 1px rgba(255,222,135,.52)!important}
 #mushafReader [data-p399-mirrored]{opacity:0!important}
 #mushafReader[data-p401-audio-ink] :is(.p316Shade,.p346FirstCue,.p258SteadyShade,.bq916-reading-line,.bq942-guide){visibility:hidden!important;opacity:0!important}
 #mushafReader[data-p401-audio-ink] :is(.b441FollowAyah,.b441FollowWord,.bq972-shade-hold,.p257OutgoingShade):not(.ayahMedallion,.v160AyahNo,[data-p399-silent-word]){background:transparent!important;box-shadow:none!important;outline:none!important}
 `;
 d.head.append(style);
 let face=null,timer=0,paints=0,audioHost=null,audioCache=null,silentHost=null,readout=null,directWord=null;
 const cursors=new WeakMap();let selection=null,lastRetarget=null;
 const verse=n=>n.dataset.s+':'+n.dataset.selectayah;
 const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
 const weight=n=>Math.max(1,String(n.dataset.word||n.textContent||'').replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\sـ٠-٩0-9]/g,'').length);
 function silentCue(r,s,host=card(r,s)){
  if(!host||!s?.running||s.mode!=='silent'||!d.body.classList.contains('stableDigital'))return null;
  const p=+s.page,g=s.generation,count=Number(s.digitalRetargets)||0,x=clamp(s.progress);
  // The same authored page may be mirrored in the landscape leaf. Cache
  // the exact word list per host instead of invalidating portrait and spread
  // cursors on every alternating paint; the canonical page clock is shared.
  let cursor=cursors.get(host);
  if(!cursor||cursor.host!==host||cursor.p!==p||cursor.g!==g||!host.contains(cursor.list[0]?.node)){
   const list=[],byVerse=new Map(),seen=new Set();let total=0;
   for(const n of host.querySelectorAll('.quranWord[data-wordpos][data-s][data-selectayah]')){
    if(!/[\u0621-\u064a\u0671]/.test(n.textContent)||!Number(n.dataset.wordpos))continue;
    const k=verse(n),id=k+':'+n.dataset.wordpos;
    if(seen.has(id))continue;
    seen.add(id);
    const arr=byVerse.get(k)||[];if(!arr.length)byVerse.set(k,arr);
    const size=weight(n);arr.push(n);list.push({node:n,k,from:total,end:total+size});total+=size;
   }
   if(!total)return null;
   cursor={host,p,g,total,byVerse,list};cursors.set(host,cursor);
  }
  if(selection&&(selection.p!==p||selection.g!==g))selection=null;
  // The native manual seek sets a visual progress (not a word index).
  // Anchor the silent reading cursor to the actual tapped ayah, and then
  // use its remaining proportion of the existing page clock. No new timer.
  if((s.lastReason==='digital-ayah-retarget'||(+s.manualHoldPage===p&&performance.now()<s.manualHoldUntil))&&
      (!lastRetarget||lastRetarget.g!==g||lastRetarget.count!==count)&&count>0){
   const k=Number(w.selectedSurah)+':'+Number(w.selectedTilawaAyah), first=cursor.list.find(y=>y.k===k);
   if(first){selection={p,g,x,from:first.from/cursor.total};lastRetarget={g,count};}
  }
  if(selection&&x<selection.x-.035)selection=null;
  const f=selection?selection.from+(1-selection.from)*clamp((x-selection.x)/Math.max(.001,1-selection.x)):x;
  const at=cursor.list.find(y=>y.end>f*cursor.total)||cursor.list.at(-1);

  return {card:host,mark:p+':'+at.k,line:at.node,word:at.node,words:cursor.byVerse.get(at.k)};
 }
 function unsetAudio(){if(audioHost){audioHost.removeAttribute('data-p401-audio-ink');audioHost=null}audioCache=null}
 function setDirectWord(n){if(directWord===n)return;directWord?.removeAttribute("data-p399-silent-word");directWord=n;directWord?.setAttribute("data-p399-silent-word","")}
 function unsetSilent(){setDirectWord(null);if(silentHost){silentHost.removeAttribute('data-p403-silent-ink');silentHost=null}if(readout){readout.remove();readout=null}}
 function updateVerseInfo(r,v){
  const original=E('playerNow');
  if(!original||!r.contains(original)||!v?.line)return;
  const n=+v.line.dataset.selectayah,su=+v.line.dataset.s;
  if(!Number.isInteger(n)||n<1||n>286||!Number.isInteger(su)||su<1||su>114)return;
  if(!readout||readout.previousElementSibling!==original){
   readout?.remove();readout=d.createElement('small');readout.className='p403FollowingVerse grow';original.after(readout);
  }
  const name=w.N?.[su-1]||'';
  const label=(name?'سورة '+name+' · ':'')+'الآية '+String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);
  if(readout.textContent!==label)readout.textContent=label;
 }
 function clear(){unsetAudio();unsetSilent();if(face){face.box.remove();face.sources.forEach(n=>n.removeAttribute('data-p399-mirrored'));face=null}}
 const visible=x=>x?.isConnected&&x.getBoundingClientRect().width>1&&x.getBoundingClientRect().height>1&&w.getComputedStyle(x).visibility==='visible';
 function card(r,s){
   const p=+s.page;
   if(!Number.isInteger(p)||p<1||p>604)return null;
   if(s.scaleMode==='zoom'){
    const host=E('b274LargeTextHost');
    const page=host?.querySelector('.b345ZoomPage[data-b345-page="'+p+'"],.b345ZoomPage[data-page="'+p+'"]');
    return page?.querySelector('.quranWord[data-wordpos]')?page:(+host?.getAttribute('data-b274-page')===p&&host.querySelector('.quranWord[data-wordpos]')?host:page)
   }
   const base=E('stableDigitalHost');
   const page=r.querySelector('#b345NormalStack .b345ExactPage[data-b345-page="'+p+'"]:not(.r33PrintShell)');
   return page?.querySelector('.quranWord[data-wordpos]')?page:(+base?.getAttribute('data-b327-page')===p?base:page);
 }
 function read(n){
   const a=['x','y','width','height'].map(k=>n.hasAttribute(k)?Number(n.getAttribute(k)):NaN);
   if(!a.every(Number.isFinite)||a[2]<=0||a[3]<=0||a.some(v=>Math.abs(v)>105))return null;
   return a.concat(n.hasAttribute('data-word')?1:0);
 }
 function audioRows(host,v){
  const h=host.getBoundingClientRect(),sx=h.width/host.offsetWidth,sy=h.height/host.offsetHeight;
  const cw=host.clientWidth*sx,ch=host.clientHeight*sy;
  if(!(cw>0&&ch>0))return [];
  const x=h.left+host.clientLeft*sx,y=h.top+host.clientTop*sy;
  const box=n=>n?.isConnected?n.getBoundingClientRect():null;
  const good=b=>b&&b.width>1&&b.height>1;
  const convert=(r,word)=>[(r.left-x)/cw*100,(r.top-y)/ch*100,r.width/cw*100,r.height/ch*100].map(a=>Math.round(a*1000)/1000).concat(word);
  const now=performance.now();let a=audioCache;
  if(!a||a.host!==host||a.mark!==v.mark||a.w!==h.width||a.h!==h.height||now-a.at>400){
   const rows=[];
   for(const b of v.words.map(box).filter(good).sort((a,b)=>a.top-b.top)){
    const last=rows.at(-1);
    if(last&&Math.min(last.bottom,b.bottom)-Math.max(last.top,b.top)>.5*Math.min(last.height,b.height)){
     const l=Math.min(last.left,b.left),r=Math.max(last.right,b.right),t=Math.min(last.top,b.top),e=Math.max(last.bottom,b.bottom);
     rows[rows.length-1]={left:l,top:t,right:r,bottom:e,width:r-l,height:e-t};
    }else rows.push(b);
   }
   a=audioCache={host,mark:v.mark,w:h.width,h:h.height,at:now,rows:rows.map(b=>convert(b,0))};
  }
  const word=box(v.word);
  return good(word)?a.rows.concat([convert(word,1)]):a.rows;
 }
 function tick(){
   const s=w.__BASAIR_B345_SEQUENCE__?.state,r=E('mushafReader'),b=d.body,shade=w.__BASAIR_P316_SHADE__?.status?.();
   if(d.hidden||!s?.running||!r?.classList.contains('active')||!b?.matches('.reader-active.stableDigital:not(.h25-hifz,.h90-review,.h100-teacher,.bq942-guide-off)')||
      ['data-bq916-shade','data-bq945-shade'].some(k=>d.documentElement.getAttribute(k)==='off')||
      w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.()?.enabled===false)return clear();
   const host=card(r,s);
   if(!visible(host))return clear();
   const v=s.mode==='audio'?w.__BASAIR_P350_CUE__?.visual?.():silentCue(r,s,host);
   const authority=v&&v.card===host?v:null;
   const src=authority?null:host.querySelector(':scope>.p316Shade'),cue=authority?null:host.querySelector(':scope>.p346FirstCue');
   const ayah=[...(src?.children||[])].filter(x=>!x.hasAttribute('data-word'));
   const gold=shade?.mode==='word'&&s.mode==='audio'?(cue?.firstElementChild||src?.querySelector('[data-word]')):null;
   const arr=authority?audioRows(host,{...authority,word:shade?.mode==='word'&&s.mode==='audio'?authority.word:null}):
    [...ayah,...(gold?[gold]:[])].map(read).filter(Boolean);
   const sources=authority?[]:[...(ayah.length||gold?.parentNode===src?[src]:[]),...(gold?.parentNode===cue&&gold?[cue]:[])].filter(Boolean);
   if(face&&face.host!==host)clear();
   if(!authority||!arr.length||audioHost&&audioHost!==r)unsetAudio();
   if(arr.length){
    const key=JSON.stringify([arr,authority?.word?.dataset?.wordpos]);
    if(!face){const box=d.createElement('div');box.className='p399DigitalInk';box.setAttribute('aria-hidden','true');host.append(box);face={host,box,key:'',sources:[]}}
    if(authority)face.box.dataset.activeVerse=authority.mark;else delete face.box.dataset.activeVerse;
    const wordIndex=authority?.word?.dataset?.wordpos;
    if(face.key!==key){
      const f=d.createDocumentFragment();
      for(const [left,top,width,height,word] of arr){
       const n=d.createElement('i');Object.assign(n.style,{left:left+'%',top:top+'%',width:width+'%',height:height+'%'});
       if(word)n.dataset.word=wordIndex||'1';f.append(n);
      }
      face.box.replaceChildren(f);face.key=key;paints++;
    }
    for(const n of face.sources)if(!sources.includes(n))n.removeAttribute('data-p399-mirrored');
    for(const n of sources)n.setAttribute('data-p399-mirrored','');
    face.sources=sources;
   }else if(face)clear();
   if(authority&&arr.length){audioHost=r;r.setAttribute('data-p401-audio-ink','')}
   if(s.mode==='silent'&&authority&&arr.length){
    silentHost=r;r.setAttribute('data-p403-silent-ink','');setDirectWord(shade?.mode==='word'?authority.word:null);updateVerseInfo(r,authority);
   }else unsetSilent();
 }
 function refresh(){try{tick()}catch(_){clear()}}
 function run(){try{tick()}catch(_){clear()}timer=w.setTimeout(run,w.__BASAIR_B345_SEQUENCE__?.state?.running?64:360)}
 w.addEventListener('pagehide',()=>{w.clearTimeout(timer);clear()});
 w.addEventListener('pageshow',e=>{if(e.persisted){w.clearTimeout(timer);run()}});
 const prefs=new MutationObserver(refresh);
 prefs.observe(d.documentElement,{attributes:true,attributeFilter:['data-bq916-shade','data-bq945-shade']});
 prefs.observe(d.body,{attributes:true,attributeFilter:['class']});
 d.addEventListener('click',e=>{if(e.target?.closest?.('#p316ShadeTools'))queueMicrotask(refresh)},true);
 w.__BASAIR_P399_DIGITAL_INK__=Object.freeze({refreshAudio:refresh,silentCue,status:()=>({painted:paints,layer:!!face,word:!!directWord||!!face?.box.querySelector('[data-word]')})});
 run();
})(window,document);
