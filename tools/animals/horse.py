"""A working horse of the 1920s, for the Fort Time Machine: about 1.55 m at the shoulder. His shape starts from the zebra's. He wears a collar, straps and a bridle."""
import zebra as Z
from hoofed import *
HD=Z.HD; EYE=Eye(HD.out((.0800,.020,-.012)),.0270,yaw=-64,pitch=2,roll=8,up=.27,low=.42); Z.EYE=EYE
EAR=HD.out((.052,.060,.150)); ears=lambda p:ear(p,EAR,(-14,6,-12),(.030,.078,.026))
def body(p):
    a,b=Z.legs(p); d=smin(Z.torso(p),a,.06); d=smin(d,b,.06); d=smin(d,Z.head(p),.05); d=smin(d,chain(p,Z.TAIL[:3],.03),.03); return smin(d,ears(p)[0],.012)
def hairs(p):
    x,y,z=p; s=y*Z.AX[0]+z*Z.AX[1]; wave=(abs(np.sin(s*44+y*9))**1.5)*.008; o=None
    for (a,_),(b,_) in zip(Z.LINE,Z.LINE[1:]):                                                # the mane falls to one side
        for q in(cap((x*2.0,y,z),(.02,a[1]+.004,a[2]),(.02,b[1]+.004,b[2]),.040),cap((x*2.2-.0,y,z),(.215,a[1]-.085,a[2]-.02),(.215,b[1]-.085,b[2]-.02),.052)): o=q if o is None else smin(o,q,.05)
    o=o+wave; f=HD.out((.0,.075,.075)); f2=HD.out((.012,.066,-.060)); return smin(o,cap((x*1.2,y,z),f,f2,.030,.012)+wave*.5,.02)
def tail(p):
    x,y,z=p; t=chain(p,[((0,1.235,.655),.030),((0,1.13,.735),.042),((0,.95,.775),.052),((0,.72,.780),.055),((0,.52,.770),.030)],.04); a=np.arctan2(x,z-.77); return t+abs(np.sin(a*5+y*14))*.008
N0=(Z.AX[0],Z.AX[1]); C0=(1.115,-.600)
def collar(p): s=(p[1]-C0[0])*.35+(p[2]-C0[1])*-.94; return smax(abs(Z.torso(p)-.022)-.026,abs(s)-.050,.030)
def straps(p):
    x,y,z=p; t=Z.torso(p); on=lambda e,o=.010:smax(abs(t-o)-.006,e,.003); d=on(abs(z+.16)-.024); d=np.minimum(d,on(np.maximum(abs(y-1.02-.02*z)-.022,np.maximum(-.60-z,z-.66)),.012)); d=np.minimum(d,on(np.maximum(abs(x)-.022,np.maximum(np.maximum(-.52-z,z-.60),1.1-y)),.010)); return np.minimum(d,on(np.maximum(abs(z-.42)-.020,1.0-y)))
def bridle(p):
    X,Y,Q=HD(p); h=Z.head(p); br=lambda e:smax(abs(h-.006)-.006,e,.003); far=Q-.17; d=br(np.maximum(abs(Q+.245)-.014,far)); d=np.minimum(d,br(np.maximum(abs(Q-.110+.0*Y)-.013,far))); d=np.minimum(d,br(np.maximum(np.maximum(abs(Y+.050+.10*(Q+.06))-.012,-.25-Q),Q-.11))); return d
def coat(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Q=HD(p); hd=ss(.012,.0,Z.head(p)); P=Paint(len(v),'#8a4b2a'); P.on('#a65f34',ss(.9,.7,abs(y-1.0)+abs(z-.05)*.5)*.5); P.on('#2a1a16',ss(.62,.40,y)*.92); P.on('#f3ece2',ss(.26,.20,y)*(z>0)*(x>0)); P.on('#3a2a22',ss(.062,.050,y)); P.on('#5b2f1c',ss(1.15,1.38,y)*(z>-.4)*.3)
    P.on('#f6f0e6',hd*ss(.030,.018,abs(X)+.10*np.clip(-.2-Q,0,.2))*ss(-.02,.02,Y)*ss(-.33,-.28,Q)*ss(.10,.06,Q)); P.on('#4a332c',hd*ss(-.29,-.37,Q)*.85); P.on('#150d0b',ss(.004,.0,ell((abs(X),Y,Q),(.046,-.026,-.417),(.0115,.018,.020)))); e,q=ears(p); P.on('#c99a80',ss(.006,.0,e)*ss(.004,-.006,q[2])*.7); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near,0,1); P.g[:]=np.maximum(P.g,.16); return P
def plain(c,g=.12): return lambda v,n:(lambda P:(P.g.__setitem__(slice(None),g),P)[1])(Paint(len(v),c))
if __name__=='__main__':
    names=[b['name'] for b in Z.BONES]; N=len(names); hd=names.index('head'); M={k:v for k,v in Z.META.items()}; M.update(lid=EYE.hinge(),height=1.60,grazes=-1.02,sniff=.30)
    ex=[EYE.ball(('#4a2c1a','#22120a'),'#1a0f0a','#050303','#1c1210',hd,N,lids(names),'#6b3a22','#120c0c')]+EYE.rim(body,'#171011',hd,N,wide=.18,tear=.2); st=lambda p:ss(.16,.07,HD(p)[2])*ss(.07,.02,Z.head(p))
    build('horse',[dict(F=body,tris=(8500,1700),paint=coat),dict(F=hairs,tris=(1800,340),paint=plain('#211614',.22),box=((-.30,1.0,-1.40),(.30,1.80,-.2))),dict(F=tail,tris=(700,140),paint=plain('#211614',.22),box=((-.25,.35,.5),(.25,1.4,1.0))),dict(F=collar,tris=(900,160),paint=plain('#4a2c1c',.35),box=((-.5,.5,-1.0),(.5,1.6,-.2))),dict(F=straps,tris=(1700,240),paint=plain('#2a1d18',.4),res=.0085),dict(F=bridle,tris=(900,120),paint=plain('#2a1d18',.4),res=.0070,box=((-.25,.8,-1.6),(.25,1.8,-.7)))],None,Z.BONES,(-.36,-.01,-1.47),(.36,1.80,.85),Lens(HD.out((0,-.03,-.14)),.27,1.8),M,ex,stiff=st,res=.0105,size=1.15)
