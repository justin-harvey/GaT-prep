"""Sculpts smooth animals for Ocean Lab's Explorer Mode.

An animal is one formula that says how far any point is from its skin (a "signed distance"). Rounded shapes are
melted together, the skin is traced as a mesh, made lighter, colored, and tied to a skeleton. The result is packed
as text in orbit-lab/animals/<name>.js. Units are meters. x is right, y is up and the animal faces -z.

    pip install numpy scikit-image fast-simplification
    python3 lion.py
"""
import numpy as np, json, base64, zlib, os, sys, time
from skimage.measure import marching_cubes
import fast_simplification
F32=np.float32; DIR='animals'                                                               # tools/people writes to orbit-lab/people
# ---------- shapes ----------
def L(*a): return np.sqrt(sum(x*x for x in a))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ell(p,c,r):
    q=[(p[i]-c[i])/r[i] for i in range(3)]; k0=L(*q); k1=L(*(q[i]/r[i] for i in range(3)))+1e-9; return k0*(k0-1)/k1
def cap(p,a,b,r,s=None):
    s=r if s is None else s; d=[b[i]-a[i] for i in range(3)]; n=sum(x*x for x in d)
    t=np.clip(sum((p[i]-a[i])*d[i] for i in range(3))/n,0,1); return L(*(p[i]-a[i]-t*d[i] for i in range(3)))-(r+(s-r)*t)
def chain(p,pts,k=.03):
    o=None
    for (a,r),(b,s) in zip(pts,pts[1:]):
        c=cap(p,a,b,r,s); o=c if o is None else smin(o,c,k)
    return o
def turned(p,c,yaw=0,pitch=0,roll=0):
    """the point as seen from a part that sits at c and is turned (degrees)"""
    x,y,z=(p[i]-c[i] for i in range(3)); r=np.pi/180
    a,b=np.cos(yaw*r),np.sin(yaw*r); x,z=a*x-b*z,b*x+a*z
    a,b=np.cos(pitch*r),np.sin(pitch*r); y,z=a*y+b*z,-b*y+a*z
    a,b=np.cos(roll*r),np.sin(roll*r); return a*x+b*y,-b*x+a*y,z
def hexc(h): return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
class Paint:
    """vertex colors, laid down in layers"""
    def __init__(s,n,base): s.c=np.tile(hexc(base),(n,1)); s.g=np.zeros(n)
    def on(s,color,k,gloss=None):
        k=np.clip(k,0,1); s.c=s.c*(1-k[:,None])+hexc(color)*k[:,None]
        if gloss is not None: s.g=s.g*(1-k)+gloss*k
# ---------- a magnifying lens, so a face gets more detail than a belly ----------
class Lens:
    def __init__(s,c,r,zoom): s.c=np.array(c,F32); s.r=r; s.z=zoom
    def fwd(s,v): d=v-s.c; r=np.linalg.norm(d,axis=-1,keepdims=True)+1e-9; return s.c+d/r*np.where(r<s.r,r*s.z,r+s.r*(s.z-1))
    def inv(s,v): d=v-s.c; r=np.linalg.norm(d,axis=-1,keepdims=True)+1e-9; return s.c+d/r*np.where(r<s.r*s.z,r/s.z,r-s.r*(s.z-1))
def trace(F,lo,hi,res,lens):
    """marching cubes in the lens's space, working only near the skin"""
    B=16; pad=lens.r*(lens.z-1); lo=np.array(lo)-pad; hi=np.array(hi)+pad; n=np.ceil((hi-lo)/res/B).astype(int); N=n*B+1
    ax=[lo[i]+(np.arange(n[i])+.5)*B*res for i in range(3)]; C=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(F32); c=lens.inv(C.reshape(-1,3)); d=F(tuple(c.T)).reshape(n)
    D=np.empty(N,F32); D[:]=1.; near=np.abs(d)<B*res*.87*1.7
    s=np.repeat(np.repeat(np.repeat(np.where(d<0,-1.,1.).astype(F32),B,0),B,1),B,2); D[:-1,:-1,:-1]=s; del s
    g=np.stack(np.meshgrid(*[np.arange(B+1)*res]*3,indexing='ij'),-1).astype(F32).reshape(-1,3); I=np.argwhere(near)
    for k in range(0,len(I),220):
        J=I[k:k+220]; P=(lo+J*B*res)[:,None,:].astype(F32)+g[None]; v=F(tuple(lens.inv(P.reshape(-1,3)).T)).reshape(len(J),B+1,B+1,B+1)
        for j,q in zip(J,v): a=j*B; D[a[0]:a[0]+B+1,a[1]:a[1]+B+1,a[2]:a[2]+B+1]=q
    v,f,_,_=marching_cubes(D,0,spacing=(res,)*3); return lens.inv((v+lo).astype(F32)),f[:,::-1].astype(np.int32)
def biggest(v,f):
    """drops specks that float free of the body"""
    p=np.arange(len(v))
    while 1:
        q=p.copy(); m=np.minimum.reduce([p[f[:,0]],p[f[:,1]],p[f[:,2]]])
        for i in range(3): np.minimum.at(q,f[:,i],m)
        q=q[q]; 
        if (q==p).all(): break
        p=q
    r,n=np.unique(p,return_counts=True); k=p==r[n.argmax()]; ix=np.cumsum(k)-1; return v[k],ix[f[k[f[:,0]]]].astype(np.int32)
def grad(F,v,e=.0015):
    o=[]
    for i in range(3): d=np.zeros(3,F32); d[i]=e; o.append(F(tuple((v+d).T))-F(tuple((v-d).T)))
    n=np.stack(o,1); return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
def shade(F,v,n,size=1):
    """how tucked away each spot is: under the chin and between the legs it is darker"""
    o=np.zeros(len(v))
    for d,w in((.015,.30),(.04,.26),(.09,.22),(.18,.14)): d=d*size; o+=w*np.clip((d-F(tuple((v+n*d).T)))/d,0,1)
    return np.clip(1-o,.25,1)
def skin(v,bones,tau=.028):
    """each spot follows the bones it is closest to. bones: name, parent, joint, [(a,b,r)...], side, reach"""
    E=np.full((len(v),len(bones)),9.,F32); p=tuple(v.T)
    for i,b in enumerate(bones):
        for a,c,r in b['seg']: E[:,i]=np.minimum(E[:,i],cap(p,a,c,r))
        s=b.get('side',0)
        if s: E[:,i]+=np.clip(.03*tau/.028-s*p[0],0,1)*14
        if 'only' in b: E[:,i]+=np.where(b['only'](p),0,9)
        if 'force' in b: E[:,i]=np.where(b['force'](p),-9,E[:,i])
    w=np.exp(-(E-E.min(1,keepdims=True))/tau); return w/w.sum(1,keepdims=True)
def relax(w,f,n,hold=None,k=6):
    """evens out the bone weights so joints bend softly"""
    e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); e=np.concatenate([e,e[:,::-1]]); c=np.bincount(e[:,0],minlength=n)[:,None]+1e-9
    for _ in range(k):
        s=np.zeros_like(w); np.add.at(s,e[:,0],w[e[:,1]]); q=w*.4+s/c*.6; w=q if hold is None else np.where(hold[:,None],w,q)
    return w
def lighten(v,f,n,lens,F,fix=3,size=1):
    V,T=fast_simplification.simplify(lens.fwd(v).astype(F32),f,target_count=n) if n<len(f) else (lens.fwd(v),f); V=lens.inv(V.astype(F32))
    for _ in range(fix): V=V-grad(F,V)*np.clip(F(tuple(V.T)),-.01*size,.01*size)[:,None]*.8
    return V,T.astype(np.int32)
def refine(V,T,F,look,least,most,rounds=6,tol=.17):
    """cuts triangles smaller only where a marking has its edge, so markings come out crisp.
    look: gives a list of edge fields (0 at the edge, -1 to 1) and a running count of stripes or None.
    least: never cut an edge shorter than this. most: always cut an edge longer than this (a length, or a rule that gives one for each point)"""
    val=lambda r,v:r(v) if callable(r) else r
    for _ in range(rounds):
        e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1); u,ix=np.unique(e[:,0].astype(np.int64)*len(V)+e[:,1],return_inverse=True); a,b=(u//len(V)).astype(int),(u%len(V)).astype(int)
        M=(V[a]+V[b])/2; g=np.linalg.norm(V[a]-V[b],axis=1); (f0,c0),(f1,c1)=look(V),look(M); cut=np.zeros(len(u),bool)
        for m,q in zip(f0,f1): cut|=(np.minimum(np.minimum(abs(m[a]),abs(m[b])),abs(q))*.03<g*.5)&((abs(q-(m[a]+m[b])/2)>tol)|((m[a]>0)==(m[b]>0))&((q>0)!=(m[a]>0)))
        if c0 is not None: cut|=(abs(c1-(c0[a]+c0[b])/2)>.10)&(f1[1]>-.4)
        cut=cut&(g>val(least,M))|(g>val(most,M))
        if not cut.any(): break
        P=M[cut]
        for _ in range(2): P=P-grad(F,P)*np.clip(F(tuple(P.T)),-.01,.01)[:,None]
        new=np.full(len(u),-1); new[cut]=len(V)+np.arange(cut.sum()); V=np.concatenate([V,P.astype(V.dtype)]); k=len(T); E=np.stack([new[ix[:k]],new[ix[k:2*k]],new[ix[2*k:]]],1); n=(E>=0).sum(1); O=[T[n==0]]
        s=T[n==3]; h=E[n==3]; O+=[np.stack([s[:,0],h[:,0],h[:,2]],1),np.stack([s[:,1],h[:,1],h[:,0]],1),np.stack([s[:,2],h[:,2],h[:,1]],1),h]
        for i in range(3):
            j,l=(i+1)%3,(i+2)%3; w=(n==1)&(E[:,i]>=0); s,h=T[w],E[w,i]; O+=[np.stack([s[:,i],h,s[:,l]],1),np.stack([h,s[:,j],s[:,l]],1)]
            w=(n==2)&(E[:,i]<0); s=T[w]; x,y=E[w,j],E[w,l]; A,B,C=s[:,i],s[:,j],s[:,l]; O+=[np.stack([C,y,x],1)]      # edge i is whole: a quad is left, cut along its shorter diagonal
            d=np.linalg.norm(V[A]-V[x],axis=1)<np.linalg.norm(V[B]-V[y],axis=1); O+=[np.stack([A,B,x],1)[d],np.stack([A,x,y],1)[d],np.stack([A,B,y],1)[~d],np.stack([B,x,y],1)[~d]]
        T=np.concatenate(O).astype(np.int32)
    return V,T
def snap(V,T,F,look,k=2):
    """slides the points closest to a marking's edge right onto it, so the edge runs smoothly from point to point"""
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); g=np.linalg.norm(V[e[:,0]]-V[e[:,1]],axis=1); near=np.full(len(V),9.); np.minimum.at(near,e[:,0],g); np.minimum.at(near,e[:,1],g)
    for _ in range(k):
        f=np.stack(look(V)[0],0); i=abs(f).argmin(0); pick=lambda v:np.take_along_axis(np.stack(look(v)[0],0),i[None],0)[0]*.03; m=pick(V); G=np.stack([(pick(V+d)-pick(V-d))/.006 for d in np.eye(3)*.003],1); N=grad(F,V); G=G-N*(G*N).sum(1,keepdims=True); q=(G*G).sum(1)
        s=-m[:,None]*G/(q[:,None]+1e-6); L0=np.linalg.norm(s,axis=1); ok=(L0<near*.42)&(q>.05)&(q<30); V=np.where(ok[:,None],V+s,V).astype(V.dtype); V=V-grad(F,V)*np.clip(F(tuple(V.T)),-.01,.01)[:,None]
    return V
def order(T,n):
    """puts triangles and corners in walking order, which packs smaller and draws faster"""
    adj=[[] for _ in range(n)]
    for i,t in enumerate(T):
        for a in t: adj[a].append(i)
    done=np.zeros(len(T),bool); out=[]; st=[]
    for s in range(len(T)):
        if done[s]: continue
        st.append(s); done[s]=1
        while st:
            i=st.pop(); out.append(i)
            for a in T[i]:
                for j in adj[a]:
                    if not done[j]: done[j]=1; st.append(j)
    T=T[out]; ix=np.full(n,-1); k=0; ids=[]
    for a in T.ravel():
        if ix[a]<0: ix[a]=k; ids.append(a); k+=1
    return np.array(ids),ix[T]
def pack(name,meta,bones,levels):
    """levels: dicts with v, n, c (0-1, rgb+gloss), w (weights), t. Deltas, then deflate, then text."""
    blob=[]; info=[]
    for q in levels:
        ids,T=order(q['t'],len(q['v'])); v,n,c,w=q['v'][ids],q['n'][ids],q['c'][ids],q['w'][ids]; lo=v.min(0); sz=float((v.max(0)-lo).max()); P=np.round((v-lo)/sz*16383).astype(np.int32)
        W=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,W,1); ww/=ww.sum(1,keepdims=True); wi=np.round(ww*255).astype(int); wi[:,0]+=255-wi.sum(1); W=np.where(wi>0,W,0)
        z=lambda a:((a<<1)^(a>>31)); d=lambda a:np.diff(a,axis=0,prepend=np.zeros((1,)+a.shape[1:],a.dtype))
        def two(a): a=z(d(a)).astype(np.uint16).T.ravel(); return (a&255).astype(np.uint8).tobytes()+(a>>8).astype(np.uint8).tobytes()
        one=lambda a:d(np.round(a).astype(np.int32)).astype(np.uint8).T.tobytes()
        blob+= [two(P),one(n*127),one(np.clip(c,0,1)*255),W.astype(np.uint8).T.tobytes(),wi.astype(np.uint8).T.tobytes(),two(T.reshape(-1,1).astype(np.int32))]
        if any('k' in l for l in levels): blob.append(one(np.clip(inks(q)[ids],0,1)*255))
        if any('s' in l for l in levels): S=bands(q)[ids]; blob+=[two(np.round(S[:,:1]*200).astype(np.int32)),one(np.clip(S[:,1:],0,1)*255)]
        info.append(dict(v=len(v),t=len(T),lo=[round(float(x),5) for x in lo],s=round(sz,6)))
    assert all(l['v']<32768 for l in info),'too many points: '+str([l['v'] for l in info])
    raw=b''.join(blob); z=zlib.compressobj(9,zlib.DEFLATED,-15); data=z.compress(raw)+z.flush()
    out=dict(meta,**({'ink':1} if any('k' in l for l in levels) else {}),**({'band':1} if any('s' in l for l in levels) else {}),bones=[[b['name'],b['up'],[round(float(x),4) for x in b['at']]] for b in bones],levels=info,data=base64.b64encode(data).decode())
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../orbit-lab',DIR,name+'.js'); os.makedirs(os.path.dirname(f),exist_ok=True)
    open(f,'w').write(f"// A smooth {name}{' for Explorer Mode' if DIR=='animals' else ''}. Made by tools/{DIR}/{name if DIR=='animals' else 'cast'}.py.\n(window.SMOOTH=window.SMOOTH||{{}})[{json.dumps(name)}]={json.dumps(out,separators=(',',':'))};\n")
    print(name,'|',', '.join(f"{i['t']} triangles, {i['v']} points" for i in info),'|',os.path.getsize(f)//1024,'KB')
# ---------- eyes: a glossy ball behind sculpted lids, and a thin lid that slides down to blink ----------
class Eye:
    """c: center of the right eye, r: size, yaw/pitch: where it looks, roll: tilt of the opening, up/low: how far it is open"""
    def __init__(s,c,r,yaw,pitch=0,roll=14,up=.2,low=.4,wide=.98): s.c=c;s.r=r;s.a=(yaw,pitch,roll);s.up=up;s.low=low;s.wide=wide
    def local(s,p): return turned((abs(p[0]),p[1],p[2]),s.c,*s.a)
    def gap(s,p):
        """below zero inside the almond-shaped opening"""
        x,y,z=(q/s.r for q in s.local(p)); t=np.clip(1-(x/s.wide)**2,0,1); up=s.up*t**.55; lo=-s.low*t**.8
        return np.maximum(np.maximum(y-up,lo-y),np.maximum(abs(x)-s.wide,z+.05))*s.r
    def carve(s,d,p,lid=1.17,k=.006):
        q=L(*s.local(p)); d=smin(d,q-s.r*lid,s.r*.55); d=smax(d,-s.gap(p),s.r*.10); return d
    def world(s,q,side=1):
        r0=np.pi/180; x,y,z=np.array(q,float).T; a,b=np.cos(s.a[2]*r0),np.sin(s.a[2]*r0); x,y=a*x-b*y,b*x+a*y
        a,b=np.cos(s.a[1]*r0),np.sin(s.a[1]*r0); y,z=a*y-b*z,b*y+a*z; a,b=np.cos(s.a[0]*r0),np.sin(s.a[0]*r0); x,z=a*x+b*z,-b*x+a*z; return np.stack([x*side,y,z],1)
    def rim(s,F,color,bone,nb,wide=.17,tear=.5,n=15):
        """the dark line around each eye, thicker on top, with a point toward the nose"""
        o=[]
        for side in(1,-1):
            t=np.concatenate([np.linspace(-1,1,n),np.linspace(1,-1,n)[1:-1]]); up=np.r_[np.ones(n),np.zeros(n-2)]>0; k=np.clip(1-t*t,0,1); x=t*s.wide*.985; y=np.where(up,s.up*k**.55,-s.low*k**.8)
            d=np.where(up,1.25,.8)*wide; ox=x+np.sign(t)*np.abs(t)**6*wide*np.where(t<0,1+tear*2,1.1); oy=y+np.where(up,1,-1)*d*(1-np.abs(t)**6)-np.where(t<-.93,wide*tear,0)
            put=lambda x,y:s.world(np.stack([x,y,-np.sqrt(np.clip(1.44-x*x-y*y,.05,9))],1),side)*s.r+np.array([s.c[0]*side,s.c[1],s.c[2]])
            o.append(ribbon(F,put(x,y),put(ox,oy),color,solo(bone,nb),closed=True,gloss=.3))
        return o
    def hinge(s): return [round(float(x),4) for x in s.world([[1,0,0]])[0]]                 # the line the right lid turns around
    def ball(s,iris,ring,pupil,white,bone,nb,lidbone,skincol,rim,seg=18):
        """meshes for both eyes: v,n,c,w,t"""
        V=[];N=[];C=[];W=[];T=[]; r0=np.pi/180
        def put(P,Nn,col,bn,tri): k=sum(map(len,V)); V.append(P);N.append(Nn);C.append(col);w=np.zeros((len(P),nb),F32);w[:,bn]=1;W.append(w);T.append(np.array(tri)+k)
        def world(q,side):
            x,y,z=q.T; a,b=np.cos(s.a[2]*r0),np.sin(s.a[2]*r0); x,y=a*x-b*y,b*x+a*y
            a,b=np.cos(s.a[1]*r0),np.sin(s.a[1]*r0); y,z=a*y-b*z,b*y+a*z
            a,b=np.cos(s.a[0]*r0),np.sin(s.a[0]*r0); x,z=a*x+b*z,-b*x+a*z
            return np.stack([x*side,y,z],1)
        for side in(1,-1):
            c=np.array([s.c[0]*side,s.c[1],s.c[2]])
            rings=[(0,pupil),(20,pupil),(23,iris[1]),(38,iris[0]),(47,ring),(54,white),(100,white)]; q=[];col=[];tri=[]
            for a,h in rings:
                for j in range(seg): b=j/seg*2*np.pi; q.append([np.sin(a*r0)*np.cos(b),np.sin(a*r0)*np.sin(b),-np.cos(a*r0)]); col.append([*hexc(h),1.])
            for i in range(len(rings)-1):
                for j in range(seg): A=i*seg+j;B=i*seg+(j+1)%seg;D=A+seg;E=B+seg; tri+=[[A,D,B],[B,D,E]] if side<0 else [[A,B,D],[B,E,D]]
            n=world(np.array(q),side); put(c+n*s.r,n,np.array(col),bone,tri)
            a=[-.30*side*side,.06]; q=[[a[0],a[1],0]]+[[a[0]+.10*np.cos(b),a[1]+.085*np.sin(b),0] for b in np.arange(8)/8*2*np.pi]; q=np.array(q); q[:,2]=-np.sqrt(1-q[:,0]**2-q[:,1]**2); n=world(q,1)*[side,1,1]; put(c+n*s.r*1.012,n,np.tile([1,1,1,1.],(9,1)),bone,[[0,1+j,1+(j+1)%8] if side<0 else [0,1+(j+1)%8,1+j] for j in range(8)])
            q=[];col=[];tri=[];m=10;h=6   # the blinking lid, parked under the brow
            for i in range(h+1):
                e=(16+i*17)*r0
                for j in range(m+1): b=(j/m-.5)*168*r0; q.append([np.sin(b)*np.cos(e),np.sin(e),-np.cos(b)*np.cos(e)]); col.append([*hexc(rim if i==0 else skincol),.1])
            for i in range(h):
                for j in range(m): A=i*(m+1)+j;B=A+1;D=A+m+1;E=D+1; tri+=[[A,B,D],[B,E,D]] if side<0 else [[A,D,B],[B,D,E]]
            n=world(np.array(q),side); put(c+n*s.r*1.045,n,np.array(col),lidbone if isinstance(lidbone,int) else lidbone[0 if side>0 else 1],tri)
        return dict(v=np.concatenate(V),n=np.concatenate(N),c=np.concatenate(C),w=np.concatenate(W),t=np.concatenate(T))
def inks(q): return q['k'] if 'k' in q else np.tile([0,0,0,1.],(len(q['v']),1))   # the second color of each spot, and where the first ends and the second begins
def bands(q): return q['s'] if 's' in q else np.tile([0,1.,0],(len(q['v']),1))   # a running count of stripes, how much of each is light, and where stripes are allowed
def join(a,b): k=len(a['v']); return dict(**({'s':np.concatenate([bands(a),bands(b)])} if 's' in a or 's' in b else {}),**({'k':np.concatenate([inks(a),inks(b)])} if 'k' in a or 'k' in b else {}),v=np.concatenate([a['v'],b['v']]),n=np.concatenate([a['n'],b['n']]),c=np.concatenate([a['c'],b['c']]),w=np.concatenate([a['w'],b['w']]),t=np.concatenate([a['t'],b['t']+k]))
def cone(a,b,r,color,bone,nb,gloss=.7,seg=8):
    """a tooth, a claw or a horn tip"""
    a,b=np.array(a,float),np.array(b,float); d=(b-a)/np.linalg.norm(b-a); u=np.cross(d,[0,0,1.]); u/=np.linalg.norm(u); w=np.cross(d,u); V=[];N=[]
    for t,k in((0,1.),(.55,.72),(1,.05)):
        for j in range(seg): q=np.cos(j/seg*2*np.pi)*u+np.sin(j/seg*2*np.pi)*w; V.append(a+(b-a)*t+q*r*k); N.append(q*.95+d*.3)
    T=[[i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+j] for i in(0,1) for j in range(seg)]+[[i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j] for i in(0,1) for j in range(seg)]
    N=np.array(N); N/=np.linalg.norm(N,axis=1,keepdims=True); W=np.zeros((len(V),nb),F32); W[:,bone]=1; return dict(v=np.array(V),n=N,c=np.tile([*hexc(color),gloss],(len(V),1)),w=W,t=np.array(T))
def settle(F,v,k=12):
    """slides points onto the skin"""
    v=np.array(v,float)
    for _ in range(k): v=v-grad(F,v)*np.clip(F(tuple(v.T)),-.02,.02)[:,None]*.9
    return v
def ribbon(F,a,b,color,w,out=.0007,closed=False,gloss=.35):
    """a crisp thin line on the skin, between two rows of points: rims of eyes, lips, stripes"""
    n=len(a); v=settle(F,np.concatenate([a,b])); N=grad(F,v); T=[]
    for i in range(n if closed else n-1): j=(i+1)%n; T+=[[i,j,n+i],[j,n+j,n+i]]
    T=np.array(T); c=np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]])
    if (c*N[T[:,0]]).sum()<0: T=T[:,::-1]
    return dict(v=v+N*out,n=N,c=np.tile([*hexc(color),gloss],(2*n,1)),w=w(v) if callable(w) else w,t=T)
def solo(bone,nb): return lambda v:np.eye(nb,dtype=F32)[np.full(len(v),bone)]
def build(name,parts,paint,bones,lo,hi,lens,meta,extra=(),res=.0085,size=1,mark=None,stripes=None,stiff=None,scale=1.,barrel=None,least=(.012,.03),most=(.05,.12)):
    """parts: dicts with F (the shape), skin (the whole animal, for shading across a seam), tris for each level, w (changes the bone weights), box
    size: about how big it is next to the lion. mark: how far inside a dark spot a point is (meters), for crisp markings; paint then gives .ink
    stripes: a running count (a dark stripe at every whole number), how much is light (0-1), and how far inside the striped part a point is (meters)
    stiff: where the skin follows only the head
    barrel: (front, back, extra) makes the body that much longer between those two spots, and leaves the head and legs alone
    scale: the whole animal, that many times as big"""
    names=[b['name'] for b in bones]; fast=float(os.environ.get('FAST','1')); res*=fast                 # FAST=2 python3 lion.py makes a quick, rough one
    for b in bones: b['up']=names.index(b['up']) if b['up'] else -1
    out=[None]*len(parts[0]['tris'])
    for q in parts:
        t=time.time(); F=q['F']; G=q.get('skin',F); l,h=q.get('box',(lo,hi)); v,f=biggest(*trace(F,l,h,q.get('res',res),lens)); print(f'traced {len(f)} triangles in {time.time()-t:.0f} s')
        for k,n in enumerate(q['tris']):
            V,T=lighten(v,f,n,lens,F,size=size)
            mk=q.get('mark',mark); sp=q.get('stripes',stripes)                                 # a part can have its own markings
            if mk:
                def look(v): c=sp(v) if sp else None; f=[np.clip(mk(v)/.03,-1,1)]; return (f+[np.clip(c[2]/.03,-1,1)],c[0]) if c else (f,None)
                V,T=refine(V,T,F,look,least[k],most[k]); V=snap(V,T,F,look)
            N=grad(F,V); on=np.abs(G(tuple(V.T)))<.0012; N=np.where(on[:,None],grad(G,V),N); c=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
            if (c*N[T[:,0]]).sum(1).mean()<0: T=T[:,::-1]
            P=q.get('paint',paint)(V,N); ao=shade(G,V,N,size); ao=1-(1-ao)*(1-P.lit if hasattr(P,'lit') else 1); ao=(.45+.55*ao)[:,None]; far=lambda c:c**1.25*.86 if k else c   # the far-away copy is a little darker and richer, so it stands out
            w=relax(skin(V,bones,.028*size),T,len(V),k=14)
            if stiff: h=names.index('head'); k0=(stiff(tuple(V.T))*(1-sum(w[:,i] for i,n in enumerate(names) if n[:3]=='ear')))[:,None]; w=w*(1-k0); w[:,h]+=k0[:,0]      # the face moves as one piece, so the eyes stay in place
            if 'w' in q: w=q['w'](V,w,names)
            m=dict(v=V,n=N,c=np.concatenate([far(P.c)*ao,P.g[:,None]],1),w=w/w.sum(1,keepdims=True),t=T)
            if mk: m['k']=np.concatenate([far(P.ink)*ao,.5-.5*np.clip(mk(V)[:,None]/.03,-1,1)],1)
            if sp: c=sp(V); m['s']=np.stack([c[0],c[1]/1.25,.5+.5*np.clip(c[2]/.03,-1,1)],1)
            out[k]=join(out[k],m) if out[k] else m
    for e in extra: out=[join(o,e if isinstance(e,dict) else e[k]) for k,o in enumerate(out)]     # a pair is one for close up and a lighter one for far away
    if barrel:
        z0,z1,more=barrel; far=lambda z:z+more*(ss(z0,z1,z)-.5); pull=lambda z:1+(far(z+1e-4)-far(z-1e-4)-2e-4)/2e-4; mv=lambda c:[*c[:-1],float(far(c[-1]))]; meta=dict(meta,r=meta['r']+more*.4)
        for o in out: n=o['n']/np.stack([np.ones(len(o['v'])),np.ones(len(o['v'])),pull(o['v'][:,2])],1); o['n']=n/np.linalg.norm(n,axis=1,keepdims=True); o['v']=np.concatenate([o['v'][:,:2],far(o['v'][:,2:])],1)
        bones=[dict(b,at=mv(b['at'])) for b in bones]; meta['face']=mv(meta['face'])
        for k in('front','hind'):
            if k in meta and 'ball' in meta[k]: meta[k]=dict(meta[k],ball=mv(meta[k]['ball']))
    if scale!=1:                                                                                # tiny animals are sculpted big, then shrunk
        out=[dict(o,v=o['v']*scale) for o in out]; bones=[dict(b,at=tuple(c*scale for c in b['at'])) for b in bones]; meta=dict(meta)
        for k in('r','fit','mid','height','eye'):
            if k in meta: meta[k]*=scale
        if 'face' in meta: meta['face']=[c*scale for c in meta['face']]
        if 'walk' in meta: meta['walk']=dict(meta['walk'],stride=meta['walk']['stride']*scale,lift=meta['walk']['lift']*scale)
        for k in('front','hind'):
            if k in meta and 'ball' in meta[k]: meta[k]=dict(meta[k],ball=[c*scale for c in meta[k]['ball']])
    pack(name,meta,bones,out); return out
