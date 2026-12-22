"""Shrink the pictures from circuit_lab.py and put them inside index.html (between the CIRART marks).
  python3 circuit_embed.py PICTURE_FOLDER ../../index.html"""
import sys,io,json,base64,re,os
from PIL import Image
src,page=sys.argv[1:3]; op=lambda n: Image.open(os.path.join(src,n+'.png')).convert('RGBA')
def b64(im,colors):
    f=io.BytesIO(); im.quantize(colors,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(f,'PNG',optimize=True); return base64.b64encode(f.getvalue()).decode()
art,box={},{}
LAY=['body','antenna','panel','lamp','voice','eyes','wheels','armL','armR','heart']; ims={n:op('sparky-'+n) for n in LAY}
al=lambda im: im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
bb=[al(i) for i in ims.values()]; X0,Y0,X1,Y1=min(b[0] for b in bb)-6,min(b[1] for b in bb)-6,max(b[2] for b in bb)+6,max(b[3] for b in bb)+6
H=640; k=H/(Y1-Y0); W=round((X1-X0)*k)
for n in LAY:
    for suf in ('',) if n=='body' else ('','-plan'):
        im=op('sparky-'+n+suf).crop((X0,Y0,X1,Y1)).resize((W,H),Image.LANCZOS); b=al(im); art['r-'+n+suf]=b64(im.crop(b),48 if not suf else 24)
        if not suf: box[n]=[b[0],b[1],b[2]-b[0],b[3]-b[1]]
for n in('ready','cheer'): im=op('gizmo-'+n); im=im.crop(al(im)); art['g-'+n]=b64(im.resize((round(im.width*420/im.height),420),Image.LANCZOS),96)
for f in sorted(os.listdir(src)):
    n=f[:-4]
    if f.endswith('.png') and not n.startswith(('sparky','gizmo')): art[n]=b64(op(n).resize((200,200),Image.LANCZOS),48)
js='/*CIRART*/const CIRART='+json.dumps(art,separators=(',',':'))+',CIRBOX='+json.dumps(dict(w=W,h=H,**box),separators=(',',':'))+';/*END CIRART*/'
s=open(page,encoding='utf-8').read(); s,n=re.subn(r'/\*CIRART\*/.*?/\*END CIRART\*/',lambda m:js,s,flags=re.S); assert n==1,'marks not found'
open(page,'w',encoding='utf-8').write(s); print(len(art),'pictures,',len(js)//1024,'KB; robot',W,'x',H,box)
