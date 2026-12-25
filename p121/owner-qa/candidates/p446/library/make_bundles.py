"""Create individual and collection portable archives from already signed catalog + exact raw records.
Never sign or publish. Refuse absent coverage or hash mismatch. Stream output, do not embed unsupported sources.
Usage: python make_bundles.py signed/feed.json signed_source_root output_directory [legacy-pack ...]
"""
import argparse,base64,gzip,hashlib,json,pathlib,shutil,struct,os
p=argparse.ArgumentParser(description=__doc__);p.add_argument('feed');p.add_argument('root');p.add_argument('output');p.add_argument('legacy',nargs='*');p.add_argument('--gzip',action='store_true',help='Create BQREF002 gzip per signed surah shard');a=p.parse_args()
feed=pathlib.Path(a.feed).read_bytes();env=json.loads(feed);assert set(env)=={'payload','signature'}
cat=json.loads(base64.b64decode(env['payload'],validate=True));assert cat['schema']=='basair-reference-pack-catalog-v1' and isinstance(cat['books'],list)
root=pathlib.Path(a.root).resolve();out=pathlib.Path(a.output);out.mkdir(exist_ok=True,parents=True)
def descriptor(b,x):
 f=(root/x['path']).resolve();assert root in f.parents and f.is_file();raw=f.read_bytes()
 assert len(raw)==x['size'] and hashlib.sha256(raw).hexdigest()==x['sha256'],str(f)
 pack=json.loads(raw);assert pack['source']==b['type'] and pack['surah']==x['s'] and pack['version']==b['version'] and len(pack['ayahs'])==x['ayahs']
 return f
def bundle(name,books):
 f=out/name;tmp=f.with_suffix(f.suffix+'.tmp')
 records=[(i,b,x,descriptor(b,x)) for i,b in books for x in b['surahs']]
 assert all(len(b['surahs'])==114 and [x['s'] for x in b['surahs']]==list(range(1,115)) for i,b in books)
 with tmp.open('wb') as w:
  w.write((b'BQREF002' if a.gzip else b'BQREF001')+struct.pack('<I',len(feed))+feed+struct.pack('<I',len(records)))
  for i,b,x,path in records:
   if a.gzip:
    raw=path.read_bytes();comp=gzip.compress(raw,compresslevel=6,mtime=0);assert len(comp)<=8*1024*1024
    w.write(struct.pack('<HHII',i,x['s'],x['size'],len(comp)));w.write(comp)
   else:
    w.write(struct.pack('<HHI',i,x['s'],x['size']))
    with path.open('rb') as r: shutil.copyfileobj(r,w)
 os.replace(tmp,f)
 return f
bookfiles=[bundle(b['type']+'.bqref',[(i,b)]) for i,b in enumerate(cat['books'])]
if not bookfiles: raise RuntimeError('No verified complete approved book in signed catalog')
allref=bundle('tafsir-references-all.bqref',list(enumerate(cat['books'])))
outer=out/'tafsir-all.bqtafsirall';tmp=outer.with_suffix('.tmp')
files=[allref]+[pathlib.Path(f) for f in a.legacy]
assert len(files)<=400
with tmp.open('wb') as w:
 w.write(b'BQTALL01'+struct.pack('<I',len(files)))
 for f in files:
  assert f.is_file() and 8<=f.stat().st_size<=1024*1024*1024
  with f.open('rb') as r:
   assert r.read(8)!=b'BQTALL01';r.seek(0);w.write(struct.pack('<I',f.stat().st_size));shutil.copyfileobj(r,w)
os.replace(tmp,outer)
for f in bookfiles+[allref,outer]:
 h=hashlib.sha256()
 with f.open('rb') as r:
  for block in iter(lambda:r.read(1024*1024),b''):h.update(block)
 print(f.name,f.stat().st_size,h.hexdigest())
