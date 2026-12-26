from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import base64,zipfile,hashlib,threading
root=Path(__file__).resolve().parent;old=root.parent/'p465-plan/runtime';www=old/'assets/www';sha=lambda b:hashlib.sha256(b).hexdigest()
zf=zipfile.ZipFile(root/'hafs-3.0.zip');font=zf.read('hafs-3.0/KFGQPC Hafs V30.ttf');print('official exact TTF',len(font),sha(font),flush=True)
css='@font-face{font-family:"BasairUthmanicHafs";src:url(data:font/ttf;base64,'+base64.b64encode(font).decode()+') format("truetype");font-style:normal;font-weight:400;font-display:block}'
class Quiet(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(www),**k)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',8603),Quiet);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 c=pw.chromium.launch_persistent_context(str(old/'official314-profile'),executable_path=str(old/'chromium'),args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':360,'height':760},device_scale_factor=1,timeout=30000)
 p=c.pages[0] if c.pages else c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)));p.route('https://**/*',lambda r:r.abort())
 c.new_cdp_session(p).send('Network.setUserAgentOverride',{'userAgent':'Mozilla/5.0 (Linux; Android 14; SM-A536E; wv) AppleWebKit/537.36 Chrome/120.0.6099.43 Mobile Safari/537.36'})
 p.goto('http://127.0.0.1:8603/index.html',wait_until='domcontentloaded',timeout=90000);p.wait_for_function('window.BasairUniversalOTA?.ready',timeout=60000);p.evaluate('async()=>await window.__BASAIR_FACTORY_START__')
 assert p.evaluate('BasairUniversalOTA.info()')['activeSequence']==314
 p.add_style_tag(content=css)
 print('face load',p.evaluate("""async()=>{const f=[...document.fonts].filter(x=>x.family.replace(/["']/g,'')==='BasairUthmanicHafs').at(-1);await f.load();return {family:f.family,status:f.status}}"""),flush=True)
 p.evaluate("if(document.querySelector('.view.active')?.id!=='home')window.openHome?.()")
 p.locator('#bqStandaloneHome .bq-card-target[data-bq=hifz]').click();p.wait_for_selector('#p460Hub',state='visible',timeout=40000)
 p.locator('#p460Memorize').click();p.wait_for_function("window.__BASAIR_P450_TILAWA_SESSIONS__?.status().ordinary",timeout=70000)
 cdp=c.new_cdp_session(p);cdp.send('DOM.enable');cdp.send('CSS.enable')
 def snap(n):
  x=p.evaluate("""(()=>{const h=document.getElementById('stableDigitalHost'),x=h?.querySelector('.quranWord');return {page:document.getElementById('readerPageInput')?.value,proof:h&&window.__BASAIR_P423_PAGE_LAYOUT__?.proof(h),word:x?.textContent,family:x&&getComputedStyle(x).fontFamily,words:h?.dataset.p423Words,badges:h?.dataset.p423Badges}})()""")
  rootid=cdp.send('DOM.getDocument')['root']['nodeId'];node=cdp.send('DOM.querySelector',{'nodeId':rootid,'selector':'#stableDigitalHost .quranWord'})['nodeId']
  fonts=cdp.send('CSS.getPlatformFontsForNode',{'nodeId':node})['fonts'] if node else []
  print('page',n,x,'actualFonts',fonts,flush=True)
  return x,fonts
 p.evaluate("window.stableSetFont('uthmani',false)")
 for n in [1,2,3,604,300]:
  p.evaluate("n=>window.openPage(n)",n);p.wait_for_timeout(2000);x,fonts=snap(n);assert x['proof']['ok'] and x['page']==str(n)
  assert any('KFGQPC' in f['familyName'] or 'KFGQPC' in f['postScriptName'] for f in fonts)
 p.set_viewport_size({'width':735,'height':360});p.wait_for_timeout(1500);x,fonts=snap('landscape300');assert x['proof']['ok']
 p.set_viewport_size({'width':360,'height':760});p.evaluate('window.bqNativeBack()');p.wait_for_selector('#p460Hub',state='visible',timeout=30000)
 print('Hafs V3 source face actual offline PASS, page errors',errs,flush=True);c.close()
