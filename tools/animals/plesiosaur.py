"""Thalassomedon, a long-necked sea reptile (a plesiosaur) from the sea that covered Kansas about 95 million years ago. About 37 feet (11 m) long, and more than half of that was neck.
The colors are a guess: dark on top and light below, like many sea animals today."""
from longago import *
from swimmer import flipper
HD=BigHead((0,.300,-3.72),-6,1.0); EYE=Eye(HD.out((.062,.040,-.045)),.0225,yaw=-52,pitch=8,roll=6,up=.32,low=.44)
NK=[((0,.02,-.62),.245),((0,.07,-1.15),.150),((0,.13,-1.75),.118),((0,.19,-2.35),.098),((0,.25,-2.95),.084),((0,.29,-3.42),.076),((0,.298,-3.66),.074)]
TL=[((0,.0,.62),.230),((0,.0,1.00),.120),((0,.0,1.40),.062),((0,.0,1.80),.016)]
FF=flipper((.330,-.110,-.500),(.84,-.18,.50),(-.50,0,.84),[(-.05,-.090),(.12,-.115),(.32,-.110),(.55,-.070),(.75,.000),(.87,.085),(.86,.120),(.70,.125),(.48,.115),(.28,.120),(.10,.120),(-.05,.080)],.040,.05)
HF=flipper((.290,-.110,.520),(.72,-.18,.66),(-.66,0,.72),[(-.05,-.085),(.12,-.105),(.32,-.100),(.52,-.060),(.70,.010),(.79,.085),(.77,.115),(.62,.120),(.42,.110),(.24,.110),(.08,.110),(-.05,.075)],.036,.05)
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); d=ell((x,y,z),(0,.0,.0),(.082,.068,.105)); d=smin(d,chain((x*.92,y*1.08,z),[((0,-.006,-.06),.066),((0,-.014,-.17),.046),((0,-.018,-.245),.027)],.03),.03); d=smin(d,ell(m,(.050,.030,-.030),(.026,.024,.045)),.02); d=nostril(d,m,(.018,.024,-.150),(.006,.006,.010),.004); return slit(EYE.carve(d,p,1.15),x,y,z,(-.028,-.02),(-.022,-.30),.0024,.006)
def body(p):
    x,y,z=p; d=ell((x,y,z),(0,-.01,.0),(.470,.330,.95)); d=smin(d,flow(p,NK,.05),.16); return smin(d,flow((x*1.05,y,z),TL,.05),.14)
def F(p): d=smin(smin(body(p),FF['F'](p),.07),HF['F'](p),.07); return smin(d+rough(p,16,.0022),head(p),.03)
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); hd=ss(.012,.0,head(p)); P=Paint(len(v),'#2f6f7d'); b=blots(p,5.,.7); P.on('#234f63',ss(.1,.8,b)*.75); P.on('#5fa3a0',ss(.1,.8,blots(p,8.,2.1))*.35); lo=ss(.10,-.55,n[:,1]+.12*b); P.on('#e9e3c8',lo*.95); P.on('#1f4557',ss(.62,.95,(np.sin(z*7.5+.6*np.sin(z*3))+.2*b))*ss(-.05,.35,n[:,1])*.55); P.on('#8fc0b6',hd*ss(.0,-.05,Y)*.5)
    P.on('#17222a',ss(.003,.0,ell((abs(X),Y,Z),(.018,.024,-.150),(.006,.006,.010)))); P.on('#33464d',hd*ss(.0030,.0006,cap((abs(X)*.35,Y,Z),(0,-.028,-.02),(0,-.022,-.30),.0024))); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near,0,1); P.g[:]=.55; return P
s=lambda q,k:(k*q[0],q[1],q[2]); HJ=HD.out((0,.0,.075))
B=[bone('hips',None,(0,0,0),[((0,0,-.45),(0,0,.45),.40)])]; up='hips'
for i,(a,b) in enumerate(((0,1),(1,2),(2,3),(3,5))): nm='neck'+(str(i+1) if i else ''); B.append(bone(nm,up,NK[a][0],[(NK[a][0],NK[b][0],NK[a][1]*.9)],only=lambda p:p[2]<-.45)); up=nm
B+=[bone('head',up,HJ,[(HD.out((0,0,.03)),HD.out((0,-.01,-.20)),.06)]),bone('lidR','head',EYE.c,OFF),bone('lidL','head',(-EYE.c[0],*EYE.c[1:]),OFF)]
for n,k in(('R',1),('L',-1)):
    A=np.array(FF['at']); U=FF['u']; H=np.array(HF['at']); V=HF['u']; t=lambda q:s(tuple(map(float,q)),k); B+=[bone('flip'+n,'hips',t(A),[(t(A+U*.10),t(A+U*.40),.07)],k),bone('tip'+n,'flip'+n,t(A+U*.46),[(t(A+U*.52),t(A+U*.82),.05)],k),bone('hind'+n,'hips',t(H),[(t(H+V*.10),t(H+V*.74),.07)],k)]
B+=[bone('tail1','hips',TL[0][0],[(TL[0][0],TL[2][0],.14)],only=lambda p:p[2]>.55),bone('tail2','tail1',TL[2][0],[(TL[2][0],TL[3][0],.05)],only=lambda p:p[2]>1.1)]
if __name__=='__main__':
    names=[b['name'] for b in B]; N=len(names); hd=names.index('head'); ex=[EYE.ball(('#c79a3a','#6b4a18'),'#2a1a0a','#050303','#20160e',hd,N,lids(names),'#2f6f7d','#1a2a30')]+EYE.rim(F,'#1a2a30',hd,N,wide=.18,tear=.1)
    M=dict(kind='turtle',swim=1,lid=EYE.hinge(),eye=EYE.c[1],face=[0,.30,-3.80],zoom=.5,r=2.8,mid=0,height=.9,L=11.,beat=1.5)
    build('plesiosaur',[dict(F=F,tris=(11500,2400))],paint,B,(-1.20,-.55,-4.10),(1.20,.48,1.90),Lens(HD.out((0,0,-.06)),.24,2.2),M,ex,res=.0165,size=1.6,stiff=lambda p:ss(.14,.08,HD(p)[2])*ss(.05,.01,head(p)),scale=2.0,least=(.012,.05),most=(.14,.26))
