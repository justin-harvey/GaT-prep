"""The humpback whale: 15 m long here, a big one (most are 13-15 m, the record is about 18), with front flippers a third as long as his body, bumps on his head and long pleats under his chin (NOAA Fisheries)."""
from swimmer import *
PROF=[(-1.0,-.030,.020,.016),(-.985,-.030,.055,.034),(-.92,-.030,.098,.062),(-.80,-.030,.130,.096),(-.62,-.026,.155,.136),(-.42,-.020,.176,.176),(-.18,-.006,.180,.190),(.08,.004,.152,.168),(.32,.012,.108,.128),(.54,.020,.066,.092),(.74,.022,.034,.060),(.88,.022,.020,.036),(.985,.022,.013,.015)]
jawline,gap=curved(lambda z:np.interp(z,[-1,-.85,-.70,-.58,-.50],[-.030,-.020,-.022,-.050,-.085]))
def pleat(p): x,y,z=p; return np.arctan2(abs(x),-(y+.02))*13+.4*z
def low(p): x,y,z=p; e=np.interp(z,[-1,-.5,-.2,.05],[-.045,-.075,-.055,-.12]); return e-y
def shape(d,p):
    x,y,z=p; m=ss(.0,.03,low(p))*ss(.10,-.05,z)*ss(-.99,-.93,z); d=d+.0030*m*np.cos(pleat(p)*2*np.pi); return d
def mark(p,E): return line(gap(p),p[2]+.515,.0042)
def stripes(p): return pleat(p),np.full(len(p[0]),.70),np.minimum(low(p)-.012,np.minimum(.02-p[2],np.minimum(p[2]+.965,.20-abs(p[0]))))
KN=[(0,.055,-.95),(0,.072,-.86),(0,.088,-.76),(0,.102,-.66)]+[(x,y,z) for x,y,z in((.055,.030,-.90),(.080,.040,-.80),(.100,.045,-.70),(.085,-.005,-.93),(.115,.005,-.82),(.060,-.075,-.955),(.100,-.085,-.88))]
def paint(P,K,p,n,E):
    x,y,z=p; P.on('#5b6478',ss(-.2,.8,noise(p,8,2.))*.35); m=ss(.02,.07,low(p))*ss(.12,-.02,z); P.on('#dfe3ea',m*ss(-.25,.25,noise(p,10,5.)+.35)*.85); K.on('#2c3344',np.ones(len(x))*.8); P.on('#eceff3',ss(.235,.262,abs(x))*(z<.2)*np.where(n[:,1]<.15,1,ss(.5,.7,noise(p,13,3.)+ss(.2,.65,abs(x)))*.8)); P.on('#e6eaf0',ss(.12,.17,abs(x))*(z>.8)*ss(.1,-.2,n[:,1])*.85)
def flip_line(): L0=.66; k=[(-.02,-.050),(.07,-.058)]+[(.13+.085*i,-.045+.014*i*.8+(-.010 if i%2 else .004)) for i in range(6)]+[(.63,.030),(.66,.060)]; return k+[(.60,.072),(.45,.066),(.30,.068),(.14,.066),(-.02,.050)]
if __name__=="__main__":
    swimmer('humpback',dict(prof=PROF,eye=(.140,-.060,-.565,.0115),colors=('#454d61','#454d61'),lid='#3f475a',paint=paint,shape=shape,gloss=.46,
     mark=mark,stripes=stripes,bumps=[(lambda p,c=c:L(abs(p[0])-c[0],p[1]-c[1],p[2]-c[2])-.0095,.012) for c in onskin(rows(PROF),KN)],
     fins=[(fin([(.17,.12),(.26,.190),(.335,.224),(.385,.215),(.375,.185),(.44,.13),(.3,.09)],.024),.03),(flukes([(0,.86),(.09,.875),(.20,.915),(.315,.985),(.345,1.030),(.260,1.022),(.195,1.045),(.13,1.030),(.07,1.052),(.012,1.020),(0,1.010)],.017),.025)],
     flip=flipper((.140,-.095,-.420),(.80,-.42,.42),(0,-.15,1),flip_line(),.017,.035),meta=dict(beat=1.3,wave=.06,open=.75,row=.14),box=((-.80,-.55,-1.1),(.80,.45,1.12)),tris=(18000,3400),res=.0085,least=(.0045,.018),most=(along(gap,lambda p:p[2]+.515),.22)),15)
