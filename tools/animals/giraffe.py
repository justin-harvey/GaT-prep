"""Angolan giraffe, a full-grown bull. Published size: 3.1-3.5 m at the shoulder and 4.9-5.3 m to the top of the head (San Diego Zoo Wildlife Alliance).
Sculpted at 4.3 m, the size of a cow, then made 1.22 times as big.
Big patches with thin pale lines between them. They get small on the legs and fade out toward the hooves."""
from hoofed import *
HD=Head((0,4.00,-1.505),-38); EYE=Eye(HD.out((.0860,.004,.0)),.0300,yaw=-62,pitch=0,roll=2,up=.28,low=.42)
def torso(p):
    x,y,z=p; m=mir(p); q=(x/.80,y,z)
    d=chain(q,[((0,2.07,-.34),.500),((0,1.955,.0),.465),((0,1.900,.30),.400),((0,1.870,.52),.340)],.18)
    d=smin(d,ell(p,(0,2.50,-.37),(.12,.27,.27)),.16); d=smin(d,ell(p,(0,1.97,-.56),(.215,.36,.20)),.14); d=smin(d,ell(m,(.195,1.98,-.42),(.130,.44,.21)),.11); d=smin(d,ell(m,(.165,1.80,.50),(.170,.42,.29)),.12)
    n=(x/.80,y,z); return smin(d,chain(n,[((0,2.40,-.50),.330),((0,2.93,-.80),.205),((0,3.45,-1.10),.150),((0,3.85,-1.355),.122)],.12),.13)
FRONT=[((.200,1.80,-.42),.170),((.200,1.52,-.41),.115),((.186,1.22,-.425),.078),((.178,.99,-.437),.064),((.176,.92,-.442),.069),((.176,.83,-.430),.050),((.176,.55,-.430),.043),((.176,.28,-.430),.048),((.176,.205,-.437),.055),((.176,.13,-.465),.045)]
HIND=[((.170,1.78,.45),.250),((.200,1.42,.355),.165),((.186,1.14,.500),.103),((.171,.95,.645),.066),((.168,.86,.680),.070),((.167,.75,.660),.051),((.166,.50,.610),.044),((.166,.28,.575),.048),((.166,.205,.560),.055),((.166,.13,.522),.045)]
HF,HB=-.500,.487
def legs(p):
    m=mir(p); a=chain((m[0]*1.1-.0176,m[1],m[2]),FRONT,.05); b=chain((m[0]*1.1-.0166,m[1],m[2]),HIND,.06); b=smin(b,cap(m,(.170,.94,.735),(.182,1.22,.585),.024,.040),.06)
    return smin(a,hoof(m,.176,HF,.078,.095,split=True),.024),smin(b,hoof(m,.166,HB,.076,.092,split=True),.024)
TAIL=[((0,2.03,.765),.045),((0,1.88,.860),.032),((0,1.60,.895),.024),((0,1.32,.905),.022),((0,1.06,.91),.022)]
def tail(p): d=chain(p,TAIL,.05); a=np.arctan2(p[0],p[2]-.91); return smin(d,ell(p,(0,1.06,.912),(.050,.300,.054))+abs(np.sin(a*4+p[1]*14))*.010,.04)
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z)
    d=ell(o,(0,-.012,.085),(.094,.092,.155)); d=smin(d,chain((x/1.08,y,z),[((0,-.024,.0),.090),((0,-.020,-.16),.068),((0,-.014,-.30),.055)],.05),.05)
    d=smin(d,ell(m,(.046,-.100,.040),(.040,.085,.130)),.05); d=smin(d,chain(m,[((.036,-.132,.0),.040),((.020,-.092,-.18),.035),((.016,-.068,-.31),.030)],.035),.035)
    d=smin(d,ell(o,(0,-.022,-.352),(.060,.052,.066)),.035); d=smin(d,ell(o,(0,-.046,-.388),(.046,.034,.040)),.025); d=smin(d,ell(o,(0,-.088,-.336),(.036,.025,.048)),.02); d=smin(d,ell(o,(0,.060,-.035),(.042,.036,.075)),.05)
    d=smin(d,ell(m,(.036,.004,-.368),(.021,.020,.034)),.016); d=smax(d,-ell(m,(.047,.004,-.380),(.0095,.011,.022)),.007); d=smax(d,-cap((abs(x)*.35,y,z),(0,-.068,-.27),(0,-.072,-.46),.0025),.007)
    u=(.788,.616); d=smin(d,cap(m,(.040,.048,.085),(.052,.048+u[0]*.150,.085+u[1]*.150),.033,.0225),.025); d=smin(d,ell(m,(.052,.048+u[0]*.158,.085+u[1]*.158),(.026,.026,.026)),.012)                # the furry knobs
    d=smin(d,cap(m,(.066,.044,-.035),(.086,.050,.045),.019,.016),.03); return EYE.carve(d,p,1.17)
EAR=HD.out((.080,.010,.178))
def ears(p): return ear(p,EAR,(-22,10,-52),(.046,.108,.040))
LINE=[((0,3.985,-1.300),.8),((0,3.835,-1.225),1.),((0,3.530,-.970),1.),((0,3.045,-.635),1.),((0,2.76,-.42),.8)]; UP=[(0,.55,.8)]*5
def mane(p): s=p[1]*.85-p[2]*.53; return crest(p,LINE,UP,.040,3.,.055,3)+abs(np.sin(s*46))*.006
def F(p):
    a,b=legs(p); d=smin(torso(p),a,.10); d=smin(d,b,.10); d=smin(d,tail(p),.05); d=smin(d,head(p),.06); d=smin(d,mane(p),.015); return smin(d,ears(p)[0],.014)
def gapsize(p):
    """how far apart the middles of the patches are"""
    x,y,z=p; g=.215+0*y; g=np.where(y>2.6,.225-.075*ss(2.7,3.8,y),g); g=np.where(z>.35,.165,g); g=np.where(y<1.65,.165-.085*ss(1.65,.9,y),g); g=np.where(HD(p)[2]<.16,np.where(y>3.7,.080,g),g); return g
def scatter():
    """patch middles spread evenly over the skin, the same every time"""
    R=np.random.RandomState(7); q=np.stack([R.uniform(-.45,.45,90000),R.uniform(.55,4.15,90000),R.uniform(-1.95,.95,90000)],1); d=F(tuple(q.T)); q=q[abs(d)<.10]
    for _ in range(4): q=q-grad(F,q)*F(tuple(q.T))[:,None]
    q=q[(abs(F(tuple(q.T)))<.005)&(tail(tuple(q.T))>.02)&(ears(tuple(q.T))[0]>.02)]; g=gapsize(tuple(q.T)); out=np.zeros((0,3)); G=np.zeros(0)
    for a,s in zip(q,g):
        if len(out)==0 or (np.linalg.norm(out-a,axis=1)>np.minimum(G,s)*.93).all(): out=np.vstack([out,a]); G=np.append(G,s)
    return out,G
from scipy.spatial import cKDTree
C,G=scatter(); TREE=cKDTree(C); HUE=np.random.RandomState(3).rand(len(C))
def patches(v):
    """how far inside a patch a point is, and which patch"""
    x,y,z=v.T; w=np.stack([x+.010*np.sin(y*31+z*17),y+.012*np.sin(z*37+x*13),z+.012*np.sin(y*29-x*19)],1); d,i=TREE.query(w,k=7); a=C[i[:,0]]; e=[]
    for k in range(1,7): b=C[i[:,k]]; e.append((d[:,k]**2-d[:,0]**2)/(2*np.linalg.norm(b-a,axis=1)+1e-9))
    e=np.stack(e,1); t=.012; return -t*np.log(np.exp(-e/t).sum(1)),i[:,0]
def mark(v):
    v=np.asarray(v,np.float64); p=tuple(v.T); x,y,z=p; ax=abs(x); X,Y,Z=HD(p); hd=head(p); T=torso(p); big=lambda a,b,k:np.where(k,np.maximum(a,b),a); m,_=patches(v); inh=(hd<.02)&(Z<.17)&(y>3.6)
    line=.017+.004*ss(2.6,3.,y)-.004*ss(1.6,1.2,y); m=m-line-.6*ss(.98,.40,y)**1.6-.05*ss(.12,.03,ax)*ss(1.62,1.50,y)*(abs(z)<.45)-.06*ss(1.62,1.47,y)*ss(-.30,-.2,z)*ss(.28,.18,z)
    m=np.where(inh,-.03,m); m=np.where((tail(p)<.004)&(z>.80)&(y<1.98),-.03,m); m=big(m,1.27-y,(tail(p)<.006)&(z>.82)&(y<1.6))
    m=big(np.where((mane(p)<.004)&(T>.004)&(hd>.006),-.03,m),np.minimum(T-.008,hd-.008),(mane(p)<.004)&(T>.0)&(z<-.3)); m=big(m,.088-y,y<.2); k=L(abs(X)-.052,Y-(.048+.788*.158),Z-(.085+.616*.158)); m=big(np.where((Y>.085)&(Z>.08)&inh|(k<.06),-.03,m),.034-k,k<.07)
    e,q=ears(p); m=np.where(e<.006,-.03,m); return m
def paint(v,n):
    p=tuple(v.T.astype(np.float64)); x,y,z=p; X,Y,Z=HD(p); hd=head(p); T=torso(p); P=Paint(len(v),'#f3dfb6'); _,i=patches(np.asarray(v,np.float64)); face=ss(.02,.0,hd)*ss(.20,.14,Z)*(y>3.6)
    P.on('#fbf0d8',ss(1.75,1.5,y)*.7); P.on('#e9cd9b',ss(2.2,2.7,y)*ss(3.4,2.9,y)*.4); P.on('#efd9b4',ss(.9,.5,y)*.6); P.on('#e6cfae',face*.6); P.on('#b9834f',face*ss(.030,.055,Y+.18*np.clip(-.05-Z,0,1)-.55*np.clip(abs(X)-.04,0,1))*ss(.20,.10,Z)*.85); P.on('#a87b56',face*ss(-.26,-.36,Z)*.7); P.on('#fbf3e2',face*ss(1.75,1.4,L(*EYE.local(p))/EYE.r)*.7)
    P.on('#c48a55',face*ss(.055,.075,Y)*ss(.07,.09,Z)*.8)
    K=Paint(len(v),'#b0723c'); h=HUE[i]; K.on('#8f5529',ss(.4,1.,h)*.7); K.on('#c98a4c',ss(.45,.0,h)*.55); K.on('#7d4a26',ss(2.1,2.5,y)*ss(-.5,.0,z)*.25); K.on('#a5764c',face*.7); black=((tail(p)<.01)&(z>.80)&(y<1.5))|((Y>.12)&(Z>.12)&(y>3.6)&(hd<.02)); K.on('#8d4a26',((mane(p)<.006)&(T>.004)&(z<-.3))*1.); K.on('#1d1512',black*1.); K.on('#4a3a30',ss(.095,.085,y),.3)
    P.on('#6b4a36',ss(.004,.0,ell((abs(X),Y,Z),(.047,.004,-.380),(.0095,.011,.022)))); e,q=ears(p); k=ss(.006,.0,e); P.on('#f6ead2',k); P.on('#8a6a52',k*ss(.0,-.018,q[2]-0)*ss(.02,.008,abs(q[0]))*ss(.03,.06,q[1])*.7)
    near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near+.5*k,0,1); P.ink=K.c; P.g=np.maximum(P.g,.05); return P
HEADJ=HD.out((0,-.03,.150))
BONES=skeleton(((0,1.95,.45),(0,1.88,.55),(0,1.90,.25),.33),((0,2.08,.12),(0,1.95,.12),(0,1.98,-.08),.38),((0,2.20,-.18),(0,2.06,-.20),(0,2.08,-.40),.40),
 [((0,2.45,-.52),.24),((0,2.95,-.81),.17),((0,3.42,-1.085),.13),(HEADJ,.1)],(HEADJ,HD.out((0,-.03,.10)),HD.out((0,-.03,-.36)),.09),EYE.c,(EAR,HD.out((.13,.05,.20)),HD.out((.21,.11,.23)),.03,lambda p:ears(p)[0]<.008),
 TAIL,[(.200,1.55,-.41),((.195,1.80,-.41),.13),((.176,.92,-.436),.066),((.176,.205,-.437),.054),((.176,.03,-.490),.07)],
 [(.195,1.55,.40),((.165,1.82,.45),.20),((.200,1.42,.360),.11),((.168,.86,.676),.066),((.166,.205,.560),.054),((.166,.03,.495),.07)],lambda p:(p[2]>.76)&(p[1]<2.10))
META=dict(lid=EYE.hinge(),face=[0,3.99,-1.55],zoom=1.05,kind='quad',r=2.25,mid=2.25,height=4.30,eye=EYE.c[1],walk=dict(stride=2.3,lift=.24,pair=.10),grazes=-.62,sniff=.10,up=.22,nod=.07,**LEGS)
def fine(a,b): return lambda v:np.where(head(tuple(v.T))<.02,a,b)
if __name__=='__main__':
    names=[b['name'] for b in BONES]; N=len(names); hd=names.index('head'); print(len(C),'patches')
    extra=[EYE.ball(('#4a2d1a','#24130a'),'#170d08','#050303','#1c1210',hd,N,lids(names),'#8a6443','#1a100c')]+EYE.rim(F,'#1a100d',hd,N,wide=.24,tear=.25)
    build('giraffe',[dict(F=F,tris=(11500,2600))],paint,BONES,(-.50,-.01,-1.98),(.50,4.42,1.05),Lens(HD.out((0,-.02,-.12)),.30,3.),META,extra,stiff=lambda p:ss(.18,.08,HD(p)[2])*ss(.07,.02,head(p)),res=.019,size=1.8,scale=1.22,mark=mark,least=(fine(.016,.044),fine(.03,.07)),most=(fine(.06,.14),fine(.12,.24)))
