/* P316: one user-selectable visual owner, no audio or page changes. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P316_SHADE__){
  // V712 may already have registered the bundled shade controller. In
  // that case apply the same automatic-font default through its own API.
  const pref='basair:tilawa:highlight-mode:v1';
  let observer=null;
  const fallback=()=>{
   let saved;try{saved=w.localStorage.getItem(pref)}catch(_){saved=null}
   if(saved==='word'||saved==='ayah'){observer?.disconnect();return}
   if(d.body?.classList.contains('stableDigital')&&w.__BASAIR_P316_SHADE__.change('word')){
    observer?.disconnect();
   }
  };
  if(d.body){observer=new MutationObserver(fallback);observer.observe(d.body,{attributes:true,attributeFilter:['class']});fallback()}
  return;
 }
 const key='basair:tilawa:highlight-mode:v1',E=id=>d.getElementById(id);
 const now=()=>performance.now(),number=(n,l,h)=>Number.isInteger(+n)&&+n>=l&&+n<=h;
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),stamp=(s,a)=>s+':'+a;
 const stats={paints:0,protected:0,recoveries:0,errors:0};
 let mode='word',display=null,rail=null,lease=null,recovery=null,blocked=0,timer=0,last='',status='idle';
 try{if(localStorage.getItem(key)==='ayah')mode='ayah'}catch(_){}
 function colors(){
  if(E('p316ShadeStyle'))return;
  const style=d.createElement('style');style.id='p316ShadeStyle';style.textContent=`
  #mushafReader [data-p316-owner] :is(.b441FollowHit,.b441FollowAyah,.b441FollowWord,.bq972-shade-hold,.p257OutgoingShade){background:transparent!important;box-shadow:none!important;outline:none!important}
  #mushafReader [data-p316-owner] :is(.p258SteadyShade,.bq916-reading-line,.bq942-guide){visibility:hidden!important}
  #mushafReader .p316Shade{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;z-index:38!important;overflow:hidden!important;pointer-events:none!important;contain:strict!important;display:block!important}
  #mushafReader .p316Shade rect{fill:#26a486;fill-opacity:.20;stroke:#15826b;stroke-opacity:.25;stroke-width:.18}
  #mushafReader .p316Shade rect[data-word]{fill:#e1a31b;fill-opacity:.49;stroke:#aa6c04;stroke-opacity:.70}
  body.night #mushafReader .p316Shade rect{fill:#63e4bb;fill-opacity:.28;stroke:#8aebcf}
  body.night #mushafReader .p316Shade rect[data-word]{fill:#ffcf54;fill-opacity:.58;stroke:#ffdf89}
  #p316ShadeTools{padding:10px 6px;display:grid;gap:7px;color:var(--ink);min-width:0}
  #p316ShadeTools>div{display:grid;grid-template-columns:1fr 1fr;gap:6px}
  #p316ShadeTools button{min-height:44px;padding:4px;border:1px solid var(--line);border-radius:9px;background:var(--paper);color:var(--ink);font:inherit;font-size:.82rem}
  #p316ShadeTools button[aria-pressed=true]{border-color:#29836c;box-shadow:inset 0 0 0 1px #29836c}
  #p316ShadeTools small{font-size:.7rem;line-height:1.5}
  body:not(.stableDigital) #p316ShadeTools>div{grid-template-columns:1fr}
  body:not(.stableDigital) #p316ShadeTools [data-p316-mode="word"],
  body:not(.stableDigital) #p316ShadeTools [data-p318-digital-note],
  body.stableDigital #p316ShadeTools [data-p318-printed-note]{display:none!important}
  body.reader-active:not(.stableDigital):not(.h25-hifz):not(.h90-review):not(.h100-teacher) #mushafReader :is(#b345NormalStack,#printEditionViewport) .b441FollowWord{background:transparent!important;box-shadow:none!important;outline:none!important}
  `;d.head.append(style)
 }
 function change(next){
  if(!d.body?.classList.contains('stableDigital'))return next==='ayah';
  if(next!=='ayah'&&next!=='word')return false;
  mode=next;try{localStorage.setItem(key,mode)}catch(_){}last='';mount();tick();return true
 }
 function mount(){
  const slot=E('v175AyahTools')?.querySelector('.v175ToolBody');
  if(!slot)return;
  let box=E('p316ShadeTools');
  if(!box||!slot.contains(box)){
   box?.remove();box=d.createElement('section');box.id='p316ShadeTools';box.setAttribute('aria-label','تحديد الآيات أثناء المتابعة');
   box.innerHTML='<b>تحديد الآيات أثناء المتابعة</b><div><button type="button" data-p316-mode="ayah">تظليل الآية كاملة</button><button type="button" data-p316-mode="word">تمييز الكلمات</button></div><small data-p318-digital-note>تمييز الكلمات بلون مستقل وتوقيت تقريبي داخل الآية.</small><small data-p318-printed-note>تمييز الكلمات متاح في الخطوط الآلية فقط.</small>';
   for(const b of box.querySelectorAll('button'))b.addEventListener('click',e=>{e.stopPropagation();change(b.dataset.p316Mode)});
   slot.append(box)
  }
  for(const b of box.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.p316Mode===(d.body.classList.contains('stableDigital')?mode:'ayah')))
 }
 function context(){
  const b=d.body,s=w.__BASAIR_B345_SEQUENCE__?.state,reader=E('mushafReader'),a=E('tilawaAudio');
  if(d.hidden||!s?.running||!b?.classList.contains('reader-active')||!reader?.classList.contains('active')||
    ['h25-hifz','h90-review','h100-teacher','bq942-guide-off'].some(k=>b.classList.contains(k))||
    ['data-bq916-shade','data-bq945-shade'].some(k=>d.documentElement.getAttribute(k)==='off')||
    w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.().enabled===false||!number(s.page,1,604))return null;
  const p=Number(s.page),digital=b.classList.contains('stableDigital'),zoom=s.scaleMode==='zoom';
  let view=reader,card,img,newImg;
  if(zoom&&digital){
   const host=E('b274LargeTextHost');
   card=host?.querySelector('.b345ZoomPage[data-b345-page="'+p+'"],.b345ZoomPage[data-page="'+p+'"]');
   if(!card&&Number(host?.getAttribute('data-b274-page'))===p)card=host;
   if(host&&host.scrollHeight>host.clientHeight+4)view=host
  }else if(zoom){
   view=E('printEditionViewport');
   card=view?.querySelector('.localPageStage');
   const base=card?.querySelector(':scope>img[data-mushaf-page="'+p+'"]');
   if(!base)return null;
   img=base;
   if(view?.getAttribute('data-b313-active')!=='1'&&!b.classList.contains('b313RasterZoom'))return null
  }else{
   const host=E('b345NormalStack');
   card=host?.querySelector(digital?'.b345ExactPage[data-b345-page="'+p+'"]:not(.r33PrintShell)':
    '.r33PrintShell[data-r33-print-page="'+p+'"][data-b345-ready="1"]');
   if(!card&&digital){const x=E('stableDigitalHost');if(Number(x?.getAttribute('data-b327-page'))===p)card=x}
   if(!digital)img=card?.querySelector(':scope>.r33PrintImage')
  }
  if(!card||!view?.contains(card)||card.offsetWidth<10||card.offsetHeight<10)return null;
  const ed=digital?'digital':zoom?w.__BASAIR_PRINT_ZOOM_FOLLOW_R51__?.edition():card.dataset.printEdition;
  if(!digital){
   if(!img?.complete||!img.naturalWidth)return null;
   if(ed==='tajwid'&&zoom&&!card.querySelector(':scope>.rc18TajwidRaster[data-page="'+p+'"]')?.naturalWidth)return null;
   newImg=card.querySelector(':scope>.p228V4NativeSurface');
   if(newImg&&!newImg.naturalWidth)return null
  }
  return {s,a,p,digital,zoom,card,view,img,newImg,ed,reader}
 }
 const nodeKey=n=>stamp(n.dataset.s,n.dataset.selectayah);
 function nativeTarget(q){
  const p=q.p,r=q.card,s=q.s;
  const n=r.querySelector(q.digital?'.b441FollowWord[data-selectayah],.b441FollowAyah[data-selectayah]':'.b441FollowHit[data-selectayah],.bq972-shade-hold[data-selectayah]');
  if(q.zoom&&!q.digital){
   const v=w.__BASAIR_PRINT_ZOOM_FOLLOW_R51__?.candidate(s.progress,s);
   if(v?.page===p&&number(v.s,1,114)&&number(v.a,1,286))return {s:v.s,a:v.a,kind:'guide'}
  }
  if(n&&number(n.dataset.s,1,114)&&number(n.dataset.selectayah,1,286))return {s:+n.dataset.s,a:+n.dataset.selectayah,kind:'guide'};
  return null
 }
 function target(q){
  const {s,a,p}=q;
  if(s.mode==='audio'&&a){
   const special=w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample(q);
   if(special)return special;
   if(s.exactAyahAudio&&Number(s.exactAyahPage)===p&&number(s.exactAyahSurah,1,114)&&number(s.exactAyah,1,286))
    return {s:+s.exactAyahSurah,a:+s.exactAyah,kind:'ayah',f:a.duration>0?clamp(a.currentTime/a.duration,0,1):NaN};
   const sample=w.__BASAIR_P259_CLOCK__?.target(s,a);
   if(sample?.gap)return {gap:true};
   if(sample?.page===p&&number(sample.s,1,114)&&number(sample.a,1,286))return {...sample,kind:'ayah'}
  }
  return nativeTarget(q)
 }
 function rect(n){
  const b=n.getBoundingClientRect();
  return b.width>1&&b.height>1?b:null
 }
 function fit(img,dims,fitMode){
  const box=rect(img);if(!box||!dims||img.naturalWidth!==dims[0]||img.naturalHeight!==dims[1])return null;
  const k=Math.min(box.width/dims[0],box.height/dims[1]),f=fitMode||getComputedStyle(img).objectFit;
  if(!['fill','contain','scale-down'].includes(f))return null;
  const width=f==='fill'?box.width:dims[0]*k,height=f==='fill'?box.height:dims[1]*k;
  return {left:box.left+(box.width-width)/2,top:box.top+(box.height-height)/2,width,height}
 }
 function box(x,y,r,b){return {left:x,top:y,right:r,bottom:b,width:r-x,height:b-y}}
 function measure(q,t){
  const a='[data-s="'+t.s+'"][data-selectayah="'+t.a+'"]',card=q.card;
  const seen=new Set(),words=q.digital?[...card.querySelectorAll('.quranWord[data-wordpos]'+a+',.word[data-wordpos]'+a)].sort((x,y)=>+x.dataset.wordpos-+y.dataset.wordpos).flatMap(n=>{
   const i=+n.dataset.wordpos,b=rect(n),raw=String(n.dataset.word||n.textContent||'');
   if(!i||!b||seen.has(i)||!/[\u0621-\u064a\u0671]/.test(raw))return [];
   seen.add(i);return [{i,b,weight:Math.max(1,raw.replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\sـ٠-٩0-9]/g,'').length)}]
  }):[];
  const selector=q.digital?'.v160Ayah'+a+',.ayahText'+a:q.newImg?'.p228ExactAyahHit'+a:'.ayahHit'+a;
  const native=[...card.querySelectorAll(selector)].map(rect).filter(Boolean);
  const rows=[];
  const seed=(q.ed==='tajwid'?(w.__BASAIR_P318_COLOR_AYAH__?.map(q,stamp(t.s,t.a),fit,box)||[]).map(x=>x.b):q.digital&&words.length?words.map(w=>w.b):native).sort((a,b)=>a.top-b.top||b.right-a.right);
  for(const b of seed){
   const p=rows.at(-1);
   if(p&&Math.min(p.bottom,b.bottom)-Math.max(p.top,b.top)>.45*Math.min(b.height,p.height)){
    rows[rows.length-1]=box(Math.min(p.left,b.left),Math.min(p.top,b.top),Math.max(p.right,b.right),Math.max(p.bottom,b.bottom));
   }else rows.push(b)
  }
  return {rows,words}
 }
 function wordAt(words,f){
  if(!words.length||!Number.isFinite(f))return null;
  const n=words.reduce((n,x)=>n+x.weight,0)*clamp(f,0,1);let sum=0;
  return words.find(x=>(sum+=x.weight)>n)||words.at(-1)
 }
 function release(){
  if(!lease)return;
  const {el,get,set,call}=lease;lease=null;
  if(call&&Object.getOwnPropertyDescriptor(el,'scrollTo')?.value===call)delete el.scrollTo;
  if(set&&Object.getOwnPropertyDescriptor(el,'scrollTop')?.set===set&&Object.getOwnPropertyDescriptor(el,'scrollTop')?.get===get)delete el.scrollTop
 }
 function establish(q){
  const el=q.view;
  // The stock normal print already has a cooperative native lease in P250/P258.
  if(!q.digital&&!q.zoom){release();return;}
  if(lease?.el===el)return;
  release();const self={el};
  if(q.zoom&&!q.digital&&!Object.hasOwn(el,'scrollTo')&&typeof el.scrollTo==='function'){
   const native=el.scrollTo;
   const call=function(opts,y){
    if(this!==el||!opts||typeof opts!=='object'||!Number.isFinite(opts.top))return native.apply(this,arguments);
    const top=cap(this,opts.top);
    return native.call(this,top===opts.top?opts:{...opts,top})
   };
   Object.defineProperty(el,'scrollTo',{configurable:true,value:call,writable:true});self.call=call
  }else if(q.digital&&!Object.hasOwn(el,'scrollTop')){
   let desc=null;
   for(let p=Object.getPrototypeOf(el);p&&!desc;p=Object.getPrototypeOf(p))desc=Object.getOwnPropertyDescriptor(p,'scrollTop');
   if(desc?.get&&desc?.set){
    const get=function(){return desc.get.call(this)},set=function(v){return desc.set.call(this,cap(this,v))};
    Object.defineProperty(el,'scrollTop',{configurable:true,get,set});self.get=get;self.set=set
   }
  }
  if(self.set||self.call)lease=self
 }
 function clear(){
  w.__BASAIR_P318_COLOR_AYAH__?.remove();
  if(display){display.svg.remove();display.card.removeAttribute('data-p316-owner');display=null}
  last='';rail=null;recovery=null;release()
 }
 function paint(q,t,rows,word){
  const host=q.card.getBoundingClientRect();
  if(!(host.width>0&&host.height>0))return;
  const sx=host.width/q.card.offsetWidth,sy=host.height/q.card.offsetHeight;
  const l=host.left+q.card.clientLeft*sx,top=host.top+q.card.clientTop*sy,cw=q.card.clientWidth*sx,ch=q.card.clientHeight*sy;
  if(!(cw>0&&ch>0))return;
  const xs=rows.concat(word?[word.b]:[]).map(b=>[(b.left-l)/cw*100,(b.top-top)/ch*100,b.width/cw*100,b.height/ch*100].map(r=>Math.round(r*1000)/1000));
  const k=JSON.stringify([q.p,t.s,t.a,word?.i,xs]);
  if(display?.card===q.card&&display.svg.isConnected&&last===k)return;
  const ns='http://www.w3.org/2000/svg';
  if(display?.card!==q.card||!display.svg.isConnected){
   clear();
   const svg=d.createElementNS(ns,'svg');svg.classList.add('p316Shade');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
   q.card.append(svg);display={card:q.card,svg};
  }
  const f=d.createDocumentFragment();
  xs.forEach(([x,y,width,height],i)=>{
   const n=d.createElementNS(ns,'rect');
   Object.entries({x,y,width,height,rx:.6,ry:.34}).forEach(([k,v])=>n.setAttribute(k,String(v)));
   if(i===rows.length)n.setAttribute('data-word',String(word.i));
   f.append(n)
  });
  display.svg.replaceChildren(f);q.card.setAttribute('data-p316-owner','');last=k;stats.paints++;
 }
 function userHold(q){
  const s=q.s;
  const transition=!q.digital&&!q.zoom&&q.newImg&&w.__BASAIR_P257_CONTINUITY__?.status();
  return w.__BASAIR_P402_PRINT_RAIL__?.holds(q.view,s)||now()<blocked||transition?.edge!=null||transition?.cover!=null||s.surfaceBusy||s.paused||s.audioEnding||s.userScrolling||
   Number(s.manualHoldPage)===q.p&&now()<Number(s.manualHoldUntil)||q.a?.paused||q.a?.seeking||q.a?.ended;
 }
 function protect(q,t,rows,word){
  rail=null;
  if(w.__BASAIR_P376_PRINT__?.scope(q.view,q.s)){release();return;}
  if(t.kind!=='ayah'||q.s.mode!=='audio'||userHold(q)||!rows.length){release();return;}
  const viewport=rect(q.view);if(!viewport)return;
  const heights=rows.map(b=>b.height).filter(n=>n>3).sort((a,b)=>a-b);
  const line=clamp(heights[Math.floor(heights.length/2)]||18,12,viewport.height*.15);
  const pad=Math.min(line*2,viewport.height*.27);
  const first=rows[0],end=rows.at(-1);
  if(end.bottom-first.top>viewport.height-pad-12&&!Number.isFinite(t.f)){release();return}
  // When the verse exceeds the viewport, follow its current line, not an impossible full box.
  const step=Number.isFinite(t.f)?clamp(Math.floor(t.f*rows.length),0,rows.length-1):0;
  const anchor=end.bottom-first.top<=viewport.height-pad-12?first.top:word?.b.top??rows[step].top;
  const y=q.view.scrollTop,api=w.__BASAIR_P387_READING_LINE__;
  const verified=q.s.exactAyahAudio?+q.s.exactAyahPage===q.p&&+q.s.exactAyahSurah===+t.s&&+q.s.exactAyah===+t.a:
    (()=>{const a=w.__BASAIR_P259_CLOCK__?.target(q.s,q.a);return !a?.gap&&+a?.page===q.p&&+a.s===+t.s&&+a.a===+t.a})();
  if(q.digital&&mode==='word'&&w.__BASAIR_P350_CUE__?.ownsVisualRail?.(q.view,q.s)){release();return}
  const shared=verified&&api?.policy({current:y,wanted:y,viewport,header:api.sticky(q.view,viewport,rows[0]),lines:rows,mark:stamp(t.s,t.a)});
  const ceiling=shared?.ceiling??Math.max(0,Math.floor(y+anchor-viewport.top-q.view.clientTop-pad));
  rail={view:q.view,s:q.s,p:q.p,g:q.s.generation,ceiling,pad,stamp:stamp(t.s,t.a),expires:now()+145};
  establish(q);
  // Native movement remains authoritative. Only recover a small, measured overshoot.
  const miss=y-ceiling;
  const k=q.p+':'+stamp(t.s,t.a);
  if(recovery?.view!==q.view||recovery.g!==q.s.generation||recovery.key!==k)recovery={key:k,g:q.s.generation,view:q.view,left:10};
  if(!shared&&miss>1&&miss<=Math.min(128,pad+line*2)&&recovery.left>0){
   q.view.scrollTop=y-Math.min(miss,8);stats.recoveries++;recovery.left--
  }
 }
 function cap(view,wanted){
  const q=rail,s=w.__BASAIR_B345_SEQUENCE__?.state;
  if(!q||view!==q.view||s!==q.s||!s?.running||s.generation!==q.g||Number(s.page)!==q.p||
   q.expires<now()||now()<blocked||s.surfaceBusy||s.audioEnding||s.paused||s.userScrolling||d.hidden)return wanted;
  const y=view.scrollTop;
  if(!Number.isFinite(wanted)||wanted<=y)return wanted;
  const z=Math.min(wanted,Math.max(y,q.ceiling));if(z<wanted)stats.protected++;return z
 }
 function tick(){
  try{
   mount();
   const q=context();
   if(!q){clear();status='idle';return}
   // The new edition has one paint controller over its verified exact hits.
   // Keep this controller in charge of the other editions and digital words.
   if(!q.digital&&q.reader.hasAttribute('data-p362-print-shade')){clear();status='new-print-owned';return}
   if(q.s.mode==='audio'&&(q.s.audioEnding||q.a?.seeking||q.a?.readyState<2)){
    rail=null;release();if(display?.card!==q.card)clear();return
   }
   const t=target(q);
   if(t?.gap){clear();status='recorded-gap';return}
   if(!t){w.__BASAIR_P318_COLOR_AYAH__?.remove();rail=null;if(display?.card!==q.card)clear();status='unavailable';return}
   const {rows,words}=measure(q,t);
   if(!rows.length&&q.ed==='tajwid'){
    paint(q,t,[],null);
    rail=null;release();
    const shown=w.__BASAIR_P318_COLOR_AYAH__?.ribbon(q,t);
    status=shown?'identified-ayah-ribbon':'no-geometry';
    return;
   }
   if(!rows.length){rail=null;if(display?.card!==q.card||!last.startsWith('['+q.p+','+t.s+','+t.a+','))clear();status='no-geometry';return}
   const word=q.digital&&mode==='word'&&t.kind==='ayah'?wordAt(words,t.f):null;
   paint(q,t,rows,word);protect(q,t,rows,word);
   w.__BASAIR_P318_COLOR_AYAH__?.remove();
   status=word?'estimated-word':t.kind==='ayah'?'timed-ayah':'guide-ayah'
  }catch(e){clear();stats.errors++;status=String(e?.message||e).slice(0,120)}
 }
 function run(){tick();timer=w.setTimeout(run,w.__BASAIR_B345_SEQUENCE__?.state?.running?72:500)}
 for(const type of ['pointerdown','touchmove','wheel','keydown'])d.addEventListener(type,e=>{
  if(!e.target?.closest?.('#mushafReader'))return;
  if(type==='keydown'&&!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(e.key))return;
  if(type==='pointerdown'&&e.target.closest('button,a,select,input')&&!e.target.closest('.ayahHit,.quranWord'))return;
  blocked=now()+(type==='pointerdown'?450:900);rail=null;release()
 },{capture:true,passive:true});
 for(const type of ['playing','seeked','pause','ended'])d.addEventListener(type,e=>{if(e.target===E('tilawaAudio'))tick()},true);
 d.addEventListener('visibilitychange',()=>{if(d.hidden)clear();else tick()});
 w.addEventListener('pagehide',()=>{w.clearTimeout(timer);clear()});w.addEventListener('pageshow',e=>{if(e.persisted){w.clearTimeout(timer);run()}});
 w.__BASAIR_P316_SHADE__=Object.freeze({change,cap,status:()=>({mode:d.body?.classList.contains('stableDigital')?mode:'ayah',status,active:!!display,p:rail?.p,view:rail?.view.id,leased:!!lease,pad:rail?.pad,ceiling:rail?.ceiling,...stats})});
 colors();run();
})(window,document);
