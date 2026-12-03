"""P228 reference artwork proof; offline only. Requires the owner-provided
reference PNG and the two pinned original JPEGs. No live reader changes."""
import argparse, hashlib
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import cv2

PINS={1:"d74878bf53a618d70bb770730df87acdde24025d",2:"7f1fabab86348840d7c813714891d846b0f7109e"}
def gitblob(raw):
    return hashlib.sha1(("blob "+str(len(raw))+"\0").encode()+raw).hexdigest()
def solid_component(labels,k):
    m=(labels==k).astype("uint8")*255
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    filled=np.zeros_like(m)
    cv2.drawContours(filled,cs,-1,255,cv2.FILLED)
    return filled
def frame_from_reference(path):
    ref=np.array(Image.open(path).convert("RGB"))
    assert ref.shape==(1536,1024,3),"Unexpected reference size"
    r,g,b=ref.transpose(2,0,1).astype(int)
    mask=((r>205)&(g>200)&(b>175)&(r-b<48)&(g-b<38)).astype("uint8")*255
    _,labels,stats,_=cv2.connectedComponentsWithStats(mask,8)
    expected=[(512,750,700000),(520,154,40000),(495,1445,10000)]
    for x,y,minarea in expected:
        k=labels[y,x]
        if not k:
            vals=labels[y-15:y+16,x-25:x+26];ids,ct=np.unique(vals[vals>0],return_counts=True);k=ids[np.argmax(ct)]
        assert stats[k,4]>=minarea
        ref[solid_component(labels,k)>0]=(255,255,255)
    return Image.fromarray(ref).resize((843,1140),Image.Resampling.LANCZOS)
def render(page,path,frame,font):
    raw=path.read_bytes()
    assert gitblob(raw)==PINS[page],"Unexpected Quran source bytes"
    original=Image.open(path).convert("RGB")
    assert original.size==(843,1140)
    r,g,b=np.array(original).transpose(2,0,1).astype(int)
    white=((r>238)&(g>238)&(b>238)&(abs(r-b)<12)).astype("uint8")*255
    _,labels,stats,_=cv2.connectedComponentsWithStats(white[330:813,180:663],8)
    k=1+np.argmax(stats[1:,4])
    filled=cv2.erode(solid_component(labels,k),np.ones((3,3),np.uint8),iterations=1)
    assert (filled>0).sum()>150000
    crop=original.crop((180,330,663,813))
    size=(round(crop.width*1.5),round(crop.height*1.5))
    out=frame.copy()
    out.paste(crop.resize(size,Image.Resampling.LANCZOS),((843-size[0])//2,220),Image.fromarray(filled).resize(size,Image.Resampling.LANCZOS))
    title=np.array(original.crop((359,165,484,205))).astype(float)
    lum=title[:,:,0]*.299+title[:,:,1]*.587+title[:,:,2]*.114
    opacity=np.clip((193-lum)/100,0,1)
    title=Image.fromarray(np.dstack([title.astype("uint8"),(opacity*255).astype("uint8")]),"RGBA").resize((225,72),Image.Resampling.LANCZOS)
    out.paste(title,((843-225)//2,80),title)
    ImageDraw.Draw(out).text((421.5,1065),"١" if page==1 else "٢",fill="#362b1f",font=font,anchor="mm")
    return out
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--reference",required=True,type=Path)
    p.add_argument("--sources",required=True,type=Path)
    p.add_argument("--out",required=True,type=Path)
    p.add_argument("--font",default="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
    frame=frame_from_reference(a.reference);frame.save(a.out/"blank-frame.png")
    font=ImageFont.truetype(a.font,42)
    for page in (1,2):
        render(page,a.sources/(str(page)+".jpg"),frame,font).save(a.out/("opening-"+str(page)+"-proof.png"))
