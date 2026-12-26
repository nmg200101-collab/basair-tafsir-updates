#!/usr/bin/env python3
"""Local QA only; never publishes or uses production signing keys.
Requires original V721.apk in working folder and Python cryptography/playwright.
Fetches official release + exact descriptors via raw GitHub at immutable refs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from cryptography.hazmat.primitives.asymmetric import rsa,ed25519,padding
from cryptography.hazmat.primitives import hashes,serialization
from datetime import datetime,timezone,timedelta
from concurrent.futures import ThreadPoolExecutor
import hashlib,json,base64,time,re,copy,urllib.request,zipfile,subprocess,io,wave,sys
root=Path(__file__).resolve().parent; apk=root/'V721.apk'; sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(apk.read_bytes())=='d03b1bd3ba3409947c7020060ac2936b42e52d541a20aed95bbd0c0985ae647e'
www=root/'actual/assets/www'
if not www.exists():
 with zipfile.ZipFile(apk) as z:
  for n in z.namelist():
   if n.startswith('assets/www/'):z.extract(n,root/'actual')
loaderRaw=(www/'p121/universal-updates.js').read_bytes()
assert sha(loaderRaw)=='998478619145c6fb96d760200f68671a6855d11c688f60c6843432a3f0f8195b'
baseURL='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/'
baseRef='470cf55292966c27e8d25dc7933a2be807fe525a';candRef='a77754f667bcc0f1baed7909c0fbca1857077fb2'
def get(ref,path):
 p=root/'remote'/ref/path
 if not p.exists():
  p.parent.mkdir(parents=True,exist_ok=True)
  for k in range(3):
   try:
    with urllib.request.urlopen(baseURL+ref+'/p121/owner-qa/'+path,timeout=40) as f: b=f.read()
    p.write_bytes(b);break
   except Exception:
    if k==2:raise
    time.sleep(1)
 return p.read_bytes()
official=get(baseRef,'release.json');assert sha(official)=='9c57d944f5a8adb2b8ab2237d1a8b965f99eae835288b8a9ec9c2e2e41505b89'
m=json.loads(base64.b64decode(json.loads(official)['payload']));assert m['sequence']==312
def fetch(a):
 b=get(baseRef,a['path']);assert len(b)==a['size'] and sha(b)==a['sha256'];return a['path'],b
old=dict(fetch(a) for mod in m['modules'] for a in mod['assets'])
print('official assets verified',len(old),flush=True)
assets={p:get(candRef,p) for p in ('modules/hifz/p462/p462-hifz-hub.css','modules/hifz/p462/p462-hifz-hub.js','modules/hifz/p462/p462-hifz-lock.json')}
assert list(map(sha,assets.values()))==['67737c4dafd8926538e46194fcd8f0c0b44f57c108dd9528d5ca9d5f26f65030','ee97dd63c4a00b05d1b83ce80ca935e5b927cb2f00dcd105caa1c9f9752aee14','0b4c750be8647a962aa04e6faf9583443c12197f3968190efee40610c764d4ba']
candidate=copy.deepcopy(m);candidate['sequence']=313;candidate['id']='P462-LOCAL-QA-ONLY';candidate['title']='LOCAL QA ONLY';now=datetime.now(timezone.utc);exp=(now+timedelta(days=1)).isoformat().replace('+00:00','Z');candidate['issuedAt']=now.isoformat().replace('+00:00','Z');candidate['expiresAt']=exp
candidate['modules']=[{'id':'hifz','version':3,'assets':[{'path':k,'kind':k.rsplit('.',1)[1],'size':len(v),'sha256':sha(v)} for k,v in assets.items()]} if x['id']=='hifz' else x for x in candidate['modules']]
# TEST ONLY: ephemeral keys; original APK and real loader source untouched.
print('candidate bytes intact; generating ephemeral key',flush=True)
rk=rsa.generate_private_key(public_exponent=65537,key_size=3072);ok=ed25519.Ed25519PrivateKey.generate()
b64=lambda b:base64.b64encode(b).decode();compact=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).encode()
def proof(rows):
 digest=sha(compact(rows));msg=f'basair-universal-protected-v1\napp.basair.qurv2\n313\n{digest}\n{exp}'.encode()
 return {'schema':1,'algorithm':'Ed25519','sequence':313,'expiresAt':exp,'modulesSha256':digest,'signature':b64(ok.sign(msg))}
legacy={'tilawa','shared','navigation','reciters','updates'};protected={'tilawa','tafsir','shared','navigation','reciters','updates'}
candidate['ownerApproval']=proof([x for x in candidate['modules'] if x['id'] in legacy]);candidate['ownerApproval']['scopeProof']=proof([x for x in candidate['modules'] if x['id'] in protected or any(a['kind'] in ('js','css','html','svg') for a in x['assets'])])
def envelope(doc):
 raw=compact(doc);return compact({'payload':b64(raw),'signature':b64(rk.sign(raw,padding.PKCS1v15(),hashes.SHA256()))})
valid=envelope(candidate);bad=copy.deepcopy(candidate);bad['ownerApproval']['scopeProof']=proof([x for x in candidate['modules'] if x['id']!='hifz' and (x['id'] in protected or any(a['kind'] in ('js','css','html','svg') for a in x['assets']))]);invalid=envelope(bad)
loader=loaderRaw.decode();loader=re.sub(r"var PUB = '[^']+';",f"var PUB = '{b64(rk.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo))}';",loader,count=1);loader=re.sub(r"var OWNER_ED25519 = '[^']+';",f"var OWNER_ED25519 = '{b64(ok.public_key().public_bytes(serialization.Encoding.Raw,serialization.PublicFormat.Raw))}';",loader,count=1)
print('signed test envelope ready',flush=True)
buf=io.BytesIO()
with wave.open(buf,'wb') as a:a.setnchannels(1);a.setsampwidth(2);a.setframerate(8000);a.writeframes(bytes(8000*2))
clip=buf.getvalue();allow_media=True;media_requests=[];errs=[];downloads=[];feed=official;testkeys=False
import mimetypes,urllib.parse,os
try:
 print('local route server ready',flush=True)
 with sync_playwright() as w:
  print('Playwright driver connected',flush=True)
  b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM',str(root/'chrome143/chromium')),args=['--no-sandbox','--disable-dev-shm-usage'],timeout=30000)
  print('browser launched',flush=True)
  p=b.new_page();c=p.context
  print('page created',flush=True);p.set_viewport_size({'width':360,'height':673})
  c.new_cdp_session(p).send('Network.setUserAgentOverride',{'userAgent':'Mozilla/5.0 (Linux; Android 14; SM-A536E; wv) AppleWebKit/537.36 Chrome/120.0.6099.43 Mobile Safari/537.36'})
  print('viewport set',flush=True);p.on('pageerror',lambda e:errs.append(str(e)))
  def route(r):
   u=r.request.url.replace('/refs/heads/main/','/main/')
   if testkeys and u=='http://127.0.0.1:8601/p121/universal-updates.js':r.fulfill(status=200,body=loader,content_type='application/javascript');return
   prefix='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/'
   if u.startswith(prefix):
    rel=u[len(prefix):].split('?')[0]
    if rel=='release.json':r.fulfill(status=200,body=feed,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'});return
    if rel in assets or rel in old:downloads.append(rel);r.fulfill(status=200,body=(assets if rel in assets else old)[rel],headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'});return
   if '/data/' in u and u.endswith('.mp3') and 'everyayah.com' in u:
    if allow_media:media_requests.append(u);r.fulfill(status=200,body=clip,headers={'Content-Type':'audio/wav','Access-Control-Allow-Origin':'*'});return
    r.abort();return
   if u.startswith('http://127.0.0.1:8601/'):
    rel=urllib.parse.unquote(urllib.parse.urlsplit(u).path.lstrip('/'));path=www/rel
    if path.is_file():r.fulfill(status=200,body=path.read_bytes(),content_type=mimetypes.guess_type(path.name)[0] or 'application/octet-stream')
    else:r.fulfill(status=404,body='')
   elif u.startswith('https://'):r.abort()
   else:r.continue_()
  print('binding routing',flush=True);p.route('**/*',route);print('routing bound',flush=True)
  def boot():
   p.goto('http://127.0.0.1:8601/index.html',wait_until='domcontentloaded',timeout=90000)
   print('DOM loaded',flush=True);p.wait_for_function('window.BasairUniversalOTA?.ready',timeout=60000);p.evaluate('async()=>{await window.__BASAIR_FACTORY_START__}')
  def waitseq(n):
   end=time.monotonic()+120
   while time.monotonic()<end:
    i=p.evaluate('window.BasairUniversalOTA?.info?.()')
    if i and i.get('activeSequence')==n and not i.get('pending'):return i
    p.wait_for_timeout(500)
   raise RuntimeError(('trial timeout',i))
  print('navigating',flush=True);boot();print('factory booted',flush=True)
  if p.evaluate('BasairUniversalOTA.info()')['activeSequence']!=312:
   assert p.evaluate('async()=>await BasairUniversalOTA.install(await BasairUniversalOTA.check(),"manual")')
   p.reload(wait_until='domcontentloaded',timeout=90000);print('official activated',waitseq(312),flush=True)
  testkeys=True;feed=invalid;p.reload(wait_until='domcontentloaded',timeout=90000);waitseq(312)
  fail=p.evaluate("async()=>{try{await BasairUniversalOTA.check();return ''}catch(e){return e.message}}");assert 'موافقة المالك' in fail
  feed=valid;downloads.clear();offer=p.evaluate('async()=>{const c=await BasairUniversalOTA.check();return {seq:c.manifest.sequence,changes:c.changes.map(x=>x.id),bytes:c.downloadBytes}}');print('candidate offer',offer,flush=True);assert offer=={'seq':313,'changes':['hifz'],'bytes':61136}
  assert p.evaluate('async()=>await BasairUniversalOTA.install(await BasairUniversalOTA.check(),"manual")');p.reload(wait_until='domcontentloaded',timeout=90000);print('candidate active',waitseq(313),flush=True);assert downloads==list(assets)
  assert all(mod==next(x for x in m['modules'] if x['id']==mod['id']) for mod in candidate['modules'] if mod['id']!='hifz')
  for mod in (x for x in candidate['modules'] if x['id']=='hifz'):
   res=p.evaluate("async(z)=>{const out=[];for(const a of z.assets){const b=await BasairUniversalOTA.readAsset(z.id,a.path);out.push([b?.byteLength,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')])}return out}",mod);assert res==[[a['size'],a['sha256']] for a in mod['assets']]
  print('3 Hifz runtime exact; all 150 protected descriptors match already verified R1',flush=True)
  print('actual Hifz entry audit',flush=True)
  def hub():
   p.evaluate("if(document.querySelector('.view.active')?.id!=='home')window.openHome?.()")
   p.locator('#bqStandaloneHome .bq-card-target[data-bq=hifz]').click();print('after hub click',p.evaluate("({view:document.querySelector('.view.active')?.id,hub:document.getElementById('h24Hub')?.className,root:document.getElementById('p460Hub')?.getBoundingClientRect().width,ready:window.__BASAIR_P462_HIFZ__?.status()})"),flush=True);p.wait_for_selector('#p460Hub',state='visible',timeout=40000)
  def back():
   p.wait_for_timeout(450);p.evaluate('window.bqNativeBack()');p.wait_for_timeout(950)
  p.evaluate("""()=>{window.p462Frames=[];let n=0;function frame(){let h=document.getElementById('h24Hub'),b=h?.querySelector('.h24HubBody'),r=document.getElementById('p460Hub');if(h?.classList.contains('active'))p462Frames.push({root:!!r,visible:r&&r.getBoundingClientRect().width>0,old:[...b.children].filter(x=>{let c=getComputedStyle(x),r=x.getBoundingClientRect();return x.id!=='p460Hub'&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity!==0&&r.width>2&&r.height>2&&c.clipPath!=='inset(50%)'}).length});if(++n<180)requestAnimationFrame(frame)}requestAnimationFrame(frame)}""")
  hub()
  def lay(width,height):
   p.set_viewport_size({'width':width,'height':height});p.wait_for_timeout(200)
   z=p.evaluate("""()=>{let r=document.getElementById('p460Hub'),b=document.querySelector('#h24Hub .h24HubBody'),t=[...document.querySelectorAll('.p462Tab')].map(x=>[x.getAttribute('aria-selected'),x.getBoundingClientRect().y,x.getBoundingClientRect().width]);return {width:r.getBoundingClientRect().width,body:b.clientWidth,scroll:document.documentElement.scrollWidth,tabs:t,routes:document.querySelectorAll('#p462Panel .p461Route').length,sheet:document.getElementById('h120Sheet')?.classList.contains('show')}}""")
   print('layout',width,height,z,flush=True);assert z['width']>=min(width,620)-28 and z['scroll']<=width and z['tabs'][0][1]==z['tabs'][1][1] and z['routes']==4 and not z['sheet']
  lay(320,620);lay(360,673);lay(393,735);lay(735,393);lay(360,673)
  frames=p.evaluate('p462Frames');print('first frames',len(frames),frames[:4],flush=True);assert frames and all(f['root'] and f['visible'] and f['old']==0 for f in frames)
  ax=p.evaluate("(()=>{const h=document.getElementById('h120SmartCard'),b=document.getElementById('h120Open');b.focus();return {inert:h.inert,aria:h.getAttribute('aria-hidden'),tab:b.tabIndex,pointer:getComputedStyle(h).pointerEvents,focus:document.activeElement===b}})()");print('legacy accessibility',ax,flush=True);assert ax=={'inert':True,'aria':'true','tab':-1,'pointer':'none','focus':False}
  p.locator('#p461TasmeeMenu').click();p.wait_for_selector('#p460QuizOpen');assert p.evaluate('__BASAIR_P462_HIFZ__.status().selectedTab')=='tasmee';assert not p.locator('#h120Sheet').is_visible()
  p.locator('#p460QuizOpen').click();p.wait_for_selector('#p460StartQuiz');back();p.wait_for_selector('#h120Sheet',state='hidden',timeout=5000);assert p.locator('#p460QuizOpen').is_visible()
  p.locator('#p460VoiceOpen').click();p.wait_for_selector('#p460VoiceStart');back();p.wait_for_selector('#h120Sheet',state='hidden',timeout=5000);assert p.locator('#p460VoiceOpen').is_visible()
  p.evaluate("document.body.classList.add('dark')");lay(360,673);p.evaluate("document.body.classList.remove('dark')")
  back();p.wait_for_selector('#bqStandaloneHome',state='visible');hub();assert p.locator('#p460QuizOpen').is_visible();p.locator('#p461MemorizeMenu').click()
  for kind,control in [('memorize','p460Memorize'),('review','p460Review')]:
   p.locator('#'+control).click();p.wait_for_function("k=>window.__BASAIR_P450_TILAWA_SESSIONS__?.status().ordinary&&window.__BASAIR_P450_TILAWA_SESSIONS__?.status().mode===k",arg=kind,timeout=70000);back();p.wait_for_selector('#p460Hub',state='visible',timeout=30000);assert p.locator('#p460Memorize').is_visible();print(kind,'back PASS',flush=True)
  p.locator('#p460Listen').click();p.wait_for_function("window.__BASAIR_HIFZ_STEP25_UI__?.state().active&&window.__BASAIR_HIFZ_STEP25_UI__?.state().mode==='listen'",timeout=90000)
  p.locator('#h25Settings').click();p.wait_for_selector('#h25SessionSheet',state='visible');back();p.wait_for_selector('#h25SessionSheet',state='hidden')
  p.evaluate("""()=>{localStorage.setItem('h24:repeat','2');localStorage.setItem('h24:waqf','continue');localStorage.setItem('h24:speed','1');localStorage.setItem('h24:reciter','minshawy_children');window.audTrace=[];let a=document.getElementById('tilawaAudio');for(let e of ['playing','ended','error','waiting','pause'])a.addEventListener(e,()=>{let h=__BASAIR_HIFZ_READER_CORE__.state();audTrace.push({e,s:h.s,a:h.a,rate:a.playbackRate,proof:__BASAIR_P462_HIFZ__.status().audioActive})})}""")
  initial=p.evaluate('__BASAIR_HIFZ_READER_CORE__.state()')
  p.locator('#h25Main').click();p.wait_for_function("audTrace.filter(x=>x.e==='playing').length>=3",timeout=20000)
  tr=p.evaluate('audTrace');print('controlled playback',tr,flush=True);plays=[x for x in tr if x['e']=='playing'];assert plays[0]['s']==plays[1]['s']==initial['s'] and plays[0]['a']==plays[1]['a']==initial['a'];assert (plays[2]['s'],plays[2]['a'])!=(plays[1]['s'],plays[1]['a']);assert all(x['rate']==1 for x in plays);assert any(x['proof'] for x in plays)
  p.evaluate('__BASAIR_HIFZ_READER_CORE__.stopAudio()');p.wait_for_function("!__BASAIR_P462_HIFZ__.status().audioActive")
  allow_media=False;p.locator('#h25Main').click();p.wait_for_function("!__BASAIR_HIFZ_READER_CORE__.state().audio",timeout=20000);assert not p.evaluate('__BASAIR_P462_HIFZ__.status().audioActive')
  print('controlled repeat / advance / real playing state and offline failure PASS',flush=True)
  back();p.wait_for_selector('#p460Hub',state='visible',timeout=30000)
  p.locator('#p460Talqeen').click();p.wait_for_selector('#h100Setup',state='visible');back();p.wait_for_selector('#h100Setup',state='hidden')
  p.locator('#p461TasmeeMenu').click()
  for mode,control in [('tasmee','p460General'),('strong','p460Tajweed')]:
   p.locator('#'+control).click();p.wait_for_function("k=>window.__BASAIR_HIFZ_STEP25_UI__?.state().active&&window.__BASAIR_HIFZ_STEP25_UI__?.state().mode===k",arg=mode,timeout=40000);back();p.wait_for_selector('#p460Hub',state='visible',timeout=40000)
  print('all legacy routes PASS, page errors',errs,flush=True);assert not errs;c.close()
finally:
 pass
