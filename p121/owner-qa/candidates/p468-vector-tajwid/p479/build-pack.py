"""Build chapter-audio QA files from 4 individually verified CC0 recordings.
No clipping, tempo change, ayah segmentation or other-reciter mapping."""
import json,struct,hashlib
from pathlib import Path
p=Path(__file__).parent;src=p/'audio-source';sha=lambda b:hashlib.sha256(b).hexdigest()
rows=json.loads((src/'verified.json').read_text())
entries=[]
for r in sorted(rows,key=lambda x:x['surah']):
 assert r['license']=='CC0'
 b=(src/f'{r["surah"]:03}-64k.mp3').read_bytes();assert sha(b)==r['encodedSha256'] and len(b)==r['encodedBytes']
 entries.append(dict(surah=r['surah'],size=len(b),sha256=sha(b),durationMs=round(r['duration']*1000),license='CC0-1.0',source=r['source'],originalSha256=r['originalSha256'],sourceTimestamp=r['timestamp']))
def build(es,name):
 header=dict(schema='basair-audio-chapters-v1',reciter='aaqib-azeez',riwayah='hafs-an-asim',encoding='mp3-mono-64kbps-44100',kind='chapter',entries=es)
 m=json.dumps(header,ensure_ascii=False,separators=(',',':')).encode();b=b'BQAUCH01'+struct.pack('<I',len(m))+m+b''.join((src/f'{e["surah"]:03}-64k.mp3').read_bytes() for e in es)
 (p/name).write_bytes(b);print(name,len(b),sha(b))
for e in entries:build([e],f'Basair-Audio-Aaqib-{e["surah"]:03}-QA.basair')
build(entries,'Basair-Audio-Aaqib-001-112-114-QA.basair')
(p/'audio-pins.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n')
print('original',sum(r['size'] for r in rows),'compressed',sum(r['encodedBytes'] for r in rows))
