from pathlib import Path
import copy,zipfile,hashlib,re,struct
d=Path('p421');pkg=d/'Basair-Quran-v713.apk';root=d/'web';out=d/'Basair-v714-unsigned.apk';w='assets/www/'
assert hashlib.file_digest(pkg.open('rb'),'sha256').hexdigest()=='cf0f426ff7553e33e1fe9bf2e10629137915afc14b96dcce07940b932db17854'
with zipfile.ZipFile(pkg) as z:
 b=bytearray(z.read('AndroidManifest.xml'));i=8;ids=();found=0
 while i<len(b):
  t,k,l=struct.unpack_from('<HHI',b,i);assert l>=k>=8
  if t==0x180:ids=struct.unpack_from('<'+'I'*((l-k)//4),b,i+k)
  if t==0x102:
   e=i+k;_,_,start,size,num=struct.unpack_from('<IIHHH',b,e);assert size==20
   for j in range(num):
    pos=e+start+j*size;_,name,_,_,_,typ,value=struct.unpack_from('<IIIHBBI',b,pos)
    if name<len(ids) and ids[name]==0x0101021b:
     assert typ==0x10 and value==713;found+=1;struct.pack_into('<I',b,pos+16,714)
  i+=l
 assert found==1
 for enc in ('utf8','utf-16le'): b=b.replace('1.0.0-v713'.encode(enc),'1.0.0-v714'.encode(enc))
 mods={w+x:(root/x).read_bytes() for x in ('index.html','tilawa-arkani-nav-header-final-lock-b255.js','p121/universal-updates.js','p121/factory-seq238-data.js','home-ux-v2.js')}
 assert b'APP_VERSION = 714;' in mods[w+'p121/universal-updates.js']
 assert b'BUILD=714' in mods[w+'home-ux-v2.js']
 mods['AndroidManifest.xml']=bytes(b);expected=set(mods)
 with zipfile.ZipFile(out,'w',allowZip64=False) as o:
  for entry in z.infolist():
   if not re.fullmatch(r'META-INF/(?:MANIFEST.MF|[^/]+\.(?:SF|RSA|EC))',entry.filename,re.I):o.writestr(copy.copy(entry),mods.pop(entry.filename,z.read(entry.filename)))
  assert not mods
 with zipfile.ZipFile(out) as o:
  assert o.testzip() is None
  changed={n for n in o.namelist() if o.read(n)!=z.read(n)}
  assert changed==expected,(changed,expected)
  assert all(o.read(n)==z.read(n) for n in o.namelist() if n.endswith('.dex') or n=='resources.arsc' or n.startswith('lib/'))
sha=hashlib.file_digest(out.open('rb'),'sha256').hexdigest();(d/'unsigned.sha').write_text(sha+'\n')
print('PASS exact original V713 native bytes and 6 intended container entries changed; unsigned',out.name,out.stat().st_size,sha)
