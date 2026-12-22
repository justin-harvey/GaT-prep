"""Shrink the pictures from beat_lab.py and put them inside index.html (between the BEATART marks).
  python3 beat_embed.py PICTURE_FOLDER ../../index.html"""
import sys,io,json,base64,re,os
from PIL import Image
src,page=sys.argv[1:3]; op=lambda n: Image.open(os.path.join(src,n+'.png')).convert('RGBA')
def b64(im,colors):
    f=io.BytesIO(); im.quantize(colors,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(f,'PNG',optimize=True); return base64.b64encode(f.getvalue()).decode()
al=lambda im: im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
art,box={},{}; BAND=dict(keys=['body','synth','armL','armR'],drums=['body','armL','armR','hat','snare','kick'],dj=['body','deck'])
for p,L in BAND.items():   # every layer of one player shares a frame that is 200 units tall
    ims={n:op(f'{p}-{n}') for n in L}; bb=[al(i) for i in ims.values()]; X0,Y0,X1,Y1=min(b[0] for b in bb),min(b[1] for b in bb),max(b[2] for b in bb),max(b[3] for b in bb)
    H=460; k=H/(Y1-Y0); W=round((X1-X0)*k); u=200/H; box[p]={'w':round(W*u,1)}
    for n,im in ims.items():
        im=im.crop((X0,Y0,X1,Y1)).resize((W,H),Image.LANCZOS); b=al(im); art[f'b-{p}-{n}']=b64(im.crop(b),96 if p=='dj' and n=='body' else 48); box[p][n]=[round(v*u,1) for v in(b[0],b[1],b[2]-b[0],b[3]-b[1])]
for f in sorted(os.listdir(src)):
    if f.startswith('i-'):
        im=op(f[:-4]); q=Image.new('RGBA',(im.height,im.height)); q.paste(im,((im.height-im.width)//2,0))
        if f in('i-spk.png','i-woof.png'): q=q.crop(al(q)); q.thumbnail((420,420) if 'spk' in f else (180,180),Image.LANCZOS)
        else: q=q.resize((132,132),Image.LANCZOS)
        art[f[:-4]]=b64(q,32)
js='/*BEATART*/const BEATART='+json.dumps(art,separators=(',',':'))+',BEATBOX='+json.dumps(box,separators=(',',':'))+';/*END BEATART*/'
s=open(page,encoding='utf-8').read(); s,n=re.subn(r'/\*BEATART\*/.*?/\*END BEATART\*/',lambda m:js,s,flags=re.S); assert n==1,'marks not found'
open(page,'w',encoding='utf-8').write(s); print(len(art),'pictures,',len(js)//1024,'KB',json.dumps(box))
