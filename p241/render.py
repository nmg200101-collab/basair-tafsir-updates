from pathlib import Path
import hashlib,json,sys
import numpy as np
from PIL import Image, ImageDraw
D=Path(__file__).resolve().parent
reader=Image.open(sys.argv[1] if len(sys.argv)>1 else D.parent/'p235/reference.png').convert('RGB')
opening=Image.open(sys.argv[2] if len(sys.argv)>2 else D/'opening-page2.png').convert('RGB')
assert reader.size==(725,1234) and opening.size==(843,1140)
verified='8cef48e3429d0d4f03b625258861814a11fa548c1ca8599743d06c4269c7c51d'
protected=(18,98,707,1170); assert hashlib.sha256(reader.crop(protected).tobytes()).hexdigest()==verified
R=Image.Resampling.LANCZOS
out=reader.copy()
def part(box,dst):
 left,top,right,bottom=dst
 out.paste(opening.crop(box).resize((right-left,bottom-top),R),(left,top))
# Use actual page 2 frame material on all four rails, including matched corner blocks.
part((0,365,39,775),(0,17,18,1217))
part((804,365,843,775),(707,17,725,1217))
part((190,0,311,32),(18,0,707,17))
part((192,1109,311,1140),(18,1217,707,1234))
for box,where in [
 ((0,0,39,32),(0,0,18,17)),((804,0,843,32),(707,0,725,17)),
 ((0,1109,39,1140),(0,1217,18,1234)),((804,1109,843,1140),(707,1217,725,1234))]:part(box,where)
# Carry the continuous engraved bands across, without splicing individual motifs.
# Only the named strips use a compact vertical fit; the reader interior never scales.
# Preserve the actual heading calligraphy at one scale, separate from the compact band.
raw=np.array(opening)
header=raw.copy()
glyph=(322,78,522,149)
x0,y0,x1,y1=glyph
for y in range(y0,y1):
 header[y,x0:x1]=np.array([255,255,255],dtype=np.uint8)
head=Image.fromarray(header)
out.paste(head.crop((38,31,805,166)).resize((689,74),R),(18,17))
part((370,0,473,31),(316,0,409,17))
clip=opening.crop(glyph)
arr=np.asarray(clip).astype(float)
hi=arr.max(2);lo=arr.min(2)
aa=np.clip((248-arr.mean(2))/8,0,1)*np.clip((110-(hi-lo))/50,0,1)
mark=clip.convert('RGBA');mark.putalpha(Image.fromarray((aa*255).astype(np.uint8)))
mark=mark.resize((116,41),R)
out.paste(mark,(304,43),mark)
part((93,145,160,157),(18,91,707,98))
# Use the whole footer band and repaint nothing but its digit socket.
foot=opening.copy()
ra=np.array(foot)
for y in range(1048,1087):
 for x in range(407,437):
  ra[y,x]=ra[y,403]
foot=Image.fromarray(ra)
for x0,x1,tx0,tx1 in [(38,330,18,310),(330,513,310,415),(513,805,415,707)]:
 out.paste(foot.crop((x0,1016,x1,1109)).resize((tx1-tx0,47),R),(tx0,1170))
# Restore the same exact page-3 range and juz labels as patches in the new border.
# Their edge masks follow the original gold contours, so the opening vines can continue behind.
def seat(box,pts,xy):
 c=reader.crop(box).convert('RGBA')
 m=Image.new('L',c.size); ImageDraw.Draw(m).polygon(pts,fill=255)
 c.putalpha(m)
 out.paste(c,xy,c)
points=[(2,28),(9,24),(17,13),(31,6),(48,4),(65,7),(76,13),(82,22),(87,27),(82,35),(75,43),(64,49),(35,51),(20,45),(12,39)]
seat((99,20,189,74),points,(108,30))
seat((535,20,625,74),points,(528,30))
# Copy only the genuine digit 3, with its original ink/anti-alias pixels.
num=reader.crop((358,1199,370,1215))
A=np.asarray(num);a=np.clip((247-A.mean(2))/75,0,1)
mask=Image.fromarray((255*a).astype('uint8'))
out.paste(num,(357,1187),mask)
assert reader.crop(protected).tobytes()==out.crop(protected).tobytes()
out.save(D/'p241-page3-page2-frame.png',optimize=True)
out.save(D/'p241-page3-page2-frame.jpg',quality=93,subsampling=0,optimize=True)
v=Image.new('RGB',(725,195),'#eee');v.paste(out.crop((0,0,725,100)),(0,0));v.paste(out.crop((0,1167,725,1234)),(0,119));v.save('/tmp/p241-bands.png')
record={'page2_png_sha256':hashlib.sha256((Path(sys.argv[2]) if len(sys.argv)>2 else D/'opening-page2.png').read_bytes()).hexdigest(),'preserved_page3_reading_rgb_sha256':verified,'unchanged_interior_pixels':689*1072,'opening_page_changed':False,'scope':'Page 3 rendering proof only. No live asset touched.'}
(D/'proof.json').write_text(json.dumps(record,indent=2)+'\n')
