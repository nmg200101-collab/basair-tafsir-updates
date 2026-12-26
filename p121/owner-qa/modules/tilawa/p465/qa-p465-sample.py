from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import hashlib,json,base64,threading
root=Path(__file__).resolve().parent;www=root/'assets/www';sha=lambda b:hashlib.sha256(b).hexdigest()
bundleRaw=(root/'remote'/'bf002904bfbe8ac28970f6c67f464147b4ddd919'/'modules/tilawa/p262-local-bundle.json').read_text();bundle=json.loads(bundleRaw[bundleRaw.index('=')+1:bundleRaw.rfind(';})(window);')])
pages={}
for f in (root/'samples').iterdir():
 n=int(f.name);b=f.read_bytes();assert sha(b)==bundle['pages'][n-1]['sourceHash'];pages[str(n)]=base64.b64encode(b).decode()
assert len(pages)==10
class Quiet(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(www),**k)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',8601),Quiet);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as w:
 c=w.chromium.launch_persistent_context(str(root/'p465-profile'),executable_path=str(root/'chromium'),args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':360,'height':673},device_scale_factor=1,timeout=30000)
 p=c.pages[0] if c.pages else c.new_page()
 c.new_cdp_session(p).send('Network.setUserAgentOverride',{'userAgent':'Mozilla/5.0 (Linux; Android 14; SM-A536E; wv) AppleWebKit/537.36 Chrome/120.0.6099.43 Mobile Safari/537.36'})
 errs=[];p.on('pageerror',lambda e:errs.append(str(e)));p.route('https://**/*',lambda r:r.abort())
 p.goto('http://127.0.0.1:8601/index.html',wait_until='domcontentloaded',timeout=90000);p.wait_for_function('window.BasairUniversalOTA?.ready',timeout=60000);p.evaluate('async()=>{await window.__BASAIR_FACTORY_START__}')
 print('durable restart',p.evaluate('BasairUniversalOTA.info()'),flush=True);assert p.evaluate('BasairUniversalOTA.info()')['activeSequence']==314
 p.wait_for_function("window.__BASAIR_P429_PREP__?.version===465&&window.__BASAIR_P465_FONTS__?.status().ready===4",timeout=60000)
 print('load local four fonts',p.evaluate('window.__BASAIR_P465_FONTS__.status()'),flush=True)
 p.evaluate("""async rows=>{const db=await new Promise((ok,err)=>{const q=indexedDB.open('basair-mushaf-pack-v2-original',1);q.onupgradeneeded=()=>q.result.createObjectStore('pages');q.onsuccess=()=>ok(q.result);q.onerror=()=>err(q.error)});await new Promise((ok,err)=>{const t=db.transaction('pages','readwrite'),s=t.objectStore('pages');for(const [n,b] of Object.entries(rows))s.put(new Blob([Uint8Array.from(atob(b),x=>x.charCodeAt(0))],{type:'image/jpeg'}),+n);t.oncomplete=ok;t.onerror=()=>err(t.error)});db.close();window.dispatchEvent(new Event('basair-package-import-committed'))}""",pages)
 p.wait_for_function("n=>{const s=window.__BASAIR_P429_PREP__.status();return s.editions[0].prepared>=n&&s.editions[1].prepared>=n&&s.editions[2].prepared===604}",arg=len(pages),timeout=90000)
 status=p.evaluate("window.__BASAIR_P429_PREP__.status()");print('verified source/recipe actual counts',status,flush=True);assert status['editions'][0]['prepared']==status['editions'][1]['prepared']==10 and status['editions'][1]['warmed']==0
 p.evaluate("window.__BASAIR_P429_PREP__.show()");p.wait_for_selector('#p429PreparePanel',state='visible');print('prep panel',p.locator('#p429PreparePanel').inner_text(),flush=True)
 p.evaluate('window.bqNativeBack()');p.wait_for_selector('#p429PreparePanel',state='hidden')
 for pal in ['blue','brown','green']:
  p.evaluate("(v)=>{localStorage.setItem('basair.p228.palette',v);window.__BASAIR_P429_PREP__.resume()}",pal)
  p.wait_for_function("pal=>{const s=window.__BASAIR_P429_PREP__.status();return s.editions[1].key==='new-original:'+pal&&s.editions[1].prepared===10}",arg=pal,timeout=70000)
  print('actual recipe palette',pal,p.evaluate("window.__BASAIR_P429_PREP__.status().editions"),flush=True)
 p.evaluate("if(document.querySelector('.view.active')?.id!=='home')window.openHome?.()")
 p.locator('#bqStandaloneHome .bq-card-target[data-bq=hifz]').click();p.wait_for_selector('#p460Hub',state='visible',timeout=40000)
 p.locator('#p460Memorize').click();p.wait_for_function("window.__BASAIR_P450_TILAWA_SESSIONS__?.status().ordinary&&window.__BASAIR_P450_TILAWA_SESSIONS__?.status().mode==='memorize'",timeout=70000);p.evaluate('window.bqNativeBack()');p.wait_for_selector('#p460Hub',state='visible',timeout=30000)
 print('Hifz memorize/Back unchanged',flush=True)
 p.reload(wait_until='domcontentloaded',timeout=90000);p.wait_for_function("window.__BASAIR_P429_PREP__?.status().editions[0].prepared===10&&window.__BASAIR_P429_PREP__?.status().editions[1].prepared===10",timeout=90000)
 print('source durable restart',p.evaluate('window.__BASAIR_P429_PREP__.status()'),flush=True)
 print('P465 actual sample PASS; page errors',errs,flush=True);c.close()
