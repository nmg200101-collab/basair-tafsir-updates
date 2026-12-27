"""Recreate the four QA input recordings using their pinned public CC0 source versions."""
from pathlib import Path
import json,hashlib,re,urllib.request,subprocess
p=Path(__file__).parent/'audio-source';p.mkdir(exist_ok=True)
for r in json.loads((Path(__file__).parent/'source-provenance.json').read_text()):
 n=r['surah'];assert r['license']=='CC0' and r['url'].startswith('https://upload.wikimedia.org/')
 path=p/f'{n:03}-original.mp3';raw=urllib.request.urlopen(urllib.request.Request(r['url'],headers={'User-Agent':'BasairQuranOfflineQA/1.0 (CC0 recitation, source credits retained)'}),timeout=60).read()
 assert len(raw)==r['size'] and hashlib.sha256(raw).hexdigest()==r['originalSha256'] and hashlib.sha1(raw).hexdigest()==r['sha1']
 path.write_bytes(raw);out=p/f'{n:03}-64k.mp3'
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(path),'-map_metadata','-1','-vn','-ac','1','-ar','44100','-codec:a','libmp3lame','-b:a','64k',str(out)],check=True)
 assert len(out.read_bytes())==r['encodedBytes'] and hashlib.sha256(out.read_bytes()).hexdigest()==r['encodedSha256'],'Encoder output changed; review before pin change'
(p/'verified.json').write_text((Path(__file__).parent/'source-provenance.json').read_text())
