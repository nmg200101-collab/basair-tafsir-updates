"""Verify the bundled unmodified Noto fallback includes all authored signs."""
from pathlib import Path
from fontTools.ttLib import TTFont
from io import BytesIO
import base64,hashlib,json,re,sys
css=Path(sys.argv[1]).read_text();font=base64.b64decode(re.search(r'data:font/woff2;base64,([A-Za-z0-9+/=]+)',css)[1],validate=True)
assert hashlib.sha256(font).hexdigest() in css and 'SIL OPEN FONT LICENSE' in css
mapping=TTFont(BytesIO(font)).getBestCmap();symbols=set()
for p in Path(sys.argv[2]).glob('page-*.js'):
 raw=p.read_text();q=json.loads(raw[raw.index('({')+1:raw.rfind(')')])
 for l in q['lines']:
  for word in [l.get('text','')]+[w['word'] for w in l.get('words',[])]:symbols.update(map(ord,word))
missing=symbols-set(mapping);assert not missing,missing
print(json.dumps({'offline_font_bytes':len(font),'authored_codepoints':len(symbols),'missing':len(missing),'sha256':hashlib.sha256(font).hexdigest()}))
