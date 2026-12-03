"""P228 page 3 V3 proof, not active OTA."""
from PIL import Image, ImageDraw, ImageFont
import numpy as np, cv2, hashlib, argparse, json
from pathlib import Path
FONT='/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf'
PAPER=(251,248,238)
W,H,TH,BH,SW=1007,1504,132,94,50
CROP=(65,67,742,1139)
def gitblob(b):return hashlib.sha1(('blob '+str(len(b))+'\0').encode()+b).hexdigest()
def clear_glyphs(arr,box,kind):
    x,y,r,b=box;roi=arr[y:b,x:r];z=roi.astype(int)
    mask=((z.mean(2)<190) if kind=='dark' else ((z[:,:,0]>105)&(z[:,:,1]>145)&(z[:,:,2]>95))).astype('uint8')*255
    mask=cv2.dilate(mask,np.ones((5,5),np.uint8));arr[y:b,x:r]=cv2.inpaint(roi,mask,5,cv2.INPAINT_TELEA)
def band(im,h):
    a=Image.new('RGB',(W,h))
    for x,box,w in [(0,(0,0,77,im.height),SW),(SW,(77,0,1152,im.height),W-2*SW),(W-SW,(1152,0,1229,im.height),SW)]:
        a.paste(im.crop(box).resize((w,h),Image.Resampling.LANCZOS),(x,0))
    return a
def mapx(x):return SW+(x-77)*(W-2*SW)/1075
def paper_and_markers(crop):
    a=np.array(crop);z=a.astype(np.int16);light=z.min(2);neutral=z.max(2)-light
    strength=np.clip((light-220)/30,0,1)*np.clip((24-neutral)/15,0,1)
    out=np.clip(np.rint(z-strength[:,:,None]*(255-np.array(PAPER))),0,255).astype(np.uint8)
    r,g,b=z.transpose(2,0,1);purple=(b-g>12)&(r-g>8)&(b>=r-5)&(light>45)&(light<235)
    hsv=cv2.cvtColor(a,cv2.COLOR_RGB2HSV);gold=hsv.copy();gold[:,:,0]=20;gold[:,:,1]=np.minimum(210,hsv[:,:,1].astype(int)+35)
    converted=cv2.cvtColor(gold,cv2.COLOR_HSV2RGB);out[purple]=converted[purple]
    allowed=(strength>0)|purple
    assert np.array_equal(a[~allowed],out[~allowed]),'unintended pixel change'
    darkneutral=(z.max(2)<220)&(neutral<12)
    assert np.array_equal(a[darkneutral],out[darkneutral]),'black text altered'
    return Image.fromarray(out),{'paper_pixels':int((strength>0).sum()),'ornament_pixels':int(purple.sum()),'unchanged_dark_neutral_pixels':int(darkneutral.sum()),'other_pixels_unchanged':True}
def main(ref_path,source_path,out):
    ref=Image.open(ref_path).convert('RGB');assert ref.size==(1229,1536)
    raw=Path(source_path).read_bytes();assert gitblob(raw)=='8382eee9e997d5d8b2b097812907fb302fae652c'
    orig=Image.open(source_path).convert('RGB');assert orig.size==(807,1205)
    top=np.array(ref.crop((0,0,1229,295)));bottom=np.array(ref.crop((0,1290,1229,1536)))
    clear_glyphs(top,(430,113,799,222),'dark')
    clear_glyphs(top,(232,111,311,190),'light');clear_glyphs(top,(918,111,999,192),'light')
    clear_glyphs(bottom,(591,111,637,170),'dark')
    top=band(Image.fromarray(top),TH);bottom=band(Image.fromarray(bottom),BH)
    title=np.array(orig.crop((159,10,291,55))).astype(float);lum=title@np.array([.299,.587,.114]);opacity=np.clip((190-lum)/155,0,1)
    rgba=Image.fromarray(np.dstack([np.zeros_like(title).astype('uint8'),(opacity*255).astype('uint8')]),'RGBA');rgba=rgba.crop(rgba.getbbox())
    scale=min(236/rgba.width,49/rgba.height);rgba=rgba.resize((round(rgba.width*scale),round(rgba.height*scale)),Image.Resampling.LANCZOS)
    top.paste(rgba,(round(W/2-rgba.width/2),round(72-rgba.height/2)),rgba)
    td=ImageDraw.Draw(top)
    for x,label,num in [(273,'آياتها','٢٨٦'),(958,'ترتيبها','٢')]:
        td.text((mapx(x),56),label,font=ImageFont.truetype(FONT,22),anchor='mm',fill='#fff9e8',direction='rtl')
        td.text((mapx(x),76),num,font=ImageFont.truetype(FONT,24),anchor='mm',fill='#fff9e8',direction='rtl')
    ImageDraw.Draw(bottom).text((W/2,54),'٣',font=ImageFont.truetype(FONT,35),anchor='mm',fill='#1c150d')
    body=H-TH-BH;outim=Image.new('RGB',(W,H),PAPER);outim.paste(top,(0,0));outim.paste(bottom,(0,H-BH))
    for x,box in [(0,(0,600,77,601)),(W-SW,(1152,600,1229,601))]:
        outim.paste(ref.crop(box).resize((SW,body),Image.Resampling.NEAREST),(x,TH))
    crop,checks=paper_and_markers(orig.crop(CROP));scale=min((W-2*SW-12)/crop.width,(body-8)/crop.height)
    sz=(round(crop.width*scale),round(crop.height*scale));pos=((W-sz[0])//2,TH+(body-sz[1])//2)
    outim.paste(crop.resize(sz,Image.Resampling.LANCZOS),pos);outim.save(out)
    print(json.dumps({'size':outim.size,'crop':CROP,'display':sz,'position':pos,'scale':scale,'checks':checks,'sha256':hashlib.sha256(Path(out).read_bytes()).hexdigest()},ensure_ascii=False))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('reference');p.add_argument('original');p.add_argument('output');a=p.parse_args();main(a.reference,a.original,a.output)
