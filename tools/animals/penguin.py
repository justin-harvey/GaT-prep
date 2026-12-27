"""The four penguins, from one shape. Heights: king about 90 cm, gentoo about 75 cm, Magellanic about 65 cm, African about 60 cm (Smithsonian's National Zoo; San Diego Zoo).
King: slim, long thin beak with an orange stripe, gold ear patches and a golden chest. Gentoo: white band over the head, orange beak and feet.
Magellanic: two dark bands across the chest. African: one dark band, and pink skin over the eyes."""
from bird import *
def make(name,kind,scale):
    chick=kind=='chick'; giant=kind=='giant'; kind='king' if giant else kind; king,gen,mag=kind=='king',kind=='gentoo' or chick,kind=='magellanic'; f=1. if king else 1.34 if chick else 1.10; HY=.918 if king else .860 if chick else .895; HR=.066 if king else .104 if chick else .080 # a chick is rounder, with a bigger head
    HD=Head((0,HY,-.012),4 if king else 0); hr=HR; EYE=Eye(HD.out((hr*.66,hr*.16,-hr*.56)),.0105 if king else .0120,yaw=-50,pitch=4,roll=-4,up=.36,low=.46)
    def torso(p):
        x,y,z=p; m=mir(p); d=chain((x/.96,y,z),[((0,.795,.012),.080*f),((0,.66,-.004),.120*f),((0,.47,-.012),.150*f),((0,.29,.0),.146*f),((0,.17,.022),.105*f)],.07)
        d=smin(d,ell(p,(0,.105,.085),(.060,.050,.070)),.05); d=smin(d,chain((x*.8,y,z),[((0,.12,.10),.045),((0,.055,.165),.026),((0,.018,.205),.008)],.02),.03); d=smin(d,ell(m,(.055,.13,-.010),(.050,.075,.065)),.04)
        return smin(d,cap(p,(0,.80,.008),(0,HY-.03,-.004),.064*f,hr*.90),.05)
    def head(p):
        x,y,z=HD(p); d=ell((x,y,z),(0,0,0),(hr*.88,hr*.92,hr*1.08)); d=smin(d,ell((x,y,z),(0,-hr*.10,-hr*.75),(hr*.42,hr*.38,hr*.55)),.025); return EYE.carve(d,p,1.14)
    fluff=lambda p:.0045*(np.sin(p[0]*88+np.sin(p[1]*57)*1.4)*np.sin(p[1]*79+p[2]*36)*np.sin(p[2]*84)) if chick else 0.
    body=lambda p:smin(torso(p),head(p),.035)+fluff(p)
    if giant: BL=[((0,-.004,-.055),.0230),((0,-.004,-.120),.0165),((0,-.010,-.200),.0115),((0,-.024,-.285),.0045)]
    elif king: BL=[((0,-.004,-.055),.0205),((0,-.002,-.110),.0150),((0,-.010,-.170),.0108),((0,-.030,-.222),.0045)]
    elif chick: BL=[((0,-.010,-.080),.0270),((0,-.014,-.125),.0190),((0,-.024,-.158),.0090),((0,-.032,-.172),.0040)]
    elif gen: BL=[((0,-.006,-.055),.0215),((0,-.008,-.105),.0155),((0,-.016,-.150),.0095),((0,-.028,-.176),.0035)]
    else: BL=[((0,-.010,-.052),.0275),((0,-.012,-.095),.0225),((0,-.018,-.135),.0165),((0,-.034,-.158),.0050)]
    def beak(p): x,y,z=HD(p); q=(x*1.35,y,z); d=chain(q,BL,.012); d=d if king or gen else smin(d,ell((x,y,z),(0,-.030,-.120),(.013,.012,.030)),.012); w=np.interp(-z,[.05,.11,.17,.23],[-.012,-.010,-.017,-.036] if king else [-.014,-.017,-.028,-.040]); return groove(d,abs(y-w))
    def beakpaint(v,n):
        x,y,z=HD(tuple(v.T)); P=Paint(len(v),'#23202a',); P.g[:]=.5
        if giant: P=Paint(len(v),'#5d4a40'); P.g[:]=.45; P.on('#3a2e2a',ss(-.20,-.27,z))
        elif king: P.on('#f58f45',ss(.001,-.002,y-np.interp(-z,[.05,.11,.17,.23],[-.012,-.010,-.017,-.036]))*ss(-.185,-.160,z))
        elif gen: P.on('#e8662a' if not chick else '#e58a52',ss(-.0,-.004,abs(x)*0+y-.004)*1.+ss(.006,.012,abs(x))); P.on('#2a2228',ss(.004,.010,y)*.9); P.on('#2a2228',ss(-.158,-.170,z)*.7)
        else: P.on('#8f8a90',ss(-.118,-.128,z)*ss(-.142,-.132,z)*.8)
        return P
    # what is dark: the back, the head, and bands across the chest
    def mark(v):
        p=tuple(np.asarray(v,float).T); x,y,z=p; X,Y,Z=HD(p); ax=abs(x); a=np.arctan2(ax,-(z-.0)); w=.012*np.sin(y*61)+.008*np.sin(y*97+z*40)
        r=L(x,z)+1e-6; back=(a-1.52+w*2)*r; hy=y-HY; neck=ss(.70,.80,y)
        if giant: return np.where(y>.78,np.where(y>.80,.05,back),back)
        if king: m=np.where(y>.80,.05,back); m=smax(m,.02*0-(.845-y)*1.,.01) if 0 else np.maximum(back,(y-.842+.20*np.clip(-z,0,.1)*0)); ear=ell((abs(X),Y,Z),(hr*.70,-.004,hr*.42),(.045,.036,.025)); return np.where(y>.78,np.minimum(m,ear*.8),m)
        q=np.stack([ax/.88,Y/.92,Z/1.08],-1); q=q/(np.linalg.norm(q,axis=-1,keepdims=True)+1e-9); ang=lambda u:np.arccos(np.clip(q@(np.array(u)/np.linalg.norm(u)),-1,1))*hr; top=np.maximum(back,y-(.800+.10*np.clip(z,-.1,.1) if gen else HY-.92*hr))
        if gen: b=smin(abs(Z-hr*.12)-(.006+.030*ss(hr*.15,hr*.75,ax)),9,.001); b=smax(b,hr*.42-Y,.012); b=smin(b,L(X*0+ax-hr*.60,Y-hr*.42,Z+hr*.22)-.017,.012); return np.where(Y>0,np.minimum(top,b),top)
        # a white C from the brow round the cheek to the throat
        t0=ang((1,.02,-.42)); C=abs(t0-hr*.93)-(.0105 if mag else .0165); C=smax(C,hr*.52-ang((.0001,.12,-1)),.008); m=np.minimum(top,smax(C,-(Y+hr*1.2),.012)); s=y-.18*(z+.12)
        # a dark horseshoe over the chest and down both sides
        shoe=lambda top,wide,low,t:np.minimum(t-np.where(y>.53,abs(L(a*.14/wide,(y-.53)/(top-.53))-1)*np.where(a*.14>wide*.7,wide,(top-.53)),abs(a*.14-wide)),y-low)
        if mag: m=np.maximum(m,np.maximum(np.minimum(.019-abs(s-.772+.02*(ax/.1)**2),.10-z),shoe(.700,.148,.17,.0115)))
        else: m=np.maximum(m,shoe(.735,.146,.18,.0150)); m=np.where((y<.60)&(y>.22)&(a<.8),np.maximum(m,.0055-np.minimum(L(ax-.055,y-.52),np.minimum(L(ax-.02,y-.43),L(ax-.075,y-.37)))),m)
        return m
    hd_=lambda p:head(p)<.012
    def paint(v,n):
        p=tuple(v.T.astype(float)); x,y,z=p; X,Y,Z=HD(p); P=Paint(len(v),'#fbfaf6'); K=Paint(len(v),'#262732' if not chick else '#8d9098')
        if giant: P=Paint(len(v),'#c9c3bb'); K=Paint(len(v),'#8a4f38'); P.on('#e4dfd6',ss(.2,.5,y)*ss(.80,.6,y)*.8); P.on('#8a4f38',hd_(p)*1.); K.on('#6b3c2e',(y>.84)*.6); K.on('#a5674a',ss(.75,.35,y)*.45)
        elif king: P.on('#ffb52e',ss(.66,.82,y+.02*np.sin(x*40))*ss(.05,-.03,z)); P.on('#ff9a1f',ss(.80,.85,y)*ss(.04,-.02,z)*.7); P.on('#ffa21f',hd_(p)*1.); K.on('#7f8a9c',ss(.80,.72,y)*.9); K.on('#8f9aaa',ss(.86,.80,y)*ss(-.02,.05,z)*.7); K.on('#5f6a7c',ss(.45,.15,y)*.5); K.on('#1d1d26',(y>.845)*1.)
        elif chick: P.on('#ffffff',ss(.3,.6,y)*.6); P.on('#e4e2e0',ss(.25,.08,y)*.6); q=np.sin(x*70+np.sin(y*40))*np.sin(y*64+z*30); K.c*=(1+.07*q)[:,None]; K.on('#7d8088',hd_(p)*.7); K.on('#a5a8ae',ss(.72,.40,y)*.6)
        else: K.on('#33364a',ss(.75,.5,y)*.6); K.on('#1c1d27',hd_(p)*.8); P.on('#eceae6',ss(.3,.1,y)*.4)
        if kind=='african': P.on('#f2a0a8',ss(.020,.008,L(abs(X)-hr*.52,Y-hr*.40,Z+hr*.62))); K.on('#f2a0a8',ss(.017,.007,L(abs(X)-hr*.52,Y-hr*.36,Z+hr*.72)))
        if mag: P.on('#e9a6a6',ss(.012,.004,L(abs(X)-hr*.46,Y-hr*.10,Z+hr*.95))*.8)
        near=ss(1.7,1.3,L(*EYE.local(p))/EYE.r); P.lit=np.clip(.6*near,0,1); P.ink=K.c; P.g=np.maximum(P.g,.10); return P
    # flippers
    fa=(.108*f,.735,.012); fl=lambda p:(lambda q:smax(chain((q[0],q[1],q[2]*.52),[((.0,.0,.0),.020),((.018,-.14,.004),.0245),((.024,-.32,.012),.0215),((.024,-.455,.022),.008)],.02),abs(q[0]-np.interp(-q[1],[0,.14,.32,.46],[0,.018,.024,.024]))-.0095,.006))(tuple(p[i]-fa[i] for i in range(3)))
    def flpaint(v,n): x,y,z=v.T; P=Paint(len(v),'#fbfaf6'); K=Paint(len(v),'#7a4634' if giant else '#4a5464' if king else '#8d9098' if chick else '#262732'); K.on('#5a3428' if giant else '#1f212b' if not chick else '#8a8d95',ss(-.3,-.0,y-.72)*0+.3); P.ink=K.c; P.g[:]=.12; return P
    flmark=lambda v:np.where((v[:,2]-.012)*0-(.0) +(v[:,0]-np.interp(fa[1]-v[:,1],[0,.14,.32,.46],[0,.018,.024,.024])-fa[0])>-.001,.02,-.02) if 0 else (v[:,0]-np.interp(fa[1]-v[:,1],[0,.14,.32,.46],[0,.018,.024,.024])-fa[0])*2.+.004+.012*ss(.010,.024,abs((v[:,2]-.012)*.52))*0
    HJ=(0,HY-.045,.0); feet='#4a3a36' if giant else '#2a2630' if not gen else '#ef8a35' if not chick else '#e6a07a'
    o=dict(HD=HD,EYE=EYE,body=body,beak=beak,beakpaint=beakpaint,paint=paint,mark=mark,hips=((0,.40,.0),(0,.62,0),(0,.25,.01),.13),neck=[((0,.755,.010),.075),(HJ,.05)],
     iris=('#5a3420','#2a170d') if kind in('king','magellanic') else('#8a5a30','#3f2512'),lid='#2a2a34' if kind!='african' else '#e9a0a6',box=((-.24,-.004,-.30),(.24,1.02,.25)),beakbox=((-.06,HY-.09,-.33),(.06,HY+.05,-.02)),lens=.13,zoom=2.4,stiff=.10,
     flipper=dict(at=fa,F=fl,paint=flpaint,mark=flmark),
     legs=dict(hip=(.058,.17,.010),heel=(.062,.085,.030),foot=(.062,.022,-.012),thigh=.040,shank=.024,color=feet,feathers='#fbfaf6',toes='web',web=feet,long=(.085,.100,.080),back=0,spread=24),
     meta=dict(face=[0,HY-.01,-.05],zoom=.62,r=.56,mid=.50,height=1.,waddle=.11,flip=1,walk=dict(stride=.20,lift=.035),eat=[-.65,-.55],call=[.10,.55],bob=.03),least=(.0042,.010),most=(.10,.18),res=.0088,tris=(6500,1500))
    bird(name,o,scale)
