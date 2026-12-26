from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from cryptography.hazmat.primitives.asymmetric import rsa,ed25519,padding
from cryptography.hazmat.primitives import hashes,serialization
from datetime import datetime,timezone,timedelta
import hashlib,json,base64,threading,time,re,copy
root=Path(__file__).resolve().parent;old=root.parent/'p465-plan/runtime';www=old/'assets/www';sha=lambda b:hashlib.sha256(b).hexdigest()
loaderRaw=(www/'p121/universal-updates.js').read_bytes();assert sha(loaderRaw)=='998478619145c6fb96d760200f68671a6855d11c688f60c6843432a3f0f8195b'
m314raw=(root.parent/'p467/release-314.json').read_bytes();assert sha(m314raw)=='78bfc194957f58baa02008b9ef6e33734bc0e6d79861ff18f71bbd67ec753833'
m=json.loads(base64.b64decode(json.loads(m314raw)['payload']));assert m['sequence']==314
ref=old/'remote'/'bf002904bfbe8ac28970f6c67f464147b4ddd919'
prior={}
for mod in m['modules']:
 for a in mod['assets']:
  path=a['path'];f=ref/path if (ref/path).exists() else old.parent/'candidate'/path.split('/')[-1]
  b=f.read_bytes();assert len(b)==a['size'] and sha(b)==a['sha256'];prior[path]=b
new={f'modules/tilawa/p466/{f.name}':f.read_bytes() for f in (root/'candidate').glob('p466-*')}
assert len(new)==7 and sum(map(len,new.values()))==641447
candidate=copy.deepcopy(m);candidate['sequence']=315;candidate['id']='P466-LOCAL-QA-ONLY';candidate['title']='LOCAL QA ONLY';now=datetime.now(timezone.utc);exp=(now+timedelta(days=1)).isoformat().replace('+00:00','Z');candidate['issuedAt']=now.isoformat().replace('+00:00','Z');candidate['expiresAt']=exp
til=next(x for x in candidate['modules'] if x['id']=='tilawa');til['version']=417
def desc(n):
 path='modules/tilawa/p466/'+n;b=new[path];return {'path':path,'kind':n.rsplit('.',1)[1],'size':len(b),'sha256':sha(b)}
repl={'p272-delivery-activate.js':'p466-delivery-activate.js','p273-v4-native-lifecycle.js':'p466-native-lifecycle.js','p465-offline-storage.js':'p466-offline-storage.js','p465-font-registry.js':'p466-font-registry.js'}
assets=[]
for a in til['assets']:
 n=a['path'].split('/')[-1]
 if n=='p465-font-registry.js':assets.append(desc('p466-hafs-v3.css'))
 assets.append(desc(repl[n]) if n in repl else a)
assets.extend([desc('p466-opening-matte.css'),desc('p466-opening-matte.js')])
til['assets']=assets
rk=rsa.generate_private_key(public_exponent=65537,key_size=3072);ok=ed25519.Ed25519PrivateKey.generate()
b64=lambda b:base64.b64encode(b).decode();compact=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).encode()
def proof(rows):
 digest=sha(compact(rows));msg=f'basair-universal-protected-v1\napp.basair.qurv2\n315\n{digest}\n{exp}'.encode()
 return {'schema':1,'algorithm':'Ed25519','sequence':315,'expiresAt':exp,'modulesSha256':digest,'signature':b64(ok.sign(msg))}
legacy={'tilawa','shared','navigation','reciters','updates'};protected=legacy|{'tafsir'}
candidate['ownerApproval']=proof([x for x in candidate['modules'] if x['id'] in legacy]);candidate['ownerApproval']['scopeProof']=proof([x for x in candidate['modules'] if x['id'] in protected or any(a['kind'] in ('js','css','html','svg') for a in x['assets'])])
raw=compact(candidate);valid=compact({'payload':b64(raw),'signature':b64(rk.sign(raw,padding.PKCS1v15(),hashes.SHA256()))})
loader=loaderRaw.decode();loader=re.sub(r"var PUB = '[^']+';",f"var PUB = '{b64(rk.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo))}';",loader,count=1);loader=re.sub(r"var OWNER_ED25519 = '[^']+';",f"var OWNER_ED25519 = '{b64(ok.public_key().public_bytes(serialization.Encoding.Raw,serialization.PublicFormat.Raw))}';",loader,count=1)
bundleRaw=prior['modules/tilawa/p262-local-bundle.json'].decode();bundle=json.loads(bundleRaw[bundleRaw.index('=')+1:bundleRaw.rfind(';})(window);')])
pages={}
for f in (old/'samples').iterdir():
 n=int(f.name);b=f.read_bytes();assert sha(b)==bundle['pages'][n-1]['sourceHash'];pages[str(n)]=b64(b)
assert len(pages)==10
class Quiet(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(www),**k)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',8603),Quiet);threading.Thread(target=srv.serve_forever,daemon=True).start()
feed=m314raw;downloads=[];errs=[];testkeys=False
with sync_playwright() as pw:
 c=pw.chromium.launch_persistent_context(str(old/'official314-profile'),executable_path=str(old/'chromium'),args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':360,'height':760},device_scale_factor=1,timeout=30000)
 p=c.pages[0] if c.pages else c.new_page()
 c.new_cdp_session(p).send('Network.setUserAgentOverride',{'userAgent':'Mozilla/5.0 (Linux; Android 14; SM-A536E; wv) AppleWebKit/537.36 Chrome/120.0.6099.43 Mobile Safari/537.36'})
 p.on('pageerror',lambda e:errs.append(str(e)))
 def route(r):
  u=r.request.url.replace('/refs/heads/main/','/main/');prefix='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/'
  if testkeys and u=='http://127.0.0.1:8603/p121/universal-updates.js':r.fulfill(status=200,body=loader,content_type='application/javascript');return
  if u.startswith(prefix):
   rel=u[len(prefix):].split('?')[0]
   if rel=='release.json':r.fulfill(status=200,body=feed,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'});return
   if rel in new or rel in prior:downloads.append(rel);r.fulfill(status=200,body=(new if rel in new else prior)[rel],headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'});return
  if u.startswith('https://'):r.abort()
  else:r.continue_()
 p.route('**/*',route)
 def waitseq(n):
  end=time.monotonic()+120
  while time.monotonic()<end:
   info=p.evaluate('BasairUniversalOTA.info()')
   if info['activeSequence']==n and not info['pending']:return info
   p.wait_for_timeout(500)
  raise RuntimeError(('trial timeout',n,info))
 def hub_reader():
  p.evaluate("if(document.querySelector('.view.active')?.id!=='home')window.openHome?.()")
  p.locator('#bqStandaloneHome .bq-card-target[data-bq=hifz]').click();p.wait_for_selector('#p460Hub',state='visible',timeout=40000)
  p.locator('#p460Memorize').click();p.wait_for_function("window.__BASAIR_P450_TILAWA_SESSIONS__?.status().ordinary",timeout=70000)
  p.evaluate("window.stableSetFont('original',false);window.openPage(1)");p.wait_for_selector('#mushafReader.active',timeout=40000)
 def transition(n):
  p.evaluate("""n=>{window.__qa466=[];const start=performance.now();const tick=()=>{const r=document.getElementById('mushafReader'),img=[...r.querySelectorAll('.localPageStage>img[data-mushaf-page]')].find(x=>+x.dataset.mushafPage===n);
   const visible=x=>!!x&&x.getBoundingClientRect().width>0&&getComputedStyle(x).visibility==='visible'&&Number(getComputedStyle(x).opacity)>0;
   const exact=img&&window.__BASAIR_P228_V4_SURFACE__?.wordProjection(img)?.page===n;
   const preview=img?.parentElement?.querySelector('.p234VerifiedPage:not(.p234VerifiedTrim)');
   window.__qa466.push({t:Math.round(performance.now()-start),page:+document.getElementById('readerPageInput')?.value,original:visible(img),prior:img?.hasAttribute('data-p427-verified-prior')||false,exact:!!exact,preview:visible(preview)&&+preview.dataset.p234Page===n,hold:!!r.querySelector('.p248PageHandoff'),pending:!!img?.parentElement?.querySelector('.p466PendingPage')});
   if(performance.now()-start<8000&&!exact)requestAnimationFrame(tick)};requestAnimationFrame(tick);window.openPage(n)}""",n)
  try:p.wait_for_function("n=>{const r=document.getElementById('mushafReader'),img=[...r.querySelectorAll('.localPageStage>img[data-mushaf-page]')].find(x=>+x.dataset.mushafPage===n);return img&&window.__BASAIR_P228_V4_SURFACE__?.wordProjection(img)?.page===n}",arg=n,timeout=18000)
  except Exception:pass
  p.wait_for_timeout(200);samples=p.evaluate('window.__qa466');rows=[x for x in samples if x['page']==n]
  return {'target':n,'frames':len(rows),'original':sum(x['original'] for x in rows),'prior':sum(x['prior'] for x in rows),'hold':sum(x['hold'] for x in rows),'pending':sum(x['pending'] for x in rows),'firstPreview':next((x['t'] for x in rows if x['preview']),None),'firstExact':next((x['t'] for x in rows if x['exact']),None),'last':rows[-1] if rows else None}
 def matte(n):
  return p.evaluate("""n=>{const r=document.getElementById('mushafReader'),reading=document.getElementById('pageReading'),wrap=reading?.querySelector(':scope>.mushafWrap'),img=[...r.querySelectorAll('.localPageStage>img[data-mushaf-page]')].find(x=>+x.dataset.mushafPage===n),art=img?.parentElement?.querySelector('.p228V4NativeSurface')||img,b=art?.getBoundingClientRect(),q=wrap?.getBoundingClientRect();return {page:n,matte:reading?.dataset.p466OpeningMatte||'',wrap:[q?.width,q?.height],art:[b?.width,b?.height,art?.naturalWidth,art?.naturalHeight],background:getComputedStyle(wrap).backgroundColor,shadow:getComputedStyle(wrap).boxShadow,projection:img&&window.__BASAIR_P228_V4_SURFACE__?.wordProjection(img)}}""",n)
 p.goto('http://127.0.0.1:8603/index.html',wait_until='domcontentloaded',timeout=90000);p.wait_for_function('window.BasairUniversalOTA?.ready',timeout=60000);p.evaluate('async()=>{await window.__BASAIR_FACTORY_START__}')
 assert p.evaluate('BasairUniversalOTA.info()')['activeSequence']==314
 print('official314 current',p.evaluate('BasairUniversalOTA.info()'),flush=True)
 p.evaluate("""async rows=>{const db=await new Promise((ok,err)=>{const q=indexedDB.open('basair-mushaf-pack-v2-original',1);q.onupgradeneeded=()=>q.result.createObjectStore('pages');q.onsuccess=()=>ok(q.result);q.onerror=()=>err(q.error)});await new Promise((ok,err)=>{const t=db.transaction('pages','readwrite'),s=t.objectStore('pages');for(const [n,b] of Object.entries(rows))s.put(new Blob([Uint8Array.from(atob(b),x=>x.charCodeAt(0))],{type:'image/jpeg'}),+n);t.oncomplete=ok;t.onerror=()=>err(t.error)});db.close();window.dispatchEvent(new Event('basair-package-import-committed'))}""",pages)
 p.wait_for_function("window.__BASAIR_P429_PREP__?.status().editions[0].prepared===10&&window.__BASAIR_P429_PREP__?.status().editions[1].prepared===10",timeout=90000)
 print('before source checkpoint',p.evaluate('window.__BASAIR_P429_PREP__.status().editions'),flush=True)
 hub_reader();assert p.evaluate('async()=>await window.__BASAIR_P228_NATIVE__.choose()');p.evaluate("window.__BASAIR_P228_NATIVE__.color('green')")
 before=[]
 for n in [1,300,604]:
  x=transition(n);before.append(x);print('baseline transition',x,flush=True)
  if n==1:print('baseline matte',matte(n),flush=True)
 # Original pinned loader test already passed official314; this candidate is
 # source-only, test keys substituted only in HTTP responses for local trial.
 testkeys=True;feed=valid;p.reload(wait_until='domcontentloaded',timeout=90000);waitseq(314);downloads.clear()
 offer=p.evaluate('async()=>{const c=await BasairUniversalOTA.check();return {seq:c.manifest.sequence,changes:c.changes.map(x=>x.id),bytes:c.downloadBytes}}')
 print('candidate offer',offer,flush=True);assert offer=={'seq':315,'changes':['tilawa'],'bytes':641447}
 assert p.evaluate('async()=>await BasairUniversalOTA.install(await BasairUniversalOTA.check(),"manual")');p.reload(wait_until='domcontentloaded',timeout=90000);print('candidate active',waitseq(315),flush=True);assert set(downloads)==set(new) and len(downloads)==7
 p.wait_for_function("window.__BASAIR_P429_PREP__?.version===466&&window.__BASAIR_P465_FONTS__?.status().ready===4",timeout=60000)
 p.wait_for_function("window.__BASAIR_P429_PREP__?.status().editions[0].prepared===10&&window.__BASAIR_P429_PREP__?.status().editions[1].prepared===10",timeout=90000)
 print('candidate preserved checkpoint',p.evaluate('window.__BASAIR_P429_PREP__.status().editions'),flush=True);print('candidate local4 fonts',p.evaluate('window.__BASAIR_P465_FONTS__.status()'),flush=True)
 hub_reader();assert p.evaluate('async()=>await window.__BASAIR_P228_NATIVE__.choose()')
 for pal,nums in [('green',[1,2,3,604]),('blue',[1,2,3]),('brown',[2,3,604])]:
  p.evaluate("(v)=>window.__BASAIR_P228_NATIVE__.color(v)",pal)
  for n in nums:
   x=transition(n);print('candidate transition',pal,x,flush=True);assert x['original']==0 and x['prior']==0 and x['firstExact'] is not None
   q=matte(n);print('candidate matte',pal,q,flush=True);assert q['matte']==(str(n) if n<=2 else '')
  p.wait_for_timeout(800)
 print('neighbor status',p.evaluate('window.__BASAIR_P228_V4_LIFECYCLE__.status()'),flush=True)
 p.evaluate("window.__BASAIR_P228_NATIVE__.leave();window.stableSetFont('original',false);window.openPage(1)");p.wait_for_timeout(1000)
 print('original matte1',matte(1),flush=True)
 p.evaluate("window.openPage(2)");p.wait_for_timeout(1000);print('original matte2',matte(2),flush=True)
 p.evaluate("window.openPage(3)");p.wait_for_timeout(1000);print('original matte3',matte(3),flush=True)
 assert p.evaluate('async()=>await window.__BASAIR_P228_NATIVE__.choose()');p.evaluate("window.openPage(1)");p.set_viewport_size({'width':735,'height':360});p.evaluate("document.getElementById('p412LandscapeToggle')?.click()")
 try:p.wait_for_function("window.__BASAIR_P412_SPREAD__?.status().visible",timeout=30000)
 except Exception:pass
 print('candidate landscape',p.evaluate("window.__BASAIR_P412_SPREAD__?.status()"),flush=True)
 p.evaluate("if(window.__BASAIR_P412_SPREAD__?.status().enabled)document.getElementById('p412LandscapeToggle')?.click()");p.set_viewport_size({'width':360,'height':760})
 p.evaluate("window.__BASAIR_P228_NATIVE__.leave();window.stableSetFont('uthmani',false);window.openPage(3)");p.wait_for_timeout(1800)
 print('candidate Hafs proof',p.evaluate("window.__BASAIR_P423_PAGE_LAYOUT__.proof(document.getElementById('stableDigitalHost'))"),flush=True)
 p.evaluate('window.bqNativeBack()');p.wait_for_selector('#p460Hub',state='visible',timeout=30000)
 assert all(x==next(y for y in m['modules'] if y['id']==x['id']) for x in candidate['modules'] if x['id']!='tilawa')
 print('P466 candidate QA PASS; no other descriptors changed, page errors',errs,flush=True)
 c.close()
