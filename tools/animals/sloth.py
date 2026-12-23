"""Brown-throated three-toed sloth. Published size: 42-80 cm long with a 2-9 cm tail (Animal Diversity Web).
He hangs under a branch by long hooked claws. A pale face with a dark mask that runs back from the eyes, and a mouth that always seems to smile. The origin is the branch; he hangs below it."""
from hoofed import *
HD=Head((0,-.335,-.350),-4); EYE=Eye(HD.out((.0360,.006,-.066)),.0118,yaw=-24,pitch=0,roll=-8,up=.34,low=.44)
def fur(p): x,y,z=p; return (1-abs(np.sin(z*46+x*30+np.sin(y*30)*.8)))**2*.0045+(1-abs(np.sin(y*55-z*30+x*41)))**2*.0028
def torso(p):
    x,y,z=p; m=mir(p); d=chain(p,[((0,-.420,.170),.120),((0,-.440,.03),.138),((0,-.425,-.12),.118)],.07); d=smin(d,ell(m,(.070,-.385,-.13),(.060,.075,.070)),.04); d=smin(d,ell(m,(.075,-.375,.19),(.065,.080,.075)),.04); d=smin(d,chain(p,[((0,-.405,-.19),.085),((0,-.370,-.27),.070)],.03),.05); return smin(d,ell(p,(0,-.395,.300),(.026,.024,.032)),.02)
ARM=[((.085,-.385,-.145),.050),((.150,-.255,-.185),.040),((.105,-.095,-.205),.032),((.055,-.030,-.215),.027)]
LEG=[((.085,-.375,.200),.056),((.135,-.250,.235),.043),((.095,-.105,.250),.034),((.050,-.030,.255),.028)]
def limbs(p): m=mir(p); return chain(m,ARM,.03),chain(m,LEG,.03)
def head(p):
    x,y,z=HD(p); m=(abs(x),y,z); o=(x,y,z); d=ell(o,(0,.002,.004),(.078,.072,.080)); d=smin(d,ell(o,(0,-.016,-.062),(.044,.034,.030)),.028); d=smin(d,ell(o,(0,-.006,-.092),(.017,.012,.010)),.007); d=nostril(d,m,(.0065,-.007,-.102),(.0030,.0026,.005),.0018)
    c=np.clip(abs(x)/.034,0,1); d=smax(d,-(L(np.maximum(abs(x)-.030,0),(y+.0335-.016*c**2),np.maximum(abs(z+.085)-.03,0))-.0011),.0030); return EYE.carve(d,p,1.16)
def F(p):
    a,b=limbs(p); d=smin(torso(p),a,.035); d=smin(d,b,.035); hd=head(p); return smin(d-fur(p)*ss(.0,.03,hd),hd-fur(p)*.8*ss(-.02,.02,HD(p)[2]),.028)
def paint(v,n):
    p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); hd=ss(.008,.0,head(p)); P=Paint(len(v),'#a08a70'); f=fur(p)/.006; P.on('#75604c',(1-np.clip(f,0,1))*.35); P.on('#c9b698',np.clip(f-.7,0,1)*.9); P.on('#d9cbb0',ss(.55,.85,np.sin(z*31+abs(x)*14))*ss(-.40,-.47,y)*ss(-.10,.0,z)*.65); P.on('#8d9a6a',ss(-.47,-.55,y)*.28); P.on('#6b5644',ss(-.16,-.24,z)*ss(-.30,-.34,z)*(1-hd)*.5)
    face=hd*ss(.012,-.012,Z+.028); P.on('#6e5948',hd*ss(-.03,.02,Z)*.75); P.on('#f0e4c8',face*ss(.074,.060,L(X,(Y+.004)*1.25))); ms=ss(.006,-.002,cap((abs(X),Y,Z),(.030,.004,-.070),(.070,-.018,-.030),.0135,.0115)); P.on('#4a372c',hd*ms); P.on('#f7efdc',face*ss(.022,.012,L(X*.9,(Y-.030)))*.6); P.on('#d9b48f',face*ss(.030,.016,L(X,Y+.022))*.5); P.on('#241a18',hd*ss(.0022,-.0010,ell((X,Y,Z),(0,-.006,-.092),(.017,.012,.010))),.5)
    c=np.clip(abs(X)/.034,0,1); P.on('#4a3028',hd*ss(.0026,.0008,L(np.maximum(abs(X)-.030,0),Y+.0335-.016*c**2,np.maximum(abs(Z+.085)-.03,0)))); near=ss(1.6,1.2,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near,0,1); P.g=np.maximum(P.g,.03); return P
f=lambda s:(lambda q:(s*q[0],q[1],q[2])); HJ=HD.out((0,-.02,.070))
BONES=[bone('hips',None,(0,-.42,.16),[((0,-.42,.22),(0,-.42,.10),.12)]),bone('spine','hips',(0,-.43,.05),[((0,-.43,.06),(0,-.43,-.03),.13)]),bone('chest','spine',(0,-.42,-.06),[((0,-.42,-.06),(0,-.42,-.15),.11)]),bone('neck','chest',(0,-.40,-.20),[((0,-.40,-.20),(0,-.375,-.27),.07)]),bone('head','neck',HJ,[(HD.out((0,.0,.02)),HD.out((0,-.01,-.06)),.066)]),bone('lidR','head',EYE.c,OFF),bone('lidL','head',(-EYE.c[0],*EYE.c[1:]),OFF)]
for s,n in((1,'R'),(-1,'L')):
    g=f(s); Q=[g(t[0]) for t in ARM]; BONES+=[bone('upperF'+n,'chest',Q[0],[(g((.115,-.33,-.16)),Q[1],.04)],s),bone('lowerF'+n,'upperF'+n,Q[1],[(Q[1],Q[2],.036)],s),bone('pawF'+n,'lowerF'+n,Q[2],[(Q[2],Q[3],.03)],s)]
    Q=[g(t[0]) for t in LEG]; BONES+=[bone('upperH'+n,'hips',Q[0],[(g((.11,-.32,.215)),Q[1],.045)],s),bone('lowerH'+n,'upperH'+n,Q[1],[(Q[1],Q[2],.038)],s),bone('footH'+n,'lowerH'+n,Q[2],[(Q[2],Q[3],.03)],s)]
META=dict(kind='hang',face=[0,-.34,-.40],zoom=.62,r=.46,fit=.62,mid=-.36,height=.8,walk=dict(stride=.4,lift=.02),grazes=0,sniff=0,turn=1.1,front=dict(bones=['upperF','lowerF','pawF'],ball=[-.03,-.215]),hind=dict(bones=['upperH','lowerH','footH'],ball=[-.03,.255]))
def hooks(names,N,hd):
    o=[]
    for k,b,z in(('ARM','pawF',-.215),('LEG','footH',.255)):
        for s,n in((1,'R'),(-1,'L')):
            for dz in(-.022,0,.022): o.append(tube([((s*.062,-.040,z+dz*.8),.0085),((s*.066,.015,z+dz),.0080),((s*.030,.058,z+dz),.0066),((s*-.030,.052,z+dz),.0045),((s*-.058,.012,z+dz),.0012)],'#d8c69c',names.index(b+n),N,'#a88f66',seg=7,steps=7,gloss=.4))
    return o
if __name__=='__main__': finish('sloth',F,HD,EYE,paint,BONES,META,(11500,2200),((-.24,-.62,-.50),(.24,.02,.40)),Lens(HD.out((0,-.005,-.06)),.085,2.8),.0052,.42,('#3a2418','#1a0f0a'),'#4a372c',hooks,head=head,neckz=.055,rimcol='#1a120e',wide=.14)
