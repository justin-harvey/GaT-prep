"""The great white pelican: over 1 m tall, wings up to 3 m, a huge beak with a yellow pouch under it (Smithsonian's National Zoo)."""
from standing import *
def paint(P,K,p,q,E,n): r=L(*E.local(p))/E.r; P.on('#f6ddb0',ss(.62,.50,p[1])*ss(.62,.50,p[1])*ss(-.10,-.24,p[2])*.45); P.on('#f3a99b',ss(3.2,2.2,r)*ss(.35,-.05,q[2])); P.on('#e9e4dc',ss(-.3,-.9,n[:,1])*.5)
def bf(X):
    x,y,z=X; q=-z; c=np.interp(q,[.03,.20,.44,.49],[-.006,-.012,-.022,-.040]); up=np.interp(q,[.03,.08,.20,.46,.50],[.030,.022,.0115,.0080,.0030]); lo=np.interp(q,[.03,.10,.20,.32,.44,.50],[.030,.062,.066,.046,.013,.003]); w=np.interp(q,[.03,.10,.25,.46,.50],[.034,.030,.024,.0165,.0050]); h=np.where(y>c,up,lo)
    d=(L(x/w,(y-c)/h)-1)*np.minimum(w,h)*.75; d=smax(d,-z-.500,.005); d=smax(d,z+.030,.004); return groove(d,abs(y-c),deep=.005,wide=.0012)
def bc(P,x,y,z): c=np.interp(-z,[.03,.20,.44,.49],[-.006,-.012,-.022,-.040]); P.on('#9fb0c4',np.ones(len(x))); P.on('#f0c24a',ss(c-.0002,c-.0030,y)); P.on('#f7d88a',ss(-.030,-.065,y)*ss(c-.002,c-.006,y)*.6); P.on('#e58a7c',ss(.006,.002,abs(y-c-.0075))*(y>c)*.8); P.on('#e2553c',ss(-.480,-.488,z)); P.on('#f3b05a',ss(-.075,-.045,z)*.6)
if __name__=="__main__":
    make('pelican',1.20,[((0,.460,-.135),.135),((0,.440,.0),.185),((0,.400,.155),.155),((0,.355,.300),.050)],(0,.925,-.165),.056,-34,
     [((0,.560,-.190),.07),((0,.700,-.215),.045),((0,.830,-.130),.040),((0,.905,-.130),.038)],[((0,.500,-.165),.105),((0,.590,-.225),.068),((0,.700,-.215),.047),((0,.830,-.130),.0400),((0,.910,-.125),.0400)],
     [((0,0,-.03),.02),((0,0,-.5),.01)],0,(.70,.24,-.30),('#7a4a2a','#3e2413'),('#fcfaf5','#fcfaf5'),paint,bc,
     ((-.185,.500),(.360,.345),.265),lambda P,s,c:(P.on('#f3ede2',ss(.3,.8,s)*.6),P.on('#25232a',np.maximum(ss(.93,.96,s),ss(-.36,-.42,c)*ss(.35,.5,s)))),
     dict(arm=(.34,.42,.22),sweep=(-.01,-.05,.08),chord=(.33,.26,.11),prim=(9,.44,.060),sec=(14,.26,.056),cov=lambda u,c,top:'#fcfaf5',col=lambda k,q,t,top:'#25232a' if (k=='prim' or not top or t>.80) else '#f7f3ea',slots=.7),
     dict(hip=(.080,.330,.030),heel=(.085,.150,.075),foot=(.088,.028,.005),thigh=.064,shank=.0230,color='#eec07c',feathers='#fcfaf5',toes='web',web='#f3cc8c',long=(.120,.145,.115),back=.03,spread=30),
     dict(r=.66,mid=.50,walk=dict(stride=.24,lift=.05),eat=[-.3,-.3,-.3,-.3],call=[.05,.05,.05,.30],bob=.03,waddle=.07,tailw=.6,face=[0,.90,-.26],zoom=.42),tail=dict(base=(0,.365,.290),deg=16,n=9,long=.13,wide=.034,spread=44,col=lambda q,t,top:'#fcfaf5'),beakf=bf,level=14,lid='#f3b3a4',rim='#8a4a3c',box=((-.32,.10,-.45),(.32,1.05,.50)),beakbox=((-.07,.45,-.72),(.07,1.02,-.16)),beaktris=(2200,460),eyer=.145,yaw=-64)
