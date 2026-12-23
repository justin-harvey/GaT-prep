"""The malachite kingfisher: only 13 cm long, bright blue on top, rusty below, with a long red beak and tiny red feet (Kruger National Park)."""
from standing import *
def mark(p,q,E):
    x,y,z=p; X,Y,Z=q; ax=abs(x); a=np.arctan2(ax,-(z-.60*(.52-y)*.6)); back=(a-1.55)*.17; cap=(Y-.30+.10*Z)*.15*1.; nape=smin(np.maximum((Z-.62-.30*np.clip(-Y,0,1))*.15,cap),9,.01); w=ss(-.85,-.40,Y); return nape*w+np.maximum(back,-.05)*(1-w)
def paint(P,K,p,q,E,n):
    X,Y,Z=q; ax=abs(X); P.on('#e98a34',np.ones(len(X))); P.on('#f7f3ea',ss(-.28,-.48,Y-.0*Z)*ss(-1.6,-1.2,Y)*ss(-.35,-.6,Z+.25*ax)); P.on('#f7f3ea',ss(.30,.18,L(Z-.72,(Y+.42)*.75))); P.on('#f0a65a',ss(.45,.30,p[1])*.5)
    K.on('#1f63c4',np.ones(len(X))); K.on('#2f86dd',ss(.2,.9,n[:,1])*.7); bar=np.sin((Z*1.0+Y*.55)*17); K.on('#123a7c',ss(.1,.8,bar)*(Y>.05)*.75); K.on('#4fc0dc',ss(-.1,-.8,bar)*(Y>.05)*.55); K.on('#45a5ea',ss(.09,.03,ax*.15)*ss(.62,.50,p[1])*.8); P.g[:]=.12; K.c[:]=K.c
def bc(P,x,y,z): P.on('#dc3a22',np.ones(len(x))); P.on('#b52a1c',ss(.004,.018,y)*.5); P.on('#ef6a3c',ss(-.012,-.03,y)*.5)
if __name__=="__main__":
    make('kingfisher',.13,[((0,.600,-.020),.150),((0,.470,.015),.185),((0,.330,.075),.135),((0,.230,.120),.055)],(0,.825,-.055),.142,0,
     [((0,.690,-.035),.13),((0,.750,-.040),.11)],[((0,.660,-.030),.145),((0,.750,-.042),.138),((0,.820,-.050),.125)],
     [((0,-.010,-.100),.0400),((0,-.012,-.200),.0330),((0,-.014,-.320),.0230),((0,-.018,-.440),.0110),((0,-.022,-.500),.0035)],-.1,(.78,.06,-.52),('#3a2418','#1c100a'),('#e98a34','#1f63c4'),paint,bc,
     ((-.085,.640),(.175,.235),.235),lambda P,s,c:(P.on('#1a4fa6',ss(.35,.8,s)*.8),P.on('#6cc3ee',ss(.55,.95,np.sin(s*36)*np.sin(c*17+s*7))*ss(.55,.40,s)*.85),P.on('#1c2c54',ss(.80,.95,s))),
     dict(arm=(.17,.20,.14),sweep=(.02,-.02,.06),chord=(.26,.20,.10),prim=(9,.30,.052),sec=(10,.22,.052),cov=lambda u,c,top:'#1f63c4' if top else '#e98a34',col=lambda k,q,t,top:'#1c3c7c' if top else '#7a6a68'),
     dict(hip=(.060,.285,.030),heel=(.062,.120,.050),foot=(.062,.024,.005),thigh=.040,shank=.0200,color='#e04a2c',feathers='#e98a34',toes='x3',long=(.075,.090,.075),back=.05,spread=18),
     dict(r=.64,fit=.86,mid=.52,walk=dict(stride=.18,lift=.05),eat=[-.4,-.4],call=[.05,.40],bob=.04,face=[0,.80,-.18],zoom=.46),tail=dict(base=(0,.245,.110),deg=58,n=6,long=.13,wide=.034,spread=16,col=lambda q,t,top:'#1a4fa6'),mark=mark,level=50,lid='#c97a34',rim='#1c1014',lens=.20,zoom=1.7,box=((-.26,.08,-.30),(.26,1.05,.28)),beakbox=((-.07,.66,-.62),(.07,.95,-.13)),beaktris=(1300,300),eyer=.165,least=(.0060,.013),yaw=-66,
     puff=[((.0,.905,.045),(.075,.055,.085),.05)])
