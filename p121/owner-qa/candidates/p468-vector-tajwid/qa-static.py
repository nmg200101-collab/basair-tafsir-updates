from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import threading
root=Path(__file__).resolve().parent
class Local(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(root),**k)
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',8612),Local);threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(root/'chromium-package/chromium'),args=['--no-sandbox','--disable-dev-shm-usage']);c=b.new_context(viewport={'width':390,'height':760},device_scale_factor=1);p=c.new_page();errs=[];external=[]
 p.on('pageerror',lambda e:errs.append(str(e)))
 def route(r):
  if r.request.url.startswith('http://127.0.0.1:8612/'):r.continue_()
  else:external.append(r.request.url);r.abort()
 p.route('**/*',route);p.goto('http://127.0.0.1:8612/preview-local.html',wait_until='networkidle',timeout=60000)
 p.wait_for_function("window.__BASAIR_P468_VIEW__?.state().leaves.length===1",timeout=30000)
 for n in [1,2,3,262,604]:
  assert p.evaluate("n=>window.__BASAIR_P468_VIEW__.show(n)",n)
  state=p.evaluate('window.__BASAIR_P468_VIEW__.state()');l=state['leaves'][0]
  print(n,'marks',l['marks'],'restore',l['restored'],'error',state['lastError'],flush=True);assert all(z['visible'] and z['ink']>0 for z in l['marks']) and l['restored'] and not state['lastError']
  if n in [1,3,262]:p.screenshot(path=str(root/f'preview-page-{n:03}-color.png'))
  if n==3:
   p.locator('#p468VectorPreview button',has_text='الألوان: تشغيل').click();p.screenshot(path=str(root/'preview-page-003-mono.png'))
   p.locator('#p468VectorPreview button',has_text='الألوان: إيقاف').click()
 p.evaluate('window.__BASAIR_P468_VIEW__.show(1)');p.set_viewport_size({'width':760,'height':390})
 p.wait_for_function("window.__BASAIR_P468_VIEW__.state().leaves.length===2",timeout=30000);p.screenshot(path=str(root/'preview-pair12.png'))
 print('static Canvas preview PASS',errs,external,flush=True);assert not errs and not external
 b.close()
