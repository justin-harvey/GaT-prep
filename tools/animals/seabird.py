"""Four birds of the open sea, always in the air, from one shape (measures from the Cornell Lab and the British Trust for Ornithology).
Yellow-legged gull: 60 cm long, wings 1.4 m. Arctic tern: 35 cm, wings 80 cm, long forked tail. Northern gannet: 92 cm, wings 1.8 m. Black-browed albatross: 85 cm, wings 2.2 m.
Sculpted about 1 unit long, lying flat, then shrunk."""
from bird import *
def make(name,scale,body,head,hr,beak,eye,iris,wing,tail,colors,mark=None,face=None,legs=None,brow=None,beakcol=None,neck=.06,lid='#d9d6d0',rim='#2a2422',meta={},tilt_=3):
    """body: balls from the chest to the tail. beak: balls from the face to the tip, and how it bends"""
    HD=Head(head,tilt_); ex_,ey_,ez_=eye; EYE=Eye(HD.out((ex_*hr,ey_*hr,ez_*hr)),hr*.150,yaw=-60,pitch=3,roll=0,up=.32,low=.42)
    def torso(p): x,y,z=p; d=chain((x*.96,y,z),body,.07); return smin(d,cap(p,body[0][0],(0,head[1]-.01,head[2]+hr*.4),body[0][1]*.86,hr*.90),neck)
    def F0(p): x,y,z=HD(p); d=ell((x,y,z),(0,0,0),(hr*.86,hr*.88,hr*1.10)); d=smin(d,ell((x,y,z),(0,-hr*.12,-hr*.85),(hr*.40,hr*.40,hr*.60)),hr*.35); return smin(torso(p),d,.035)
    seat(EYE,F0); F=lambda p:EYE.carve(F0(p),p,1.12)
    zs=[-c[2] for c,_ in beak]; ws=[c[1]-r*.15 for c,r in beak]
    def bk(p): x,y,z=HD(p); d=chain((x*1.35,y,z),beak,.012); return groove(d,abs(y-np.interp(-z,zs,ws)),deep=.004,wide=.0011)
    def bp(v,n): x,y,z=HD(tuple(v.T)); P=Paint(len(v),'#f2b632'); beakcol(P,x,y,z,hr); P.g[:]=.35; return P
    def paint(v,n):
        p=tuple(v.T.astype(float)); X,Y,Z=HD(p); P=Paint(len(v),'#fbfaf7'); K=Paint(len(v),colors['back']); P.on('#d9dde4',ss(-.2,-.9,n[:,1])*.35)
        if face: face(P,K,p,(X/hr,Y/hr,Z/hr),EYE)
        near=ss(1.8,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near,0,1); P.ink=K.c; P.g[:]=np.maximum(P.g,.10); return P
    def mk(v): p=tuple(np.asarray(v,float).T); X,Y,Z=HD(p); return mark(p,(X/hr,Y/hr,Z/hr),EYE)*1.
    tz=body[-1][0]; nk=(0,(body[0][0][1]+head[1])/2,(body[0][0][2]+head[2])/2-.02)
    o=dict(HD=HD,EYE=EYE,body=F,beak=bk,beakpaint=bp,paint=paint,mark=mk if mark else None,hips=((0,0,.04),(0,0,-.14),(0,0,.22),.11),neck=[((0,body[0][0][1],body[0][0][2]-.02),.07),((0,head[1]-.004,head[2]+hr*.8),.05)],
     iris=iris,lid=lid,rim=rim,box=((-.24,-.24,-.62),(.24,.24,.62)),beakbox=((-.05,head[1]-.14,-.75),(.05,head[1]+.08,head[2]-hr*.55)),lens=.12,zoom=2.4,stiff=.10,
     wing=wing,tail=tail,meta=dict(face=[0,head[1],head[2]-.02],zoom=.62,r=.72,fit=1.0,mid=0,height=.5,flies=1,level=0,walk=dict(stride=.25,lift=.03),eat=[0,0],call=[.0,.2],hold=.6)|meta,res=.0092,tris=(4600,1000),least=(.0055,.012),beaktris=(1200,260))
    if legs: o['legs']=legs
    bird(name,o,scale)
