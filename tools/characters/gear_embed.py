"""Shrink the pictures from gear_lab.py and put them inside index.html (between the GEARART marks).
  python3 gear_embed.py PICTURE_FOLDER ../../index.html"""
import sys,io,json,base64,re,os
from PIL import Image
src,page=sys.argv[1:3]; op=lambda n: Image.open(os.path.join(src,n+'.png')).convert('RGBA')
def b64(im,colors):
    f=io.BytesIO(); im.quantize(colors,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(f,'PNG',optimize=True); return base64.b64encode(f.getvalue()).decode()
al=lambda im: im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
art,box={},{}; LAY=['pad','engine','body','fins','boosters','tank','cabin','computer','nose','tower']
bb=[al(op('rocket-'+n)) for n in LAY]; X0,Y0,X1,Y1=min(b[0] for b in bb)-6,min(b[1] for b in bb)-6,max(b[2] for b in bb)+6,max(b[3] for b in bb)+6
H=640; W=round((X1-X0)*H/(Y1-Y0))
for n in LAY:
    for suf in('','-plan'):
        im=op('rocket-'+n+suf).crop((X0,Y0,X1,Y1)).resize((W,H),Image.LANCZOS); b=al(im); art['k-'+n+suf]=b64(im.crop(b),48 if not suf else 24)
        if not suf: box[n]=[b[0],b[1],b[2]-b[0],b[3]-b[1]]
        else: box[n+'-plan']=[b[0],b[1],b[2]-b[0],b[3]-b[1]]
for n in('ready','cheer'): im=op('waffle-'+n); im=im.crop(al(im)); art['w-'+n]=b64(im.resize((round(im.width*420/im.height),420),Image.LANCZOS),96)
for n,s in dict(gfan=420,paint=200,fuelp=200,warm=320,carm=320,hook=140,drum=200,mcap=160).items():   # each on a square, so its middle is the model's middle
    im=op(n); q=Image.new('RGBA',(im.height,im.height)); q.paste(im,((im.height-im.width)//2,0)); art[n]=b64(q.resize((s,s),Image.LANCZOS),48)
js='/*GEARART*/const GEARART='+json.dumps(art,separators=(',',':'))+',GEARBOX='+json.dumps(dict(w=W,h=H,**box),separators=(',',':'))+';/*END GEARART*/'
s=open(page,encoding='utf-8').read(); s,n=re.subn(r'/\*GEARART\*/.*?/\*END GEARART\*/',lambda m:js,s,flags=re.S); assert n==1,'marks not found'
open(page,'w',encoding='utf-8').write(s); print(len(art),'pictures,',len(js)//1024,'KB; rocket',W,'x',H,box['engine'],box['boosters'])
