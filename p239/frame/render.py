from pathlib import Path
import io,json,hashlib
import sys
import subprocess, os
import numpy as np
from PIL import Image
D=Path(__file__).resolve().parent
B=Image.open(sys.argv[1] if len(sys.argv)>1 else D.parents[1]/'p235/reference.png').convert('RGBA')
assert B.size==(725,1234)
v=subprocess.check_output(["inkscape",str(D/"p239-joined-emerald-frame.svg"),"--export-width=2175","--export-type=png","--export-filename=-"],env={**os.environ,"XDG_CONFIG_HOME":"/tmp","XDG_CACHE_HOME":"/tmp"})
vec=Image.open(io.BytesIO(v)).convert('RGBA')
vec.save(D/'p239-frame-3x.png')
L=vec.resize(B.size,Image.Resampling.LANCZOS)
for y in range(98,1170):
 L.paste((0,0,0,0),(18,y,707,y+1))
I=Image.alpha_composite(B,L)
# Clear only ornaments that were in the old two decorative strips. The old Quran raster stays intact.
# Native antialiased rails have an opaque vector face so no previous art survives underneath.
def glyph(box,move,white=False):
 c=B.crop(box); a=np.asarray(c.convert('RGB'),dtype=np.float32)
 if white:
  mx=a.max(2);mn=a.min(2)
  aa=np.clip((mn-100)/105,0,1)*np.clip((75-(mx-mn))/45,0,1)
 else:
  yy=a@np.array([.30,.56,.14])
  aa=np.clip((243-yy)/100,0,1)*np.clip((36-(a.max(2)-a.min(2)))/20,0,1)
 mask=Image.fromarray((aa*255+0.5).astype(np.uint8))
 if white:
  c=Image.new('RGBA',mask.size,'#fffdf3')
 c.putalpha(mask)
 I.alpha_composite(c,move)
 return int((aa>.3).sum())
# The only translated glyph is the page number, which is lifted into the center of the new plate.
counts=[glyph((294,36,431,67),(294,35)),glyph((126,30,164,60),(126,30),True),glyph((568,31,598,59),(568,31),True),glyph((358,1199,370,1215),(357,1189))]
cb=(18,98,707,1170)
assert I.crop(cb).tobytes()==B.crop(cb).tobytes()
assert min(counts)>25,counts
I.convert('RGB').save(D/'p239-page3-proof.png',optimize=True)
I.convert('RGB').save(D/'p239-page3-preview.jpg',quality=91,subsampling=0,optimize=True)
out=Image.new('RGB',(725,192),'#eee');out.paste(I.crop((0,0,725,100)),(0,0));out.paste(I.crop((0,1165,725,1234)),(0,119));out.save('/tmp/p239-new-tb.png')
(D/'proof.json').write_text(json.dumps({'protected_box':cb,'unchanged_pixels':689*1072,'protected_rgb_sha256':hashlib.sha256(I.crop(cb).convert('RGB').tobytes()).hexdigest(),'glyph_pixel_counts':counts,'frame_dimensions':I.size},indent=2)+'\n')
