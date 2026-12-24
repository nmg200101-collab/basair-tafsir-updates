import json,pathlib,hashlib,sys,re
root=pathlib.Path(sys.argv[1]);manifest=json.loads((root/'manifest.json').read_text())
assert manifest['pages']==604
seen=set();prev=(0,0,0);words=badges=0;types={}
for m in manifest['manifest']:
 p=m['page'];s=(root/'pages'/f'page-{p:03d}.js').read_text()
 raw=s[s.index('({')+1:s.rfind(')')];assert hashlib.sha256(raw.encode()).hexdigest()==m['sha256'],p
 data=json.loads(raw);assert data['page']==p
 rows=[r['line'] for r in data['lines']];assert rows==sorted(set(rows)) and all(1<=r<=15 for r in rows),(p,rows)
 loc=[]
 for r in data['lines']:
  types[r['type']]=types.get(r['type'],0)+1
  for word in r.get('words',[]):
   k=tuple(map(int,word['location'].split(':')));assert k>prev and k not in seen,(p,k,prev)
   assert word['word'].strip()
   seen.add(k);prev=k;loc.append(word['location'])
   match=re.search(r'\s+([٠-٩]+)$',word['word'])
   if match:assert int(match[1])==k[1],(p,k,match[1]);badges+=1
 assert len(loc)==m['words'] and loc[0]==m['first'] and loc[-1]==m['last'],p
 words+=len(loc)
assert words==manifest['unique_ordered_word_positions']
print(json.dumps({'pages':604,'unique_words':words,'verified_verse_badges':badges,'rows_by_type':types},ensure_ascii=False))
