"""The humpback whale: 15 m long here, a big one (most are 13-15 m, the record is about 18), with front flippers a third as long as his body, bumps on his head and long pleats under his chin (NOAA Fisheries)."""
from swimmer import *
PROF=[(-1.0,-.030,.020,.016),(-.985,-.030,.055,.034),(-.92,-.030,.098,.062),(-.80,-.030,.130,.096),(-.62,-.026,.155,.136),(-.42,-.020,.176,.176),(-.18,-.006,.180,.190),(.08,.004,.152,.168),(.32,.012,.108,.128),(.54,.020,.066,.092),(.74,.022,.034,.060),(.88,.022,.020,.036),(.985,.022,.013,.015)]
jawline,gap=curved(lambda z:np.interp(z,[-1,-.85,-.70,-.58,-.50],[-.030,-.020,-.022,-.050,-.085]))
def pleat(p): x,y,z=p; return np.arctan2(abs(x),-(y+.02))*13+.4*z
def low(p): x,y,z=p; e=np.interp(z,[-1,-.5,-.2,.05],[-.045,-.075,-.055,-.12]); return e-y
def shape(d,p):
    x,y,z=p; m=ss(.0,.03,low(p))*ss(.10,-.05,z)*ss(-.99,-.93,z); d=d+.0030*m*np.cos(pleat(p)*2*np.pi); return d
# ---------- The mouth: the lower jaw is a scoop of its own, and it swings down from a hinge under the eye like a trap door ----------
# Nothing stretches at the sides. Only the throat under the jaw is one skin with the belly. Bristles of baleen hang from the top.
HINGE=-.50; BODY=rows(PROF)
def tongue(p): x,y,z=p; return ell((x,y-jawline(z),z),(0,-.064,-.700),(.062,.040,.155))
def lumps(d,p):
    for c in SPOTS: d=smin(d,L(abs(p[0])-c[0],p[1]-c[1],p[2]-c[2])-.0095,.012)
    return d
def cut(d,p):
    """the body without its lower jaw, with a hollow roof between the bristles"""
    x,y,z=p; d=smax(d,-np.maximum(gap(p),z-HINGE),.002); roof=smax(BODY(p)+.030,np.maximum(y-jawline(z)-.036*ss(-.985,-.90,z),z-HINGE+.02),.012); d=smax(d,-roof,.006); hall=smax(BODY(p)+.018,np.maximum(y-jawline(np.minimum(z,HINGE))+.006,np.maximum(z-HINGE-.13,HINGE-.03-z)),.010); return smax(d,-hall,.004)
def scoop(p):
    x,y,z=p; back=ss(HINGE+.001,HINGE+.012,z); d=shape(lumps(BODY(p)-.007*ss(HINGE,-.66,z)*ss(-.99,-.93,z),p),p)+.008*back
    d=smax(d,np.maximum(gap(p)+.0015+.05*back,z-HINGE-.045),.007); bowl=smax(BODY(p)+.022,np.maximum(y-jawline(z)-.02,z-HINGE-.10),.014); d=smax(d,-bowl,.008); return smin(d,np.maximum(tongue(p),z-HINGE+.01),.008)
def weigh(v,w,names):
    x,y,z=v.T; deep=ss(.030,.085,jawline(np.minimum(z,HINGE))-y); j=ss(HINGE+.24,HINGE,z)*deep*ss(.24,.19,abs(x))*(z>HINGE-.004)
    t=ss(.12,-.10,z)*ss(HINGE+.01,HINGE+.12,z)*ss(.075,.13,-y)*ss(.165,.10,abs(x))*(1-j)
    for n,k in(('jaw',j),('throat',t)): w=w*(1-k[:,None]); w[:,names.index(n)]+=k
    return w
def onjaw(v,w,names): return np.eye(len(names),dtype=F32)[np.full(len(v),names.index('jaw'))]
def bristles(names,N,F):
    """two curtains of baleen, striped, fixed to the upper jaw"""
    V=[];C=[];T=[];Nn=[]; hd=names.index('baleen'); z=np.linspace(-.955,HINGE-.035,64)
    for s in(1,-1):
        a=np.array([BODY.at(q)[1] for q in z]); xx=np.maximum(a-.026,.006); top=jawline(z)+.020; long=.088*ss(-.975,-.80,z)*ss(HINGE-.02,HINGE-.12,z)+.004
        for f in(1,-1):
            k=sum(map(len,V)); V.append(np.concatenate([np.stack([s*xx,top,z],1),np.stack([s*(xx-.004),top-long,z],1)])); Nn.append(np.tile([s*f*1.,0,0],(128,1))); c=np.array([hexc('#cfc3a4') if i%2 else hexc('#7f7564') for i in range(64)]); C.append(np.concatenate([np.concatenate([c,c*.92+.06]),np.full((128,1),.15)],1))
            for i in range(63): q=[[i,i+1,64+i],[i+1,65+i,64+i]]; T+=[[k+n for n in(t if s*f<0 else t[::-1])] for t in q]
    v=np.concatenate(V); w=np.zeros((len(v),N),F32); w[:,hd]=1; return [dict(v=v,n=np.concatenate(Nn),c=np.concatenate(C),w=w,t=np.array(T))]
def mark(p,E): return np.minimum(line(gap(p),p[2]+.515,.0125),BODY(p)+.012)
def stripes(p): return pleat(p),np.full(len(p[0]),.70),np.minimum(np.minimum(low(p)-.012,BODY(p)+.008),np.minimum(.02-p[2],np.minimum(p[2]+.965,.20-abs(p[0]))))
KN=[(0,.055,-.95),(0,.072,-.86),(0,.088,-.76),(0,.102,-.66)]+[(x,y,z) for x,y,z in((.055,.030,-.90),(.080,.040,-.80),(.100,.045,-.70),(.085,-.005,-.93),(.115,.005,-.82),(.060,-.075,-.955),(.100,-.085,-.88))]
SPOTS=onskin(BODY,KN)
def paint(P,K,p,n,E):
    x,y,z=p; P.on('#5b6478',ss(-.2,.8,noise(p,8,2.))*.35); m=ss(.02,.07,low(p))*ss(.12,-.02,z); P.on('#dfe3ea',m*ss(-.25,.25,noise(p,10,5.)+.35)*.85); K.on('#2c3344',np.ones(len(x))*.8); P.on('#eceff3',ss(.235,.262,abs(x))*(z<.2)*np.where(n[:,1]<.15,1,ss(.5,.7,noise(p,13,3.)+ss(.2,.65,abs(x)))*.8)); P.on('#e6eaf0',ss(.12,.17,abs(x))*(z>.8)*ss(.1,-.2,n[:,1])*.85)
    P.on('#2c3344',ss(-.030,-.014,gap(p))*ss(.03,.0,gap(p))*(z<HINGE+.01)); k=np.maximum(ss(-.012,-.018,BODY(p))*(z<HINGE+.15),ss(.002,-.002,tongue(p)))*(z>-.985); P.on('#242935',ss(-.003,-.008,BODY(p))*(z<HINGE+.004)); P.on('#dd9aa0',k,.45); P.on('#8c4450',k*ss(-.66,-.52,z)*.9,.35); P.on('#4a2029',k*ss(-.52,-.44,z)*.9,.3); P.on('#cf7985',ss(.004,-.002,tongue(p))*k,.5); P.lit=.8*k
def flip_line(): L0=.66; k=[(-.02,-.050),(.07,-.058)]+[(.13+.085*i,-.045+.014*i*.8+(-.010 if i%2 else .004)) for i in range(6)]+[(.63,.030),(.66,.060)]; return k+[(.60,.072),(.45,.066),(.30,.068),(.14,.066),(-.02,.050)]
if __name__=="__main__":
    swimmer('humpback',dict(prof=PROF,eye=(.160,-.046,-.476,.0115),colors=('#454d61','#454d61'),lid='#3f475a',paint=paint,shape=shape,gloss=.46,
     mark=mark,stripes=stripes,cut=cut,weigh=weigh,extra=bristles,bones=[bone('jaw','head',(0,float(jawline(HINGE))-.012,HINGE+.01),OFF),bone('throat','hips',(0,-.075,-.27),OFF),bone('baleen','head',(0,.012,-.74),OFF)],bumps=[(lambda p,c=c:L(abs(p[0])-c[0],p[1]-c[1],p[2]-c[2])-.0095,.012) for c in SPOTS],
     parts=[dict(F=scoop,skin=lambda p:shape(lumps(BODY(p),p),p),tris=(5200,900),w=onjaw,box=((-.24,-.30,-1.06),(.24,.06,-.40)))],
     fins=[(fin([(.17,.12),(.26,.190),(.335,.224),(.385,.215),(.375,.185),(.44,.13),(.3,.09)],.024),.03),(flukes([(0,.86),(.09,.875),(.20,.915),(.315,.985),(.345,1.030),(.260,1.022),(.195,1.045),(.13,1.030),(.07,1.052),(.012,1.020),(0,1.010)],.017),.025)],
     flip=flipper((.140,-.095,-.420),(.80,-.42,.42),(0,-.15,1),flip_line(),.017,.035),meta=dict(beat=1.3,wave=.06,open=.75,row=.14),box=((-.80,-.55,-1.1),(.80,.45,1.12)),tris=(18000,3400),res=.0070,least=(.0045,.018),most=(along(gap,lambda p:p[2]+.515),.22)),15)
