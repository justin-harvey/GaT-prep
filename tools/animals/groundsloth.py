"""Megatherium, the giant ground sloth: 6 m (20 ft) long and as heavy as an elephant (Hooper Virtual Natural History Museum; Manitoba Museum). He walked on the sides of his feet, had three long claws, and stood on his back legs and thick tail to reach leaves."""
from longago import *
HD=BigHead((0,1.42,-1.22),-20,1.12); EYE=Eye(HD.out((.092,.040,-.020)),.0220,yaw=-58,pitch=4,roll=2,up=.30,low=.46)
TL=[((0,1.02,.70),.330),((0,.72,.98),.230),((0,.46,1.22),.150),((0,.26,1.46),.095),((0,.16,1.68),.045)]
def torso(p):
    x,y,z=p; q=(x/.98,y,z); d=chain(q,[((0,1.18,-.56),.330),((0,1.14,-.18),.420),((0,1.12,.22),.500),((0,1.10,.50),.460)],.18); d=smin(d,ell(mir(p),(.24,1.10,-.55),(.18,.38,.25)),.10); d=smin(d,ell(mir(p),(.28,.98,.42),(.26,.48,.36)),.12); d=smin(d,flow((x/.95,y,z),[((0,1.22,-.62),.285),((0,1.33,-.88),.205),((0,1.40,-1.08),.155)]),.12); return smin(d,flow((x/.98,y,z),TL),.16)
FRONT=[((.300,1.12,-.55),.180),((.345,.80,-.52),.140),((.325,.50,-.62),.112),((.300,.24,-.70),.096),((.300,.12,-.74),.092)]
HIND=[((.290,1.00,.42),.330),((.340,.62,.26),.240),((.330,.34,.36),.165),((.330,.14,.36),.130)]
def legs(p):
    m=mir(p); a=smin(chain(m,FRONT,.06),ell(m,(.300,.085,-.79),(.090,.080,.135)),.04); b=smin(chain(m,HIND,.08),ell(m,(.335,.085,.27),(.125,.085,.250)),.06); return smax(a,.004-m[1],.02),smax(b,.004-m[1],.02)
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z); d=ell(o,(0,.0,.05),(.108,.104,.145)); d=smin(d,chain((x/1.0,y,z),[((0,-.014,-.06),.094),((0,-.028,-.20),.076),((0,-.036,-.30),.062)],.04),.05); d=smin(d,ell(m,(.055,-.070,.0),(.052,.066,.115)),.04); d=smin(d,ell(o,(0,-.088,-.255),(.044,.030,.070)),.025); d=smin(d,ell(o,(0,-.012,-.345),(.046,.036,.030)),.015); d=nostril(d,m,(.022,-.010,-.368),(.010,.011,.012),.004); return slit(EYE.carve(d*HD.k,p,1.17),x,y,z,(-.068,-.10),(-.070,-.42),.0026,.006)
EAR=HD.out((.092,.048,.110)); ears=lambda p:ear(p,EAR,(-24,2,-34),(.040,.046,.026),.7)
def fur(p):
    x,y,z=p; q=np.sin(z*61+np.sin(y*17)*1.1+x*31)*np.sin(y*9+z*7+x*5); lo=np.sin(z*37+x*47+1.2*np.sin(y*9+z*4)); return q*.0050+lo*.0040
def F(p):
    a,b=legs(p); d=smin(torso(p),a,.11); d=smin(d,b,.13); h=head(p); x,y,z=p; k=ss(.12,.45,y)*ss(.0,.10,h); d=smin(d,h,.09); s=smin(d,ell(mir(p),(.22,.66,-.05),(.24,.20,.55))+.02,.16); d=blend(d,s,.0); return smin(d+fur(p)*k,ears(p)[0],.016)
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); hd=ss(.03,.0,head(p)); st=.7*np.sin(z*61+np.sin(y*17)*1.1+x*31)*np.sin(y*9+z*7+x*5)+.4*blots(p,5,1.); P=Paint(len(v),'#a3703f'); P.on('#c08f55',ss(.0,.9,st)*.60); P.on('#7b4f2c',ss(.0,-.9,st)*.45); P.on('#cfa468',ss(1.35,1.65,y)*.5); P.on('#70482a',ss(.75,.25,y)*.55); P.on('#d9b984',hd*ss(-.05,-.16,Z)*.85); P.on('#8a5f3a',hd*ss(.03,.09,Y)*.5); P.on('#3a2a26',hd*ss(-.318,-.340,Z)*ss(-.06,-.03,Y)*.95,.5); P.on('#120c0b',ss(.003,.0,ell((abs(X),Y,Z),(.022,-.010,-.368),(.010,.011,.012)))); P.on('#4a332a',ss(.004,.001,cap((abs(X)*.35,Y,Z),(0,-.068,-.10),(0,-.070,-.42),.0026))*hd*.9); P.on('#5b4030',ss(.10,.03,y)*.7); e,q=ears(p); P.on('#8a6248',ss(.008,.0,e)*ss(.0,-.010,q[2])*.8); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.on('#5b3c26',near*.6); P.lit=np.clip(.5*near,0,1); P.g[:]=np.maximum(P.g,.05); return P
HJ=HD.out((0,-.01,.15)); g=lambda s:(lambda q:(s*q[0],q[1],q[2]))
BONES=[bone('hips',None,(0,1.08,.46),[((0,1.08,.56),(0,1.08,.28),.42)]),bone('spine','hips',(0,1.14,.10),[((0,1.12,.12),(0,1.12,-.16),.42)]),bone('chest','spine',(0,1.18,-.28),[((0,1.14,-.30),(0,1.16,-.56),.34)]),bone('neck','chest',(0,1.24,-.70),[((0,1.26,-.72),(0,1.38,-1.02),.20)]),bone('head','neck',HJ,[(HD.out((0,-.0,.08)),HD.out((0,-.03,-.30)),.10)]),bone('lidR','head',EYE.c,OFF),bone('lidL','head',(-EYE.c[0],*EYE.c[1:]),OFF)]+tailbones([q for q,_ in TL],[.28,.18,.12,.07],.74)
for s,n in((1,'R'),(-1,'L')):
    f=g(s); BONES+=[bone('ear'+n,'head',f(EAR),[(f(HD.out((.115,.080,.12))),f(HD.out((.135,.10,.12))),.03)],s,only=lambda p:ears(p)[0]<.010)]
    BONES+=[bone('upperF'+n,'chest',f((.30,1.10,-.55)),[(f((.33,1.0,-.54)),f((.345,.82,-.52)),.15)],s),bone('lowerF'+n,'upperF'+n,f((.345,.78,-.52)),[(f((.34,.74,-.54)),f((.31,.32,-.67)),.11)],s,only=lambda p:p[1]<1.05),bone('pawF'+n,'lowerF'+n,f((.30,.24,-.70)),[(f((.30,.16,-.73)),f((.30,.06,-.84)),.09)],s,only=lambda p:p[1]<.42)]
    BONES+=[bone('upperH'+n,'hips',f((.28,1.00,.42)),[(f((.31,.90,.36)),f((.34,.64,.27)),.26)],s),bone('lowerH'+n,'upperH'+n,f((.34,.60,.26)),[(f((.338,.52,.29)),f((.33,.24,.36)),.16)],s,only=lambda p:p[1]<.85),bone('footH'+n,'lowerH'+n,f((.33,.16,.37)),[(f((.33,.09,.36)),f((.335,.06,.12)),.11)],s,only=lambda p:p[1]<.34)]
META=dict(face=[0,1.42,-1.30],zoom=.62,r=1.70,mid=.95,height=1.65,headr=.95,walk=dict(stride=.95,lift=.09,pair=.22),grazes=-.50,sniff=.20,up=.20,rear=.92,sway=.5,front=dict(bones=['upperF','lowerF','pawF'],ball=[.05,-.78]),hind=dict(bones=['upperH','lowerH','footH'],ball=[.05,.30]))
def extra(names,N,hd):
    o=[]
    for s,n in((1,'R'),(-1,'L')):
        for k in(-1,0,1): x=.300+.045*k; o.append(tube([((s*x,.085,-.86),.030),((s*x,.075,-.965),.026),((s*(x-.01),.040,-1.045),.017),((s*(x-.02),.012,-1.085),.003)],'#4a3a30',names.index('pawF'+n),N,'#2a201b',seg=8,steps=7,gloss=.45))
        for k in(0,1): x=.300+.085*k; o.append(tube([((s*x,.075,.05),.030),((s*x,.060,-.03),.024),((s*x,.018,-.085),.004)],'#4a3a30',names.index('footH'+n),N,'#2a201b',seg=8,steps=6,gloss=.45))
    return o
if __name__=='__main__':
    finish('groundsloth',F,HD,EYE,paint,BONES,META,(16500,3400),((-.66,-.01,-1.72),(.66,1.85,1.78)),Lens(HD.out((0,-.02,-.10)),.28,2.2),.0145,1.5,('#4a2c18','#22130a'),'#5b3c26',extra,head=head,neckz=.13,scale=1.95)
