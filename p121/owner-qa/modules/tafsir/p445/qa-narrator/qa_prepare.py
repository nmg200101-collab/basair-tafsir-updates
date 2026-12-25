import json,base64,re,hashlib,pathlib,os
root=pathlib.Path('p445-fixture')
web=root/'assets/www'
out=pathlib.Path('p445-narration/qa')
out.mkdir(exist_ok=True)
raw=(web/'p121/factory-seq238-data.js').read_text()
factory=json.loads(raw[raw.index('=')+1:].rstrip().rstrip(';'))
m=json.loads(base64.b64decode(json.load(open(root/'ota301.json'))['payload']))
changes={
'modules/tafsir/p435/p435-ayah-reciter-bridge.js':'p445-ayah-reciter-bridge.js',
'modules/tafsir/p439/p439-narrator-layout.js':'p445-narrator-layout.js',
'modules/tafsir/p435/p435-narrator.css':'p445-narrator.css'}
integrated=os.environ.get('P445_READER')=='1'
if integrated:changes.update({
'modules/tafsir/p443/p443-manual-feed.js':'p445-manual-feed.js',
'modules/tafsir/p443/p443-source.js':'p445-source.js',
'modules/tafsir/p443/p443-expanded.js':'p445-expanded.js'})
verified=0
for mod in m['modules']:
 for a in mod['assets']:
  path=a['path']
  if (root/'overlay301'/path).is_file():
   data=(root/'overlay301'/path).read_bytes()
  else:data=base64.b64decode(factory[path])
  assert len(data)==a['size'] and hashlib.sha256(data).hexdigest()==a['sha256'],path
  verified+=1
  if path in changes:
   cand=(pathlib.Path('p445-narration/candidate')/changes[path])
   if not cand.is_file():cand=pathlib.Path('p445-reader/candidate')/changes[path]
   data=cand.read_bytes()
   path='modules/tafsir/p445/'+changes[path]
   a.update(path=path,size=len(data),sha256=hashlib.sha256(data).hexdigest())
  factory[path]=base64.b64encode(data).decode()
(out/'factory-seq238-data.js').write_text('window.__BASAIR_FACTORY_247__='+json.dumps(factory,separators=(',',':'))+';')
script=(web/'p121/universal-updates.js').read_text()
# Local QA only: load verified factory bytes with exact OTA301 module order + three candidate substitutions. No release mutation.
new='  var FACTORY='+json.dumps({'sequence':301,'module':m['modules'][0],'modules':m['modules']},separators=(',',':'))+';'
script=re.sub(r'^  var FACTORY=.*$',lambda _:new,script,count=1,flags=re.M)
(out/'universal-updates.js').write_text(script)
print('Integrated reader?',integrated,'Verified baseline assets',verified,'Candidate paths',len(changes), 'factory payload bytes', (out/'factory-seq238-data.js').stat().st_size)
