/* P439: global in-app appearance controls and ordinary UI selection guard.
 * Existing native short-tap toggleNight()/basair:dark remains authoritative.
 * No Android system brightness bridge, no native Back interception. */
((w,d)=>{'use strict';if(w.__BASAIR_P437_BRIGHTNESS__)return;
 const E=id=>d.getElementById(id),key='basair:appearance:p439-brightness',previous='basair:tafsir:p437-brightness';
 const nightSelector='#bqStandaloneHome [data-bq="theme"],#bqP26Theme,#basairTafsirB231Night,#theme,#dockNight,#moreNight,#v110MoreNight,#v194T4Night,#h14HubNight';
 const element=n=>n?.nodeType===1?n:n?.parentElement;
 const night=n=>element(n)?.closest?.(nightSelector)||null;
 const active=()=>!!d.body;
 const clamp=x=>Number.isFinite(+x)?Math.round(Math.max(40,Math.min(100,+x))):100;
 let level=100,timer=0,press=null,suppress=null,dialog=null,shade=null,bodyObserver=null,themeObserver=null,scheduled=false;
 try{const s=localStorage.getItem(key)??localStorage.getItem(previous);if(s!==null)level=clamp(s)}catch(_){}
 function editable(n){
  const el=element(n);if(!el)return false;
  if(el.isContentEditable)return true;
  const input=el.closest?.('input,textarea');
  if(!input||input.disabled)return false;
  return input.tagName==='TEXTAREA'||['text','search','email','tel','url','password','number'].includes(input.type)
 }
 // Prevent only the default browser behavior, never the application's handlers.
 // Keep ordinary input and contenteditable editing/select/copy menus intact.
 function suppressDefault(e){if(!editable(e.target))e.preventDefault()}
 function clearOrdinarySelection(){
  const s=w.getSelection?.();if(!s||s.isCollapsed||!s.rangeCount)return;
  if(editable(d.activeElement)||editable(s.anchorNode)||editable(s.focusNode))return;
  try{s.removeAllRanges()}catch(_){}
 }
 function apply(v,save=true){
  level=clamp(v);if(!d.body)return level;
  if(!shade){shade=d.createElement('div');shade.id='p437BrightnessShade';shade.setAttribute('aria-hidden','true');d.body.append(shade)}
  shade.style.opacity=String((100-level)/100);shade.dataset.p437Active=level<100?'1':'0';
  if(dialog){E('p437BrightRange').value=level;E('p437BrightValue').textContent=level+'%'}
  if(save)try{localStorage.setItem(key,String(level));localStorage.setItem(previous,String(level))}catch(_){}
  return level
 }
 function emit(){w.dispatchEvent(new Event('basair:p437-brightness-change'))}
 function close(){
  if(!dialog||dialog.hidden)return false;dialog.hidden=true;
  if(dialog.contains(d.activeElement))d.activeElement.blur?.();
  emit();return true
 }
 function open(){
  if(!active())return false;
  if(!dialog){
   dialog=d.createElement('section');dialog.id='p437Brightness';dialog.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','p437BrightTitle');
   dialog.innerHTML='<div class="p437BrightBox"><header><strong id="p437BrightTitle">إضاءة التطبيق</strong><button type="button" data-p437-bright-close>تم</button></header><label for="p437BrightRange">سطوع العرض <output id="p437BrightValue"></output></label><input type="range" id="p437BrightRange" min="40" max="100" step="5" aria-label="سطوع عرض التطبيق"><small>تُحفظ الإضاءة في جميع أقسام التطبيق. لا تغيّر سطوع الهاتف؛ 100% يعيد السطوع الأصلي.</small><button type="button" data-p437-bright-reset>استعادة الإضاءة الافتراضية</button></div>';
   dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('[data-p437-bright-close]'))close();if(e.target.closest('[data-p437-bright-reset]'))apply(100)});
   dialog.addEventListener('input',e=>{if(e.target.id==='p437BrightRange')apply(e.target.value)});
   d.body.append(dialog)
  }
  dialog.hidden=false;apply(level,false);clearOrdinarySelection();emit();E('p437BrightRange').focus({preventScroll:true});return true
 }
 function clear(){clearTimeout(timer);timer=0;press=null}
 function down(e){
  const b=night(e.target);if(!active()||!b||b.disabled||e.button>0)return;
  clear();suppress=null;press={id:e.pointerId,x:e.clientX,y:e.clientY,b};
  timer=setTimeout(()=>{if(press&&press.b.isConnected){suppress={b:press.b,until:Date.now()+1800};open();clear()}},590)
 }
 function move(e){if(press&&e.pointerId===press.id&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)clear()}
 function up(e){if(press&&e.pointerId===press.id)clear()}
 function click(e){
  // Short tap remains native, including the existing programmatic #theme delegation.
  const b=night(e.target);
  if(b&&suppress?.b===b&&Date.now()<suppress.until){e.preventDefault();e.stopImmediatePropagation();suppress=null}
 }
 function context(e){
  if(editable(e.target))return;
  e.preventDefault();
  const b=night(e.target);
  if(b&&active()&&!b.disabled){
   // Contextmenu may precede the timer on Android; do not open twice or toggle on release.
   clear();suppress={b,until:Date.now()+1800};open();e.stopImmediatePropagation()
  }
 }
 function sync(){
  scheduled=false;if(!d.body)return;
  const dark=d.body.classList.contains('dark')||d.body.classList.contains('night');
  for(const b of d.querySelectorAll(nightSelector)){
   if(b.dataset.p437Brightness!=='1'){b.dataset.p437Brightness='1';b.title='الوضع الليلي؛ اضغط مطولاً لإعداد الإضاءة';b.setAttribute('aria-haspopup','dialog')}
   const state=String(dark);if(b.getAttribute('aria-pressed')!==state)b.setAttribute('aria-pressed',state);
   if(b.id==='basairTafsirB231Night'){
    const icon=b.querySelector('span'),label=b.querySelector('small');
    const i=dark?'☀':'◐',l=dark?'نهاري':'ليلي',a=dark?'التبديل إلى الوضع النهاري':'التبديل إلى الوضع الليلي';
    if(icon&&icon.textContent!==i)icon.textContent=i;if(label&&label.textContent!==l)label.textContent=l;
    if(b.getAttribute('aria-label')!==a)b.setAttribute('aria-label',a)
   }
  }
 }
 function schedule(){if(scheduled)return;scheduled=true;w.requestAnimationFrame(sync)}
 function init(){
  apply(level,false);sync();
  themeObserver=new MutationObserver(schedule);themeObserver.observe(d.body,{attributes:true,attributeFilter:['class']});
  bodyObserver=new MutationObserver(rs=>{if(rs.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.(nightSelector)||n.querySelector?.(nightSelector)))))schedule()});
  bodyObserver.observe(d.body,{childList:true,subtree:true});
 }
 w.addEventListener('pointerdown',down,true);w.addEventListener('pointermove',move,true);w.addEventListener('pointerup',up,true);w.addEventListener('pointercancel',up,true);
 w.addEventListener('click',click,true);w.addEventListener('contextmenu',context,true);d.addEventListener('selectstart',suppressDefault,true);d.addEventListener('selectionchange',clearOrdinarySelection);
 w.addEventListener('pagehide',()=>{clear();themeObserver?.disconnect();bodyObserver?.disconnect()});
 w.__BASAIR_P437_BRIGHTNESS__=Object.freeze({open,close,apply,status:()=>({level,active:active(),open:!!dialog&&!dialog.hidden,scope:'application',night:!!d.body&&(d.body.classList.contains('dark')||d.body.classList.contains('night'))})});
 if(d.body)init();else d.addEventListener('DOMContentLoaded',init,{once:true});
})(window,document);
