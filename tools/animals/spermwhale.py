"""The sperm whale: 16 m long here, a full-grown bull (cows are about 11 m), and a third of that is his big square head. Wrinkled gray skin, a thin lower jaw and a low bump instead of a back fin (NOAA Fisheries)."""
from swimmer import *
PROF=[(-1.0,.012,.078,.115),(-.985,.012,.104,.142),(-.94,.012,.122,.160),(-.80,.012,.136,.174),(-.60,.004,.147,.184),(-.40,-.006,.160,.192),(-.15,-.008,.166,.190),(.12,.0,.146,.168),(.38,.010,.104,.128),(.60,.018,.062,.088),(.78,.022,.032,.056),(.90,.022,.020,.036),(.985,.022,.014,.016)]
# The lower jaw is a long, thin rod of its own with a row of teeth on each side. It hangs from a hinge under the eye and drops like a trap door.
HINGE=(0,-.150,-.455); BODY=rows(PROF)
Y=lambda z:np.interp(z,[-.93,-.80,-.60,-.40],[-.160,-.170,-.176,-.168]); WIDE=lambda z:np.interp(z,[-.93,-.922,-.905,-.88,-.72,-.56,-.44,-.36],[.003,.010,.017,.022,.026,.036,.058,.050])
def rod(p,more=0.):
    x,y,z=p; w=WIDE(z)+more; h=.006+.016*np.sqrt(np.clip((z+.930)/.045,0,1))+.012*ss(-.62,-.44,z)+more; q=L(x/w,(y-Y(z))/h); return smax((q-1)*np.minimum(w,h)*.9,np.maximum(-.928-more-z,z+.385),.004)
def shape(d,p):
    x,y,z=p; w=ss(-.55,-.30,z)*ss(.90,.55,z); a=np.arctan2(x,y); return d+w*.0030*np.sin(z*52+2.2*np.sin(a*3+z*7)+a*2)*ss(-.9,.1,np.cos(a)+.6)+.0022*w*np.sin(z*88+5*np.sin(a*2))
def cut(d,p):
    """the groove the jaw rests in, with room for the teeth"""
    x,y,z=p; r=smin(rod(p,.004),smax(L(x/(WIDE(z)+.002),(y-Y(z)-.018)/.030)-1.,0*x-1,.01)*.02,.01); return smax(d,-np.maximum(r,np.maximum(z+.415,-.934-z)),.006)
def jaw(p): x,y,z=p; d=rod(p); return smax(d,-ell(p,(0,Y(-.68)+.030,-.66),(.016,.016,.20)),.006)
TEETH=[(z,.62*float(WIDE(z))) for z in np.linspace(-.900,-.590,14)]
def teeth(names,N,F):
    k=names.index('jaw'); return [cone((s*x,float(Y(z))+.012,z),(s*x*1.10,float(Y(z))+.034,z+.003),.0066,'#f7f0dc',k,N,seg=7) for z,x in TEETH for s in(1,-1)]
def paint(P,K,p,n,E):
    x,y,z=p; P.on('#58565f',ss(-.3,.9,noise(p,9,1.))*.45); P.on('#7f7c84',ss(.25,.9,noise(p,15,4.))*.35); g=ss(.030,.006,rod(p))*ss(-.40,-.50,z); P.on('#dcd8d4',g*.85); q=ss(-.004,-.012,BODY(p))*ss(.012,.004,rod(p))*(z<-.40); P.on('#efd9d6',q,.45); P.on('#d9a3a4',q*ss(-.62,-.46,z)*.8,.45); P.on('#8f8b90',ss(-.10,-.19,y)*ss(-.35,-.1,z)*ss(.45,.2,z)*.6)
def bone_white(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; P=Paint(len(v),'#c3bebd'); P.g[:]=.45; P.on('#7c7880',ss(.004,-.014,y-Y(z))*(.55+.4*ss(-.6,-.42,z))); P.on('#66636c',ss(-.50,-.42,z)*ss(.012,-.004,y-Y(z))); P.on('#ecc9c8',ss(.010,.018,y-Y(z))*.9,.5); P.on('#dba0a2',ss(.012,.020,y-Y(z))*ss(-.60,-.46,z)*.8,.5); P.lit=.3*ss(.0,.015,y-Y(z)); return P
if __name__=="__main__":
    swimmer('spermwhale',dict(prof=PROF,eye=(.140,-.085,-.475,.0115),colors=('#6a6770','#6a6770'),lid='#5d5a63',paint=paint,shape=shape,gloss=.42,cut=cut,extra=teeth,bones=[bone('jaw','head',HINGE,OFF)],
     parts=[dict(F=jaw,tris=(2600,420),w=lambda v,w,names:np.eye(len(names),dtype=F32)[np.full(len(v),names.index('jaw'))],paint=bone_white,res=.0045,box=((-.09,-.24,-.96),(.09,-.10,-.36)))],
     bumps=[(lambda p:ell(p,(0,.150,.330),(.034,.050,.105)),.03)]+[(lambda p,z=z,h=h:ell(p,(0,h,z),(.018,.020,.034)),.02) for z,h in((.48,.125),(.57,.112),(.66,.095))],
     fins=[(flukes([(0,.86),(.09,.885),(.20,.935),(.300,1.005),(.305,1.030),(.200,1.050),(.10,1.050),(.012,1.030),(0,1.020)],.018),.025)],
     flip=flipper((.130,-.120,-.350),(.80,-.50,.34),(0,-.2,1),[(-.02,-.048),(.06,-.055),(.150,-.040),(.205,.010),(.190,.065),(.110,.080),(.040,.062),(-.02,.045)],.018),
     meta=dict(beat=1.3,wave=.055),tris=(24000,3400),res=.0085),16)
