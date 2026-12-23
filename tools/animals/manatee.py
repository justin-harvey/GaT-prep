"""The West Indian manatee: about 3 m long, round and gray, with a wrinkled whiskery nose, paddles with nails and one big round tail (U.S. Fish & Wildlife Service)."""
from swimmer import *
PROF=[(-1.0,-.060,.050,.050),(-.985,-.060,.078,.078),(-.93,-.055,.096,.098),(-.84,-.035,.104,.112),(-.72,-.018,.128,.134),(-.55,-.006,.186,.180),(-.30,.0,.232,.222),(-.02,.0,.238,.224),(.24,.0,.196,.180),(.46,.0,.134,.116),(.62,.0,.096,.070),(.74,.0,.090,.042),(.985,.0,.060,.012)]
def shape(d,p):
    x,y,z=p; w=ss(-.90,-.75,z)*ss(-.40,-.62,z); d=d+.0036*w*np.sin(z*78+1.5*np.sin(y*14))+.0010*np.sin(z*60+3*np.sin(x*9))*ss(-.5,-.3,z)*ss(.7,.4,z); d=smax(d,-(L((abs(x)-.030)*1.,(y-.016)*1.,(z+.985)*.6)-.011),.006); return groove(d,np.maximum(abs(y+.100+.10*(z+.95)),z+.880),deep=.008,wide=.0030)
def paint(P,K,p,n,E): x,y,z=p; P.on('#a89f9a',ss(-.1,.9,noise(p,7,1.))*.5); P.on('#7b7a73',ss(-.1,.8,noise(p,5,5.))*ss(-.02,.15,y)*.45); P.on('#c3b4ae',ss(-.88,-.98,z)*ss(.05,-.03,y)*.75); P.on('#5f5650',ss(.55,.95,np.sin(x*190)*np.sin(y*190))*ss(-.92,-.96,z)*ss(.0,-.03,y)*.8); P.on('#ded4c6',ss(.017,.010,L(abs(abs(x)-.335)*1.2,(y+.258)*.5,np.minimum(abs(z+.395),np.minimum(abs(z+.360),abs(z+.430)))*1.6))*.0)
if __name__=="__main__":
    swimmer('manatee',dict(prof=PROF,eye=(.098,.018,-.830,.0100),colors=('#938d88','#938d88'),lid='#8a837e',rim='#4a4440',paint=paint,shape=shape,gloss=.22,headz=-.66,deep=.35,
     bumps=[(lambda p:ell(mir(p),(.040,-.075,-.960),(.052,.052,.050)),.03)],
     fins=[(lambda p:smax(poly(abs(p[0]),p[2],rounded([(0,.56),(.09,.62),(.180,.74),(.232,.87),(.215,.99),(.120,1.065),(0,1.085),(-.05,.8)])),abs(p[1])-.020*np.sqrt(np.clip(1.12-p[2],.01,.6)/.5),.012),.05)],
     flip=flipper((.170,-.120,-.520),(.62,-.70,.20),(0,.1,1),[(-.02,-.050),(.08,-.058),(.19,-.062),(.275,-.040),(.300,.015),(.265,.060),(.150,.062),(.050,.055),(-.02,.045)],.022),
     meta=dict(beat=2,wave=.09,neck=1,row=.22),joints=(.24,.46,.66)),3.0)
