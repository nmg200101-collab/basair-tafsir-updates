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
 body.reader-active.stableDigital #mushafReader .p399DigitalInk>i{position:absolute!important;display:block!important;box-sizing:border-box!important;pointer-events:none!important;border-radius:5px!important;background:rgba(28,152,114,.29)!important;border:1px solid rgba(18,109,86,.44)!important}
 body.reader-active.stableDigital #mushafReader .p399DigitalInk>i[data-word]{background:rgba(229,168,37,.56)!important;border-color:rgba(138,88,10,.58)!important}
 body:is(.night,.dark).reader-active.stableDigital #mushafReader .p399DigitalInk>i{background:rgba(83,218,173,.38)!important;border-color:rgba(109,215,177,.66)!important}
 body:is(.night,.dark).reader-active.stableDigital #mushafReader .p399DigitalInk>i[data-word]{background:rgba(255,204,81,.60)!important;border-color:rgba(255,222,135,.70)!important}
 #mushafReader [data-p399-mirrored],body.stableDigital #mushafReader[data-p401-silent-ink] .p316Shade[data-p401-silent-stale]{opacity:0!important}
 #mushafReader[data-p401-audio-ink] :is(.p316Shade,.p346FirstCue,.p258SteadyShade,.bq916-reading-line,.bq942-guide){visibility:hidden!important;opacity:0!important}
 #mushafReader[data-p401-audio-ink] :is(.b441FollowAyah,.b441FollowWord,.bq972-shade-hold,.p257OutgoingShade){background:transparent!important;box-shadow:none!important;outline:none!important}
 body.reader-active.stableDigital #mushafReader .quranWord[data-p399-silent-word].b441FollowWord{
   background:rgba(229,168,37,.55)!important;box-shadow:inset 0 0 0 1px rgba(138,88,10,.55)!important;border-radius:4px!important}
 body:is(.night,.dark).reader-active.stableDigital #mushafReader .quranWord[data-p399-silent-word].b441FollowWord{
   background:rgba(255,204,81,.58)!important;box-shadow:inset 0 0 0 1px rgba(255,222,135,.70)!important}
 `;
 d.head.append(style);
 let face=null,silent=null,timer=0,paints=0,audioHost=null,audioCache=null,silentHost=null;
 const clearWord=()=>{if(silent){silent.removeAttribute('data-p399-silent-word');silent=null}};
 function unsetAudio(){if(audioHost){audioHost.removeAttribute('data-p401-audio-ink');audioHost=null}audioCache=null}
 function clear(){unsetAudio();if(silentHost){silentHost.removeAttribute('data-p401-silent-ink');silentHost=null;}if(face){face.box.remove();face.sources.forEach(n=>n.removeAttribute('data-p399-mirrored'));face=null}clearWord()}
 const visible=x=>x?.isConnected&&x.getBoundingClientRect().width>1&&x.getBoundingClientRect().height>1&&w.getComputedStyle(x).visibility==='visible';
 function card(r,s){
   const p=+s.page;
   if(!Number.isInteger(p)||p<1||p>604)return null;
   if(s.scaleMode==='zoom'){
    const host=E('b274LargeTextHost');
    return host?.querySelector('.b345ZoomPage[data-b345-page="'+p+'"],.b345ZoomPage[data-page="'+p+'"]')||(+host?.getAttribute('data-b274-page')===p?host:null)
   }
   const base=E('stableDigitalHost');
   return r.querySelector('#b345NormalStack .b345ExactPage[data-b345-page="'+p+'"]:not(.r33PrintShell)')||(+base?.getAttribute('data-b327-page')===p?base:null);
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
   const v=s.mode==='audio'?w.__BASAIR_P350_CUE__?.visual?.():null;
   const authority=v&&v.card===host?v:null;
   const src=authority?null:host.querySelector(':scope>.p316Shade'),cue=authority?null:host.querySelector(':scope>.p346FirstCue');
   const nativeMark=w.__BASAIR_R93_FOLLOW_HIGHLIGHT__?.status?.().key;
   const fromCurrentSilent=s.mode!=='silent'||nativeMark===s.page+':'+src?.getAttribute('data-recitation-verse');
   const ayah=fromCurrentSilent?[...(src?.children||[])].filter(x=>!x.hasAttribute('data-word')):[];
   const gold=shade?.mode==='word'&&s.mode==='audio'?(cue?.firstElementChild||src?.querySelector('[data-word]')):null;
   const arr=authority?audioRows(host,authority):[...ayah,...(gold?[gold]:[])].map(read).filter(Boolean);
   const sources=authority?[]:[...(ayah.length||gold?.parentNode===src?[src]:[]),...(gold?.parentNode===cue&&gold?[cue]:[])].filter(Boolean);
   if(face&&face.host!==host){clear();face=null}
   if(!authority||audioHost&&audioHost!==r)unsetAudio();
   if(src&&s.mode==='silent')src.toggleAttribute('data-p401-silent-stale',!fromCurrentSilent);
   if(arr.length){
    const key=JSON.stringify(arr);
    if(!face){const box=d.createElement('div');box.className='p399DigitalInk';box.setAttribute('aria-hidden','true');host.append(box);face={host,box,key:'',sources:[]}}
    if(face.key!==key){
      const f=d.createDocumentFragment();
      for(const [left,top,width,height,word] of arr){
       const n=d.createElement('i');Object.assign(n.style,{left:left+'%',top:top+'%',width:width+'%',height:height+'%'});
       if(word)n.dataset.word='1';f.append(n);
      }
      face.box.replaceChildren(f);face.key=key;paints++;
    }
    for(const n of face.sources)if(!sources.includes(n))n.removeAttribute('data-p399-mirrored');
    for(const n of sources)n.setAttribute('data-p399-mirrored','');
    face.sources=sources;
   }else if(face)clear();
   if(authority){audioHost=r;r.setAttribute('data-p401-audio-ink','')}
   if(s.mode==='silent'){silentHost=r;r.setAttribute('data-p401-silent-ink','')}
   else if(silentHost){silentHost.removeAttribute('data-p401-silent-ink');silentHost=null}
   const cursor=s.mode==='silent'&&shade?.mode==='word'&&host.querySelector('.quranWord.b441FollowWord');
   const mark=w.__BASAIR_R93_FOLLOW_HIGHLIGHT__?.status?.().key;
   const word=visible(cursor)&&mark===s.page+':'+cursor.dataset.s+':'+cursor.dataset.selectayah?cursor:null;
   if(silent!==word){clearWord();if(word){silent=word;word.setAttribute('data-p399-silent-word','')}}
 }
 function run(){try{tick()}catch(_){clear()}timer=w.setTimeout(run,w.__BASAIR_B345_SEQUENCE__?.state?.running?64:360)}
 w.addEventListener('pagehide',()=>{w.clearTimeout(timer);clear()});
 w.addEventListener('pageshow',e=>{if(e.persisted){w.clearTimeout(timer);run()}});
 w.__BASAIR_P399_DIGITAL_INK__=Object.freeze({refreshAudio:()=>{try{if(w.__BASAIR_B345_SEQUENCE__?.state?.mode==='audio')tick()}catch(_){clear()}},status:()=>({painted:paints,layer:!!face,word:!!silent})});
 run();
})(window,document);
