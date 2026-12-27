"""Makes orbit-lab/ages-maps.js: the Earth from 200 million years ago to now, for the World Time Machine.
  pip install netCDF4 opencv-python-headless scipy pillow
  python3 tools/ages/build.py <folder with the unzipped PaleoDEM .nc files> <land.json>
The maps: Scotese & Wright 2018, PALEOMAP PaleoDEMs, doi:10.5281/zenodo.5460860, CC BY 4.0. land.json is Natural Earth 1:50m (public domain), made as in tools/orbit_art.py.
Every map becomes a small gray picture with three parts, one under the other: height, what grows there (0 desert .. 200 cold and bare, 255 ice), and light and shade on the hills.
Between two maps there is a tiny 'flow' picture that says which way each piece of land is sliding, so nothing fades in twice."""
import sys,glob,json,io,base64,pathlib
import numpy as np,cv2,netCDF4 as nc
from scipy.ndimage import spline_filter1d,map_coordinates
from PIL import Image
from plates import *
RAW,LAND=sys.argv[1],sys.argv[2];OUT=pathlib.Path(__file__).resolve().parents[2]/'orbit-lab/ages-maps.js';SHOW=len(sys.argv)>3 and pathlib.Path(sys.argv[3])
def rd(ma): return np.array(nc.Dataset(glob.glob(f'{RAW}/Map*_{ma}Ma.nc')[0]).variables['z'][:],float)[::-1]
def grid(W):
    H=W//2;return np.meshgrid((np.arange(W)+.5)/W*360-180,90-(np.arange(H)+.5)/H*180)
def pad(a,p): # round the back of the world, and over the poles
    n=a.shape[1]//2;t=np.roll(a[:p][::-1],n,1);b=np.roll(a[-p:][::-1],n,1);c=np.concatenate([t,a,b]);return np.concatenate([c[:,-p:],c,c[:,:p]],1)
def blur(a,s): p=min(int(s*3)+2,a.shape[0]//2);return cv2.GaussianBlur(pad(a.astype(np.float32),p),(0,0),s)[p:-p,p:-p]
def up(z,W): # the 1 degree map, on a finer grid
    lo,la=grid(W);return map_coordinates(z,[90-la,lo+180],order=3,mode='nearest')
def noise(W,f,seed,oct=4):
    lo,la=grid(W);v=xyz(lo,la);r=np.random.default_rng(seed);out=0;amp=1;tot=0
    for o in range(oct):
        g=r.random((32,32,32));out=out+amp*map_coordinates(g,[(v[...,i]*f+16+o*3.3)%32 for i in range(3)],order=1,mode='grid-wrap');tot+=amp;amp*=.5;f*=2.1
    return out/tot
def tidy(z,lake,isle):
    """fill the tiny wet spots inside the land, and drop the lonely land dots at sea"""
    z=z.copy();h=z.shape[0]
    for wet,n in((True,lake),(False,isle)):
        m=((z<0) if wet else (z>=0)).astype(np.uint8);m3=np.concatenate([m,m],1);c,L,S,_=cv2.connectedComponentsWithStats(m3,connectivity=4)
        area=np.zeros(c);w=np.cos(np.radians(90-(np.arange(h)+.5)/h*180))[:,None]*np.ones_like(m3);np.add.at(area,L,w)
        small=(area<n)&(np.arange(c)>0);k=small[L]&(m3>0);W=z.shape[1];k=k[:,:W]&k[:,W:];z[k]=60 if wet else -140
    return np.where(z>=0,np.maximum(z,80),np.minimum(z,-80)) # a clear step at the coast, so flat land and shallow seas don't get dots of ink
def shade(z):
    q=blur(np.clip(z,0,6000)+np.clip(z,-6000,0)*.35,1.0);W=z.shape[1];lo,la=grid(W);dy,dx=np.gradient(pad(q,1));dx=dx[1:-1,1:-1]/np.maximum(.25,np.cos(np.radians(la)));dy=dy[1:-1,1:-1]
    k=W/360;return np.clip(128+(dx*.7+dy*.7)*k*.17,0,255)
# how warm: [years ago in millions, warmth at the equator, how much colder the poles are, how dry]
CLIM=[(0,27,50,1),(.0055,27,50,.95),(.011,26.5,51,.95),(.02,24,58,1.15),(3,28,46,.95),(5,28,45,.95),(15,29,40,.9),(25,28.5,43,.9),(34,29,42,.8),(40,30,33,.75),(50,32,24,.6),(66,29,30,.75),(95,33,24,.75),(150,30,30,1.1),(200,30,30,1.35)]
def climate(z,ma,ice):
    W=z.shape[1];lo,la=grid(W);A=[c[0] for c in CLIM];e,p,d=[np.interp(ma,A,[c[i] for c in CLIM]) for i in(1,2,3)];n=noise(W,5,3)-.5;n2=noise(W,13,4,3)-.5
    s=np.abs(np.sin(np.radians(la)));T=e-p*.93*s**2.6-np.clip(z,0,None)*.0052+n*7
    sea=blur((z<0).astype(float),W/360*7);inland=np.clip(1-sea*1.45,0,1);L=np.abs(la)+n*16
    wet=1.05*np.exp(-(L/13)**2)+.9*np.exp(-(np.minimum(L-52,0)/19)**2)-.35*np.exp(-((L-23)/8)**2)+.32
    # cold wet winds don't cross high mountains, and the east coasts of the dry belt get rain
    k=W//72;w01=(z<0).astype(np.float32);step=lambda s:sum(np.roll(blur(w01,W/360*2.5),s*i*k,1)*(1-i/6) for i in range(1,6))/3 # is there sea upwind?
    trade=np.clip((36-np.abs(la))/6,0,1);rain=step(-1)*trade+step(1)*(1-trade)
    wet=wet-inland*.55*d+sea*.12+np.clip(rain,0,1)*(.62+.25*trade)/d**.5+n2*.25
    g=np.clip(wet,0,1)*135 # 0 desert, 60 dry grass, 100 green, 135 deep green
    cold=np.clip((9-T)/9,0,1);g=g*(1-cold)+cold*np.maximum(g,150)
    bare=np.clip((-3-T)/6,0,1);g=g*(1-bare)+bare*195
    snow=np.clip((-14-T)/4,0,1)*(z>0) if ma<=36 else 0*z
    high=np.clip((z-4300)/900,0,1)*(1 if ma<=60 else 0);snow=np.maximum(snow*(ma>.05 or 0)+snow*(ma<=.05),high)
    snow=np.maximum(snow*np.clip((np.abs(la)-62)/8,0,1)*(ma<=36),high*(z>0))
    f=np.maximum(ice,snow);far=blur((z>=0).astype(float),W/360*1.5)<.02;g=np.where(far,150,g);return np.clip(g*(1-f)+255*f,0,255)
def enc(z): s=np.sign(z);return 128+s*127*((np.minimum(np.abs(z),6000)+40)**.5-40**.5)/(6040**.5-40**.5)
def pre(a): # ready for smooth (cubic) reading on the graphics chip
    p=12;q=pad(a,p).astype(float)
    for ax in(0,1): q=spline_filter1d(q,3,axis=ax,mode='mirror')
    return q[p:-p,p:-p]
def webp(a,**k):
    b=io.BytesIO();Image.fromarray(np.clip(np.round(a),0,255).astype(np.uint8)).save(b,'WEBP',**{**dict(lossless=True,quality=100,method=6),**k});return b.getvalue()
def calm(z): # the deep sea floor: only the big shapes
    f=np.clip((-z-250)/900,0,1);return z*(1-f)+blur(z,z.shape[1]/360*1.3)*f
def poly(rings,W): # filled [lon,lat] rings, soft edges
    H=W//2;m=np.zeros((H,W),np.uint8)
    for r in rings:
        q=np.array(r,float);
        if q[:,1].min()>-84:q[:,0]=np.degrees(np.unwrap(np.radians(q[:,0])))
        q=np.stack([(q[:,0]+180)/360*W-.5,(90-q[:,1])/180*H-.5],1)
        for sh in(-W,0,W): cv2.fillPoly(m,[np.round((q+[sh,0])*16).astype(np.int32)],255,cv2.LINE_8,4)
    return m
def sdf(m): # how far to the coast, in degrees. Plus is land
    W=m.shape[1];lo,la=grid(W);p=W//18;a=pad((m>127).astype(np.uint8),p);d=cv2.distanceTransform(a,cv2.DIST_L2,5)-cv2.distanceTransform(1-a,cv2.DIST_L2,5);return d[p:-p,p:-p]*360/W
land=json.load(open(LAND))
def ice_today(W):
    a=[q[0] for q in land];south=[r for r in a if np.mean([p[1] for p in r])<-62];green=[r for r in a if np.mean([p[1] for p in r])>66 and -58<np.mean([p[0] for p in r])<-22 and len(r)>150]
    return south,green
def grow(rings,W,cut,n=.0): # a soft-edged sheet: only deeper than 'cut' degrees inside, with a wavy edge
    return np.clip((sdf(poly(rings,W))-cut+n)*1.1+.5,0,1)
# ---------- the maps from the past, every 5 million years ----------
W1=480;OLD=list(range(200,0,-5));maps=[]
south,green=ice_today(W1)
def sheet_at(k,rings,ma,W): # today's ice sheet, carried back with its land
    R=turn(k,ma);o=[]
    for r in rings:
        if len(r)<25:continue
        a,b=ll(xyz(*np.array(r).T)@R.T);o.append(np.stack([a,b],1))
    H=W;m=np.zeros((720,720),np.uint8) # drawn round the pole, where the flat map is stretched
    s=1 if k=='GRN' else -1
    for r in o:
        rad=(90-s*r[:,1])/90*359;th=np.radians(r[:,0]);cv2.fillPoly(m,[np.round(np.stack([360+rad*np.cos(th),360+rad*np.sin(th)],1)*16).astype(np.int32)],255,cv2.LINE_8,4)
    d=(cv2.distanceTransform((m>0).astype(np.uint8),cv2.DIST_L2,5)-cv2.distanceTransform((m==0).astype(np.uint8),cv2.DIST_L2,5))*90/359
    lo,la=grid(W);rad=(90-s*la)/90*359;th=np.radians(lo);v=cv2.remap(d,(360+rad*np.cos(th)).astype(np.float32),(360+rad*np.sin(th)).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);v[rad>358]=-20;return v
nW=noise(W1,9,11)-.5
for ma in OLD:
    z=tidy(up(rd(ma),W1),130,9 if ma>20 else 1.5);ice=0*z
    if ma<=35: # Antarctica's ice begins about 34 million years ago, and covers low ground too
        v=sheet_at('ANT',south,ma,W1);z=np.where(v>.2,np.maximum(z,200+np.clip(v,0,6)*250),z);ice=np.clip((v-(1.6 if ma==35 else .1)+nW*2)*1.2,0,1)
    if ma<=10:
        v=sheet_at('GRN',green,ma,W1);ice=np.maximum(ice,np.clip((v-(5 if ma==10 else 3)+nW*4)*1.2,0,1)*(z>0))
    maps.append((ma,z,ice))
# ---------- the last 3 million years, with a finer coast ----------
W2=1080;m=poly([r for q in land for r in q[:1]],W2);holes=poly([r for q in land for r in q[1:]],W2);m[holes>127]=0
d=sdf(m);z1=up(rd(0),W2);k=np.clip(np.abs(d)/1.6,0,1);z=np.where(d>0,np.maximum(z1,20+k*120)*k+(1-k)*np.minimum(np.maximum(z1,15),300)*1,0);z=np.where(d>0,np.maximum(z1,12+np.minimum(d,2)*70),np.minimum(z1,-10+np.maximum(d,-1.2)*22))
z=np.where(np.abs(d)<.45,d/.45*np.minimum(np.abs(z),260)+(1-np.abs(d)/.45)*d*60,z)
av=sheet_at('ANT',south,0,W2);gv=sheet_at('GRN',green,0,W2);n9=noise(W2,9,11)-.5;n4=noise(W2,20,12,3)-.5;LO,LA=grid(W2)
z=np.where(av>.0,np.maximum(z,120+np.clip(av,0,7)*380),z)
ANTi=np.clip(av*2+.6,0,1);GRNi=np.clip((gv-1.0+n9*1.4)*1.3,0,1)*(z>0)
arc=lambda lat:np.clip((LA-lat+n9*14)*.25,0,1)*(z<0) # ice that floats on the sea at the top of the world
ring=lambda lat:np.clip((lat-LA+n9*10)*.25,0,1)*(z<0)*(LA<0)
# The big ice sheets of the last Ice Age and of 11,000 years ago. Drawn by hand from published outlines, so they are close, not exact
NA20=[(-168,72),(-140,70.5),(-134,68),(-133,64),(-139,61.5),(-155,59.5),(-163,56),(-154,55.5),(-140,58),(-133,54),(-126,48.5),(-122,47),(-114,47.6),(-105,48.2),(-100,45.5),(-97,42.5),(-93,41.8),(-90,39.8),(-86,38.9),(-82,39.6),(-78,41.7),(-74,40.7),(-69.5,41.1),(-66.5,42.2),(-61,43.3),(-54,45.2),(-50.5,48),(-54,53),(-58.5,57),(-62,62),(-62,67),(-70,72),(-74,77),(-62,82.5),(-80,83.5),(-100,81.5),(-118,78),(-126,73),(-140,70.8)]
EU20=[(-11,51.8),(-5,51.7),(-2,53.2),(3,54.2),(8,53.6),(13,52.4),(17,52),(22,53.6),(27,54.6),(31,55.6),(36,58.6),(42,61),(46,64.5),(55,68.5),(66,71.5),(72,76.5),(62,81),(40,82),(20,81.5),(8,79.5),(12,74),(14,70),(8,65.5),(2,62.2),(-5,61.2),(-10,57.5),(-12,54)]
NA11=[(-117,68),(-113,62.5),(-107,58),(-101,54),(-94,50.8),(-86,48.9),(-78,48),(-70,49.7),(-62,52.3),(-61,57),(-66,62),(-66,68),(-75,72.5),(-90,73),(-105,71)]
EU11=[(7,60.5),(11,60),(16,60.8),(20,62.6),(23,66),(20,68.8),(15,68.2),(11,64.5)]
def hand(r,cut=0): return np.clip((sdf(poly([r],W2))-cut+n9*7+n4*3.5)*1.1+.5,0,1)
def late(ma,drop,ices,sea):
    q=z+drop;ic=np.maximum.reduce([ANTi,GRNi*(1 if ma<3 else np.clip((gv-4+n9*5),0,1)),*ices]) if ices else np.maximum(ANTi,GRNi*(1 if ma<2 else np.clip((gv-4+n9*5),0,1)))
    q=np.where(ic>.4,np.maximum(q,300+ic*500),q);return ma,q,np.maximum(ic,sea*.97)
warm=late(3,-22,[],np.maximum(arc(86),ring(-74)));lgm=late(.02,120,[hand(NA20),hand(EU20)],np.maximum(arc(72),ring(-60)));old=late(.011,45,[hand(NA11),hand(EU11)],np.maximum(arc(77),ring(-65)));now=late(0,0,[],np.maximum(arc(80.5),ring(-67)))
maps+=[warm,lgm,old,now]
# ---------- the flow between two maps ----------
FW=72;lo,la=grid(FW);G=xyz(lo,la).reshape(-1,3);seeds={};z0=rd(0)
for b in range(-88,90,2):
    st=2*max(1,round(1/max(.05,np.cos(np.radians(b)))))
    for a in range(-180,180,st):
        if z0[90-b,a+180]>0 and(p:=plate(a,b)):seeds.setdefault(p,[]).append((a,b))
seeds={k:xyz(*np.array(v,float).T) for k,v in seeds.items()};FS=.25;flows=[]
for (a,*_),(b,*_) in zip(maps,maps[1:]):
    if b<3 and a<=3: flows.append(np.full((FW//2,FW,3),128.));continue
    A=np.concatenate([s@turn(k,a).T for k,s in seeds.items()]);B=np.concatenate([s@turn(k,b).T for k,s in seeds.items()]);M=(A+B);M/=np.linalg.norm(M,axis=1,keepdims=True)
    ang=np.degrees(np.arccos(np.clip(G@M.T,-1,1)));w=np.exp(-(ang/3.2)**2)+1e-3/(1+(ang/6)**4);f=(w@(B-A))/w.sum(1,keepdims=True);assert np.abs(f).max()<FS,(a,np.abs(f).max());flows.append(128+127*f.reshape(FW//2,FW,3)/FS)
# ---------- write it ----------
pics=[];size=0
for ma,zz,ice in maps:
    zz=calm(zz)
    a=np.stack([pre(enc(zz)),pre(climate(zz,ma,ice)),pre(shade(zz))],-1);b=webp(np.concatenate([a[...,0],a[...,1],a[...,2]]),lossless=False,quality=82 if ma>3 else 78);pics.append(b);size+=len(b)
    if SHOW: Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(SHOW/f'm{ma}.png')
fl=webp(np.concatenate(flows));B=lambda b:'data:image/webp;base64,'+base64.b64encode(b).decode()
path=lambda k,row:[[round(float(c),1) for c in ll(V[k][row,0]@turn(k,t).T)] for t in range(0,205,5)]
NAMES={'North America':('NAM',1),'South America':('SAM',0),'Africa':('AFR',0),'Europe':('EUR',0),'Asia':('SIB',0),'India':('IND',0),'Australia':('AUS',0),'Antarctica':('ANT',0)}
OUT.write_text('// The Earth from 200 million years ago to now. Made by tools/ages/build.py.\n// Old maps: Scotese & Wright 2018, PALEOMAP PaleoDEMs, doi:10.5281/zenodo.5460860, CC BY 4.0. Where each piece of land was: GPlates Web Service, PALEOMAP model. Coast today: Natural Earth (public domain).\n'
 '// ages: millions of years ago, one for each picture. flow: which way the land slides between them. paths: [lon, lat] every 5 million years, today first.\n'
 'window.AGES='+json.dumps({'ages':[m[0] for m in maps],'fw':FW,'fs':FS,'maine':path('NAM',0),'names':{n:path(*v) for n,v in NAMES.items()},'flow':B(fl),'pics':[B(p) for p in pics]},separators=(',',':'))+';\n')
print(len(maps),'maps',size//1024,'KB, flow',len(fl)//1024,'KB, file',OUT.stat().st_size//1024,'KB')
