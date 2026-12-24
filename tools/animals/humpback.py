"""The humpback whale: 15 m long here, a big one (most are 13-15 m, the record is about 18), with front flippers a third as long as his body, bumps on his head and long pleats under his chin (NOAA Fisheries)."""
from swimmer import *
PROF=[(-1.0,-.030,.020,.016),(-.985,-.030,.055,.034),(-.92,-.030,.098,.062),(-.80,-.030,.130,.096),(-.62,-.026,.155,.136),(-.42,-.020,.176,.176),(-.18,-.006,.180,.190),(.08,.004,.152,.168),(.32,.012,.108,.128),(.54,.020,.066,.092),(.74,.022,.034,.060),(.88,.022,.020,.036),(.985,.022,.013,.015)]
jawline,gap=curved(lambda z:np.interp(z,[-1,-.85,-.70,-.58,-.50],[-.030,-.020,-.022,-.050,-.085]))
def pleat(p): x,y,z=p; return np.arctan2(abs(x),-(y+.02))*13+.4*z
def low(p): x,y,z=p; e=np.interp(z,[-1,-.5,-.2,.05],[-.045,-.075,-.055,-.12]); return e-y
def shape(d,p):
    x,y,z=p; m=ss(.0,.03,low(p))*ss(.10,-.05,z)*ss(-.99,-.93,z); d=d+.0030*m*np.cos(pleat(p)*2*np.pi); return d
# ---------- The mouth: a slit along the jawline, hollow inside, with a hinge near the eye. Bristles of baleen hang from the top ----------
HINGE=-.50; BODY=rows(PROF)
def tongue(p): x,y,z=p; return ell((x,y-jawline(z),z),(0,-.030,-.715),(.052,.046,.150))
def cut(d,p):
    x,y,z=p; g=y-jawline(z); slit=np.maximum(abs(g)-.0055,z-HINGE); tall=.043*ss(-.995,-.90,z)*ss(HINGE,HINGE-.07,z); hollow=smax(BODY(p)+.024,abs(g+.004)-tall,.012); return smax(d,-smax(np.minimum(slit,np.maximum(hollow,z-HINGE)),-tongue(p),.006),.004)
def weigh(v,w,names):
    x,y,z=v.T; low_=np.where(tongue((x,y,z))<.012,.03,jawline(z)-y); front=ss(HINGE,HINGE-.06,z); j=ss(-.22,HINGE-.06,z)*(ss(-.002,.05,low_)*(1-front)+(low_>0)*front); j=j*(abs(x)<.30)*ss(.24,.19,abs(x))
    t=ss(.12,-.10,z)*ss(-.60,-.42,z)*ss(.075,.13,-y)*ss(.165,.10,abs(x))*(1-j)
    for n,k in(('jaw',j),('throat',t)): w=w*(1-k[:,None]); w[:,names.index(n)]+=k
    return w
def bristles(names,N,F):
    """two curtains of baleen, striped, fixed to the upper jaw"""
    V=[];C=[];T=[];Nn=[]; hd=names.index('baleen'); z=np.linspace(-.955,HINGE-.035,64)
    for s in(1,-1):
        a=np.array([BODY.at(q)[1] for q in z]); xx=np.maximum(a-.036,.006); top=jawline(z)+.036; long=.060*ss(-.97,-.88,z)*ss(HINGE-.02,HINGE-.10,z)+.004
        for f in(1,-1):
            k=sum(map(len,V)); V.append(np.concatenate([np.stack([s*xx,top,z],1),np.stack([s*(xx-.004),top-long,z],1)])); Nn.append(np.tile([s*f*1.,0,0],(128,1))); c=np.array([hexc('#cfc3a4') if i%2 else hexc('#7f7564') for i in range(64)]); C.append(np.concatenate([np.concatenate([c,c*.92+.06]),np.full((128,1),.15)],1))
            for i in range(63): q=[[i,i+1,64+i],[i+1,65+i,64+i]]; T+=[[k+n for n in(t if s*f<0 else t[::-1])] for t in q]
    v=np.concatenate(V); w=np.zeros((len(v),N),F32); w[:,hd]=1; return [dict(v=v,n=np.concatenate(Nn),c=np.concatenate(C),w=w,t=np.array(T))]
def mark(p,E): return np.minimum(line(gap(p),p[2]+.515,.0125),BODY(p)+.012)
def stripes(p): return pleat(p),np.full(len(p[0]),.70),np.minimum(np.minimum(low(p)-.012,BODY(p)+.008),np.minimum(.02-p[2],np.minimum(p[2]+.965,.20-abs(p[0]))))
KN=[(0,.055,-.95),(0,.072,-.86),(0,.088,-.76),(0,.102,-.66)]+[(x,y,z) for x,y,z in((.055,.030,-.90),(.080,.040,-.80),(.100,.045,-.70),(.085,-.005,-.93),(.115,.005,-.82),(.060,-.075,-.955),(.100,-.085,-.88))]
def paint(P,K,p,n,E):
    x,y,z=p; P.on('#5b6478',ss(-.2,.8,noise(p,8,2.))*.35); m=ss(.02,.07,low(p))*ss(.12,-.02,z); P.on('#dfe3ea',m*ss(-.25,.25,noise(p,10,5.)+.35)*.85); K.on('#2c3344',np.ones(len(x))*.8); P.on('#eceff3',ss(.235,.262,abs(x))*(z<.2)*np.where(n[:,1]<.15,1,ss(.5,.7,noise(p,13,3.)+ss(.2,.65,abs(x)))*.8)); P.on('#e6eaf0',ss(.12,.17,abs(x))*(z>.8)*ss(.1,-.2,n[:,1])*.85)
    k=ss(-.030,-.046,BODY(p))*ss(HINGE-.010,HINGE-.024,z)*(z>-.985); P.on('#20242f',ss(-.002,-.010,BODY(p))*(z<HINGE+.01)); P.on('#d98f95',k,.45); P.on('#b9656e',k*ss(-.66,-.52,z)*.8,.4); P.on('#c9707c',ss(.006,-.001,tongue(p))*k,.5); P.lit=.8*k
def flip_line(): L0=.66; k=[(-.02,-.050),(.07,-.058)]+[(.13+.085*i,-.045+.014*i*.8+(-.010 if i%2 else .004)) for i in range(6)]+[(.63,.030),(.66,.060)]; return k+[(.60,.072),(.45,.066),(.30,.068),(.14,.066),(-.02,.050)]
if __name__=="__main__":
    swimmer('humpback',dict(prof=PROF,eye=(.140,-.060,-.565,.0115),colors=('#454d61','#454d61'),lid='#3f475a',paint=paint,shape=shape,gloss=.46,
     mark=mark,stripes=stripes,cut=cut,weigh=weigh,extra=bristles,bones=[bone('jaw','head',(0,float(jawline(HINGE))-.012,HINGE+.01),OFF),bone('throat','hips',(0,-.075,-.27),OFF),bone('baleen','head',(0,.012,-.74),OFF)],bumps=[(lambda p,c=c:L(abs(p[0])-c[0],p[1]-c[1],p[2]-c[2])-.0095,.012) for c in onskin(rows(PROF),KN)],
     fins=[(fin([(.17,.12),(.26,.190),(.335,.224),(.385,.215),(.375,.185),(.44,.13),(.3,.09)],.024),.03),(flukes([(0,.86),(.09,.875),(.20,.915),(.315,.985),(.345,1.030),(.260,1.022),(.195,1.045),(.13,1.030),(.07,1.052),(.012,1.020),(0,1.010)],.017),.025)],
     flip=flipper((.140,-.095,-.420),(.80,-.42,.42),(0,-.15,1),flip_line(),.017,.035),meta=dict(beat=1.3,wave=.06,open=.75,row=.14),box=((-.80,-.55,-1.1),(.80,.45,1.12)),tris=(18000,3400),res=.0070,least=(.0045,.018),most=(along(gap,lambda p:p[2]+.515),.22)),15)
