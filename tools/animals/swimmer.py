"""What whales, dolphins and the manatee share. Each is sculpted 2 units long, swimming level and facing -z, then grown to its true size.
The body is a row of ovals from nose to tail, with fins and flukes melted on. The tail bends up and down when he swims."""
from bird import *
from scipy.interpolate import PchipInterpolator
def rows(prof):
    """a body from ovals: (z, middle height, half width, half height), nose first"""
    P=np.array(prof,float); f=PchipInterpolator(P[:,0],P[:,1:],axis=0); z=np.linspace(P[0,0],P[-1,0],400); G=f(z); s=np.sqrt(1+np.maximum(abs(np.gradient(G[:,1],z)),abs(np.gradient(G[:,2],z)))**2)
    def d(p):
        x,y,q=p; c,a,b=(np.interp(q,z,G[:,i]) for i in range(3)); y=y-c; k0=L(x/a,y/b)+1e-6; k1=L(x/a/a,y/b/b)+1e-6; o=k0*(k0-1)/k1/np.interp(q,z,s); return smax(smax(o,P[0,0]-q,.012),q-P[-1,0],.012)
    d.at=lambda q:[np.interp(q,z,G[:,i]) for i in range(3)]; return d
def rounded(pts,n=6):
    """a smooth outline through a few points"""
    P=np.array(pts,float); k=len(P); o=[]
    for i in range(k):
        a,b,c,d=P[i-1],P[i],P[(i+1)%k],P[(i+2)%k]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o
def bend(q,xs,ys):
    """like np.interp, but with a smooth curve"""
    return PchipInterpolator(xs,ys)(np.clip(q,xs[0],xs[-1]))
def onskin(R,pts,deep=0.):
    """slides points onto the skin, so bumps sit on it"""
    v=np.array([q[:3] for q in pts],float)
    for _ in range(14): v=v-grad(R,v)*(R(tuple(v.T))+deep)[:,None]*.7
    return [(*map(float,a),*q[3:]) for a,q in zip(v,pts)]
def line(dist,ends,wide=.0036):
    """a thin dark line for a closed mouth, as a marking: dist from the line, and how far past its end (above zero is past)"""
    return np.minimum(wide-abs(dist),-ends)
def curved(h):
    """turns a height h(z) into a smooth curve and a true distance from it, so a steep line stays as wide as a flat one"""
    g=np.linspace(-1.1,1.1,2201); H=np.convolve(np.pad(h(g),40,'edge'),np.hanning(83)[1:-1]/np.hanning(83).sum(),'valid'); k=np.sqrt(1+np.gradient(H,g)**2)
    return (lambda z:np.interp(z,g,H)),(lambda p:(p[1]-np.interp(p[2],g,H))/np.interp(p[2],g,k))
def along(dist,past,fine=.009,wide=.12):
    """for most: small triangles along a thin line, so it has no gaps"""
    def f(v): p=tuple(v.T); return np.where((abs(dist(p))<.022)&(past(p)<.02),fine,wide)
    return f
def unit(v): v=np.array(v,float); return v/np.linalg.norm(v)
def plate(p,O,u,v,line,T,c=.03,k=.006):
    """a fin: a flat outline (along u, along v) with a rounded edge. T: half of its thickness"""
    w=np.cross(u,v); q=[p[i]-O[i] for i in range(3)]; U,V,W=(sum(q[i]*a[i] for i in range(3)) for a in(u,v,w)); e=poly(U,V,line); return smax(e,abs(W)-T*np.sqrt(np.clip(-e/c,0,1)),k)
def flipper(O,out,back,line,T,c=.03):
    """out: the way it points, back: toward its trailing edge. line: (how far out, how far back)"""
    u=unit(out); b=unit(np.array(back,float)-u*np.dot(back,u)); ln=rounded(line); return dict(at=tuple(O),u=u,F=lambda p:plate(mir(p),O,u,b,ln,T,c),long=max(q[0] for q in line))
def swimmer(name,o,long):
    """o: prof, eye=(x, y, z, size), fins [(F, how softly it melts)], flip (from flipper), paint(P,K,p,n,E), and more.
    For a mouth that opens: cut(d,p) takes the lower jaw out of the body, parts adds it back as a piece of its own, bones adds its hinge, and weigh(v,w,names) says what else moves with it. long: true length in meters"""
    R=rows(o['prof']); ex_,ey_,ez_,er=o['eye']; E=Eye((ex_,ey_,ez_),er,yaw=-70,pitch=0,roll=o.get('roll',4),up=.34,low=.44); fl=o['flip']
    def F0(p):
        d=R(p)
        for f,k in o.get('bumps',()): d=smin(d,f(p),k)
        for f,k in o.get('fins',()): d=smin(d,f(p),k)
        d=smin(d,fl['F'](p),o.get('fk',.035)); return o['shape'](d,p) if 'shape' in o else d
    seat(E,F0,o.get('deep',.45)); whole=lambda p:E.carve(F0(p),p,o.get('lidr',1.14)); F=(lambda p:o['cut'](whole(p),p)) if 'cut' in o else whole; hz=o.get('headz',-.52); b1,b2,b3=o.get('joints',(.22,.50,.80)); y=lambda z:float(R.at(z)[0]); fe=tuple(np.array(fl['at'])+fl['u']*fl['long']*.92); f0=tuple(np.array(fl['at'])+fl['u']*fl['long']*.22); r=lambda z:float(min(R.at(z)[1:]))
    s=lambda q,k:(k*q[0],q[1],q[2]); fr=o.get('fr',.03)
    B=[bone('hips',None,(0,0,-.10),[((0,y(-.34),-.34),(0,y(.08),.08),r(-.1)*.8)]),bone('head','hips',(0,y(hz),hz),[((0,y(hz-.14),hz-.14),(0,y(-.94),-.94),r(hz-.14)*.8)]),bone('lidR','head',E.c,OFF),bone('lidL','head',(-E.c[0],*E.c[1:]),OFF),
       bone('back1','hips',(0,y(b1),b1),[((0,y(b1+.05),b1+.05),(0,y(b2-.05),b2-.05),r(b1)*.8)]),bone('back2','back1',(0,y(b2),b2),[((0,y(b2+.05),b2+.05),(0,y(b3-.05),b3-.05),r(b2)*.8)]),bone('tail1','back2',(0,y(b3),b3),[((0,y(b3+.05),b3+.05),(0,y(.96),1.02),.02)]),
       *[bone('flip'+n,'hips',s(fl['at'],k),[(s(f0,k),s(fe,k),fr)],k) for n,k in(('R',1),('L',-1))],*o.get('bones',())]
    names=[b['name'] for b in B]; N=len(names); hd=names.index('head')
    def paint(v,n):
        p=tuple(v.T.astype(float)); P=Paint(len(v),o['colors'][0]); K=Paint(len(v),o['colors'][1]); P.g[:]=o.get('gloss',.50); o['paint'](P,K,p,n,E); near=ss(1.8,1.3,L(*E.local(p))/E.r); P.lit=np.clip(np.maximum(.6*near,getattr(P,'lit',0)),0,1); P.ink=K.c; return P
    mk=(lambda v:o['mark'](tuple(np.asarray(v,float).T),E)*1.) if 'mark' in o else None; st=(lambda v:o['stripes'](tuple(np.asarray(v,float).T))) if 'stripes' in o else None
    ex=[E.ball(o.get('iris',('#4a3426','#21140c')),'#1c0f09','#050303','#2a1c16',hd,N,lids(names),o['lid'],o.get('rim','#1a1a20'))]+E.rim(F,o.get('rim','#1a1a20'),hd,N,wide=.18,tear=.1)+(o['extra'](names,N,F) if 'extra' in o else [])
    M=dict(kind='sea',swim=1,lid=E.hinge(),eye=E.c[1],face=[0,E.c[1],E.c[2]-.12],zoom=o.get('look',.42),r=1.02,mid=0,height=.4,L=long,**o.get('meta',{}))
    build(name,[dict(F=F,tris=o.get('tris',(9000,2200)),**({'w':o['weigh']} if 'weigh' in o else {})),*o.get('parts',())],paint,B,*o.get('box',((-.75,-.5,-1.1),(.75,.5,1.12))),Lens((0,E.c[1],E.c[2]-.05),o.get('lens',.22),o.get('zoom',1.8)),M,ex,res=o.get('res',.0105),size=1.,mark=mk,stripes=st,stiff=lambda p:ss(.16,.07,L(abs(p[0])-E.c[0],p[1]-E.c[1],p[2]-E.c[2])),scale=long/2,least=o.get('least',(.008,.018)),most=o.get('most',(.12,.22)))
def flukes(line,y,T=.016,c=.05):
    """the tail fin, from half of its outline: (out from the middle, back)"""
    ln=rounded(line); return lambda p:smax((lambda e:smax(e,abs(p[1]-y)-T*np.sqrt(np.clip(-e/c,0,1)),.005))(poly(abs(p[0]),p[2],ln)),-9+0*p[0],.001)
def fin(line,T=.02,c=.05):
    """a fin on the back: (z, y)"""
    ln=rounded(line); return lambda p:(lambda e:smax(e,abs(p[0])-T*np.sqrt(np.clip(-e/c,0,1)),.005))(poly(p[2],p[1],ln))
def noise(p,f,seed=0.):
    """soft blotches between -1 and 1"""
    x,y,z=p; s=seed; return (np.sin(x*f*1.1+s+1.7*np.sin(z*f*.7+s))+np.sin(y*f*1.3+2.1*s+1.5*np.sin(x*f*.8+z*f*.3))+np.sin(z*f+3.3*s+1.6*np.sin(y*f*.9-x*f*.4)))/3
