# Draws the planet pictures for Orbit Lab and writes orbit-lab/art.js. Needs numpy, opencv and Pillow.
# Coastlines are Natural Earth 1:50m (public domain). First make land.json, a list of polygons
# (each a list of [lon, lat] rings), from the npm packages world-atlas and topojson-client:
#   npm i world-atlas topojson-client
#   node -e "const t=require('topojson-client'),w=require('world-atlas/land-50m.json'),f=t.feature(w,w.objects.land),o=[];for(const g of f.features||[f])o.push(...(g.geometry.type=='Polygon'?[g.geometry.coordinates]:g.geometry.coordinates));require('fs').writeFileSync('land.json',JSON.stringify(o))"
#   python3 tools/orbit_art.py land.json
import sys,os
import numpy as np,cv2,json,base64,io
from PIL import Image
rng=np.random.default_rng(7)
W,H=4096,2048
def hexc(s): s=s.lstrip('#'); return np.array([int(s[i:i+2],16) for i in(0,2,4)],np.uint8)
lon=(np.arange(W)+.5)/W*360-180; lat=90-(np.arange(H)+.5)/H*180
LON,LAT=np.meshgrid(lon,lat); LON=LON.astype(np.float32);LAT=LAT.astype(np.float32)
cl=np.cos(np.radians(LAT))
X=cl*np.cos(np.radians(LON));Y=np.sin(np.radians(LAT));Z=-cl*np.sin(np.radians(LON))
def noise(f,seed,oct=4,x=None,y=None,z=None,step=1):
    # seamless 3D value noise on the sphere
    r=np.random.default_rng(seed);N=64;g=r.random((N,N,N),dtype=np.float32)
    x=X if x is None else x;y=Y if y is None else y;z=Z if z is None else z
    out=np.zeros_like(x);amp=1;tot=0
    for o in range(oct):
        p=[(c*f+37.3+o*11.7) for c in(x,y,z)]
        i=[np.floor(c).astype(np.int32) for c in p];d=[c-k for c,k in zip(p,i)];d=[t*t*(3-2*t) for t in d]
        i0=[k%N for k in i];i1=[(k+1)%N for k in i]
        def L(a,b,t):return a+(b-a)*t
        v=L(L(L(g[i0[0],i0[1],i0[2]],g[i1[0],i0[1],i0[2]],d[0]),L(g[i0[0],i1[1],i0[2]],g[i1[0],i1[1],i0[2]],d[0]),d[1]),
            L(L(g[i0[0],i0[1],i1[2]],g[i1[0],i0[1],i1[2]],d[0]),L(g[i0[0],i1[1],i1[2]],g[i1[0],i1[1],i1[2]],d[0]),d[1]),d[2])
        out+=v*amp;tot+=amp;amp*=.5;f*=2.03
    return out/tot
# ---------- Earth
m=np.zeros((H,W),np.uint8)
for poly in json.load(open(sys.argv[1])):
    rings=[]
    for r in poly:
        q=np.array([[a,b] for a,b in r],float)
        if q[:,1].min()>-84: q[:,0]=np.degrees(np.unwrap(np.radians(q[:,0])))
        rings.append(np.stack([(q[:,0]+180)/360*W,(90-q[:,1])/180*H],1))
    for sh in(-W,0,W): cv2.fillPoly(m,[np.round((r+[sh,0])*16).astype(np.int32) for r in rings],255,cv2.LINE_8,4)
def blur(a,s): 
    p=int(s*4)+2; b=np.concatenate([a[:,-p:],a,a[:,:p]],1); return cv2.GaussianBlur(b,(0,0),s)[:,p:-p]
mf=blur(m.astype(np.float32)/255,3.2)
land=(mf>.46).astype(np.uint8)
def dist(a):
    p=64;b=np.concatenate([a[:,-p:],a,a[:,:p]],1);return cv2.distanceTransform(b,cv2.DIST_L2,5)[:,p:-p]
dl=dist(land);dw=dist(1-land)
n1=noise(5,1);n2=noise(14,2);n3=noise(34,3,3)
def ang(la,lo):
    a=np.radians(la);b=np.radians(lo)
    return np.degrees(np.arccos(np.clip(X*np.cos(a)*np.cos(b)+Y*np.sin(a)-Z*np.cos(a)*np.sin(b),-1,1)))
def blob(L):
    o=np.zeros((H,W),np.float32)
    for la,lo,r in L: o=np.maximum(o,np.clip(1.35-ang(la,lo)/r,0,1))
    return o
ranges=[([(10,-73),(0,-78),(-8,-77),(-16,-71),(-24,-67),(-33,-70),(-42,-72),(-50,-73)],2.6,1),
([(63,-150),(60,-138),(54,-126),(48,-119),(43,-111),(38,-107),(32,-106),(25,-104),(19,-99),(15,-91)],3,.85),
([(41,-122),(37,-119)],1.7,.7),([(36,-82),(42,-75),(46,-69)],1.6,.5),
([(36,72),(33,78),(29,85),(28,92),(29,97)],3.2,1.15),([(36,78),(35,88),(34,98)],3.4,.8),([(42,72),(42,80),(47,88),(50,95)],2.4,.75),
([(46,7),(47,12),(46,15)],1.6,.8),([(43,-1),(42,2)],1.0,.6),([(47,24),(45,25)],1.2,.5),([(43,42),(41,47)],1.5,.75),([(40,30),(39,42),(34,48),(30,53)],2,.6),
([(68,18),(63,12),(60,8)],1.7,.65),([(66,62),(58,59),(52,58)],1.4,.5),([(31,-7),(34,2),(36,8)],1.6,.6),
([(13,39),(8,38),(3,36),(-3,37),(-9,34)],2.2,.65),([(-29,29),(-32,22)],1.7,.55),([(-17,145),(-25,151),(-33,149),(-37,147)],1.6,.5),
([(-5,140),(-4,135),(-7,146)],1.5,.7),([(-42,172),(-44,169)],1.1,.8),([(36,138),(39,140),(43,143)],1,.65),([(62,140),(66,130),(68,145),(64,160),(56,160)],2.4,.6),
([(3,98),(-3,102)],1,.55),([(5,-62),(3,-60)],1.6,.45),([(-20,-44),(-14,-42)],1.6,.35),([(-83,170),(-86,0),(-80,-85),(-72,-65)],4,.7),([(28,57),(30,66),(35,69)],1.6,.55),([(24,102),(28,103),(33,104)],2,.6)]
mt=np.zeros((H,W),np.float32)
for pts,w,a in ranges:
    d=np.full((H,W),1e9,np.float32)
    for (a1,o1),(a2,o2) in zip(pts,pts[1:]):
        k=np.cos(np.radians((a1+a2)/2)); do=((o2-o1+180)%360-180)
        px=((LON-o1+180)%360-180)*np.maximum(cl,.1);py=LAT-a1; dx=do*k;dy=a2-a1
        t=np.clip((px*dx+py*dy)/(dx*dx+dy*dy+1e-6),0,1); d=np.minimum(d,np.hypot(px-t*dx,py-t*dy))
    mt=np.maximum(mt,a*np.exp(-(d/w)**2*.9))
mt=mt*(.30+1.25*n2)*(.75+.5*n3)*np.clip(dl/12,0,1)*.92
des=blob([(23,0,15),(24,12,14),(22,26,13),(24,45,10),(20,52,7),(30,60,7),(40,62,7),(42,104,10),(39,84,7),(-25,133,13),(-23,121,9),(-23,20,8),(-24,-69,4),(34,-114,6),(27,-104,5),(27,71,4),(-46,-69,4),(8,47,6)])
des=des+(n1-.5)*.9
jun=blob([(-4,-63,15),(-6,-54,10),(0,20,10),(2,11,7),(0,113,9),(-4,140,8),(1,102,6),(14,104,7),(12,-85,5),(-18,48,4),(20,96,5)])+(n1-.5)*.8
cold=np.abs(LAT)+(n1-.5)*16
ice=(np.abs(LAT)>77)|((LAT<-60))|((ang(73,-41)+(n2-.5)*4<12.2)&(LON<-18)&(LON>-59))|((cold>72.5)&(LAT>0)&(LON<-60)&(LON>-125)&(LAT+(n1-.5)*8+(n2-.5)*6>74))
P={}
img=np.zeros((H,W,3),np.uint8)
def put(mask,c): img[mask]=hexc(c)
sea=land==0
put(sea,'#1893e6'); put(sea&(n1+.25*n2>.70),'#1181d4'); put(sea&(n1+.3*n3<.52),'#2aa5f0')
sc=np.maximum(cl,.25)
put(sea&(dw<13+10*n2),'#45baf5'); put(sea&(dw<5+3*n3),'#8fdcfa')
L=~sea
put(L,'#74c84e'); put(L&(n2>.53),'#5fb944'); put(L&(n2<.42),'#8dd45a')
put(L&(jun>.42),'#38a04b'); put(L&(jun>.42)&(n2>.52),'#2c8b45')
mid=L&(np.abs(LAT)+(n1-.5)*22+(n2-.5)*10>43)&(cold<67)
put(mid,'#4bab4e'); put(mid&(n2>.52),'#3a9549'); put(mid&(n2<.4),'#6fc151')
put(L&(des>.12),'#c9cf62'); put(L&(des>.30),'#f0c873'); put(L&(des>.30)&(n2>.54),'#e6b45d'); put(L&(des>.30)&(n2<.41),'#f8da92')
put(L&(cold>63)&(LAT>0),'#9dbb86'); put(L&(cold>69)&(LAT>0),'#c5d3bd')
put(L&(dl<4+4*n3)&~ice,'#f7dc98')
put(L&(mt>.33),'#a98a6d'); put(L&(mt>.46),'#8d6f5c'); put(L&(mt>.46)&(n3>.55),'#7a5e50'); put(L&(mt>.69),'#f7fbff')
put(L&ice,'#f4faff'); put(L&ice&(n2>.55),'#dcecf8'); put(L&ice&(n2<.38),'#ffffff')
arct=sea&(LAT+(n1-.5)*14+(n3-.5)*6>79); put(arct,'#eaf5fd'); put(arct&(n2>.55),'#d3e8f7')
put(sea&(LAT<-66+(n1-.5)*14+(n3-.5)*5),'#e2f1fb')
# hand-drawn wave ticks
for _ in range(1500):
    la=np.degrees(np.arcsin(rng.uniform(-.87,.87)));lo=rng.uniform(-179,179);x=int((lo+180)/360*W);y=int((90-la)/180*H)
    if dw[y,x]<34: continue
    a=rng.normal(0,.5);l=rng.uniform(8,17);k=1/np.cos(np.radians(la))
    cv2.line(img,(int(x-l*np.cos(a)*k),int(y-l*np.sin(a))),(int(x+l*np.cos(a)*k),int(y+l*np.sin(a))),[int(c) for c in hexc('#a9e3fb')],2)
# flat green ground at the pad (0N, 50.6W)
py=ang(0,-50.6); hE=np.clip(.08*np.clip(dl/16,0,1)*(.4+n2)+mt*.92,0,1)*(L); hE[ice&L]=np.maximum(hE[ice&L],.16)
hE*=np.clip((py-2.6)/1.5,0,1)
def pal(im,n): 
    p=Image.fromarray(im).quantize(n,dither=Image.Dither.NONE);b=io.BytesIO();p.save(b,'PNG');return b.getvalue()
def grey(a,w,h):
    g=cv2.resize(a.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);b=io.BytesIO();Image.fromarray(np.uint8(np.clip(g,0,1)*255)).save(b,'PNG');return b.getvalue()
E=pal(img,40);EH=grey(hE,1024,512);
# scatter props from the art
def samp(cond,n,mind,seed):
    r=np.random.default_rng(seed);o=[];v=[]
    for _ in range(n*60):
        if len(o)>=n:break
        z=r.uniform(-1,1);lo=r.uniform(-180,180);la=np.degrees(np.arcsin(z));x=int((lo+180)/360*W)%W;y=min(H-1,int((90-la)/180*H))
        if not cond[y,x]:continue
        q=np.array([np.cos(np.radians(la))*np.cos(np.radians(lo)),z,-np.cos(np.radians(la))*np.sin(np.radians(lo))])
        if v and np.max(np.array(v)@q)>np.cos(np.radians(mind)):continue
        v.append(q);o+=[[round(la,2),round(lo,2)]]
    return o
notpad=py>5
flat=L&(dl>14)&~ice&notpad&(mt<.3)
trees=samp(flat&(des<.1)&((jun>.42)|(mid&(n2>.46))),760,1.05,1)
peaks=samp(L&(mt>.42)&notpad&(LAT>-62),330,1.25,2)
palms=samp(flat&(des<.3)&(np.abs(LAT)<32)&(jun<.4)&(dl<40),80,2,3)
# ---------- Moon
mw,mh=2048,1024
def ds(a): return a[::2,::2]
MX,MY,MZ,ML,MA=ds(X),ds(Y),ds(Z),ds(LON),ds(LAT)
a1=noise(4,11,4,MX,MY,MZ);a2=noise(12,12,4,MX,MY,MZ);a3=noise(36,13,3,MX,MY,MZ)
def mang(la,lo):
    a=np.radians(la);b=np.radians(lo);return np.degrees(np.arccos(np.clip(MX*np.cos(a)*np.cos(b)+MY*np.sin(a)-MZ*np.cos(a)*np.sin(b),-1,1)))
mar=np.zeros((mh,mw),np.float32)
for la,lo,r in [(33,-16,18),(28,17,11),(8,31,14),(17,59,8),(-8,51,12),(-15,35,6),(20,-57,17),(4,-50,16),(-10,-45,13),(-21,-15,11),(-24,-39,7),(56,0,9),(56,-30,7),(56,28,6),(5,-20,9),(13,3,4),(1,87,6),(-20,-95,6),(27,147,5),(-35,-160,8)]:
    mar=np.maximum(mar,np.clip(1.5-mang(la,lo)/r,0,1))
mar=mar+(a2-.5)*.7
im=np.zeros((mh,mw,3),np.uint8)
def pm(k,c): im[k]=hexc(c)
pm(np.ones((mh,mw),bool),'#d3cfdf');pm(a2>.56,'#c4bfd3');pm(a2<.42,'#e2dfea')
hM=.45+.35*(a2-.5)*1.4
pm(mar>.5,'#a39fbb');pm((mar>.5)&(a2>.52),'#958fb0');pm((mar>.5)&(a2<.36),'#afabc6')
ms=np.clip((mar-.35)/.3,0,1);hM=hM*(1-ms)+(.30+.05*(a2-.5))*ms
cr=[(-43,-11,5.2),(10,-20,4.6),(8,-38,2.6),(24,-47,2.4),(51,-9,3.6),(-9,61,4.4),(-58,-14,7),(-11,-2,4.5),(-13,-3,3.4),(-20,-68,7),(46,44,3.8),(-20,129,5.5),(36,-155,9),(-52,-170,8),(5,-140,7),(-5,160,8)]
r=np.random.default_rng(5)
for _ in range(300):
    la=np.degrees(np.arcsin(r.uniform(-1,1)));lo=r.uniform(-180,180);R=1.1+r.pareto(2.2)*1.1
    yy=min(mh-1,int((90-la)/180*mh));xx=int((lo+180)/360*mw)%mw
    if ms[yy,xx]>.5 and r.random()<.75:continue
    cr.append((la,lo,min(R,6)))
cr.sort(key=lambda c:-c[2]);rays=cr[:]
for la,lo,R in cr:
    d=mang(la,lo)/R*(1+.12*(a3-.5));near=d<2.2
    f=np.where(d<1,-.9+1.25*d**4,.35*np.exp(-((d-1)/.32)**2*1.0)); f=np.where(d<1,np.maximum(f,-.55),f)
    hM=hM+np.where(near,f*min(.2,.05+.03*R),0)
    pm(d<1.22,'#efedf5');pm(d<1.0,'#8e89a8');pm(d<.8,'#aaa5bf')
    if R>3: pm(d<.17,'#e2dfea')
for la,lo,R in [(-43,-11,5.2),(10,-20,4.6),(24,-47,2.4)]:
    for k in range(9):
        b=k/9*2*np.pi+r.uniform(-.2,.2);Ln=r.uniform(9,20)
        for s in np.linspace(R*1.5,R+Ln,16):
            la2=la+s*np.sin(b);lo2=lo+s*np.cos(b)/np.cos(np.radians(la));w=.55*(1-(s-R)/Ln)+.12
            pm(mang(la2,lo2)<w,'#efedf5')
M=pal(im,24);MH=grey(hM,1024,512);
b=lambda x:'data:image/png;base64,'+base64.b64encode(x).decode()
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','orbit-lab','art.js'),'w').write('// Planet art, generated from Natural Earth coastlines (public domain). Colour maps and height maps as PNG data URIs.\nwindow.ART='+json.dumps(dict(earth=b(E),earthH=b(EH),moon=b(M),moonH=b(MH),trees=trees,peaks=peaks,palms=palms)).replace('], [','],[')+';\n')
print(len(E),len(EH),len(M),len(MH),len(trees),len(peaks),len(palms))
