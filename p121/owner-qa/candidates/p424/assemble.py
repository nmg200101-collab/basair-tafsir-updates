"""Rebuild private unsigned V717 from exact original-signed V716. No publish/sign."""
from pathlib import Path
import json,re,hashlib,base64,zipfile,copy,struct,subprocess,sys,shutil
D=Path(__file__).resolve().parent
SRC=D/'source'
APK=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/workspace/shared/p424-base/V716.apk')
BASE_SHA='c1bbbfbb0223e8945277336dee0ad7dce0484c34b696889eca7f86577d4eaf23'
assert hashlib.file_digest(APK.open('rb'),'sha256').hexdigest()==BASE_SHA
def h(data):return hashlib.sha256(data).hexdigest()
plan=json.loads((SRC/'module-plan.json').read_text())
def once(s,old,new):
 assert s.count(old)==1,(old,s.count(old))
 return s.replace(old,new)
with zipfile.ZipFile(APK) as original:
 root='assets/www/'
 up=original.read(root+'p121/universal-updates.js').decode()
 m=json.loads(re.search(r'  var FACTORY=(\{[^\n]+\});',up)[1])
 assert (m['sequence'],m['module']['version'],len(m['module']['assets']))==(283,400,93)
 assets=m['module']['assets']
 raw=json.loads(original.read(root+'p121/factory-seq238-data.js').decode().split('=',1)[1].strip().rstrip(';'))
 files={}
 for a in assets:
  content=base64.b64decode(raw[a['path']],validate=True)
  assert len(content)==a['size'] and h(content)==a['sha256'];files[a['path']]=content
 changes=[]
 for entry in plan['replace']:
  old,fn=entry['old'],entry['file']
  new='modules/tilawa/p424/'+fn
  a=next(a for a in assets if a['path']==old)
  content=(SRC/fn).read_bytes()
  assert old in files and new not in files and content!=files[old]
  files.pop(old);files[new]=content
  a.update(path=new,size=len(content),sha256=h(content))
  changes.append([old,new,h(content)])
 for entry in plan.get('add',[]):
  fn=entry['file'];new='modules/tilawa/p424/'+fn
  content=(SRC/fn).read_bytes();assert new not in files
  index=next(i for i,a in enumerate(assets) if a['path']==entry['before']) if entry.get('before') else len(assets)
  assets.insert(index,{'path':new,'kind':fn.rsplit('.',1)[1],'size':len(content),'sha256':h(content)})
  files[new]=content;changes.append([None,new,h(content)])
 assert len(assets)==len(files) and sum(map(len,files.values()))<32*1024*1024
 m['sequence']=284;m['module']['version']=401
 data='window.__BASAIR_FACTORY_247__='+json.dumps({a['path']:base64.b64encode(files[a['path']]).decode() for a in assets},separators=(',',':'))+';'
 core=D/'core';core.mkdir(exist_ok=True)
 for name in ['index.html','tilawa-arkani-nav-header-final-lock-b255.js']:
  (core/name).write_bytes(original.read(root+name))
 for patch in plan['corePatches']:
  subprocess.run(['patch','--batch','--forward','-p1','-i',str(SRC/patch)],cwd=core,check=True)
 mods={root+'p121/factory-seq238-data.js':data.encode()}
 for name in ['index.html','tilawa-arkani-nav-header-final-lock-b255.js']:
  b=(core/name).read_bytes()
  if b!=original.read(root+name):mods[root+name]=b
 # Original updater core was deliberately changed in P424. Replace only
 # factory metadata with the verified newly assembled module assets.
 up=(SRC/'universal-updates.js').read_text()
 assert 'APP_VERSION = 717;' in up
 up,n=re.subn(r'  var FACTORY=\{[^\n]+\};',lambda _: '  var FACTORY='+json.dumps(m,separators=(',',':'))+';',up)
 assert n==1
 mods[root+'p121/universal-updates.js']=up.encode()
 for name in ['home-v1-clean.js','app-release-info.js']:
  mods[root+name]=(SRC/name).read_bytes()
 mods[root+'integrations/navigation-resilience-p79.js']=(SRC/'navigation-resilience-p79.js').read_bytes()
 mods[root+'p92/remote-updates.js']=(SRC/'remote-updates.js').read_bytes()
 home=once(original.read(root+'home-ux-v2.js').decode(),"VERSION='1.0.0-v716',BUILD=716","VERSION='1.0.0-v717',BUILD=717")
 mods[root+'home-ux-v2.js']=home.encode()
 b=bytearray(original.read('AndroidManifest.xml'));i=8;ids=();found=0
 while i<len(b):
  t,k,l=struct.unpack_from('<HHI',b,i);assert l>=k>=8
  if t==0x180:ids=struct.unpack_from('<'+'I'*((l-k)//4),b,i+k)
  if t==0x102:
   e=i+k;_,_,start,size,num=struct.unpack_from('<IIHHH',b,e);assert size==20
   for j in range(num):
    pos=e+start+j*size;_,name,_,_,_,typ,value=struct.unpack_from('<IIIHBBI',b,pos)
    if name<len(ids) and ids[name]==0x0101021b:
     assert typ==0x10 and value==716;found+=1;struct.pack_into('<I',b,pos+16,717)
  i+=l
 assert found==1
 for enc in ('utf8','utf-16le'):b=b.replace('1.0.0-v716'.encode(enc),'1.0.0-v717'.encode(enc))
 mods['AndroidManifest.xml']=bytes(b)
 expected=set(mods);out=D/'Basair-v717-unsigned.apk'
 with zipfile.ZipFile(out,'w',allowZip64=False) as o:
  for entry in original.infolist():
   if not re.fullmatch(r'META-INF/(?:MANIFEST.MF|[^/]+\.(?:SF|RSA|EC))',entry.filename,re.I):o.writestr(copy.copy(entry),mods.pop(entry.filename,original.read(entry.filename)))
  assert not mods
 with zipfile.ZipFile(out) as o:
  assert o.testzip() is None
  assert {n for n in o.namelist() if o.read(n)!=original.read(n)}==expected
  assert all(o.read(n)==original.read(n) for n in o.namelist() if n.endswith('.dex') or n=='resources.arsc' or n.startswith('lib/') or '/exact-layout-604/' in n)
  web=D/'web-root';web.mkdir(exist_ok=True)
  for n in o.namelist():
   if n.startswith(root) and not n.endswith('/'):o.extract(n,web)
 (D/'factory284.json').write_text(json.dumps(m,ensure_ascii=False,indent=2))
 proof={'status':'unsigned-local-QA-only','sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'base':'V716','base_sha256':BASE_SHA,'version':717,'sequence':284,'module_version':401,'modulesChanged':changes,'coreChanged':sorted(expected),'assetCount':len(assets),'mapAssetsUnchanged':True}
 (D/'assembly-receipt.json').write_text(json.dumps(proof,indent=2,ensure_ascii=False));print(json.dumps(proof,indent=2,ensure_ascii=False))
