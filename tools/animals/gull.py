"""The yellow-legged gull. See seabird.py. White, with a gray back, black wing tips, a yellow beak with a red spot, and yellow legs."""
from seabird import *
def bc(P,x,y,z,hr): P.on('#d8392a',ss(.012,.006,L(z+hr*1.95,y+.030))); P.on('#f7dc8c',ss(-hr*2.15,-hr*2.4,z)*.6)
def col(k,q,t,top):
    if k=='sec': return '#f6f6f3' if t>.86 else ('#8e99a8' if top else '#e9ebee')
    dark=.62-.55*q; return '#f7f7f4' if t>.95 or (q>.72 and .78<t<.88) else ('#23242b' if t>dark else ('#8e99a8' if top else '#dfe3e8'))
if __name__=="__main__":
    make('gull',.60,[((0,0,-.20),.105),((0,-.008,-.06),.132),((0,0,.13),.112),((0,.015,.33),.050)],(0,.050,-.345),.075,[((0,-.004,-.060),.024),((0,-.006,-.11),.0195),((0,-.010,-.150),.0185),((0,-.024,-.178),.0065)],(.70,.18,-.42),('#e8d27a','#b08f34'),
     dict(S=(.085,.045,-.13),arm=(.27,.33,.20),sweep=(-.01,-.07,.09),chord=(.24,.18,.075),prim=(10,.43,.044),sec=(12,.215,.046),cov=lambda u,c,top:'#8e99a8' if top else '#f3f3f1',col=col,pitch=0),
     dict(base=(0,.018,.33),deg=0,n=9,long=.20,wide=.036,spread=34,col=lambda q,t,top:'#fbfaf7'),dict(back='#8e99a8'),
     mark=lambda p,q,E:np.minimum(np.minimum(p[1]-.052+.03*ss(.1,.3,p[2]),p[2]+.215),.27-p[2]),beakcol=bc,rim='#c8452c',
     legs=dict(hip=(.050,-.075,.06),heel=(.050,-.135,.085),foot=(.050,-.205,.06),thigh=.030,shank=.0125,color='#efc23a',feathers='#fbfaf7',toes='web',web='#f3cf55',long=(.055,.066,.053),back=0,spread=26))
