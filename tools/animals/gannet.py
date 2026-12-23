"""The northern gannet. See seabird.py. A long white dart with black wing tips, a golden head and a blue-gray dagger of a beak."""
from seabird import *
def face(P,K,p,q,E):
    P.on('#f0cf7a',ss(1.9,.6,q[2])*ss(-1.6,-.4,q[1]+.0)*.95); r=L(*E.local(p))/E.r; P.on('#8fc0d8',ss(1.65,1.35,r))
if __name__=="__main__":
    make('gannet',.92,[((0,0,-.17),.088),((0,-.006,-.03),.108),((0,0,.13),.092),((0,.010,.30),.040)],(0,.026,-.335),.062,[((0,-.002,-.050),.0245),((0,-.004,-.10),.0185),((0,-.012,-.150),.0115),((0,-.020,-.185),.0030)],(.68,.16,-.44),('#c9d6dc','#7e98a6'),
     dict(S=(.075,.036,-.10),arm=(.23,.28,.17),sweep=(0,-.06,.10),chord=(.180,.135,.055),prim=(9,.40,.038),sec=(12,.155,.040),cov=lambda u,c,top:'#fbfaf7' if u<.74 else '#25242c',col=lambda k,q,t,top:'#25242c' if k=='prim' else '#fbfaf7',pitch=0),
     dict(base=(0,.012,.30),deg=0,n=9,long=.235,wide=.026,spread=16,fork=-.45,col=lambda q,t,top:'#fbfaf7'),dict(back='#25242c'),
     face=face,beakcol=lambda P,x,y,z,hr:(P.on('#b8c6d2',np.ones(len(x))),P.on('#3a4452',ss(.0022,.0010,abs(y+.004+.10*np.clip(-z-.05,0,1)))*.8)),lid='#8fc0d8',rim='#2d3440',tilt_=0)
