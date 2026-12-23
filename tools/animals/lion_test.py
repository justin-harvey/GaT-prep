import numpy as np,json,base64
from skimage.measure import marching_cubes
import fast_simplification as fs
def L(*a):return np.sqrt(sum(x*x for x in a))
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def ell(p,c,r):
    x,y,z=p;q=((x-c[0])/r[0],(y-c[1])/r[1],(z-c[2])/r[2]);k0=L(*q);k1=L(*(q[i]/r[i] for i in range(3)))+1e-9;return k0*(k0-1)/k1
def cap(p,a,b,r,s):
    a=np.array(a,float);b=np.array(b,float);d=b-a;t=np.clip(sum((p[i]-a[i])*d[i] for i in range(3))/(d@d),0,1);return L(*(p[i]-a[i]-t*d[i] for i in range(3)))-(r+(s-r)*t)
def chain(p,pts,k=.03):
    o=None
    for (a,r),(b,s) in zip(pts,pts[1:]):
        c=cap(p,a,b,r,s);o=c if o is None else smin(o,c,k)
    return o
def noise(x,y,z):return np.sin(x*31+np.sin(y*23)*1.3)*np.sin(z*27+y*19)
def body(p):
    x,y,z=p;m=(abs(x),y,z);q=(x/.74,y,z)
    d=chain(q,[((0,.80,-.52),.255),((0,.795,-.1),.225),((0,.835,.3),.19),((0,.83,.56),.205)],.12)
    d=smin(d,ell(p,(0,.70,-.60),(.15,.17,.17)),.09)
    d=smin(d,chain(p,[((0,.90,-.58),.19),((0,1.08,-.86),.125)]),.09)
    f=chain(m,[((.115,.80,-.52),.125),((.150,.50,-.43),.078),((.145,.21,-.475),.050),((.145,.085,-.49),.052)],.04);f=smin(f,ell(m,(.147,.052,-.545),(.070,.050,.105)),.035)
    h=chain(m,[((.095,.76,.52),.165),((.150,.51,.37),.092),((.140,.285,.625),.046),((.140,.095,.575),.043)],.05);h=smin(h,ell(m,(.142,.048,.515),(.064,.046,.100)),.035)
    d=smin(d,f,.075);d=smin(d,h,.085)
    for s in(-.036,-.012,.012,.036):
        for z0 in(-.625,.440):d=smax(d,-(cap(p if 0 else m,(.145+s*1.0+.012,.012,z0),(.145+s+.012,.075,z0+.012),.0045,.0045)),.012)
    d=smin(d,chain(p,[((0,.88,.72),.042),((0,.83,.84),.034),((0,.72,.94),.029),((0,.58,1.00),.026),((0,.43,1.04),.024),((0,.30,1.08),.022)],.03),.05)
    return smin(d,ell(p,(0,.225,1.115),(.045,.10,.052))+noise(*p)*.004,.02)
HS=1.2;HC=(0,1.10,-.90)
def headp(p):return tuple(HC[i]+(p[i]-HC[i])/HS for i in range(3))
def head(p):return head0(headp(p))*HS
def head0(p):
    x,y,z=p;m=(abs(x),y,z)
    d=ell(p,(0,1.155,-.965),(.128,.122,.160));d=smin(d,ell(m,(.070,1.110,-1.010),(.062,.058,.080)),.05)
    d=smin(d,cap((x/1.15,y,z),(0,1.160,-1.05),(0,1.118,-1.205),.062,.047),.05)
    d=smin(d,ell(m,(.034,1.078,-1.180),(.046,.042,.062)),.02);d=smin(d,ell(p,(0,1.036,-1.135),(.046,.032,.078)),.025)
    d=smax(d,-ell(m,(.030,1.050,-1.215),(.050,.0055,.05)),.008);d=smin(d,ell(m,(.060,1.198,-1.075),(.034,.016,.036)),.025)
    d=smax(d,-ell(m,(.066,1.172,-1.100),(.024,.019,.022)),.014)
    e=smax(ell(m,(.122,1.268,-.925),(.052,.058,.028)),-ell(m,(.125,1.268,-.953),(.036,.042,.022)),.012);return smin(d,e,.018)
def mane(p):
    x,y,z=p;a=np.arctan2(x,y-1.10)
    d=ell(p,(0,1.09,-.830),(.275,.290,.165));d=smin(d,ell(p,(0,.90,-.700),(.225,.300,.215)),.08);d=smin(d,ell(p,(0,1.10,-.62),(.115,.110,.24)),.07);d=smin(d,ell(p,(0,.72,-.74),(.125,.20,.12)),.06)
    r=np.hypot(x,y-1.08);w=np.clip((r-.07)/.13,0,1)
    d=d+(np.sin(a*17+z*13+np.sin(z*15)*1.2)*.0105+np.sin(a*31-z*21+1)*.005)*w
    return smax(d,-ell(p,(0,1.135,-1.055),(.150,.165,.165)),.03)
C=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
def mix(a,b,t):t=np.clip(t,0,1)[:,None];return a*(1-t)+b*t
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def color(v):
    p=tuple(v.T);x,y,z=p;tan=C('#eeb052');c=np.tile(tan,(len(v),1));c=mix(c,C('#f3d8a8'),ss(.68,.54,y)*ss(-.55,-.35,z)*ss(.6,.4,z)*.8);c=mix(c,C('#f0cf98'),ss(.10,.03,abs(x))*0+ss(.42,.10,y)*.35);c=mix(c,C('#c98b45'),ss(.95,1.03,y)*ss(-.45,-.2,z)*.4)
    H=head(p);p=headp(p);x,y,z=p;on=ss(.012,.0,H);mz=ss(1.140,1.085,y)*ss(-1.09,-1.15,z);c=mix(c,C('#fbeed6'),on*mz);c=mix(c,C('#f6dcb0'),on*ss(.030,.012,np.hypot(abs(x)-.066,(y-1.150)*1.2))*ss(-1.0,-1.06,z)*.7)
    c=mix(c,C('#7a4a36'),on*ss(.003,-.002,ell((abs(x),y,z),(.125,1.268,-.953),(.042,.047,.024)))*.7)
    c=mix(c,C('#3a211d'),on*ss(.0045,.0015,ell((abs(x),y,z),(.030,1.050,-1.215),(.050,.0055,.05)))*ss(.07,.05,abs(x)))
    c=mix(c,C('#5e3127'),on*ss(.004,-.001,ell(p,(0,1.123,-1.236),(.031,.020,.022))))
    p=tuple(v.T);x,y,z=p;M=mane(p);t=ss(.006,-.001,M-np.minimum(body(p),H));a=np.arctan2(x,y-1.10);st=.5+.5*np.sin(a*17+z*13+np.sin(z*15)*1.2);dk=ss(.16,.34,np.hypot(x,(y-1.08)*.8)+np.clip(-.70-z,-.3,.1)*-.35)
    mc=mix(np.tile(C('#c96f28'),(len(v),1)),C('#6e341c'),dk*.9);mc=mix(mc,C('#8a4722'),(1-st)*.35);c=c*(1-t[:,None])+mc*t[:,None]
    c=mix(c,C('#4a2618'),ss(.006,.0,ell(p,(0,.225,1.115),(.047,.102,.054)))*ss(.36,.30,y)*ss(1.0,1.05,z))
    return c
F=lambda p:smin(smin(body(p),head(p),.05),mane(p),.012)
res=.0095;lo=np.array([-.34,-.012,-1.45]);hi=np.array([.34,1.56,1.26]);ax=[np.arange(l,h+res,res,dtype=np.float32) for l,h in zip(lo,hi)];G=np.meshgrid(*ax,indexing='ij');D=F(G)
v,f,_,_=marching_cubes(D,0,spacing=(res,)*3);v=v+lo;print('raw',len(v),len(f))
def grad(v,e=.003):
    n=np.stack([F(tuple((v+np.eye(3)[i]*e).T))-F(tuple((v-np.eye(3)[i]*e).T)) for i in range(3)],1);return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
out={}
for name,n in(('hi',26000),('lo',9000)):
    V,T=fs.simplify(v.astype(np.float32),f[:,::-1].astype(np.int32),target_count=n);V=V.astype(float)
    for _ in range(3):V=V-grad(V)*F(tuple(V.T))[:,None]*.8
    N=grad(V);c=color(V);a=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);flip=(a*N[T[:,0]]).sum(1).mean()<0
    if flip:T=T[:,::-1]
    out[name]=dict(p=np.round(V,4).ravel().tolist(),n=np.round(N,3).ravel().tolist(),c=np.round(c,3).ravel().tolist(),i=T.ravel().tolist());b=len(V)*(6+4+4)+T.size*2;print(name,'verts',len(V),'tris',len(T),'packed KB',b//1024,'as text KB',b*4//3//1024)
json.dump(out,open('lion.json','w'))
