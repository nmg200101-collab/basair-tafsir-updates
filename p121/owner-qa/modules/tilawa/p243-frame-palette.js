/* BASAIR P243: display-only color for the new original edition.
 * No mutation of the approved raster, sources, word maps, playback or reading position. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P243_FRAME_PALETTE__)return;
 const ID='p243FrameColor', PANEL='p243FramePalette', FILTER='basairP243OnlyEmerald',
  KEY='basair:p243:frame-color:v1', NS='http://www.w3.org/2000/svg';
 const choices=[
  ['original','الأخضر الأصلي','#07613b'],['#167d55','زمردي'],['#0d796b','فيروزي'],['#466c35','زيتوني'],
  ['#245c9f','أزرق ملكي'],['#203962','كحلي'],['#386c80','أزرق سماوي'],['#514488','نيلي'],
  ['#6c477f','بنفسجي'],['#8d375c','توتي'],['#8b263e','خمري'],['#a74336','قرميدي'],
  ['#79503a','بني'],['#a26a37','نحاسي'],['#8c6d31','عسلي'],['#535e66','رمادي'],
  ['#253536','فحمي'],['#326052','أخضر داكن'],['#a36a75','وردي ترابي'],['#536382','أزرق رمادي']
 ];
 const format=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():null;
 const E=id=>d.getElementById(id);
 function load(){try{return format(w.localStorage.getItem(KEY))||'original'}catch(_){return 'original'}}
 let current=load(),open=false,queued=0,legacySynced=false,button,panel,label,picker,hex,swatches;
 const style=d.createElement('style');
 style.textContent=`
 #v14PrintQuick #p228Palette{display:none!important}
 #mushafReader[data-p228-skin][data-p243-custom] :is(.localPageStage,.continuousImagePage,.r33PrintShell,.p248PageHandoff){
  --p233-frame-filter:url(#${FILTER});--p233-frame-visibility:visible
 }
 #${ID}{display:flex!important;align-items:center;justify-content:center;gap:.4em;min-height:44px;min-width:0;flex-wrap:wrap}
 #${ID}[disabled]{opacity:.55}
 #${ID} .p243Chip{display:inline-block;width:14px;height:14px;border-radius:50%;border:1px solid currentColor;flex:none}
 #v14PrintQuick #${PANEL}[hidden]{display:none!important}
 #v14PrintQuick #${PANEL}{display:block;box-sizing:border-box;max-width:100%;min-width:0;padding:9px 5px;direction:rtl}
 #${PANEL} p{margin:0 0 7px;font-size:.83em}
 #${PANEL} .p243Grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
 #${PANEL} button.p243Swatch{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:50px;min-width:0;padding:3px 1px;font:inherit;font-size:.72em;line-height:1.12;white-space:normal;text-align:center;overflow-wrap:anywhere;border:1px solid currentColor;border-radius:8px;background:transparent;color:inherit}
 #${PANEL} .p243Swatch[aria-pressed=true]{box-shadow:inset 0 0 0 2px #bb9250;font-weight:800}
 #${PANEL} .p243Sample{display:block;width:72%;height:16px;border:1px solid #ba9861;border-radius:4px;box-shadow:inset 0 0 0 2px #ead39a}
 #${PANEL} .p243Custom{margin-top:10px;display:flex;gap:6px;align-items:flex-end;flex-wrap:wrap}
 #${PANEL} .p243Custom label{font-size:.84em;display:flex;flex-direction:column;gap:4px;min-width:0}
 #${PANEL} input{box-sizing:border-box;height:44px;min-width:44px;font:inherit}
 #${PANEL} input[type=color]{width:54px;padding:2px}
 #${PANEL} input[type=text]{direction:ltr;width:88px}
 #${PANEL} .p243Reset{font:inherit;min-height:44px;padding:4px 8px;color:inherit;background:transparent;border:1px solid currentColor;border-radius:7px}
 `;
 (d.head||d.documentElement).append(style);
 // A real monochrome alpha mask retains only green-dominant pixels. Overlay a tint that
 // preserves lighting, then composite over the original. Gold, ivory, and ink keep their pixels.
 function svg(tag,attrs){
  const el=d.createElementNS(NS,tag);
  for(const [k,v] of Object.entries(attrs||{}))el.setAttribute(k,v);
  return el
 }
 const box=svg('svg',{width:'0',height:'0','aria-hidden':'true',focusable:'false'});
 box.style.cssText='position:absolute;pointer-events:none;overflow:hidden;';
 const defs=svg('defs'),filter=svg('filter',{id:FILTER,x:'0%',y:'0%',width:'100%',height:'100%','color-interpolation-filters':'sRGB'});
 const mask=svg('feColorMatrix',{in:'SourceGraphic',type:'matrix',result:'emeraldMask',values:'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 5 0 0 -0.14'});
 const tint=svg('feColorMatrix',{in:'SourceGraphic',type:'matrix',result:'tintLight'});
 const clip=svg('feComposite',{in:'tintLight',in2:'emeraldMask',operator:'in',result:'onlyTint'});
 // The underlying verified page supplies all untouched pixels, so the trim outputs tinted ink only.
 filter.append(mask,tint,clip);defs.append(filter);box.append(defs);
 function matrix(hexColor){
  const rgb=(hexColor.match(/[a-f0-9]{2}/gi)||[]).map(x=>parseInt(x,16)/255);
  return rgb.map(c=>{
   const low=c*.28, high=c+(1-c)*.44, slope=(high-low)*1.32;
   return [.24*slope,.63*slope,.13*slope,0,low].map(n=>Number(n.toFixed(5))).join(' ')
  }).join(' ')+' 0 0 0 1 0'
 }
 const hexNow=()=>current==='original'?'#07613b':current;
 function paint(){
  const reader=E('mushafReader');
  if(current!=='original'){const m=matrix(current);if(tint.getAttribute('values')!==m)tint.setAttribute('values',m)}
  if(reader)reader.toggleAttribute('data-p243-custom',reader.hasAttribute('data-p228-skin')&&current!=='original');
  if(!panel)return;
  const named=choices.find(x=>x[0]===current);
  const title=named?.[1]||current.toUpperCase();
  const description='اللون المختار: '+title;
  if(label.textContent!==description)label.textContent=description;
  button.querySelector('.p243Chip').style.backgroundColor=hexNow();
  for(const b of swatches.children)b.setAttribute('aria-pressed',String(b.dataset.p243Choice===current));
  if(picker.value!==hexNow())picker.value=hexNow();
  if(d.activeElement!==hex)hex.value=hexNow().toUpperCase()
 }
 function select(v){
  const color=v==='original'?v:format(v);
  if(!color)return false;
  current=color;
  try{if(color==='original')w.localStorage.removeItem(KEY);else w.localStorage.setItem(KEY,color)}catch(_){}
  paint();return true
 }
 function make(){
  button=d.createElement('button');button.id=ID;button.type='button';
  button.setAttribute('aria-controls',PANEL);button.title='متاح مع الطبعة الأصلية الجديدة';
  const chip=d.createElement('span');chip.className='p243Chip';chip.setAttribute('aria-hidden','true');
  button.append(chip,d.createTextNode('لون البرواز'));
  panel=d.createElement('section');panel.id=PANEL;panel.dir='rtl';panel.hidden=true;panel.setAttribute('aria-label','ألوان البرواز');
  label=d.createElement('p');label.setAttribute('aria-live','polite');panel.append(label);
  swatches=d.createElement('div');swatches.className='p243Grid';
  for(const [value,name,shown] of choices){
   const b=d.createElement('button');b.type='button';b.className='p243Swatch';b.dataset.p243Choice=value;
   const c=d.createElement('span');c.className='p243Sample';c.style.backgroundColor=shown||value;c.setAttribute('aria-hidden','true');
   b.append(c,d.createTextNode(name));
   let pressed=-Infinity;
   b.addEventListener(w.PointerEvent?'pointerdown':'touchstart',()=>{pressed=performance.now()},{passive:true});
   b.addEventListener('click',e=>{
    if(panel.hidden||!open||!E('ayahSideRail')?.classList.contains('open'))return;
    if(e.detail>0&&performance.now()-pressed>900)return;
    pressed=-Infinity;select(value)
   });swatches.append(b)
  }
  panel.append(swatches);
  const custom=d.createElement('div');custom.className='p243Custom';
  const field=(caption,input)=>{const lbl=d.createElement('label');lbl.append(d.createTextNode(caption),input);custom.append(lbl)};
  picker=d.createElement('input');picker.type='color';picker.value=hexNow();field('أي لون',picker);
  hex=d.createElement('input');hex.type='text';hex.maxLength=7;hex.placeholder='#07613B';hex.spellcheck=false;hex.value=hexNow().toUpperCase();field('رمز اللون',hex);
  for(const ev of ['input','change'])picker.addEventListener(ev,()=>select(picker.value));
  hex.addEventListener('input',()=>{const v=hex.value.trim();const ok=select(v.startsWith('#')?v:'#'+v);hex.setAttribute('aria-invalid',String(!ok))});
  hex.addEventListener('blur',()=>{hex.removeAttribute('aria-invalid');hex.value=hexNow().toUpperCase()});
  const reset=d.createElement('button');reset.type='button';reset.className='p243Reset';reset.textContent='استعادة الأخضر';reset.addEventListener('click',()=>select('original'));custom.append(reset);panel.append(custom);
  button.addEventListener('click',()=>{if(button.disabled)return;open=!open;reflectOpen()});
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();open=false;reflectOpen();button.focus()}});
 }
 function reflectOpen(){
  const show=open&&!button.disabled;
  if(panel.hidden===show)panel.hidden=!show;
  const v=String(show);
  if(button.getAttribute('aria-expanded')!==v)button.setAttribute('aria-expanded',v)
 }
 function mount(){
  queued=0;
  const reader=E('mushafReader'),rail=E('v14PrintQuick'),grid=rail?.querySelector('.v14PrintQuickGrid'),edition=E('p228NativeEdition'),
   native=w.__BASAIR_P228_NATIVE__;
  if(!legacySynced&&native){legacySynced=true;if(native.status().palette!=='green')native.color('green')}
  if(!grid||!edition||edition.parentElement!==grid){button?.remove();panel?.remove();return}
  if(!button)make();
  if(!box.isConnected)d.body.append(box);
  if(edition.nextElementSibling!==button)edition.after(button);
  if(grid.nextElementSibling!==panel)grid.after(panel);
  button.disabled=!reader?.hasAttribute('data-p228-skin');
  if(button.disabled||!E('ayahSideRail')?.classList.contains('open'))open=false;
  reflectOpen();paint()
 }
 function queue(){if(!queued)queued=w.requestAnimationFrame(mount)}
 function init(){
  new w.MutationObserver(records=>{
   // Updating our own status label must not start a render loop.
   if(records.some(r=>!(panel?.contains(r.target)||button?.contains(r.target)||box.contains(r.target))))queue();
  }).observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-p228-skin']});
  const side=E('ayahSideRail');if(side)new w.MutationObserver(()=>{if(!side.classList.contains('open')&&open){open=false;reflectOpen()}}).observe(side,{attributes:true,attributeFilter:['class']});
  queue()
 }
 w.__BASAIR_P243_FRAME_PALETTE__=Object.freeze({status:()=>({current,enabled:!!button&&!button.disabled})});
 if(d.body)init();else d.addEventListener('DOMContentLoaded',init,{once:true})
})(window,document);
