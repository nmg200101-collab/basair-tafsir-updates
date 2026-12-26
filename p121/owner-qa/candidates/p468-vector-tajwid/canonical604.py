"""Canonical Qur'an identity from actual immutable V721 LOCAL_QURAN, not a legacy layout page map."""
from pathlib import Path
from collections import defaultdict
import json,re,hashlib,zipfile,unicodedata
import prepare604 as p
def normalize(t):
 # Ignore graphical carrier elongations and vowel marks only for text-equivalence screening.
 # Preserve a hamza associated with a tatweel, regardless of combining mark order.
 t=unicodedata.normalize('NFC',t);out=[];i=0
 while i<len(t):
  if t[i]!='ـ':out.append(t[i]);i+=1;continue
  j=i+1
  while j<len(t) and unicodedata.category(t[j]).startswith('M'):j+=1
  if any(x in t[i+1:j] for x in ['ٔ','ٕ']):out.append('ء')
  i=j
 return re.sub(r'[^ء-يٱ]','',''.join(out)).replace('ٱ','ا')
def main():
 apk=p.ROOT/'V721.apk';assert p.sha(apk.read_bytes())==p.prepare.APK_SHA
 with zipfile.ZipFile(apk) as z:
  raw=z.read('assets/www/index.html');match=raw.split(b'window.LOCAL_QURAN=',1)[1];q,used=json.JSONDecoder().raw_decode(match.decode())
  sourceSha=p.sha(raw);logical={};legacy={};legacyPages={};sourceAyahs={}
  for s in q:
   for a in s['ayahs']:
    k=f"{s['n']}:{a['n']}";assert k not in sourceAyahs;sourceAyahs[k]=a['t']
    for i,t in enumerate((x for x in a['t'].split() if re.search('[ء-يٱ]',x)),1):logical[k+f':{i}']=t
  assert len(logical)==77433 and len(sourceAyahs)==6236
  for n in range(1,605):
   raw=z.read(f'assets/www/exact-layout-604/pages/page-{n:03}.js');model=json.loads(raw[raw.index(b'{'):raw.rindex(b'}')+1])
   for l in model['lines']:
    for w in l.get('words',[]):
     k=w['location'];assert k not in legacy;legacy[k]=w['word'];legacyPages[k]=n
 legacyByAy=defaultdict(list);logicalByAy=defaultdict(list)
 for k in legacy:legacyByAy[':'.join(k.split(':')[:2])].append(k)
 for k in logical:logicalByAy[':'.join(k.split(':')[:2])].append(k)
 unsafe={a for a,ks in logicalByAy.items() if set(ks)!=set(legacyByAy[a]) or any(normalize(logical[k])!=normalize(legacy.get(k,'')) for k in ks)}
 allVector=set();assigned=set();pageByWord={};byAy=defaultdict(set);differences=[];markers=[];changedPage={};pageRows={}
 for n in range(1,605):
  name=f'{n:03}';forms=json.loads((p.DATA/(name+'.words.json')).read_bytes());ws={}
  for key,v in forms.items():
   s,a,i=map(int,key.split(':'));assert key not in allVector;allVector.add(key)
   keys=(['15:7:1','15:7:2'] if i==1 else [f'15:7:{i+1}']) if (s,a)==(15,7) else [key]
   for k in keys:
    assert k in logical and k not in assigned;assigned.add(k);ws[k]=logical[k];pageByWord[k]=n;byAy[f'{s}:{a}'].add(n)
    if legacyPages.get(k)!=n:changedPage[k]=[legacyPages.get(k),n]
   expected=' '.join(logical[k] for k in keys)
   source=v['rasm_uthmani']
   if normalize(expected)!=normalize(source):differences.append({'page':n,'vectorKey':key,'canonicalKeys':keys,'canonical':expected,'vector':source})
  pageRows[n]=ws
 assert len(allVector)==77432 and assigned==logical.keys() and len(byAy)==6236
 unsafe.update(':'.join(k.split(':')[:2]) for k in changedPage)
 for n,ws in pageRows.items():
  a={':'.join(k.split(':')[:2]) for k in ws}
  b=json.dumps({'sourceSha256':sourceSha,'words':ws,'legacySafeAyahs':sorted(a-unsafe)},ensure_ascii=False,separators=(',',':')).encode()
  (p.DATA/f'{n:03}.canonical.json').write_bytes(b)
 index={a:sorted(ns) for a,ns in byAy.items()}
 (p.DATA/'ayah-page-index.json').write_text(json.dumps(index,separators=(',',':')))
 receipt={'sourceSha256':sourceSha,'canonicalWords':len(logical),'legacyLayoutWords':len(legacy),'vectorWords':len(allVector),'ayahs':len(byAy),'unsafeLegacyAyahs':sorted(unsafe),'legacyPageMismatch':changedPage,'textComparisonDifferences':differences,'reviewNote':'Normalized rasm comparison, not a scientific text or color approval. Any differences require independent review.'}
 (p.OUT/'canonical-map-receipt.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2))
 print('canonical',len(logical),'legacy',len(legacy),'vector',len(allVector),'ayahs',len(byAy),'changed page keys',len(changedPage),'unsafe legacy ayahs',len(unsafe),'rasm differences',len(differences))
if __name__=='__main__':main()
