"""Shrink the pictures from catch_words.py and put them inside index.html (between the CWART marks).
  python3 catch_embed.py PICTURE_FOLDER ../../index.html"""
import sys,io,json,base64,re,os
from PIL import Image
src,page=sys.argv[1:3]; op=lambda n: Image.open(os.path.join(src,n)).convert('RGBA')
def b64(im,colors):
    f=io.BytesIO(); im.quantize(colors,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(f,'PNG',optimize=True); return base64.b64encode(f.getvalue()).decode()
art={}
for f in sorted(os.listdir(src)):
    im=op(f)
    if 'det' in f or 'giz' in f: im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()); art[f[:-4]]=b64(im.resize((round(im.width*400/im.height),400),Image.LANCZOS),96); continue
    q=Image.new('RGBA',(im.height,im.height)); q.paste(im,((im.height-im.width)//2,0)); s=440 if 'carry' in f else 190   # square, so the model's middle is the picture's middle
    art[f[:-4]]=b64(q.resize((s,s),Image.LANCZOS),80 if 'carry' in f else 40)
js='/*CWART*/const CWART='+json.dumps(art,separators=(',',':'))+';/*END CWART*/'
s=open(page,encoding='utf-8').read(); s,n=re.subn(r'/\*CWART\*/.*?/\*END CWART\*/',lambda m:js,s,flags=re.S); assert n==1,'marks not found'
open(page,'w',encoding='utf-8').write(s); print(len(art),'pictures,',len(js)//1024,'KB')
