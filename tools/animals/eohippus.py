"""Eohippus, the dawn horse: about 35 cm (14 in) at the shoulder, as big as a fox (PBS Eons; American Museum of Natural History). Four toes in front, three behind, each with a tiny hoof. The spots and stripes are a guess: small forest animals often have them."""
from longago import *
HD=Head((0,1.42,-.98),-24); EYE=Eye(HD.out((.078,.030,-.010)),.0310,yaw=-62,pitch=4,roll=6,up=.32,low=.46)
def torso(p):
    x,y,z=p; q=(x/.84,y,z); d=chain(q,[((0,1.02,-.46),.215),((0,1.06,-.12),.245),((0,1.12,.22),.250),((0,1.06,.50),.205)],.14); d=smin(d,ell(mir(p),(.09,.96,-.46),(.09,.22,.16)),.07); d=smin(d,ell(mir(p),(.10,1.00,.46),(.11,.26,.19)),.08); return smin(d,flow((x/.82,y,z),[((0,1.08,-.52),.165),((0,1.23,-.72),.125),((0,1.38,-.88),.100)]),.09)
FRONT=[((.105,.92,-.46),.100),((.115,.72,-.42),.066),((.112,.55,-.47),.044),((.110,.45,-.48),.041),((.110,.26,-.47),.030),((.110,.13,-.48),.034)]
HIND=[((.100,1.02,.44),.150),((.130,.80,.32),.100),((.122,.62,.46),.058),((.116,.48,.58),.040),((.114,.28,.54),.031),((.114,.13,.50),.034)]
def toes(m,cx,cz,n):
    d=ell(m,(cx,.085,cz+.01),(.042,.045,.050))
    for a in(np.linspace(-34,34,n)*np.pi/180): e=(cx+np.sin(a)*.070,.030,cz-np.cos(a)*.085); d=smin(d,cap(m,(cx+np.sin(a)*.02,.075,cz-.02),e,.024,.022),.012)
    return smax(d,.003-m[1],.006)
def hoofs(m,cx,cz,n):
    d=None
    for a in(np.linspace(-34,34,n)*np.pi/180): e=ell(m,(cx+np.sin(a)*.078,.024,cz-np.cos(a)*.097),(.022,.026,.028)); d=e if d is None else np.minimum(d,e)
    return smax(d,.003-m[1],.004)
def legs(p): m=mir(p); a=smin(smin(chain(m,FRONT,.03),toes(m,.110,-.50,4),.02),hoofs(m,.110,-.50,4),.006); b=smin(smin(chain(m,HIND,.035),toes(m,.114,.47,3),.02),hoofs(m,.114,.47,3),.006); return a,b
TAIL=[((0,1.16,.66),.040),((0,1.10,.80),.036),((0,.96,.90),.034),((0,.80,.95),.030),((0,.66,.97),.014)]
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z); d=ell(o,(0,.0,.06),(.082,.082,.112)); d=smin(d,chain((x/1.0,y,z),[((0,-.018,-.02),.074),((0,-.036,-.15),.053),((0,-.044,-.245),.041)],.04),.04); d=smin(d,ell(m,(.040,-.062,.04),(.036,.050,.095)),.03); d=smin(d,ell(o,(0,-.076,-.215),(.026,.018,.045)),.015); d=nostril(d,m,(.021,-.034,-.280),(.007,.010,.010),.004); return slit(EYE.carve(d,p,1.17),x,y,z,(-.062,-.14),(-.064,-.34),.002,.005)
EAR=HD.out((.058,.066,.115)); ears=lambda p:ear(p,EAR,(-20,2,-18),(.042,.088,.028))
def F(p):
    a,b=legs(p); d=smin(torso(p),a,.05); d=smin(d,b,.05); d=smin(d,chain(p,TAIL,.03),.03); d=smin(d,head(p),.045); x,y,z=p; f=np.sin(y*48+z*23+np.sin(x*31)*1.3)*.0016+np.sin(z*41-y*19+x*23)*.0014; s=y*.70-z*.72; cr=chain((x*2.2,y,z),[((0,1.545,-.96),.022),((0,1.50,-.82),.034),((0,1.36,-.64),.034),((0,1.26,-.46),.022)],.03)/1.4+abs(np.sin(s*60))*.005; return smin(smin(d+f*ss(.12,.4,y),cr,.02),ears(p)[0],.014)
def mark(v):
    p=tuple(np.asarray(v,float).T); x,y,z=p; row=(y-1.02+.05*np.sin(z*5))/.105; i=np.round(row); u=(z*7.2+i*.5); s=.024-L((u-np.round(u))/7.2,(row-i)*.105*.8); body=(z>-.50)&(z<.62)&(y>.86)&(abs(x)>.05); k=np.where(body,s,-.03); rg=.010-abs(((y*13)%1)-.5)/13; k=np.where((y<.62)&(y>.17)&(head(p)>.05),np.minimum(rg,.03),k); return np.where(head(p)<.03,-.03,k)
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); hd=ss(.012,.0,head(p)); P=Paint(len(v),'#a8713f'); P.on('#8a5630',ss(1.10,1.34,y)*.6); P.on('#ecd3a6',ss(.92,.78,y)*ss(-.55,-.4,z)*ss(.45,.3,z)*(y>.7)*.9); P.on('#efd9b0',hd*ss(-.05,-.09,Y)*.9); P.on('#6e4527',hd*ss(.02,.07,Y)*.5); P.on('#3a2620',hd*ss(-.235,-.275,Z)*.95,.45); P.on('#160f0d',ss(.003,.0,ell((abs(X),Y,Z),(.021,-.034,-.280),(.007,.010,.010))))
    cr=chain((x*2.2,y,z),[((0,1.545,-.96),.022),((0,1.50,-.82),.034),((0,1.36,-.64),.034),((0,1.26,-.46),.022)],.03)/1.4; P.on('#3d271c',ss(.012,.002,cr)*(hd<.6)); P.on('#3d271c',(z>.70)*ss(1.10,.90,y)*.9); m=mir(p); hf=np.where(z<0,hoofs(m,.110,-.50,4),hoofs(m,.114,.47,3)); P.on('#352520',ss(.004,-.001,hf),.4); e,q=ears(p); P.on('#e2b48c',ss(.006,.0,e)*ss(.002,-.008,q[2])*.8)
    K=Paint(len(v),'#f3dfb8'); K.on('#6b4228',(y<.64)&(head(p)>.05)); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near,0,1); P.g[:]=np.maximum(P.g,.07); K.g[:]=.07; P.ink=K.c; return P
HJ=HD.out((0,-.02,.135))
BONES=skeleton(((0,1.10,.42),(0,1.08,.52),(0,1.08,.24),.20),((0,1.10,.12),(0,1.08,.12),(0,1.06,-.10),.22),((0,1.08,-.20),(0,1.04,-.22),(0,1.02,-.46),.19),[((0,1.12,-.54),.13),((0,1.26,-.74),.10),(HJ,.08)],(HJ,HD.out((0,-.02,.08)),HD.out((0,-.04,-.24)),.07),EYE.c,(EAR,HD.out((.080,.11,.135)),HD.out((.11,.18,.15)),.025,lambda p:ears(p)[0]<.008),TAIL,
 [(.112,.86,-.45),((.105,.94,-.45),.08),((.112,.53,-.47),.045),((.110,.13,-.48),.035),((.110,.03,-.56),.04)],[(.115,.90,.40),((.100,1.04,.44),.13),((.130,.78,.32),.08),((.116,.47,.575),.045),((.114,.13,.50),.036),((.114,.03,.42),.04)],lambda p:(p[2]>.66)&(p[1]<1.22))
META=dict(face=[0,1.39,-1.06],zoom=.62,r=1.12,mid=.86,height=1.45,headr=.62,walk=dict(stride=.95,lift=.11),grazes=-1.45,sniff=.62,bow=.10,up=.24,sway=1.1,**LEGS)
if __name__=='__main__':
    finish('eohippus',F,HD,EYE,paint,BONES,META,(13000,2900),((-.32,-.01,-1.36),(.32,1.78,1.05)),Lens(HD.out((0,-.02,-.08)),.24,2.2),.0100,1.1,('#5a371f','#2c190d'),'#5a3a24',(),head=head,neckz=.12,mark=mark,least=(.007,.030),most=(.07,.16),scale=.285)
