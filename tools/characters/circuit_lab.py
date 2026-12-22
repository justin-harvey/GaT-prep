"""Circuit Lab's art: Sparky, the robot he builds, in separate parts; Gizmo with lab goggles; and the circuit parts.
Models are inked with render.py and toon.py. Run in a build folder, then put the pictures into index.html:
  python3 $T/circuit_lab.py            # everything, or name some: sparky gizmo parts, or one part such as bulb
  python3 $T/circuit_embed.py"""
import os,sys,runpy,json
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import bpy, model, toon, numpy as np, cv2
from model import *
OUT=os.path.join(os.getcwd(),'circuit'); os.makedirs(OUT,exist_ok=True); GIZMO=model.gizmo; BASE=dict(toon.PAL)
obj=lambda n: bpy.data.objects[n]
def render(name,fn,cam,H,ink,pal={},halftone=False,lines=False):
    model.MID.clear(); model.OID[0]=0; model.gizmo=fn; model.CAM['gizmo']=dict(dict(yaw=0,cx=0,cz=0,scale=2.4),**cam)
    argv,sys.argv=sys.argv,['render.py','gizmo','toon',str(H),'8']; runpy.run_path(os.path.join(HERE,'render.py'),run_name='__main__'); sys.argv=argv
    os.replace('gizmo_toon.exr','gizmo_P.exr'); toon.PAL.clear(); toon.PAL.update(BASE); toon.PAL.update(EXTRA); toon.PAL.update(pal)
    toon.toon('gizmo',halftone,os.path.join(OUT,name+'.png'),ink)
    if lines:   # the same drawing as a pale blueprint, for a part that isn't built yet
        for k in toon.PAL: toon.PAL[k]=('E4EBFF','D3DDFB',None)
        toon.toon('gizmo',False,os.path.join(OUT,name+'-plan.png'),ink); q=cv2.imread(os.path.join(OUT,name+'-plan.png'),-1); d=1-np.clip((q[...,:3].mean(2)-17)/215,0,1)[...,None]
        q[...,:3]=(q[...,:3]*(1-d)+np.array([214,160,138])*d).astype(np.uint8); cv2.imwrite(os.path.join(OUT,name+'-plan.png'),q)
EXTRA=dict(tool=('C3CFE2','8294B0','FFFFFF'),wood=('D59A5E','A0683A',None),wood2=('F2CE97','CFA063',None),strap=('3A3F4C','22262E',None),lens=('BDF3FF','7FD3EA','FFFFFF'),
  pink=('FF5C8A','C92F60','FFC4D6'),lampy=('FFE66D','F2B632','FFFBE0'),grille=('4A5162','2E3442',None),batt=('4A5162','2B303C','9AA5BC'),orange=('FF9A45','D96A1B','FFD9B0'),
  glass0=('EEF4FB','C3D0E2','FFFFFF'),glass1=('FFE45C','FFC629','FFFFFF'),fila=('8D9DB8','8D9DB8',None),fila1=('E8690B','E8690B',None),cream=('FFF6DF','E3CFA2',None),bell=('FFD93D','E69A12','FFF6C0'),
  led0=('E58A9B','B85C70','FFD5DD'),led1=('FF4D6D','E02650','FFE1E7'),teal=('22B8B0','148780','A9F0EB'),sockc=('FF7A59','D4512F',None),sock2=('FFF3D6','E0C998',None),bal=('4FA3FF','2A6FD0','FFFFFF'),cray=('8E6BFF','6443D6','D9CCFF'),cray2=('5B3FC9','432C9E',None),sponge=('FFD35C','E0A52A',None),scour=('2BB673','1A8550',None),copper=('F2A44B','C9742A','FFE2B8'))
def M(n,**k): return mat(n,'888888',.4,**k)
# ---------------------------------------------------------------- Sparky
def heart(s,x,z):   # the outline of a heart
    t=np.linspace(0,2*math.pi,60,endpoint=False); return [(x+s*16*math.sin(a)**3/17,z+s*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a)+2.5)/17) for a in t]
def sparky():
    GIZMO()
    for n in ['bezel','screen','eye-1','eye1','eg-1','eg1','smile','panel']+['br%d'%i for i in range(3)]+['btn%d'%i for i in range(3)]+['vent%d'%i for i in range(4)]: bpy.data.objects.remove(obj(n))
    g=bpy.data.materials.get; ST2=g('steel2'); GL=g('glass'); CY=g('cyan'); ST=g('steel'); DK=g('dark')
    box('bezel',(0,-.52,.68),(1.50,.24,.90),ST2,.115,seg=8); box('screen',(0,-.555,.68),(1.38,.24,.78),GL,.115,seg=8)
    for s in(-1,1): ball('eye%d'%s,(s*.34,-.676,.77),(.17,.016,.19),CY); ball('eg%d'%s,(s*.34-.055,-.694,.84),(.045,.006,.055),mat('glint','FFFFFF',.3))
    tube('smile',[(-.22,-.683,.50),(-.12,-.683,.425),(0,-.683,.40),(.12,-.683,.425),(.22,-.683,.50)],.045,CY)
    a=(rad(90),0,0); cyl('lampbase',(0,-.52,1.36),.30,.20,DK,a,bev=.04); cyl('lampring',(0,-.64,1.36),.29,.12,ST2,a,bev=.04); cyl('lampglass',(0,-.72,1.36),.215,.05,M('lampy'),a,bev=.02)
    box('voice',(0,-.60,.07),(.98,.20,.32),M('grille'),.06)
    for i in range(5): box('slat%d'%i,(-.34+i*.17,-.71,.07),(.075,.05,.19),ST,.02)
    box('panel',(0,-.47,-.44),(1.08,.10,.36),ST,.045)
    for i,(x,m) in enumerate(((-.33,'green'),(0,'glowy'),(.33,'btnb'))): cyl('br%d'%i,(x,-.525,-.44),.125,.05,DK,a,bev=.015); ball('btn%d'%i,(x,-.545,-.44),(.095,.055,.095),mat(m,'888888',.3))
    extr('heart',heart(.27,0,-.94),-.50,.12,M('pink'),bev=.05)
SP_PAL=dict(blue=('9B7BFF','6345D6','DDD0FF'),red=('FFD93D','E69A12','FFF6C0'),glowy=('FF5C8A','C92F60','FFC4D6'),btnb=('4FA3FF','2A6FD0','D3E8FF'),steel=('E3EAF5','A9B7CE','FFFFFF'),gold=('FF9A45','D96A1B','FFD9B0'))
arm=lambda s:(lambda n: n.startswith(tuple(k+s for k in('sh','hose','rib','wr','wrr','claw'))) and not (s=='1' and '-' in n.split('_')[0]))
LAYER=dict(antenna=lambda n:n in('antb','spring','bulb'),panel=lambda n:n=='panel' or n.startswith(('br','btn')),lamp=lambda n:n.startswith('lamp'),voice=lambda n:n=='voice' or n.startswith('slat'),
  eyes=lambda n:n.startswith(('eye','eg','smile')),wheels=lambda n:n.startswith(('axle','wheel','tr','hub','gd','fend')),armL=arm('-1'),armR=arm('1'),heart=lambda n:n=='heart')
SPCAM=dict(yaw=7,cx=.0,cz=.07,scale=4.9)
def layer(name):
    def f():
        sparky(); mine=LAYER.get(name) or (lambda n: not any(t(n) for t in LAYER.values()))
        for o in list(bpy.data.objects):
            if o.type in('MESH','CURVE') and not mine(o.name): bpy.data.objects.remove(o)
        bpy.context.view_layer.update()
    return f
def do_sparky():
    for n in ['body',*LAYER]:
        pal=dict(SP_PAL)
        if n=='panel': pal['glowy']=('FFD93D','F2A81C','FFF6C0')
        render('sparky-'+n,layer(n),SPCAM,1500,.62,pal,lines=n!='body')
# ---------------------------------------------------------------- Gizmo in the lab
def lab(pose):
    def f():
        GIZMO(); ST=M('strap'); a=(rad(90),0,0)
        for s in(-1,1):
            torus('gog%d'%s,(s*.36,-.66,1.36),.27,.075,M('teal'),a); cyl('gl%d'%s,(s*.36,-.66,1.36),.25,.06,M('lens'),a,bev=.02)
        tube('strap',[(-.60,-.60,1.34),(-.90,-.44,1.20),(-.95,0,1.08),(-.95,.4,1.04)],.06,ST); tube('strap2',[(.60,-.60,1.34),(.90,-.44,1.20),(.95,0,1.08),(.95,.4,1.04)],.06,ST); tube('nose',[(-.10,-.68,1.38),(0,-.70,1.41),(.10,-.68,1.38)],.06,M('teal'))
        L_=[o.name for o in bpy.data.objects if arm('-1')(o.name)]; R_=[o.name for o in bpy.data.objects if arm('1')(o.name)]
        G=Matrix.Translation((1.60,-.2,-.38))@Euler((0,rad(24),0)).to_matrix().to_4x4()@Matrix.Translation((0,-.05,.38)); T=M('tool')
        def wr(x,y,z):
            h=np.maximum(np.hypot(x,z-1.12)-.32,np.abs(y)-.07); h=smax(h,-np.maximum(np.abs(x)-.12,1.10-z),.02); return smin(h,rbox(x,y,z-.32,.095,.07,.60,.05),.06)
        o=sdf('wrench',wr,(-.45,-.15,-.40),(.45,.15,1.6),.012,T); o.matrix_local=G; R_.append('wrench')
        def turn(names,pivot,deg):
            P=Matrix.Translation(pivot); R=P@Euler((0,rad(deg),0)).to_matrix().to_4x4()@P.inverted(); bpy.context.view_layer.update()
            for n in names: q=obj(n); q.matrix_local=R@q.matrix_local
        if pose=='ready': turn(R_,(.80,0,-.52),-8)
        else:
            turn(L_,(-.80,0,-.52),16); turn(R_,(.80,0,-.52),-24); CY=bpy.data.materials['cyan']; hz=.72
            for n in('eye-1','eye1','eg-1','eg1','smile'): bpy.data.objects.remove(obj(n))
            for s in(-1,1): tube('happy%d'%s,[(s*.33-.17,-.683,hz+.02),(s*.33-.09,-.683,hz+.15),(s*.33,-.683,hz+.19),(s*.33+.09,-.683,hz+.15),(s*.33+.17,-.683,hz+.02)],.042,CY)
            t=np.linspace(0,math.pi,20); extr('grin',[(-.24*math.cos(q),hz-.16-.20*math.sin(q)) for q in t],-.688,.02,CY,bev=0)
    return f
def do_gizmo():
    for p in('ready','cheer'): render('gizmo-'+p,lab(p),dict(yaw=-12,cx=.10,cz=.18,scale=5.4),1700,1.0,halftone=True)
# ---------------------------------------------------------------- circuit parts: each about 2 units wide, seen from the front
X90=(0,rad(90),0); F90=(rad(90),0,0)
def bat():
    cyl('b',(-.12,0,0),.50,1.50,M('batt'),X90,bev=.07); cyl('o',(.36,0,0),.505,.60,M('orange'),X90,bev=.07); cyl('n',(.76,0,0),.24,.24,M('steel'),X90,bev=.04)
def bulb(on):
    def f():
        G=M('glass1' if on else 'glass0')
        sdf('g',lambda x,y,z: smin(L(x,y,z-.22)-.66,cap(x,y,z,(0,0,-.30),(0,0,-.50),.34),.25),(-.8,-.8,-.95),(.8,.8,1),.02,G)
        for i in range(3): torus('t%d'%i,(0,0,-.60-.12*i),.33-.02*i,.075,M('steel2'))
        ball('tip',(0,0,-.98),(.16,.16,.10),M('strap')); tube('w',[(-.26,-.70,.0),(-.20,-.72,.34),(-.10,-.74,.16),(0,-.74,.38),(.10,-.74,.16),(.20,-.72,.34),(.26,-.70,.0)],.038,M('fila1' if on else 'fila'))
    return f
def motor():
    cyl('h',(0,.1,0),.86,.5,M('steel'),F90,bev=.10); torus('r',(0,-.16,0),.80,.10,M('teal'),F90); cyl('in',(0,-.13,0),.72,.06,M('grille'),F90,bev=.01)
def fan():
    for i in range(3):
        a=i*2*math.pi/3; m=Matrix.Rotation(a,4,'Y'); o=sdf('bl%d'%i,lambda x,y,z: L(x/.24,(y-.25*x)/.07,(z-.40)/.36)*.07-.07,(-.32,-.25,-.05),(.32,.25,.82),.012,M('cream')); o.matrix_local=m
    ball('hub',(0,-.08,0),(.18,.14,.18),M('pink'))
def buzz():
    cyl('h',(0,.1,0),.84,.5,M('strap'),F90,bev=.10); torus('r',(0,-.16,0),.74,.11,M('bell'),F90); cyl('c',(0,-.17,0),.66,.05,M('grille'),F90,bev=.01); ball('d',(0,-.18,0),(.30,.18,.30),M('steel'))
    for i in range(8): a=i/8*2*math.pi; cyl('p%d'%i,(.48*math.cos(a),-.21,.48*math.sin(a)),.055,.04,M('strap'),F90,bev=.01)
def switch(on):
    def f():
        box('base',(0,.10,-.05),(2.0,.24,.86),M('cream'),.12)
        for s in(-1,1): cyl('p%d'%s,(s*.66,-.10,0),.20,.22,M('copper'),F90,bev=.03)
        A=Vector((-.66,-.28,0)); a=0 if on else rad(40); B=A+Vector((1.40*math.cos(a),0,1.40*math.sin(a))); tube('lever',[tuple(A),tuple((A+B)/2),tuple(B)],.115,M('green' if on else 'red')); ball('knob',tuple(B),.20,M('strap')); ball('piv',tuple(A),.15,M('copper'))
    return f
def led(on):
    def f(): m=M('led1' if on else 'led0'); cyl('rim',(0,.05,0),.88,.22,M('steel'),F90,bev=.05); ball('dome',(0,-.02,0),(.74,.42,.74),m)
    return f
def clip():
    arc=lambda cx,r,a0,a1: [(cx+r*math.cos(rad(a)),0,r*math.sin(rad(a))) for a in np.linspace(a0,a1,12)]
    up=lambda p,dz: [(x,y,z+dz) for x,y,z in p]
    tube('c',[(-.45,0,-.20)]+up(arc(.42,.30,-90,90),.10)+up(arc(-.50,.41,90,270),-.01)+up(arc(.55,.50,-90,90),.08)+[(-.30,0,.58)],.085,M('steel'))
def coin():
    cyl('c',(0,0,0),.86,.20,M('gold'),F90,bev=.05); torus('r',(0,-.10,0),.70,.05,M('gold'),F90)
    extr('s',[((.44 if i%2==0 else .19)*math.sin(i*math.pi/5),(.44 if i%2==0 else .19)*math.cos(i*math.pi/5)) for i in range(10)],-.13,.08,M('orange'),bev=.015)
def key():
    torus('r',(-.56,0,0),.32,.17,M('gold'),F90); tube('s',[(-.26,0,0),(.3,0,0),(.94,0,0)],.16,M('gold'))
    for i,(x,h) in enumerate(((.46,.48),(.80,.42))): box('t%d'%i,(x,0,-h/2),(.20,.24,h),M('gold'),.03)
def crayon():
    cyl('b',(-.16,0,0),.32,1.36,M('cray'),X90,bev=.03); cyl('t',(.72,0,0),.27,.42,M('cray2'),X90,bev=.03,r2=.08)
    for x in(-.70,.38): cyl('k%.1f'%x,(x,0,0),.332,.09,M('cray2'),X90,bev=.01)
def wood():
    cyl('b',(-.06,0,0),.30,1.70,M('wood'),X90,bev=.05); ball('e',(.80,0,0),(.05,.27,.27),M('wood2')); tube('tw',[(-.2,0,.2),(-.1,0,.42),(.04,0,.56)],.10,M('wood'))
    for i,(x,z,w) in enumerate(((-.70,.10,.62),(-.45,-.12,.9))): tube('g%d'%i,[(x,-.29,z),(x+w/2,-.30,z+.02),(x+w,-.29,z)],.012,M('strap'))
def balloon():
    sdf('b',lambda x,y,z: smin(L(x,y,(z-.24)*.88)-.62,cap(x,y,z,(0,0,-.30),(0,0,-.50),.20,.05),.25),(-.8,-.8,-.75),(.8,.8,1.1),.02,M('bal')); cyl('k',(0,0,-.62),.13,.14,M('bal'),bev=.02,r2=.04); tube('s',[(0,0,-.66),(.08,0,-.80),(-.05,0,-.92),(.04,0,-1.04)],.035,M('strap'))
def sock():
    f=lambda x,y,z: smax(smin(cap(x,y*1.2,z,(-.22,0,.60),(-.22,0,-.30),.33),cap(x,y*1.2,z,(-.18,0,-.42),(.48,0,-.52),.33),.15),z-.62,.03)
    sdf('s',f,(-.8,-.5,-1.0),(1.0,.5,.8),.016,M('sockc')); sdf('c',lambda x,y,z: smax(cap(x,y*1.2,z,(-.22,0,.95),(-.22,0,.3),.37),np.abs(z-.72)-.16,.05),(-.8,-.5,.4),(.4,.5,1),.016,M('sock2'))
    sdf('t',lambda x,y,z: np.maximum(f(x,y,z)-.025,.50-x),(.4,-.5,-1),(1,.5,0),.016,M('sock2')); sdf('h',lambda x,y,z: np.maximum(f(x,y,z)-.025,np.hypot(x+.50,z+.62)-.30),(-.9,-.5,-1.1),(0,.5,-.2),.016,M('sock2'))
def wire(): tube('w',[(-.82,0,-.12),(-.42,0,.34),(.05,0,-.04),(.45,0,-.40),(.82,0,.08)],.16,M('orange')); [ball('e%d'%s,(s*.86,0,-.16 if s<0 else .12),(.17,.13,.13),M('copper')) for s in(-1,1)]
def erase(): box('y',(0,0,-.12),(1.6,.6,.66),M('sponge'),.12,(0,rad(-8),0)); box('g',(-.05,0,.30),(1.6,.6,.26),M('scour'),.08,(0,rad(-8),0)); [ball('h%d'%i,(x,-.29,z),(r,.03,r),M('orange')) for i,(x,z,r) in enumerate(((-.45,-.1,.08),(-.05,-.25,.06),(.35,-.02,.09),(.5,-.26,.05)))]
PARTS=dict(bat=bat,bulb0=bulb(0),bulb1=bulb(1),motor=motor,fan=fan,buzz=buzz,swOn=switch(1),swOff=switch(0),led0=led(0),led1=led(1),clip=clip,coin=coin,key=key,crayon=crayon,wood=wood,balloon=balloon,sock=sock,wire=wire,erase=erase)
if __name__=='__main__':
    want=sys.argv[1:] or ['sparky','gizmo','parts']
    if 'sparky' in want: do_sparky()
    if 'gizmo' in want: do_gizmo()
    for n,f in PARTS.items():
        if 'parts' in want or n in want: render(n,f,dict(yaw=0,scale=2.8 if n=='clip' else 2.5,cz=.28 if n=='swOff' else 0),700,dict(clip=1.0,key=1.3).get(n,1.5),dict(red=('F5404E','B31B2C','FFA9A5'),green=('2BD07F','179A58','C9FFE2')))
