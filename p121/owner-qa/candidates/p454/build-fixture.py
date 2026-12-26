"""Build local QA-only BASMUS01 from 604 exact canonical JPEGs.
Do not distribute this as the owner's official package.
"""
from pathlib import Path
import json,hashlib,struct
base=Path(__file__).parent
src=Path('p452-fixture/overlay305/modules/tilawa/p262-local-bundle.json').read_text()
rows=json.loads(src.split('=',1)[1].split(';})(window)',1)[0])['pages']
files=[base/'fixtures'/f'{i}.jpg' for i in range(1,605)]
for row,f in zip(rows,files):
 assert hashlib.sha256(f.read_bytes()).hexdigest()==row['sourceHash'],row['page']
out=base/'qa-mushaf-604.basair'
with out.open('wb') as w:
 w.write(b'BASMUS01');w.write(struct.pack('<604I',*[f.stat().st_size for f in files]))
 for f in files:w.write(f.read_bytes())
print('VERIFIED',len(files),'package bytes',out.stat().st_size,'sha256',hashlib.sha256(out.read_bytes()).hexdigest())
