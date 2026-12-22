/* QA: mirror actual reader session in the spread. Never own audio, clocks or automatic canonical page jumps. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P415_LANDSCAPE_FOLLOW__)return;
 const E=id=>d.getElementById(id),N=(x,min,max)=>Number.isInteger(+x)&&+x>=min&&+x<=max?+x:0;
 const evidence=()=>w.__BASAIR_P416_VERIFIED_INK__;
 const ctl=()=>w.__BASAIR_B345_SEQUENCE__,color=()=>w.__BASAIR_P212_TAJWID_STATIC_FOLLOW__;
 let marked=null,ink=null,stamp='',last=null;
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
 #basairP412Spread .quranWord[data-p415-ayah]{color:inherit;background:#abd7b47a;border-radius:.2em}
 #basairP412Spread .quranWord[data-p415-word]{color:inherit;background:#f9dfa9;border-radius:.2em}
 #basairP412Spread .p415-print-ink{position:absolute;pointer-events:none;z-index:2;overflow:hidden}
 #basairP412Spread .p415-print-ink i{position:absolute;background:#78b79465;border-radius:3px}
 #basairP412Spread :is(#p415FollowPause,#p415FollowStop,#p415FollowReturn){font-size:clamp(9px,1.7vw,13px);max-width:130px}
 `;(d.head||d.documentElement).append(css);
 function shadeOff(){
  const m=w.__BASAIR_P316_SHADE__?.status?.()?.mode;
  return m==='off'||['data-bq916-shade','data-bq945-shade'].some(k=>d.documentElement.getAttribute(k)==='off');
 }
 function verse(s,a,p,word=0){
  if(!(N(s,1,114)&&N(a,1,286)))return null;
  let g;try{g=w.globalFor(s,a)}catch(_){}
  const range=w.BASAIR_PAGE_RANGES?.[p-1];
  if(range&&Number(g)>0&&(+g<+range[0]||+g>+range[1]))return null;
  return {s:+s,a:+a,word:N(word,1,286)};
 }
 function rootFor(p){
  const r=E('mushafReader');
  return r?.querySelector('#b345NormalStack [data-b345-page="'+p+'"],#b274LargeTextHost .b345ZoomPage[data-b345-page="'+p+'"],#printEditionViewport .localPageStage:has(>img[data-mushaf-page="'+p+'"])');
 }
 function digitTarget(q){
  const r=E('mushafReader'),s=q.s,p=q.page,h=rootFor(p);
  if(q.mode==='silent'){
   const v=w.__BASAIR_P399_DIGITAL_INK__?.silentCue(r,s),n=v?.word||v?.line;
   if(n?.isConnected)return verse(n.dataset.s,n.dataset.selectayah,p,n.dataset.wordpos);
  }else{
   const layer=h?.querySelector('[data-active-verse]');
   const v=/^(\d+):(\d+):(\d+)$/.exec(layer?.dataset.activeVerse||'');
   if(v&&+v[1]===p)return verse(v[2],v[3],p,layer.querySelector('[data-word]')?.dataset.word);
   if(s.exactAyahAudio&&+s.exactAyahPage===p)return verse(s.exactAyahSurah,s.exactAyah,p);
   const proven=evidence()?.sample(q);if(proven)return verse(proven.s,proven.a,p);
   if(+s.audioPage===p&&!s.audioEnding){
    const a=E('tilawaAudio');
    const t=w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample({s,a,p})||w.__BASAIR_P259_CLOCK__?.target(s,a)||w.__BASAIR_P400_ALAFASY__?.target(s,a,p);
    if(t&&!t.gap&&(t.page==null||+t.page===p))return verse(t.s,t.a,p);
   }
  }
  return null;
 }
 function nativePrint(q,kind){
  const {s,page:p}=q,c=rootFor(p);if(!c||q.type!=='native'||kind==='tajwid')return null;
  const ref=kind.startsWith('new-original:')?c.querySelector('.p228V4NativeSurface,.p234VerifiedPage:not(.p234VerifiedTrim)'):c.querySelector(':scope>.r33PrintImage,img[data-mushaf-page="'+p+'"],img[data-p234-page="'+p+'"]:not(.p234VerifiedTrim)');
  if(!ref?.naturalWidth)return null;
  let pick;
  if(kind.startsWith('new-original:'))pick=w.__BASAIR_P360_NEW_PRINT_SHADE__?.target(s,E('tilawaAudio'),p,c);
  if(!pick)pick=evidence()?.sample(q);
  if(!pick&&s.exactAyahAudio&&+s.exactAyahPage===p)pick={s:s.exactAyahSurah,a:s.exactAyah};
  if(!pick&&q.mode==='audio'&&+s.audioPage===p&&!s.audioEnding){
   const a=E('tilawaAudio');pick=w.__BASAIR_P320_SPECIAL_FOLLOW__?.sample({s,a,p})||w.__BASAIR_P259_CLOCK__?.target(s,a)||w.__BASAIR_P400_ALAFASY__?.target(s,a,p);
  }
  if(!pick&&(q.mode==='silent'||!s.audioEnding&&+s.audioPage===p)){
   const selection=c.querySelector('.ayahHit.b441FollowHit[data-s][data-selectayah],.ayahHit.bq972-shade-hold[data-s][data-selectayah]');
   if(selection)pick={s:selection.dataset.s,a:selection.dataset.selectayah,guide:true};
  }
  if(!pick||pick.gap||pick.page!=null&&+pick.page!==p)return null;
  const v=verse(pick.s,pick.a,p);if(!v)return null;
  const boxes=[...c.querySelectorAll('.ayahHit[data-s="'+v.s+'"][data-selectayah="'+v.a+'"],.p228ExactAyahHit[data-s="'+v.s+'"][data-selectayah="'+v.a+'"]')];
  if(!boxes.length)return null;
  const bounds=ref.getBoundingClientRect();
  if(bounds.width<40||bounds.height<40)return null;
  const rects=boxes.map(n=>n.getBoundingClientRect()).map(x=>[x.left-bounds.left,x.top-bounds.top,x.width,x.height])
    .filter(([x,y,a,b])=>a>1&&b>1&&x>=-2&&y>=-2&&x+a<=bounds.width+2&&y+b<=bounds.height+2)
    .map(([x,y,a,b])=>[100*x/bounds.width,100*y/bounds.height,100*a/bounds.width,100*b/bounds.height]);
  if(!rects.length)return null;
  return {...v,guide:!!pick.guide,rects,ratio:ref.naturalWidth/ref.naturalHeight};
 }
 function clearInk(){
  if(marked){for(const x of marked.querySelectorAll('[data-p415-ayah],[data-p415-word]')){x.removeAttribute('data-p415-ayah');x.removeAttribute('data-p415-word')}}
  ink?.remove();ink=null;stamp='';
 }
 function paint(book,kind,browse){
  const q=session(),leaf=q&&!browse&&book.querySelector(':scope>.p412-leaf[data-page="'+q.page+'"]');
  if(leaf!==marked){clearInk();marked?.removeAttribute('data-p415-active');marked=leaf||null;}
  if(!leaf){last=null;return}
  marked.setAttribute('data-p415-active','');
  if(shadeOff()){clearInk();last=null;return}
  const digital=kind.startsWith('digital:'),colored=kind==='tajwid';
  const v=colored?evidence()?.colorRect(leaf.querySelector('img'),q.page,
   q.mode==='audio'?evidence()?.sample(q):evidence()?.silentColor(q.page,q.s.progress)):
   digital?digitTarget(q):nativePrint(q,kind);
  const label=E('basairP412Spread')?.querySelector('.p412-live');
  const readyMedia=E(q.type==='colored'?'p212DedicatedPageAudio':'tilawaAudio');
  const suffix=v?' · '+(v.guide?'متابعة عند الآية ':'الآية ')+new Intl.NumberFormat('ar').format(v.a):
   (q.mode==='audio'&&readyMedia?.currentTime>1.3?' · التظليل التفصيلي غير متاح هنا':'');
  const txt='صفحة '+new Intl.NumberFormat('ar').format(q.page)+suffix;
  if(label&&label.textContent!==txt)label.textContent=txt;
  if(!v){if(q.paused&&last?.page===q.page)return;clearInk();last=null;return}
  const m=w.__BASAIR_P316_SHADE__?.status?.()?.mode,word=digital&&m==='word'?v.word:0;
  const key=q.key+':'+q.page+':'+v.s+':'+v.a+':'+word;
  if(digital){
   if(key===stamp)return;
   clearInk();stamp=key;last={page:q.page,verse:v};
   for(const n of leaf.querySelectorAll('.quranWord[data-s="'+v.s+'"][data-selectayah="'+v.a+'"]')){
    n.setAttribute('data-p415-ayah','');if(word&&+n.dataset.wordpos===word)n.setAttribute('data-p415-word','');
   }
   return;
  }
  const img=leaf.querySelector('img'),dest=img?.getBoundingClientRect(),b=leaf.getBoundingClientRect();
  if(!img?.naturalWidth||!dest?.width||Math.abs(img.naturalWidth/img.naturalHeight-v.ratio)>.017){clearInk();last=null;return}
  const r=img.naturalWidth/img.naturalHeight,ww=Math.min(dest.width,dest.height*r),hh=ww/r;
  const loc=[dest.left-b.left+(dest.width-ww)/2,dest.top-b.top+(dest.height-hh)/2,ww,hh].map(n=>Math.round(n*10)/10);
  const next=key+'|'+loc.join(',')+'|'+JSON.stringify(v.rects);if(next===stamp)return;
  clearInk();stamp=next;last={page:q.page,verse:v};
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
 });
 w.__BASAIR_P415_LANDSCAPE_FOLLOW__=Object.freeze({session,paint,
  pause:()=>{const x=session();if(x?.type==='colored')x.owner.pause();else if(x)E('sequenceMiniPause')?.click()},
  stop:()=>session()?.owner.stop?.('landscape-user-stop'),
  status:()=>({marked:+marked?.dataset?.page||0,ayah:last?.verse?.a||0,hasInk:!!ink||!!marked?.querySelector('[data-p415-ayah]')})
 });
})(window,document);
