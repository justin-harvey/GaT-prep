"""Two sea turtles from one shape. Green turtle: shell about 1 m long, small round head, long flippers. Loggerhead: a red-brown shell and a big, strong head (NOAA Fisheries).
Sculpted with a shell about 1.3 units long. He flies through the water with his front flippers."""
from swimmer import *
SH=rounded([(0,-.600),(.16,-.590),(.34,-.480),(.455,-.250),(.480,.0),(.440,.240),(.330,.460),(.180,.620),(.045,.700),(0,.705)],5)
from scipy.spatial import cKDTree
GR=np.stack(np.meshgrid(np.arange(-2,15),np.arange(-6,6),np.arange(-15,14),indexing='ij'),-1).reshape(-1,3).astype(float); GR+=np.random.RandomState(7).uniform(-.30,.30,GR.shape); GR[:,2]+=.5*(np.floor(GR[:,0]+.5)%2); KD=cKDTree(GR)
def cells(p,f,gap):
    """patches like the scales on his skin: above zero inside a patch"""
    q=np.stack([np.asarray(c,float).ravel() for c in p],1)*f; q[:,0]=abs(q[:,0]); d,_=KD.query(q,k=2); return (d[:,1]-d[:,0])*.5/f-gap
def seams():
    """the lines between the plates of the shell, as (x, z) lines on the right side"""
    c=[(.105,-.520),(.150,-.400),(.115,-.285),(.175,-.150),(.125,-.030),(.180,.105),(.120,.225),(.155,.340),(.085,.445),(.110,.545)]; o=[(c[i],c[i+1]) for i in range(len(c)-1)]
    o+=[((0,-.520),(.105,-.520)),((0,-.285),(.115,-.285)),((0,-.030),(.125,-.030)),((0,.225),(.120,.225)),((0,.445),(.085,.445))]; o+=[((.150,-.400),(.335,-.410)),((.175,-.150),(.405,-.175)),((.180,.105),(.395,.120)),((.155,.340),(.300,.385))]
    m=[(.0,-.545),(.17,-.525),(.300,-.440),(.395,-.250),(.420,.0),(.385,.225),(.285,.420),(.150,.570),(.0,.635)]; o+=[(m[i],m[i+1]) for i in range(len(m)-1)]
    for i in range(len(m)-1):
        for t in(.0,.5): x=m[i][0]*(1-t)+m[i+1][0]*t; z=m[i][1]*(1-t)+m[i+1][1]*t; r=np.hypot(x,z)+1e-6; o.append(((x,z),(x+x/r*.10,z+z/r*.10)))
    return o
SE=seams()
def seam(p): x,z=abs(p[0]),p[2]; return np.min([L(x-a[0]-(b[0]-a[0])*t,z-a[1]-(b[1]-a[1])*t) for a,b in SE for t in [np.clip(((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2),0,1)]],0)
def make_turtle(name,scale,c,head,hr,reach,meta={}):
    """c: colors of the shell seams, shell, shell streaks, skin, skin patches, belly"""
    HD=Head(head,4); E=Eye(HD.out((hr*.66,hr*.22,-hr*.52)),hr*.165,yaw=-60,pitch=4,roll=6,up=.32,low=.44); ff=flipper((.350,-.045,-.400),(.86,-.10,.36),(-.36,0,.86),[(u*reach,v) for u,v in((-.05,-.075),(.10,-.090),(.28,-.085),(.46,-.045),(.63,.030),(.740,.115),(.690,.130),(.52,.105),(.34,.080),(.16,.085),(.03,.080),(-.05,.065))],.026,.04); hf=flipper((.235,-.055,.520),(.56,-.10,.80),(-.80,0,.56),[(-.05,-.060),(.08,-.080),(.22,-.095),(.330,-.040),(.340,.035),(.25,.075),(.10,.070),(-.05,.055)],.020)
    def shell(p):
        x,y,z=p; k=np.where(z>0,.66+.05,.605); q=(x/.478,y/np.where(y>0,.235+.02*ss(.3,-.3,z),.125),z/k); k0=L(*q); k1=L(q[0]/.478,q[1]/np.where(y>0,.235,.125),q[2]/k)+1e-9; d=k0*(k0-1)/k1; e=poly(abs(x),z,SH); d=smax(d,e,.03); return smin(d,smax(e,abs(y+.022)-.016*np.sqrt(np.clip(-e/.05,0,1)),.006),.03)
    def skin_(p): x,y,z=p; q=HD(p); d=cap(p,(0,-.030,-.40),(0,head[1]-.01,head[2]+hr*.5),.115,hr*.86); h=ell(q,(0,0,0),(hr*.86,hr*.84,hr*1.10)); h=smin(h,ell(q,(0,-hr*.16,-hr*.80),(hr*.50,hr*.52,hr*.56)),hr*.4); d=smin(d,h,.05); d=smin(d,ff['F'](p),.04); return smin(d,hf['F'](p),.04)
    def F0(p): return smin(shell(p),skin_(p),.012)
    seat(E,F0,.42); F=lambda p:E.carve(F0(p),p,1.12); s=lambda q,k:(k*q[0],q[1],q[2]); A=np.array(ff['at']); U=ff['u']; g=ff['long']; T1=A+U*g*.48; H=np.array(hf['at']); 
    B=[bone('hips',None,(0,0,0),[((0,0,-.30),(0,0,.30),.30)]),bone('neck','hips',(0,-.02,-.50),[((0,head[1]*.3,-.60),(0,head[1]*.8,head[2]+hr*1.1),.08)]),bone('head','neck',(0,head[1],head[2]+hr*.7),[(HD.out((0,0,0)),HD.out((0,0,-hr)),hr*.8)]),bone('lidR','head',E.c,OFF),bone('lidL','head',(-E.c[0],*E.c[1:]),OFF)]
    for n,k in(('R',1),('L',-1)): B+=[bone('flip'+n,'hips',s(tuple(A),k),[(s(tuple(A+U*g*.12),k),s(tuple(A+U*g*.42),k),.05)],k),bone('tip'+n,'flip'+n,s(tuple(T1),k),[(s(tuple(A+U*g*.56),k),s(tuple(A+U*g*.95),k),.04)],k),bone('hind'+n,'hips',s(tuple(H),k),[(s(tuple(H+hf['u']*.10),k),s(tuple(H+hf['u']*.32),k),.05)],k)]
    names=[b['name'] for b in B]; N=len(names); hd=names.index('head'); on=lambda p:shell(p)<skin_(p)+.002
    def mark(v): p=tuple(np.asarray(v,float).T); x,y,z=p; a=np.where(y>-.030,seam(p)-.0055,-.03); r=L(x,y-head[1],z-head[2]); w=cells(p,11.5,.0062); belly=np.where(y<-.052-.125*np.maximum(0,abs(x)-.30),-.03,0); return np.where(on(p),a,w+belly)
    def paint(v,n):
        p=tuple(v.T.astype(float)); x,y,z=p; o=on(p); q=tuple(e/hr for e in HD(p)); P=Paint(len(v),c['skin']); K=Paint(len(v),c['patch']); P.on(c['seam'],o*1.); K.on(c['shell'],o*1.); 
        cx=np.array([[0,-.41],[0,-.155],[0,.10],[0,.335],[0,.52],[.27,-.30],[.30,-.03],[.29,.24],[.20,.42]]); d=np.stack([L(abs(x)-a,z-b) for a,b in cx],1); i=d.argmin(1); an=np.arctan2(z-cx[i,1]-.05,abs(x)-cx[i,0]); K.on(c['streak'],o*ss(.15,.85,np.sin(an*11+i*2.1+2*np.sin(d.min(1)*30)))*ss(.01,.06,d.min(1))*.8); K.on(c['shell2'],o*ss(.0,.9,noise(p,9,3.))*.45)
        P.on(c['belly'],ss(-.10,-.7,n[:,1])*np.where(o,ss(-.02,-.05,y),1)); K.on(c['belly'],ss(-.2,-.8,n[:,1])*np.where(o,ss(-.02,-.05,y),.8)); near=ss(1.8,1.3,L(*E.local(p))/E.r); P.lit=np.clip(.6*near,0,1); P.on('#8a7a55',ss(-1.02,-1.2,q[2])*(q[1]<.2)*(z<-.6)*.5); P.g[:]=np.where(o,.62,.40); P.ink=K.c; return P
    ex=[E.ball(('#4a3420','#20140c'),'#1c0f09','#050303','#2a1c16',hd,N,lids(names),c['skin'],'#2a2418')]+E.rim(F,'#2a2418',hd,N,wide=.18,tear=.1)
    M=dict(kind='turtle',swim=1,lid=E.hinge(),eye=E.c[1],face=[0,head[1],head[2]-.04],zoom=.55,r=.95,mid=0,height=.4,L=1.6*scale,beat=2.2,**meta)
    build(name,[dict(F=F,tris=(9500,2200))],paint,B,(-1.10,-.36,-1.12),(1.10,.34,1.0),Lens(HD.at,hr*1.8,1.9),M,ex,res=.0110,size=1.,mark=mark,stiff=lambda p:ss(hr*1.5,hr*.9,L(p[0],p[1]-head[1],p[2]-head[2])),scale=scale,least=(.0080,.070),most=(.12,.22))
