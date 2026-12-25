/* P437: application-only Tafsir visual luminance, independent from Tilawa or
 * Android system brightness. Keep the original Night tap handler unchanged. */
((w,d)=>{'use strict';if(w.__BASAIR_P437_BRIGHTNESS__)return;
 const key='basair:tafsir:p437-brightness',E=id=>d.getElementById(id),night=e=>e?.closest?.('#basairTafsirB231Night'),active=()=>['tafsirReader','tafsirIndex'].some(id=>E(id)?.classList.contains('active'))||!!E('p436ExpandedReader')&&!E('p436ExpandedReader').hidden&&getComputedStyle(E('p436ExpandedReader')).display!=='none';
 const clamp=x=>Number.isFinite(+x)?Math.round(Math.max(40,Math.min(100,+x))):100;
 let level=100,hold=0,press=null,ignoreUntil=0,dialog=null,shade=null,observer=null;
 try{let s=localStorage.getItem(key);if(s!==null)level=clamp(s)}catch(_){}
 function apply(v,save=true){level=clamp(v);if(!shade){shade=d.createElement('div');shade.id='p437BrightnessShade';shade.setAttribute('aria-hidden','true');d.body.append(shade)}
 shade.style.opacity=String((100-level)/100);shade.dataset.p437Active=active()&&level<100?'1':'0';
 if(dialog){E('p437BrightRange').value=level;E('p437BrightValue').textContent=level+'%'}
 if(save)try{localStorage.setItem(key,String(level))}catch(_){}return level}
 function close(){if(!dialog||dialog.hidden)return false;dialog.hidden=true;w.dispatchEvent(new Event('basair:p437-brightness-change'));return true}
 function open(){if(!active())return false;if(!dialog){dialog=d.createElement('section');dialog.id='p437Brightness';dialog.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','p437BrightTitle');dialog.innerHTML='<div class="p437BrightBox"><header><strong id="p437BrightTitle">إضاءة القراءة</strong><button type="button" data-p437-bright-close>تم</button></header><label for="p437BrightRange">سطوع العرض <output id="p437BrightValue"></output></label><input type="range" id="p437BrightRange" min="40" max="100" step="5" aria-label="سطوع عرض التفسير"><small>تعديل الإضاءة داخل قسم التفسير فقط، دون تغيير سطوع الهاتف.</small><button type="button" data-p437-bright-reset>استعادة الإضاءة الافتراضية</button></div>';
 dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('[data-p437-bright-close]'))close();if(e.target.closest('[data-p437-bright-reset]'))apply(100)});dialog.addEventListener('input',e=>{if(e.target.id==='p437BrightRange')apply(e.target.value)});d.body.append(dialog)}
 dialog.hidden=false;apply(level,false);w.dispatchEvent(new Event('basair:p437-brightness-change'));E('p437BrightRange').focus({preventScroll:true});return true}
 function clear(){clearTimeout(hold);hold=0;press=null}
 function down(e){if(!active()||!night(e.target)||e.button>0)return;clear();press={id:e.pointerId,x:e.clientX,y:e.clientY};hold=setTimeout(()=>{if(press){ignoreUntil=Date.now()+1000;open();clear()}},590)}
 function move(e){if(press&&e.pointerId===press.id&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)clear()}
 function up(e){if(press&&e.pointerId===press.id)clear()}
 function click(e){if(night(e.target)&&Date.now()<ignoreUntil){e.preventDefault();e.stopImmediatePropagation();ignoreUntil=0}}
 function ctx(e){if(active()&&night(e.target)){e.preventDefault();e.stopImmediatePropagation();clear();ignoreUntil=Date.now()+1000;open()}}
 function sync(){let b=E('basairTafsirB231Night');if(b&&b.dataset.p437Brightness!=='1'){b.dataset.p437Brightness='1';b.title='الوضع الليلي؛ اضغط مطولاً لإعداد الإضاءة';b.setAttribute('aria-haspopup','dialog')}if(!active())close();apply(level,false)}
 function init(){sync();for(let id of ['tafsirReader','tafsirIndex']){let n=E(id);if(n){let o=new MutationObserver(sync);o.observe(n,{attributes:true,attributeFilter:['class']})}}observer=new MutationObserver(rs=>{if(rs.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.id==='basairTafsirB231TopActions'||n.id==='p436ExpandedReader'||n.querySelector?.('#basairTafsirB231Night')))))sync()});observer.observe(d.body,{childList:true,subtree:true})}
 w.addEventListener('pointerdown',down,true);w.addEventListener('pointermove',move,true);w.addEventListener('pointerup',up,true);w.addEventListener('pointercancel',up,true);w.addEventListener('click',click,true);w.addEventListener('contextmenu',ctx,true);w.addEventListener('basair:p436-source-change',sync);w.addEventListener('pagehide',()=>{clear();observer?.disconnect()});
 w.__BASAIR_P437_BRIGHTNESS__=Object.freeze({open,close,apply,status:()=>({level,active:active(),open:!!dialog&&!dialog.hidden})});if(d.body)init();else d.addEventListener('DOMContentLoaded',init,{once:true});
})(window,document);
