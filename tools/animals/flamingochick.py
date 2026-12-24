"""The flamingo chick from Be the Flamingo: gray and fluffy, with a short straight beak and short legs. He turns pink years later. About 26 cm tall."""
from standing import *
def paint(P,K,p,q,E,n):
    P.on('#f1edea',ss(.33,.22,p[1])*.75); P.on('#e9e5e2',ss(-.25,-1.0,q[2])*.7); P.on('#a9a3a3',ss(.42,.52,p[1])*ss(.0,.14,p[2])*.35)
    f=np.sin(p[0]*95+np.sin(p[1]*61)*1.3)*np.sin(p[1]*88+p[2]*40)*np.sin(p[2]*92+np.sin(p[0]*47)); P.c*=1+.055*(f*ss(1.1,1.5,L(*E.local(p))/E.r))[:,None]   # tufts of down
def bc(P,x,y,z): P.on('#a79ba0',np.ones(len(x))); P.on('#4a4248',ss(-.105,-.128,z)*.9)
if __name__=="__main__":
    make('flamingochick',.36,[((0,.355,-.075),.115),((0,.360,.020),.148),((0,.352,.095),.120),((0,.350,.170),.045)],(0,.640,-.150),.076,-4,
     [((0,.390,-.105),.075),((0,.470,-.165),.052),((0,.530,-.165),.046),((0,.585,-.150),.046),((0,.635,-.140),.046)],[((0,.380,-.095),.088),((0,.450,-.150),.060),((0,.510,-.160),.049),((0,.570,-.148),.047),((0,.630,-.145),.050)],
     [((0,-.012,-.056),.0270),((0,-.014,-.082),.0225),((0,-.020,-.106),.0170),((0,-.029,-.128),.0100),((0,-.035,-.140),.0050)],-.15,(.70,.16,-.42),('#3a2f33','#1c1518'),('#d3cecb','#b9b3b2'),paint,bc,
     ((-.110,.395),(.120,.350),.105),lambda P,s,c:(P.on('#c9c3c1',ss(.2,.7,s)),P.on('#a8a2a2',ss(.85,.97,s)*.5)),
     dict(arm=(.05,.06,.04),sweep=(0,-.02,.03),chord=(.07,.06,.03),prim=(7,.06,.018),sec=(7,.05,.018),cov=lambda u,c,top:'#cdc7c5',col=lambda k,q,t,top:'#b0aaa9'),
     dict(hip=(.052,.275,.015),heel=(.056,.140,.050),foot=(.056,.020,.012),thigh=.050,shank=.0165,color='#a98f94',feathers='#ddd8d5',toes='web',web='#b39ba0',long=(.070,.082,.070),back=.02,spread=30),
     dict(r=.60,mid=.53,walk=dict(stride=.17,lift=.05),eat=[-.7,-.5,-.2,.1,.1],tip=.15,call=[.1,.1,.05,.05,.35],bob=.05,waddle=.10,tailw=.6),tail=dict(base=(0,.372,.165),deg=18,n=5,long=.05,wide=.022,spread=26,col=lambda q,t,top:'#c4bebc'),level=4,lid='#c3bdbb',rim='#6a6064',res=.0072,least=(.0050,.012),eyer=.20,box=((-.22,.10,-.36),(.22,.80,.36)),tris=(3600,900),beaktris=(700,220))
