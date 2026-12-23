"""The toco toucan: about 60 cm long, and his orange beak is a third of that (San Diego Zoo). Black, with a white bib, blue skin around the eye and red under the tail."""
from standing import *
def mark(p,q,E):
    x,y,z=p; return -np.where(y>.45,np.minimum(np.minimum(y-.640+.55*np.clip(z+.12,-.1,.2)*0+.10*abs(x)/.12*0,.985-y),-.075-z+.10*ss(.80,.66,y)*0+.42*(abs(x)*0)+.055*ss(.62,.76,y)),-.05)
def paint(P,K,p,q,E,n):
    r=L(*E.local(p))/E.r; P.on('#fbe9a8',ss(.70,.64,p[1])*.7); P.on('#e2502e',ss(.655,.640,p[1])*.8); K.on('#2c2a33',ss(-.4,.6,n[:,1])*.7); K.on('#e0402e',ss(.36,.31,p[1])*ss(.02,.07,p[2])*ss(.0,-.3,n[:,1])); K.on('#f4f1ea',ss(.03,.012,abs(p[1]-.40))*ss(.2,.7,n[:,2])*ss(.12,.16,p[2]))
    for c in(P,K): c.on('#f08a2e',ss(3.3,3.0,r)); c.on('#3f86c9',ss(1.95,1.7,r))
def bf(X):
    x,y,z=X; q=-z; T=.485; up=np.interp(q,[.05,.12,.25,.38,.46,.49],[.072,.082,.078,.058,.024,.002]); lo=np.interp(q,[.05,.12,.25,.38,.46,.49],[.085,.080,.062,.040,.018,.002]); c=np.interp(q,[.05,.20,.35,.45,.49],[-.004,.004,-.012,-.050,-.080]); w=np.interp(q,[.05,.12,.30,.42,.49],[.046,.043,.031,.018,.004]); h=np.where(y>c,up,lo)
    d=(L(x/w,(y-c)/h)-1)*np.minimum(w,h)*.75; d=smax(d,-z-T,.006); d=smax(d,z+.060,.004); m=c-.030; return groove(d,abs(y-m),deep=.005,wide=.0012)
def bc(P,x,y,z): c=np.interp(-z,[.05,.20,.35,.45,.49],[-.004,.004,-.012,-.050,-.080]); P.on('#f08a2c',np.ones(len(x))); P.on('#f7b43c',ss(.030,.060,y-c)*.9); P.on('#e3602a',ss(-.030,-.055,y-c)*.6); P.g[:]=.42
if __name__=="__main__":
    make('toucan',.36,[((0,.650,-.075),.128),((0,.540,-.010),.158),((0,.415,.070),.125),((0,.310,.140),.050)],(0,.845,-.090),.102,4,
     [((0,.735,-.085),.11),((0,.800,-.085),.09)],[((0,.700,-.080),.120),((0,.780,-.085),.106),((0,.840,-.085),.096)],
     [((0,0,-.03),.02),((0,0,-.5),.01)],0,(.80,.20,-.42),('#3f86c9','#2b5f96'),('#fbf9f2','#1d1b22'),paint,bc,
     ((-.140,.700),(.200,.300),.225),lambda P,s,c:(P.on('#2c2a33',ss(-.2,.5,c)*.6)),
     dict(arm=(.17,.20,.14),sweep=(.02,-.02,.06),chord=(.27,.21,.10),prim=(9,.30,.052),sec=(10,.24,.052),cov=lambda u,c,top:'#1d1b22',col=lambda k,q,t,top:'#1d1b22' if top else '#3a3840'),
     dict(hip=(.066,.360,.030),heel=(.072,.190,.065),foot=(.072,.030,.0),thigh=.052,shank=.0200,color='#7f97b4',feathers='#1d1b22',toes='x3',long=(.090,.105,.090),back=.07,spread=22),
     dict(r=.66,fit=.82,mid=.50,walk=dict(stride=.22,lift=.05),eat=[-.4,-.4],call=[.05,.45],bob=.04,face=[0,.83,-.22],zoom=.45),tail=dict(base=(0,.330,.125),deg=64,n=7,long=.34,wide=.036,spread=12,col=lambda q,t,top:'#1d1b22'),mark=mark,beakf=bf,beakmark=lambda x,y,z:np.maximum(np.minimum(-z-.375-.35*np.clip(y+.02,-.1,.05),y-np.interp(-z,[.05,.20,.35,.45,.49],[-.004,.004,-.012,-.050,-.080])+.055),.082+z),level=48,lid='#3f86c9',rim='#1d2c44',lens=.17,zoom=1.9,box=((-.26,.15,-.36),(.26,1.05,.32)),beakbox=((-.07,.62,-.66),(.07,1.02,-.12)),beaktris=(2400,520),eyer=.15,least=(.0055,.012),yaw=-70)
