"""Triceratops: 8 m (26 ft) long (the American Museum of Natural History gives 6-8.5 m). Two long horns over the eyes, a short one on the nose, a beak like a parrot's and a big bony frill."""
from longago import *
HD=BigHead((0,1.12,-1.04),-14,1.26); EYE=Eye(HD.out((.146,.050,-.075)),.0350,yaw=-66,pitch=4,roll=2,up=.26,low=.44)
def torso(p):
    x,y,z=p; q=(x/.94,y,z); d=chain(q,[((0,1.02,-.48),.335),((0,1.05,-.10),.425),((0,1.10,.30),.410),((0,1.05,.60),.300)],.16); d=smin(d,ell(mir(p),(.20,.92,-.55),(.19,.34,.26)),.10); d=smin(d,ell(mir(p),(.20,1.02,.48),(.21,.40,.32)),.10); return smin(d,chain((x/.95,y,z),[((0,1.05,-.60),.300),((0,1.10,-.85),.255)],.1),.10)
TL=[((0,1.08,.72),.245),((0,.98,.98),.165),((0,.84,1.24),.105),((0,.70,1.46),.060),((0,.60,1.64),.026)]
FRONT=[((.27,.90,-.55),.185),((.315,.66,-.48),.125),((.300,.44,-.55),.092),((.295,.22,-.58),.080),((.295,.10,-.59),.092)]
HIND=[((.235,1.00,.46),.260),((.270,.72,.36),.180),((.265,.50,.46),.118),((.260,.28,.56),.086),((.260,.12,.53),.096)]
FT=dict(toes=((-.62,.72),(0,.98),(.62,.72)),nail=.33)
def legs(p): m=mir(p); return smin(chain(m,FRONT,.06),foot(m,.295,-.615,.112,.13,**FT),.03),smin(chain(m,HIND,.06),foot(m,.260,.505,.118,.13,**FT),.03)
def frill(p):
    """a big rounded shield that rises from the back of the head, with small bumps along its edge"""
    x,y,z=HD(p); u=y*np.cos(.62)-(z-.12)*-np.sin(.62)*1.; q=turned((x,y,z),(0,.075,.13),0,-28,0); a,b,c=q; t=np.arctan2(a,b); R=.445+.016*np.cos(t*13)*ss(2.2,1.9,abs(t)); e=L(a/1.02,(b-.10)/1.0)-R; bow=c-.30*a*a+.10*(b-.1)**2; return smax(e*.8,abs(bow)-.030+.012*ss(-.1,.0,e),.022),e
def head0(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z); d=ell(o,(0,.010,.03),(.170,.165,.200)); d=smin(d,ell(m,(.115,-.045,.03),(.080,.105,.150)),.05); d=smin(d,chain((x/.92,y,z),[((0,-.015,-.10),.140),((0,-.045,-.26),.108),((0,-.075,-.38),.070)],.05),.06)
    d=smin(d,chain((x/1.0,y,z),[((0,.025,-.28),.070),((0,-.060,-.44),.042),((0,-.120,-.475),.018)],.03),.035); d=smin(d,chain((x/1.4,y,z),[((0,-.135,.05),.060),((0,-.150,-.20),.050),((0,-.135,-.38),.034)],.04),.04)
    d=smin(d,ell(m,(.150,.092,-.06),(.050,.050,.075)),.035); d=smin(d,ell(o,(0,.090,-.290),(.055,.060,.060)),.03); d=smin(d,cap(m,(.165,-.080,.10),(.225,-.120,.13),.040,.016),.03); d=nostril(d,m,(.060,-.012,-.345),(.012,.014,.022),.006); return groove(d,abs(y+.110-.05*ss(-.1,.02,z)-.018*np.sin(np.clip(-z,0,.5)*8))+np.clip(z-.0,0,9)+np.clip(-.40-z,0,9),.012,.0040)
def groove(d,w,deep,wide): return smax(d,-smax(w-wide,-(d+deep),.0015),.003)
def head(p): return EYE.carve(smin(head0(p),frill(p)[0],.045)*HD.k,p,1.18)
def F(p): a,b=legs(p); d=smin(torso(p),flow((p[0]/.95,p[1],p[2]),TL),.10); d=smin(d,a,.10); d=smin(d,b,.10); h=head(p); return smin(d+rough(p,24,.0042)*ss(.0,.05,h),h,.07)
def mark(v):
    p=tuple(np.asarray(v,float).T); f,e=frill(p); X,Y,Z=HD(p); q=turned((X,Y,Z),(0,.075,.13),0,-28,0); a,b,c=q; on=(f<.012)&(c<.10); r=np.minimum(.022-abs(L(a,b-.10)-.375),b+.10); s=.052-L((abs(a)-.215)*.9,(b-.235)*.8); sp=np.minimum((blots(p,9,4.)-.42)*.07,(p[1]-1.15)*.4)-.03*ss(.14,.07,head(p)); return np.where(on,np.maximum(np.minimum(r,.03),s),np.where(head(p)>.05,sp,-.03))
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); h=head(p); hd=ss(.03,.0,h); f,e=frill(p); fr=ss(.012,.0,f); b=blots(p,5,1.); P=Paint(len(v),'#7f8a66'); P.g[:]=.15; P.on('#95a076',ss(-.1,.7,b)*.6); P.on('#5f6a50',ss(1.15,1.5,y+.05*b)*(1-hd)*.7); P.on('#d9cfa6',ss(.80,.60,y+.04*b)*ss(.30,.12,abs(x))*(1-hd)); P.on('#5b5f4a',ss(.40,.05,y)*.6); P.on('#a58f5e',hd*ss(.02,-.10,Y)*.6)
    P.on('#c8794a',fr*ss(-.42,-.05,e+.16)*.85); P.on('#8a5236',fr*ss(-.045,-.01,e)*.8); P.on('#e3c793',ss(.020,.0,abs(e+.004))*fr*.55); nl=np.where(z<0,nails(mir(p),.295,-.615,.112,**FT),nails(mir(p),.260,.505,.118,**FT)); P.on('#cfc19a',ss(.012,-.002,nl)*ss(.006,.02,y),.3)
    P.on('#4c4233',hd*ss(-.335,-.40,Z)*ss(.05,.0,Y)*.95,.4); P.on('#1f1915',ss(.004,.0,ell((abs(X),Y,Z),(.060,-.012,-.345),(.012,.014,.022)))); K=Paint(len(v),'#7a3524'); K.on('#56633f',ss(.03,.06,h)); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.on('#5b5a44',near*.6); P.lit=np.clip(.5*near,0,1); K.g[:]=.15; P.ink=K.c; return P
HJ=HD.out((0,-.02,.20))
BONES=skeleton(((0,1.08,.48),(0,1.05,.58),(0,1.06,.30),.33),((0,1.08,.12),(0,1.04,.12),(0,1.03,-.10),.38),((0,1.06,-.22),(0,1.0,-.26),(0,1.02,-.52),.33),[((0,1.08,-.72),.24),(HJ,.2)],(HJ,HD.out((0,.0,.06)),HD.out((0,-.04,-.30)),.14),EYE.c,None,TL,
 [(.28,.86,-.53),((.26,.92,-.52),.16),((.315,.62,-.49),.11),((.295,.21,-.575),.085),((.295,.05,-.65),.09)],[(.25,.96,.46),((.24,1.02,.48),.24),((.270,.68,.37),.15),((.262,.34,.545),.09),((.260,.13,.53),.09),((.260,.05,.46),.09)],lambda p:(p[2]>.80)&(p[1]<1.4))
META=dict(face=[0,1.10,-1.18],zoom=.62,r=1.55,mid=.92,height=1.55,walk=dict(stride=1.05,lift=.10,pair=.20),grazes=-.42,sniff=.10,bow=.05,up=.18,sway=1.1,turn=.6,nod=.015,**LEGS)
def extra(names,N,hd):
    o=[]; h=HD.out; hn=lambda l,**k:tube([(h(a),r) for a,r in l],'#d9cba4',hd,N,'#5a4a3a',rings=0,gloss=.45,**k)
    for s in(1,-1): o.append(hn([((s*.150,.105,-.060),.052),((s*.172,.230,-.150),.046),((s*.182,.345,-.285),.034),((s*.176,.430,-.440),.018),((s*.168,.465,-.560),.003)],seg=12,steps=12))
    o.append(hn([((0,.115,-.285),.050),((0,.185,-.325),.036),((0,.235,-.375),.018),((0,.262,-.420),.003)],seg=10,steps=8)); return o
if __name__=='__main__':
    finish('triceratops',F,HD,EYE,paint,BONES,META,(17500,3600),((-.66,-.01,-1.80),(.66,1.95,1.74)),Lens(HD.out((0,.0,-.14)),.36,1.8),.0150,1.5,('#8a5a24','#4a2c12'),'#5b5a44',extra,head=head,neckz=.10,mark=mark,least=(.012,.03),most=(.11,.20),scale=2.5)
