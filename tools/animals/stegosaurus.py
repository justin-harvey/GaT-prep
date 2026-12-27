"""Stegosaurus: 6.5 m (21 ft) long here. The best skeleton, "Sophie" in London, was a youngster 5.6 m long and 2.9 m tall (Natural History Museum). Seventeen or more plates in two uneven rows, and four long spikes on the tail."""
from longago import *
HD=Head((0,.66,-1.42),-12); EYE=Eye(HD.out((.060,.030,-.050)),.0195,yaw=-64,pitch=4,roll=2,up=.28,low=.44)
BACK=[(-1.36,.70),(-1.10,.86),(-.75,1.10),(-.35,1.42),(.05,1.62),(.35,1.60),(.70,1.36),(1.05,1.12),(1.45,.98),(1.80,.95)]
def torso(p):
    x,y,z=p; q=(x/.80,y,z); d=chain(q,[((0,.80,-.62),.265),((0,1.00,-.25),.400),((0,1.12,.14),.470),((0,1.16,.42),.385)],.16); d=smin(d,ell(mir(p),(.18,.76,-.52),(.15,.27,.21)),.10); d=smin(d,ell(mir(p),(.17,1.06,.32),(.20,.40,.30)),.12); return smin(d,chain((x/.9,y,z),[((0,.80,-.70),.215),((0,.74,-.98),.140),((0,.69,-1.24),.100)],.1),.10)
TL=[((0,1.16,.55),.300),((0,1.00,.90),.200),((0,.90,1.25),.130),((0,.86,1.58),.080),((0,.85,1.86),.045),((0,.86,2.02),.018)]
FRONT=[((.215,.74,-.52),.145),((.270,.52,-.44),.098),((.250,.34,-.50),.074),((.245,.18,-.52),.066),((.245,.09,-.53),.076)]
HIND=[((.205,1.06,.30),.235),((.245,.78,.20),.165),((.235,.54,.28),.108),((.230,.30,.38),.078),((.230,.12,.35),.086)]
FT=dict(toes=((-.6,.74),(0,.98),(.6,.74)),nail=.32)
def legs(p): m=mir(p); return smin(chain(m,FRONT,.05),foot(m,.245,-.550,.092,.11,**FT),.03),smin(chain(m,HIND,.06),foot(m,.230,.330,.104,.12,**FT),.03)
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z); d=ell(o,(0,.0,.03),(.072,.074,.115)); d=smin(d,chain((x/.95,y,z),[((0,-.006,-.06),.062),((0,-.018,-.17),.046),((0,-.030,-.235),.030)],.03),.03); d=smin(d,ell(m,(.036,-.040,.0),(.030,.038,.080)),.02); d=smin(d,ell(m,(.050,.052,-.045),(.014,.008,.030)),.018); d=nostril(d,m,(.021,.000,-.226),(.0045,.0050,.008),.003); d=slit(d,x,y,z,(-.040,-.06),(-.043,-.30),.0018,.005); return EYE.carve(d,p,1.18)
def F(p): a,b=legs(p); d=smin(torso(p),flow((p[0]/.86,p[1],p[2]),TL),.12); d=smin(d,a,.08); d=smin(d,b,.10); h=head(p); r=ell((p[0],p[1]-np.interp(p[2],[-1.3,-.9],[.62,.66]),p[2]),(0,0,-1.05),(.07,.06,.24)); d=smin(d,r,.05); return smin(d+rough(p,26,.0036)*ss(.0,.05,h),h,.05)
def mark(v): p=tuple(np.asarray(v,float).T); x,y,z=p; top=np.interp(z,[a for a,_ in BACK],[b for _,b in BACK]); w=blots(p,8.5,2.); return np.minimum((w-.22)*.06,np.minimum((y-top+.42)*.4,(z+.95)*.5))*ss(.0,.05,head(p))-.03*ss(.05,.0,head(p))
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); hd=ss(.03,.0,head(p)); b=blots(p,5,3.); P=Paint(len(v),'#8c9a5c'); P.g[:]=.15; P.on('#a3b06c',ss(-.1,.7,b)*.6); P.on('#667347',ss(1.05,1.5,y+.05*b)*.6); P.on('#e0d7a4',ss(.78,.58,y+.05*b)*ss(.28,.10,abs(x))*(1-hd)); P.on('#626b47',ss(.38,.05,y)*.6); P.on('#c9bd84',hd*ss(.0,-.05,Y)*.6); P.on('#5a5038',hd*ss(-.19,-.225,Z)*.85,.35)
    nl=np.where(z<-.1,nails(mir(p),.245,-.550,.092,**FT),nails(mir(p),.230,.330,.104,**FT)); P.on('#cfc49a',ss(.012,-.002,nl)*ss(.006,.02,y),.3); P.on('#1f1a15',ss(.003,.0,ell((abs(X),Y,Z),(.021,.000,-.226),(.0045,.0050,.008)))); K=Paint(len(v),'#5d6a3c'); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.on('#5e6440',near*.6); P.lit=np.clip(.5*near,0,1); K.g[:]=.15; P.ink=K.c; return P
HJ=HD.out((0,-.01,.10))
BONES=skeleton(((0,1.16,.36),(0,1.12,.46),(0,1.12,.20),.36),((0,1.12,.02),(0,1.06,.02),(0,1.0,-.18),.40),((0,.98,-.32),(0,.92,-.34),(0,.82,-.58),.28),[((0,.80,-.74),.17),((0,.74,-1.00),.12),(HJ,.1)],(HJ,HD.out((0,.0,.04)),HD.out((0,-.02,-.18)),.06),EYE.c,None,TL,
 [(.22,.70,-.50),((.21,.76,-.50),.13),((.268,.50,-.44),.085),((.246,.17,-.52),.07),((.245,.05,-.58),.07)],[(.22,1.0,.30),((.21,1.08,.32),.22),((.245,.74,.205),.14),((.232,.36,.36),.085),((.230,.13,.35),.08),((.230,.05,.29),.08)],lambda p:(p[2]>.70)&(p[1]<1.5))
META=dict(face=[0,.68,-1.50],zoom=.36,r=1.80,mid=.92,height=1.70,headr=.62,walk=dict(stride=1.0,lift=.09,pair=.22),grazes=-.42,sniff=-.05,up=.30,sway=1.5,turn=.8,nod=.02,**LEGS)
def extra(names,N,hd):
    o=[]; ix=names.index; rows=[(-1.30,ix('head')),(-1.05,ix('neck2')),(-.82,ix('neck')),(-.50,ix('chest')),(.0,ix('spine')),(.42,ix('hips')),(.80,ix('tail1')),(1.10,ix('tail2')),(1.45,ix('tail3')),(1.75,ix('tail4')),(1.95,ix('tail5'))]
    zs=[-1.20,-1.08,-.95,-.81,-.67,-.52,-.36,-.19,-.01,.19,.41,.64,.86,1.07,1.26,1.43,1.57]; hs=[.09,.12,.155,.195,.245,.305,.375,.45,.53,.59,.57,.47,.37,.28,.205,.15,.11]
    for i,(z,h) in enumerate(zip(zs,hs)):
        s=1 if i%2 else -1; y=np.interp(z,[a for a,_ in BACK],[b for _,b in BACK]); b=np.interp(z+.05,[a for a,_ in BACK],[b for _,b in BACK])-np.interp(z-.05,[a for a,_ in BACK],[b for _,b in BACK]); al=np.array([0,b/.1,1.]); al/=np.linalg.norm(al); up=np.array([s*.22,al[2],-al[1]*.55]); pt=np.array([[s*.062,y,z]]); pt=settle(F,pt)[0]-up*.045
        w=.33*h+.035; o.append(plate(pt,up,al,[(-w*.55,0),(-w*.85,h*.20),(-w*.98,h*.42),(-w*.78,h*.66),(-w*.30,h*.92),(0,h*1.0),(w*.30,h*.90),(w*.72,h*.66),(w*.98,h*.44),(w*.88,h*.20),(w*.55,0)],.016+.018*h,('#8a7a48','#c4623a'),weights(np.array([z]),rows,N)[0]))
    t4,t5=ix('tail4'),ix('tail5')
    for s in(1,-1):
        for z,b,y in((1.60,t4,.885),(1.78,t5,.880)): o.append(tube([((s*.045,y,z),.030),((s*.17,y+.075,z+.10),.025),((s*.28,y+.135,z+.23),.015),((s*.355,y+.165,z+.36),.003)],'#d8cba2',b,N,'#5a4c38',seg=9,steps=8,gloss=.4))
    return o
if __name__=='__main__':
    finish('stegosaurus',F,HD,EYE,paint,BONES,META,(15500,3200),((-.52,-.01,-1.72),(.52,1.66,2.08)),Lens(HD.out((0,.0,-.06)),.20,2.3),.0150,1.4,('#a8742a','#5a3614'),'#5e6440',extra,head=head,neckz=.07,mark=mark,least=(.012,.03),most=(.11,.20),scale=1.75)
