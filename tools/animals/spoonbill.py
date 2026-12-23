"""The roseate spoonbill: about 80 cm tall, with a bald greenish head, red shoulders, an orange tail and a beak like a spoon (Cornell Lab)."""
from standing import *
def paint(P,K,p,q,E,n):
    b=ss(-1.6,-.9,q[1]+.5*q[2]*0)*ss(1.8,1.1,q[2]); P.on('#f3a9b8',ss(.72,.58,p[1])*ss(-.20,-.05,p[2])); P.on('#fbf3f1',ss(.62,.72,p[1])*ss(.10,-.02,p[2])); P.on('#cdd3b8',b); P.on('#2f2a2c',ss(.32,.12,abs(q[2]-.62+.35*(q[1]+.1)))*ss(1.05,.75,q[1])*ss(-1.0,-.6,q[1])*b*.85); P.on('#e9a24e',ss(.20,.27,p[2]))
def bf(X):
    x,y,z=X; q=-z; L0=.262; c=np.interp(q,[.03,.12,.20,.26],[-.004,-.012,-.030,-.046]); w=np.interp(q,[.02,.06,.13,.17,.205,.235,.255,.268],[.0190,.0140,.0110,.0145,.0270,.0300,.0235,.0060]); h=np.interp(q,[.02,.06,.13,.20,.27],[.0190,.0125,.0075,.0055,.0040])
    d=(L(x/w,(y-c)/h)-1)*np.minimum(w,h)*.8; d=smax(d,-z-L0-.004,.004); d=smax(d,z+.020,.004); return groove(d,abs(y-c),deep=.003,wide=.0009)
def bc(P,x,y,z): P.on('#c3c4b2',np.ones(len(x))); P.on('#8d9186',ss(.15,.7,np.sin(z*230+x*90))*ss(-.05,-.09,z)*ss(-.23,-.20,z)*.6); P.on('#dcdcc9',ss(-.215,-.240,z)*.7)
if __name__=="__main__":
    make('spoonbill',.86,[((0,.600,-.110),.095),((0,.605,.0),.142),((0,.590,.110),.115),((0,.560,.225),.035)],(0,.925,-.240),.046,-22,
     [((0,.640,-.140),.05),((0,.740,-.232),.034),((0,.850,-.205),.030),((0,.912,-.225),.030)],[((0,.625,-.125),.070),((0,.680,-.215),.044),((0,.755,-.236),.032),((0,.850,-.204),.0275),((0,.915,-.215),.0300)],
     [((0,0,-.03),.02),((0,0,-.27),.01)],0,(.74,.16,-.36),('#c8453a','#8c241e'),('#fbeeee','#f0899c'),paint,bc,
     ((-.125,.640),(.300,.545),.200),lambda P,s,c:(P.on('#f4a3b2',ss(.15,.6,s)),P.on('#dd2f4c',ss(.24,.10,abs(c-.16-.35*s*0))*ss(.03,.08,s)*ss(.62,.46,s)),P.on('#f7bcc7',ss(.75,.95,s)*.6)),
     dict(arm=(.17,.21,.13),sweep=(0,-.03,.06),chord=(.22,.17,.08),prim=(9,.30,.040),sec=(11,.20,.044),cov=lambda u,c,top:'#dd3a55' if (.12<c<.55 and top and u<.7) else '#f39bac',col=lambda k,q,t,top:'#f4a5b4'),
     dict(hip=(.052,.520,.020),heel=(.052,.245,.060),foot=(.052,.022,.010),thigh=.042,shank=.0135,color='#a8404c',feathers='#f7c3cb',toes='x3',long=(.080,.098,.080),back=.045,spread=32),
     dict(r=.62,mid=.52,walk=dict(stride=.34,lift=.07),eat=[-1.35,-1.10,.45,.80],tip=.35,call=[.1,.1,.1,.35],bob=.035,waddle=.03,tailw=.6),tail=dict(base=(0,.568,.215),deg=12,n=7,long=.13,wide=.028,spread=26,col=lambda q,t,top:'#e9a24e'),beakf=bf,level=6,lid='#cdd3b8',rim='#7a2a26',beaktris=(1600,360),yaw=-66)
