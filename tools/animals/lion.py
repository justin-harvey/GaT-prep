"""A male desert lion. Published size: 1.7-2.5 m from nose to rump, about 1.2 m at the shoulder, tail 0.6-1 m
(San Diego Zoo Wildlife Alliance). Proportions from side views, including Muybridge's walking lion of 1887."""
from sculpt import *
H=(0,.985,-.965)                                             # middle of the skull
EYE=Eye((.0590,1.017,-1.0885),.0215,yaw=-25,pitch=3,roll=12,up=.15,low=.47)
def h(p): return p[0]-H[0],p[1]-H[1],p[2]-H[2]
def torso(p):
    x,y,z=p; m=(abs(x),y,z); q=(x/.80,y,z)
    d=chain(q,[((0,.735,-.42),.272),((0,.722,-.10),.258),((0,.758,.20),.218),((0,.758,.50),.218)],.12)
    d=smin(d,ell(m,(.105,.80,-.42),(.085,.20,.135)),.07); d=smin(d,ell(p,(0,.68,-.60),(.150,.20,.15)),.09)
    d=smin(d,ell(m,(.095,.70,.53),(.105,.235,.205)),.08); d=smin(d,chain(p,[((0,.84,-.55),.20),((0,.955,-.86),.140)]),.10)
    return d
FRONT=[((.125,.74,-.45),.120),((.165,.475,-.365),.077),((.156,.190,-.420),.051),((.156,.075,-.435),.052)]
HIND=[((.105,.735,.50),.160),((.158,.455,.325),.090),((.146,.268,.668),.040),((.148,.085,.600),.044)]
TAIL=[((0,.865,.70),.052),((0,.815,.83),.037),((0,.70,.95),.030),((0,.56,1.035),.026),((0,.42,1.095),.024),((0,.29,1.14),.021)]
def legs(p):
    m=(abs(p[0]),p[1],p[2]); a=chain(m,FRONT,.045); b=chain(m,HIND,.05)
    b=smin(b,cap(m,(.150,.30,.70),(.150,.46,.52),.018,.040),.03)                      # the heel tendon
    for w,(cx,cz,r) in(('a',(.158,-.492,1.)),('b',(.150,.548,.92))):
        q=ell(m,(cx,.050,cz),(.064*r,.048,.088*r))
        for i,(dx,dz) in enumerate(((-.043,-.052),(-.016,-.082),(.015,-.082),(.042,-.052))): q=smin(q,ell(m,(cx+dx*r,.033,cz+dz*r),(.0205*r,.033,.036*r)),.010)
        q=smax(q,.004-p[1],.008)
        if w=='a': a=smin(a,q,.035)
        else: b=smin(b,q,.035)
    return a,b
def tail(p):
    d=chain(p,TAIL,.03); a=np.arctan2(p[0],p[2]-1.165); return smin(d,ell(p,(0,.205,1.165),(.044,.105,.046))+np.abs(np.sin(a*4+p[1]*22))*.007,.02)
def lips(x,z):
    """the line between the lips: a cat's gentle smile"""
    return -.0715-.0115*ss(.003,.030,abs(x))*ss(-.17,-.245,z)+.017*ss(-.190,-.098,z)
CORNER=-.098
def head(p):
    x,y,z=h(p); m=(abs(x),y,z); o=(x,y,z)
    d=ell(o,(0,.012,.015),(.118,.108,.138)); d=smin(d,ell(m,(.074,-.034,-.050),(.056,.066,.088)),.05)
    d=smin(d,cap((x/1.22,y,z),(0,.038,-.085),(0,-.004,-.243),.060,.043),.045)          # long, flat bridge of the nose
    d=smin(d,ell(m,(.034,-.046,-.222),(.044,.040,.060)),.022)                           # whisker pads
    d=smin(d,ell(o,(0,-.100,-.198),(.045,.033,.066)),.022); d=smin(d,chain(m,[((.070,-.072,-.02),.044),((.026,-.092,-.170),.034)]),.03)  # chin and jaw
    d=smin(d,cap(m,(.032,.068,-.124),(.090,.068,-.080),.0150,.0135),.034)                 # brow, low and heavy
    d=smax(d,-ell(m,(.064,.032,-.150),(.026,.015,.020)),.022)
    d=smin(d,ell(o,(0,-.003,-.279),(.031,.0155,.0125)),.016); d=smax(d,-ell(m,(.0185,-.0085,-.2985),(.0075,.0048,.012)),.004)                # nose
    d=smax(d,-cap(o,(0,-.019,-.297),(0,-.066,-.291),.0030),.006)                        # the split under the nose
    return EYE.carve(d,p,1.20)
def tongue(p): x,y,z=h(p); return ell((x,y-lips(x,z)+.010,z),(0,0,-.176),(.026,.0085,.074))
def cut(p): x,y,z=h(p); return np.maximum(y-lips(x,z),z-CORNER)                       # below zero where the lower jaw is
def palate(p): x,y,z=h(p); return ell((x,y-lips(x,z),z),(0,-.004,-.170),(.040,.024,.092))
def ears(p):
    q=turned((abs(p[0]),p[1],p[2]),(.110,1.085,-.925),yaw=-24,roll=-30); d=ell(q,(0,.022,0),(.044,.052,.026)); return smax(d,-ell(q,(0,.026,-.024),(.030,.038,.022)),.010)
def mane(p):
    """locks that fall back from the face over the neck, shoulders and chest"""
    x,y,z=p; d=ell(p,(0,.985,-.805),(.246,.246,.160)); d=smin(d,ell(p,(0,.855,-.60),(.258,.312,.240)),.10); d=smin(d,ell(p,(0,.80,-.42),(.235,.262,.205)),.09)
    d=smin(d,ell(p,(0,.66,-.640),(.195,.235,.185)),.10); d=smin(d,ell(p,(0,.800,-.850),(.135,.165,.120)),.07)
    cy=.97+.42*np.clip(z+.9,0,.6)*-1*.55; a=np.arctan2(x,y-cy); f=z*7+np.sin(a*3+z*5)*.8
    l=1-np.abs(np.sin(a*6.5+f*.55+np.sin(z*17+a*2)*.35)); s=1-np.abs(np.sin(a*13+f*1.1+1+np.sin(z*23-a*3)*.4)); k=ss(-1.02,-.88,z)
    d=d+(l**1.6*.021+s**2*.0085)*(.25+.75*k)
    edge=-.245+.05*np.abs(np.sin(a*6.5+.4))-.10*np.clip((.80-y)/.3,0,1); d=smax(d,z-edge,.05)
    return smax(d,-smin(ell(p,(0,.985,-1.075),(.121,.118,.150)),ell(p,(0,.90,-1.12),(.085,.09,.14)),.03),.022)
def body(p):
    a,b=legs(p); d=smin(torso(p),a,.07); d=smin(d,b,.075); return smin(d,tail(p),.05)
def F(p):
    d=smin(body(p),head(p),.045); d=smin(d,mane(p),.010); return smin(d,ears(p),.012)
def upper(p): return np.maximum(np.maximum(F(p),-cut(p)),-palate(p))
def lower(p):
    x,y,z=h(p); inside=ell((x,y-lips(x,z),z),(0,.004,-.170),(.034,.019,.082)); d=np.maximum(np.maximum(F(p)+.0006*ss(CORNER-.02,CORNER,z),np.maximum(y-lips(x,z),z-CORNER-.007)),-inside); return np.minimum(d,np.maximum(tongue(p),z-CORNER+.004))
def paint(v,n):
    p=tuple(v.T.astype(np.float64)); x,y,z=p; m=(abs(x),y,z); P=Paint(len(v),'#e9b066'); X,Y,Z=h(p); Hd=head(p); B=body(p); M=mane(p)
    P.on('#cf8f45',ss(.88,1.0,y)*ss(-.35,-.1,z)*.55); P.on('#f6dfb4',ss(.60,.47,y)*ss(-.35,-.1,z)*ss(.50,.30,z)*ss(.17,.08,abs(x))*.9); P.on('#f3d6a2',ss(.42,.12,y)*.55); P.on('#f6dfb4',ss(.60,.48,y)*ss(.10,.04,abs(x))*.7)
    P.on('#5b3a2a',ss(.012,.004,y)*.75)
    P.on('#4a2a1c',ss(.012,-.002,ell(p,(0,.205,1.165),(.050,.112,.052)))*ss(.33,.27,y))
    f=ss(.014,.0,Hd-np.minimum(M,B)); face=ss(.012,.0,Hd)
    P.on('#eab66c',face); P.on('#c98a4a',face*ss(.05,.09,Y)*ss(-.02,-.09,Z)*.15); P.on('#d79c55',face*ss(.030,.012,abs(X))*ss(.055,.02,Y)*ss(-.10,-.15,Z)*.45)
    P.on('#fdf1dc',face*ss(.004,-.012,ell((abs(X),Y,Z),(.034,-.050,-.225),(.045,.040,.062)))*ss(.004,-.022,Y)); P.on('#fdf1dc',face*ss(-.070,-.084,Y)*ss(-.105,-.185,Z)); P.on('#fbe6c0',face*ss(.024,.010,L(abs(X)-.066,(Y-.006)*1.1,(Z+.118)*.8))*.8)
    P.on('#f8dcae',face*ss(.016,.006,L((abs(X)-.060)*.7,Y-.066,Z+.118))*.6)
    g=EYE.gap(p)/EYE.r; near=ss(1.75,1.35,L(*EYE.local(p))/EYE.r); P.on('#a8703c',near*ss(.55,.10,g)*.55); tl=cap((abs(X),Y,Z),(.041,.026,-.136),(.031,.004,-.176),.0042,.0016); P.on('#4a2e20',face*ss(.005,.001,tl)*.8)
    P.on('#87503f',ss(.0025,-.0010,ell((X,Y,Z),(0,-.0035,-.281),(.0305,.0155,.0150))),.28); P.on('#2a1512',ss(.0035,.0005,ell((abs(X),Y,Z),(.0185,-.0085,-.2985),(.0075,.0048,.012))),.3); P.on('#4a2620',ss(.0035,.001,cap((X,Y,Z),(0,-.019,-.297),(0,-.066,-.291),.0030)))
    dy=Y-lips(X,Z); fr=ss(CORNER+.004,CORNER-.006,Z)
    q=fr*ss(-.0015,-.0040,Hd)*ss(.030,.026,np.abs(dy)); P.on('#8a383c',q,.45); P.on('#e88f8f',ss(.0016,-.0004,tongue(p))*fr*(dy<.004),.5)
    P.lit=np.clip(.92*near+.5*q,0,1)
    E=ears(p); q=turned((abs(x),y,z),(.110,1.085,-.925),yaw=-24,roll=-30); ear=ss(.006,.0,E); P.on('#dca25a',ear); P.on('#8a5a42',ear*ss(.004,-.003,ell(q,(0,.026,-.024),(.033,.041,.025)))); P.on('#4a2e22',ear*ss(.0,.014,q[2])*.8)
    k=ss(.006,-.001,M-np.minimum(np.minimum(B,Hd),E)); a=np.arctan2(x,y-.9); r=ss(-1.02,-.45,z)*.62+ss(.86,.55,y)*.5+ss(.12,.24,L(x,y-.98))*ss(-.95,-.75,z)*.15; lk=1-np.abs(np.sin(a*6.5+(z*7+np.sin(a*3+z*5)*.8)*.55+np.sin(z*17+a*2)*.35))
    P.on('#d98a3c',k); P.on('#9a4d1f',k*ss(.05,.55,r)); P.on('#54291a',k*ss(.45,1.0,r)); P.on('#3f2014',k*lk**3*.45); P.on('#e9a552',k*ss(-.93,-1.0,z)*.55)
    return P
flip=lambda q:(-q[0],q[1],q[2])
def B(n,up,at,seg,side=0,**k): return dict(name=n,up=up,at=at,seg=[(a,b,r) for a,b,r in seg],side=side,**k)
T=[t[0] for t in TAIL]
BONES=[B('hips',None,(0,.78,.45),[((0,.76,.55),(0,.76,.28),.21)]),B('spine','hips',(0,.80,.15),[((0,.75,.18),(0,.73,-.02),.22)]),B('chest','spine',(0,.80,-.15),[((0,.74,-.15),(0,.74,-.50),.25)]),
 B('neck','chest',(0,.84,-.55),[((0,.86,-.62),(0,.92,-.80),.17)]),B('head','neck',(0,.955,-.86),[((0,.98,-.93),(0,.97,-1.10),.135)]),
 B('jaw','head',(0,H[1]-.045,H[2]-.040),[((9,9,9),(9,9,9.1),.01)]),B('lid','head',(0,EYE.c[1],EYE.c[2]),[((9,9,9),(9,9,9.1),.01)])]
for s,n in((1,'R'),(-1,'L')): BONES.append(B('ear'+n,'head',(s*.098,1.055,-.925),[((s*.112,1.10,-.925),(s*.13,1.13,-.925),.03)],s,only=lambda p:ears(p)<.006))
for i in range(4): BONES.append(B(f'tail{i+1}','hips' if i==0 else f'tail{i}',T[i],[(T[i],T[i+1],.03)]+([(T[4],(0,.15,1.17),.03)] if i==3 else []),only=lambda p:p[2]>.66))
for s,n in((1,'R'),(-1,'L')):
    f=lambda q:(s*q[0],q[1],q[2]); Q=[f(t[0]) for t in FRONT]; BONES+= [B('upperF'+n,'chest',Q[0],[(f((.150,.60,-.41)),Q[1],.10)],s),B('lowerF'+n,'upperF'+n,Q[1],[(Q[1],Q[2],.062)],s),B('pawF'+n,'lowerF'+n,Q[2],[(f((.157,.13,-.43)),f((.158,.05,-.52)),.055)],s,only=lambda p:p[1]<.24)]
    Q=[f(t[0]) for t in HIND]; BONES+= [B('upperH'+n,'hips',Q[0],[(f((.12,.66,.46)),Q[1],.13)],s),B('lowerH'+n,'upperH'+n,Q[1],[(Q[1],Q[2],.065)],s),B('footH'+n,'lowerH'+n,Q[2],[(Q[2],Q[3],.043)],s,only=lambda p:p[1]<.34),B('pawH'+n,'footH'+n,Q[3],[(f((.149,.05,.59)),f((.150,.04,.50)),.045)],s,only=lambda p:p[1]<.13)]
META=dict(kind='quad',r=1.08,mid=.62,height=1.12,eye=EYE.c[1],walk=dict(stride=.78,lift=.075),grazes=-.55,roars=1,jaw=.60,
 front=dict(bones=['upperF','lowerF','pawF'],foot=[.156,.0,-.455]),hind=dict(bones=['upperH','lowerH','footH','pawH'],foot=[.148,0,.575]))
def bite(low):
    """the skin under the corner of the mouth stretches with the jaw, and both pieces agree along the seam"""
    def go(v,w,names):
        X,Y,Z=h(tuple(v.T)); dy=Y-lips(X,Z); hd=ss(.03,.0,head(tuple(v.T)))*ss(-.985,-1.03,v[:,2]); w=w*(1-hd[:,None]); w[:,names.index('head')]+=hd
        G=ss(CORNER+.055,CORNER-.030,Z)*ss(-.30,-.10,Y); side=ss(.012,-.030,dy); j=G*(side+(1-side)*ss(CORNER,CORNER-.030,Z)) if low else G*side*ss(CORNER-.030,CORNER,Z)*(Z>CORNER-.03)
        j=np.clip(j*ss(.05,.0,head(tuple(v.T))),0,1); w=w*(1-j[:,None]); w[:,names.index('jaw')]+=j; return w
    return go
if __name__=='__main__':
    names=[b['name'] for b in BONES]; N=len(names); hd,jw=names.index('head'),names.index('jaw'); at=lambda x,y,z:(H[0]+x,H[1]+y,H[2]+z)
    extra=[EYE.ball(('#e0a63a','#93601a'),'#4a280f','#120907','#33201a',hd,N,names.index('lid'),'#dba765','#4a2d20')]
    extra+=EYE.rim(F,'#3a2117',hd,N)
    for s in(1,-1):
        extra+= [cone(at(s*.0235,-.066,-.226),at(s*.0245,-.112,-.230),.0072,'#fff8ea',hd,N),cone(at(s*.0190,-.096,-.224),at(s*.0200,-.058,-.229),.0060,'#fff8ea',jw,N)]
        extra+= [cone(at(s*x,-.062,-.228),at(s*x,-.080,-.228),.0034,'#fff8ea',hd,N,seg=5) for x in(.0045,.0125)]+[cone(at(s*.031,-.058,z),at(s*.031,-.080,z),.0062,'#fff3dd',hd,N,seg=5) for z in(-.192,-.172)]
    L0=[]                                                         # the dark lower lip
    for b in np.linspace(-128,128,41)*np.pi/180:
        t0,t1=.005,.13
        for _ in range(26):
            t=(t0+t1)/2; x,z=np.sin(b)*t,-.165-np.cos(b)*t; q=np.array([[H[0]+x,H[1]+lips(x,z),H[2]+z]]); t0,t1=(t,t1) if F(tuple(q.T))[0]<0 else (t0,t)
        if z<CORNER+.004: L0.append(q[0])
    L0=np.array(L0); tp=ss(CORNER+.002,CORNER-.030,L0[:,2]-H[2])[:,None]; lw=lambda v:(lambda w:w/w.sum(1,keepdims=True))(bite(1)(v,np.eye(N,dtype=F32)[np.full(len(v),hd)],names)); extra.append(ribbon(F,L0+tp*[0,.0008,0]+(1-tp)*[0,.0004,0],L0-tp*[0,.0046,0]-(1-tp)*[0,.0004,0],'#4a2a22',lw,out=.0013))
    parts=[dict(F=upper,skin=F,tris=(11600,2300),w=bite(0)),dict(F=lower,skin=F,tris=(1500,260),w=bite(1),box=((-.12,.80,-1.30),(.12,.96,-1.02)))]
    build('lion',parts,paint,BONES,(-.34,-.01,-1.34),(.34,1.32,1.26),Lens((0,.96,-1.10),.21,3.1),META,extra,scale=1.1)
