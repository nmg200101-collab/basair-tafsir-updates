"""Rebuild private unsigned V716 from exactly signed owner V715. Never publish or sign."""
from pathlib import Path
import json,re,hashlib,base64,zipfile,copy,struct,subprocess,sys,shutil
D=Path(__file__).resolve().parent; SRC=D/'source'
APK=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/workspace/shared/p423-base/v715.apk')
assert hashlib.file_digest(APK.open('rb'),'sha256').hexdigest()=='727915cd8401a20431017f644d1bcdb1a4178a9cf1ac4d9bdd226537dae23b5b'
def h(data):return hashlib.sha256(data).hexdigest()
replace={
 'modules/tilawa/p409/p399-digital-visible-ink.js':'p399-digital-visible-ink.js',
 'modules/tilawa/p417/p415-landscape-follow.js':'p415-landscape-follow.js',
 'modules/tilawa/p189-size-shortcut-native-tools.js':'p189-size-shortcut-native-tools.js',
 'modules/tilawa/p422/p371-audio-page-time.js':'p371-audio-page-time.js',
 'modules/tilawa/p422/p371-follow-settings.js':'p371-follow-settings.js',
 'modules/tilawa/p422/p412-landscape-spread.js':'p412-landscape-spread.js',
 'modules/tilawa/p420/p414-landscape-fold.js':'p414-landscape-fold.js'}
new=['p423-offline-naskh.css','p423-page-layout.js','p423-display-tools.js']
prefix='modules/tilawa/p423/'
def once(s,old,new):
 assert s.count(old)==1,(old,s.count(old))
 return s.replace(old,new)
with zipfile.ZipFile(APK) as z:
 root='assets/www/'
 up=z.read(root+'p121/universal-updates.js').decode()
 m=json.loads(re.search(r'  var FACTORY=(\{[^\n]+\});',up)[1])
 assert (m['sequence'],m['module']['version'],len(m['module']['assets']))==(282,399,90)
 assets=m['module']['assets']
 raw=json.loads(z.read(root+'p121/factory-seq238-data.js').decode().split('=',1)[1].strip().rstrip(';'))
 files={}
 for a in assets:
  content=base64.b64decode(raw[a['path']],validate=True)
  assert len(content)==a['size'] and h(content)==a['sha256'];files[a['path']]=content
 changes=[]
 for a in assets:
  old=a['path']
  if old not in replace:continue
  fn=replace[old]; path=prefix+fn
  content=(SRC/fn).read_bytes();assert content!=files.pop(old) and path not in files
  files[path]=content;a.update(path=path,size=len(content),sha256=h(content));changes.append([old,path,h(content)])
 assert len(changes)==len(replace)
 # Place common exact-line fitter and verified fallback before spread construction.
 ix=next(i for i,a in enumerate(assets) if a['path']==prefix+'p412-landscape-spread.js')
 for fn in new:
  path=prefix+fn;content=(SRC/fn).read_bytes();assert path not in files
  files[path]=content;assets.insert(ix,{'path':path,'kind':fn.rsplit('.',1)[1],'size':len(content),'sha256':h(content)});ix+=1;changes.append([None,path,h(content)])
 m['sequence']=283;m['module']['version']=400
 assert len(assets)==len(files)==93 and sum(map(len,files.values()))<32*1024*1024
 data='window.__BASAIR_FACTORY_247__='+json.dumps({a['path']:base64.b64encode(files[a['path']]).decode() for a in assets},separators=(',',':'))+';'
 core=D/'core';core.mkdir(exist_ok=True)
 (core/'index.html').write_bytes(z.read(root+'index.html'))
 (core/'tilawa-arkani-nav-header-final-lock-b255.js').write_bytes(z.read(root+'tilawa-arkani-nav-header-final-lock-b255.js'))
 for patch in ['core-v715-to-v716-audio.patch','core-v715-to-v716-layout.patch','core-v715-to-v716-kufi.patch','core-v715-to-v716-moving-layout.patch']:
  subprocess.run(['patch','--batch','--forward','-p1','-i',str(SRC/patch)],cwd=core,check=True)
 mods={root+'tilawa-arkani-nav-header-final-lock-b255.js':(core/'tilawa-arkani-nav-header-final-lock-b255.js').read_bytes(),root+'index.html':(core/'index.html').read_bytes(),root+'p121/factory-seq238-data.js':data.encode()}
 up=once(up,'APP_VERSION = 715;','APP_VERSION = 716;');up,n=re.subn(r'  var FACTORY=\{[^\n]+\};','  var FACTORY='+json.dumps(m,separators=(',',':'))+';',up);assert n==1
 mods[root+'p121/universal-updates.js']=up.encode()
 home=once(z.read(root+'home-ux-v2.js').decode(),"VERSION='1.0.0-v715',BUILD=715","VERSION='1.0.0-v716',BUILD=716")
 mods[root+'home-ux-v2.js']=home.encode()
 b=bytearray(z.read('AndroidManifest.xml'));i=8;ids=();found=0
 while i<len(b):
  t,k,l=struct.unpack_from('<HHI',b,i);assert l>=k>=8
  if t==0x180:ids=struct.unpack_from('<'+'I'*((l-k)//4),b,i+k)
  if t==0x102:
   e=i+k;_,_,start,size,num=struct.unpack_from('<IIHHH',b,e);assert size==20
   for j in range(num):
    pos=e+start+j*size;_,name,_,_,_,typ,value=struct.unpack_from('<IIIHBBI',b,pos)
    if name<len(ids) and ids[name]==0x0101021b:
     assert typ==0x10 and value==715;found+=1;struct.pack_into('<I',b,pos+16,716)
  i+=l
 assert found==1
 for enc in ('utf8','utf-16le'):b=b.replace('1.0.0-v715'.encode(enc),'1.0.0-v716'.encode(enc))
 mods['AndroidManifest.xml']=bytes(b)
 expected=set(mods);out=D/'Basair-v716-unsigned.apk'
 with zipfile.ZipFile(out,'w',allowZip64=False) as o:
  for entry in z.infolist():
   if not re.fullmatch(r'META-INF/(?:MANIFEST.MF|[^/]+\.(?:SF|RSA|EC))',entry.filename,re.I):o.writestr(copy.copy(entry),mods.pop(entry.filename,z.read(entry.filename)))
  assert not mods
 with zipfile.ZipFile(out) as o:
  assert o.testzip() is None
  assert {n for n in o.namelist() if o.read(n)!=z.read(n)}==expected
  assert all(o.read(n)==z.read(n) for n in o.namelist() if n.endswith('.dex') or n=='resources.arsc' or n.startswith('lib/') or '/exact-layout-604/' in n)
  web=D/'web-root';web.mkdir(exist_ok=True)
  for n in o.namelist():
   if n.startswith(root) and not n.endswith('/'):o.extract(n,web)
 (D/'factory283.json').write_text(json.dumps(m,ensure_ascii=False,indent=2))
 proof={'status':'unsigned-local-QA-only','sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'base':'V715','base_sha256':hashlib.file_digest(APK.open('rb'),'sha256').hexdigest(),'version':716,'sequence':283,'module_version':400,'modulesChanged':changes,'coreChanged':sorted(expected),'assetCount':len(assets),'mapAssetsUnchanged':True}
 (D/'assembly-receipt.json').write_text(json.dumps(proof,indent=2,ensure_ascii=False));print(json.dumps(proof,indent=2,ensure_ascii=False))
