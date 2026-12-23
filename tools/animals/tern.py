"""The Arctic tern. See seabird.py. White and pale gray, with a black cap, a red beak and long tail streamers."""
from seabird import *
def col(k,q,t,top): return ('#6d7480' if t>.93 else '#e4e7ec') if k=='prim' else '#f4f5f6'
if __name__=="__main__":
    make('tern',.36,[((0,0,-.17),.080),((0,-.006,-.05),.095),((0,.002,.10),.078),((0,.014,.26),.034)],(0,.034,-.285),.064,[((0,-.004,-.052),.0165),((0,-.008,-.105),.0125),((0,-.016,-.155),.0075),((0,-.024,-.190),.0030)],(.70,.20,-.40),('#4a2c1c','#22120a'),
     dict(S=(.065,.034,-.10),arm=(.20,.27,.17),sweep=(0,-.08,.10),chord=(.165,.125,.050),prim=(10,.50,.030),sec=(11,.145,.038),cov=lambda u,c,top:'#b9c1cd' if top else '#fbfbfa',col=lambda k,q,t,top:('#5d6470' if t>.92 else ('#c9d0d9' if top else '#eef0f2')) if k=='prim' else ('#c3cad5' if top and t<.85 else '#fbfbfa'),pitch=0),
     dict(base=(0,.016,.26),deg=0,n=9,long=.22,wide=.021,spread=20,fork=1.15,col=lambda q,t,top:'#fbfaf7'),dict(back='#1d1c22'),
     mark=lambda p,q,E:np.minimum(np.minimum((q[1]-.10-.35*np.clip(q[2],-1,.0)*0+.16*np.clip(-q[2]-.4,0,1))*.064,(2.3-q[2])*.064),9) ,face=lambda P,K,p,q,E:(P.on('#c3cad5',ss(.030,.050,p[1])*ss(-.19,-.15,p[2])*ss(.24,.18,p[2])),P.on('#e6e9ee',ss(-.01,-.05,p[1])*ss(-.22,-.15,p[2])*.8)),beakcol=lambda P,x,y,z,hr:P.on('#c9302c',np.ones(len(x))),lid='#3a3438',rim='#17151a')
