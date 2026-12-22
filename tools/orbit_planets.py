# Draws the planets and the Sun for Orbit Lab and writes orbit-lab/planets.js. Needs numpy, opencv and Pillow.
#   python3 tools/orbit_planets.py [preview.png]
# Comic-style paintings, not photographs. The big landmarks (Olympus Mons, Valles Marineris, Syrtis Major,
# Caloris Basin, the Great Red Spot, Saturn's hexagon and so on) are in their real places.
import numpy as np,cv2,json,base64,io,os,sys
from PIL import Image
W,H=2048,1024
def hexc(s): return np.array([int(s[i:i+2],16) for i in(1,3,5)],np.uint8)
lon=(np.arange(W)+.5)/W*360-180;lat=90-(np.arange(H)+.5)/H*180
LON,LAT=[a.astype(np.float32) for a in np.meshgrid(lon,lat)]
cl=np.cos(np.radians(LAT));X=cl*np.cos(np.radians(LON));Y=np.sin(np.radians(LAT));Z=-cl*np.sin(np.radians(LON))
def noise(f,seed,o=4,x=None,y=None,z=None):
    g=np.random.default_rng(seed).random((64,64,64),dtype=np.float32);x,y,z=[a if b is None else b for a,b in((X,x),(Y,y),(Z,z))]
    out=np.zeros_like(x);amp=1;tot=0
    for k in range(o):
        p=[c*f+37.3+k*11.7 for c in(x,y,z)];i=[np.floor(c).astype(np.int32) for c in p];d=[c-j for c,j in zip(p,i)];d=[t*t*(3-2*t) for t in d];a=[j%64 for j in i];b=[(j+1)%64 for j in i]
        L=lambda u,v,t:u+(v-u)*t
        out+=amp*L(L(L(g[a[0],a[1],a[2]],g[b[0],a[1],a[2]],d[0]),L(g[a[0],b[1],a[2]],g[b[0],b[1],a[2]],d[0]),d[1]),L(L(g[a[0],a[1],b[2]],g[b[0],a[1],b[2]],d[0]),L(g[a[0],b[1],b[2]],g[b[0],b[1],b[2]],d[0]),d[1]),d[2]);tot+=amp;amp*=.5;f*=2.03
    return out/tot
def ang(la,lo):
    a,b=np.radians(la),np.radians(lo);return np.degrees(np.arccos(np.clip(X*np.cos(a)*np.cos(b)+Y*np.sin(a)-Z*np.cos(a)*np.sin(b),-1,1)))
def new(c): im=np.zeros((H,W,3),np.uint8);im[:]=hexc(c);return im
def png(im,n):
    b=io.BytesIO();Image.fromarray(im).quantize(n,dither=Image.Dither.NONE).save(b,'PNG',optimize=False);return b.getvalue()
def grey(a):
    b=io.BytesIO();Image.fromarray(np.uint8(np.clip(cv2.resize(a.astype(np.float32),(1024,512),interpolation=cv2.INTER_AREA),0,1)*255)).save(b,'PNG');return b.getvalue()
OUT={};PREV=[]
def out(k,im,n=24,h=None):
    OUT[k]=png(im,n);PREV.append(cv2.resize(im,(700,350),interpolation=cv2.INTER_AREA))
    if h is not None: OUT[k+'H']=grey(h)
n1=noise(3,21);n2=noise(9,22);n3=noise(30,23,3)
def craters(im,h,n,seed,rim,floor,mid,keep=lambda la,lo:True,extra=()):
    r=np.random.default_rng(seed);c=list(extra)
    for _ in range(n):
        la=np.degrees(np.arcsin(r.uniform(-1,1)));lo=r.uniform(-180,180)
        if keep(la,lo): c.append((la,lo,min(7,1.1+r.pareto(2)*1.2)))
    for la,lo,R in sorted(c,key=lambda q:-q[2]):
        d=ang(la,lo)/R*(1+.14*(n3-.5));k=d<2.2
        f=np.where(d<1,np.maximum(-.9+1.25*d**4,-.55),.35*np.exp(-((d-1)/.32)**2));h[k]+=(f*min(.2,.05+.03*R))[k]
        im[d<1.2]=hexc(rim);im[d<1]=hexc(floor);im[d<.78]=hexc(mid)
        if R>3.4: im[d<.17]=hexc(rim)
def rays(im,la,lo,R,c,seed,long=22):
    r=np.random.default_rng(seed)
    for k in range(11):
        b=k/11*2*np.pi+r.uniform(-.2,.2);Ln=r.uniform(.5,1)*long
        for s in np.linspace(R*1.3,R+Ln,int(Ln*2.2)):
            im[ang(np.clip(la+s*np.sin(b),-89,89),lo+s*np.cos(b)/np.cos(np.radians(la)))<.75*(1-(s-R)/Ln)+.15]=hexc(c)
# ---- Mercury: grey-brown and battered
im=new('#b3a496');im[n2>.55]=hexc('#a29384');im[n2<.42]=hexc('#c5b7a8');im[n1>.6]=hexc('#94867a');h=.45+(n2-.5)*.4
d=ang(30,162);im[d<20+6*(n2-.5)]=hexc('#cbb08a');im[d<17+5*(n2-.5)]=hexc('#d8c19c');h=np.where(d<18,.36,h)
for a,b,R in[(-10,30,3),(35,-60,2.4),(-34,-12,2.6),(58,100,2.2)]: rays(im,a,b,R,'#e9dfd2',int(b)+99)
craters(im,h,330,4,'#ddd0c1','#75685e','#8d7f73',lambda a,b:not(abs(a-30)<14 and b>146) or np.random.rand()<.2,[(-10,30,3),(35,-60,2.4),(-34,-12,2.6),(58,100,2.2),(-33,88,6.5),(-16,-164,6)])
out('mercury',im,20,h)
# ---- Venus: sweeping sulphur clouds, blown into a sideways V
w=np.abs(LAT)*.9*np.clip(1-np.abs(LAT)/95,0,1);a=np.radians(LON+w*1.2);sx,sz=cl*np.cos(a),-cl*np.sin(a)
v=noise(1.6,31,5,sx+.35*(n1-.5),Y*3.4+.5*(n2-.5),sz)+.12*np.sin(np.radians(LAT)*9+n1*7)
im=new('#efc877')
for t,c in[(.44,'#f6dc9c'),(.36,'#fdf0c6')]: im[v<t]=hexc(c)
for t,c in[(.55,'#e4b05d'),(.63,'#d1934a'),(.72,'#bd7c3c')]: im[v>t]=hexc(c)
im[np.abs(LAT)+(n2-.5)*14>72]=hexc('#fbeec2');out('venus',im,16)
# under the clouds: orange-brown lava plains with cracks and pancake domes
im=new('#b8743a');im[n2>.54]=hexc('#a5642f');im[n2<.42]=hexc('#cb8747');im[n1>.6]=hexc('#8f5227')
cr=np.abs(noise(7,33,4)-.5);im[cr<.012]=hexc('#6d3a1c')
r=np.random.default_rng(6)
for _ in range(90):
    d=ang(np.degrees(np.arcsin(r.uniform(-1,1))),r.uniform(-180,180))/r.uniform(1,3)*(1+.12*(n3-.5));im[d<1.12]=hexc('#7d4522');im[d<1]=hexc('#d79a58');im[d<.75]=hexc('#c98a4b')
out('venusG',im,14)
# ---- Mars: rust, dust, volcanoes and the great canyon
im=new('#dd7142');im[n2>.55]=hexc('#d06237');im[n2<.42]=hexc('#e88a55');h=.38+(n2-.5)*.35-.10*(np.clip((LAT+5)/30,-1,1))
def blob(L,s=.6):
    o=np.zeros((H,W),np.float32)
    for la,lo,r in L:o=np.maximum(o,np.clip(1.4-ang(la,lo)/r,0,1))
    return o+(n2-.5)*s+(n3-.5)*.2
lt=blob([(2,-108,26),(20,-135,16),(22,20,20),(20,125,16),(-42,70,13)]);im[lt>.48]=hexc('#ee9d66');im[lt>.8]=hexc('#f5b582')
dk=blob([(12,70,10),(2,68,8),(-6,20,9),(-8,5,8),(-4,-8,7),(-10,45,8),(-24,-35,15),(-28,-60,12),(-20,105,14),(-24,130,12),(-20,150,12),(-30,175,11),(-32,-155,13),(-34,-130,10),(45,-30,14),(52,-15,10),(-45,-20,12),(60,110,10)]);im[dk>.42]=hexc('#b34e2e');im[dk>.62]=hexc('#933c27')
craters(im,h,170,8,'#f0a472','#a3482b','#bd5a35',lambda a,b:a<18 or np.random.rand()<.25)
def path(P,w):
    o=np.full((H,W),1e9,np.float32)
    for (a1,o1),(a2,o2) in zip(P,P[1:]):
        for s in np.linspace(0,1,26): o=np.minimum(o,ang(a1+(a2-a1)*s,o1+(o2-o1)*s))
    return o/w*(1+.7*(n3-.5))
vm=np.minimum(path([(-7,-98),(-6,-90),(-9,-80),(-12,-68),(-14,-58),(-12,-48),(-6,-40),(4,-36)],2.5),path([(-5,-78),(-6,-70),(-10,-64)],1.6))
im[vm<1.25]=hexc('#c25a36');im[vm<1]=hexc('#7c2f22');im[vm<.5]=hexc('#5d2119');h=np.where(vm<1.2,np.minimum(h,.05+.26*np.clip(vm,0,1.2)),h)
for la,lo,R,t in[(18.6,-134,7,.62),(11.9,-104.5,4,.48),(1.5,-113,3.6,.44),(-8.3,-120.5,4.2,.48),(25,147,4.4,.4),(40,-110,5,.16)]:
    d=ang(la,lo)/R*(1+.1*(n3-.5));k=d<1.25;h=np.where(k,np.maximum(h,.36+t*np.clip(1.2-d,0,1)**1.1),h);im[d<1.12]=hexc('#c4633c');im[d<1]=hexc('#d9774a');im[d<.62]=hexc('#e58c5c');im[d<.24]=hexc('#8f3e29');h=np.where(d<.16,h-.07,h)
hb=ang(-42,70);h=np.where(hb<16,h-.16*np.clip(1.3-hb/14,0,1),h)
np_=LAT+(n2-.5)*9+(n3-.5)*4;sp=-LAT+(n1-.5)*12+(n3-.5)*4
for q,t in((np_,79),(sp,81)): im[q>t-2]=hexc('#f0c4a2');im[q>t]=hexc('#ffffff');im[(q>t)&(n3>.58)]=hexc('#dfeef8');h=np.where(q>t,h+.06,h)
im[(np.abs(np.sin(np.radians(LON*2+LAT*7)))<.09)&(np_>81)]=hexc('#e8b08a')
out('mars',im,28,h)
# ---- cloud bands for the giants
def bands(T,amp,seed,f=2.2,fine=.5):
    e=noise(f,seed,5,X+.25*(n1-.5),Y*5,Z+.25*(n1-.5))-.5;e2=noise(7,seed+1,3,X,Y*4,Z)-.5
    q=LAT+amp*(e*2+e2*fine);im=new(T[0][1])
    for t,c in T[1:]: im[q<t]=hexc(c)
    return im,q,e2
def spot(im,la,lo,a,b,cols,swirl=0):
    dx=((LON-lo+180)%360-180)*np.cos(np.radians(la));dy=LAT-la;d=np.hypot(dx/a,dy/b)*(1+.10*(n3-.5))
    for r,c in cols: im[d<r]=hexc(c)
    if swirl:
        th=np.arctan2(dy/b,dx/a);im[(d<.86)&(d>.16)&(np.sin(th+d*9)>.72)]=hexc(swirl)
    return d
im,q,e=bands([(90,'#a98a78'),(66,'#c3a48c'),(54,'#e3cdb2'),(44,'#c79c78'),(36,'#f3e6cf'),(27,'#a8653f'),(21,'#c27a4b'),(12,'#e9b583'),(8,'#fbf2e0'),(-6,'#f2dcbc'),(-9,'#b36b42'),(-16,'#8f4e33'),(-21,'#c98b5e'),(-26,'#f6e8d2'),(-36,'#d3a984'),(-43,'#efdcc2'),(-52,'#bf9b80'),(-64,'#9d7f70')],2.6,41)
im[(e>.13)&(np.abs(LAT)<45)]=(im[(e>.13)&(np.abs(LAT)<45)]*.93).astype(np.uint8)
d=spot(im,-22,-60,20,10,[(1.42,'#f8ead6'),(1.12,'#f3cdb0'),(1,'#d9573a'),(.62,'#c43f2b')],'#ee8a63')
for lo in range(-20,160,24): spot(im,-33+2*np.sin(lo),lo,4.6,2.5,[(1.2,'#c39a78'),(1,'#fff6e6')])
for lo in range(-170,180,37): spot(im,15+2*np.sin(lo*3),lo,5.5,1.6,[(1,'#7d3f2b')])
out('jupiter',im,30)
im,q,e=bands([(90,'#c7a75c'),(74,'#dfc27c'),(60,'#efd898'),(48,'#dcb970'),(38,'#f3e0a8'),(24,'#e3c17a'),(14,'#f8ebc0'),(-4,'#efd594'),(-14,'#d9b167'),(-24,'#f1dca0'),(-40,'#deba72'),(-54,'#ecd292'),(-70,'#c9a45c')],1.3,51)
hx=np.radians(LON);r6=(90-LAT)*(1/np.cos((hx%(np.pi/3))-np.pi/6))*.88;im[r6<15]=hexc('#b48f47');im[r6<13]=hexc('#d8b566');im[r6<5]=hexc('#a07c3b');out('saturn',im,20)
im,q,e=bands([(90,'#e2fbfa'),(62,'#cdf4f3'),(44,'#b6ebec'),(18,'#a3e2e6'),(-12,'#93d8df'),(-42,'#84cdd7'),(-66,'#78c1ce')],2.2,61)
im[(e>.2)]=hexc('#d5f6f5');out('uranus',im,14)
im,q,e=bands([(90,'#2446a8'),(64,'#2f58c8'),(46,'#3d6fe6'),(26,'#4b82f2'),(8,'#3a6be2'),(-14,'#4f8af5'),(-32,'#3562d4'),(-52,'#2a4fb8'),(-70,'#213f98')],3.2,71)
spot(im,-20,-30,15,6.5,[(1.18,'#6c9ffb'),(1,'#1d3a94'),(.6,'#17307c')]);spot(im,-54,60,6,3,[(1,'#1d3a94')])
wis=noise(2.4,75,4,X,Y*9,Z);im[(wis>.655)&(np.abs(LAT)<60)]=hexc('#dfeaff');im[(np.abs(LAT+30+(n2-.5)*4)<1.1)&(np.abs(LON+28)<20)]=hexc('#ffffff');out('neptune',im,18)
# ---- Sun
im=new('#ffd23a');g=noise(11,81,3);im[g>.54]=hexc('#ffbe28');im[g<.42]=hexc('#ffe469');im[g<.33]=hexc('#fff3a6');im[g>.66]=hexc('#ff9d1f')
for a,b,R in[(18,-40,4),(15,-33,2.4),(-14,30,3.6),(-20,110,3),(22,150,3.4),(-12,-130,3)]:
    d=ang(a,b)/R*(1+.3*(n3-.5));im[d<1.5]=hexc('#ff9d1f');im[d<1]=hexc('#d9661a');im[d<.55]=hexc('#8f3a12')
out('sun',im,14)
b=lambda x:'data:image/png;base64,'+base64.b64encode(x).decode()
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','orbit-lab','planets.js')
open(p,'w').write('// Planet paintings for Orbit Lab, drawn by tools/orbit_planets.py. Names ending in H are height maps.\nwindow.ART_P='+json.dumps({k:b(v) for k,v in OUT.items()}).replace('", "','",\n"')+';\n')
print({k:len(v)//1024 for k,v in OUT.items()},os.path.getsize(p)//1024,'KB')
if len(sys.argv)>1: Image.fromarray(np.vstack([np.hstack((PREV+[PREV[0]])[i:i+2]) for i in range(0,len(PREV)-1,2)])).save(sys.argv[1])
