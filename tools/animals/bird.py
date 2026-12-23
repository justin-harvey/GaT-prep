"""What birds share. A bird is sculpted about 1 unit tall, standing, facing -z, and shrunk to its true size at the end.
Each has a smooth body, a beak of its own, a folded wing on each side, and a wing made of separate feathers that opens when he flaps or flies."""
from hoofed import *
def poly(u,v,P):
    """how far a point is from the edge of a flat outline (below zero inside)"""
    P=np.array(P,float); n=len(P); d=np.full(np.shape(u),9.); s=np.ones(np.shape(u))
    for i in range(n):
        a,b=P[i],P[i-1]; ex,ey=b-a; wx,wy=u-a[0],v-a[1]; h=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey+1e-12),0,1); d=np.minimum(d,(wx-ex*h)**2+(wy-ey*h)**2)
        c1,c2,c3=v>=a[1],v<b[1],ex*wy>ey*wx; s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return s*np.sqrt(d)
def groove(d,w,deep=.0045,wide=.0014):
    """a thin line cut into the skin, but not right through: the edge of a closed beak"""
    return smax(d,-smax(w-wide,-(d+deep),.0015),.0025)
def seat(E,F,deep=.42):
    """slides an eye in or out until it sits right in the skin F (the head before the eye is cut in), looking straight out"""
    c=np.array([E.c],float)
    for _ in range(12): c=c-grad(F,c)*(F(tuple(c.T))+deep*E.r)[:,None]*.8
    n=grad(F,c)[0]; E.c=tuple(float(q) for q in c[0]); E.a=(-float(np.degrees(np.arctan2(n[0],-n[2])))*.94,float(np.degrees(np.arcsin(n[1])))*.6,E.a[2])
def mesh(V,N,C,W,T): return dict(v=np.array(V,float),n=np.array(N,float),c=np.array(C,float),w=np.array(W,F32),t=np.array(T,int))
def merge(l):
    o=l[0]
    for q in l[1:]: o=join(o,q)
    return o
def tilt(m,at,deg):
    """turns a mesh nose up around a point"""
    a,b=np.cos(deg*np.pi/180),np.sin(deg*np.pi/180); r=lambda q,c:np.stack([q[:,0],c[1]+a*(q[:,1]-c[1])-b*(q[:,2]-c[2]),c[2]+b*(q[:,1]-c[1])+a*(q[:,2]-c[2])],1); return dict(m,v=r(m['v'],at),n=r(m['n'],(0,0,0)))
def feather(root,dir_,long,wide,top,bot,w,m=6,point=5,lift=0.,droop=.05,bend=0.,gloss=.12,edge=.80):
    """one feather in the flat plane of a wing or tail. dir_: angle from straight back toward the tip (degrees). top, bot: colors along it"""
    a=dir_*np.pi/180; d=np.array([np.sin(a),0,np.cos(a)]); s=np.array([np.cos(a),0,-np.sin(a)]); V=[];N=[];C=[]
    t=np.linspace(0,1,m+1); t=t**.85; W=wide*(.55+.45*np.minimum(1,t*3.5))*np.sqrt(np.clip(1-t**point,0,1)); W[-1]=wide*.10
    for side,col in((1,top),(-1,bot)):
        for i,q in enumerate(t):
            c=np.array(root,float)+d*long*q+s*bend*long*q*q+np.array([0,lift-droop*long*q*q,0]); h=hexc(col(q)) if callable(col) else hexc(col)
            for k,x in enumerate((-1,0,1)): V.append(c+s*W[i]*x+np.array([0,(wide*.16 if x==0 else 0)-(0 if side>0 else wide*.05),0])); N.append(np.array([0,side,0])+s*x*.35*side); C.append([*(h*(edge if x==-1 else 1.)),gloss])
    T=[]; n=3*(m+1)
    for b in(0,1):
        for i in range(m):
            for k in(0,1): A=b*n+i*3+k; B=A+1; D=A+3; E=D+1; T+=[[A,B,D],[B,E,D]] if b==0 else [[A,D,B],[B,D,E]]
    N=np.array(N); N/=np.linalg.norm(N,axis=1,keepdims=True); o=mesh(V,N,C,np.tile(w,(len(V),1)),T); q=np.cross(o['v'][o['t'][0][1]]-o['v'][o['t'][0][0]],o['v'][o['t'][0][2]]-o['v'][o['t'][0][0]]); return o if q[1]>0 else dict(o,t=o['t'][:,::-1])
def wing(names,N,S,arm,sweep,chord,prim,sec,cov,col,pitch,far=False,thick=.16,point=4,slots=0.):
    """the right wing and the left wing, spread flat. S: shoulder. arm: length of upper arm, forearm and hand. sweep: how far back each joint sits. chord: depth of the smooth front part at shoulder, wrist and tip.
    prim, sec: (how many, length, width) of the long outer and inner feathers. cov, col(kind, 0-1 along the wing, 0-1 along the feather, top): colors"""
    ix=[names.index(f'wing{i}R') for i in(1,2,3)]; J=[np.array(S,float)]; 
    for l,z in zip(arm,sweep): J.append(J[-1]+[l,0,z])
    L0=np.cumsum([0,*arm]); tot=L0[-1]; at=lambda u:np.array([np.interp(u,L0,[j[k] for j in J]) for k in range(3)])
    def wt(u): w=np.zeros(N,F32); a=ss(L0[1]*.75,L0[1]*1.25,u); b=ss(L0[2]-arm[1]*.2,L0[2]+arm[2]*.2,u); w[ix[0]]=1-a; w[ix[1]]=a*(1-b); w[ix[2]]=a*b; return w
    o=[]; ch=lambda u:np.interp(u,[0,L0[2],tot],chord); m=3 if far else 6
    ns,ls,ws=sec; np_,lp,wp=prim; ns,np_=(max(4,ns//2),max(5,int(np_*.7))) if far else (ns,np_); ws,wp=(ws*sec[0]/ns,wp*prim[0]/np_)
    for i in range(ns):
        q=i/(ns-1); u=L0[1]*.10+(L0[2]-L0[1]*.10)*q; o.append(feather(at(u)+[0,0,ch(u)*.25],-6+18*q,ls*(1.0-.10*abs(q-.5)),ws,lambda t:col('sec',q,t,1),lambda t:col('sec',q,t,0),wt(u),m,3,lift=-.0016*i,droop=.07))
    for i in range(np_):
        q=i/(np_-1); u=L0[2]+arm[2]*q*.98; o.append(feather(at(u)+[0,0,ch(u)*.20],18+(74-18)*q**1.15,lp*(.74+.36*np.sin(np.pi*(.18+.62*q))),wp*(1-.25*q*(1+slots)),lambda t:col('prim',q,t,1),lambda t:col('prim',q,t,0),wt(tot),m,point,lift=-.0016*(ns+i),droop=.03-.10*slots*q,bend=-.06))
    n=8 if far else 14; k=8 if far else 12; V=[];Nn=[];C=[];W=[]                                    # the smooth, thick front of the wing
    for i in range(n):
        u=tot*(i/(n-1)); c=ch(u); p=at(u); th=c*thick*(1-.55*i/(n-1))+.004; e=1 if i<n-1 else .15
        for j in range(k): a=j/k*2*np.pi; x=np.cos(a); z=(.5-.5*x)*c-.22*c; y=np.sin(a)*th*(1.15-.65*(.5-.5*x))*e; V.append(p+[0,y+.012,z]); Nn.append([0,np.sin(a),-x*.55]); C.append([*hexc(cov(i/(n-1),(.5-.5*x),y>0)),.10]); W.append(wt(u))
    T=[]
    for i in range(n-1):
        for j in range(k): A=i*k+j; B=i*k+(j+1)%k; T+=[[A,A+k,B],[B,A+k,B+k]]
    Nn=np.array(Nn); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True); a=mesh(V,Nn,C,W,T); c=np.cross(a['v'][a['t'][:,1]]-a['v'][a['t'][:,0]],a['v'][a['t'][:,2]]-a['v'][a['t'][:,0]]); a=a if (c*a['n'][a['t'][:,0]]).sum()>0 else dict(a,t=a['t'][:,::-1]); o.append(a)
    R=tilt(merge(o),S,pitch); W2=R['w'].copy(); il=[names.index(f'wing{i}L') for i in(1,2,3)]; W2[:,il]=R['w'][:,ix]; W2[:,ix]=0
    return join(R,dict(R,v=R['v']*[-1,1,1],n=R['n']*[-1,1,1],w=W2,t=R['t'][:,::-1])),[tuple(tilt(dict(v=np.array([j]),n=np.array([j])),S,pitch)['v'][0]) for j in J[:3]]
def fan(names,N,base,deg,n,long,wide,spread,col,fork=0.,point=4,far=False,up=0.):
    """tail feathers. deg: how far the tail points down"""
    w=np.zeros(N,F32); w[names.index('tail1')]=1; n=max(5,n//2) if far else n; o=[]
    for i in range(n): q=i/(n-1)*2-1; o.append(feather((base[0]+q*wide*.8,base[1],base[2]),q*spread/2,long*(1-.10*q*q+fork*q*q),wide*(1. if not far else 1.7),lambda t:col(q,t,1),lambda t:col(q,t,0),w,3 if far else 5,point,lift=-.004*abs(q)*n*.5,droop=.04))
    return tilt(merge(o),base,deg)
def legset(names,N,hip,heel,foot,thigh,shank,color,feathers,toes,web=None,claw='#2a2422',long=(.10,.12,.10),back=.05,spread=26,flat=.6,far=False,ring=0):
    """both legs: a feathered thigh, a thin shank and toes. web: color of the skin between the toes"""
    o=[]; seg=6 if far else 9; sg=3 if far else 7
    for s,n in((1,'R'),(-1,'L')):
        f=lambda q:(s*q[0],q[1],q[2]); a,b,c=(names.index(k+n) for k in('legU','legL','foot')); mid=tuple(hip[i]*.35+heel[i]*.65 for i in range(3))
        o+=[tube([(f(hip),thigh),(f(mid),thigh*.62),(f(heel),shank*1.25)],feathers,a,N,steps=sg,seg=seg,gloss=.06),tube([(f((heel[0],heel[1]+shank*.6,heel[2])),shank*1.20),(f(tuple(heel[i]*.75+foot[i]*.25 for i in range(3))),shank*.92),(f(tuple(heel[i]*.2+foot[i]*.8 for i in range(3))),shank*.92),(f((foot[0],foot[1]+shank*.4,foot[2])),shank*1.25)],color,b,N,steps=sg,seg=seg,rings=ring,deep=.10,gloss=.25)]
        P=[]; r=shank*.80
        for k,(an,l) in enumerate(zip((-spread,0,spread) if toes!='x' else (-22,18,200),long)):
            t=an*np.pi/180; e=(foot[0]+np.sin(t)*l,r*.55,foot[2]-np.cos(t)*l); P.append(e); m=tuple(foot[i]*.5+e[i]*.5 for i in range(3)); o.append(tube([(f((foot[0],foot[1],foot[2])),r*1.1),(f((m[0],r*1.05,m[2])),r*.95),(f((e[0],r*.75,e[2])),r*.75)],color,c,N,steps=2 if far else 4,seg=seg-1,gloss=.25,flat=1)); o.append(cone(f((e[0],r*.8,e[2])),f((e[0]+np.sin(t)*r*2.2,r*.15,e[2]-np.cos(t)*r*2.2)),r*.55,claw,c,N,seg=5))
        if back: o.append(tube([(f(foot),r*.9),(f((foot[0],r*.8,foot[2]+back)),r*.6)],color,c,N,steps=2,seg=6,gloss=.25))
        if web:
            V=[f((foot[0],r*.9,foot[2]))]; 
            for i,e in enumerate(P):
                V.append(f((e[0],r*.45,e[2])))
                if i<2: g=P[i+1]; V.append(f(tuple((foot[j]*.16+(e[j]+g[j])*.42) if j!=1 else r*.40 for j in range(3))))
            T=[[0,i,i+1] for i in range(1,len(V)-1)]; V=np.array(V); w=np.zeros((len(V),N),F32); w[:,c]=1; up=np.tile([0,1.,0],(len(V),1)); q=np.cross(V[T[0][1]]-V[0],V[T[0][2]]-V[0])[1]>0; T=np.array(T); o.append(dict(v=V,n=up,c=np.tile([*hexc(web),.25],(len(V),1)),w=w,t=T if q else T[:,::-1]))
    return merge(o)
def bird(name,o,scale):
    """o: body(p), beak(p), HD, EYE, paint(v,n), beakpaint(v,n), fold=(env(p), outline in (z, y), t0, thick), foldpaint, legs, wing, tail, bones and meta. Only what a bird has"""
    HD,EYE=o['HD'],o['EYE']; B=[bone('hips',None,o['hips'][0],[o['hips'][1:]])]; up='hips'; nk=o['neck']
    for i in range(len(nk)-1): n='neck'+(str(i+1) if i else ''); B.append(bone(n,up,nk[i][0],[(nk[i][0],nk[i+1][0],nk[i][1])])); up=n
    B+=[bone('head',up,nk[-1][0],[(HD.out((0,0,.0)),HD.out((0,0,-.02)),nk[-1][1])]),bone('lidR','head',EYE.c,OFF),bone('lidL','head',(-EYE.c[0],*EYE.c[1:]),OFF),bone('tail1','hips',o['tail']['base'] if 'tail' in o else o['hips'][0],OFF)]
    L=o.get('legs'); sg=lambda s,q:(s*q[0],q[1],q[2])
    if L:
        for s,n in((1,'R'),(-1,'L')): B+=[bone('legU'+n,'hips',sg(s,L['hip']),OFF),bone('legL'+n,'legU'+n,sg(s,L['heel']),OFF),bone('foot'+n,'legL'+n,sg(s,L['foot']),OFF)]
    fl=o.get('flipper'); fo=o.get('fold')
    if fl:
        for s,n in((1,'R'),(-1,'L')): B.append(bone('flip'+n,'hips',sg(s,fl['at']),OFF))
    if fo:
        for s,n in((1,'R'),(-1,'L')): B.append(bone('fold'+n,'hips',sg(s,fo['at']),OFF))
    names=[b['name'] for b in B]; ex=[]
    wg=o.get('wing')
    if wg:
        for i in(1,2,3): names+=[f'wing{i}R',f'wing{i}L']
        N=len(names); near,J=wing(names,N,**wg); farw,_=wing(names,N,far=True,**wg); ex.append((near,farw))
        for i,j in enumerate(J):
            for s,n in((1,'R'),(-1,'L')): B.append(bone(f'wing{i+1}{n}','hips' if i==0 else f'wing{i}{n}',sg(s,j),OFF))
        assert [b['name'] for b in B]==names
    N=len(names); hd=names.index('head'); F=o['body']; one=lambda b:lambda v,w,_:np.eye(N,dtype=F32)[np.full(len(v),names.index(b))]
    if 'tail' in o: ex.append((fan(names,N,**o['tail']),fan(names,N,far=True,**o['tail'])))
    if L: ex.append((legset(names,N,**L),legset(names,N,far=True,**L)))
    ex+=[EYE.ball(o['iris'],o.get('ring','#1c0f09'),'#050303',o.get('white','#2a1c16'),hd,N,lids(names),o['lid'],o.get('rim','#17100e'))]+EYE.rim(F,o.get('rim','#17100e'),hd,N,wide=o.get('rimw',.2),tear=.1)+(o['extra'](names,N) if 'extra' in o else [])
    lo,hi=o['box']; parts=[dict(F=F,tris=o.get('tris',(6500,1500)))]
    if 'beak' in o: a,b=o['beakbox']; parts.append(dict(F=o['beak'],res=o.get('beakres',.0045)*float(os.environ.get('FAST','1')),tris=o.get('beaktris',(1500,360)),w=one('head'),paint=o['beakpaint'],box=(a,b),mark=o.get('beakmark'),stripes=None))
    if fo:
        for s,n in((1,'R'),(-1,'L')):
            G=lambda p,s=s:smax(smax(abs(fo['env'](p)-fo['t0'])-fo['thick'],poly(p[2],p[1],fo['line']),fo['thick']*.9),.012-s*p[0],.01); parts.append(dict(F=G,skin=lambda p,G=G:np.minimum(G(p),F(p)),tris=o.get('foldtris',(1100,260)),w=one('fold'+n),paint=fo['paint'],box=((min(0,s*hi[0]),*fo['box'][0]),(max(0,s*hi[0]),*fo['box'][1])),mark=fo.get('mark'),stripes=fo.get('stripes')))
    if fl:
        for s,n in((1,'R'),(-1,'L')): G=lambda p,s=s:fl['F']((s*p[0],p[1],p[2])); parts.append(dict(F=G,tris=(900,220),w=one('flip'+n),paint=fl['paint'],box=((min(0,s*hi[0]),lo[1],lo[2]),(max(0,s*hi[0]),hi[1],hi[2])),mark=fl.get('mark'),stripes=None))
    M=dict(kind='bird',lid=EYE.hinge(),eye=EYE.c[1],**o['meta'])
    if L: M['hind']=dict(bones=['legU','legL','foot'],ball=[.02,L['foot'][2]])
    build(name,parts,o['paint'],B,lo,hi,Lens(HD.at,o.get('lens',.16),o.get('zoom',2.)),M,ex,res=o.get('res',.0092),size=o.get('size',.8),mark=o.get('mark'),stripes=o.get('stripes'),stiff=lambda p:ss(o.get('stiff',.09),o.get('stiff',.09)*.4,L_(p,HD.at)),scale=scale,least=o.get('least',((.007),(.014))),most=o.get('most',(.10,.18)))
def L_(p,c): return L(p[0]-c[0],p[1]-c[1],p[2]-c[2])
