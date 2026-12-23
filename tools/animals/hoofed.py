"""What four-legged animals share: a head that can be tilted, legs, hooves, paws, ears, a mane, horns and a skeleton."""
from sculpt import *
def mir(p): return (abs(p[0]),p[1],p[2])
class Head:
    """a tilted frame for a head: inside it, -z runs down the nose and +y is the forehead"""
    def __init__(s,at,pitch): s.at=at; s.pitch=pitch; s.a,s.b=np.cos(pitch*np.pi/180),np.sin(pitch*np.pi/180)
    def __call__(s,p): return turned(p,s.at,0,s.pitch,0)
    def out(s,q): return (s.at[0]+q[0],s.at[1]+s.a*q[1]-s.b*q[2],s.at[2]+s.b*q[1]+s.a*q[2])
def hoof(m,cx,z0,r,h,slope=.55,split=False):
    """a hoof on the ground at (cx, z0). split: two toes, like a cow"""
    x,y,z=m; t=np.clip(y/h,0,1); R=r*(1-.26*t); zz=z-(z0+slope*np.clip(y,0,h)*.6)
    if split: d=L((abs(x-cx)-.53*r)/.60,(zz+.1*r)/1.22)-R*.92
    else: d=L((x-cx)/.94,zz/1.04)-R
    return smax(d,abs(y-h/2)-h/2,.010)
def ear(p,c,turn,r,deep=.75):
    """a cupped ear that sits at c. r: half width, half length, half depth"""
    q=turned(mir(p),c,*turn); w=1-.35*np.clip(q[1]/(r[1]*1.8),0,1)**2; d=ell((q[0]/w,q[1],q[2]),(0,r[1]*.86,0),r); return smax(d,-ell((q[0]/w,q[1],q[2]),(0,r[1]*.96,-r[2]*1.0),(r[0]*.74,r[1]*.80,r[2]*deep)),r[0]*.2),q
def crest(p,line,up,high,wide=2.4,r=.045,rows=3):
    """a standing mane along a line. up: the direction it stands in at each point"""
    q=(p[0]*wide,p[1],p[2]); d=None
    for i in range(rows):
        k=i/(rows-1); c=chain(q,[((0,a[1]+u[1]*high*k,a[2]+u[2]*high*k),r*t) for (a,t),u in zip(line,up)],.02); d=c if d is None else smin(d,c,.02)
    return d/1.4
def bone(n,up,at,seg,side=0,**k): return dict(name=n,up=up,at=at,seg=[(a,b,r) for a,b,r in seg],side=side,**k)
OFF=[((9,9,9),(9,9,9.1),.01)]                                 # a bone that no skin follows
def skeleton(hips,spine,chest,neck,head,lid,ear,tail,front,hind,tailz,low=.55):
    """hips, spine, chest, head: (joint, from, to, radius). neck: [(joint, radius)...] with the head's joint last. ear: (joint, from, to, radius, only).
    front: thigh start, then 4 (joint, radius): shoulder, knee, ankle, hoof. hind: thigh start, then 5: hip, knee, hock, ankle, hoof"""
    o=[bone('hips',None,hips[0],[hips[1:]]),bone('spine','hips',spine[0],[spine[1:]]),bone('chest','spine',chest[0],[chest[1:]])]; up='chest'
    for i in range(len(neck)-1): n='neck'+(str(i+1) if i else ''); o.append(bone(n,up,neck[i][0],[(neck[i][0],neck[i+1][0],neck[i][1])])); up=n
    o+= [bone('head',up,head[0],[head[1:]]),bone('lidR','head',lid,OFF),bone('lidL','head',(-lid[0],*lid[1:]),OFF)]
    for s,n in((1,'R'),(-1,'L')):
        f=lambda q:(s*q[0],q[1],q[2])
        if ear: o.append(bone('ear'+n,'head',f(ear[0]),[(f(ear[1]),f(ear[2]),ear[3])],s,only=ear[4]))
    for i in range(len(tail)-1): o.append(bone(f'tail{i+1}','hips' if i==0 else f'tail{i}',tail[i][0],[(tail[i][0],tail[i+1][0],tail[i][1])],only=tailz))
    for s,n in((1,'R'),(-1,'L')):
        f=lambda q:(s*q[0],q[1],q[2]); a,Q=front[0],front[1:]; K=[q[0][1] for q in Q]
        o+= [bone('upperF'+n,'chest',f(Q[0][0]),[(f(a),f(Q[1][0]),Q[0][1])],s),bone('lowerF'+n,'upperF'+n,f(Q[1][0]),[(f(Q[1][0]),f(Q[2][0]),Q[1][1])],s,only=lambda p,y=K[1]*1.4:p[1]<y),bone('pawF'+n,'lowerF'+n,f(Q[2][0]),[(f(Q[2][0]),f(Q[3][0]),Q[2][1])],s,only=lambda p,y=K[2]*1.5:p[1]<y)]
        a,Q=hind[0],hind[1:]; K=[q[0][1] for q in Q]
        o+= [bone('upperH'+n,'hips',f(Q[0][0]),[(f(a),f(Q[1][0]),Q[0][1])],s),bone('lowerH'+n,'upperH'+n,f(Q[1][0]),[(f(Q[1][0]),f(Q[2][0]),Q[1][1])],s),bone('footH'+n,'lowerH'+n,f(Q[2][0]),[(f(Q[2][0]),f(Q[3][0]),Q[2][1])],s,only=lambda p,y=K[2]*1.3:p[1]<y),bone('pawH'+n,'footH'+n,f(Q[3][0]),[(f(Q[3][0]),f(Q[4][0]),Q[3][1])],s,only=lambda p,y=K[3]*1.5:p[1]<y)]
    return o
def tube(line,color,bone_,nb,tip=None,rings=0,deep=.12,gloss=.35,seg=10,steps=26,flat=1.):
    """a horn or a tusk along a line of (point, radius). rings: how many ridges. flat: how flat it is from side to side"""
    P=np.array([q[0] for q in line],float); R=np.array([q[1] for q in line],float); t0=np.linspace(0,len(P)-1,steps*2+1)
    def curve(A,t):                                          # a smooth line through all the points
        i=np.clip(t.astype(int),0,len(A)-2); f=(t-i).reshape(-1,*[1]*(A.ndim-1)); a=A[np.maximum(i-1,0)]; b=A[i]; c=A[i+1]; d=A[np.minimum(i+2,len(A)-1)]
        return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
    C=curve(P,t0); r=np.maximum(curve(R,t0),.0008); D=np.gradient(C,axis=0); D/=np.linalg.norm(D,axis=1,keepdims=True); u=np.cross(D[0],[0,0,1.]) if abs(D[0][2])<.9 else np.cross(D[0],[0,1.,0]); u/=np.linalg.norm(u); V=[];N=[];K=[]; a,b=hexc(color),hexc(tip or color)
    for i in range(len(C)):
        u=u-D[i]*(u@D[i]); u/=np.linalg.norm(u); w=np.cross(D[i],u); k=i/(len(C)-1); g=.5+.5*np.cos(k*rings*2*np.pi) if rings and k<.72 else 1.
        for j in range(seg): e=j/seg*2*np.pi; q=np.cos(e)*u+np.sin(e)*w; V.append(C[i]+q*r[i]*(1-deep*(1-g))); N.append(q); K.append([*((a+(b-a)*ss(.35,1.,k))*(1-.42*(1-g))),gloss])
    T=[]
    for i in range(len(C)-1):
        for j in range(seg): A,B=i*seg+j,i*seg+(j+1)%seg; T+=[[A,B,A+seg],[B,B+seg,A+seg]]
    V,N,T=np.array(V),np.array(N),np.array(T); c=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); T=T if (c*N[T[:,0]]).sum()>0 else T[:,::-1]; W=np.zeros((len(V),nb),F32); W[:,bone_]=1
    return dict(v=V,n=N,c=np.array(K),w=W,t=T)
LEGS=dict(front=dict(bones=['upperF','lowerF','pawF']),hind=dict(bones=['upperH','lowerH','footH','pawH']))
def lids(names): return names.index('lidR'),names.index('lidL')
def crease(d,s,deep,wide,k=1.): return d+deep*np.exp(-(s/wide)**2)*k       # a fold in the skin where s is 0
def blend(a,b,k): return a*(1-k)+b*k
def flip(l): return [((-q[0],q[1],q[2]),r) for q,r in l]
def paw(m,cx,cz,r,long=1.,toes=(-.72,-.26,.26,.72),h=1.):
    """a soft paw with toes. r: half its width"""
    d=ell(m,(cx,.80*r*h,cz),(r,.78*r*h,r*1.35*long))
    for t in toes: d=smin(d,ell(m,(cx+t*r,.50*r*h,cz-r*(1.28-.55*t*t)*long),(r*.32,.52*r*h,r*.56)),r*.16)
    return smax(d,r*.05-m[1],r*.12)
def claws(cx,cz,r,color,bone_,nb,long=1.,toes=(-.72,-.26,.26,.72),size=.5,y=.42):
    """the claws of a right and a left paw. bone_: (right, left)"""
    o=[]
    for s,b in((1,bone_[0]),(-1,bone_[1])):
        for t in toes: z=cz-r*(1.70-.55*t*t)*long; o.append(cone((s*(cx+t*r),y*r,z),(s*(cx+t*r*1.04),y*r*.25,z-r*size),r*.11,color,b,nb,seg=5))
    return o
def finish(name,F,HD,EYE,paint,BONES,META,tris,box,lens,res,size,iris,lidcol,extra=(),rimcol='#17100e',wide=.2,ring='#1c0f09',white='#1c1210',**k):
    """adds the eyes and builds the animal"""
    names=[b['name'] for b in BONES]; N=len(names); hd=names.index('head'); META=dict(META,lid=EYE.hinge(),eye=EYE.c[1]); META.setdefault('kind','quad')
    ex=[EYE.ball(iris,ring,'#050303',white,hd,N,lids(names),lidcol,rimcol)]+EYE.rim(F,rimcol,hd,N,wide=wide,tear=.2)+(extra(names,N,hd) if callable(extra) else list(extra))
    k0,z=k.pop('head',F),k.pop('neckz',.14); return build(name,k.pop('parts',None) or [dict(F=F,tris=tris)],paint,BONES,*box,lens,META,ex,stiff=lambda p:ss(z,z*.45,HD(p)[2])*ss(.07*size,.02*size,k0(p)),res=res,size=size,**k)
def nostril(d,m,c,r,k=.006): return smax(d,-ell(m,c,r),k)
def slit(d,x,y,z,a,b,r=.002,k=.006): return smax(d,-cap((abs(x)*.35,y,z),(0,*a),(0,*b),r),k)     # the line of a closed mouth
