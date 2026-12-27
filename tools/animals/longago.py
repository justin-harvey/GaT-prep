"""What the animals of the World Time Machine share: bumpy skin, plates and spikes, a mouth that opens, and dinosaur feet.
They are sculpted about 3 units long and grown to their true size at the end (scale). Sizes come from museums; colors and patterns are guesses."""
from hoofed import *
def flow(p,pts,k=.03,n=5):
    """a smooth tube through a few (place, radius) points: a neck or a tail without lumps"""
    P=np.array([[*c,r] for c,r in pts],float); P=np.concatenate([[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]]); o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False): a,b,c,d=P[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o.append(P[-2]); return chain(p,[((q[0],q[1],q[2]),max(.006,q[3])) for q in o],k)
def rough(p,f=22.,a=.0030):
    """small bumps, like leathery skin"""
    x,y,z=p; return a*(np.sin(x*f+1.7*np.sin(y*f*.7))*np.sin(y*f*.9+1.3*np.sin(z*f*.6))*np.sin(z*f+1.1*np.sin(x*f*.8)))
def blots(p,f=4.,s=0.):
    """soft patches, from -1 to 1"""
    x,y,z=p; return (np.sin(x*f*1.3+s+1.9*np.sin(z*f*.8+s))+np.sin(y*f*1.1-s*2+1.7*np.sin(x*f+s*3))+np.sin(z*f+s+1.6*np.sin(y*f*.9)))/3
def foot(m,cx,cz,r,h,toes=((-.55,.75),(0,.98),(.55,.75)),nail=.30):
    """a round, padded foot with blunt toenails, like an elephant's. m: mirrored point"""
    d=smax(L(m[0]-cx,(m[2]-cz)/1.06)-r*(1.03-.20*np.clip(m[1]/h,0,1)),abs(m[1]-h*.5)-h*.5,r*.22)
    for a,b in toes: d=smin(d,ell(m,(cx+a*r,r*nail*.95,cz-b*r*.98),(r*nail,r*nail,r*nail*.95)),r*.05)
    return d
def nails(m,cx,cz,r,toes=((-.55,.75),(0,.98),(.55,.75)),nail=.30):
    d=None
    for a,b in toes: e=ell(m,(cx+a*r,r*nail*.95,cz-b*r*.98),(r*nail,r*nail,r*nail*.95)); d=e if d is None else np.minimum(d,e)
    return d
def weights(z,rows,N):
    """bone weights that change smoothly along the body. rows: (z, bone number), front to back"""
    zs=[a for a,_ in rows]; w=np.zeros((len(z),N),F32); k=np.interp(z,zs,np.arange(len(zs))); i=np.clip(k.astype(int),0,len(zs)-2); f=ss(0,1,k-i)
    for j in range(len(z)): w[j,rows[i[j]][1]]+=1-f[j]; w[j,rows[i[j]+1][1]]+=f[j]
    return w
def plate(at,up,along,outline,thick,colors,w,gloss=.2,rows=3):
    """a thin plate that stands on the back. outline: (along, up) points from the front of its foot, over the top, to the back. colors: foot, edge. w: bone weights for one point"""
    up=np.array(up,float); up/=np.linalg.norm(up); al=np.array(along,float); al-=up*(al@up); al/=np.linalg.norm(al); sd=np.cross(up,al); O=np.array(outline,float); c=np.array([O[:,0].mean(),O[:,1].max()*.42]); V=[];N=[];C=[]; n=len(O); a,b=hexc(colors[0]),hexc(colors[1]); top=O[:,1].max()
    for s in(1,-1):
        for i in range(rows+1):
            k=1-i/rows
            for q in O: e=c+(q-c)*k; V.append(np.array(at)+al*e[0]+up*e[1]+sd*s*thick*(1-k**3)*(1-.55*max(0,e[1])/top)); N.append(sd*s*(1.05-k*.75)+(al*(q-c)[0]+up*(q-c)[1])/(np.linalg.norm(q-c)+1e-9)*k*.8); t=np.clip(k**2*.9*(e[1]/top>.12)+.15*np.sin(q[0]*31+q[1]*17),0,1); C.append([*(a*(1-t)+b*t),gloss])
    T=[]; m=(rows+1)*n
    for s in(0,1):
        for i in range(rows):
            for j in range(n): A=s*m+i*n+j; B=s*m+i*n+(j+1)%n; T+=[[A,B,A+n],[B,B+n,A+n]] if s else [[A,A+n,B],[B,A+n,B+n]]
    V,N,T=np.array(V),np.array(N),np.array(T); N/=np.linalg.norm(N,axis=1,keepdims=True); q=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); bad=(q*N[T].sum(1)).sum(1)<0; T[bad]=T[bad][:,::-1]; return dict(v=V,n=N,c=np.array(C),w=np.tile(w,(len(V),1)).astype(F32),t=T)
class BigHead(Head):
    """a head's frame that is k times as big as it is drawn"""
    def __init__(s,at,pitch,k): super().__init__(at,pitch); s.k=k
    def __call__(s,p): return tuple(c/s.k for c in super(BigHead,s).__call__(p))
    def out(s,q): return super().out(tuple(c*s.k for c in q))
class Mouth:
    """cuts a head into a top and a bottom jaw. lips(x,z): how high the line of the mouth is. corner: where it ends. roof: (middle, size) of the hollow. All in the head's own frame"""
    def __init__(s,F,HD,head,lips,corner,roof,jaw,scale=1.): s.F=F;s.HD=HD;s.head=head;s.lips=lips;s.k=corner;s.roof=roof;s.jaw=jaw
    def cut(s,p): x,y,z=s.HD(p); return np.maximum(y-s.lips(x,z),z-s.k)
    def hole(s,p,dy=0): x,y,z=s.HD(p); return ell((x,y-s.lips(x,z),z),(0,dy,s.roof[0]),s.roof[1])
    def tongue(s,p): x,y,z=s.HD(p); r=s.roof[1]; return ell((x,y-s.lips(x,z)+r[1]*.72,z),(0,0,s.roof[0]+r[2]*.20),(r[0]*.62,r[1]*.52,r[2]*.72))
    def upper(s,p): return smax(smax(s.F(p),-s.cut(p),.007),-s.hole(p),.006)
    def lower(s,p):
        x,y,z=s.HD(p); d=smax(smax(s.F(p)+.0006*ss(s.k-.03,s.k,z),np.maximum(y-s.lips(x,z),z-s.k-.010),.007),-s.hole(p),.006); return smin(d,np.maximum(s.tongue(p),z-s.k+.004),.005)
    def paint(s,P,p,lip,inside='#eeb0a0',deep='#c9776e',tongue='#f3a99c'):
        X,Y,Z=s.HD(p); dy=Y-s.lips(X,Z); f=s.F(p); r=s.roof[1]; fr=ss(s.k+.004,s.k-.006,Z); q=fr*ss(-.006,-.012,f)*ss(r[1]*2.9,r[1]*2.3,abs(dy)); P.on(lip,fr*ss(-.0005,-.003,f)*(1-q)*ss(.02,.01,abs(dy))*.8,.1); P.on(inside,q,.4); P.on(deep,q*ss(s.k-.14,s.k-.04,Z),.35); P.on(tongue,ss(.002,-.001,s.tongue(p))*fr*(dy<.006),.45); return q
    def bite(s,low):
        def go(v,w,names):
            p=tuple(v.T); X,Y,Z=s.HD(p); dy=Y-s.lips(X,Z); hd=ss(.05,.0,s.head(p))*ss(.12,.0,Z); w=w*(1-hd[:,None]); w[:,names.index('head')]+=hd
            G=ss(s.k+.085,s.k-.05,Z); side=ss(.010,-.055,dy); j=G*(side+(1-side)*ss(s.k,s.k-.05,Z)) if low else G*side*ss(s.k-.05,s.k,Z)*(Z>s.k-.05); j=np.clip(j*ss(.06,.0,s.head(p)),0,1); w=w*(1-j[:,None]); w[:,names.index('jaw')]+=j; return w
        return go
    def bone(s): return bone('jaw','head',s.HD.out(s.jaw),OFF)
def tailbones(T,rad,z0,ymax=9.,n=None):
    """bones down a tail. T: the joints"""
    return [bone(f'tail{i+1}','hips' if i==0 else f'tail{i}',T[i],[(T[i],T[i+1],rad[i])],only=lambda p:(p[2]>z0)&(p[1]<ymax)) for i in range(len(T)-1)]
