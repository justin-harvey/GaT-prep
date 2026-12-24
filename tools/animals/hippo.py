"""Hippo. Published size: 3-5 m from nose to rump, 1.5-1.65 m at the shoulder (San Diego Zoo Wildlife Alliance).
A barrel on short legs. Eyes, ears and nostrils sit on top of the head, so they stay dry when the rest is under water. He opens his mouth very wide."""
from hoofed import *
HD=Head((0,1.235,-1.36),-20); EYE=Eye(HD.out((.196,.128,-.012)),.0400,yaw=-60,pitch=4,roll=-9,up=.33,low=.42)
def torso(p):
    x,y,z=p; m=mir(p); q=(x/1.06,y,z)
    d=chain(q,[((0,.96,-.55),.535),((0,.915,-.05),.575),((0,.955,.48),.590),((0,1.005,.92),.475)],.25); d=smin(d,ell(m,(.33,.80,-.56),(.20,.42,.28)),.12); d=smin(d,ell(m,(.30,.88,.88),(.25,.42,.36)),.12)
    n=(x/1.04,y,z); return smin(d,chain(n,[((0,1.02,-.80),.470),((0,1.13,-1.08),.345)],.15),.14)
FRONT=[((.36,.72,-.55),.230),((.385,.46,-.55),.165),((.375,.29,-.565),.130),((.37,.14,-.555),.128)]
HIND=[((.34,.80,.84),.290),((.385,.52,.80),.190),((.375,.33,.90),.130),((.37,.15,.905),.126)]
def foot(m,x,z,r):
    d=ell(m,(x,.065,z),(r*1.0,.075,r*1.08))
    for a in(-58,-20,20,58): s,c=np.sin(a*np.pi/180),np.cos(a*np.pi/180); d=smin(d,ell(m,(x+s*r*.80,.042,z-c*r*.95),(.046,.046,.062)),.022)
    return smax(d,.004-m[1],.012)
def legs(p): m=mir(p); return smin(chain(m,FRONT,.05),foot(m,.37,-.585,.140),.045),smin(chain(m,HIND,.06),foot(m,.37,.875,.136),.045)
TAIL=[((0,1.22,1.360),.070),((0,1.05,1.445),.055),((0,.88,1.480),.042),((0,.70,1.490),.032)]
def tail(p): q=(p[0]*.75,p[1],p[2]); d=chain(q,TAIL,.04); a=np.arctan2(p[0],p[2]-1.49); return smin(d,ell(p,(0,.69,1.492),(.050,.075,.024))+abs(np.sin(a*5+p[1]*30))*.005,.03)
CORNER=-.060
def lips(x,z):
    """the line between the lips: it runs back from under the big nose and turns up at the end, like a smile"""
    return -.200+.020*ss(-.30,-.50,z)+.075*ss(-.24,CORNER,z)+.012*np.cos(np.clip(abs(x)/.2,0,1)*3.14)*ss(-.25,-.45,z)
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z)
    d=ell(o,(0,-.02,.13),(.215,.185,.260)); d=smin(d,chain((x/1.12,y,z),[((0,-.050,.02),.172),((0,-.072,-.20),.155)],.08),.08); d=smin(d,ell(m,(.120,-.150,.080),(.140,.190,.230)),.09)            # skull, bridge, cheeks
    d=smin(d,ell(o,(0,-.082,-.385),(.250,.152,.170)),.08); d=smin(d,ell(m,(.135,-.128,-.375),(.125,.118,.152)),.05)                                                                                    # broad nose and heavy lips
    d=smin(d,ell(o,(0,-.258,-.325),(.208,.075,.192)),.045); d=smin(d,chain(m,[((.130,-.240,.03),.100),((.115,-.252,-.24),.085)],.05),.06)                                                                  # lower jaw
    d=smin(d,ell(m,(.160,.105,.0),(.062,.068,.082)),.045); d=smin(d,ell(m,(.090,.036,-.462),(.056,.052,.066)),.055)                                                                                    # bumps for the eyes and the nostrils
    d=smax(d,-cap(m,(.080,.088,-.505),(.112,.080,-.462),.0145),.012); return EYE.carve(d,p,1.18)
def ears(p): return ear(p,HD.out((.168,.120,.235)),(-24,6,-30),(.044,.056,.034),.7)
def tongue(p): x,y,z=HD(p); return ell((x,y-lips(x,z)+.040,z),(0,0,-.275),(.105,.032,.165))
def cut(p): x,y,z=HD(p); return np.maximum(y-lips(x,z),z-CORNER)
def palate(p): x,y,z=HD(p); return ell((x,y-lips(x,z),z),(0,-.005,-.290),(.178,.072,.205))
def F(p):
    a,b=legs(p); d=smin(torso(p),a,.09); d=smin(d,b,.10); d=smin(d,tail(p),.05); d=smin(d,head(p),.12); x,y,z=p; k=ss(1.45,1.25,y)*(abs(x)>.05)
    d=crease(d,z+1.03+.35*(y-1.),.016,.026,k); d=crease(d,z+.90+.28*(y-1.),.013,.026,k*ss(1.2,1.0,y)); d=crease(d,z+.30-.10*(y-.8),.010,.05,ss(1.1,.9,y)*(abs(x)>.3)); return smin(d,ears(p)[0],.015)
def upper(p): return smax(smax(F(p),-cut(p),.014),-palate(p),.010)
def lower(p):
    x,y,z=HD(p); inside=ell((x,y-lips(x,z),z),(0,.006,-.290),(.165,.062,.195)); d=smax(smax(F(p)+.0010*ss(CORNER-.03,CORNER,z),np.maximum(y-lips(x,z),z-CORNER-.012),.014),-inside,.010); return smin(d,np.maximum(tongue(p),z-CORNER+.006),.008)
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); hd=head(p); P=Paint(len(v),'#86727a'); w=.06*np.sin(z*5+x*4)+.05*np.sin(y*9-z*4); P.g[:]=.36
    P.on('#6a5962',ss(1.05,1.45,y+w)*.75); P.on('#cf9c94',ss(.62,.40,y+w)*ss(-.95,-.6,z)*ss(1.3,1.,z)*.75); P.on('#cf9c94',ss(-.75,-.95,z)*ss(1.05,.72,y+w)*.8); P.on('#8d7274',ss(.45,.1,y)*.5)
    face=ss(.05,.0,hd)*ss(.30,.20,Z); P.on('#c48b82',face*ss(-.06,-.18,Y+w*.6)*ss(-.30,-.05,Z)*.85); near=ss(2.3,1.3,L(*EYE.local(p))/EYE.r); P.on('#cc948b',near*.85); P.on('#8a7075',face*ss(-.25,-.40,Z)*ss(-.02,-.12,Y)*.5)
    e,q=ears(p); k=ss(.012,.0,e); P.on('#b9807a',k*.8); P.on('#e0a79c',k*ss(.0,-.012,q[2])*.8); P.on('#2f2327',ss(.007,-.001,cap((abs(X),Y,Z),(.080,.088,-.505),(.112,.080,-.462),.0145))); P.on('#5a474a',ss(.02,.005,y)*.5)
    dy=Y-lips(X,Z); fr=ss(CORNER+.006,CORNER-.010,Z); q=fr*ss(-.008,-.018,F(p))*ss(.17,.14,abs(dy)); P.on('#4f3b42',fr*ss(-.0005,-.0050,F(p))*(1-q)*.9,.0); P.on('#dc8b88',q,.5); P.on('#b4595f',q*ss(-.20,-.10,Z),.4); P.on('#eda09c',ss(.003,-.001,tongue(p))*fr*(dy<.010),.55)
    P.lit=np.clip(.6*near+.62*q,0,1); P.g=np.minimum(P.g,.55); return P
HEADJ=HD.out((0,-.06,.255)); JAW=HD.out((0,-.09,.075))
BONES=skeleton(((0,1.0,.80),(0,.98,.95),(0,.98,.55),.45),((0,1.0,.28),(0,.95,.30),(0,.95,-.10),.52),((0,1.0,-.28),(0,.95,-.30),(0,.95,-.62),.50),
 [((0,1.04,-.78),.38),(HEADJ,.1)],(HEADJ,HD.out((0,-.05,.16)),HD.out((0,-.08,-.38)),.17),EYE.c,(HD.out((.168,.120,.235)),HD.out((.19,.18,.245)),HD.out((.205,.215,.25)),.035,lambda p:ears(p)[0]<.010),
 TAIL,[(.38,.60,-.55),((.36,.85,-.55),.17),((.380,.36,-.572),.13),((.37,.13,-.555),.125),((.37,.03,-.63),.12)],
 [(.37,.72,.84),((.34,.90,.82),.22),((.385,.54,.775),.14),((.375,.31,.912),.125),((.37,.14,.905),.12),((.37,.03,.84),.11)],lambda p:(p[2]>1.38)&(p[1]<1.32),)
BONES.append(bone('jaw','head',JAW,OFF))
META=dict(lid=EYE.hinge(),face=[0,1.17,-1.50],zoom=.62,kind='quad',r=1.72,fit=1.3,mid=1.12,height=1.55,eye=EYE.c[1],walk=dict(stride=1.05,lift=.10),grazes=-.07,sniff=.0,turn=.8,nod=.02,jaw=1.02,**LEGS)
def bite(low):
    """the skin under the corner of the mouth stretches with the jaw, and both pieces agree along the seam"""
    def go(v,w,names):
        X,Y,Z=HD(tuple(v.T)); dy=Y-lips(X,Z); hd=ss(.09,.0,head(tuple(v.T)))*ss(.16,.0,Z); w=w*(1-hd[:,None]); w[:,names.index('head')]+=hd
        G=ss(CORNER+.17,CORNER-.10,Z); side=ss(.03,-.11,dy); j=G*(side+(1-side)*ss(CORNER,CORNER-.10,Z)) if low else G*side*ss(CORNER-.10,CORNER,Z)*(Z>CORNER-.10)
        j=np.clip(j*ss(.12,.0,head(tuple(v.T))),0,1); w=w*(1-j[:,None]); w[:,names.index('jaw')]+=j; return w
    return go
if __name__=='__main__':
    names=[b['name'] for b in BONES]; N=len(names); hd,jw=names.index('head'),names.index('jaw'); at=lambda x,y,z:HD.out((x,y,z)); iv,tp='#e6cf98','#f7ebc8'
    extra=[EYE.ball(('#7a4c2a','#3f2413'),'#24130b','#080504','#2a1c18',hd,N,lids(names),'#b7807a','#3a2828')]+EYE.rim(F,'#3a2529',hd,N,wide=.16,tear=.2)
    for s in(1,-1):
        extra+= [tube([(at(s*.118,-.260,-.392),.027),(at(s*.126,-.203,-.412),.025),(at(s*.122,-.150,-.412),.018),(at(s*.112,-.118,-.395),.004)],iv,jw,N,tp,steps=8,gloss=.5),tube([(at(s*.045,-.262,-.400),.019),(at(s*.046,-.213,-.428),.017),(at(s*.046,-.180,-.446),.006)],iv,jw,N,tp,steps=6,gloss=.5,seg=8)]
        extra+= [tube([(at(s*.120,-.130,-.420),.022),(at(s*.122,-.188,-.425),.018),(at(s*.120,-.208,-.420),.007)],iv,hd,N,tp,steps=5,gloss=.5,seg=8),tube([(at(s*.045,-.130,-.430),.016),(at(s*.045,-.186,-.436),.013),(at(s*.045,-.202,-.436),.005)],iv,hd,N,tp,steps=5,gloss=.5,seg=8)]
        extra+= [cone(at(s*.128,-.130,z),at(s*.128,-.172,z),.016,'#e9d9b0',hd,N,seg=6) for z in(-.30,-.255,-.21)]+[cone(at(s*.112,-.262,z),at(s*.112,-.216,z),.016,'#e9d9b0',jw,N,seg=6) for z in(-.30,-.255,-.21)]
    c=HD.out((0,-.22,-.3)); parts=[dict(F=upper,skin=F,tris=(11500,2500),w=bite(0)),dict(F=lower,skin=F,tris=(2600,500),w=bite(1),box=((-.34,c[1]-.30,c[2]-.38),(.34,c[1]+.34,c[2]+.42)))]
    build('hippo',parts,paint,BONES,(-.72,-.01,-2.08),(.72,1.75,1.62),Lens(HD.out((0,-.06,-.22)),.40,2.1),META,extra,res=.0145,size=1.6,barrel=(-.45,.72,.26),scale=1.05)
