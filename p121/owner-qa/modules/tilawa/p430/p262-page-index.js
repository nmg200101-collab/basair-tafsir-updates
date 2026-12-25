/* P314: Lightweight dock index; keeps the native selected-row navigation. */
(function(w,d){
  'use strict';
  if(w.__BASAIR_P180_PAGE_INDEX__)return;
  var SURAH_START = [1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];
  var JUZ_START = [1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
  var sheet,list,search,heading,label,key='',marked=null,raf=0,ready=false,wasOpen=false;
  var metrics={renders:0,reuses:0,allocated:0};
  var nodes=new Map(),items=[],canvas=null,scrollRAF=0,searchRAF=0,step=66,first=-1,last=-1;
  function rowStep(){return w.matchMedia('(min-width:391px)').matches?70:66;}
  function updateWindow(force){
    if(!canvas?.isConnected||!list.classList.contains('pages'))return;
    var nextStep=rowStep();if(nextStep!==step){step=nextStep;force=true;}
    var lo=Math.max(0,Math.floor(list.scrollTop/step)-8),hi=Math.min(items.length,Math.ceil((list.scrollTop+Math.max(300,list.clientHeight))/step)+8);
    if(!force&&lo===first&&hi===last)return;
    first=lo;last=hi;canvas.style.height=(items.length*step-4)+'px';
    var keep=new Set(items.slice(lo,hi));
    for(var [n,node] of nodes)if(!keep.has(n)){node.remove();nodes.delete(n);}
    var at=canvas.firstChild;
    for(var i=lo;i<hi;i++){
      var b=row(items[i]);b.style.cssText='position:absolute!important;inset-inline:0;top:'+(i*step)+'px;height:'+(step-4)+'px!important;min-height:'+(step-4)+'px!important;content-visibility:visible!important';
      b.setAttribute('aria-posinset',String(i+1));b.setAttribute('aria-setsize',String(items.length));
      if(at!==b)canvas.insertBefore(b,at);at=b.nextSibling;
    }
    sync(false);
  }
  function queueWindow(){if(!scrollRAF)scrollRAF=requestAnimationFrame(function(){scrollRAF=0;updateWindow(false)});}

  function el(id){return d.getElementById(id);}
  function readingPage(){var n=Number(el('readerPageInput')?.value);return Number.isInteger(n)&&n>=1&&n<=604?n:1;}
  function num(x){return String(x).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[Number(c)]);}
  function fmt(q){return String(q||'').trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));}
  function group(n,arr){for(var i=arr.length-1;i>=0;i--)if(n>=arr[i])return i+1;return 1;}
  function make(tag,cls,name){var x=d.createElement(tag);if(cls)x.className=cls;if(name!==undefined)x.textContent=name;return x;}
  function row(n){
    if(nodes.has(n))return nodes.get(n);
    var surah=group(n,SURAH_START),juz=group(n,JUZ_START),name=w.LOCAL_QURAN?.[surah-1]?.name||('السورة '+num(surah));
    var b=make('button','p180PageRow p314PageRow');b.type='button';b.dataset.navpage=n;
    b.setAttribute('aria-label','الصفحة '+num(n)+'، سورة '+name+'، الجزء '+num(juz));
    b.append(make('span','p180Juz','الجزء '+num(juz)),make('span','p180Surah','سورة '+name),make('strong','p180Page',num(n)));
    nodes.set(n,b);metrics.allocated++;return b;
  }
  function center(){
    if(!sheet.classList.contains('open')||!list.classList.contains('pages'))return false;
    var i=items.indexOf(readingPage());if(i<0)return false;
    list.scrollTop=Math.max(0,i*step-(list.clientHeight-step)/2);updateWindow(true);return true;
  }
  function sync(scroll){
    var pages=list.classList.contains('pages');
    sheet.classList.toggle('p180-page-active',pages&&sheet.classList.contains('open'));
    heading.hidden=!pages;
    search.placeholder=pages?'ابحث برقم الصفحة — من ١ إلى ٦٠٤':'بحث أو انتقال سريع';
    if(!pages)return;
    var n=readingPage(),next=nodes.get(n);
    if(marked!==next){
      marked?.removeAttribute('aria-current');marked?.classList.remove('p180Current');
      if(next){next.classList.add('p180Current');next.setAttribute('aria-current','page');}
      marked=next;
    }
    var t='أنت الآن في الصفحة '+num(n)+' من ٦٠٤';if(label.textContent!==t)label.textContent=t;
    if(scroll){
      cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){raf=0;center();});
    }
  }
  function render(q){
    var raw=fmt(q),digits=raw.replace(/[^0-9]/g,''),which='p:'+(raw&&!digits?'invalid':digits);
    if(key===which&&list.classList.contains('pages')&&((canvas?.isConnected)||!items.length)){metrics.reuses++;updateWindow(true);sync(false);return;}
    key=which;list.className='navList pages';
    items=[];first=-1;last=-1;marked=null;nodes.clear();
    if(digits||!raw){
      if(digits&&/^[1-9]\d{0,2}$/.test(digits)&&Number(digits)<=604)items.push(Number(digits));
      for(var n=1;n<=604;n++)if((!digits||String(n).includes(digits))&&(!digits||String(n)!==digits))items.push(n);
    }
    if(!items.length){canvas=null;list.replaceChildren(make('div','empty','لا توجد نتيجة.'));}
    else{canvas=make('div','p430IndexWindow');canvas.style.cssText='position:relative;flex:0 0 auto;width:100%;overflow:visible';list.replaceChildren(canvas);}
    step=rowStep();list.scrollTop=0;metrics.renders++;updateWindow(true);sync(!raw);
  }
  function init(){
    if(ready)return true;
    sheet=el('navSheet');list=el('navList');search=el('navSearch');
    var tabs=sheet?.querySelector('.navTabs');
    if(!tabs||!list||!search)return false;
    heading=make('div','p180IndexHeading');heading.id='p180IndexHeading';heading.hidden=true;
    var copy=make('div','p180IndexCopy');label=make('small');copy.append(make('b','','صفحات المصحف الشريف'),label);
    var current=make('button','p180FindCurrent','موضعي الحالي');current.type='button';
    current.onclick=function(){if(!center()){search.value='';render('');}};
    heading.append(copy,current);tabs.after(heading);
    var tab=tabs.querySelector('[data-navtab="surah"]');if(tab?.textContent.trim()==='الفهرس')tab.textContent='السور';
    function ownPageTab(){
      tabs.querySelectorAll('[data-navtab]').forEach(b=>b.classList.toggle('on',b.dataset.navtab==='page'));
      render(search.value);
    }
    function consume(e){e.preventDefault();e.stopImmediatePropagation();}
    // The exact stock reader keeps navTab/renderNavList private. Own rendering
    // of this one tab; the original delegated click still opens the page.
    w.addEventListener('click',function(e){
      if(e.target?.closest?.('#mushafReader.active #dockIndex')){
        consume(e);search.value='';sheet.classList.add('open');ownPageTab();return;
      }
      var tab=e.target?.closest?.('#navSheet.open [data-navtab]');
      if(!tab)return;
      if(tab.dataset.navtab==='page'){consume(e);ownPageTab();}
      else{key='';queueMicrotask(()=>sync(false));}
    },true);
    search.addEventListener('input',function(e){
      if(sheet.classList.contains('open')&&list.classList.contains('pages')){
        e.stopImmediatePropagation();if(!searchRAF)searchRAF=requestAnimationFrame(function(){searchRAF=0;if(list.classList.contains('pages'))render(search.value)});
      }
    },true);
    list.addEventListener('keydown',function(e){var b=e.target?.closest?.('[data-navpage]');if(!b||!canvas?.isConnected)return;
      var i=items.indexOf(+b.dataset.navpage),jump=0;if(i<0)return;
      if(e.key==='ArrowDown')jump=1;else if(e.key==='ArrowUp')jump=-1;else if(e.key==='PageDown')jump=Math.max(1,Math.floor(list.clientHeight/step));else if(e.key==='PageUp')jump=-Math.max(1,Math.floor(list.clientHeight/step));else if(e.key==='Home')jump=-i;else if(e.key==='End')jump=items.length-1-i;else return;
      e.preventDefault();var j=Math.max(0,Math.min(items.length-1,i+jump));if(j*step<list.scrollTop)list.scrollTop=j*step;else if((j+1)*step>list.scrollTop+list.clientHeight)list.scrollTop=(j+1)*step-list.clientHeight;updateWindow(true);nodes.get(items[j])?.focus({preventScroll:true});
    });
    list.addEventListener('scroll',queueWindow,{passive:true});w.addEventListener('resize',()=>updateWindow(true),{passive:true});
    sheet.classList.add('p180-index-ready');
    new MutationObserver(function(){
      var open=sheet.classList.contains('open');
      if(open!==wasOpen){wasOpen=open;if(!open){cancelAnimationFrame(raf);raf=0;}sync(open&&!search.value.trim());}
    }).observe(sheet,{attributes:true,attributeFilter:['class']});
    ready=true;return true;
  }
  init();
  w.__BASAIR_P180_PAGE_INDEX__={version:314,refresh:init,goToCurrent:center,_test:{read:readingPage,surah:n=>group(n,SURAH_START),juz:n=>group(n,JUZ_START),metrics:metrics}};
})(window,document);
