"""Verse ornament proof. Works only on the exact approved page-3 frame."""
from pathlib import Path
import sys,hashlib,json
from PIL import Image
import numpy as np
D=Path(__file__).resolve().parent
name=sys.argv[2] if len(sys.argv)>2 else "green"
path=Path(sys.argv[1]) if len(sys.argv)>1 else D.parent/'p241/p241-page3-page2-frame.png'
assert hashlib.sha256(path.read_bytes()).hexdigest()=='08aff4104af9c95c8237c5c19412380ec52473b82860ee9d332926fe05715413'
base=Image.open(path).convert('RGB'); assert base.size==(725,1234)
a=np.asarray(base)
# Reviewed outer medallion extents, only. Never infer a glyph mask on unrelated pages.
boxes=[(533,185,569,250),(198,256,234,321),(41,327,77,391),(498,468,534,532),
 (180,538,216,602),(143,608,178,673),(204,679,239,743),(138,821,173,885),
 (334,959,369,1024),(405,1031,441,1095),(41,1098,77,1164)]
def ornament(z):
 z=z.astype(float);r,g,b=np.moveaxis(z,2,0)
 # Purple ink is confined to the little decorative petals. The digits and their ivory seats are excluded.
 pigment=(b-g>6)&(r-g>3)&(g<225)&(b>=r-10)&(b-r>-12)
 luma=.28*r+.56*g+.16*b
 return pigment,luma,np.clip((np.minimum(b-g,(r-g)*1.6)-4)/26,0,1)
out=a.copy();allowed=np.zeros(a.shape[:2],bool); proof=[]
palette=np.array(json.loads((D/"palettes.json").read_text())[name],float)
for number,(x0,y0,x1,y1) in enumerate(boxes,6):
 q=a[y0:y1,x0:x1]; v=q.reshape(-1,3)
 ok,luma,blend=ornament(q)
 yy,xx=np.indices(ok.shape)
 dx=xx-(q.shape[1]-1)/2
 dy=yy-((y0+y1)//2-y0)
 digit_guard=(np.abs(dx)<=10)&(np.abs(dy)<=14)
 # Warm the filigree only along its narrow upper and lower belt. Never colour the digit seat.
 grey=np.ptp(q,axis=2)<24
 belt=(np.abs(dy)>=10)&(np.abs(dy)<=18)&((dx/(q.shape[1]*.47))**2+(dy/23)**2<1)&grey&(luma>=72)&(luma<=199)&~digit_guard
 ok=(ok|belt)&~digit_guard
 # Keep the number and entire surrounding label seat pixel-identical, even if the pigment threshold changes.
 mid=(y0+y1)//2
 ok[mid-9-y0:mid+9-y0]=False
 target=np.stack([np.interp(luma,[42,83,117,150,209],palette[:,i]) for i in range(3)],2)
 gold=np.stack([np.interp(luma,[72,126,169,199],[55,145,201,229]),
                np.interp(luma,[72,126,169,199],[45,111,160,190]),
                np.interp(luma,[72,126,169,199],[29,57,94,132])],2)
 target=np.where(belt[...,None],gold,target)
 f=np.where(belt,.85,np.clip(blend*1.2,0,1))
 changed=np.rint(q+(target-q)*f[...,None]).clip(0,255).astype(np.uint8)
 out[y0:y1,x0:x1][ok]=changed[ok]
 allowed[y0:y1,x0:x1]=ok
 ch=(out[y0:y1,x0:x1]!=q).any(axis=2)
 assert ch.sum()>100
 assert np.array_equal(out[mid-9:mid+9,x0:x1],a[mid-9:mid+9,x0:x1])
 proof.append({'verse':number,'ornament_box':[x0,y0,x1,y1],'changed_pixels':int(ch.sum())})
assert not ((out!=a).any(axis=2)&~allowed).any()
assert np.array_equal(out[:98],a[:98]) and np.array_equal(out[1170:],a[1170:])
result=Image.fromarray(out)
if name=='green':
 result.save(D/'p242-page3-matching-verse-markers.png',optimize=True)
 result.save(D/'p242-page3-matching-verse-markers.jpg',quality=93,subsampling=0,optimize=True)
(D/f'proof-{name}.json').write_text(json.dumps({'approval_reference':'P241','digits_and_frame_exact':True,'scope':'Only page 3 proof','medallions':proof},indent=2)+'\n')
# The decoration-only overlay is available for preview and can be integrated by palette, without replacing any glyphs.
pixels=(out!=a).any(axis=2)
rgba=np.concatenate((np.where(pixels[...,None],out,0),(pixels*255).astype(np.uint8)[...,None]),axis=2)
Image.fromarray(rgba).save(D/f'overlay-{name}.png',optimize=True)
result.crop((536,195,566,240)).resize((90,135),Image.Resampling.NEAREST).save(D/f'swatch-{name}.png')
