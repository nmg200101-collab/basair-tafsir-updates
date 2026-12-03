"""Page 3 V4: native-pixel reading field, clean white paper, compact reference ornaments.
Offline proof; no native reader or OTA changes. Exact original page 3 only."""
from PIL import Image, ImageDraw, ImageFont
import numpy as np, cv2, hashlib, argparse, json
from pathlib import Path
FONT='/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf'
W,TH,BH,SW=725,98,64,18
CROP=(65,67,742,1139)
H=TH+BH+CROP[3]-CROP[1]
PAPER=(255,255,255)
def gitblob(b):return hashlib.sha1(('blob '+str(len(b))+'\0').encode()+b).hexdigest()
def clear(arr,box,kind):
    x,y,r,b=box;roi=arr[y:b,x:r];z=roi.astype(int)
    mask=((z.mean(2)<190) if kind=='dark' else ((z[:,:,0]>105)&(z[:,:,1]>145)&(z[:,:,2]>95))).astype('uint8')*255
    mask=cv2.dilate(mask,np.ones((5,5),np.uint8));arr[y:b,x:r]=cv2.inpaint(roi,mask,5,cv2.INPAINT_TELEA)
def band(im,h):
    out=Image.new('RGB',(W,h),PAPER)
    for x,box,w in [(0,(0,0,77,im.height),SW),(SW,(77,0,1152,im.height),W-2*SW),(W-SW,(1152,0,1229,im.height),SW)]:
        out.paste(im.crop(box).resize((w,h),Image.Resampling.LANCZOS),(x,0))
    return out
def mx(x):return SW+(x-77)*(W-2*SW)/1075
def font(n):return ImageFont.truetype(FONT,n)
def main(reference,source,output):
    ref=Image.open(reference).convert('RGB');assert ref.size==(1229,1536)
    raw=Path(source).read_bytes();assert gitblob(raw)=='8382eee9e997d5d8b2b097812907fb302fae652c'
    orig=Image.open(source).convert('RGB');assert orig.size==(807,1205)
    top=np.array(ref.crop((0,0,1229,295)));bottom=np.array(ref.crop((0,1290,1229,1536)))
    clear(top,(430,113,799,222),'dark');clear(top,(228,108,316,194),'light');clear(top,(914,108,1003,195),'light');clear(bottom,(591,111,637,170),'dark')
    top=band(Image.fromarray(top),TH);bottom=band(Image.fromarray(bottom),BH)
    d=ImageDraw.Draw(top)
    # Metadata, not Quran text: actual page 3 begins at 2:6 and ends at 2:16.
    d.text((W/2,51),'سورة البقرة',font=font(33),fill='#171b16',anchor='mm',direction='rtl')
    for x,label,num in [(273,'الآيات','٦–١٦'),(958,'الجزء','١')]:
        cx=mx(x)
        d.ellipse((cx-32,29,cx+32,65),fill='#07613b')
        d.text((cx,38),label,font=font(16),fill='#ffffff',anchor='mm',direction='rtl')
        if label=='الآيات':
            d.text((cx-15,55),'٦',font=font(18),fill='#ffffff',anchor='mm')
            d.line((cx-5,55,cx+3,55),fill='#ffffff',width=1)
            d.text((cx+15,55),'١٦',font=font(18),fill='#ffffff',anchor='mm')
        else:
            d.text((cx,55),num,font=font(18),fill='#ffffff',anchor='mm')
    fd=ImageDraw.Draw(bottom)
    fd.rounded_rectangle((W/2-13,28,W/2+13,48),radius=3,fill='#fffdf2')
    fd.text((W/2,38),'٣',font=font(25),fill='#171b16',anchor='mm')
    a=np.array(orig.crop(CROP));z=a.astype(np.int16);lo=z.min(2);neutral=z.max(2)-lo
    # Remove only near-white neutral paper pixels. Do not sharpen, threshold,
    # resize or rewrite Quran ink or verse-number glyphs.
    paper=(lo>=248)&(neutral<=5)
    out=a.copy();out[paper]=255
    assert np.array_equal(a[~paper],out[~paper])
    # Original verse medallions are kept intact for this clarity proof.
    result=Image.new('RGB',(W,H),PAPER)
    result.paste(top,(0,0));result.paste(bottom,(0,H-BH))
    for x,box in [(0,(0,600,77,601)),(W-SW,(1152,600,1229,601))]:
        result.paste(ref.crop(box).resize((SW,H-TH-BH),Image.Resampling.LANCZOS),(x,TH))
    pos=((W-a.shape[1])//2,TH);result.paste(Image.fromarray(out),pos)
    assert np.array_equal(np.array(result.crop((pos[0],pos[1],pos[0]+a.shape[1],pos[1]+a.shape[0]))),out)
    result.save(output)
    print(json.dumps({'size':[W,H],'source_crop':CROP,'position':pos,'scale':1,'source_gitblob':gitblob(raw),'paper_pixels':int(paper.sum()),'all_nonpaper_pixels_identical':True,'sha256':hashlib.sha256(Path(output).read_bytes()).hexdigest()},ensure_ascii=False))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('reference');p.add_argument('original');p.add_argument('output');a=p.parse_args();main(a.reference,a.original,a.output)
