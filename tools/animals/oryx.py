"""Gemsbok, the desert oryx. Published size: 1.8-1.95 m from nose to rump, 1.15-1.25 m at the shoulder, horns about 85 cm (Animal Diversity Web, Wikipedia).
Both males and females carry the long straight horns. They run straight back, in line with the face."""
from hoofed import *
HD=Head((0,1.265,-.925),-46); EYE=Eye(HD.out((.0600,.012,-.010)),.0205,yaw=-62,pitch=2,roll=6,up=.28,low=.44)
def torso(p):
    x,y,z=p; m=mir(p); q=(x/.79,y,z)
    d=chain(q,[((0,.885,-.33),.300),((0,.862,-.05),.300),((0,.888,.20),.262),((0,.965,.38),.190)],.10)
    d=smin(d,ell(m,(.112,.87,-.355),(.092,.27,.130)),.045); d=smin(d,ell(m,(.138,.675,-.305),(.058,.145,.100)),.04); d=smin(d,ell(p,(0,.80,-.47),(.145,.215,.145)),.09); d=smin(d,ell(p,(0,1.10,-.30),(.055,.095,.20)),.08)
    d=smin(d,ell(m,(.100,.90,.405),(.118,.25,.180)),.045); d=smin(d,ell(m,(.132,.76,.350),(.074,.19,.130)),.045); d=smin(d,ell(m,(.075,1.085,.33),(.045,.045,.080)),.06); n=(x/.72,y,z)
    return smin(d,chain(n,[((0,.955,-.44),.235),((0,1.085,-.62),.180),((0,1.215,-.775),.128)],.07),.09)
FRONT=[((.110,.74,-.345),.100),((.115,.60,-.345),.073),((.108,.50,-.362),.052),((.104,.405,-.372),.041),((.103,.355,-.376),.0435),((.103,.305,-.368),.031),((.103,.21,-.366),.0265),((.103,.135,-.368),.030),((.103,.105,-.372),.0345),((.103,.065,-.392),.027)]
HIND=[((.100,.89,.38),.160),((.135,.70,.300),.110),((.125,.565,.415),.070),((.113,.480,.530),.042),((.111,.415,.552),.045),((.110,.35,.538),.033),((.110,.24,.510),.0285),((.110,.145,.490),.031),((.110,.112,.480),.0345),((.110,.070,.455),.027)]
HF,HB=-.413,.433
def legs(p):
    m=mir(p); a=chain((m[0]*1.1-.0103,m[1],m[2]),FRONT,.03); b=chain((m[0]*1.1-.011,m[1],m[2]),HIND,.035); b=smin(b,cap(m,(.112,.47,.588),(.120,.62,.485),.016,.025),.035)
    return smin(a,hoof(m,.103,HF,.046,.050,split=True),.014),smin(b,hoof(m,.110,HB,.044,.048,split=True),.014)
TAIL=[((0,1.060,.555),.028),((0,1.00,.612),.022),((0,.87,.640),.018),((0,.72,.650),.017),((0,.57,.655),.017)]
def tail(p): d=chain(p,TAIL,.03); a=np.arctan2(p[0],p[2]-.655); return smin(d,ell(p,(0,.575,.658),(.036,.190,.040))+abs(np.sin(a*4+p[1]*26))*.007,.03)
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z)
    d=ell(o,(0,-.006,.055),(.068,.070,.100)); d=smin(d,chain((x/1.05,y,z),[((0,-.020,.0),.067),((0,-.026,-.13),.0505),((0,-.030,-.235),.043)],.03),.04)
    d=smin(d,ell(m,(.034,-.078,.030),(.030,.074,.086)),.035); d=smin(d,chain(m,[((.028,-.105,.0),.032),((.015,-.081,-.15),.027),((.012,-.069,-.24),.0225)],.025),.025)
    d=smin(d,ell(o,(0,-.036,-.268),(.0460,.0430,.0440)),.025); d=smin(d,ell(o,(0,-.074,-.255),(.028,.019,.036)),.015); d=smin(d,ell(m,(.026,-.024,-.288),(.017,.021,.021)),.013)
    d=smax(d,-ell(m,(.031,-.021,-.303),(.0085,.0125,.014)),.006); d=smax(d,-cap((abs(x)*.35,y,z),(0,-.056,-.21),(0,-.060,-.33),.0018),.005)
    d=smin(d,cap(m,(.046,.034,-.022),(.060,.037,.035),.012,.010),.02); d=smin(d,cap(m,(.030,.046,.050),(.032,.056,.085),.026,.024),.02)                  # brow, and the bumps under the horns
    return EYE.carve(d,p,1.17)
EAR=HD.out((.054,.022,.098))
def ears(p): return ear(p,EAR,(-18,12,-52),(.036,.090,.030))
LINE=[((0,1.350,-.800),.8),((0,1.262,-.655),1.),((0,1.200,-.500),.9),((0,1.172,-.34),.6),((0,1.150,-.16),.3)]; UP=[(0,.8,.5)]*5
def mane(p): return crest(p,LINE,UP,.016,3.2,.034,2)
def F(p):
    a,b=legs(p); d=smin(torso(p),a,.05); d=smin(d,b,.055); d=smin(d,tail(p),.03); d=smin(d,head(p),.045); d=smin(d,mane(p),.02); return smin(d,ears(p)[0],.010)
def seg2(u,v,a,b): h=np.clip(((u-a[0])*(b[0]-a[0])+(v-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2),0,1); return L(u-a[0]-h*(b[0]-a[0]),v-a[1]-h*(b[1]-a[1])),h
def mark(v):
    p=tuple(np.asarray(v,np.float64).T); x,y,z=p; ax=abs(x); X,Y,Z=HD(p); aX=abs(X); hd=head(p); T=torso(p); inh=(hd<.012)&(hd<T+.004)&(Z<.15); put=lambda m,a,k:np.where(k,np.maximum(m,a),m); m=.050-y
    d,h=seg2(Z,Y,(.075,.055),(-.150,-.095)); f=.0165+.006*h-d; f=np.where(aX<.022,-.03,f)                                                                         # through the eye to the jaw
    f=np.maximum(f,np.minimum(np.minimum(.042*ss(-.030,-.150,Z)-aX*.95,Z+.222),Y+.030)); f=np.maximum(f,.052-L(aX*1.3,(Z-.055)*1.2,(Y-.055)*.6))  # down the nose, and between the horns
    d,h=seg2(Z,Y,(-.200,.000),(-.150,-.090)); f=np.maximum(f,.017-d); d,h=seg2(Z,Y,(.105,.0),(.088,-.150)); f=np.maximum(f,.013+.004*h-d); m=put(m,f,inh)
    m=put(m,np.minimum(.019-ax,(1.17-y)*.5),(z<-.42)&(y>.60)&(y<1.17)&~inh&(z<-.50-.55*(y-.70)))                                                                  # the line down the throat
    m=put(m,.0125+.004*np.sin(z*9)-ax,(y>1.0)&(z>-.80)&(z<.56)&(T<.05))                                                                                              # the line along the back
    d,h=seg2(z,y,(.38,.745),(-.17,.600)); m=put(m,.020+.028*ss(1.,.1,h)-d*1.,(ax>.05)&(y<.90))                                                                     # along the flank
    fl=(z<-.18)&(y<.66); m=put(m,np.minimum(.565-.10*ss(-.30,-.45,z)-y+.0*z,y-.385),fl&(ax>.0)); m=put(m,np.minimum(np.minimum(y-.165,.335-y),(-.372-z)*1.2+.006),fl)
    hl=(z>.24)&(y<.80); d,h=seg2(z,y,(.375,.735),(.545,.455)); m=put(m,.056-.016*h-d,hl); lz=.538-(.35-y)*.26; m=put(m,np.minimum(np.minimum(y-.165,.345-y),(lz-z)*1.2+.004),hl&(y<.40))
    m=put(m,.80-y,(z>.60)&(ax<.07)&(y<1.02)&(tail(p)<.006)); e,q=ears(p); m=put(np.where(e<.005,-.03,m),np.maximum(q[1]-.148,np.minimum(.010-abs(abs(q[0])-.020),.10-abs(q[1]-.06))*(q[2]<0)-.03*(q[2]>=0)),e<.005); return m
def paint(v,n):
    p=tuple(v.T.astype(np.float64)); x,y,z=p; X,Y,Z=HD(p); hd=head(p); T=torso(p); P=Paint(len(v),'#c9ad92'); K=Paint(len(v),'#221a1a'); face=ss(.012,.0,hd)*(hd<T+.004)*ss(.112,.098,Z)
    P.on('#b08d70',ss(1.0,1.18,y)*.5); P.on('#d8bfa5',ss(.85,.66,y)*.5); P.on('#fdf6ea',ss(.66,.56,y-.26*np.clip(z+.05,0,.5))*ss(-.24,-.16,z)); P.on('#fdf6ea',ss(.42,.38,y)); P.on('#fdf6ea',ss(.10,.04,abs(x))*ss(.62,.56,y)*ss(-.42,-.30,z)); P.on('#fdf6ea',face)
    P.on('#e9d9c6',face*ss(-.24,-.30,Z)*.4); P.on('#ead9c2',ss(.05,.02,ears(p)[0]*8)); K.on('#38302e',ss(.056,.048,y),.35); K.on('#0e0a0a',ss(.003,.0,ell((abs(X),Y,Z),(.031,-.021,-.303),(.0085,.0125,.014))))
    e,q=ears(p); k=ss(.005,.0,e); P.on('#e2c6ae',k*ss(.004,-.006,q[2])*.8); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near+.5*k,0,1); P.g=np.maximum(P.g,.07); P.ink=K.c; P.g=np.where(mark(v)>0,K.g+.05,P.g); return P
HEADJ=HD.out((0,-.02,.105))
BONES=skeleton(((0,.92,.36),(0,.90,.42),(0,.90,.20),.21),((0,.95,.10),(0,.87,.10),(0,.87,-.05),.25),((0,.93,-.14),(0,.88,-.16),(0,.88,-.36),.25),
 [((0,.98,-.45),.17),((0,1.105,-.63),.14),(HEADJ,.1)],(HEADJ,HD.out((0,-.03,.06)),HD.out((0,-.035,-.26)),.07),EYE.c,(EAR,HD.out((.09,.05,.12)),HD.out((.15,.09,.14)),.025,lambda p:ears(p)[0]<.007),
 TAIL,[(.112,.62,-.35),((.110,.76,-.34),.08),((.103,.355,-.370),.042),((.103,.105,-.372),.034),((.103,.02,-.408),.04)],
 [(.125,.76,.32),((.095,.90,.36),.13),((.135,.70,.305),.075),((.111,.415,.550),.042),((.110,.112,.480),.034),((.110,.02,.440),.04)],lambda p:(p[2]>.545)&(p[1]<1.12))
META=dict(lid=EYE.hinge(),face=[0,1.24,-.93],zoom=.80,kind='quad',r=1.12,mid=.85,height=1.42,eye=EYE.c[1],walk=dict(stride=1.15,lift=.12),grazes=-1.80,sniff=.98,bow=.09,up=.26,**LEGS)
def fine(a,b): return lambda v:np.where(head(tuple(v.T))<.02,a,b)
if __name__=='__main__':
    names=[b['name'] for b in BONES]; N=len(names); hd=names.index('head'); horn=[(HD.out(q),r) for q,r in(((.031,.045,.066),.0215),((.036,.071,.150),.0205),((.047,.103,.330),.0170),((.060,.130,.560),.0115),((.072,.142,.760),.0060),((.079,.142,.900),.0012))]
    extra=[EYE.ball(('#a8602f','#5a2c12'),'#2a150b','#060303','#1c1210',hd,N,lids(names),'#2a2020','#120c0c')]+EYE.rim(F,'#171011',hd,N,wide=.20,tear=.2)+[tube(h,'#4b3b33',hd,N,'#231a18',rings=22,deep=.13) for h in(horn,flip(horn))]
    build('oryx',[dict(F=F,tris=(11500,2600))],paint,BONES,(-.36,-.01,-1.28),(.36,1.56,.76),Lens(HD.out((0,-.02,-.10)),.22,2.4),META,extra,stiff=lambda p:ss(.12,.05,HD(p)[2])*ss(.07,.02,head(p)),res=.0098,size=1.05,mark=mark,least=(fine(.006,.012),fine(.013,.026)),most=(fine(.05,.09),fine(.10,.16)))
