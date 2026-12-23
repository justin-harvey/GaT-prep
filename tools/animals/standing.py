"""Birds that stand, wade or perch, from one shape: flamingo, spoonbill, ibis, pelican, toucan, kingfisher and the two eagles. Each has his own file with his numbers and colors."""
from bird import *
def curve(pts,n=5):
    """a smooth line of balls through a few balls"""
    P=np.array([[*c,r] for c,r in pts],float); P=np.concatenate([[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]]); o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False): a,b,c,d=P[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o.append(P[-2]); return [((q[0],q[1],q[2]),max(.002,q[3])) for q in o]
def leaf(a,b,d):
    """the outline of a folded wing from the shoulder a to the tip b, both (z, y)"""
    a,b=np.array(a,float),np.array(b,float); u=b-a; l=np.linalg.norm(u); u/=l; w=np.array([-u[1],u[0]]); w=w if w[1]>0 else -w
    return [tuple(a+u*l*s+w*d*c) for s,c in((-.02,.0),(.02,.34),(.14,.52),(.40,.50),(.68,.30),(.90,.12),(1,.0),(.90,-.12),(.70,-.26),(.45,-.44),(.22,-.50),(.06,-.34))],a,u,w,l
def make(name,scale,body,head,hr,pitch,necks,neckr,beak,bent,eye,iris,colors,paint,beakcol,fold,foldcol,wing,legs,meta,tail=None,mark=None,beakflat=1.35,beakmark=None,level=20,skull=(.88,.90,1.12),puff=(),lens=.12,zoom=2.4,lid='#8a8078',rim='#2a2422',res=.0092,tris=(5600,1300),eyer=.17,box=((-.30,.10,-.50),(.30,1.08,.50)),beakbox=None,beakf=None,extra=None,least=(.0055,.012),thick=.012,tilted=None,beakres=.0045,beaktris=(1500,340),noslit=False,yaw=-62,open_=(.32,.42)):
    HD=Head(head,pitch); EYE=Eye(HD.out(tuple(c*hr for c in eye)),hr*eyer,yaw=yaw,pitch=3,roll=2,up=open_[0],low=open_[1])
    nk=curve([(c,r) for c,r in neckr],4) if neckr else []
    def torso(p):
        x,y,z=p; d=chain((x*.98,y,z),body,.08)
        for c,r,k in puff: d=smin(d,ell(mir(p),c,r),k)
        return d
    def F0(p):
        d=torso(p); x,y,z=HD(p)
        if nk: d=smin(d,chain(p,nk,.012),.055)
        h=ell((x,y,z),(0,0,0),tuple(hr*c for c in skull)); return smin(d,smin(h,ell((x,y,z),(0,-hr*.14,-hr*.80),(hr*.44,hr*.42,hr*.60)),hr*.35),hr*.45)
    seat(EYE,F0); F=lambda p:EYE.carve(F0(p),p,1.12)
    line=[(-c[2],c[1]+bent*r) for c,r in beak]
    def bk(p):
        if beakf: return beakf(HD(p))
        x,y,z=HD(p); d=chain((x*beakflat,y,z),curve(beak,4),.008); return d if noslit else groove(d,abs(y-np.interp(-z,[a for a,_ in line],[b for _,b in line])),deep=.004,wide=.0010)
    def bp(v,n): X=HD(tuple(v.T)); P=Paint(len(v),'#d08040'); P.g[:]=.32; beakcol(P,*X); P.ink=Paint(len(v),'#1a171c').c; return P
    def pt(v,n):
        p=tuple(v.T.astype(float)); q=tuple(c/hr for c in HD(p)); P=Paint(len(v),colors[0]); K=Paint(len(v),colors[1]); paint(P,K,p,q,EYE,n); near=ss(1.8,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near,0,1); P.ink=K.c; P.g[:]=np.maximum(P.g,.10); return P
    mk=(lambda v:(lambda p:mark(p,tuple(c/hr for c in HD(p)),EYE)*1.)(tuple(np.asarray(v,float).T))) if mark else None
    ln,a,u,w,l=leaf(*fold)
    def fp(v,n):
        d=np.stack([v[:,2]-a[0],v[:,1]-a[1]],1); s=d@u/l; c=d@w/fold[2]; P=Paint(len(v),colors[1]); foldcol(P,s,c); row=np.sin(c*26+s*5)*ss(.42,.62,s+.30*(.2-c)); P.c*=1-.16*np.clip(row,0,1)[:,None]; sc=np.sin(s*44)*np.sin(c*17+s*9); P.c*=1+.05*(sc*ss(.6,.4,s))[:,None]; P.g[:]=.12; return P
    zs=[q[0] for q in ln]; ys=[q[1] for q in ln]; sh=(abs(body[0][1])*.62,a[1]-.01,a[0]+.03)
    bones=[(c,r) for c,r in necks]; lo,hi=box; bb=beakbox or ((-.10,HD.at[1]-.45,HD.at[2]-.72),(.10,HD.at[1]+.16,HD.at[2]-hr*.45))
    m0=dict(face=[0,head[1],head[2]-.02],zoom=.62,r=.58,mid=.52,height=1.,waddle=.05,level=level*np.pi/180,hold=.9); m0.update(meta); wing=dict(wing); wing.setdefault('S',sh); wing.setdefault('pitch',level)
    o=dict(HD=HD,EYE=EYE,body=F,beak=bk,beakpaint=bp,beakmark=beakmark and (lambda v:beakmark(*HD(tuple(np.asarray(v,float).T)))),paint=pt,mark=mk,hips=((0,body[1][0][1],body[1][0][2]),body[0][0],body[-2][0],body[1][1]*.8),neck=bones,iris=iris,lid=lid,rim=rim,box=box,beakbox=bb,beakres=beakres,beaktris=beaktris,lens=lens,zoom=zoom,stiff=hr*1.35,
     fold=dict(at=sh,env=torso,t0=.005,thick=thick,line=ln,box=((min(ys)-.03,min(zs)-.03),(max(ys)+.03,max(zs)+.03)),paint=fp),wing=wing,legs=legs,meta=m0,res=res,tris=tris,least=least)
    if tail: o['tail']=tail
    if extra: o['extra']=extra
    bird(name,o,scale)
