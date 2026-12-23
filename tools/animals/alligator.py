"""American alligator. Published size: 3-4.5 m for males, 2.6 m for females (Smithsonian's National Zoo); this one is 3.2 m.
A wide rounded snout, eyes and nostrils on top, rows of bony bumps down the back and a tall tail with a saw edge. He opens his mouth to show pink."""
from hoofed import *
HD=Head((0,.265,-.965),4); EYE=Eye(HD.out((.0830,.080,-.010)),.0245,yaw=-62,pitch=8,roll=-2,up=.26,low=.42)
def scute(p):
    """rows of bony bumps along the back that join into two, then one, saw-tooth crest on the tail"""
    x,y,z=p; w=.072*np.clip(1-(z-.45)/1.0,.42,1); r=abs(((abs(x)/w)%1)-.5)*2; c=np.clip(1-abs(((z/.088+.5*0)%1)-.55)*2.6,0,1); row=np.clip(1-(r*1.15)**2,0,1); rowsin=(abs(x)<w*3.0)*ss(-.80,-.70,z)*ss(.80,.45,z)
    return c**1.2*row*.018*rowsin
def tail(p):
    x,y,z=p; T=[((0,.200,.50),.150),((0,.180,.85),.112),((0,.150,1.20),.078),((0,.115,1.55),.048),((0,.085,1.85),.026),((0,.070,2.02),.010)]
    d=chain((x*1.12,y,z),T,.08); top=np.interp(z,[.5,.85,1.2,1.55,1.85,2.02],[.345,.300,.236,.170,.116,.080]); saw=np.clip(1-abs(((z/.088)%1)-.60)*1.9,0,1); h=.062*ss(.5,.85,z)*ss(2.05,1.6,z)
    off=.034*ss(1.25,.95,z); fin=np.maximum(np.maximum(abs(abs(x)-off)-.0085,y-top-h*saw),top-.05-y); return smin(d,np.maximum(fin,np.maximum(.5-z,z-2.02)),.012)
def torso(p):
    x,y,z=p; q=(x/1.42,y,z); d=chain(q,[((0,.205,-.58),.120),((0,.205,-.40),.152),((0,.205,.0),.188),((0,.205,.34),.160),((0,.200,.52),.135)],.10); d=smax(d,.032-y,.06); return smin(d,tail(p),.05)
FRONT=[((.185,.205,-.44),.070),((.320,.200,-.360),.050),((.385,.115,-.450),.036),((.405,.050,-.485),.032)]
HIND=[((.175,.195,.40),.085),((.350,.205,.280),.058),((.395,.115,.420),.042),((.420,.050,.440),.036)]
def web(m,cx,cz,r,n,s):
    d=ell(m,(cx,.026,cz),(r*.95,.024,r)); 
    for t in np.linspace(-.8,.8,n): d=smin(d,cap(m,(cx+t*r*.4+.01,.026,cz-r*.3),(cx+(t*1.0+.35)*r*s,.012,cz-r*(1.65-.5*t*t)*s),.017,.008),.012)
    return smax(d,.002-m[1],.006)
def legs(p): m=mir(p); return smin(chain(m,FRONT,.03),web(m,.415,-.515,.052,5,1.),.02),smin(chain(m,HIND,.035),web(m,.430,.395,.062,4,1.05),.02)
CORNER=-.010
def lips(x,z): return -.022+.012*np.sin(np.clip(-z-.05,0,.6)*13)*ss(-.05,-.12,z)+.020*ss(-.10,CORNER,z)
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z); d=ell(o,(0,.005,.060),(.165,.090,.170)); d=smin(d,ell(m,(.085,.000,-.020),(.075,.062,.110)),.04)
    d=smin(d,chain((x/2.05,y,z),[((0,.002,-.10),.062),((0,-.006,-.28),.052),((0,-.010,-.42),.050),((0,-.012,-.500),.043)],.04),.05); d=smin(d,chain((x/2.05,y,z),[((0,-.052,-.02),.054),((0,-.048,-.28),.042),((0,-.045,-.47),.036)],.04),.03)
    d=smin(d,ell(m,(.076,.066,.004),(.040,.040,.058)),.025); d=smin(d,ell(m,(.026,.036,-.505),(.024,.018,.024)),.016); d=nostril(d,m,(.027,.054,-.512),(.0085,.008,.010),.005); b=(1-abs(((z*11)%1)-.5)*2)**2*ss(-.06,-.14,z)*ss(-.50,-.42,z); d=d-.0035*b*ss(.04,.02,abs(x)-.0)*ss(.0,.03,y); return EYE.carve(d,p,1.17)
def tongue(p): x,y,z=HD(p); return ell((x,y-lips(x,z)+.020,z),(0,0,-.22),(.062,.013,.170))
def cut(p): x,y,z=HD(p); return np.maximum(y-lips(x,z),z-CORNER)
def palate(p): x,y,z=HD(p); return ell((x,y-lips(x,z),z),(0,-.002,-.265),(.088,.028,.225))
def F0(p): a,b=legs(p); d=smin(torso(p),a,.045); d=smin(d,b,.05); n=chain((p[0]/1.35,p[1],p[2]),[((0,.215,-.60),.118),((0,.235,-.82),.098)],.05); d=smin(d,n,.06); return smin(d,head(p),.05)-scute(p)*ss(.18,.26,p[1])
def upper(p): return smax(smax(F0(p),-cut(p),.007),-palate(p),.006)
def lower(p): x,y,z=HD(p); d=smax(smax(F0(p)+.0006*ss(CORNER-.03,CORNER,z),np.maximum(y-lips(x,z),z-CORNER-.010),.007),-ell((x,y-lips(x,z),z),(0,.002,-.265),(.084,.024,.215)),.006); return smin(d,np.maximum(tongue(p),z-CORNER+.004),.005)
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); hd=ss(.012,.0,head(p)); P=Paint(len(v),'#5a6148'); P.g[:]=.24; w=.02*np.sin(z*17+x*13)+.015*np.sin(x*31-z*11); s=scute(p)/.018; P.on('#3f4636',ss(.25,.35,y+w)*.7); P.on('#747a5a',np.clip(s,0,1)*.45); P.on('#2f3529',(z>.6)*ss(.30,.8,np.sin(z*14)+w*8)*.55); P.on('#d8cda2',ss(.135,.085,y+w*.5)*ss(.42,.30,abs(x))*(1-hd)); P.on('#4a503c',ss(.05,.025,y)*ss(.30,.36,abs(x))*.7)
    P.on('#dfd4a8',hd*ss(-.030,-.052,Y+w*.3)); P.on('#8a8a68',hd*ss(.0,-.018,Y)*ss(-.05,-.10,Z)*.6); P.on('#23261d',ss(.004,.0,ell((abs(X),Y,Z),(.027,.054,-.512),(.0085,.008,.010)))); P.on('#4b513c',hd*ss(.05,.09,Y)*.6)
    dy=Y-lips(X,Z); fr=ss(CORNER+.004,CORNER-.006,Z); q=fr*ss(-.004,-.009,F0(p))*ss(.075,.060,abs(dy)); P.on('#3a3c2e',fr*ss(-.0005,-.003,F0(p))*(1-q)*ss(.02,.01,abs(dy))*.8,.0); P.on('#eeb0a0',q,.4); P.on('#d98a80',q*ss(-.12,-.04,Z),.35); P.on('#f3bcae',ss(.002,-.001,tongue(p))*fr*(dy<.006),.45); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near+.6*q,0,1); return P
HJ=HD.out((0,-.0,.150)); JAW=HD.out((0,-.030,.045)); f=lambda s:(lambda q:(s*q[0],q[1],q[2]))
BONES=[bone('hips',None,(0,.205,.40),[((0,.205,.48),(0,.205,.28),.17)]),bone('spine','hips',(0,.205,.12),[((0,.205,.12),(0,.205,-.12),.19)]),bone('chest','spine',(0,.205,-.20),[((0,.205,-.22),(0,.205,-.44),.17)]),bone('neck','chest',(0,.215,-.56),[((0,.215,-.58),(0,.235,-.78),.11)]),bone('head','neck',HJ,[(HD.out((0,.0,.06)),HD.out((0,-.01,-.46)),.10)]),bone('lidR','head',EYE.c,OFF),bone('lidL','head',(-EYE.c[0],*EYE.c[1:]),OFF),bone('jaw','head',JAW,OFF)]
TB=[(0,.200,.58),(0,.180,.85),(0,.150,1.20),(0,.115,1.55),(0,.07,2.02)]
for i in range(4): BONES.append(bone(f'tail{i+1}','hips' if i==0 else f'tail{i}',TB[i],[(TB[i],TB[i+1],[.12,.09,.06,.03][i])],only=lambda p:p[2]>.52))
for s,n in((1,'R'),(-1,'L')):
    g=f(s); Q=[g(t[0]) for t in FRONT]; BONES+=[bone('upperF'+n,'chest',Q[0],[(g((.27,.20,-.39)),Q[1],.055)],s),bone('lowerF'+n,'upperF'+n,Q[1],[(Q[1],Q[2],.04)],s),bone('pawF'+n,'lowerF'+n,Q[2],[(Q[3],g((.43,.02,-.55)),.035)],s)]
    Q=[g(t[0]) for t in HIND]; BONES+=[bone('upperH'+n,'hips',Q[0],[(g((.28,.20,.33)),Q[1],.06)],s),bone('lowerH'+n,'upperH'+n,Q[1],[(Q[1],Q[2],.045)],s),bone('footH'+n,'lowerH'+n,Q[2],[(Q[3],g((.44,.02,.36)),.04)],s)]
META=dict(face=[0,.27,-1.05],zoom=.66,low=1,r=1.75,mid=.24,height=.42,walk=dict(stride=.5,lift=.03),grazes=0,sniff=0,up=.30,gape=1,jaw=.42,sway=1.6,turn=.7,front=dict(bones=['upperF','lowerF','pawF'],ball=[.03,-.50]),hind=dict(bones=['upperH','lowerH','footH'],ball=[.03,.42]))
def bite(low):
    def go(v,w,names):
        X,Y,Z=HD(tuple(v.T)); dy=Y-lips(X,Z); hd=ss(.05,.0,head(tuple(v.T)))*ss(.10,.0,Z); w=w*(1-hd[:,None]); w[:,names.index('head')]+=hd
        G=ss(CORNER+.085,CORNER-.05,Z); side=ss(.010,-.055,dy); j=G*(side+(1-side)*ss(CORNER,CORNER-.05,Z)) if low else G*side*ss(CORNER-.05,CORNER,Z)*(Z>CORNER-.05); j=np.clip(j*ss(.06,.0,head(tuple(v.T))),0,1); w=w*(1-j[:,None]); w[:,names.index('jaw')]+=j; return w
    return go
def teeth(names,N,hd):
    o=[]; jw=names.index('jaw'); W=lambda z:np.interp(z,[-.50,-.42,-.28,-.12],[.062,.096,.104,.118])
    for s in(1,-1):
        for i,z in enumerate(np.linspace(-.475,-.14,11)):
            x=W(z)*.93; y=lips(x,z); o.append(cone(HD.out((s*x,y+.016,z)),HD.out((s*(x+.004),y-.016-.007*(i%4==1),z)),.0075,'#f3e8c4',hd,N,seg=5)); 
            if i%2: o.append(cone(HD.out((s*x*.88,y-.018,z-.012)),HD.out((s*x*.88,y+.012,z-.012)),.0068,'#f3e8c4',jw,N,seg=5))
    return o
if __name__=='__main__':
    c=HD.out((0,-.04,-.25)); hx=lambda p:ss(.10,.02,HD(p)[2])*ss(.05,.01,head(p))
    finish('alligator',F0,HD,EYE,paint,BONES,META,None,((-.60,-.01,-1.56),(.60,.52,2.08)),Lens(HD.out((0,.02,-.12)),.26,1.7),.0092,1.,('#b89a3a','#6b5a1c'),'#5c6349',teeth,parts=[dict(F=upper,skin=F0,tris=(15500,3400),w=bite(0)),dict(F=lower,skin=F0,tris=(2100,420),w=bite(1),box=((-.18,c[1]-.13,c[2]-.32),(.18,c[1]+.13,c[2]+.32)))],head=head,neckz=.10)
