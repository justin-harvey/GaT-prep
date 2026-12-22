"""Gear Lab's art: Orbit Lab's rocket (same shapes and colors as buildShip and buildPad in orbit-lab/world.js) in ten parts;
Captain Waffle as the rocket builder; and the machine parts. Run in a build folder, then put the pictures into index.html:
  python3 $T/gear_lab.py            # everything, or name some: rocket waffle parts, or one part such as fan
  python3 $T/gear_embed.py"""
import sys,os
want=sys.argv[1:] or ['rocket','waffle','parts']
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import circuit_lab as CL
from circuit_lab import *
CL.OUT=os.path.join(os.getcwd(),'gear'); os.makedirs(CL.OUT,exist_ok=True); U=.4; F90=(rad(90),0,0)
def start():   # Gizmo sets up the scene and materials; then he steps out
    GIZMO()
    for o in list(bpy.data.objects):
        if o.type in('MESH','CURVE'): bpy.data.objects.remove(o)
CL.EXTRA.update(hull=('FFFFFF','C4CFE2',None),band=('E8483F','B02A2C','FF9C93'),navy=('2F55C4','1E3990','7F9BF0'),tank=('FF8C42','CF5F1C','FFCFA6'),yel=('FFD93D','E69A12','FFF6C0'),bell=('5B5F7C','383B52','9A9EBC'),
  concrete=('B9BCCB','868AA2','E2E4EE'),deck=('6F7390','4A4D68',None),gface=('27405C','182A40',None),cy=('5CE1E6','5CE1E6',None),paint=('4FA3FF','2A6FD0','CFE6FF'),pail=('D5DDEA','98A6BE','FFFFFF'),rope=('C98548','8E5628','E9BC84'),
  gold2=('FFC928','D98E12','FFF3B0'),hat=('FFC928','E08A12','FFF3B0'),leather=('9C6436','6A3F1E',None),leather2=('B97A45','85522A',None),grn=('2BB673','178350','9BF0C8'))
# ---------------------------------------------------------------- the rocket, in Orbit Lab's metres times U
R=1.35
c=lambda n,x,z0,h,r,m,r2=None,y=0,bev=.02: cyl(n,(x*U,y*U,(z0+h/2)*U),r*U,h*U,M(m),bev=bev,r2=None if r2 is None else r2*U)
b=lambda n,x,z,w,h,m,y=0,d=.5,bev=.02: box(n,(x*U,y*U,z*U),(w*U,d*U,h*U),M(m),bev)
def fin(n,pts,y,d,m): extr(n,[(x*U,z*U) for x,z in pts],y*U,d*U,M(m),bev=.02)
def pad():
    b('slab',1.0,-.42,8.6,.84,'concrete',d=3.6,bev=.05); b('top',1.0,.06,8.2,.16,'deck',d=3.2,bev=.02)
    for i in range(7): fin('hz%d'%i,[(-2.9+i*1.2,-.72),(-2.3+i*1.2,-.72),(-2.0+i*1.2,-.16),(-2.6+i*1.2,-.16)],-1.83,.06,'yel')
def engine():
    c('mount',0,1.0,.35,.8,'deck'); c('bell',0,.12,1.0,.88,'bell',r2=.42); c('rim',0,.10,.16,.93,'steel')
def tank():
    c('tk',0,1.2,3.0,R,'tank'); c('tb1',0,1.36,.42,R+.04,'yel'); c('tb2',0,3.62,.36,R+.04,'hull')
    for i in range(2): c('tr%d'%i,0,2.3+i*.6,.07,R+.02,'band')
def body():
    c('bd',0,4.2,3.5,R,'hull'); c('b1',0,4.36,.55,R+.04,'band'); c('b2',0,7.2,.40,R+.04,'navy')
def nose():
    c('n1',0,7.7,.5,R,'hull'); cy_=lambda x,y,z: smax(np.sqrt(x*x+y*y)-R*U*np.sqrt(np.clip(1-((z/U-8.2)/2.5)**2,0,1))*.985,-(z-8.18*U),.01)
    sdf('n2',cy_,(-R*U-.05,-R*U-.05,8.1*U),(R*U+.05,R*U+.05,10.8*U),.014,M('band')); ball('tip',(0,0,10.72*U),.075,M('yel'))
def fins():
    for s in(-1,1): fin('fn%d'%s,[(s*(R-.05),3.5),(s*(R-.05),1.05),(s*(R+1.55),.25),(s*(R+1.55),1.35)],-.2,.22,'band')
    fin('fc',[(-.10,3.3),(.10,3.3),(.13,.45),(-.13,.45)],-R-.5,.7,'band')
def boosters():
    for s in(-1,1):
        x=s*(R+.80); c('bs%d'%s,x,2.5,4.0,.62,'hull'); c('bb%d'%s,x,2.75,.5,.66,'tank'); c('bn%d'%s,x,6.5,1.35,.62,'tank',r2=.07); c('bz%d'%s,x,1.95,.6,.55,'bell',r2=.32)
        for z in(3.4,5.7): b('st%d%.0f'%(s,z),s*1.45,z,.5,.16,'deck',d=.2)
def cabin():
    z=6.3; cyl('wr',(0,-(R+.02)*U,z*U),.80*U,.16,M('steel'),F90,bev=.03); cyl('wg',(0,-(R+.24)*U,z*U),.62*U,.05,M('gface'),F90,bev=.01)
    for s in(-1,1): ball('we%d'%s,(s*.24*U,-(R+.34)*U,(z+.10)*U),(.115*U,.02,.15*U),M('cy'))
    tube('ws',[(-.22*U,-(R+.36)*U,(z-.20)*U),(0,-(R+.36)*U,(z-.32)*U),(.22*U,-(R+.36)*U,(z-.20)*U)],.018,M('cy'))
def computer():
    z=5.22; b('cp',0,z,1.45,.62,'grille',y=-R,d=.4,bev=.03)
    for i,m in enumerate(('grn','yel','pink')): ball('cl%d'%i,((-.42+i*.42)*U,-(R+.24)*U,z*U),(.145*U,.03,.145*U),M(m))
def tower():
    X0,X1=3.35,4.65
    for x in(X0,X1):
        b('col%.0f'%(x*10),x,4.75,.24,9.3,'band',d=.3,bev=.015)
    for i in range(6): b('fl%d'%i,(X0+X1)/2,.9+i*1.62,1.75,.24,'tank',d=.6,bev=.015)
    for i in range(5):
        z=1.0+i*1.62; tube('x%d'%i,[(X0*U,0,z*U),((X0+X1)/2*U,0,(z+.8)*U),(X1*U,0,(z+1.6)*U)],.022,M('band')); tube('y%d'%i,[(X1*U,0,z*U),((X0+X1)/2*U,0,(z+.8)*U),(X0*U,0,(z+1.6)*U)],.022,M('band'))
    b('arm',2.35,6.75,2.0,.30,'tank',d=.4); b('armt',1.52,6.75,.22,.7,'yel',d=.4); tube('ant',[(4*U,0,9.3*U),(4*U,0,9.8*U),(4*U,0,10.3*U)],.025,M('band')); ball('lt',(4*U,0,10.4*U),.075,M('yel'))
    tube('fuel',[(3.3*U,-.1,3.9*U),(2.6*U,-.12,3.0*U),(1.4*U,-.14,3.3*U)],.035,M('strap'))
PART=dict(pad=pad,engine=engine,body=body,fins=fins,boosters=boosters,tank=tank,cabin=cabin,computer=computer,nose=nose,tower=tower)
def only(f): return lambda: (start(),f())
def do_rocket():
    for n,f in PART.items(): CL.render('rocket-'+n,only(f),dict(yaw=5,cx=.42,cz=4.95*U,scale=5.2),1500,.62,lines=True)
# ---------------------------------------------------------------- Captain Waffle, dressed for the job
def cog(n,r,teeth,d,m,y=0,t=.22):
    p=[]
    for k in range(teeth):
        a=2*math.pi*k/teeth; w=2*math.pi/teeth
        for q,s in((-.5,0),(-.3,0),(-.17,1),(.17,1),(.3,0)): p.append(((r+s*t)*math.cos(a+q*w),(r+s*t)*math.sin(a+q*w)))
    return extr(n,p,y,d,M(m),bev=.02)
def wrench(G):
    def wr(x,y,z):
        h=np.maximum(np.hypot(x,z-1.12)-.32,np.abs(y)-.08); h=smax(h,-np.maximum(np.abs(x)-.12,1.10-z),.02); return smin(h,rbox(x,y,z-.25,.10,.075,.72,.05),.06)
    o=sdf('wrench',wr,(-.45,-.15,-.55),(.45,.15,1.6),.012,M('tool')); o.matrix_local=G
def do_waffle():
    import importlib; argv,sys.argv=sys.argv,['explorers.py','waffle','ready','none','1','1']; g0=model.gizmo; import explorers; sys.argv=argv; model.gizmo=g0
    explorers.hammer=wrench
    def prize(G):
        for o in(cog('pg',.62,10,.24,'gold2',t=.20),cyl('ph',(0,-.13,0),.30,.10,M('tool'),F90,bev=.03),cyl('ph2',(0,-.20,0),.13,.06,M('strap'),F90,bev=.02)):
            bpy.context.view_layer.update(); o.matrix_local=G@o.matrix_local
    explorers.ammonite=prize; dressed=model.waffle
    for p in('ready','cheer'):
        explorers.pose=p; CL.render('waffle-'+p,dressed,dict(yaw=9 if p=='ready' else 4,cx=-.28 if p=='ready' else .20,cz=.18,scale=5.7),1700,1.0,halftone=True)
# ---------------------------------------------------------------- machine parts, about 2 units wide
def fan():
    for i in range(3):
        o=sdf('bl%d'%i,lambda x,y,z: L(x/.27,(y-.22*x)/.07,(z-.58)/.44)*.07-.07,(-.36,-.25,.05),(.36,.25,1.1),.014,M('cream')); o.matrix_local=Matrix.Rotation(i*2*math.pi/3,4,'Y')
    ball('hub',(0,-.10,0),(.20,.16,.20),M('band')); ball('hb2',(0,-.24,0),(.08,.04,.08),M('yel'))
def paint():
    cyl('pl',(0,0,-.25),.56,1.05,M('pail'),bev=.03,r2=.70); torus('rm',(0,0,.29),.69,.085,M('paint')); cyl('lb',(0,0,-.30),.605,.46,M('hull'),bev=.01,r2=.665)
    ball('pt',(0,0,.30),(.64,.64,.10),M('paint')); 
    for x,h in((-.44,.40),(-.12,.66),(.22,.36)): y=-math.sqrt(.74**2-x*x); tube('d%.2f'%x,[(x,y,.32),(x,y+.01,.32-h/2),(x,y+.05,.32-h)],.10,M('paint'))
    tube('hn',[(-.70,0,.30),(-.52,0,.86),(0,0,1.04),(.52,0,.86),(.70,0,.30)],.035,M('strap'))
def fuelp():
    box('bd',(-.12,0,-.10),(1.02,.6,1.56),M('band'),.10); box('bs',(-.12,0,-.92),(1.24,.7,.18),M('strap'),.05); box('sc',(-.12,-.31,.32),(.74,.08,.42),M('hull'),.04)
    extr('dr',[(-.12+.17*math.sin(a)*(1 if True else 0),-.32+.17*math.cos(a)+(.16 if abs(a)<.01 else 0)) for a in np.linspace(0,2*math.pi,24,endpoint=False)],-.32,.06,M('yel'),bev=.01)
    tube('nd',[(-.12,-.37,.18),(-.02,-.38,.30),(.08,-.37,.42)],.03,M('band')); tube('hs',[(.38,0,.36),(.72,0,.40),(.86,0,-.05),(.76,0,-.52),(.44,0,-.50)],.065,M('strap')); box('nz',(.80,0,.44),(.16,.18,.34),M('steel'),.03,(0,rad(-25),0))
def warm():   # turns around its left end
    tube('ar',[(-.95,0,0),(-.4,0,0),(.12,0,0)],.13,M('steel')); wrench(Matrix.Translation((.05,0,0))@Euler((0,rad(90),0)).to_matrix().to_4x4()@Matrix.Scale(.80,4)); torus('jr',(.12,0,0),.15,.05,M('band'),(0,rad(90),0)); cyl('pv',(-.95,-.12,0),.20,.12,M('strap'),F90,bev=.03)
def carm():
    tube('ar',[(-.95,0,0),(-.4,0,0),(.30,0,0)],.13,M('steel')); torus('jr',(.32,0,0),.15,.05,M('band'),(0,rad(90),0)); cyl('pv',(-.95,-.12,0),.20,.12,M('strap'),F90,bev=.03)
    for a0,a1,rr in((40,180,[.6]+[1.0]*7),(180,320,[1.0]*7+[.6])): a=np.radians(np.linspace(a0,a1,8)); tube('cl%d'%a0,[(.66+.27*math.cos(q),0,.27*math.sin(q)) for q in a],.085,M('tool'),rr)
def hook():
    box('bk',(0,0,.45),(.62,.4,.66),M('yel'),.10); cyl('wl',(0,-.22,.45),.18,.08,M('strap'),F90,bev=.02); tube('hk',[(0,0,.12),(0,0,-.12),(.26,0,-.36),(.10,0,-.66),(-.20,0,-.62),(-.30,0,-.40)],.09,M('steel'),[1,1,1,1,.9,.5])
def drum():
    cyl('dd',(0,.05,0),.86,.2,M('rope'),F90,bev=.05)
    for i in range(3): torus('t%d'%i,(0,-.06,0),.76-.19*i,.08,M('rope'),F90)
    cyl('dc',(0,-.12,0),.26,.12,M('strap'),F90,bev=.03)
def mcap():
    cyl('mc',(0,.05,0),.92,.2,M('steel'),F90,bev=.05); cyl('mi',(0,-.07,0),.70,.05,M('grille'),F90,bev=.02); extr('bolt',[(.12,.56),(-.36,-.08),(-.06,-.08),(-.16,-.56),(.36,.10),(.05,.10)],-.14,.07,M('yel'),bev=.015)
PARTS2=dict(gfan=fan,paint=paint,fuelp=fuelp,warm=warm,carm=carm,hook=hook,drum=drum,mcap=mcap)
if __name__=='__main__':
    if 'rocket' in want: do_rocket()
    for n in want:
        if n in PART: CL.render('rocket-'+n,only(PART[n]),dict(yaw=5,cx=.42,cz=4.95*U,scale=5.2),1500,.62,lines=True)
    for n,f in PARTS2.items():
        if 'parts' in want or n in want: CL.render(n,only(f),dict(yaw=0,scale=2.9,cx=.10) if n in('warm','carm') else dict(yaw=0,scale=2.5),900,1.4)
    if 'waffle' in want: do_waffle()
