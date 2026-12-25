import pathlib,zipfile,struct,json,hashlib,re
root=pathlib.Path('.');p=root/'p441/release-test';factory=p/'factory-final';src=next(root.glob('attachments/*/Basair-Quran-V719.apk'));dest=p/'Basair-Quran-V720-unsigned.apk'
assert hashlib.sha256(src.read_bytes()).hexdigest()=='3bd6886677d8f6fe35c41d4bcab0a30a36a6906b2dc2ec5ac7b2b8fa3fbcdff5'
def manifest(raw):
 b=bytearray(raw);u32=lambda o:struct.unpack_from('<I',b,o)[0];u16=lambda o:struct.unpack_from('<H',b,o)[0];off=8;pool=[];attrs={}
 def length8(i):
  x=b[i];return (((x&127)<<8)|b[i+1],i+2) if x&128 else (x,i+1)
 def length16(i):
  x=u16(i);return (((x&0x7fff)<<16)|u16(i+2),i+4) if x&0x8000 else (x,i+2)
 while off<len(b):
  typ,hs,n=struct.unpack_from('<HHI',b,off);assert n>0
  if typ==1:
   sc=u32(off+8);flags=u32(off+16);st=off+u32(off+20)
   for i in range(sc):
    pos=st+u32(off+hs+i*4)
    if flags&256:
     _,pos=length8(pos);c,pos=length8(pos);s=b[pos:pos+c].decode('utf-8');encoding='utf-8';length=c
    else:
     c,pos=length16(pos);s=b[pos:pos+c*2].decode('utf-16le');encoding='utf-16le';length=c*2
    pool.append((s,pos,length,encoding))
  elif typ==0x102 and pool[u32(off+20)][0]=='manifest':
   astart=u16(off+24);asz=u16(off+26);ac=u16(off+28)
   for j in range(ac):
    pt=off+16+astart+j*asz;ns,nm,r,sz,res,dt,val=struct.unpack_from('<IIIHBBI',b,pt)
    attrs[pool[nm][0]]=(pt+16,dt,val,r)
  off+=n
 vc=attrs['versionCode'];vn=attrs['versionName'];pkg=attrs['package'];assert vc[1:3]==(0x10,719) and vn[1]==3 and pool[vn[2]][0]=='1.0.0-v719' and pool[pkg[2]][0]=='app.basair.qurv2'
 struct.pack_into('<I',b,vc[0],720);s,pos,length,encoding=pool[vn[2]];data='1.0.0-v720'.encode(encoding);assert len(data)==length;b[pos:pos+length]=data
 if vn[3]!=0xffffffff and vn[3]!=vn[2]:
  s,pos,length,encoding=pool[vn[3]];assert s=='1.0.0-v719';b[pos:pos+length]='1.0.0-v720'.encode(encoding)
 return bytes(b)
patches={'assets/www/p121/universal-updates.js':(factory/'universal-updates.js').read_bytes(),'assets/www/p121/factory-seq238-data.js':(factory/'factory-seq238-data.js').read_bytes(),'assets/www/tafsir-basair-sections-touch-stability-b248.js':(root/'p442-reader/candidate/tafsir-basair-sections-touch-stability-b248.js').read_bytes()}
with zipfile.ZipFile(src) as z:
 patches['AndroidManifest.xml']=manifest(z.read('AndroidManifest.xml'))
 i=z.read('assets/www/index.html').decode()
 for before,after in json.loads((root/'p442-reader/candidate/factory-index-edits.json').read_text()):
  assert i.count(before)==1,'index exact edit not unique';i=i.replace(before,after)
 patches['assets/www/index.html']=i.encode()
 for q in ['assets/www/app-release-info.js','assets/www/home-ux-v2.js']:
  old=z.read(q);new=old.replace(b'719',b'720');assert old!=new;patches[q]=new
 with zipfile.ZipFile(dest,'w',allowZip64=False) as out:
  for entry in z.infolist():
   if re.fullmatch(r'META-INF/(?:MANIFEST\.MF|[^/]+\.(?:SF|RSA|DSA|EC))',entry.filename,re.I):continue
   b=patches.get(entry.filename,z.read(entry.filename));zi=zipfile.ZipInfo(entry.filename,date_time=entry.date_time);zi.compress_type=entry.compress_type;zi.create_system=entry.create_system;zi.external_attr=entry.external_attr;zi.internal_attr=entry.internal_attr
   out.writestr(zi,b,compresslevel=6)
 with zipfile.ZipFile(dest) as out:
  assert out.testzip() is None
  for entry in out.infolist():
   data=out.read(entry.filename)
   if entry.filename in patches:assert data==patches[entry.filename]
   else:assert data==z.read(entry.filename),entry.filename
print('unsigned APK rebuilt with exact',len(patches),'replacements; all other APK entries byte-identical; package same; V720 versionCode',dest.stat().st_size)
