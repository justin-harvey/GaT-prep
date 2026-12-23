"""Both bears, from one shape. polarbear.py and blackbear.py each make one.
Polar bear: about 1.5 m at the shoulder and 2.4 m long, with a long neck and a long flat head (NOAA; San Diego Zoo Wildlife Alliance).
American black bear: about 0.9 m at the shoulder and 1.6 m long, with a shorter neck, a rounder head and bigger ears."""
from hoofed import *
def make(name,polar):
    S=1. if polar else .62; small=lambda F:lambda p:F(tuple(q/S for q in p))*S
    K=1. if polar else 1.22                                                    # a black bear's head is bigger for its body
    HD=Head((0,1.205,-1.375) if polar else (0,1.30,-1.19),-15 if polar else -20); H=lambda p:tuple(q/K for q in HD(p)); out=lambda q:HD.out(tuple(c*K for c in q))
    ez=(.0640,.050,-.112) if polar else (.0640,.044,-.098); EYE=Eye(out(ez),.0215*K,yaw=-30,pitch=6,roll=2,up=.30,low=.46)
    def torso(p):
        x,y,z=p; m=mir(p); q=(x/.93,y,z); d=chain(q,[((0,1.03,-.50),.400),((0,.985,-.05),.425),((0,1.055,.40),.445)],.16)
        d=smin(d,ell(m,(.255,1.02,-.55),(.170,.40,.25)),.09); d=smin(d,ell(m,(.245,.95,.50),(.205,.45,.32)),.10); d=smin(d,ell(p,(0,.92,-.72),(.24,.30,.22)),.12)
        n=(x/.90,y,z); return smin(d,chain(n,[((0,1.115,-.82),.310),((0,1.185,-1.10),.225)] if polar else [((0,1.13,-.80),.330),((0,1.24,-1.02),.265)],.12),.14)
    FRONT=[((.25,1.00,-.55),.215),((.262,.70,-.500),.160),((.255,.45,-.505),.128),((.250,.24,-.525),.115),((.250,.12,-.535),.112)]
    HIND=[((.235,.95,.48),.270),((.272,.60,.370),.190),((.258,.38,.500),.128),((.250,.19,.620),.098),((.250,.10,.600),.092)]
    PF,PH=-.590,.455
    def legs(p):
        m=mir(p); a=smin(chain(m,FRONT,.07),paw(m,.250,PF,.128,1.),.05); b=smin(chain(m,HIND,.08),paw(m,.250,PH,.118,1.12),.05); return a,smin(b,smax(ell(m,(.250,.075,.565),(.098,.080,.130)),.006-m[1],.02),.05)
    def head(p):
        x,y,z=H(p); m=(abs(x),y,z); o=(x,y,z); fat=1. if polar else 1.08
        d=ell(o,(0,.0,.065),(.128*fat,.118*fat,.155)); d=smin(d,ell(m,(.074,-.042,.015),(.066,.078,.105)),.05); d=smin(d,chain((x/1.12,y,z),[((0,-.012,-.085),.086),((0,-.032,-.255 if polar else -.225),.062)],.04),.055)
        d=smin(d,ell(o,(0,-.048,-.265 if polar else -.232),(.064,.052,.058)),.03); d=smin(d,ell(o,(0,-.092,-.215 if polar else -.190),(.046,.028,.078)),.025); nz=-.318 if polar else -.284
        d=smin(d,ell(o,(0,-.022,nz),(.036,.025,.020)),.010); d=nostril(d,m,(.019,-.024,nz-.016),(.0085,.0075,.012),.004); d=slit(d,x,y,z,(-.066,-.13),(-.070,-.34),.0022)
        d=smin(d,cap(m,(.046,.074,-.100),(.084,.066,-.055),.013,.012),.035); return EYE.carve(d*K,p,1.17)
    er=(.050,.050,.030) if polar else (.060,.062,.034); EB=out((.104,.072,.110) if polar else (.110,.074,.105)); ears=lambda p:ear(p,EB,(-22,6,-26),tuple(K*c for c in er),.7)
    def F0(p):
        a,b=legs(p); d=smin(torso(p),a,.09); d=smin(d,b,.10); d=smin(d,ell(p,(0,1.10,.86),(.075,.085,.10)),.06); d=smin(d,head(p),.09); x,y,z=p
        f=np.sin(y*46+z*21+np.sin(x*31)*1.3)*.0028+np.sin(z*39-y*17+x*23)*.0024; return smin(d+f*ss(.16,.40,y)*ss(-.05,.10,head(p)),ears(p)[0],.018)    # thick fur
    def paint(v,n):
        p=tuple(v.T.astype(float)/S); x,y,z=p; X,Y,Z=H(p); P=Paint(len(v),'#fbf3df' if polar else '#2a2630'); hd=ss(.03,.0,head(p)); nz=-.318 if polar else -.284
        if polar: P.on('#efdcb4',ss(.75,.45,y)*.5+ss(.35,.05,y)*.3); P.on('#ffffff',ss(1.1,1.4,y)*.7); P.on('#f4e6c6',hd*ss(-.10,-.22,Z)*.5)
        else: P.on('#3a343f',ss(1.0,1.4,y)*.5); P.on('#1f1b24',ss(.8,.3,y)*.6); sn=hd*ss(-.120,-.165,Z); P.on('#b98a5c',sn); P.on('#8a6242',sn*ss(-.005,.02,Y)*.7); P.on('#4a3a34',hd*ss(-.08,-.12,Z)*ss(-.15,-.11,Z)*.0)
        P.on('#241d22',hd*ss(.004,-.002,ell((X,Y,Z),(0,-.022,nz),(.036,.025,.020))),.45); P.on('#0c090b',ss(.003,.0,ell((abs(X),Y,Z),(.019,-.024,nz-.016),(.0085,.0075,.012)))); P.on('#3a2c2c',ss(.003,.0005,cap((abs(X)*.35,Y,Z),(0,-.066,-.13),(0,-.070,-.34),.0022))*hd)
        e,q=ears(p); k=ss(.008,.0,e); P.on('#cdb692' if polar else '#1d1920',k*ss(.0,-.010,q[2])*.8); P.on('#3a3034',ss(.018,.004,y)*.8); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.5*near+.35*k,0,1); P.g=np.maximum(P.g,.04 if polar else .16); return P
    o=lambda q:tuple(c*S for c in q); sg=lambda a,b,r:(o(a),o(b),r*S); HJ=out((0,-.02,.150))
    BONES=skeleton((o((0,1.02,.42)),*sg((0,1.02,.55),(0,1.0,.25),.36)),(o((0,1.05,.08)),*sg((0,1.0,.10),(0,.98,-.12),.38)),(o((0,1.08,-.28)),*sg((0,1.02,-.30),(0,1.02,-.60),.36)),[(o((0,1.10,-.78)),.24*S),(o(HJ),.1)],
     (o(HJ),*sg(out((0,-.02,.08)),out((0,-.04,-.26)),.10)),o(EYE.c),(o(EB),o(out((.120,.105,.115))),o(out((.135,.135,.12))),.03*S,lambda p:ears(tuple(c/S for c in p))[0]*S<.010*S),[],
     [o((.262,.78,-.50)),(o((.245,1.00,-.52)),.17*S),(o((.253,.44,-.515)),.125*S),(o((.250,.13,-.530)),.115*S),(o((.250,.05,-.62)),.12*S)],[o((.255,.80,.42)),(o((.235,.98,.46)),.24*S),(o((.270,.60,.375)),.15*S),(o((.250,.17,.625)),.10*S),(o((.250,.075,.50)),.11*S),(o((.250,.045,.42)),.10*S)],lambda p:p[2]>9)
    META=dict(face=[0,HD.at[1]*S,(HD.at[2]-.08)*S],zoom=.62 if polar else .95,r=1.28*S,mid=.88*S,height=1.48*S,walk=dict(stride=1.15*S,lift=.12*S),grazes=-.62,sniff=.30,bow=.06,rear=1.18,**LEGS)
    ew=Eye(o(EYE.c),EYE.r*S,*EYE.a,EYE.up,EYE.low,EYE.wide); F=small(F0)
    ex=lambda names,N,hd:claws(.250*S,PF*S,.128*S,'#3a3230' if polar else '#1c181c',(names.index('pawFR'),names.index('pawFL')),N,size=.42)+claws(.250*S,PH*S,.118*S,'#3a3230' if polar else '#1c181c',(names.index('pawHR'),names.index('pawHL')),N,1.12,size=.36)
    class HS:                                                                  # the head's frame at the real size
        def __call__(s,p): return tuple(c*S for c in HD(tuple(q/S for q in p)))
    finish(name,F,HS(),ew,paint,BONES,META,(12000,2600),((-.52*S,-.01*S,-1.80*S),(.52*S,1.72*S,1.08*S)),Lens(o(out((0,-.01,-.09))),.27*K*S,2.5),.0125*S,1.25*S,('#4a2f1c','#22130b') if polar else ('#8a5a30','#4a2c14'),'#5a4a42' if polar else '#241f28',ex,head=small(head),neckz=.17*K*S,wide=.2)
