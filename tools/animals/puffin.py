"""The Atlantic puffin: about 25 cm tall, wings about 55 cm across (Cornell Lab). Sculpted 1 unit tall, then shrunk.
A round black-and-white bird with gray cheeks, a sad-looking eye and a tall, striped beak."""
from bird import *
HD=Head((0,.862,-.085),2); EYE=Eye(HD.out((.098,.030,-.060)),.0165,yaw=-62,pitch=4,roll=6,up=.34,low=.44)
def torso(p):
    x,y,z=p; m=mir(p); d=chain((x/.95,y,z),[((0,.640,-.075),.165),((0,.530,.020),.182),((0,.420,.165),.130),((0,.350,.300),.060)],.09)
    d=smin(d,ell(m,(.075,.385,.030),(.075,.095,.085)),.06); return smin(d,cap(p,(0,.70,-.06),(0,.82,-.075),.128,.112),.07)
def head(p):
    x,y,z=HD(p); d=ell((x,y,z),(0,.005,.0),(.116,.112,.128)); d=smin(d,ell(mir((x,y,z)),(.050,-.035,-.045),(.062,.070,.070)),.035); d=smin(d,ell((x,y,z),(0,-.012,-.10),(.045,.070,.060)),.035); return EYE.carve(d,p,1.10)
body=lambda p:smin(torso(p),head(p),.05)
def beak(p):
    x,y,z=HD(p); q=-z; h=np.interp(q,[.08,.12,.17,.22,.255,.275],[.078,.086,.078,.055,.030,.006]); c=np.interp(q,[.08,.17,.22,.275],[-.008,-.006,-.014,-.034]); t=np.interp(q,[.08,.14,.22,.275],[.040,.033,.020,.006])
    d=(L(x/t,(y-c)/h)-1)*np.minimum(t,h)*.8; d=smax(d,-z-.275,.004); d=smax(d,z+.095,.004); w=np.interp(q,[.09,.2,.27],[-.020,-.020,-.034]); a=abs(((q-.158)/.026+.5)%1-.5)*.026
    return groove(smin(d,np.where((q>.14)&(q<.23)&(y>w),d+.0016*np.cos(np.pi*np.clip(a/.005,0,1)),d),.001),abs(y-w))
def beakpaint(v,n):
    x,y,z=HD(tuple(v.T)); q=-z+1.6*(y+.01)**2; P=Paint(len(v),'#ea5a2a'); P.on('#4c5f7c',ss(.192,.188,q)); P.on('#f3d9a0',ss(.007,.004,abs(q-.150))); P.on('#f9cf62',ss(.0070,.0045,abs(q-.194))); P.on('#f8b04a',ss(.0045,.0025,abs(q-.226))); P.on('#f6a63c',ss(.018,.010,L(q-.150,y+.026))); P.g[:]=.35; return P
def mark(v):
    p=tuple(np.asarray(v,float).T); x,y,z=p; X,Y,Z=HD(p); ax=abs(x); q=np.stack([ax/.95,Y,Z],-1); q/=np.linalg.norm(q,axis=-1,keepdims=True)+1e-9; u=np.array([1,-.16,-.34]); cheek=(np.arccos(np.clip(q@(u/np.linalg.norm(u)),-1,1))-.86)*.12
    a=np.arctan2(ax,-(z-.45*(.55-y))); back=(a-1.60+.05*np.sin(y*40))*.16; collar=y-.735+.12*(z+.07); return np.maximum(back,np.where(Y>-.115,np.maximum(collar,-.03),collar))*1. if 0 else np.minimum(np.maximum(back,collar),np.where(Y>-.16,cheek,.05))
def paint(v,n):
    p=tuple(v.T.astype(float)); X,Y,Z=HD(p); P=Paint(len(v),'#faf8f4'); K=Paint(len(v),'#262530'); P.on('#d3d6dc',ss(-.14,-.07,Y)); P.on('#b9bec9',ss(-.02,.05,Z)*ss(-.10,-.04,Y)); K.on('#34323f',ss(.6,.3,p[1])*.7)
    r=L(*EYE.local(p))/EYE.r; near=ss(1.9,1.4,r); P.on('#4a4a58',ss(.008,.002,L((Y-.030+(Z+.06)*-.25),0))*ss(-.050,-.035,Z)*ss(.062,.045,Z)*.75); P.on('#e2502e',ss(1.75,1.45,r)*ss(.9,1.1,r)); P.on('#59616f',tri(p,EYE,1.35)); P.lit=np.clip(.6*near,0,1); P.ink=K.c; P.g[:]=np.maximum(P.g,.10); return P
def tri(p,E,k):
    x,y,z=E.local(p); return ss(.004,.0,abs(x)-.004-np.clip(.034-y,0,.02)*.35)*ss(.018,.021,y)*ss(.036,.031,y)
env=lambda p:torso(p); LINE=[(-.150,.640),(-.110,.690),(-.010,.665),(.130,.560),(.250,.440),(.375,.300),(.300,.315),(.160,.350),(.030,.420),(-.090,.520)]
def foldpaint(v,n):
    z,y=v[:,2],v[:,1]; P=Paint(len(v),'#23222c'); s=(z*.72-y*.69); P.on('#3a3946',ss(.3,.9,np.sin((z*.69+y*.72)*95+s*8))*ss(-.35,-.20,s)*.45); P.on('#efece6',ss(.012,.004,abs(poly(z,y,LINE)+.012))*ss(.60,.50,y)*ss(.38,.44,y)*ss(.10,-.0,z)*.0); return P
def col(k,q,t,top): return ('#24232d' if top else '#8d8c98') if t<.93 or k=='prim' else ('#3a3945' if top else '#a9a8b2')
if __name__=="__main__":
    bird('puffin',dict(HD=HD,EYE=EYE,body=body,beak=beak,beakpaint=beakpaint,paint=paint,mark=mark,hips=((0,.500,.05),(0,.62,-.06),(0,.40,.18),.15),neck=[((0,.700,-.065),.12),((0,.780,-.070),.10)],iris=('#8a5a34','#3e2614'),lid='#b9bcc6',rim='#c9472b',
     box=((-.25,.20,-.27),(.25,1.0,.40)),beaktris=(2600,500),beakbox=((-.07,.72,-.40),(.07,1.0,-.14)),lens=.16,zoom=2.0,stiff=.13,
     fold=dict(at=(.10,.62,-.05),env=env,t0=.006,thick=.013,line=LINE,box=((.27,-.18),(.72,.40)),paint=foldpaint),
     wing=dict(S=(.115,.625,-.045),arm=(.20,.24,.18),sweep=(.03,-.02,.07),chord=(.28,.20,.09),prim=(9,.40,.046),sec=(9,.27,.050),cov=lambda u,c,top:'#262530' if top else '#a3a2ad',col=col,pitch=46),
     tail=dict(base=(0,.375,.275),deg=38,n=7,long=.15,wide=.034,spread=34,col=lambda q,t,top:'#23222c'),
     legs=dict(hip=(.078,.380,.030),heel=(.080,.165,.070),foot=(.082,.030,-.005),thigh=.062,shank=.021,color='#ef6a2c',feathers='#faf8f4',toes='web',web='#f0793a',long=(.120,.150,.115),back=0,spread=27),
     meta=dict(face=[0,.86,-.12],zoom=.62,r=.62,mid=.52,height=1.,waddle=.10,level=46*np.pi/180,walk=dict(stride=.30,lift=.05),eat=[-.5,-.6],call=[.10,.40],bob=.05,hold=.95),res=.0100,tris=(6000,1400),least=(.0055,.012)),.27)
