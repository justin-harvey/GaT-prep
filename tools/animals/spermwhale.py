"""The sperm whale: 16 m long here, a full-grown bull (cows are about 11 m), and a third of that is his big square head. Wrinkled gray skin, a thin lower jaw and a low bump instead of a back fin (NOAA Fisheries)."""
from swimmer import *
PROF=[(-1.0,.012,.078,.115),(-.985,.012,.104,.142),(-.94,.012,.122,.160),(-.80,.012,.136,.174),(-.60,.004,.147,.184),(-.40,-.006,.160,.192),(-.15,-.008,.166,.190),(.12,.0,.146,.168),(.38,.010,.104,.128),(.60,.018,.062,.088),(.78,.022,.032,.056),(.90,.022,.020,.036),(.985,.022,.014,.016)]
jaw=lambda p:cap((p[0]*.9,p[1],p[2]),(0,-.168,-.905),(0,-.172,-.50),.020,.052)
def shape(d,p):
    x,y,z=p; d=smin(d,jaw(p),.012); w=ss(-.55,-.30,z)*ss(.90,.55,z); a=np.arctan2(x,y); return d+w*.0030*np.sin(z*52+2.2*np.sin(a*3+z*7)+a*2)*ss(-.9,.1,np.cos(a)+.6)+.0022*w*np.sin(z*88+5*np.sin(a*2))
def paint(P,K,p,n,E):
    x,y,z=p; P.on('#58565f',ss(-.3,.9,noise(p,9,1.))*.45); P.on('#7f7c84',ss(.25,.9,noise(p,15,4.))*.35); P.on('#d9d5d2',ss(.012,.002,jaw(p))*ss(-.45,-.55,z)*.75); P.on('#e4e0dc',ss(.018,.004,abs(y+.146-.0*z))*ss(-.52,-.62,z)*.6); P.on('#8f8b90',ss(-.10,-.19,y)*ss(-.35,-.1,z)*ss(.45,.2,z)*.6)
if __name__=="__main__":
    swimmer('spermwhale',dict(prof=PROF,eye=(.140,-.085,-.475,.0115),colors=('#6a6770','#6a6770'),lid='#5d5a63',paint=paint,shape=shape,gloss=.42,
     bumps=[(lambda p:ell(p,(0,.150,.330),(.034,.050,.105)),.03)]+[(lambda p,z=z,h=h:ell(p,(0,h,z),(.018,.020,.034)),.02) for z,h in((.48,.125),(.57,.112),(.66,.095))],
     fins=[(flukes([(0,.86),(.09,.885),(.20,.935),(.300,1.005),(.305,1.030),(.200,1.050),(.10,1.050),(.012,1.030),(0,1.020)],.018),.025)],
     flip=flipper((.130,-.120,-.350),(.80,-.50,.34),(0,-.2,1),[(-.02,-.048),(.06,-.055),(.150,-.040),(.205,.010),(.190,.065),(.110,.080),(.040,.062),(-.02,.045)],.018),
     meta=dict(beat=1.3,wave=.055),tris=(24000,3400),res=.0085),16)
