"""Restore P423 integrated owner QA source from this exact repository checkpoint.
Usage: python restore.py /path/to/basair-tafsir-updates /path/to/signed-v715.apk
No network, CI, signing, release or Drive upload."""
from pathlib import Path
import shutil,subprocess,sys,hashlib
D=Path(__file__).resolve().parent; R=Path(sys.argv[1]).resolve();A=Path(sys.argv[2]).resolve()
assert hashlib.file_digest(A.open('rb'),'sha256').hexdigest()=='727915cd8401a20431017f644d1bcdb1a4178a9cf1ac4d9bdd226537dae23b5b'
SRC=D/'source';SRC.mkdir(exist_ok=True)
M=R/'p121/owner-qa/modules/tilawa/p423'
C=R/'p121/owner-qa/candidates/p423'
paths=[M/x for x in ['p399-digital-visible-ink.js','p415-landscape-follow.js','p189-size-shortcut-native-tools.js','p371-audio-page-time.js','p371-follow-settings.js','p412-landscape-spread.js','p414-landscape-fold.js','p423-offline-naskh.css','p423-page-layout.js','p423-display-tools.js']]
paths += [C/'audio/core-v715-to-v716-audio.patch',C/'layout/core-v715-to-v716-layout.patch',C/'layout/core-v715-to-v716-kufi.patch',C/'layout/core-v715-to-v716-moving-layout.patch']
for p in paths:
 assert p.is_file(),p
 shutil.copyfile(p,SRC/p.name)
subprocess.run([sys.executable,str(D/'assemble.py'),str(A)],check=True)
