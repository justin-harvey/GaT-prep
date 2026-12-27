"""Ambulocetus, the walking whale: about 3 m (10 ft) long, as heavy as a sea lion. He had a long snout, short front legs, huge back feet for paddling and a strong tail (American Museum of Natural History, Smithsonian). His fur and webbed toes are good guesses."""
from longago import *
from bird import seat
HD=Head((0,.56,-1.00),-4); EYE=Eye(HD.out((.082,.066,.015)),.0275,yaw=-46,pitch=22,roll=2,up=.30,low=.44)
TL=[((0,.44,.62),.200),((0,.40,.92),.140),((0,.35,1.22),.098),((0,.30,1.50),.064),((0,.26,1.74),.034)]
def torso(p):
    x,y,z=p; q=(x/1.06,y,z); d=chain(q,[((0,.45,-.48),.225),((0,.45,-.12),.270),((0,.48,.24),.275),((0,.47,.54),.215)],.14); d=smin(d,ell(mir(p),(.15,.44,-.46),(.12,.18,.17)),.08); d=smin(d,ell(mir(p),(.16,.45,.44),(.14,.20,.21)),.09); d=smin(d,flow((x/.98,y,z),[((0,.46,-.52),.205),((0,.51,-.76),.165),((0,.535,-.87),.118)]),.10); return smin(d,flow((x/1.05,y,z),TL),.10)
FRONT=[((.200,.42,-.46),.100),((.285,.30,-.40),.070),((.290,.17,-.47),.050),((.300,.075,-.52),.044)]
HIND=[((.190,.44,.42),.135),((.300,.36,.26),.090),((.330,.24,.40),.060),((.345,.11,.50),.048),((.350,.06,.46),.045)]
def paddle(m,cx,cz,r,n,turn):
    """a wide foot with skin between the toes"""
    d=None
    for i,t in enumerate(np.linspace(-1,1,n)): a=(t*30+turn)*np.pi/180; l=r*(1.65-.28*t*t); e=(cx+np.sin(a)*l,.022,cz-np.cos(a)*l); c=cap(m,(cx,.045,cz),e,.040,.017); d=c if d is None else smin(d,c,.020)
    w=ell(m,(cx+np.sin(turn*np.pi/180)*r*.78,.020,cz-np.cos(turn*np.pi/180)*r*.78),(r*.72,.016,r*.80)); return smax(smin(d,w,.03),.003-m[1],.006)
PF,PH=(.300,-.545,.105,5,12),(.360,.450,.215,4,16)
def legs(p): m=mir(p); return smin(chain(m,FRONT,.04),paddle(m,*PF),.03),smin(chain(m,HIND,.05),paddle(m,*PH),.03)
def head0(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z); d=ell(o,(0,.012,.07),(.112,.100,.150)); d=smin(d,chain((x/1.10,y,z),[((0,.0,-.04),.088),((0,-.014,-.22),.062),((0,-.020,-.40),.050),((0,-.018,-.47),.046)],.04),.05); d=smin(d,chain((x/1.15,y,z),[((0,-.060,.04),.066),((0,-.056,-.20),.044),((0,-.052,-.42),.034)],.04),.03); d=smin(d,ell(m,(.060,-.040,.05),(.050,.060,.100)),.04)
    d=smin(d,ell(m,(.066,.072,.010),(.034,.032,.044)),.03); d=nostril(d,m,(.021,.016,-.470),(.008,.008,.011),.004); return smin(d,ell(m,(.108,.036,.110),(.014,.026,.024)),.012)
seat(EYE,head0,.30)
def head(p): x,y,z=HD(p); return slit(EYE.carve(head0(p),p,1.17),x,y,z,(-.040,-.02),(-.040,-.56),.0026,.006)
def F(p): a,b=legs(p); d=smin(torso(p),a,.07); d=smin(d,b,.08); d=smin(d,head(p),.06); x,y,z=p; f=np.sin(y*46+z*21+np.sin(x*31)*1.3)*.0020+np.sin(z*39-y*17+x*23)*.0018; return d+f*ss(.10,.3,y)*ss(-.02,.06,head(p))
def mark(v): p=tuple(np.asarray(v,float).T); x,y,z=p; return np.minimum(np.minimum((blots(p,11,3.)-.40)*.05,(y-.46)*.5),(z+.62)*.3)*ss(.0,.05,head(p))-.03*ss(.05,.0,head(p))
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); hd=ss(.012,.0,head(p)); b=blots(p,5,6.); P=Paint(len(v),'#8d6f58'); P.g[:]=.22; P.on('#a5866e',ss(-.1,.7,b)*.5); P.on('#5f4b40',ss(.2,.9,n[:,1])*.5); P.on('#e3cfb2',ss(.36,.24,y+.03*b)*ss(.30,.16,abs(x))*(abs(z)<1.)*.95); P.on('#e3cfb2',hd*ss(-.030,-.055,Y)*.9); P.on('#5d473b',ss(.07,.02,y)*.5); P.on('#2f2522',hd*ss(-.44,-.49,Z)*ss(-.03,.0,Y)*.9,.5); P.on('#140e0d',ss(.003,.0,ell((abs(X),Y,Z),(.021,.016,-.470),(.008,.008,.011)))); P.on('#3a2b28',ss(.004,.001,cap((abs(X)*.35,Y,Z),(0,-.040,-.02),(0,-.040,-.56),.0026))*hd*.9)
    K=Paint(len(v),'#65503f'); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near,0,1); K.g[:]=.22; P.ink=K.c; return P
HJ=HD.out((0,.0,.17)); g=lambda s:(lambda q:(s*q[0],q[1],q[2]))
BONES=[bone('hips',None,(0,.47,.46),[((0,.47,.54),(0,.47,.32),.22)]),bone('spine','hips',(0,.47,.18),[((0,.47,.18),(0,.45,-.08),.26)]),bone('chest','spine',(0,.46,-.18),[((0,.45,-.20),(0,.45,-.46),.23)]),bone('neck','chest',(0,.48,-.58),[((0,.49,-.60),(0,.54,-.84),.16)]),bone('head','neck',HJ,[(HD.out((0,.0,.10)),HD.out((0,-.01,-.42)),.09)]),bone('lidR','head',EYE.c,OFF),bone('lidL','head',(-EYE.c[0],*EYE.c[1:]),OFF)]+tailbones([q for q,_ in TL],[.17,.12,.08,.05],.66)
for s,n in((1,'R'),(-1,'L')):
    f=g(s); Q=[f(t[0]) for t in FRONT]; BONES+=[bone('upperF'+n,'chest',Q[0],[(f((.25,.36,-.43)),Q[1],.07)],s),bone('lowerF'+n,'upperF'+n,Q[1],[(Q[1],Q[2],.05)],s),bone('pawF'+n,'lowerF'+n,Q[2],[(Q[3],f((.32,.03,-.66)),.05)],s)]
    Q=[f(t[0]) for t in HIND]; BONES+=[bone('upperH'+n,'hips',Q[0],[(f((.26,.40,.33)),Q[1],.09)],s),bone('lowerH'+n,'upperH'+n,Q[1],[(Q[1],Q[2],.06)],s),bone('footH'+n,'lowerH'+n,Q[2],[(Q[3],f((.40,.03,.22)),.06)],s)]
META=dict(face=[0,.57,-1.12],zoom=.62,low=1,r=1.65,mid=.42,height=.75,headr=.95,walk=dict(stride=.62,lift=.05),grazes=-.28,sniff=.10,up=.34,sway=1.0,turn=.8,front=dict(bones=['upperF','lowerF','pawF'],ball=[.04,-.60]),hind=dict(bones=['upperH','lowerH','footH'],ball=[.04,.42]))
if __name__=='__main__':
    finish('ambulocetus',F,HD,EYE,paint,BONES,META,(14500,3200),((-.62,-.01,-1.60),(.62,.82,1.80)),Lens(HD.out((0,.0,-.10)),.28,1.9),.0105,1.1,('#6b4526','#33200f'),'#5f4b40',(),head=head,neckz=.12,mark=mark,least=(.009,.02),most=(.08,.15),scale=.90)
