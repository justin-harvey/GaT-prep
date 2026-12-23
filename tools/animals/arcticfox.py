"""Arctic fox in its white winter coat. Published size: about 28 cm at the shoulder, 55 cm long plus a 30 cm tail (Alaska Department of Fish and Game).
A round, fluffy body, short legs with furry feet, small round ears, a short nose and a tail like a duster. Drawn 4 times bigger, then shrunk."""
from hoofed import *
S=.25; small=lambda F:lambda p:F(tuple(q/S for q in p))*S
HD=Head((0,1.225,-1.135),-8); EYE=Eye(HD.out((.0760,.045,-.090)),.0300,yaw=-32,pitch=4,roll=-3,up=.34,low=.44)
def fur(p): x,y,z=p; return (1-abs(np.sin(z*13+x*7+np.sin(y*9)*.9)))**2*.0055+(1-abs(np.sin(y*17-z*9+x*11)))**2*.0045
def torso(p):
    x,y,z=p; m=mir(p); q=(x/.90,y,z); d=chain(q,[((0,.83,-.44),.315),((0,.80,-.05),.300),((0,.86,.36),.300)],.14); d=smin(d,ell(m,(.150,.80,-.46),(.130,.30,.19)),.08); d=smin(d,ell(m,(.150,.80,.42),(.145,.33,.25)),.08); d=smin(d,ell(p,(0,.86,-.66),(.21,.27,.20)),.10)
    return smin(d,chain((x/.95,y,z),[((0,.98,-.66),.265),((0,1.12,-.90),.215)],.10),.12)
FRONT=[((.130,.72,-.48),.150),((.140,.52,-.455),.095),((.132,.36,-.465),.072),((.130,.20,-.475),.064),((.130,.10,-.485),.064)]
HIND=[((.130,.76,.42),.190),((.158,.55,.330),.125),((.145,.37,.500),.070),((.134,.25,.590),.056),((.134,.10,.560),.058)]
def legs(p): m=mir(p); return smin(chain(m,FRONT,.05),paw(m,.130,-.515,.078,1.05),.04),smin(chain(m,HIND,.05),paw(m,.134,.520,.075,1.1),.04)
TAIL=[((0,.98,.70),.085),((0,.98,.92),.135),((0,.86,1.18),.165),((0,.70,1.42),.150),((0,.58,1.64),.085),((0,.54,1.74),.030)]
def tail(p): return chain(p,TAIL,.08)-fur((p[0]*1.2,p[1]*1.2,p[2]*.9))*2.2
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z); d=ell(o,(0,.0,.055),(.158,.140,.165)); d=smin(d,ell(m,(.095,-.045,.020),(.085,.085,.110)),.06); d=smin(d,chain(o,[((0,-.012,-.10),.080),((0,-.032,-.225),.047)],.04),.06); d=smin(d,ell(o,(0,-.078,-.170),(.042,.026,.075)),.03)
    d=smin(d,ell(o,(0,-.020,-.268),(.028,.023,.020)),.008); d=slit(d,x,y,z,(-.058,-.14),(-.060,-.30),.0020); return EYE.carve(d,p,1.17)
EB=HD.out((.108,.102,.085)); ears=lambda p:ear(p,EB,(-22,4,-14),(.062,.078,.036),.72)
def F0(p):
    a,b=legs(p); d=smin(torso(p),a,.07); d=smin(d,b,.08); d=smin(d,tail(p),.07); hd=head(p); d=smin(d,hd,.08); return smin(d-fur(p)*ss(.02,.14,hd)*ss(.15,.5,p[1]),ears(p)[0],.018)
def paint(v,n):
    p=tuple(v.T.astype(float)/S); x,y,z=p; X,Y,Z=HD(p); P=Paint(len(v),'#f7f8fc'); hd=ss(.02,.0,head(p)); P.on('#ffffff',ss(.8,1.1,y)); P.on('#dfe5f0',ss(.70,.35,y)*.6); P.on('#d3dbea',(1-np.clip(fur(p)/.0085,0,1))*.35*ss(.02,.1,head(p))); P.on('#e6e4e6',hd*ss(-.12,-.24,Z)*.8)
    P.on('#17131a',hd*ss(.004,-.002,ell((X,Y,Z),(0,-.020,-.268),(.028,.023,.020))),.6); P.on('#5a5058',hd*ss(.003,.0005,cap((abs(X)*.35,Y,Z),(0,-.058,-.14),(0,-.060,-.30),.0020))); e,q=ears(p); k=ss(.010,.0,e); P.on('#c9b9bd',k*ss(.0,-.012,q[2])*.8); near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.55*near+.4*k,0,1); P.g=np.maximum(P.g,.05); return P
o=lambda q:tuple(c*S for c in q); sg=lambda a,b,r:(o(a),o(b),r*S); HJ=HD.out((0,-.03,.160))
BONES=skeleton((o((0,.86,.36)),*sg((0,.84,.48),(0,.84,.22),.25)),(o((0,.88,.08)),*sg((0,.80,.10),(0,.80,-.10),.27)),(o((0,.90,-.22)),*sg((0,.82,-.26),(0,.82,-.52),.27)),[(o((0,.96,-.62)),.20*S),(o(HJ),.1)],(o(HJ),*sg(HD.out((0,-.01,.08)),HD.out((0,-.03,-.22)),.10)),o(EYE.c),(o(EB),o(HD.out((.115,.15,.09))),o(HD.out((.125,.20,.09))),.04*S,lambda p:ears(tuple(c/S for c in p))[0]*S<.012*S),
 [(o(TAIL[i][0]),TAIL[i][1]*S) for i in(0,1,2,3,5)],[o((.138,.55,-.46)),(o((.130,.74,-.47)),.12*S),(o((.131,.34,-.468)),.07*S),(o((.130,.11,-.485)),.064*S),(o((.130,.04,-.55)),.07*S)],[o((.152,.68,.38)),(o((.130,.80,.42)),.16*S),(o((.156,.54,.335)),.10*S),(o((.134,.25,.588)),.057*S),(o((.134,.07,.545)),.058*S),(o((.134,.03,.49)),.06*S)],lambda p:p[2]>.62*S)
META=dict(face=[c*S for c in(0,1.22,-1.18)],zoom=.72,r=1.28*S,mid=.80*S,height=1.12*S,walk=dict(stride=1.05*S,lift=.12*S),grazes=-.85,sniff=.35,bow=.06,**LEGS)
class HS:
    def __call__(s,p): return tuple(c*S for c in HD(tuple(q/S for q in p)))
if __name__=='__main__': finish('arcticfox',small(F0),HS(),Eye(o(EYE.c),EYE.r*S,*EYE.a,EYE.up,EYE.low,EYE.wide),paint,BONES,META,(12500,2500),((-.40*S,-.01*S,-1.50*S),(.40*S,1.52*S,1.86*S)),Lens(o(HD.out((0,.0,-.05))),.30*S,2.2),.0125*S,1.2*S,('#c08a3a','#6e4818'),'#e9e6ea',head=small(head),neckz=.15*S,rimcol='#2a2028',wide=.2)
