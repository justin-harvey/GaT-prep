"""Shrink the pictures from team_up.py and put them inside index.html (between the TEAMART marks).
  python3 team_embed.py PICTURE_FOLDER ../../index.html"""
import sys,io,json,base64,re,os
from PIL import Image
src,page=sys.argv[1:3]; op=lambda n: Image.open(os.path.join(src,n)).convert('RGBA')
def b64(im,colors):
    f=io.BytesIO(); im.quantize(colors,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(f,'PNG',optimize=True); return base64.b64encode(f.getvalue()).decode()
art={}
for f in sorted(os.listdir(src)):
    im=op(f)
    if f=='t-duo.png': im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()); art['t-duo']=b64(im.resize((820,round(im.height*820/im.width)),Image.LANCZOS),112); continue
    q=Image.new('RGBA',(im.height,im.height)); q.paste(im,((im.height-im.width)//2,0)); s=300 if 'badge' in f or 'basket' in f else 176 if 'ship' in f else 150 if 't-al' in f else 220   # square, so the model's middle is the picture's middle
    art[f[:-4]]=b64(q.resize((s,s),Image.LANCZOS),40)
js='/*TEAMART*/const TEAMART='+json.dumps(art,separators=(',',':'))+';/*END TEAMART*/'
s=open(page,encoding='utf-8').read(); s,n=re.subn(r'/\*TEAMART\*/.*?/\*END TEAMART\*/',lambda m:js,s,flags=re.S); assert n==1,'marks not found'
open(page,'w',encoding='utf-8').write(s); print(len(art),'pictures,',len(js)//1024,'KB')
