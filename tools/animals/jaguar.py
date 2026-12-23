"""Jaguar. Published size: 63-76 cm at the shoulder, 1.1-1.85 m long, tail 45-75 cm, the shortest of any big cat (San Diego Zoo Wildlife Alliance).
Sculpted like the lion, but stockier, with a bigger head for its body and no mane. Rosettes with small dots inside on the body, solid spots on the head and legs, and bands on the tail."""
from hoofed import *
import lion as Z0
from scipy.spatial import cKDTree
B=.605; K=.735; HC=np.array([0,.600,-.605])                    # the body's size next to the lion's, the head's, and where the head sits
bod=lambda p:(p[0]/B/1.10,p[1]/B,p[2]/B); hdp=lambda p:(p[0]/K,(p[1]-HC[1])/K+Z0.H[1],(p[2]-HC[2])/K+Z0.H[2]); outh=lambda q:tuple((np.array(q)-np.array(Z0.H))*K+HC)
E0=Z0.EYE; EYE=Eye(outh(E0.c),E0.r*K,E0.a[0],E0.a[1],0,.22,E0.low,E0.wide)
def torso(p): x,y,z=p; d=Z0.torso(bod(p))*B; n=(x/.92,y,z); d=smin(d,chain(n,[((0,.525,-.36),.150),((0,.590,-.50),.118)],.05),.06); return smin(d,ell(p,(0,.435,-.02),(.150,.125,.30)),.06)
def legs(p):
    q=(p[0]/B/1.04,p[1]/B,p[2]/B); m=mir(p); a,b=Z0.legs(q); a,b=a*B-.007,b*B-.006; return a,b
TAIL=[((0,.520,.425),.034),((0,.475,.520),.027),((0,.380,.600),.024),((0,.285,.665),.022),((0,.205,.745),.021),((0,.190,.835),.017)]
tail=lambda p:chain(p,TAIL,.02)
def head(p):
    q=hdp(p); d=Z0.head(q); x,y,z=Z0.h(q); return smax(d,-cap((x*.12,y-Z0.lips(x,z),z),(0,0,-.13),(0,0,-.40),.0014),.004)*K
ears=lambda p:Z0.ears(hdp(p))*K
def F(p):
    a,b=legs(p); d=smin(torso(p),a,.04); d=smin(d,b,.045); d=smin(d,tail(p),.03); d=smin(d,head(p),.035); return smin(d,ears(p),.010)
def size(p):
    x,y,z=p; g=np.full(len(x),.108); g=np.where(y<.36,.072,g); g=np.where(y<.20,.050,g); g=np.where(z>.44,.070,g); g=np.where(z<-.40,.056,g); return np.where(head(p)<.012,.030,g)
def scatter():
    R=np.random.RandomState(11); q=np.stack([R.uniform(-.24,.24,60000),R.uniform(.05,.80,60000),R.uniform(-.86,.88,60000)],1); d=F(tuple(q.T)); q=q[abs(d)<.05]
    for _ in range(4): q=q-grad(F,q)*F(tuple(q.T))[:,None]
    q=q[(abs(F(tuple(q.T)))<.003)&(ears(tuple(q.T))>.01)]; g=size(tuple(q.T)); out=np.zeros((0,3)); G=np.zeros(0)
    for a,s in zip(q,g):
        if len(out)==0 or (np.linalg.norm(out-a,axis=1)>np.minimum(G,s)*.95).all(): out=np.vstack([out,a]); G=np.append(G,s)
    return out,G
C,G=scatter(); TREE=cKDTree(C); RN=np.random.RandomState(5).rand(len(C),3)
def spots(v):
    d,i=TREE.query(v,k=3); m=np.full(len(v),-.03)
    for k in range(3):
        j=i[:,k]; g=G[j]; w=v-C[j]; a=np.arctan2(w[:,1]+np.abs(w[:,0])*np.sign(C[j][:,1]-.45)*.6,w[:,2])+RN[j,0]*6.28; r=d[:,k]/g*(1+.10*np.sin(a*2+RN[j,1]*6)); big=g>.09
        ring=np.minimum(r-.235,.470-r)-.050-.075*np.maximum(0,np.cos(a*(4+(RN[j,2]>.5))))**3; dot=.062-np.abs(r-.0) ; e=np.where(big,np.maximum(ring,np.where(RN[j,1]>.45,dot,-1)),.300+.05*np.sin(a*3)-r); m=np.maximum(m,e*g)
    return m
def mark(v):
    v=np.asarray(v,float); p=tuple(v.T); x,y,z=p; m=spots(v); X,Y,Z=Z0.h(hdp(p)); hd=(head(p)<.012); fc=hd&(Z<-.02)
    m=np.where(fc,m-.004-.03*ss(-.10,-.17,Z)-.03*ss(-.03,-.07,Y)*ss(.02,-.1,Z)-.02*ss(2.0,1.6,L(*EYE.local(p))/EYE.r),m); belly=ss(.33,.29,y)*ss(-.24,-.2,z)*ss(.26,.2,z); m=m-.006*belly
    tl=tail(p)<.006; m=np.where(tl&(z>.60),np.maximum(m,np.minimum(.010-abs(((z*13.5)%1)-.5)*.04+.004,.02)),m); m=np.where(tl,np.maximum(m,z-.800),m); m=np.maximum(m,.006-y); e=ears(p); q=turned((abs(hdp(p)[0]),hdp(p)[1],hdp(p)[2]),(.110,1.085,-.925),yaw=-24,roll=-30); return np.where(e<.003,np.where(q[2]>.0,np.minimum(.012,.030-abs(q[1]-.045)),-.03),m)
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; q=hdp(p); X,Y,Z=Z0.h(q); hd=ss(.012,.0,head(p)); P=Paint(len(v),'#e6a44c'); K_=Paint(len(v),'#2a1812'); d,i=TREE.query(v,k=1); inside=(G[i]>.09)*ss(.40,.30,d/G[i]); P.on('#d08434',inside*.75); P.on('#c98236',ss(.62,.74,y)*.5); P.on('#fbeeda',ss(.36,.28,y)*ss(-.30,-.22,z)*ss(.30,.22,z)); P.on('#fbeeda',ss(.10,.02,abs(x))*ss(.42,.34,y)); P.on('#f1cf98',ss(.30,.10,y)*.6)
    P.on('#fdf3e2',hd*ss(.004,-.012,ell((abs(X),Y,Z),(.034,-.050,-.225),(.045,.040,.062)))*ss(.004,-.022,Y)); P.on('#fdf3e2',hd*ss(-.060,-.080,Y)*ss(-.06,-.15,Z)); P.on('#fdeed2',hd*ss(.026,.010,L(abs(X)-.066,(Y-.006)*1.1,(Z+.118)*.8))*.85); P.on('#c98a86',hd*ss(.0025,-.0010,ell((X,Y,Z),(0,-.0035,-.281),(.0305,.0155,.0150))),.28); P.on('#2a1512',ss(.0035,.0005,ell((abs(X),Y,Z),(.0185,-.0085,-.2985),(.0075,.0048,.012)))); P.on('#4a2620',hd*ss(.003,.0005,cap((X*.12,Y-Z0.lips(X,Z),Z),(0,0,-.13),(0,0,-.40),.0014)))
    k=ss(.005,.0,ears(p)); P.on('#f4dcb4',k*.6); near=ss(1.75,1.35,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.8*near+.4*k,0,1); P.ink=K_.c; P.g=np.maximum(P.g,.08); return P
sc=lambda q:tuple(np.array(q)*B*[1.05,1,1]); T=[(sc(t[0]),t[1]*B) for t in Z0.FRONT]; Hn=[(sc(t[0]),t[1]*B) for t in Z0.HIND]; HJ=outh((0,.955,-.875)); EB=outh((.098,1.055,-.925))
def fix():
    o=[]
    for s,n in((1,'R'),(-1,'L')):
        f=lambda q:(s*q[0],q[1],q[2])
        o+= [bone('upperF'+n,'chest',f(T[0][0]),[(f((.095,.36,-.25)),f(T[1][0]),.062)],s),bone('lowerF'+n,'upperF'+n,f(T[1][0]),[(f(T[1][0]),f(T[2][0]),.042)],s),bone('pawF'+n,'lowerF'+n,f(T[2][0]),[(f((.099,.08,-.26)),f((.10,.03,-.315)),.036)],s,only=lambda p:p[1]<.145)]
        o+= [bone('upperH'+n,'hips',f(Hn[0][0]),[(f((.076,.40,.278)),f(Hn[1][0]),.080)],s),bone('lowerH'+n,'upperH'+n,f(Hn[1][0]),[(f(Hn[1][0]),f(Hn[2][0]),.042)],s),bone('footH'+n,'lowerH'+n,f(Hn[2][0]),[(f(Hn[2][0]),f(Hn[3][0]),.029)],s,only=lambda p:p[1]<.205),bone('pawH'+n,'footH'+n,f(Hn[3][0]),[(f((.094,.03,.356)),f((.095,.025,.30)),.030)],s,only=lambda p:p[1]<.08)]
    return o
BONES=[bone('hips',None,(0,.475,.27),[((0,.46,.33),(0,.46,.17),.13)]),bone('spine','hips',(0,.485,.09),[((0,.455,.11),(0,.44,-.01),.135)]),bone('chest','spine',(0,.485,-.09),[((0,.45,-.09),(0,.45,-.30),.15)]),bone('neck','chest',(0,.525,-.36),[((0,.53,-.37),(0,.565,-.47),.11)]),bone('head','neck',HJ,[(outh((0,.98,-.93)),outh((0,.97,-1.10)),.10)]),bone('lidR','head',EYE.c,OFF),bone('lidL','head',(-EYE.c[0],*EYE.c[1:]),OFF)]
for s,n in((1,'R'),(-1,'L')): BONES.append(bone('ear'+n,'head',(s*EB[0],EB[1],EB[2]),[((s*(EB[0]+.012),EB[1]+.033,EB[2]),(s*(EB[0]+.025),EB[1]+.055,EB[2]),.022)],s,only=lambda p:ears(p)<.005))
for i in range(4): BONES.append(bone(f'tail{i+1}','hips' if i==0 else f'tail{i}',TAIL[i][0],[(TAIL[i][0],TAIL[i+1][0],.02)]+([(TAIL[4][0],TAIL[5][0],.02)] if i==3 else []),only=lambda p:p[2]>.41))
BONES+=fix()
META=dict(face=list(outh((0,.985,-1.02))),zoom=.80,r=.92,mid=.42,height=.72,walk=dict(stride=.60,lift=.055),grazes=-.62,sniff=.35,up=.22,front=dict(bones=['upperF','lowerF','pawF']),hind=dict(bones=['upperH','lowerH','footH','pawH']))
def fine(a,b): return lambda v:np.where(head(tuple(v.T))<.02,a,b)
class HS:
    def __call__(s,p): return tuple(c*K for c in Z0.h(hdp(p)))
if __name__=='__main__': print(len(C),'spots'); finish('jaguar',F,HS(),EYE,paint,BONES,META,(12500,2600),((-.24,-.01,-.92),(.24,.80,.90)),Lens(outh((0,.96,-1.10)),.17,2.6),.0062,.68,('#cfa03a','#7e541a'),'#d99a4a',head=head,neckz=.075,rimcol='#2a1610',wide=.17,mark=mark,least=(fine(.0045,.0075),fine(.012,.020)),most=(fine(.03,.06),fine(.06,.10)))
