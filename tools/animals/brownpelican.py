"""The brown pelican, always in the air here. About 1.3 m long, wings about 2 m (Cornell Lab). He flies with his head pulled back onto his shoulders."""
from seabird import *
def face(P,K,p,q,E): P.on('#8b7f78',ss(.10,.17,p[2])*0+ss(.06,-.02,p[1])*ss(-.26,-.18,p[2])); P.on('#6b625f',ss(.02,.07,p[1])*ss(-.16,-.10,p[2])); P.on('#f4e3a4',ss(.2,1.0,q[1])*ss(.4,-.4,q[2])*.85); P.on('#6a4638',ss(-.235,-.19,p[2])*ss(-.10,-.16,p[2])*ss(-.02,.05,p[1])*.8)
def bc(P,x,y,z,hr): P.on('#b9aa98',np.ones(len(x))); P.on('#56504c',ss(-.012,-.018,y)*.95); P.on('#d98a4c',ss(-.38,-.42,z)*.8); P.on('#6d6862',ss(-.06,-.02,z)*.5)
if __name__=="__main__":
    make('brownpelican',1.12,[((0,-.012,-.150),.108),((0,-.010,-.02),.140),((0,.0,.15),.112),((0,.016,.31),.045)],(0,.085,-.285),.062,[((0,-.012,-.060),.0300),((0,-.026,-.14),.0330),((0,-.030,-.25),.0250),((0,-.026,-.36),.0135),((0,-.040,-.425),.0050)],(.70,.24,-.36),('#d9c68a','#a08a4a'),
     dict(S=(.090,.045,-.12),arm=(.29,.36,.19),sweep=(-.01,-.06,.09),chord=(.27,.21,.09),prim=(9,.40,.050),sec=(14,.20,.048),cov=lambda u,c,top:'#8a7d76' if top else '#a79a90',col=lambda k,q,t,top:('#3a3434' if t>.45 or k=='prim' else '#7a6e68') if top else ('#6a605c' if k=='prim' else '#8a7e77'),pitch=0,slots=.7),
     dict(base=(0,.018,.31),deg=0,n=9,long=.13,wide=.038,spread=46,col=lambda q,t,top:'#5d5452'),dict(back='#6b625f'),face=face,beakcol=bc,neck=.075,lid='#c9a08a',rim='#3a2c28',tilt_=-6,
     meta=dict(zoom=.5))
