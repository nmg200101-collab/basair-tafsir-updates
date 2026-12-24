"""Restore P424 exact source checkpoint against original-signed V716.
Usage: python restore.py /path/to/basair-tafsir-updates /path/to/signed-v716.apk
No network, CI, signing, release or upload.
"""
from pathlib import Path
import shutil,subprocess,sys,hashlib,json
D=Path(__file__).resolve().parent; R=Path(sys.argv[1]).resolve(); A=Path(sys.argv[2]).resolve()
assert hashlib.file_digest(A.open('rb'),'sha256').hexdigest()=='c1bbbfbb0223e8945277336dee0ad7dce0484c34b696889eca7f86577d4eaf23'
SRC=D/'source';SRC.mkdir(exist_ok=True)
candidate=R/'p121/owner-qa/candidates/p424'
plan=json.loads((candidate/'module-plan.json').read_text())
shutil.copyfile(candidate/'module-plan.json',SRC/'module-plan.json')
modules=R/'p121/owner-qa/modules/tilawa/p424'
paths=[modules/e['file'] for e in plan['replace']+plan.get('add',[])]
paths += [candidate/'audio/core-v716-p424-natural-audio.patch']
paths += [candidate/'updater'/n for n in ['universal-updates.js','home-v1-clean.js','app-release-info.js','navigation-resilience-p79.js','remote-updates.js']]
for p in paths:
 assert p.is_file(),p
 shutil.copyfile(p,SRC/p.name)
subprocess.run([sys.executable,str(D/'assemble.py'),str(A)],check=True)
