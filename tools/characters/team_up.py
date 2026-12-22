"""Team Up's art: Captain Waffle and Gizmo's high-five, hero badges, saucers, aliens, baskets and game pictures.
Run in a build folder, then put the pictures into index.html:
  python3 $T/team_up.py            # everything, or name some: duo icons, or one picture such as ship1
  python3 $T/team_embed.py"""
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
_a,sys.argv=sys.argv,['beat_lab.py','none']; import beat_lab as B; sys.argv=_a
import circuit_lab as CL
from beat_lab import *
want=sys.argv[1:] or ['duo','icons']
CL.OUT=os.path.join(os.getcwd(),'team'); os.makedirs(CL.OUT,exist_ok=True)
CL.EXTRA.update(tred=('F5404E','B31B2C','FFA9A5'),tblue=('2F80ED','1A4FB8','A9CDFF'),face1=('FFE3E3','F2B9BB',None),face2=('E3EEFF','B4CDF5',None),dome=('DFFCFF','9FDCEB','FFFFFF'),a1=('7BE07A','37A64A','D6FFD0'),a2=('B78BFF','7C4FD6','E6D8FF'),a3=('FF8FC0','D6518C','FFD9EA'),a4=('FFB04D','D97A1B','FFE4BD'),
  wick=('D9A35F','9A6530','FFE0B0'),wick2=('B97A45','85522A',None),pencil=('FFD23F','E69A12','FFF3B0'),ptip=('F3D2A2','C99A63',None),lead2=('2A2F40','151822',None),eraser=('FF8FB1','D6518C',None),card=('FFF8E1','E6D3A5',None),goo=('9B7BFF','6345D6','DDD0FF'))
def eye(n,x,y,z,r=.2,look=(0,0)): ball('ew'+n,(x,y,z),(r,r*.45,r*1.08),M('wk')); ball('ep'+n,(x+look[0],y-r*.42,z+look[1]),(r*.48,r*.2,r*.55),M('bk')); ball('eg'+n,(x+look[0]-r*.16,y-r*.62,z+look[1]+r*.2),(r*.14,r*.06,r*.16),M('wk'))
def smile(n,x,y,z,w=.2,r=.03): tube('sm'+n,[(x-w,y,z+w*.45),(x,y-.02,z),(x+w,y,z+w*.45)],r,M('bk'))
def shift(fn,dx,pre):
    old=set(o.name for o in bpy.data.objects); fn(); bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o.name not in old]:
        o.matrix_local=Matrix.Translation((dx,0,0))@o.matrix_local; o.name=pre+o.name
# ---------------------------------------------------------------- the high-five
def five_w():
    B.w0(); drop=[n for n in('armR','fistR','cuffR','cR') if n in bpy.data.objects]
    for n in drop: bpy.data.objects.remove(obj(n))
    def hand(x,y,z):
        d=rbox(x,y,z+.18,.27,.15,.30,.13)
        for i in range(4): a=-.20+i*.135; d=smin(d,cap(x,y,z,(a,0,.05),(a*1.35,0,.60+[-.08,.03,.05,-.04][i]),.083),.025)
        return smin(d,cap(x,y,z,(-.20,-.05,-.20),(-.50,-.08,.14),.088),.04)
    G=Matrix.Translation((1.86,-.25,.98))@Euler((0,rad(16),0)).to_matrix().to_4x4()@Matrix.Scale(1.12,4); o=sdf('hnd',hand,(-.75,-.4,-.7),(.7,.4,.9),.014,bpy.data.materials['glove']); o.matrix_local=G
    c=cyl('hcf',(0,0,0),.23,.15,bpy.data.materials['gold'] if 'gold' in bpy.data.materials else M('gcuf'),bev=.04); c.matrix_local=G@Matrix.Translation((0,0,-.55))
    tube('hrm',[(.86,0,-.14),(1.30,-.08,-.16),(1.60,-.20,.36)],.105,bpy.data.materials['limb'])
def five_g():
    GIZMO()
    for n in [o.name for o in bpy.data.objects if arm('-1')(o.name) and not o.name.startswith('sh')]: bpy.data.objects.remove(obj(n))
    explorers.hose(-1,[(-.80,0,-.52),(-1.25,-.10,-.56),(-1.62,-.20,-.05),(-1.80,-.25,.62)],-14); CY=bpy.data.materials['cyan']; hz=.72
    for n in('eye-1','eye1','eg-1','eg1','smile'): bpy.data.objects.remove(obj(n))
    for s in(-1,1): tube('happy%d'%s,[(s*.33-.17,-.683,hz+.02),(s*.33-.09,-.683,hz+.15),(s*.33,-.683,hz+.19),(s*.33+.09,-.683,hz+.15),(s*.33+.17,-.683,hz+.02)],.042,CY)
    t=np.linspace(0,math.pi,20); extr('grin',[(-.24*math.cos(q),hz-.16-.20*math.sin(q)) for q in t],-.688,.02,CY,bev=0)
def duo(): shift(five_g,2.12,'g_'); shift(five_w,-2.12,'w_')
# ---------------------------------------------------------------- pictures
def badge(p):
    def f():
        m='tred' if p==1 else 'tblue'
        for s in(-1,1): extr('rb%d'%s,[(s*.10,-.45),(s*.62,-.45),(s*.80,-1.12),(s*.48,-.98),(s*.26,-1.18)],.12,.08,M(m),bev=.01)
        cyl('o',(0,0,.08),.94,.20,M('brass'),F90,bev=.05); cyl('m',(0,-.10,.08),.80,.08,M(m),F90,bev=.02); cyl('i',(0,-.15,.08),.66,.05,M('face%d'%p),F90,bev=.01)
        extr('st',[((.25 if i%2==0 else .115)*math.sin(i*math.pi/5),1.0+(.25 if i%2==0 else .115)*math.cos(i*math.pi/5)) for i in range(10)],-.16,.14,M('yl'),bev=.03)
    return f
def ship(p):
    def f():
        m='tred' if p==1 else 'tblue'; sdf('h',lambda x,y,z: L(x/1.0,y/.62,(z+.42)/.34)*.34-.34,(-1.1,-.7,-.85),(1.1,.7,0),.018,M(m)); torus('r',(0,0,-.42),.96,.06,M('brass')).scale=(1,.62,1)
        ball('d',(0,0,.06),(.62,.45,.60),M('dome')); torus('dr',(0,0,-.16),.60,.07,M('steel')).scale=(1,.72,1)
        for x in(-.62,-.22,.22,.62): ball('l%.0f'%(x*100),(x,-.55+.30*abs(x)**2,-.52),(.085,.05,.085),M('yl'))
        for s in(-1,1): cyl('g%d'%s,(s*.82,0,-.12),.09,.55,M('steel'),bev=.02); ball('gt%d'%s,(s*.82,0,.18),.12,M('yl'))
        for s in(-1,1): cyl('j%d'%s,(s*.34,0,-.84),.17,.22,M('strap'),bev=.03,r2=.13)
    return f
def al1():
    sdf('b',lambda x,y,z: smin(L(x,y,z*.92)-.68,cap(x,y,z,(-.38,0,-.4),(-.42,0,-.72),.16),.12),(-1,-.9,-1),(1,.9,1),.02,M('a1')); 
    for s in(-1,1): ball('f%d'%s,(s*.36,-.05,-.72),(.20,.20,.15),M('a1')); tube('t%d'%s,[(s*.28,0,.60),(s*.40,0,.82),(s*.56,0,.92)],.055,M('a1')); ball('tb%d'%s,(s*.60,0,.95),.12,M('yl'))
    eye('a',0,-.62,.14,.32); smile('a',0,-.66,-.36,.20,.04)
def al2():
    ball('b',(0,0,.22),(.74,.6,.62),M('a2'))
    for i,x in enumerate((-.54,-.18,.18,.54)): tube('t%d'%i,[(x,0,-.15),(x*1.15,0,-.55),(x*1.35+.08*(-1)**i,0,-.88)],.13,M('a2'),[1,.85,.6])
    for s in(-1,1): eye('b%d'%s,s*.27,-.56,.28,.20,(-s*.04,0))
    smile('b',0,-.60,-.06,.14,.035); [ball('sp%d'%i,(x,-.32,z),(.09,.05,.07),M('pink')) for i,(x,z) in enumerate(((-.42,.62),(.46,.58),(.12,.76)))]
def al3():
    sdf('b',lambda x,y,z: rbox(x,y,z+.06,.66,.42,.62,.34),(-1,-.8,-1),(1,.8,1),.02,M('a3'))
    for s in(-1,1): cyl('h%d'%s,(s*.44,0,.74),.17,.42,M('yl'),(0,rad(s*18),0),bev=.02,r2=.03); tube('ar%d'%s,[(s*.60,0,-.05),(s*.90,0,.02),(s*.98,0,.32)],.09,M('a3')); ball('f%d'%s,(s*.32,-.05,-.72),(.22,.2,.13),M('a3'))
    for i,x in enumerate((-.34,0,.34)): eye('c%d'%i,x,-.45,.20+(.12 if i==1 else 0),.165)
    ball('m',(0,-.44,-.28),(.24,.06,.15),M('mou')); [box('to%d'%i,(x,-.50,-.18),(.09,.04,.09),M('wk'),.01) for i,x in enumerate((-.1,.1))]
def al4():
    ball('b',(0,0,-.08),(.80,.6,.52),M('a4')); torus('r',(0,0,-.12),.80,.07,M('strap')).scale=(1,.75,1); ball('d',(0,-.05,.36),(.46,.4,.38),M('dome')); eye('d',0,-.42,.38,.20); smile('d',0,-.61,-.36,.16,.035)
    for i,x in enumerate((-.5,0,.5)): tube('l%d'%i,[(x*.8,0,-.5),(x*1.1,0,-.72),(x*1.35,0,-.92)],.07,M('strap'))
    tube('an',[(0,0,.7),(.06,0,.85),(.02,0,.98)],.04,M('strap')); ball('ab',(.02,0,1.0),.10,M('shell'))
def basket(p):
    def f():
        m='tred' if p==1 else 'tblue'; cyl('b',(0,0,-.30),.74,1.0,M('wick'),bev=.03,r2=.98); torus('r',(0,0,.20),.96,.12,M('wick2')); cyl('in',(0,0,.19),.88,.04,M('wick2'),bev=.01); cyl('bd',(0,0,-.20),.90,.34,M(m),bev=.01,r2=.955)
        for i in range(2): torus('w%d'%i,(0,0,-.50-.20*i),.82-.05*i,.035,M('wick2'))
        tube('h',[(-.95,0,.20),(-.72,0,.92),(0,0,1.16),(.72,0,.92),(.95,0,.20)],.075,M('wick2'))
    return f
def puz():
    def piece(s,m):
        def f(x,y,z):
            d=rbox(x-s*.52,y,z,.46,.14,.62,.06); k=np.maximum(np.hypot(x-.13,z)-.21,np.abs(y)-.14)
            d=np.minimum(d,k) if s<0 else np.maximum(d,-(np.maximum(np.hypot(x-.13,z)-.235,np.abs(y)-.3)))
            t=np.maximum(np.hypot(x-s*.52,z-.72)-.19,np.abs(y)-.14); return np.minimum(d,t)-.02
        o=sdf('p%d'%s,f,(-1.2,-.4,-.9),(1.2,.4,1.1),.014,M(m)); o.matrix_local=Matrix.Translation((s*.05,0,0))@Euler((0,rad(s*4),0)).to_matrix().to_4x4()
    piece(-1,'tblue'); piece(1,'tred')
    for s in(-1,1): eye('l%d'%s,s*.60-.15,-.18,.18,.16); eye('r%d'%s,s*.60+.17,-.18,.18,.16); smile('q%d'%s,s*.60,-.20,-.16,.14,.032)
def pen():
    ob=[cyl('b',(0,0,.10),.30,1.15,M('pencil'),bev=.02),cyl('c',(0,0,-.66),.06,.42,M('ptip'),bev=.01,r2=.30),ball('l',(0,0,-.86),(.09,.09,.10),M('lead2')),cyl('f',(0,0,.74),.31,.18,M('steel'),bev=.02),cyl('e',(0,0,.92),.29,.24,M('eraser'),bev=.07)]
    n0=set(bpy.data.objects); eye('1',-.12,-.28,.28,.15); eye('2',.15,-.28,.28,.15); smile('p',0,-.31,.0,.10,.028); ob+=[o for o in bpy.data.objects if o not in n0]; tilt(ob,28)
    tube('sq',[(-.98,0,-.92),(-.80,0,-.74),(-.66,0,-.98),(-.50,0,-.86)],.045,M('tblue'))
def blobs():
    P=[(-.62,-.70),(.62,-.70),(0,.10),(0,.95)]; P[3]=(.02,.86)
    for i,(a,b) in enumerate(((0,1),(0,2),(1,2),(2,3))): p,q=P[a],P[b]; tube('s%d'%i,[(p[0],0,p[1]),((p[0]+q[0])/2,0,(p[1]+q[1])/2),(q[0],0,q[1])],.10,M('goo'))
    for i,((x,z),m) in enumerate(zip(P,('a2','a1','a3','yl'))): r=.33 if i<3 else .28; ball('b%d'%i,(x,-.05,z),(r,r,r*.95),M(m)); eye('%da'%i,x-.12,-.05-r*.88,z+.06,.125); eye('%db'%i,x+.12,-.05-r*.88,z+.06,.125); smile('b%d'%i,x,-.07-r*.95,z-.15,.08,.024)
def trophy():
    cyl('b',(0,0,-.92),.52,.22,M('strap'),bev=.04); cyl('b2',(0,0,-.74),.36,.18,M('brass'),bev=.04,r2=.26); cyl('st',(0,0,-.50),.13,.40,M('brass'),bev=.02); cyl('c',(0,0,.22),.30,1.05,M('brass'),bev=.06,r2=.74); torus('r',(0,0,.74),.74,.07,M('brass'))
    for s in(-1,1): tube('h%d'%s,[(s*.68,0,.58),(s*1.08,0,.52),(s*.98,0,.10),(s*.50,0,-.04)],.075,M('brass'))
    extr('s',[((.30 if i%2==0 else .14)*math.sin(i*math.pi/5),.28+(.30 if i%2==0 else .14)*math.cos(i*math.pi/5)) for i in range(10)],-.66,.12,M('tred'),bev=.02)
def cards():
    for s,m in((-1,'tblue'),(1,'tred')):
        n0=set(bpy.data.objects); box('c',(0,-.1 if s>0 else .1,0),(1.05,.10,1.45),M('card'),.09); box('ci',(0,-.16 if s>0 else .04,0),(.86,.05,1.26),M(m),.06); extr('cs',[((.34 if i%2==0 else .155)*math.sin(i*math.pi/5),(.34 if i%2==0 else .155)*math.cos(i*math.pi/5)) for i in range(10)],-.20 if s>0 else .0,.06,M('yl'),bev=.02)
        ob=[o for o in bpy.data.objects if o not in n0]; bpy.context.view_layer.update(); G=Matrix.Translation((s*.38,0,-.05*s))@Euler((0,rad(s*13),0)).to_matrix().to_4x4()
        for o in ob: o.matrix_local=G@o.matrix_local; o.name=('a' if s<0 else 'b')+o.name
PICS=dict(badge1=badge(1),badge2=badge(2),ship1=ship(1),ship2=ship(2),al1=al1,al2=al2,al3=al3,al4=al4,basket1=basket(1),basket2=basket(2),puz=puz,pen=pen,blobs=blobs,trophy=trophy,cards=cards)
if __name__=='__main__':
    for n,f in PICS.items():
        if 'icons' in want or n in want: CL.render('t-'+n,scene(f),dict(yaw=0,scale=2.65),900,.95 if n in('blobs','pen','puz') else 1.35)
    if 'duo' in want: CL.render('t-duo',scene(duo),dict(yaw=0,cx=.12,cz=.05,scale=9.6),2300,.86,halftone=True)
