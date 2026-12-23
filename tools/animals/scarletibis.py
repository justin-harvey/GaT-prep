"""The scarlet ibis: about 60 cm long, bright red all over, with black wing tips and a long beak that curves down (Smithsonian's National Zoo)."""
from standing import *
def paint(P,K,p,q,E,n): P.on('#f0533a',ss(.50,.42,p[1])*.5); P.on('#f3684c',ss(.7,.95,p[1])*.35); P.on('#f0938a',ss(-.25,-.8,q[2])*ss(.6,.1,q[1])*.85)
def bc(P,x,y,z): P.on('#e59a90',np.ones(len(x))); P.on('#3a2a2c',ss(-.060,-.155,z)*.92)
if __name__=="__main__":
    make('scarletibis',.62,[((0,.510,-.115),.100),((0,.512,.0),.146),((0,.490,.115),.116),((0,.455,.230),.036)],(0,.895,-.225),.050,-14,
     [((0,.560,-.140),.05),((0,.660,-.226),.036),((0,.800,-.190),.031),((0,.882,-.205),.030)],[((0,.540,-.125),.075),((0,.600,-.205),.048),((0,.680,-.228),.034),((0,.800,-.188),.0290),((0,.880,-.200),.0320)],
     [((0,-.004,-.035),.0200),((0,-.004,-.085),.0145),((0,-.016,-.145),.0115),((0,-.044,-.205),.0092),((0,-.084,-.252),.0070),((0,-.112,-.274),.0032)],.0,(.72,.18,-.36),('#4a2a1c','#24120c'),('#ee4a30','#e23a26'),paint,bc,
     ((-.130,.555),(.310,.435),.205),lambda P,s,c:(P.on('#f0533a',ss(.2,.7,s)*.7),P.on('#c92c1e',ss(.18,.05,s)*.5),P.on('#231c22',ss(.90,.95,s))),
     dict(arm=(.18,.23,.14),sweep=(0,-.03,.06),chord=(.23,.18,.08),prim=(9,.32,.042),sec=(11,.21,.046),cov=lambda u,c,top:'#e63a26',col=lambda k,q,t,top:'#231c22' if (k=='prim' and t>.72 and q>.3) else '#ee5038'),
     dict(hip=(.054,.430,.020),heel=(.054,.215,.062),foot=(.054,.022,.010),thigh=.044,shank=.0140,color='#e5806f',feathers='#ee4a30',toes='x3',long=(.090,.110,.090),back=.05,spread=32),
     dict(r=.60,mid=.50,walk=dict(stride=.30,lift=.06),eat=[-1.25,-1.05,.40,.85],tip=.38,call=[.1,.1,.1,.35],bob=.04,waddle=.03,tailw=.6),tail=dict(base=(0,.462,.220),deg=16,n=7,long=.13,wide=.030,spread=26,col=lambda q,t,top:'#e84530'),level=12,lid='#ee8c80',rim='#7a2018')
