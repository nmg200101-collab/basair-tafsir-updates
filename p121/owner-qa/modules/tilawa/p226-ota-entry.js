/* P226 optional OTA entry; never starts or replaces the active native reader. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P226_OTA_ENTRY__)return;
 let timer=null,attempts=0,installed=false,stopped=false;
 function stop(){if(timer!==null)w.clearInterval(timer);timer=null}
 function attempt(){
  if(stopped)return false;
  const api=w.__BASAIR_P226_READER__;
  if(api&&typeof api.install==='function'&&d.getElementById('v140FontPane')){
   installed=api.install()===true;if(installed){stop();return true}
  }
  if(++attempts>=120)stop();
  return false
 }
 function start(){if(stopped||installed||timer!==null)return false;if(!attempt())timer=w.setInterval(attempt,250);return true}
 function dispose(){stopped=true;stop();w.__BASAIR_P226_READER__?.uninstall();installed=false}
 w.__BASAIR_P226_OTA_ENTRY__=Object.freeze({start,dispose,status:()=>({installed,attempts,stopped})});
 w.addEventListener('pagehide',dispose,{once:true});start();
})(window,document);
