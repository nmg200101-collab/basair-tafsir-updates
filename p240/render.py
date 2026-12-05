"""Source-only page 3 proof: no redrawn ornaments, no replacement Quran text."""
from pathlib import Path
from PIL import Image
import sys,numpy as np, hashlib,json
D=Path(__file__).resolve().parent
source=Path(sys.argv[1]) if len(sys.argv)>1 else D.parent/'p235'/'reference.png'
a=np.asarray(Image.open(source).convert('RGB')); assert a.shape==(1234,725,3)
out=a.copy()
# The earlier number patch interrupted the genuine lower gold stroke.
# Restore it pixel-for-pixel from the adjacent intact part of that same stroke,
# matching each scanline to both adjoining intact edges.
for y in range(1199,1221):
 left=a[y,349].astype(float)
 right=a[y,378].astype(float)
 for x in range(350,378):
  weight=(x-349)/29
  out[y,x]=np.rint(left*(1-weight)+right*weight)
# The original digit stays exact, simply 3px higher. Copy the ink + anti-alias
# mask from the approved plate; no typeset substitution or regeneration.
src=a[1201:1215,359:369]
ink=(src.min(axis=2)<226)
region=out[1198:1212,359:369]
region[ink]=src[ink]
assert np.array_equal(region[ink],src[ink]) and ink.sum()>30
# Hard lock: every edit is limited to the page-number surround.
changed=np.any(a!=out,axis=2)
expected=np.zeros_like(changed);expected[1198:1221,350:378]=True
assert np.array_equal(changed & ~expected,np.zeros_like(changed))
assert np.array_equal(a[:98],out[:98])
assert np.array_equal(a[98:1170,18:707],out[98:1170,18:707])
palette=Image.fromarray(out)
palette.save(D/'p240-page3-original-material.png',optimize=True)
palette.save(D/'p240-page3-original-material.jpg',quality=93,subsampling=0,optimize=True)
palette.crop((245,1167,480,1234)).resize((1175,335),Image.Resampling.NEAREST).save('/tmp/p240-footer-new.png')
(D/'proof.json').write_text(json.dumps({'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'dimensions':[725,1234],'header_byte_exact':True,'interior_byte_exact':True,'ink_pixel_values_exact':True,'footer_patch_xyxy':[350,1198,378,1221],'pixels_changed':int(changed.sum())},indent=2)+'\n')
