"""The black-browed albatross. See seabird.py. Very long, thin wings, a dark eyebrow and an orange beak."""
from seabird import *
def face(P,K,p,q,E): x,y,z=E.local(p); P.on('#3a3b44',ss(.0085,.003,abs(y-E.r*1.05-.12*x))*ss(-.034,-.018,x)*ss(.050,.022,x)*.95); P.on('#8f939d',ss(1.9,1.2,L(x,y,z)/E.r)*.6)
def col(k,q,t,top): return ('#34353e' if top else ('#4a4b55' if t>.72 or k=='prim' else '#f1f1ee'))
if __name__=="__main__":
    make('albatross',.86,[((0,0,-.20),.112),((0,-.010,-.05),.138),((0,0,.14),.112),((0,.014,.32),.048)],(0,.052,-.350),.079,[((0,-.002,-.066),.0255),((0,-.004,-.115),.0205),((0,-.004,-.170),.0205),((0,-.024,-.196),.0070)],(.72,.14,-.40),('#4a3626','#221710'),
     dict(S=(.090,.045,-.12),arm=(.42,.46,.17),sweep=(-.02,-.05,.09),chord=(.205,.155,.065),prim=(9,.36,.038),sec=(18,.135,.042),cov=lambda u,c,top:'#34353e' if top else ('#f4f4f1' if c>.16 else '#4a4b55'),col=col,pitch=0),
     dict(base=(0,.016,.32),deg=0,n=9,long=.155,wide=.040,spread=44,col=lambda q,t,top:'#5a5d68'),dict(back='#34353e'),
     mark=lambda p,q,E:np.minimum(np.minimum(p[1]-.050+.02*ss(.1,.3,p[2]),p[2]+.175),.20-p[2]),face=face,beakcol=lambda P,x,y,z,hr:(P.on('#f0a33e',np.ones(len(x))),P.on('#ec6a4a',ss(-.165,-.178,z))),lid='#c4c6cc',rim='#2a2422')
