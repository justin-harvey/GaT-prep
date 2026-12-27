"""Tyrannosaurus rex: 12 m (40 ft) long and 3.7 m (12 ft) at the hips (American Museum of Natural History). Tiny arms with two fingers, a tail held straight out, and a huge head. He can roar."""
from longago import *
HD=BigHead((0,1.93,-1.34),2,1.2); EYE=Eye(HD.out((.128,.078,-.050)),.0360,yaw=-50,pitch=4,roll=4,up=.22,low=.42)
def torso(p):
    x,y,z=p; q=(x/.86,y,z); d=chain(q,[((0,1.50,.10),.30),((0,1.46,-.22),.345),((0,1.50,-.58),.330),((0,1.60,-.84),.250)],.16); d=smin(d,ell(mir(p),(.13,1.47,.05),(.20,.30,.30)),.12)
    n=(x/.86,y,z); d=smin(d,chain(n,[((0,1.60,-.80),.245),((0,1.76,-1.02),.235),((0,1.90,-1.20),.210)],.10),.10); return smin(d,ell(p,(0,1.70,-.30),(.10,.12,.62)),.12)
TL=[((0,1.50,.25),.270),((0,1.49,.62),.200),((0,1.47,1.05),.140),((0,1.47,1.55),.088),((0,1.49,2.05),.050),((0,1.52,2.50),.022)]
def tail(p): x,y,z=p; return flow((x/.86,y,z),TL)
HIND=[((.215,1.40,.10),.250),((.265,1.16,-.06),.215),((.275,.90,-.17),.145),((.265,.72,-.03),.120),((.255,.52,.13),.078),((.250,.42,.175),.070),((.250,.28,.10),.062),((.250,.13,.02),.068)]
TOES=((-24,.24,.048),(2,.30,.054),(28,.24,.048))
def feet(m):
    d=ell(m,(.250,.075,.0),(.075,.065,.095))
    for a,l,r in TOES: t=a*np.pi/180; e=lambda k:(.250+np.sin(t)*l*k,r*(.98-.25*k),-.02-np.cos(t)*l*k); d=smin(d,smin(cap(m,e(.15),e(1.),r,r*.70),ell(m,e(.62),(r*1.05,r*.92,r*1.1)),.02),.025)
    return smax(d,.004-m[1],.01)
def legs(p): m=mir(p); return smin(chain(m,HIND,.07),feet(m),.04)
ARM=[((.200,1.36,-.80),.070),((.255,1.22,-.76),.050),((.225,1.165,-.89),.036),((.205,1.145,-.945),.030)]
def arms(p):
    m=mir(p); d=chain(m,ARM,.03)
    for s in(-1,1): d=smin(d,cap(m,(.205,1.145,-.945),(.205+.030*s,1.095,-.985),.017,.012),.012)
    return d
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z); d=ell(o,(0,.020,.015),(.160,.165,.200)); d=smin(d,ell(m,(.100,-.035,.030),(.078,.130,.150)),.05)
    d=smin(d,chain((x/.98,y,z),[((0,.020,-.10),.118),((0,.004,-.27),.098),((0,-.004,-.42),.080)],.05),.06); d=smin(d,chain((x/1.15,y,z),[((0,.105,-.10),.048),((0,.078,-.28),.042),((0,.045,-.44),.034)],.03),.05)
    d=smin(d,chain((x/1.45,y,z),[((0,-.120,.03),.078),((0,-.118,-.20),.056),((0,-.100,-.40),.046)],.05),.05); d=smin(d,ell(m,(.112,.132,-.075),(.034,.026,.062)),.03); d=smin(d,ell(m,(.030,.055,-.455),(.030,.026,.032)),.02)
    d=nostril(d,m,(.036,.058,-.478),(.011,.012,.018),.005); d=smax(d,-ell(m,(.150,-.0,-.19),(.045,.050,.075)),.05); return EYE.carve(d*HD.k,p,1.16)
def lips(x,z): return -.066+.012*np.sin(np.clip(-z-.02,0,.6)*11)*ss(.0,-.08,z)+.040*ss(-.12,.05,z)
def F0(p):
    d=smin(torso(p),tail(p),.10); d=smin(d,legs(p),.10); d=smin(d,arms(p),.05); d=smin(d,head(p),.07); r=ss(.9,1.5,p[1])*ss(.10,.03,abs(p[0])); return d+rough(p,26,.0032)*ss(.0,.05,head(p))-.010*r*(.5+.5*np.sin(p[2]*52))*ss(1.6,1.75,p[1]+.15*ss(.2,1.,p[2])+.0)
MO=Mouth(F0,HD,head,lips,.045,(-.205,(.078,.036,.215)),(0,-.075,.085))
def mark(v):
    p=tuple(np.asarray(v,float).T); x,y,z=p; w=np.sin(z*10.5+1.1*np.sin(y*7+z*2)+.5*np.sin(x*11)); hi=np.interp(z,[-1.3,-.9,-.5,.2,1.,2.5],[2.05,1.80,1.60,1.55,1.44,1.42]); return np.minimum((w-.35)*.055,(y-hi)*.6+.05*w)*ss(.0,.06,head(p)-.0)-.03*ss(.06,.0,head(p))
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); hd=ss(.03,.0,head(p)); b=blots(p,5); P=Paint(len(v),'#9c7f3e'); P.g[:]=.16; P.on('#b8954a',ss(-.1,.7,b)*.6); P.on('#6f6a34',ss(1.5,1.9,y+.04*b)*(1-hd)*.5); P.on('#e2cf98',ss(1.40,1.12,y+.05*b)*ss(.30,.12,abs(x))*(abs(z)<1.1)); P.on('#dcc792',ss(-.02,-.09,Y)*hd*.9); P.on('#5c5130',ss(.55,.12,y)*.55); P.on('#7d5a35',hd*ss(.02,.12,Y)*.55); P.on('#b0633c',hd*ss(.035,.0,ell((abs(X),Y,Z),(.112,.132,-.075),(.034,.026,.062)))*.75)
    P.on('#231a14',ss(.004,.0,ell((abs(X),Y,Z),(.036,.058,-.478),(.011,.012,.018)))); q=MO.paint(P,p,'#4a3826'); K=Paint(len(v),'#4a3d22'); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.on('#5b4526',near*.6); P.lit=np.clip(.5*near+.6*q,0,1); K.g[:]=.16; P.ink=K.c; return P
HJ=HD.out((0,-.02,.17)); g=lambda s:(lambda q:(s*q[0],q[1],q[2]))
BONES=[bone('hips',None,(0,1.50,.12),[((0,1.50,.22),(0,1.48,-.05),.28)]),bone('spine','hips',(0,1.50,-.18),[((0,1.47,-.18),(0,1.48,-.40),.32)]),bone('chest','spine',(0,1.52,-.48),[((0,1.50,-.50),(0,1.55,-.74),.29)]),bone('neck','chest',(0,1.64,-.86),[((0,1.66,-.88),(0,1.76,-1.02),.21)]),bone('neck2','neck',(0,1.77,-1.03),[((0,1.78,-1.04),(0,1.88,-1.17),.19)]),bone('head','neck2',HJ,[(HD.out((0,.0,.08)),HD.out((0,-.01,-.36)),.13)]),bone('lidR','head',EYE.c,OFF),bone('lidL','head',(-EYE.c[0],*EYE.c[1:]),OFF),MO.bone()]+tailbones([q for q,_ in TL],[.22,.16,.11,.07,.04],.40)
for s,n in((1,'R'),(-1,'L')):
    f=g(s); BONES+=[bone('arm'+n,'chest',f(ARM[0][0]),[(f((.235,1.28,-.78)),f(ARM[1][0]),.05)],s,only=lambda p:(p[1]<1.36)&(p[2]<-.64)),bone('hand'+n,'arm'+n,f(ARM[1][0]),[(f((.24,1.19,-.83)),f(ARM[3][0]),.04)],s,only=lambda p:(p[1]<1.30)&(p[2]<-.70))]
    BONES+=[bone('upperH'+n,'hips',f((.215,1.42,.08)),[(f((.25,1.25,.02)),f((.275,.92,-.16)),.19)],s),bone('lowerH'+n,'upperH'+n,f((.275,.90,-.15)),[(f((.272,.86,-.12)),f((.255,.48,.15)),.10)],s,only=lambda p:p[1]<1.12),bone('footH'+n,'lowerH'+n,f((.250,.43,.165)),[(f((.250,.38,.15)),f((.250,.16,.03)),.065)],s,only=lambda p:p[1]<.62),bone('pawH'+n,'footH'+n,f((.250,.11,.0)),[(f((.250,.05,-.06)),f((.250,.05,-.22)),.06)],s,only=lambda p:p[1]<.24)]
META=dict(face=[0,1.95,-1.50],zoom=.62,r=2.1,mid=1.35,height=1.95,walk=dict(stride=1.5,lift=.20),grazes=-.30,sniff=.05,up=.30,gape=1,jaw=.60,sway=.75,turn=.7,nod=.02,hind=dict(bones=['upperH','lowerH','footH','pawH']))
def extra(names,N,hd):
    o=[]; jw=names.index('jaw'); W=lambda z:np.interp(z,[-.48,-.42,-.28,-.10,.0],[.040,.066,.088,.108,.118])
    for s in(1,-1):
        for i,z in enumerate(np.linspace(-.455,-.045,12)):
            x=W(z)*.80; y=lips(x,z); l=.046 if i%3 else .058; o.append(cone(HD.out((s*x,y+.022,z)),HD.out((s*x*.97,y-l,z+.012)),.0125,'#f6ecd0',hd,N,seg=5)); 
            if i<10: o.append(cone(HD.out((s*x*.84,y-.030,z+.014)),HD.out((s*x*.86,y+.022,z+.018)),.0105,'#f3e8c8',jw,N,seg=5))
        for a,l,r in TOES: t=a*np.pi/180; o.append(cone((s*(.250+np.sin(t)*l*1.02),r*.80,-.02-np.cos(t)*l*1.05),(s*(.250+np.sin(t)*(l+.115)),.004,-.02-np.cos(t)*(l+.115)),r*.52,'#2b2320',names.index('pawH'+('R' if s>0 else 'L')),N,seg=7))
        for k in(-1,1): o.append(cone((s*(.205+.030*k),1.098,-.982),(s*(.205+.034*k),1.045,-1.012),.0095,'#2b2320',names.index('hand'+('R' if s>0 else 'L')),N,seg=5))
    return o
if __name__=='__main__':
    c=HD.out((0,-.10,-.19)); finish('trex',F0,HD,EYE,paint,BONES,META,None,((-.62,-.01,-1.95),(.62,2.25,2.62)),Lens(HD.out((0,.0,-.12)),.36,1.7),.0165,1.7,('#d8a52e','#7a4a12'),'#5b4526',extra,parts=[dict(F=MO.upper,skin=F0,tris=(17500,3300),w=MO.bite(0)),dict(F=MO.lower,skin=F0,tris=(2300,420),w=MO.bite(1),box=((-.24,c[1]-.20,c[2]-.38),(.24,c[1]+.16,c[2]+.36)))],head=head,neckz=.14,mark=mark,least=(.014,.03),most=(.12,.22),scale=2.45)
