"""P228 reference-derived page3 proof. No live reader activation.
Requires exact owner reference and pinned original page3. No generated Quran glyphs."""
from PIL import Image, ImageDraw, ImageFont
import numpy as np, cv2, hashlib, argparse
from pathlib import Path
def gitblob(b):return hashlib.sha1(('blob '+str(len(b))+'\0').encode()+b).hexdigest()
def main(ref_path,source_path,out):
    ref=Image.open(ref_path).convert('RGB'); assert ref.size==(1229,1536)
    raw=Path(source_path).read_bytes();assert gitblob(raw)=='8382eee9e997d5d8b2b097812907fb302fae652c'
    orig=Image.open(source_path).convert('RGB');assert orig.size==(807,1205)
    top=np.array(ref.crop((0,0,1229,295)))
    bottom=np.array(ref.crop((0,1290,1229,1536)))
    def clear_glyphs(arr,box,kind):
        x,y,r,b=box;roi=arr[y:b,x:r];z=roi.astype(int)
        if kind=='dark':mask=(z.mean(2)<190).astype('uint8')*255
        else:mask=((z[:,:,0]>105)&(z[:,:,1]>145)&(z[:,:,2]>95)).astype('uint8')*255
        mask=cv2.dilate(mask,np.ones((5,5),np.uint8));arr[y:b,x:r]=cv2.inpaint(roi,mask,5,cv2.INPAINT_TELEA)
    clear_glyphs(top,(430,113,799,222),'dark')
    clear_glyphs(top,(248,151,299,191),'light')
    clear_glyphs(top,(939,150,978,192),'light')
    clear_glyphs(bottom,(591,111,637,170),'dark')
    top=Image.fromarray(top);bottom=Image.fromarray(bottom)
    title=orig.crop((159,10,291,55));a=np.array(title).astype(float);lum=a@np.array([.299,.587,.114]);opacity=np.clip((190-lum)/155,0,1);rgba=Image.fromarray(np.dstack([np.zeros_like(a).astype('uint8'),(opacity*255).astype('uint8')]),'RGBA')
    rgba=rgba.resize((296,101),Image.Resampling.LANCZOS);top.paste(rgba,(466,110),rgba)
    font='/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf'
    td=ImageDraw.Draw(top);td.text((273,170),'٢٨٦',font=ImageFont.truetype(font,36),anchor='mm',fill='#fff9e8',direction='rtl');td.text((958,170),'٢',font=ImageFont.truetype(font,39),anchor='mm',fill='#fff9e8')
    ImageDraw.Draw(bottom).text((615,143),'٣',font=ImageFont.truetype(font,61),anchor='mm',fill='#1c150d')
    W,H=1007,1504;TH,BH=148,110;body=H-TH-BH
    outim=Image.new('RGB',(W,H),'#fbf8ef');outim.paste(top.resize((W,TH),Image.Resampling.LANCZOS),(0,0));outim.paste(bottom.resize((W,BH),Image.Resampling.LANCZOS),(0,H-BH))
    stripw=round(77*W/1229)
    for x,box in [(0,(0,600,77,601)),(W-stripw,(1152,600,1229,601))]:
        outim.paste(ref.crop(box).resize((stripw,body),Image.Resampling.NEAREST),(x,TH))
    crop=orig.crop((65,67,742,1139));scale=min((W-2*stripw-18)/crop.width,(body-12)/crop.height);sz=(round(crop.width*scale),round(crop.height*scale));pos=((W-sz[0])//2,TH+(body-sz[1])//2)
    outim.paste(crop.resize(sz,Image.Resampling.LANCZOS),pos)
    outim.save(out)
    print('preview:',out,'size:',outim.size,'source crop:',crop.size,'display:',sz,'position:',pos,'scale:',scale)
    print('sha256:',hashlib.sha256(Path(out).read_bytes()).hexdigest())
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('reference');p.add_argument('original');p.add_argument('output');a=p.parse_args();main(a.reference,a.original,a.output)
