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
 print('durable restart',p.evaluate('BasairUniversalOTA.info()'),flush=True);assert p.evaluate('BasairUniversalOTA.info()')['activeSequence']==315
 p.wait_for_function("window.__BASAIR_P429_PREP__?.version===465&&window.__BASAIR_P465_FONTS__?.status().ready===3",timeout=60000)
 print('load local four fonts',p.evaluate('window.__BASAIR_P465_FONTS__.status()'),flush=True)


 p.evaluate("if(document.querySelector('.view.active')?.id!=='home')window.openHome?.()")
 print('home targets',p.locator('#bqStandaloneHome .bq-card-target').evaluate_all("(xs)=>xs.map(x=>x.dataset.bq)"),flush=True)
 p.locator('#bqStandaloneHome .bq-card-target[data-bq=hifz]').click();p.wait_for_selector('#p460Hub',state='visible',timeout=40000)
 p.locator('#p460Memorize').click();p.wait_for_function("window.__BASAIR_P450_TILAWA_SESSIONS__?.status().ordinary",timeout=70000)
 p.evaluate("window.stableSetFont('original',false);window.openPage(1)")
 p.wait_for_selector('#mushafReader.active',timeout=40000)
 print('choose new print',p.evaluate('async()=>await window.__BASAIR_P228_NATIVE__.choose()'),flush=True)
 for pal in ['green','blue','brown']:
  p.evaluate("(v)=>window.__BASAIR_P228_NATIVE__.color(v)",pal)
  for n in [1,2,3,604]:
   p.evaluate("n=>window.openPage(n)",n);p.wait_for_timeout(1800)
   x=p.evaluate("n=>{const r=document.getElementById('mushafReader'),orig=[...r.querySelectorAll('img[data-mushaf-page]')].find(x=>+x.dataset.mushafPage===n),art=[...r.querySelectorAll('.p228V4NativeSurface,.p234VerifiedPage')].find(x=>x.complete&&x.naturalWidth>0&&x.getBoundingClientRect().width>0&&x.closest('.localPageStage'));return {page:document.getElementById('readerPageInput')?.value,skin:r.getAttribute('data-p228-skin'),art:art&&[art.className,art.naturalWidth,art.naturalHeight],projection:orig&&window.__BASAIR_P228_V4_SURFACE__?.wordProjection(orig),ayahs:orig?.parentElement?.querySelectorAll('.ayahHitLayer>*').length,words:orig?.parentElement?.querySelectorAll('.stableWordLayer>*').length,lifecycle:window.__BASAIR_P228_V4_LIFECYCLE__?.status()}}",n)
   print('print',pal,n,x,flush=True)
 p.set_viewport_size({'width':735,'height':360});p.evaluate("window.openPage(3)");p.wait_for_timeout(1500)
 print('landscape print',p.evaluate("({view:document.querySelector('.view.active')?.id,orientation:matchMedia('(orientation:landscape)').matches,spread:window.__BASAIR_P412_SPREAD__?.status?.()})"),flush=True)
 p.set_viewport_size({'width':360,'height':673})
 p.evaluate("window.__BASAIR_P228_NATIVE__?.leave();window.stableSetFont('digital',false);window.openPage(1)");p.wait_for_timeout(2000)
 print('shadow targets',p.evaluate("(()=>{const h=document.querySelector('#stableDigitalHost'),x=h?.querySelector('.quranWord');return {word:x?.outerHTML?.slice(0,500),shadow:window.__BASAIR_P213_FOLLOW__?.status(),proof:h&&window.__BASAIR_P423_PAGE_LAYOUT__?.proof(h)}})()"),flush=True)
 p.evaluate('window.bqNativeBack()');p.wait_for_timeout(500);p.evaluate('window.bqNativeBack()');p.wait_for_timeout(500)
 p.locator('#bqStandaloneHome .bq-card-target[data-bq=tafsir]').click();p.wait_for_timeout(1500)
 print('tafsir entry view',p.evaluate("document.querySelector('.view.active')?.id"),flush=True)
 print('Tafsir entry state',p.evaluate("document.querySelector('.view.active')?.innerText?.slice(0,250)"),flush=True)
 print('R3 print/tafsir errors',errs,flush=True);c.close()
