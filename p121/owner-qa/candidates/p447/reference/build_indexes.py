"""Derive bounded unsigned transport offsets from actual live signed portable files.
Each embedded envelope equals the verified feed; every frame independently proves
canonical source, version, surah, raw SHA256 and exact text SHA256. No publication.
"""
import argparse,base64,gzip,hashlib,json,pathlib,struct
p=argparse.ArgumentParser(description=__doc__);p.add_argument('feed');p.add_argument('bundles');p.add_argument('output');a=p.parse_args()
feed=pathlib.Path(a.feed).read_bytes();env=json.loads(feed);payload=base64.b64decode(env['payload'],validate=True);catalog=json.loads(payload);digest=hashlib.sha256(payload).hexdigest()
base=pathlib.Path(a.bundles);out=pathlib.Path(a.output);out.mkdir(parents=True,exist_ok=True)
def sha(b):return hashlib.sha256(b).hexdigest()
def encode(j):return json.dumps(j,ensure_ascii=False,separators=(',',':')).encode()
report=[]
for bi,b in enumerate(catalog['books']):
 name=b['type']+'-'+b['version']+'.bqref002';raw=(base/name).read_bytes();assert raw[:8]==b'BQREF002'
 n=struct.unpack_from('<I',raw,8)[0];assert 2<=n<=8*1024*1024
 envelope=raw[12:12+n];assert json.loads(envelope)==env
 off=12+n;c=struct.unpack_from('<I',raw,off)[0];off+=4;assert c==114
 header=off;records=[];totalRaw=0
 for x in b['surahs']:
  offset=off;bookIndex,s,rawSize,stored=struct.unpack_from('<HHII',raw,off);off+=12
  assert bookIndex==bi and s==x['s'] and rawSize==x['size'] and 1<=stored<=8*1024*1024
  assert off+stored<=len(raw)
  data=gzip.decompress(raw[off:off+stored]);off+=stored
  assert len(data)==rawSize and sha(data)==x['sha256'];j=json.loads(data)
  assert j['schema']=='basair-reference-surah-v1' and j['source']==b['type'] and j['version']==b['version'] and j['surah']==s and len(j['ayahs'])==x['ayahs'] and sha(encode(j['ayahs']))==x['textSha256']
  records.append({'s':s,'offset':offset,'rawSize':rawSize,'storedSize':stored});totalRaw+=rawSize
 assert off==len(raw)
 meta=base/(name+'.parts.json')
 if meta.exists():
  m=json.loads(meta.read_text());assert m['schema']=='basair-reference-bundle-parts-v1' and m['size']==len(raw) and m['sha256']==sha(raw)
  off=0
  for k,x in enumerate(m['parts']):
   part=(base/(name+'.part'+str(k+1))).read_bytes();assert len(part)==x['size'] and sha(part)==x['sha256'] and part==raw[off:off+len(part)];off+=len(part)
  assert off==len(raw)
 ix={'schema':'basair-reference-bundle-index-v1','type':b['type'],'version':b['version'],'catalogDigest':digest,'bookIndex':bi,'size':len(raw),'sha256':sha(raw),'headerSize':header,'records':records}
 data=encode(ix);assert len(data)<=32768
 f=out/(name+'.index.json');f.write_bytes(data);rec={'type':b['type'],'frames':len(records),'rawBytes':totalRaw,'bundleBytes':len(raw),'bundleSha':sha(raw),'indexBytes':len(data),'indexSha':sha(data),'path':str(f)};report.append(rec);print(json.dumps(rec,ensure_ascii=False))
(out/'index-qa.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('PASS',sum(r['frames'] for r in report),'exact live signed frames')
