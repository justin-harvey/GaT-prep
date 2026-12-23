"""Hartmann's mountain zebra. Published size: 2.1-2.6 m from nose to rump, 1.2-1.5 m at the shoulder, tail 40-55 cm (Animal Diversity Web, Smithsonian).
Narrow stripes on the neck and body, broad ones on the rump, rings down to the hooves, a white belly and a little fold under the throat."""
from hoofed import *
HD=Head((0,1.475,-1.085),-50); EYE=Eye(HD.out((.0800,.020,-.012)),.0265,yaw=-64,pitch=2,roll=8,up=.29,low=.44)
AX=(.651,-.759)                                              # which way the neck points (y, z)
def torso(p):
    x,y,z=p; m=(abs(x),y,z); q=(x/.90,y,z)
    d=chain(q,[((0,1.00,-.43),.315),((0,.985,-.12),.320),((0,1.035,.18),.300),((0,1.105,.44),.262)],.12)
    d=smin(d,ell(m,(.125,.93,-.46),(.105,.27,.17)),.07); d=smin(d,ell(p,(0,.93,-.62),(.165,.22,.155)),.09)
    d=smin(d,ell(m,(.115,1.00,.47),(.150,.31,.225)),.09); d=smin(d,ell(p,(0,1.27,-.42),(.07,.09,.20)),.09)
    n=(x/.74,y,z); d=smin(d,chain(n,[((0,1.075,-.55),.235),((0,1.27,-.775),.185),((0,1.445,-.965),.140)],.08),.09)
    return smin(d,cap(p,(0,1.235,-.955),(0,1.06,-.835),.026,.034),.05)                  # the fold under the throat
FRONT=[((.135,.86,-.44),.120),((.140,.72,-.435),.088),((.132,.60,-.455),.064),((.128,.51,-.465),.050),((.127,.452,-.470),.053),((.127,.395,-.460),.039),((.127,.27,-.458),.034),((.127,.175,-.460),.037),((.127,.135,-.464),.042),((.127,.085,-.487),.034)]
HIND=[((.120,1.02,.42),.180),((.158,.835,.320),.128),((.148,.665,.455),.083),((.138,.545,.590),.052),((.136,.475,.615),.054),((.134,.405,.600),.042),((.134,.28,.568),.036),((.134,.18,.545),.039),((.134,.140,.533),.043),((.134,.088,.505),.034)]
HF,HB=-.512,.480
def legs(p):
    m=mir(p); q=(m[0]*1.12-.0154,m[1],m[2]); a=chain(q,FRONT,.035); b=chain(q,HIND,.04); b=smin(b,cap(m,(.136,.535,.655),(.142,.72,.60),.020,.030),.04)
    return smin(a,hoof(m,.127,HF,.057,.062),.018),smin(b,hoof(m,.134,HB,.055,.060),.018)
TAIL=[((0,1.245,.640),.036),((0,1.17,.705),.030),((0,1.02,.735),.024),((0,.86,.745),.021),((0,.70,.745),.020)]
def tail(p): d=chain(p,TAIL,.03); a=np.arctan2(p[0],p[2]-.75); return smin(d,ell(p,(0,.665,.75),(.034,.185,.036))+abs(np.sin(a*4+p[1]*26))*.006,.03)
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z)
    d=ell(o,(0,-.012,.075),(.088,.092,.130)); d=smin(d,chain((x/1.06,y,z),[((0,-.030,.0),.087),((0,-.036,-.16),.066),((0,-.040,-.32),.056)],.04),.05)
    d=smin(d,ell(m,(.046,-.108,.052),(.040,.112,.120)),.045); d=smin(d,chain(m,[((.038,-.150,.0),.042),((.020,-.108,-.20),.034),((.016,-.092,-.335),.029)],.03),.035)   # jaw
    d=smin(d,ell(o,(0,-.048,-.372),(.062,.058,.062)),.035); d=smin(d,ell(o,(0,-.100,-.352),(.037,.026,.050)),.020)                                                     # muzzle, chin
    d=smin(d,ell(m,(.038,-.030,-.395),(.024,.030,.030)),.018); d=smax(d,-ell(m,(.046,-.026,-.417),(.0115,.018,.020)),.008)                                              # nostrils
    d=smax(d,-cap((abs(x)*.35,y,z),(0,-.074,-.30),(0,-.080,-.45),.0025),.007)                                                                                          # mouth
    d=smin(d,cap(m,(.060,.046,-.035),(.078,.050,.045),.017,.014),.03)                                                                                                   # the ridge over the eye
    return EYE.carve(d,p,1.17)
EAR=HD.out((.066,.052,.150))
def ears(p): return ear(p,EAR,(-20,8,-17),(.040,.108,.032))
LINE=[((0,1.592,-1.062),.50),((0,1.612,-1.000),.85),((0,1.585,-.915),1.),((0,1.515,-.810),1.),((0,1.410,-.655),.98),((0,1.342,-.510),.75),((0,1.330,-.42),.45)]; UP=[(0,.70,-.45),(0,.95,-.12),(0,.93,.25),(0,.82,.52),(0,.80,.50),(0,.85,.4),(0,.6,.3)]
def mane(p): s=p[1]*AX[0]+p[2]*AX[1]; return crest(p,LINE,UP,.085)+(abs(np.sin(s*62))**2*.006+abs(np.sin(s*27+1))*.006)*ss(1.42,1.60,p[1]-.75*(p[2]+.87)*1.0)
def F(p):
    a,b=legs(p); d=smin(torso(p),a,.06); d=smin(d,b,.06); d=smin(d,tail(p),.03); d=smin(d,head(p),.05); d=smin(d,mane(p),.012); return smin(d,ears(p)[0],.012)
def stripes(v):
    """a count that runs along the body: vertical stripes that lean back like a fan, arcs over the rump, rings on the legs, lines down the face"""
    p=tuple(np.asarray(v,np.float64).T); x,y,z=p; X,Y,Z=HD(p); ax=abs(x); wob=.09*np.sin(y*9+z*5)+.06*np.sin(y*17-z*11+x*5); f=12.5
    s=(y-1.075)*AX[0]+(z+.55)*AX[1]; h=np.clip((y-.75)/.60,0,1.1); u=(z+.30)/(.46+.32*h**1.2); t=np.where(z>-.30,-.30*f+u*6.1,z*f); w=ss(-.36,-.62,z+.35*(y-1.05)); n=-.55*f-s*13.8; q=blend(t,n,w)
    r=L((y-.52)*.66,z-.72); k=ss(.80,1.12,u); q=blend(q,-.30*f+6.1-(r-.585)*14.8,k); q=blend(q,-.30*f+6.1+.585*14.8-(y-.52)*14.5,ss(.80,.60,y)*(z>.1))
    part=blend(blend(.44,.38,w),.45,k); part=part+ss(.80,.665,y+.05*np.sin(z*30))*ss(-.36,-.28,z)*ss(.34,.24,z)*.8+ss(.10,.03,ax)*ss(.95,.85,y)*ss(-.40,-.30,z)*.8; part=blend(part,.46,ss(.72,.60,y)); q=q+wob*ss(.5,.8,y)
    b=(1.035-y)*.62-abs(z+.455)*.80; b=np.where(y<.74,.3,b); fore=z<-.22; q=np.where(fore&(b>0),(y+.45*abs(z+.455)*ss(.7,.9,y))*14.5+.5,q); W=np.where(fore,abs(b)-.013,.05)                    # the arrow on the shoulder
    bx=np.maximum(ax-.066,abs(z-.45)-.19); up=y>1.2; q=np.where(up&(bx<0),z*24,q); W=np.where(up,np.minimum(W,abs(bx)-.009),W)                                                                    # the ladder over the tail
    hd=head(p); bh=np.maximum(Z-.125,(hd-torso(p))*.55-.022); hw=(bh<0)&(hd<.05); U=L(Y+.175,np.where(Z<-.13,.50,.95)*(Z+.13))-.95*abs(X); q=np.where(hw,U*25+.2,q); part=np.where(hw,.46,part); W=np.where(hd<.05,np.minimum(W,abs(bh)-.007),W); W=np.where(hw,np.minimum(W,(L(*EYE.local(p))/EYE.r-1.60)*EYE.r),W)
    m=(mane(p)<.004)&(torso(p)>.012)&(hd>.010); q=np.where(m,n,q); part=np.where(m,.42,part); W=np.where(m,.05,W); W=np.where(ears(p)[0]<.006,-.05,W)
    tl=(z>.655)&(y<1.24)&(ax<.06)&(tail(p)<.006); q=np.where(tl,y*16,q); part=np.where(tl,.5,part); W=np.where(tl,1.225-y,W); return q,part,W
def mark(v):
    """the parts that are dark all over: nose, hooves, tail tip, ear tips, the top of the mane and the line along the back"""
    p=tuple(np.asarray(v,np.float64).T); x,y,z=p; X,Y,Z=HD(p); hd=head(p); T=torso(p); m=.058-y; big=lambda a,b,k:np.where(k,np.maximum(a,b),a)
    m=big(m,-.322-.22*np.clip(Y+.03,-.08,.08)-Z,hd<.03); m=big(m,.011-abs(x),(z>-.42)&(z<.64)&(y>1.2)); m=big(m,(T-.090)*.8,(mane(p)<.004)&(T>.012)&(hd>.010))
    e,q=ears(p); m=big(m,np.maximum(q[1]-.156,.015-abs(q[1]-.055)),e<.006); return big(m,.82-y,(z>.655)&(y<1.24)&(abs(x)<.06)&(tail(p)<.006))
def fine(a,b): return lambda v:np.where(head(tuple(v.T))<.02,a,b)                # how small the triangles get: on the face, elsewhere
def paint(v,n):
    p=tuple(v.T.astype(np.float64)); x,y,z=p; X,Y,Z=HD(p); P=Paint(len(v),'#fbf1df'); K=Paint(len(v),'#1f1718'); hd=ss(.012,.0,head(p))
    P.on('#f1d9b4',ss(1.15,1.36,y)*ss(-.6,-.3,z)*.55); P.on('#fffaf0',ss(.85,.68,y)*ss(-.4,-.3,z)*ss(.4,.3,z)); P.on('#fffaf0',hd*.5); P.on('#ecd3b0',ss(.35,.06,y)*.5)
    br=hd*ss(-.225,-.315,Z)*ss(-.075,-.02,Y); P.on('#c2946e',br*.8); K.on('#4a2f22',br*.6); K.on('#2b2122',hd*ss(-.33,-.36,Z),.45); K.on('#38302e',ss(.066,.058,y),.35)
    nz=ss(.004,.0,ell((abs(X),Y,Z),(.046,-.026,-.417),(.0115,.018,.020))); K.on('#0c0809',nz)
    e,q=ears(p); k=ss(.006,.0,e); P.on('#d9c3a6',k*ss(.004,-.006,q[2])*.8)
    g=EYE.gap(p)/EYE.r; near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near+.5*k*ss(.004,-.006,q[2]),0,1); P.ink=K.c; P.g=np.maximum(P.g,.06); P.g=np.where(mark(v)>0,K.g,P.g); return P
HEADJ=HD.out((0,-.03,.135))
BONES=skeleton(((0,1.08,.42),(0,1.05,.52),(0,1.06,.24),.24),((0,1.08,.12),(0,1.0,.14),(0,1.0,-.08),.27),((0,1.05,-.18),(0,1.0,-.20),(0,1.0,-.46),.27),
 [((0,1.10,-.56),.18),((0,1.285,-.775),.15),(HEADJ,.1)],(HEADJ,HD.out((0,-.04,.08)),HD.out((0,-.05,-.36)),.09),EYE.c,(EAR,HD.out((.09,.11,.18)),HD.out((.13,.18,.20)),.03,lambda p:ears(p)[0]<.008),
 TAIL,[(.138,.74,-.44),((.135,.90,-.43),.095),((.127,.452,-.462),.05),((.127,.135,-.464),.04),((.127,.02,-.505),.05)],
 [(.145,.90,.36),((.115,1.07,.42),.15),((.158,.835,.325),.09),((.136,.475,.612),.05),((.134,.140,.533),.042),((.134,.02,.488),.05)],lambda p:(p[2]>.63)&(p[1]<1.30))
META=dict(lid=EYE.hinge(),face=[0,1.40,-1.12],zoom=.72,kind='quad',r=1.12,mid=.92,height=1.60,eye=EYE.c[1],walk=dict(stride=1.25,lift=.13),grazes=-1.92,sniff=1.12,bow=.09,up=.24,**LEGS)
if __name__=='__main__':
    names=[b['name'] for b in BONES]; N=len(names); hd=names.index('head')
    extra=[EYE.ball(('#5a3a24','#2c1a10'),'#1a0f0a','#050303','#1c1210',hd,N,lids(names),'#2a2020','#120c0c')]+EYE.rim(F,'#171011',hd,N,wide=.22,tear=.2)
    build('zebra',[dict(F=F,tris=(12000,3000))],paint,BONES,(-.36,-.01,-1.47),(.36,1.80,.82),Lens(HD.out((0,-.03,-.14)),.27,2.3),META,extra,stiff=lambda p:ss(.16,.07,HD(p)[2])*ss(.07,.02,head(p)),res=.0105,size=1.15,mark=mark,stripes=stripes,least=(fine(.007,.012),fine(.018,.030)),most=(fine(.05,.09),fine(.09,.16)))
