"""Musk ox. Published size: 1.2-1.5 m at the shoulder and 1.9-2.4 m long (San Diego Zoo; dimensions.com).
A skirt of long hair that almost hides the short pale legs, a woolly hump, a pale saddle, and horns that meet in the middle, curve down and hook up."""
from hoofed import *
HD=Head((0,.885,-.985),-52); EYE=Eye(HD.out((.1080,.010,-.020)),.0240,yaw=-52,pitch=4,roll=2,up=.24,low=.42)
def lock(p,f=1.):
    """hair that falls in locks"""
    x,y,z=p; a=np.arctan2(x,z*.55+.02)*9+z*7; return (1-abs(np.sin(a*1.5+np.sin(y*7+z*5)*.7)))**1.5*.022*f+(1-abs(np.sin(a*3.4+y*3+np.sin(y*11)*.5)))**2*.010*f
def torso(p):
    x,y,z=p; m=mir(p); q=(x/.96,y,z); d=chain(q,[((0,.93,-.36),.395),((0,.88,.08),.400),((0,.86,.46),.355)],.16); d=smin(d,ell(p,(0,1.17,-.36),(.24,.215,.34)),.14); d=smin(d,ell(p,(0,.90,-.68),(.305,.330,.26)),.12)
    k=ss(1.0,.62,y); sk=ell(p,(0,.58,.06),(.415,.46,.80)); e=.275+.075*abs(np.sin(np.arctan2(x,z)*11+z*9))+.03*np.sin(z*23+x*19); sk=smax(sk,e-y,.05); d=smin(d,sk,.10); bd=smax(ell(p,(0,.60,-.80),(.20,.36,.20)),.36+.05*abs(np.sin(x*40))-y,.04); d=smin(d,bd,.10); return d-lock(p)*(.35+.65*k)
FRONT=[((.19,.60,-.36),.130),((.195,.42,-.365),.085),((.190,.27,-.375),.064),((.188,.19,-.372),.055),((.188,.11,-.376),.058),((.188,.07,-.392),.050)]
HIND=[((.18,.62,.46),.150),((.195,.44,.44),.105),((.188,.29,.530),.066),((.185,.20,.525),.055),((.185,.11,.510),.058),((.185,.07,.492),.050)]
HF,HB=-.410,.472
def legs(p): m=mir(p); return smin(chain(m,FRONT,.03),hoof(m,.188,HF,.070,.052,split=True),.016),smin(chain(m,HIND,.03),hoof(m,.185,HB,.068,.050,split=True),.016)
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z); d=ell(o,(0,-.012,.050),(.135,.115,.140)); d=smin(d,chain((x/1.15,y,z),[((0,-.030,-.01),.108),((0,-.042,-.16),.086),((0,-.048,-.27),.074)],.05),.06); d=smin(d,ell(m,(.062,-.105,.02),(.050,.090,.120)),.05); d=smin(d,ell(o,(0,-.115,-.20),(.060,.045,.110)),.04)
    d=smin(d,ell(o,(0,-.050,-.305),(.080,.062,.056)),.04); d=nostril(d,m,(.044,-.032,-.350),(.016,.013,.016),.008); d=slit(d,x,y,z,(-.092,-.23),(-.098,-.40),.0024,.007); d=smin(d,cap(m,(.080,.040,-.045),(.112,.035,.025),.020,.018),.03); return EYE.carve(d,p,1.17)
EAR=HD.out((.150,-.010,.125)); ears=lambda p:ear(p,EAR,(-10,20,-105),(.036,.060,.028))
def F(p):
    a,b=legs(p); d=smin(torso(p),a,.02); d=smin(d,b,.02); hd=head(p); X,Y,Z=HD(p); wool=ell((X,Y,Z),(0,.055,.080),(.150,.090,.120))-lock((X,Z,Y+.3),.6)*.6; d=smin(d,smin(hd,wool,.02),.05); return smin(d,ears(p)[0],.02)
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); hd=ss(.012,.0,head(p)); P=Paint(len(v),'#4d382c'); lk=lock(p)/.032; P.on('#2f221c',ss(.95,.45,y)*.75); P.on('#7a5c44',ss(1.05,1.32,y)*ss(.05,-.25,z)*.55); P.on('#2a1d17',(1-np.clip(lk,0,1))*.35); P.on('#8a6a4c',np.clip(lk-.6,0,1)*ss(.55,.95,y)*.8)
    P.on('#c9b08c',ss(.22,.10,L(x*.8,(z-.10)*.55))*ss(1.08,1.20,y)*.85); a,b=legs(p); lg=ss(.012,-.002,np.minimum(a,b))*ss(.36,.30,y); P.on('#d9c9ae',lg); P.on('#2b211d',ss(.056,.048,y),.3)
    P.on('#3a2a22',hd*ss(.20,.10,Z)); P.on('#6a5240',hd*ss(-.10,-.20,Z)*.5); P.on('#e3d6c0',hd*ss(-.265,-.300,Z)); P.on('#5a4640',ss(.006,-.002,ell((abs(X),Y,Z),(.044,-.032,-.350),(.016,.013,.016)))); P.on('#4a3a34',hd*ss(.0035,.0005,cap((abs(X)*.35,Y,Z),(0,-.092,-.23),(0,-.098,-.40),.0024)))
    e,q=ears(p); k=ss(.007,.0,e); P.on('#5a4334',k); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.on('#7a604c',ss(2.0,1.4,L(*EYE.local(p))/EYE.r)*.7); P.lit=np.clip(.65*near,0,1); P.g=np.maximum(P.g,.08); return P
HJ=HD.out((0,-.03,.130))
BONES=skeleton(((0,.92,.42),(0,.86,.52),(0,.88,.28),.34),((0,.95,.12),(0,.88,.14),(0,.88,-.04),.38),((0,.98,-.18),(0,.93,-.20),(0,.93,-.46),.38),[((0,.95,-.62),.28),(HJ,.1)],(HJ,HD.out((0,-.02,.07)),HD.out((0,-.05,-.28)),.11),EYE.c,(EAR,HD.out((.19,-.01,.13)),HD.out((.24,-.02,.13)),.025,lambda p:ears(p)[0]<.008),[],
 [(.195,.42,-.365),((.19,.58,-.36),.09),((.190,.28,-.378),.062),((.188,.11,-.376),.056),((.188,.03,-.405),.06)],[(.190,.50,.44),((.18,.64,.45),.11),((.195,.43,.435),.09),((.188,.27,.532),.062),((.185,.11,.510),.056),((.185,.03,.475),.06)],lambda p:p[2]>9)
for b in BONES:                                                                # only the pale legs move; the skirt hangs from the body
    if b['name'][:5] in('upper','lower','footH','pawFR','pawFL','pawHR','pawHL'): b['only']=(lambda p,o=b.get('only'):(np.minimum(*legs(p))<.02)&(p[1]<.44)&(o(p) if o else True))
META=dict(face=[0,.86,-1.05],zoom=.72,r=1.22,mid=.74,height=1.40,walk=dict(stride=.72,lift=.07),grazes=-.42,sniff=.18,nod=.03,**LEGS)
def horns(names,N,hd):
    a=HD.out; l=[(a((.004,.115,.030)),.050),(a((.085,.120,.030)),.064),(a((.160,.070,.030)),.050),(a((.200,-.030,.010)),.040),(a((.225,-.120,-.050)),.030),(a((.262,-.135,-.135)),.020),(a((.300,-.085,-.190)),.003)]
    return [tube(q,'#b39a76',hd,N,'#3a302b',rings=0,gloss=.34,seg=12,steps=22) for q in(l,flip(l))]
if __name__=='__main__': finish('muskox',F,HD,EYE,paint,BONES,META,(14500,3200),((-.52,-.01,-1.36),(.52,1.48,.92)),Lens(HD.out((0,-.02,-.10)),.26,2.),.0118,1.25,('#4f3220','#24140b'),'#4a372c',horns,head=head,neckz=.13)
