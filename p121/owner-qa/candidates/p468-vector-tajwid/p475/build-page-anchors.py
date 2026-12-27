"""Derive entry/return anchors from existing pinned V721 and P469 sidecars only."""
from pathlib import Path
from collections import defaultdict
import json,hashlib,zipfile
import sys
r=Path(__file__).resolve().parents[1];sys.path.insert(0,str(r));from canonical604 import normalize
sha=lambda b:hashlib.sha256(b).hexdigest();pins=json.loads((r/'corpus604/qa-pins.json').read_bytes());assert sha((r/'V721.apk').read_bytes())=='d03b1bd3ba3409947c7020060ac2936b42e52d541a20aed95bbd0c0985ae647e'
canon={};vectorPage={};vectorFirst={};legacy={};legacyPage={};legacyFirst={};va=defaultdict(set);la=defaultdict(set);vkeys=defaultdict(list);lkeys=defaultdict(list)
ay=lambda k:':'.join(k.split(':')[:2]);sortkey=lambda k:tuple(map(int,k.split(':')))
with zipfile.ZipFile(r/'V721.apk') as z:
 for n in range(1,605):
  f=f'data/{n:03}.canonical.json';b=(r/'corpus604'/f).read_bytes();assert sha(b)==pins[f];words=json.loads(b)['words'];k=min(words,key=sortkey);vectorFirst[n]=k
  for k,t in words.items():assert k not in canon;canon[k]=t;vectorPage[k]=n;va[ay(k)].add(n);vkeys[ay(k)].append(k)
  b=z.read(f'assets/www/exact-layout-604/pages/page-{n:03}.js');m=json.loads(b[b.index(b'{'):b.rindex(b'}')+1]);ls=[w for l in m['lines'] for w in l.get('words',[])];legacyFirst[n]=ls[0]['location']
  for w in ls:
   k=w['location'];assert k not in legacy;legacy[k]=w['word'];legacyPage[k]=n;la[ay(k)].add(n);lkeys[ay(k)].append(k)
assert len(canon)==77433 and len(legacy)==77429
safe={a for a,ks in vkeys.items() if set(ks)==set(lkeys[a]) and all(normalize(canon[k])==normalize(legacy[k]) for k in ks)}
assert len(safe)>6100
# Only verified word identity or an ayah present on exactly one target page.
# Missing/ambiguous source yields null rather than numerically matching pages.
def route(key, target, targetAy):
 a=ay(key)
 if a in safe and key in target:return {'page':target[key],'key':key,'precision':'word'}
 ns=targetAy.get(a,set())
 if len(ns)==1:return {'page':next(iter(ns)),'key':a,'precision':'ayah'}
 return None
forward={str(n):route(k,vectorPage,va) for n,k in legacyFirst.items()};back={str(n):route(k,legacyPage,la) for n,k in vectorFirst.items()}
assert len(forward)==len(back)==604
out={'schema':'basair-vector-page-anchors-v1','nativeToVector':forward,'vectorToNative':back,'legacyFirst':legacyFirst,'vectorFirst':vectorFirst};path=r/'p475/page-anchors.json';path.write_text(json.dumps(out,separators=(',',':')))
from collections import Counter
report={'native':dict(Counter((x or {}).get('precision','unavailable') for x in forward.values())),'vector':dict(Counter((x or {}).get('precision','unavailable') for x in back.values())),'nativePageDiff':sum(x is not None and x['page']!=int(n) for n,x in forward.items()),'vectorPageDiff':sum(x is not None and x['page']!=int(n) for n,x in back.items()),'safeAyahs':len(safe),'sha256':sha(path.read_bytes())};(r/'p475/page-anchor-receipt.json').write_text(json.dumps(report,indent=2));print(report)
