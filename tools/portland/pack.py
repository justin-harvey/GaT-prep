import cv2,json,math,base64,os,sys,numpy as np
rng=np.random.default_rng(207)
sea=(cv2.imread('sea.png',0)>0).astype(np.uint8); H,W=sea.shape
B=json.load(open('boxes.json')); roads=json.load(open('roads.json')); coast=json.load(open('coast.json'))
tree=np.load('tree.npy'); near=np.load('near.npy'); far=np.load('far.npy'); A=cv2.imread('air.png').astype(int)
P=lambda *q:np.array(q,np.int32)
def area(p):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[p],1); return m>0
OLD=area(P((1615,1455),(1560,1540),(1480,1590),(1400,1660),(1340,1720),(1262,1830),(1225,1700),(1215,1600),(1260,1500),(1330,1430),(1400,1330),(1470,1330)))
DOWN=area(P((1400,1290),(1330,1430),(1260,1500),(1215,1600),(1120,1700),(1010,1800),(930,1770),(950,1650),(1060,1500),(1180,1380),(1310,1240)))
INDIA=area(P((1470,1330),(1615,1455),(1760,1330),(1960,1130),(1890,1085),(1740,1190),(1620,1200)))
WHARF=area(P((1615,1455),(1700,1480),(1800,1600),(1720,1800),(1500,2060),(1260,2250),(1100,2300),(1150,2130),(1262,1830),(1340,1720),(1480,1590)))
BAYSIDE=area(P((1310,1240),(1180,1380),(960,1500),(850,1500),(780,1330),(870,1200),(1150,1050),(1290,900),(1330,640),(1290,560),(1240,700),(1200,880)))
SOPO=area(P((1150,2990),(1150,2400),(1500,2300),(2250,1560),(2700,1750),(2900,2000),(2980,2990)))
occ=np.zeros((H,W),np.uint8)
for x,y,w,h,a,_,_ in B: cv2.fillPoly(occ,[cv2.boxPoints(((x,y),(w+1,h+1),a)).round().astype(np.int32)],1)
rd=np.zeros((H,W),np.uint8)
for k,p,b in roads: cv2.polylines(rd,[np.array(p,np.int32)],False,1,9 if k else 6)
# the map's words hide some rows of houses. Fill them in along the same streets, where the photo shows no lawn or lot
cent=np.array([[b[0],b[1]] for b in B if b[2]*b[3]<110]); dens=np.zeros((H//10+1,W//10+1),np.float32)
for x,y in cent: dens[int(y)//10,int(x)//10]+=1
dens=cv2.GaussianBlur(dens,(0,0),3.2)*400/ (10*10)
v=A.max(2); green=(2*A[...,1]-A[...,2]-A[...,0]); open_=cv2.GaussianBlur(((green>14)&(v>105)).astype(np.float32),(0,0),4)
PROM=area(P((1640,470),(1760,545),(1990,680),(2120,850),(2160,950),(2110,1040),(2075,1020),(2075,900),(1990,770),(1880,680),(1700,585)))
extra=[]; busy=cv2.dilate(occ,np.ones((5,5),np.uint8))|rd|cv2.dilate(sea,np.ones((9,9),np.uint8)); PARK=area(P((1660,480),(2130,860),(2160,960),(2060,1080),(2020,1010),(1960,880),(1800,750),(1480,600),(1340,480)))
for k,p,b in roads:
    if k or b>.3: continue
    p=np.array(p,float)
    for i in range(len(p)-1):
        d=p[i+1]-p[i]; l=np.hypot(*d)
        if l<4: continue
        d/=l; n=np.array([-d[1],d[0]]); t=rng.uniform(2,7)
        while t<l-2:
            for s in(-1,1):
                w_,h_=rng.uniform(5.2,7.2),rng.uniform(6.5,10); c=p[i]+d*t+n*s*(5.2+h_/2+rng.uniform(0,1.6)); x,y=int(c[0]),int(c[1])
                if not(6<x<W-6 and 6<y<H-6) or dens[y//10,x//10]<.055 or OLD[y,x] or DOWN[y,x] or WHARF[y,x] or INDIA[y,x] or PARK[y,x] or open_[y,x]>.5: continue
                box=cv2.boxPoints(((c[0],c[1]),(w_+1,h_+1),math.degrees(math.atan2(d[1],d[0])))).round().astype(np.int32); m=np.zeros((25,25),np.uint8); cv2.fillPoly(m,[box-[x-12,y-12]],1)
                if x<13 or y<13 or x>W-13 or y>H-13 or (busy[y-12:y+13,x-12:x+13]&m).any(): continue
                extra.append([c[0],c[1],w_,h_,math.degrees(math.atan2(d[1],d[0])),50,0]); cv2.fillPoly(busy,[cv2.boxPoints(((c[0],c[1]),(w_+4,h_+3),math.degrees(math.atan2(d[1],d[0])))).round().astype(np.int32)],1)
            t+=rng.uniform(9,12)
print('extra houses',len(extra))
# round tanks are made by hand in portland.js, and so are a few famous buildings: leave their spots free
TANK=[(2075,1842,16),(2128,1867,13),(2148,1892,13),(2093,1893,11),(2160,1842,13),(2188,1818,13),(2208,1843,11),(2178,1868,13),(2040,1920,14),(2010,1952,14),(40,2748,12),(62,2770,10),(18,2780,10),(46,2798,10),(78,2820,12),(10,2866,7),(62,2888,10),(20,2890,10),(43,2907,10),(757,2830,10),(742,2852,10),(793,2870,13),(763,2890,14),(841,2840,13),(841,2887,14),(850,2945,12),(824,2958,12),(788,2920,8),(797,2938,8),(408,2922,12),(430,2938,11),(404,2893,10),(390,2943,11),(377,2865,9),(2220,2085,20),(2241,2133,20),(1217,2728,8),(1237,2725,8),(1257,2722,8),(1260,2672,7)]
OFF=[(1262,1372,34),(1391,1257,20),(1689,992,9),(1815,1385,30),(1765,1345,20),(1640,1500,14),(1700,1520,60),(1390,170,75),(1175,1625,52),(285,1540,60),(2815,1843,30),(2303,1620,14)]+[(x,y,r+7) for x,y,r in TANK]
TALL=[(1312,1232,42,8),(1085,1545,38,6),(1232,1465,33,8),(985,1702,32,6),(1010,1790,30,10),(1123,1512,34,10),(2002,1030,25,8),(1565,665,32,8),(1165,1560,28,9),(1195,1520,27,8),(1060,1575,24,6),(1330,1500,20,6)]
out=[]; K=dict(white=0,cream=1,blue=2,red=3,sage=4,tan=5,brick=6,dark=7,granite=8,glass=9,conc=10,metal=11)
for x,y,w,h,a,ar,_ in B+extra:
    X,Y=int(x),int(y)
    if any(math.hypot(x-p,y-q)<r for p,q,r in OFF): continue
    if sea[Y,X]: continue
    if PROM[Y,X]: continue
    s=w*h; r=rng.random(); u=rng.random(); F=2.25; c=A[max(0,Y-2):Y+3,max(0,X-2):X+3].reshape(-1,3).mean(0).max()
    t=min(TALL,key=lambda q:math.hypot(q[0]-x,q[1]-y)); d=math.hypot(t[0]-x,t[1]-y); gable=0
    if d<13 and s>60: ht,col,t_=t[2],t[3],TALL.remove(t)
    elif math.hypot(x-375,y-1735)<75 and s>60: ht,col=F*(5+5*u),K['brick'] if r<.6 else K['conc']
    elif OLD[Y,X]: ht=F*(2.6+2.4*u) if s>45 else F*(2+u); col=K['brick'] if r<.68 else K['dark'] if r<.82 else K['granite'] if r<.93 else K['tan']
    elif DOWN[Y,X]: ht=F*(3+4.2*u**1.6+(3 if s>300 and r<.35 else 0)) if s>70 else F*(2.4+1.2*u); col=K['brick'] if r<.44 else K['granite'] if r<.6 else K['tan'] if r<.74 else K['conc'] if r<.88 else K['glass']
    elif INDIA[Y,X] and s>75: ht=F*(3.4+2*u); col=K['brick'] if r<.45 else K['metal'] if r<.6 else K['conc'] if r<.8 else K['glass']
    elif WHARF[Y,X]: ht=F*(1.5+1.2*u); col=[K['white'],K['brick'],K['red'],K['blue'],K['metal'],K['tan']][int(r*5.99)]; gable=s<140
    elif s>150: ht=F*(1.6+1.5*u) if not SOPO[Y,X] else F*(1.4+1.1*u); col=K['brick'] if r<.38 else K['metal'] if r<.62 else K['conc'] if r<.85 else K['tan']
    else:
        gable=1; ht=F*(1.75+.85*u)*(1.0 if not SOPO[Y,X] else .86); col=[0,0,0,1,1,2,2,3,4,5,8][int(r*10.99)]
        if (980>x>380 and 2250>y>1700 and r<.3): col=K['brick']
        if s>95: ht*=1.18
    wd,dp=w,h
    if gable: # the ridge runs along the long side
        g=1.12 if s<60 else 1.05; wd*=g; dp*=g
    a=a%180
    if wd<dp and gable: wd,dp=dp,wd; a=(a+90)%180
    if a>=90 and not gable: wd,dp=dp,wd; a-=90
    out.append((x,y,min(127,wd),min(127,dp),a,min(84,ht),int(col)|(gable<<4)))
for x,y,ht,col in list(TALL):
    n=min(out,key=lambda q:math.hypot(q[0]-x,q[1]-y)); out=[q for q in out if math.hypot(q[0]-x,q[1]-y)>max(q[2],q[3])*.5+11]; out.append((x,y,23,17,n[4]%90,ht,col))
print('buildings',len(out))
b=bytearray()
for x,y,w,d,a,h,k in out:
    X,Y=round(x*16),round(y*16); b+=bytes([X>>8,X&255,Y>>8,Y&255,round(w*2),round(d*2),round(a/180*255),round(h*3),k])
b64=lambda q:base64.b64encode(bytes(q)).decode()
# streets: a kind, a count, a start and small steps
r=bytearray(); nr=0
for k,p,bl in roads:
    if bl>.3: continue
    q=[p[0]]
    for z in p[1:]:
        while abs(z[0]-q[-1][0])>120 or abs(z[1]-q[-1][1])>120:
            f=120/max(abs(z[0]-q[-1][0]),abs(z[1]-q[-1][1])); q.append([round(q[-1][0]+(z[0]-q[-1][0])*f),round(q[-1][1]+(z[1]-q[-1][1])*f)])
        q.append(z)
    if len(q)>250: q=q[:250]
    r+=bytes([k,len(q),q[0][0]>>8,q[0][0]&255,q[0][1]>>8,q[0][1]&255]); nr+=1
    for i in range(1,len(q)): r+=bytes([(q[i][0]-q[i-1][0])&255,(q[i][1]-q[i-1][1])&255])
print('streets',nr,len(r))
# trees: pick the darkest green spots, well apart
occ2=np.zeros((H,W),np.uint8)
for x,y,w,d,a,h,k in out: cv2.fillPoly(occ2,[cv2.boxPoints(((x,y),(w+3,d+3),a)).round().astype(np.int32)],1)
free=(occ2==0)&(rd==0)&(cv2.dilate(sea,np.ones((7,7),np.uint8))==0); tk=np.zeros((H,W),np.uint8); T=[]
cand=np.argwhere((tree>.5)&free); rng.shuffle(cand)
for y,x in cand:
    if tk[y,x]: continue
    T.append((x,y,0 if rng.random()<.42 else 1)); cv2.circle(tk,(int(x),int(y)),int(rng.uniform(7,13)),1,-1)
print('trees',len(T)); rng.shuffle(T)
t=bytearray()
for x,y,k in T: x,y=int(x),int(y); t+=bytes([x>>8,x&255,(y>>8)|(k<<7),y&255])
# paved ground: a small yes or no picture, one dot for 8 by 8
sat=A.max(2)-A.min(2); pav=((A.max(2)>95)&(green<11)&(sea==0)&(occ==0)).astype(np.float32); pav=cv2.resize(pav,(450,372),interpolation=cv2.INTER_AREA); ps=np.packbits((pav>.46).ravel())
print('paved',(pav>.46).mean())
g1=np.clip(np.round(near*4),0,255).astype(np.uint8); g2=np.clip(np.round(far*4),0,255).astype(np.uint8)
def poly(p): return [c for q in p for c in q]
J=dict(coast=[poly(o['p']) for o in coast],near=b64(g1.tobytes()),far=b64(g2.tobytes()),box=b64(b),road=b64(r),tree=b64(t),pave=b64(ps.tobytes()),tank=TANK)
s='// The real harbor of Portland, Maine, packed small: coast, hills, streets, buildings, trees and paved ground.\n// Made by tools/portland/ from public maps, photos and height data of the US Geological Survey (The National Map, 3DEP) and the USDA (NAIP). They are free for everyone.\n// One step on this map is about 1.73 meters in real life. x goes right (east), y goes down (south). portland.js turns it into a city.\nwindow.PORTLANDMAP='+json.dumps(J,separators=(',',':'))+';\n'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../orbit-lab/portland-map.js') if len(sys.argv)<2 else sys.argv[1],'w').write(s); print('size',len(s),{k:len(json.dumps(v)) for k,v in J.items()})
json.dump(out,open('out.json','w'))
