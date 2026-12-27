"""Both African elephants, from one shape. desertelephant.py and forestelephant.py pick one.
Savanna elephant (the desert ones of Namibia): a big bull, 3.3 m at the shoulder (most are 3.0-3.4), with a dip in his back, tusks that curve out and up, and ears shaped like a map of Africa, big enough to cover his shoulders.
Forest elephant: a big bull, 2.4 m at the shoulder (they average 2.3), with rounder and smaller ears and thin straight tusks that point down (San Diego Zoo Wildlife Alliance, National Geographic)."""
from hoofed import *
def make(name,S,forest,skin_,dust,dark,crease_,tusks=True,tris=(12500,2700),ear=(1500,420),wool=False):
    """S: size next to a 3 m elephant. Everything below is drawn for the 3 m one. A calf has no tusks yet.
    wool: a woolly mammoth (woollymammoth.py), with a high round head, a hump, a sloping back, tiny ears, a short tail, long hair and tusks that curl"""
    small=lambda F:lambda p:F(tuple(q/S for q in p))*S
    TR=[((0,2.06,-1.98),.290),((0,1.74,-2.13),.225),((0,1.42,-2.17),.188),((0,1.10,-2.14),.160),((0,.78,-2.08),.134),((0,.50,-2.03),.112),((0,.28,-2.04),.094),((0,.135,-2.13),.080),((0,.100,-2.235),.070)]
    def along(p):
        """how far down the trunk a point is, and how far from its middle"""
        b=np.full(p[0].shape,9.); s=np.zeros(p[0].shape); w=s+1e-30; at=0.
        for (a,_),(c,_) in zip(TR,TR[1:]):
            d=[c[i]-a[i] for i in range(3)]; n=sum(x*x for x in d); t=np.clip(sum((p[i]-a[i])*d[i] for i in range(3))/n,0,1); r=L(*(p[i]-a[i]-t*d[i] for i in range(3))); k=np.exp(-np.minimum(r,2.)/.022)+1e-30; s=s+(at+t*n**.5)*k; w=w+k; b=np.minimum(b,r); at+=n**.5
        k=ss(.55,.85,p[1]); return s/w*(1-k)+(2.06-p[1])*1.04*k,b
    def torso(p):
        x,y,z=p; m=mir(p); q=(x/.80,y,z); dip=0 if forest else .07; low=0 if forest else .07
        if wool:
            d=chain(q,[((0,2.05,-.86),.88),((0,1.95,-.28),.90),((0,1.82,.30),.88),((0,1.74,.66),.76)],.35); d=smin(d,ell(m,(.43,2.02,-.95),(.32,.74,.44)),.20); d=smin(d,ell(m,(.40,1.75,.70),(.38,.76,.50)),.20); d=smin(d,ell(p,(0,2.84,-.72),(.26,.30,.50)),.26); d=smin(d,ell(p,(0,1.75,-1.22),(.46,.62,.36)),.25); return smin(d,cap((x/.80,y,z),(0,2.20,-1.15),(0,2.30,-1.55),.62,.50),.20)
        d=chain(q,[((0,2.07,-.86),.86),((0,1.99-dip,-.28),.895),((0,2.02-low,.30),.955),((0,2.09-low,.68),.83)],.35)
        d=smin(d,ell(m,(.43,2.02,-.95),(.30,.72,.42)),.20); d=smin(d,ell(m,(.40,1.95,.72),(.38,.78,.52)),.20); d=smin(d,ell(p,(0,1.75,-1.22),(.42,.55,.34)),.25); d=smin(d,ell(p,(0,2.86 if forest else 2.885,-.92),(.16,.16,.40)),.22)
        d=smin(d,ell(p,(0,2.82-low*1.3,.62),(.18,.22,.45)),.25); return smin(d,cap((x/.80,y,z),(0,2.20,-1.15),(0,2.26,-1.55),.62,.48),.20)
    FRONT=[((.42,1.95,-.98),.40),((.45,1.48,-1.00),.300),((.44,1.10,-1.03),.230),((.43,.76,-1.055),.200),((.43,.62,-1.065),.200),((.43,.44,-1.05),.178),((.43,.24,-1.045),.188),((.43,.10,-1.06),.205)]
    HIND=[((.38,1.90,.62),.50),((.45,1.32,.60),.335),((.44,1.00,.66),.250),((.42,.70,.84),.190),((.41,.42,.985),.166),((.41,.24,.985),.178),((.41,.10,.955),.196)]
    def foot(m,x,z,r): d=smax(L((m[0]-x),(m[2]-z)/1.08)-r*(1.02-.25*np.clip(m[1]/.2,0,1)),abs(m[1]-.09)-.09,.04); return d
    def nails(m,x,z,r):
        d=None
        for a in(-62,-22,18,58): c=np.sin(a*np.pi/180),np.cos(a*np.pi/180); e=ell(m,(x+c[0]*r*.96,.062,z-c[1]*r*1.04),(.050,.060,.045)); d=e if d is None else np.minimum(d,e)
        return d
    def legs(p):
        m=mir(p); a=smin(chain(m,FRONT,.08),foot(m,.43,-1.085,.225),.05); b=smin(chain(m,HIND,.09),foot(m,.41,.935,.215),.05); b=smin(b,ell(m,(.44,.98,.50),(.17,.20,.14)),.12)
        return smin(a,nails(m,.43,-1.085,.225),.012),smin(b,nails(m,.41,.935,.215),.012)
    TAIL=[((0,2.12,1.44),.085),((0,1.80,1.585),.060),((0,1.40,1.620),.040),((0,1.05,1.625),.032),((0,.86,1.625),.030)]
    if wool: TAIL=[((0,1.86,1.30),.085),((0,1.66,1.42),.062),((0,1.42,1.46),.048),((0,1.22,1.46),.040),((0,1.08,1.46),.034)]
    def tail(p):
        if wool: a=np.arctan2(p[0]*2,p[2]-1.46); return smin(chain(p,TAIL,.06),ell(p,(0,1.02,1.47),(.060,.24,.090))+abs(np.sin(a*3+p[1]*11))*.012,.05)
        d=chain(p,TAIL,.06); a=np.arctan2(p[0]*2,p[2]-1.63); return smin(d,ell(p,(0,.83,1.635),(.045,.25,.080))+abs(np.sin(a*3+p[1]*11))*.010,.05)
    TB=(.205,1.665,-1.99)                                    # where a tusk comes out
    def head0(p):
        x,y,z=p; m=mir(p)
        d=ell(p,(0,2.40,-1.68),(.44,.46,.43)); d=smin(d,ell(p,(0,2.18,-1.90),(.345,.42,.30)),.16); d=smin(d,ell(m,(.25,2.02,-1.68),(.175,.38,.29)),.12); d=smin(d,ell(m,(.19,2.62,-1.62),(.21,.20,.27)),.14)
        d=smin(d,chain(m,[((.13,1.72,-1.60),.165),((.045,1.565,-1.80),.110),((.0,1.500,-1.94),.050)],.10),.10)                                   # jaw and pointed lower lip
        d=smin(d,chain(m,[((.20,2.00,-1.93),.135),((TB[0],1.76,-1.985),.108)],.08),.09) if tusks else d                                                         # the sheath of the tusk
        d=smin(d,cap(m,(.27,2.40,-1.90),(.365,2.36,-1.72),.055,.06),.09); d=smax(d,-ell(m,(.42,2.47,-1.66),(.06,.13,.13)),.12)                    # brow, and the hollow behind it
        if wool: d=smin(d,ell(p,(0,2.74,-1.55),(.30,.30,.30)),.14); d=smin(d,ell(p,(0,2.98,-1.52),(.15,.13,.17))+abs(np.sin(x*40+z*23))*.012,.08)
        return d
    def trunk(p):
        d=chain(p,TR,.10); s,_=along(p); d=d+.0055*np.cos(s*2*np.pi/.088)*ss(.15,.5,s)*ss(2.25,1.9,s); m=mir(p); return smax(d,-cap(m,(.024,.088,-2.32),(.024,.118,-2.20),.018),.012)
    # the eye sits just inside the skin, wherever that is
    ey,ez=2.255,-1.905; a,b=.1,.7
    f0=lambda x:float(smin(head0(tuple(np.array([q],float) for q in(x,ey,ez))),trunk(tuple(np.array([q],float) for q in(x,ey,ez))),.12)[0])
    for _ in range(40): c=(a+b)/2; a,b=(c,b) if f0(c)<0 else (a,c)
    EYE=Eye((a-.020,ey,ez+.012),.056,yaw=-62,pitch=-6,roll=-5,up=.34,low=.46)
    def head(p):
        d=smin(head0(p),trunk(p),.12); q=L(*EYE.local(p))/EYE.r; x,y,z=EYE.local(p); d=EYE.carve(d,p,1.22)
        return d+.004*np.sin(q*7.5)*ss(3.2,2.,q)*ss(1.15,1.5,q)                                                                                    # soft wrinkles around the eye
    def ears(p):
        """a big thin sheet that hangs from the back of the head"""
        e=.46 if wool else 1 if forest else 1.18; q=turned(mir(p),(.400,2.36,-1.50),yaw=25 if not forest else 27,pitch=0,roll=4); w,v,u=q[0]/e,(q[1]+.075*(e>1))/e,q[2]/e   # e: how much bigger than the forest elephant's
        if forest: s=smin(ell((u,v,v*0),(.33,.08,0),(.375,.44,9)),ell((u,v,v*0),(.20,-.22,0),(.235,.30,9)),.12)
        else: s=smin(ell((u,v,v*0),(.40,.16,0),(.440,.46,9)),ell((u,v,v*0),(.22,-.36,0),(.215,.42,9)),.16); s=smin(s,ell((u,v,v*0),(.10,.20,0),(.16,.42,9)),.1)
        c=.085+.20*(np.clip(u,0,1)/.8)**2-.03*np.sin(np.clip(u,0,1)*7+v*2)+.022*np.sin(v*11+u*5)*np.clip(u-.2,0,1)*1.6-.10*ss(.40,.62,v)+.09*ss(-.05,-.55,v)
        return smax(s*.9,abs(w-c)*.85-(.030-.010*ss(.1,.6,u))/e,.030/e)*e,q
    def hair(p):
        """locks that hang straight down, longer and rougher lower on the body"""
        x,y,z=p; s,t=along(p); a=np.sin(z*31+x*23+1.6*np.sin(y*4+z*3))*.6+np.sin(z*53-x*41+1.3*np.sin(y*7))*.4; return a*(.010+.016*ss(1.9,.9,y))*ss(.16,.40,y)*ss(.10,.30,t)*ss(1.6,2.6,L(*EYE.local(p))/EYE.r)
    def skirt(p):
        x,y,z=p; m=mir(p); lock=np.sin(z*19+1.2*np.sin(x*9))*.5+np.sin(z*33+x*17)*.5; d=ell((x,y+.07*lock*ss(1.6,1.0,y),z),(0,1.42,-.05),(.66,.62,1.05)); d=smin(d,ell((x,y+.05*lock,z),(0,1.50,-1.22),(.36,.62,.30)),.15); return smin(d,ell((m[0],y+.05*lock,z),(.43,1.35,-1.02),(.30,.75,.33)),.12)
    def F0(p):
        a,b=legs(p); d=smin(torso(p),a,.16); d=smin(d,b,.18); d=smin(d,tail(p),.07); d=smin(d,head(p),.14); x,y,z=p
        if wool: return smin(d,skirt(p),.12)-hair(p)
        d=crease(d,z+1.40+.25*(y-2.2),.018,.035,ss(2.6,2.2,y)*(y>1.2)); d=crease(d,(z+.62-.12*(y-1.6)),.012,.05,ss(2.3,1.8,y)*ss(.9,1.2,y)*(abs(x)>.3)); d=crease(d,(z-.22+.10*(y-1.6)),.014,.05,ss(2.1,1.7,y)*ss(.95,1.2,y)*(abs(x)>.3))
        d=crease(d,(z+1.02-.10*(y-1.6)),.010,.05,ss(2.4,2.0,y)*ss(1.1,1.4,y)*(abs(x)>.4)); d=crease(d,abs(x)-.13,.012,.07,ss(2.55,2.75,y)*ss(-.9,-.6,z)*ss(1.1,.8,z)); return d
    def whole(p): return smin(F0(p),ears(p)[0],.03)
    def one(s): return lambda p:np.maximum(ears((np.maximum(s*p[0],.0),p[1],p[2]))[0],.05-s*p[0])
    def mark(v): p=tuple(np.asarray(v,float).T/S); m=mir(p); return S*np.maximum(np.maximum(-tail(p)*0-.03,np.where((p[2]>(1.30 if wool else 1.5))&(p[1]<1.2),(.92 if wool else 1.0)-p[1],-.03)),-.03)
    def stripes(v):
        """thin dark rings around the trunk and wrinkles at the front of the knees"""
        p=tuple(np.asarray(v,float).T/S); x,y,z=p; m=mir(p); s,r=along(p); t=np.clip(s,0,3); n=t*12.5+1.5*t*t; n=n+.26*np.sin(x*9+t*5)+.14*np.sin(x*21-t*9); wide=.27-.085*t; part=.86+.17*ss(.35,.95,abs(x)/wide)+.12*np.sin(n*1.7+x*6)**2*ss(.9,.3,s); on=np.minimum(np.minimum(s-.06,2.26-s),.30-r)
        if wool: return n,part,0*x-.05
        a,b=legs(p); kn=(y<1.35)&(z<-.5)&(r>.3); q=y*15+.35*np.sin(m[0]*13+y*5); n=np.where(kn,q,n); part=np.where(kn,.88+.14*ss(.5,1.,abs(m[0]-.43)/.20)+.12*ss(.08,.17,abs(y-.70)),part); on=np.where(kn,np.minimum(.17-abs(y-.70),(-1.10-z)*.9),on); hk=(y<1.6)&(z>.2); n=np.where(hk,q,n); part=np.where(hk,.88+.14*ss(.5,1.,abs(m[0]-.43)/.22)+.12*ss(.08,.17,abs(y-1.02)),part); on=np.where(hk,np.minimum(.17-abs(y-1.02),(.42-z)*.9),on); return n,part,S*np.where(tail(p)<.02,-.05,on)
    def paint(v,n):
        p=tuple(v.T.astype(float)/S); x,y,z=p; m=mir(p); P=Paint(len(v),skin_); w=.10*np.sin(z*3.1+x*2.3)+.08*np.sin(y*4.7-z*2.1)+.05*np.sin(x*9+y*7); P.on(dust,ss(1.9,2.9,y+w)*.75); P.on(dark,ss(1.5,.4,y+w)*.55); P.on(dark,ss(1.5,1.0,y)*ss(.45,.2,abs(x))*(abs(z)<.8)*.5)
        a,b=legs(p); nl=np.where(z<-.3,nails(m,.43,-1.085,.225),nails(m,.41,.935,.215)); P.on('#c9b69c',ss(.012,-.002,nl)*ss(.006,.02,y),.25); P.on(dark,ss(.02,.005,y)*.6)
        e,q=ears(p); k=ss(.012,.0,e)*(q[2]>.05); P.on(dark,k*ss(.30,.0,q[2])*.30); P.on(dust,k*ss(.45,.8,q[2])*.35)
        s,r=along(p); P.on(dark,ss(1.2,2.3,s)*(r<.3)*.35); tip=cap(m,(.024,.088,-2.32),(.024,.118,-2.20),.018); P.on('#4a3835',ss(.006,-.002,tip)); P.on('#b99588',ss(2.36,2.46,s)*(r<.12)*.5); P.on('#a07c70',ss(.10,.0,L(x,(y-1.50),(z+1.95)))*.6)
        if wool:
            lk=np.sin(z*31+x*23+1.6*np.sin(y*4+z*3))*.6+np.sin(z*53-x*41+1.3*np.sin(y*7))*.4; P.on('#9a6436',ss(.1,.9,lk)*.55); P.on('#4a2a18',ss(-.1,-.9,lk)*.5); P.on('#4a2a18',ss(1.5,.7,y)*.45); P.on('#a8733f',ss(2.55,2.95,y)*.45); P.on('#5b4a42',ss(1.75,2.2,s)*(r<.3)*.6)
        near=ss(1.9,1.3,L(*EYE.local(p))/EYE.r); P.on(dark,near*.55); P.lit=np.clip(.55*near,0,1); P.g=np.maximum(P.g,.03); K=Paint(len(v),crease_); K.on('#2c2422',(z>1.45)&(y<1.2)); P.ink=K.c; return P
    f=lambda s:(lambda q:(s*q[0]*S,q[1]*S,q[2]*S)); mid=f(1); seg=lambda a,b,r:[(mid(a),mid(b),r*S)]
    BONES=[bone('hips',None,mid((0,2.05,.80)),seg((0,2.05,.95),(0,2.05,.45),.70)),bone('spine','hips',mid((0,2.15,.25)),seg((0,2.0,.25),(0,2.0,-.25),.80)),bone('chest','spine',mid((0,2.15,-.40)),seg((0,2.05,-.45),(0,2.05,-1.0),.75)),
     bone('neck','chest',mid((0,2.25,-1.15)),seg((0,2.24,-1.18),(0,2.28,-1.42),.50)),bone('head','neck',mid((0,2.32,-1.45)),seg((0,2.36,-1.62),(0,2.14,-1.84),.38)),bone('lidR','head',f(1)(EYE.c),OFF),bone('lidL','head',f(-1)(EYE.c),OFF)]
    E0=turned  # ears swing on a line where they meet the head
    for s,n in((1,'R'),(-1,'L')): BONES.append(bone('ear'+n,'head',f(s)((.41,2.35,-1.50)),[(f(s)((.62,2.60,-1.20)),f(s)((.55,2.05,-1.30)),.16*S)],s,only=lambda p:p[0]*0>1))
    for i in range(7): BONES.append(bone(f'trunk{i+1}','head' if i==0 else f'trunk{i}',mid(TR[i][0]),seg(TR[i][0],TR[i+1][0],TR[i][1]*.9)+(seg(TR[7][0],TR[8][0],.07) if i==6 else []),only=lambda p:p[2]/S<-1.80))
    for i in range(4): BONES.append(bone(f'tail{i+1}','hips' if i==0 else f'tail{i}',mid(TAIL[i][0]),seg(TAIL[i][0],TAIL[i+1][0],.05),only=lambda p:(p[2]/S>1.42)&(p[1]/S<2.25)))
    for s,n in((1,'R'),(-1,'L')):
        g=f(s); sg=lambda a,b,r:[(g(a),g(b),r*S)]; dn=lambda h:(lambda p:p[1]/S<h)
        BONES+= [bone('upperF'+n,'chest',g((.42,1.85,-.98)),sg((.45,1.50,-.99),(.43,.70,-1.06),.24),s),bone('lowerF'+n,'upperF'+n,g((.43,.68,-1.075)),sg((.43,.66,-1.07),(.43,.24,-1.05),.19),s,only=dn(1.0)),bone('pawF'+n,'lowerF'+n,g((.43,.24,-1.045)),sg((.43,.14,-1.05),(.43,.08,-1.12),.20),s,only=dn(.38))]
        BONES+= [bone('upperH'+n,'hips',g((.40,1.85,.62)),sg((.43,1.55,.62),(.44,1.05,.60),.36),s),bone('lowerH'+n,'upperH'+n,g((.44,1.02,.585)),sg((.44,1.0,.62),(.41,.42,.96),.20),s),bone('footH'+n,'lowerH'+n,g((.41,.30,.985)),sg((.41,.16,.98),(.41,.08,.90),.20),s,only=dn(.48))]
    E=EYE; big=Eye(mid(EYE.c),EYE.r*S,*EYE.a,EYE.up,EYE.low,EYE.wide); names=[b['name'] for b in BONES]; N=len(names); hd=names.index('head'); F=small(F0)
    META=dict(lid=EYE.hinge(),face=[0,2.05*S,-1.95*S],zoom=.62,kind='quad',r=1.95*S,mid=1.55*S,height=3.0*S,eye=EYE.c[1]*S,walk=dict(stride=1.95*S,lift=.13*S,pair=.20),grazes=-.1,sniff=0,turn=.55,nod=.012,flap=.42,trunk=[[.95,.02],[.62,.03],[.50,.04],[.38,.05],[.30,.08],[.20,.14],[-.35,.22]],
     front=dict(bones=['upperF','lowerF','pawF'],ball=[.05*S,-1.08*S]),hind=dict(bones=['upperH','lowerH','footH'],ball=[.05*S,.93*S]))
    if wool: tk=[(TB,.080),((.300,1.28,-2.22),.080),((.440,.92,-2.50),.076),((.570,.74,-2.86),.068),((.590,.80,-3.24),.056),((.470,1.02,-3.50),.041),((.300,1.24,-3.58),.024),((.200,1.36,-3.55),.004)]
    elif forest: tk=[(TB,.052),((.225,1.42,-2.10),.050),((.232,1.12,-2.19),.043),((.225,.90,-2.26),.030),((.217,.74,-2.32),.016),((.215,.68,-2.345),.003)]
    else: tk=[(TB,.066),((.265,1.47,-2.13),.064),((.325,1.31,-2.32),.055),((.355,1.235,-2.53),.042),((.350,1.250,-2.73),.022),((.340,1.285,-2.83),.003)]
    tk=[(mid(a),r*S) for a,r in tk]
    extra=[big.ball(('#8a5a2c','#4a2c14'),'#2a180c','#0a0605','#2a1c16',hd,N,lids(names),dark,'#2a201d')]+big.rim(F,'#2c211f',hd,N,wide=.18,tear=.2)+[tube(h,'#e6d8b8' if not forest else '#e2cfa8',hd,N,'#fbf4e2',gloss=.55,seg=12,steps=12) for h in((tk,flip(tk)) if tusks else ())]
    ew=lambda b:lambda v,w,names:(lambda k:np.eye(N,dtype=F32)[np.full(len(v),names.index(b))]*k+np.eye(N,dtype=F32)[np.full(len(v),hd)]*(1-k))(ss(-.03,.13,ears(tuple(v.T/S))[1][2])[:,None].astype(F32))
    ear_=lambda s,b:dict(F=small(one(s)),skin=small(whole),tris=ear,w=ew(b),box=((min(s*.05,s*1.45)*S,1.2*S,-1.85*S),(max(s*.05,s*1.45)*S,3.2*S,-.3*S)))
    build(name,[dict(F=F,tris=tris),ear_(1,'earR'),ear_(-1,'earL')],paint,BONES,(-1.35*S,-.02*S,-2.45*S),(1.35*S,3.25*S,1.82*S),Lens(mid((0,2.0,-1.98)),.55*S,2.),META,extra,stiff=lambda p:ss(.34*S,.17*S,L(abs(p[0])-big.c[0],p[1]-big.c[1],p[2]-big.c[2])),res=.020*S,size=2.*S,mark=mark,stripes=stripes,least=(.030*S,.06*S),most=(.16*S,.30*S))
