import pathlib,json,base64,hashlib,datetime
p=pathlib.Path('p441');out=p/'release-test/ota300'
orig=(p/'base/release.json').read_bytes().rstrip(b'\n');assert hashlib.sha256(orig).hexdigest()=='4b8a163fc8196ede59e04bf4e90c34bf24781f856eb14e8f9c82bba6f62a31fd'
m=json.loads(base64.b64decode(json.loads(orig)['payload']));assert m['sequence']==299
t=next(x for x in m['modules'] if x['id']=='tafsir');assert t['version']==57
remove={a['path'] for a in t['assets'] if a['path'].startswith('modules/tafsir/expanded/')}
assert len(remove)==6
replace={'modules/tafsir/p439/p438-expanded.js':'p441-expanded.js','modules/tafsir/p439/p439-tafsir-packages.js':'p441-tafsir-packages.js'}
def asset(name):
 b=(p/name).read_bytes();r='modules/tafsir/p441/'+name;f=out/r;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b);return dict(path=r,kind='js',size=len(b),sha256=hashlib.sha256(b).hexdigest())
t['assets']=[asset(replace[a['path']]) if a['path'] in replace else a for a in t['assets'] if a['path'] not in remove];t['version']=58
assert len(t['assets'])==41
now=datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0)
m.update(sequence=300,id='P441-INDEPENDENT-EXPANDED-CONTENT-BOOTSTRAP',title='بصائر القرآن — فصل تحديث محتوى التفسير الموسّع',issuedAt=now.isoformat().replace('+00:00','Z'),expiresAt=(now+datetime.timedelta(days=6)).isoformat().replace('+00:00','Z'));m.pop('ownerApproval')
(out/'unsigned-payload.json').write_text(json.dumps(m,ensure_ascii=False,separators=(',',':')))
print('two JS assets only; six content assets removed from OTA manifest, unchanged catalog migration seed; existing content files stay on dedicated server')
