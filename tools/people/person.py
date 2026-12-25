"""What the people of the Time Machine share: a face, hair, hands, a body in any pose, and clothes.

Each person is sculpted right in the pose he or she needs, one piece at a time (head, hair, hands, clothes, shoes), so the
edges of the clothes stay crisp. Units are meters, y is up and the person faces -z. cast.py has everybody.
"""
import sys,os,json,zlib,base64
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../animals'))
from hoofed import *
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../orbit-lab/people')
V3=lambda *a:np.array(a,float)
def cut(d,e,k=.004): return smax(d,e,k)
class Body:
    """hip: height of the hips. lean: how far the back tips forward (degrees). nod: the head. hs: head size (children have bigger heads).
    armR, armL: (elbow, wrist, fingertips' direction, side the thumb is on). legR, legL: (knee, ankle, toes' direction)"""
    def __init__(s,hip=.92,back=0.,lean=0.,nod=0.,hs=1.,woman=False,child=False,armR=None,armL=None,legR=None,legL=None,wide=1.):
        s.T=Head((0,hip,back),-lean); s.w=woman or child; s.child=child; s.hs=hs; s.wide=wide; n=s.T.out((0,.505,.012)); s.neck=n; s.H=Head(s.T.out((0,.560+.105*hs,-.006-.010*lean/20)),-lean*.35-nod); sh=.162*wide*(.93 if s.w else 1.)
        s.sh=[V3(*s.T.out((k*sh,.450,.012))) for k in(1,-1)]; s.hp=[V3(*s.T.out((k*.082,-.02,.0))) for k in(1,-1)]
        A=lambda k:(V3(k*.235,1.150,.035),V3(k*.245,.905,-.045),V3(0,-1,-.15),V3(-k*.3,0,-1)); G=lambda k:(V3(k*.092,.500,-.020),V3(k*.098,.085,.020),V3(k*.18,0,-1))
        s.arm=[tuple(map(lambda q:V3(*q),a)) if a else A(k) for a,k in((armR,1),(armL,-1))]; s.leg=[tuple(map(lambda q:V3(*q),a)) if a else G(k) for a,k in((legR,1),(legL,-1))]
        c=.0335*hs; s.eye=Eye(s.H.out((c,.006*hs,-.0800*hs)),.0208*hs,yaw=-9,pitch=-lean*.35-nod,roll=4 if woman else 3,up=.40 if woman else .36,low=.42)
    # ---------- skin ----------
    def h(s,p): return tuple(q/s.hs for q in s.H(p))
    def torso(s,p):
        x,y,z=s.T(p); x=x/s.wide; o=(x,y,z); m=(abs(x),y,z); w=s.w
        if s.child: return smin(smin(ell(o,(0,.0,.0),(.138,.115,.105)),ell(o,(0,.17,.0),(.128,.17,.098)),.06),smin(ell(o,(0,.32,.004),(.136,.165,.100)),ell(o,(0,.425,.012),(.148,.080,.080)),.05),.06)   # a child is straight up and down
        d=ell(o,(0,.0,.0),(.150 if w else .142,.115,.105)); d=smin(d,ell(o,(0,.16,.0),(.112 if w else .124,.15,.090)),.06); d=smin(d,ell(o,(0,.32,.004),(.134 if w else .150,.165,.106)),.06); d=smin(d,ell(o,(0,.425,.012),(.150 if w else .166,.080,.084)),.05)
        return smin(d,ell(m,(.058,.345,-.064),(.050,.055,.040)),.045) if w else d
    def neckF(s,p): a=s.T.out((0,.44,.022)); b=s.H.out((0,-.045*s.hs,.024*s.hs)); return cap(p,a,b,.056*(.86 if s.w else 1.),.046*(.86 if s.w else 1.)*(1+(s.hs-1)*.5))
    def face0(s,p):
        o=s.h(p); x,y,z=o; m=(abs(x),y,z); w=s.w; d=ell(o,(0,.030,.018),(.081,.098,.099)); d=smin(d,ell(o,(0,-.028,-.024),(.063 if w else .067,.083,.078)),.035); d=smin(d,ell(o,(0,-.088,-.056),(.024 if w else .031,.022,.026)),.035); d=smin(d,ell(m,(.041,-.036,-.064),(.025,.023,.022)),.026)
        d=smin(d,cap(m,(.018,.040,-.0925),(.050,.037,-.077),.008,.007),.026); d=smin(d,cap(o,(0,.012,-.0975),(0,-.0215,-.1130 if w else -.1165),.0068 if w else .0078,.0100 if w else .0130),.013); d=smin(d,ell(m,(.0088 if w else .0105,-.0250,-.1050 if w else -.1080),(.0066,.0062,.0080)),.007)
        d=smin(d,ell(o,(0,-.056,-.088),(.030,.017,.016)),.016)
        return smin(d,smax(ell(m,(.0825,.002,.020),(.0125,.0290,.0195)),-ell(m,(.0945,.004,.012),(.0085,.019,.0115)),.004),.007)
    def lips(s,p):
        x,y,z=s.h(p); u=y-9*x*x; m=abs(x); a=ell((x,u-.0016*np.exp(-(x/.004)**2)*-1,z),(0,-.0517,-.1005),(.0225,.0046,.0068)); b=ell((x,u,z),(0,-.0597,-.0990),(.0180,.0058,.0075)); return np.minimum(a,b)*s.hs
    def head(s,p): d=s.face0(p)*s.hs; d=s.eye.carve(d,p,1.14); return smin(d,s.neckF(p),.018)
    def hand(s,p,i):
        e,w,f,t=s.arm[i]; f=f/np.linalg.norm(f); t=t-f*(t@f); t=t/np.linalg.norm(t); n=np.cross(f,t); g=lambda a,b,c=0:tuple(w+f*a+t*b+n*c); q=1.10
        k=1 if n@(V3(0,.9,.0)-w)>0 else -1; d=cap(p,g(.010*q,0),g(.030*q,0),.0225,.024); d=smin(d,cap(p,g(.045*q,-.015*q),g(.045*q,.016*q),.0165*q,.0170*q),.02)
        for j,(o,l) in enumerate(((.027,.118),(.0095,.128),(-.0085,.122),(-.0255,.104))): c=.014*k; d=smin(d,chain(p,[(g(.060*q,o*q,.0),.0108*q),(g(.092*q,o*1.02*q,c*.6),.0100*q),(g(l*q,o*q,c*1.7),.0086*q)],.004),.0055)
        return smin(d,chain(p,[(g(.022*q,.020*q),.0145*q),(g(.052*q,.045*q,.004*k),.0120*q),(g(.082*q,.052*q,.010*k),.0098*q)],.006),.010)
    def fore(s,p,i,r=(.040,.0265)): return cap(p,tuple(s.arm[i][0]),tuple(s.arm[i][1]),*r)
    def hands(s,p,bare=False):
        d=None
        for i in(0,1): q=smin(s.hand(p,i),s.fore(p,i) if bare else cap(p,tuple(s.arm[i][0]*.25+s.arm[i][1]*.75),tuple(s.arm[i][1]),.028,.0255),.014); d=q if d is None else np.minimum(d,q)
        return d
    # ---------- hair ----------
    def scalp(s,p,out=.0,top=.066,low=-.05,back=-.085,part=0.,wave=.0022):
        """hair close to the head. top: the hairline. low: how far down at the sides. back: at the nape"""
        x,y,z=s.h(p); a=np.arctan2(x,-(z-.02)); g=wave*(np.sin(a*34+y*50)+.6*np.sin(a*61-y*30)); d=ell((x,y,z),(0,.033,.022),(.0895+out,.1065+out,.1080+out))-g; d=smax(d,-ell((x,y,z),(0,top-.115,-.105),(.071,.115,.105)),.008); d=smax(d,np.where(z<.03,low,low+(back-low)*ss(.03,.07,z))-y,.012)
        if part: d=d+.006*np.exp(-((x-part+0.)/.005)**2)*ss(.05,.09,y)
        return d*s.hs
    def fall(s,p,to=.33,w=.090):
        """long loose hair down the back"""
        a=[s.H.out((0,.02*s.hs,.060*s.hs)),s.H.out((0,-.07*s.hs,.075*s.hs)),s.T.out((0,.44,.118)),s.T.out((0,to,.122))]; q=2.5; x=p[0]; g=.0016*np.sin(x*300+p[1]*18); return chain((x/q,p[1],p[2]),[(a[0],.034*s.hs),(a[1],.036*s.hs),(a[2],w/q),(a[3],w/q*.62)],.02)-g
    def brows(s,p,r=.0046): x,y,z=s.h(p); m=(abs(x),y,z); return chain(m,[((.0165,.0425,-.1035),r*.9),((.0350,.0465,-.0980),r),((.0555,.0375,-.0840),r*.5)],.004)*s.hs
    def onhead(s,p,a,b,ra,rb=None): return cap(s.h(p),a,b,ra,rb)*s.hs
    # ---------- clothes ----------
    def sleeve(s,p,i,r=(.066,.054,.042),to=1.,cuff=0.,puff=0.):
        """from the shoulder down the arm. to: 1 is the wrist, .5 is the elbow"""
        S,E,W=s.sh[i],s.arm[i][0],s.arm[i][1]; S=S-V3(0,.012,0)
        if to<=.5: e=S+(E-S)*to*2; d=cap(p,tuple(S),tuple(e),r[0],r[0]+(r[1]-r[0])*to*2); u=(E-S)/np.linalg.norm(E-S)
        else: k=(to-.5)*2; e=E+(W-E)*k; d=chain(p,[(tuple(S),r[0]),(tuple((S+E)/2),(r[0]+r[1])/2+puff),(tuple(E),r[1]),(tuple(e),r[1]+(r[2]-r[1])*k+cuff)],.02); u=(W-E)/np.linalg.norm(W-E)
        return smax(d,sum((p[j]-e[j])*u[j] for j in range(3)),.005)
    def shirt(s,p,t=.016,**k):
        d=s.torso(p)-t
        for i in(0,1): d=smin(d,s.sleeve(p,i,**k),.035)
        return smax(d,-(s.neckF(p)-.012),.006)
    def skirt(s,p,top,hem,r0,r1,folds=0,n=9,zoff=0.,fringe=0.,power=.8):
        """hangs from the waist (heights in the back's own frame, from the hips)"""
        x,y,z=s.T(p); z=z-zoff*ss(top,hem,y); t=np.clip((top-y)/(top-hem),0,1); k=t**power; a=np.arctan2(x,z); f=1+folds*t*(np.sin(a*n+.7)+.35*np.sin(a*(2*n+1)+2)); rx=(r0[0]+(r1[0]-r0[0])*k)*f; rz=(r0[1]+(r1[1]-r0[1])*k)*f
        d=(L(x/rx,z/rz)-1)*np.minimum(rx,rz)*.88; return smax(smax(d,hem+fringe*(.5+.5*np.sin(a*46))-y,.006),y-top,.03)
    def band(s,F,lo,hi,out=.0035,teeth=0,n=20):
        """a painted band that goes around a piece of clothing F. teeth: 1 makes a row of diamonds"""
        def f(p):
            x,y,z=s.T(p); m=(lo+hi)/2; h=(hi-lo)/2; e=abs(y-m)-h
            if teeth: a=np.arctan2(x,z)*n/np.pi; e=abs(y-m)-h*(1-2*abs(a-np.floor(a)-.5)*1.05)
            q=F(p); return smax(smax(q-out,-(q+.006),.001),e*.8,.001)
        return f
    def pants(s,p,r=(.088,.066,.052),end=.0,t=.012,flare=0.):
        d=ell(s.T(p),(0,-.005,.0),(.152*s.wide,.110,.112))-t*.3
        for i in(0,1): K,A,_=s.leg[i]; e=K+(A-K)*(1-end); d=smin(d,smax(chain(p,[(tuple(s.hp[i]),r[0]),(tuple((s.hp[i]+K)/2),(r[0]+r[1])/2+.006),(tuple(K),r[1]),(tuple(e),r[2]+flare)],.03),sum((p[j]-e[j])*u for j,u in enumerate((A-K)/np.linalg.norm(A-K))),.005),.03)
        return d
    def legs(s,p,r=(.076,.050,.050,.033)):
        d=None
        for i in(0,1): K,A,_=s.leg[i]; H=s.hp[i]; c=K+(A-K)*.30+V3(0,0,.012); q=chain(p,[(tuple(H),r[0]),(tuple(K),r[1]),(tuple(c),r[2]),(tuple(A),r[3])],.03); d=q if d is None else np.minimum(d,q)
        return d
    def shoe(s,p,high=.10,r=.044,long=.165,thick=0.,flat=True,heel=0.,shaft=None):
        d=None
        for i in(0,1):
            K,A,t=s.leg[i]; t=t/np.linalg.norm(t); up=(K-A)/np.linalg.norm(K-A); b=A-up*.030-t*.022; f=A-up*.052+t*(long-.055); q=smin(cap(p,tuple(b),tuple(f),r,r*.86),cap(p,tuple(A-up*.03),tuple(A+up*high),r*.98,(shaft or r)),.03); q=smax(q,sum((p[j]-(A[j]+up[j]*high))*up[j] for j in range(3)),.006)
            if flat: q=smax(q,.004+thick*0-p[1],.006)
            d=q if d is None else np.minimum(d,q)
        return d
    # ---------- the skeleton ----------
    def bones(s):
        o=lambda y,z=0.:s.T.out((0,y,z)); B=[bone('hips',None,o(0),[(o(-.06),o(.10),.13)]),bone('chest','hips',o(.17),[(o(.24),o(.44),.13)]),bone('neck','chest',o(.50),[(o(.50),s.H.out((0,-.06*s.hs,.02)),.05)]),bone('head','neck',s.H.out((0,-.050*s.hs,.022*s.hs)),[(s.H.out((0,-.02,-.02)),s.H.out((0,.04,.02)),.09*s.hs)])]
        for i,n in((0,'R'),(1,'L')):
            S,E,W=(tuple(map(float,q)) for q in(s.sh[i],s.arm[i][0],s.arm[i][1])); f=tuple(map(float,s.arm[i][1]+s.arm[i][2]/np.linalg.norm(s.arm[i][2])*.10)); g=tuple(np.array(S)*.75+np.array(E)*.25); B+=[bone('arm'+n,'chest',S,[(g,E,.05)]),bone('fore'+n,'arm'+n,E,[(E,W,.04)]),bone('hand'+n,'fore'+n,W,[(W,f,.03)])]
        for i,n in((0,'R'),(1,'L')):
            H,K,A=(tuple(map(float,q)) for q in(s.hp[i],s.leg[i][0],s.leg[i][1])); t=tuple(map(float,s.leg[i][1]+s.leg[i][2]/np.linalg.norm(s.leg[i][2])*.10-V3(0,.04,0))); B+=[bone('thigh'+n,'hips',H,[(H,K,.07)]),bone('shin'+n,'thigh'+n,K,[(K,A,.05)]),bone('foot'+n,'shin'+n,A,[(A,t,.04)])]
        return B
# ---------- putting a person together ----------
def tint(base,*lay):
    """a color, with softer or darker spots on top: (color, rule for how much)"""
    def f(p,n):
        P=Paint(len(p[0]),base)
        for c,k,*g in lay: P.on(c,k(p,n) if callable(k) else k*np.ones(len(p[0])),*(g[:1]))
        return P
    return f
def skinned(b,s):
    """a face with warm cheeks, a nose and lips. s: (skin, blush, lips)"""
    def f(p,n):
        x,y,z=b.h(p); P=Paint(len(x),s[0]); m=abs(x); P.on(s[1],ss(.030,.0,L((m-.043)/1.2,y+.030,(z+.075)))*.50); P.on(s[1],ss(.020,.004,L(x,y+.018,z+.115))*.35); P.on(s[1],ss(.072,.084,m)*ss(.05,.0,abs(y))*.25); P.g[:]=.10; return P
    return f
def person(name,b,parts,looks,eye=('#5a3a24','#2c1a10'),extra=(),r=1.05,mid=.95,low=True,crowd=False,scale=1.,box=((-.62,-.01,-.75),(.62,1.95,.62)),meta=None):
    """parts: (F, paints: one for each look, tris up close, tris far away, bones the piece may follow or None, box or None, res)
    looks: how many color sets. The first piece is the head."""
    fast=float(os.environ.get('FAST','1')); B=b.bones(); N=[q['name'] for q in B]
    whole=lambda p:np.minimum.reduce([q['F'](p) for q in parts])
    for q in B: q['up']=N.index(q['up']) if q['up'] else -1
    lens=Lens(b.H.out((0,-.01*b.hs,-.06*b.hs)),.090*b.hs,2.3); flatlens=Lens((9,9,9),.01,1.); levels=[] if crowd else [None]
    if low or crowd: levels.append(None)
    for i,q in enumerate(parts):
        F=q['F']; l=lens if q.get('fine') else flatlens; bx=q.get('box',box); v,f=trace(F,*bx,q.get('res',.0085)*fast,l)
        if not q.get('many'): v,f=biggest(v,f)
        T0=[q['tris'][1]] if crowd else [int(q['tris'][0]*(.72 if q.get('fine') else .62)),*q['tris'][1:len(levels)]]
        for k,n in enumerate(T0):
            V,T=lighten(v,f,n,l,F); Nn=grad(F,V); c=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
            if (c*Nn[T[:,0]]).sum(1).mean()<0: T=T[:,::-1]
            ao=shade(whole,V,Nn,.8); ao=(.52+.48*ao)[:,None]; w=skin(V,B,.022); only=q.get('bones')
            if only: keep=np.array([any(n0.startswith(o) for o in only) for n0 in N]); w=w*keep; w[:,N.index(only[0]) if only[0] in N else keep.argmax()]+=1e-6; w/=w.sum(1,keepdims=True)
            w=relax(w,T,len(V),k=8); C=[]
            for j in range(looks): P=q['paint'][j%len(q['paint'])](tuple(V.T.astype(float)),Nn); C.append(np.concatenate([np.clip(P.c*ao,0,1),P.g[:,None]],1))
            m=dict(v=V,n=Nn,c=C,w=w,t=T); a=levels[k]; levels[k]=m if a is None else merge2(a,m)
    if not crowd:
        E=b.eye; hd=N.index('head'); n=len(N)
        for e in [E.ball(eye,'#1d120e','#0a0606','#f3ece4',hd,n,hd,'#000000','#2a1712')]+E.rim(lambda p:E.carve(b.face0(p)*b.hs,p,1.14),'#2a1712',hd,n,wide=.10,tear=.05)+[x(N) if callable(x) else x for x in extra]:
            levels[0]=merge2(levels[0],dict(v=e['v'],n=e['n'],c=[e['c']]*looks if not isinstance(e['c'],list) else e['c'],w=e['w'],t=e['t']))
        k=len(levels[0]['v']); sk=None
    if scale!=1:
        for q in levels: q['v']=q['v']*scale
        for q in B: q['at']=tuple(c*scale for c in q['at'])
    if crowd: return levels[0]
    send(name,B,levels,dict(kind='person',r=r*scale,mid=mid*scale,**(meta or {})))
def merge2(a,b): k=len(a['v']); return dict(v=np.concatenate([a['v'],b['v']]),n=np.concatenate([a['n'],b['n']]),c=[np.concatenate(q) for q in zip(a['c'],b['c'])],w=np.concatenate([a['w'],b['w']]),t=np.concatenate([a['t'],b['t']+k]))
def send(name,bones,levels,meta):
    """the same packing as the animals (tools/animals/sculpt.py), with extra sets of colors at the end"""
    import sculpt; keep={}
    real=sculpt.order; ids=[]
    def order(T,n): i,t=real(T,n); ids.append(i); return i,t
    sculpt.order=order; sculpt.DIR='people'; sculpt.pack(name,meta,bones,[dict(v=q['v'],n=q['n'],c=q['c'][0],w=q['w'],t=q['t']) for q in levels]); sculpt.order=real; sculpt.DIR='animals'
    raw=b''.join(np.diff(np.round(np.clip(q['c'][j][i],0,1)*255).astype(np.int32),axis=0,prepend=np.zeros((1,4),np.int32)).astype(np.uint8).T.tobytes() for j in range(1,len(levels[0]['c'])) for q,i in zip(levels,ids))
    if raw:
        z=zlib.compressobj(9,zlib.DEFLATED,-15); d=base64.b64encode(z.compress(raw)+z.flush()).decode(); f=os.path.join(OUT,name+'.js'); s=open(f).read().rstrip(); assert s.endswith('};'); open(f,'w').write(s[:-2]+f',"looks":{len(levels[0]["c"])},"more":{json.dumps(d)}'+'};\n')
