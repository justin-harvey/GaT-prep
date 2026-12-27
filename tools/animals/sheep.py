"""One of the first sheep people kept, about 11,000 years ago. The first farm sheep looked much like wild mouflon: brown, with hair instead of wool. About 28 in (70 cm) at the shoulder.
Shaped from the oryx, with a stockier body, a short tail and curled horns."""
from longago import *
import oryx as O
from oryx import HD,EYE,EAR,ears,legs,head,BONES,META,fine
TL=[((0,1.03,.53),.040),((0,.96,.60),.034),((0,.87,.62),.018)]
def torso(p):
    x,y,z=p; q=(x/1.10,y+.012,z); f=(1-abs(np.sin(z*23+x*12+np.sin(y*17)*.9)))**1.6*.010; return smin(O.torso(q)-.012-f*ss(.60,.72,y),chain((x*.8,y,z),[((0,1.06,-.62),.13),((0,.86,-.50),.15)],.05),.06)
def F(p): a,b=legs(p); d=smin(smin(torso(p),a,.04),b,.045); d=smin(d,chain((p[0]*.7,p[1],p[2]),TL,.03),.03); d=smin(d,head(p),.03); return smin(d,ears(p)[0],.010)
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); hd=ss(.012,.0,head(p)); P=Paint(len(v),'#9a6238'); w=.05*blots(p,6.); P.on('#7a4a2a',ss(.98,1.14,y+w)*.6); P.on('#6b3f26',ss(-.44,-.62,z)*ss(1.05,.9,y)*(hd<.5)*.7); P.on('#e6cda6',ss(.05,-.22,abs(z-.02))*ss(.86,.98,y)*0); P.on('#efdfc2',ss(.70,.60,y+w)*ss(-.25,-.12,z)*ss(.32,.2,z)); P.on('#efdfc2',ss(.40,.30,y)*.95); P.on('#efdfc2',ss(.44,.52,z)*ss(1.05,.9,y)*ss(.6,.75,y)*.9)
    P.on('#e9d6b8',ss(.14,.05,L((z-.02)*.8,(y-1.02)))*ss(.10,.2,abs(x))*.75); P.on('#c9a27c',hd*ss(-.12,-.22,Z)*.6); P.on('#f0e4cc',hd*ss(-.20,-.27,Z)*.85); P.on('#1c1412',ss(.003,.0,ell((abs(X),Y,Z),(.031,-.021,-.303),(.0085,.0125,.014)))); P.on('#3a2a24',ss(.056,.048,y),.3); e,q=ears(p); k=ss(.005,.0,e); P.on('#e2c6ae',k*ss(.004,-.006,q[2])*.8); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near+.4*k,0,1); P.g=np.maximum(P.g,.05); return P
if __name__=='__main__':
    names=[b['name'] for b in BONES]; N=len(names); hd=names.index('head'); horn=[(HD.out(q),r) for q,r in(((.040,.045,.060),.046),((.070,.130,.095),.045),((.120,.165,.185),.042),((.175,.110,.265),.036),((.205,.0,.255),.029),((.205,-.080,.170),.021),((.190,-.100,.080),.012),((.180,-.080,.030),.003))]
    ex=[EYE.ball(('#b9853a','#6b4a18'),'#2a1a0a','#060303','#1c1210',hd,N,lids(names),'#6b4630','#241814')]+EYE.rim(F,'#241814',hd,N,wide=.20,tear=.2)+[tube(h,'#a58c66',hd,N,'#5f4c38',rings=16,deep=.16,seg=12) for h in(horn,flip(horn))]
    build('sheep',[dict(F=F,tris=(8500,1900))],paint,BONES,(-.42,-.01,-1.30),(.42,1.60,.78),Lens(HD.out((0,-.02,-.10)),.22,2.4),{**META,'face':[0,1.24,-.93]},ex,stiff=lambda p:ss(.12,.05,HD(p)[2])*ss(.07,.02,head(p)),res=.0105,size=1.05,least=(fine(.007,.014),fine(.015,.03)),most=(fine(.05,.09),fine(.10,.17)),scale=.60)
