"""The great blue heron: about 1.2 m tall (Cornell Lab, US Geological Survey). A white face with a black stripe that ends in long plumes, a yellow dagger of a beak,
a buff neck in an S with dark streaks down the front, a black shoulder and rusty thighs. He stands in the Fort Time Machine."""
from standing import *
def paint(P,K,p,q,E,n):
    x,y,z=q; P.on('#c9b7ae',ss(.60,.70,p[1])*ss(.06,-.06,p[2])); P.on('#f6f3ee',ss(1.9,1.2,L(x,y,z*.8))); fr=ss(.55,.62,p[1])*ss(.92,.86,p[1]); front=ss(.017,.008,abs(p[0]))*(n[:,2]<-.1); P.on('#fbf8f1',fr*front); P.on('#2c2b36',fr*front*ss(.25,.75,np.sin(p[1]*150+np.sign(p[0])*1.4))*.85)
    P.on('#23222c',ss(.26,.14,abs(y-.46-.10*(z+.3)))*ss(-.95,-.6,z)*ss(1.5,1.2,z)*ss(.25,.45,abs(x))); P.on('#5f7387',ss(.05,.16,p[2])*.4); P.on('#a5633f',ss(.50,.47,p[1])*ss(.03,.045,abs(p[0]))*.8)
def bc(P,x,y,z): P.on('#e6b23a',np.ones(len(x))); P.on('#6d6a5a',ss(.004,.012,y+.004)*ss(-.02,-.06,z)*.75)
def plumes(names,N):
    h=names.index('head'); o=[]
    for s in(1,-1):
        for l,d in((.17,0.),(.13,.010)): P=[(s*.020,.972+d,-.225),(s*.017,.978+d*.6,-.170),(s*.012,.940+d*.4,-.115),(s*.010,.925-l*.40,-.070+l*.1)]; o.append(tube([(P[0],.0065),(P[1],.0060),(P[2],.0040),(P[3],.0009)],'#23222c',h,N,steps=8,seg=6))
    return o
if __name__=="__main__":
    make('heron',1.24,[((0,.558,-.125),.058),((0,.575,-.020),.096),((0,.556,.095),.080),((0,.515,.220),.026)],(0,.948,-.245),.0350,-6,
     [((0,.572,-.140),.045),((0,.632,-.236),.030),((0,.735,-.248),.026),((0,.862,-.190),.024),((0,.944,-.226),.024)],[((0,.570,-.120),.058),((0,.600,-.215),.041),((0,.665,-.262),.0290),((0,.760,-.236),.0240),((0,.860,-.188),.0225),((0,.925,-.195),.0225),((0,.948,-.232),.0245)],
     [((0,-.002,-.026),.0170),((0,-.004,-.060),.0135),((0,-.006,-.110),.0090),((0,-.008,-.165),.0028)],-.15,(.70,.12,-.42),('#f0cf4a','#d9a52e'),('#8496a8','#6c7f93'),paint,bc,
     ((-.128,.602),(.275,.520),.150),lambda P,s,c:(P.on('#8fa1b2',ss(.1,.6,s)*.6),P.on('#23222c',ss(.16,.05,s)*ss(-.1,.25,c)),P.on('#3d4756',ss(.80,.94,s))),
     dict(arm=(.15,.19,.11),sweep=(0,-.03,.05),chord=(.19,.15,.07),prim=(9,.26,.036),sec=(11,.18,.040),cov=lambda u,c,top:'#8a9cae',col=lambda k,q,t,top:'#333c4a'),
     dict(hip=(.042,.505,.015),heel=(.044,.255,.052),foot=(.044,.018,.008),thigh=.028,shank=.0105,color='#6f6552',feathers='#a07a62',toes='x3',long=(.085,.100,.085),back=.055,spread=30),
     dict(r=.60,mid=.53,walk=dict(stride=.34,lift=.10),eat=[-.95,-.75,.05,.55],tip=.25,call=[.1,.1,.05,.35],bob=.03,waddle=.015,tailw=.6),tail=dict(base=(0,.522,.205),deg=16,n=7,long=.11,wide=.026,spread=16,col=lambda q,t,top:'#5f7387'),level=8,lid='#efe9e2',rim='#23222c',res=.0082,least=(.0045,.010),extra=plumes,eyer=.20)
