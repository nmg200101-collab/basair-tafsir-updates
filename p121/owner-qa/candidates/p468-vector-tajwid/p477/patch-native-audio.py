"""Build-only transformation of pinned V721 B345. Never modify signed APK in place."""
from pathlib import Path
import hashlib,sys
def sha(x):return hashlib.sha256(x).hexdigest()
src=Path(sys.argv[1]);out=Path(sys.argv[2]);b=src.read_bytes()
PIN='74710c7a72c8270ea77b2016b5bbec206c8f76f4c3444a380c3ec1891912dbe5'
assert sha(b)==PIN, 'unexpected original B345 source'
s=b.decode()
def once(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new,1)
once("var selectedPrintStart=mode==='audio'", """/* P477 candidate: one-shot verified vector ayah start. Do not prime
       an earlier page recording before the selected ayah. */
    var p477 = w.__BASAIR_P477_NATIVE_INTENT__?.consume?.(mode)||null;
    if(p477){
      var p477Page=resolveVisiblePage(detectScaleMode()), rp=b107Preference();
      if(p477.page!==p477Page||b107PageFor(p477.s,p477.a)!==p477Page||
         (p477.exact&&(!b107CanExact()||rp.mode!=='page'||rp.count!==1||rp.infinite||!exactAyahUrls(p477.s,p477.a).length))){
        toastx('تعذر مطابقة موضع بدء التلاوة');return false;
      }
      // A normal page start must actually begin at the declared ayah.
      if(!p477.exact){
        var p477g=Number(w.globalFor(p477.s,p477.a));
        if(p477g!==Number(w.BASAIR_PAGE_RANGES?.[p477Page-1]?.[0]))return false;
      }
      if(w.__BASAIR_P377_START__?.clear)w.__BASAIR_P377_START__.clear();
    }
    var selectedPrintStart=!p477&&mode==='audio'""")
# Begin must check again after stopping/resetting, never start from wrong page
once("if(selectedPrintStart?.p===state.page&&state.printEditionAtStart==='original'){", """if(p477&&p477.page!==state.page){stop('p477-page-mismatch');return false;}
    if(p477?.exact){
      if(!attachAudioHandlers()||!startExactAyahAudio(p477.s,p477.a,state.page,0)){
        stop('p477-exact-source-unavailable');return false;
      }
      normalGestureAudio=Promise.resolve(true);
    }
    else if(selectedPrintStart?.p===state.page&&state.printEditionAtStart==='original'){""")
# Marker in QA build only. Existing controller and public production API untouched.
once("w.__BASAIR_B345_SEQUENCE__ = controller;", "w.__BASAIR_B345_SEQUENCE__ = controller;\n  w.__BASAIR_P477_NATIVE_READY__=true;")
out.write_text(s);print('source',sha(b),'candidate',sha(out.read_bytes()))
