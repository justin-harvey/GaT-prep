"""Art for Number Catcher (Captain Waffle with an apple basket) and Word Detective (the heroes as detectives, and a picture
for each kind of case). Run in a build folder, then put the pictures into index.html:
  python3 $T/catch_words.py            # everything, or name some: carry det giz icons, or one picture such as nest
  python3 $T/catch_embed.py"""
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
_a,sys.argv=sys.argv,['team_up.py','none']; import team_up as TU; sys.argv=_a
import circuit_lab as CL
from team_up import *
want=sys.argv[1:] or ['carry','det','giz','icons']
CL.OUT=os.path.join(os.getcwd(),'cw'); os.makedirs(CL.OUT,exist_ok=True)
CL.EXTRA.update(felt=('C98F55','8F5D2E','EBC08C'),felt2=('5A4A78','3A2E54','9A86C4'),hband=('E63946','A31B30',None),hband2=('FFC928','D98E12',None),paper=('FFF8E1','E0CD9E',None),wax=('E63946','A31B30','FF9C93'),ink=('3A3F4C','22262E',None),
  flame=('FF7A2E','D9501A','FFC48F'),flame2=('FFD93D','F2A81C',None),ice=('A9EBFF','5CB6DE','FFFFFF'),egg=('7FD0E8','4B9CBC','E0F8FF'),nest=('A9743F','744B22',None),box=('8E5BE8','5F35B0','C9ABFF'),steelL=('D5DDEA','8D9DB8','FFFFFF'),brassL=('FFC928','D98E12','FFF3B0'),
  cover=('2F80ED','1A4FB8','A9CDFF'),apple=('F5404E','B31B2C','FFB3AE'),leaf=('2BD07F','179A58',None),leather=('9C6436','6A3F1E',None),leather2=('B97A45','85522A',None))
G2=lambda n,d: bpy.data.materials.get(n) or M(d)
# ---------------------------------------------------------------- Number Catcher
def carry():
    B.w0()
    for n in('armL','fistL','cuffL','cL','armR','fistR','cuffR','cR'):
        if n in bpy.data.objects: bpy.data.objects.remove(obj(n))
    for s in(-1,1):
        C=Vector((s*1.40,-.42,1.42)); MM=Matrix.Translation(C)@Euler((0,rad(s*-10),0)).to_matrix().to_4x4()@Matrix.Scale(1.15,4); fist('f%d'%s,MM,G2('glove','glv'),-s)
        tube('am%d'%s,[(s*.88,0,-.12),(s*1.38,-.12,.10),(s*1.42,-.36,.98)],.11,bpy.data.materials['limb']); o=torus('ac%d'%s,(0,0,0),.17,.045,M('gcuf')); o.matrix_local=MM@Matrix.Translation((0,.02,-.30))
    cyl('b',(0,0,1.72),1.20,.98,M('wick'),bev=.03,r2=1.50); torus('r',(0,0,2.22),1.48,.14,M('wick2')); cyl('in',(0,0,2.20),1.38,.05,M('wick2'),bev=.01); cyl('bd',(0,0,1.84),1.34,.36,M('tred'),bev=.01,r2=1.46)
    for i in range(2): torus('w%d'%i,(0,0,1.56-.2*i),1.32-.06*i,.04,M('wick2'))
    cyl('d1',(0,-1.44,1.82),.50,.14,M('brass'),F90,bev=.04); cyl('d2',(0,-1.53,1.82),.40,.06,M('card'),F90,bev=.01)
# ---------------------------------------------------------------- detectives
def fedora(rx,ry,h,z,m,band,name='hat'):
    def f(x,y,q):
        t=np.clip((q-z)/h,0,1); w=1-.16*t; crown=(np.sqrt((x/(rx*w))**2+(y/(ry*w))**2)-1)*ry; dent=np.hypot(x*.55,y-0)*.9; crown=smax(crown,q-(z+h-.16*np.exp(-(dent/.26)**2)),.10); crown=np.maximum(crown,z-q)
        k=np.sqrt((x/(rx+.46))**2+(y/(ry+.44))**2); up=.22*np.clip(abs(x)/(rx+.46)-.55,0,1)**1.4*1.6-.10*np.clip(-y/(ry+.44)-.4,0,1); return smin(crown,smax((k-1)*ry,abs(q-z-.03-up)-.055,.04),.06)
    sdf(name,f,(-rx-.6,-ry-.6,z-.3),(rx+.6,ry+.6,z+h+.15),.016,M(m))
    sdf(name+'b',lambda x,y,q: np.maximum((np.sqrt((x/(rx*.985))**2+(y/(ry*.985))**2)-1)*ry-.035,abs(q-z-.17)-.10),(-rx-.1,-ry-.1,z),(rx+.1,ry+.1,z+.4),.016,M(band))
def lensy(G,s=1):   # a magnifying glass
    ob=[cyl('mh',(0,0,.10),.095,.86,M('wood'),bev=.04),cyl('mc',(0,0,.52),.12,.14,M('brass'),bev=.03),torus('mr',(0,0,1.02),.46,.085,M('brass'),F90),cyl('ml',(0,0,1.02),.44,.05,M('lens'),F90,bev=.01)]; bpy.context.view_layer.update()
    for o in ob: o.matrix_local=G@o.matrix_local
def starbadge(G):
    p=[]
    for i in range(10): a=i*math.pi/5; r=.72 if i%2==0 else .36; p.append((r*math.sin(a),r*math.cos(a)))
    ob=[extr('sb',p,0,.20,M('brass'),bev=.05),cyl('sc',(0,-.13,0),.28,.06,M('tred'),F90,bev=.02),torus('sm',(-.04,-.19,.04),.10,.03,M('card'),F90),tube('sh',[(.04,-.19,-.04),(.09,-.19,-.09),(.14,-.19,-.14)],.035,M('card'))]+[ball('st%d'%i,(p[2*i][0]*.98,0,p[2*i][1]*.98),.10,M('brass')) for i in range(5)]
    bpy.context.view_layer.update()
    for o in ob: o.matrix_local=G@o.matrix_local
def detective(pose):
    def f():
        E=explorers; keep=(E.hat,E.lamp,E.hammer,E.ammonite,model.waffle,E.pose,E.which); E.which='waffle'
        E.hat=lambda *a,**k: None; E.lamp=lambda *a,**k: None; E.hammer=lensy; E.ammonite=starbadge; E.pose=pose
        B.w0(); E.waffle_gear()
        for n in('syruptop','pouch','flap','stud'):
            if n in bpy.data.objects: bpy.data.objects.remove(obj(n))
        E.hat,E.lamp,E.hammer,E.ammonite,_,E.pose,E.which=keep
        fedora(1.0,.62,.80,.96,'felt','hband'); obj('butter').matrix_local=basis((.05,-.02,1.80),rad(9),rad(-7),rad(24),.85)
    return f
def gizdet():
    GIZMO(); CY=bpy.data.materials['cyan']
    for n in('antb','spring','bulb'): obj(n).location.z+=.40
    def bowler(x,y,q):
        d=(np.sqrt((x/.92)**2+(y/.66)**2+(np.maximum(q-1.34,0)/.62)**2)-1)*.6; d=np.maximum(d,1.34-q); k=np.sqrt((x/1.26)**2+(y/.96)**2); up=.16*np.clip(abs(x)/1.26-.5,0,1); return smin(d,smax((k-1)*.8,abs(q-1.37-up)-.055,.04),.06)
    sdf('bw',bowler,(-1.4,-1.1,1.2),(1.4,1.1,2.1),.016,M('felt2')); sdf('bwb',lambda x,y,q: np.maximum((np.sqrt((x/.90)**2+(y/.64)**2)-1)*.6-.045,abs(q-1.50)-.09),(-1.1,-.8,1.3),(1.1,.8,1.7),.016,M('hband2'))
    if 'smile' in bpy.data.objects: bpy.data.objects.remove(obj('smile'))
    for s in(-1,1): tube('mus%d'%s,[(0,-.69,.44),(s*.15,-.69,.40),(s*.32,-.69,.42),(s*.40,-.69,.54)],.055,CY,[1.1,1.25,.9,.35])
    tube('sm',[(-.12,-.69,.30),(0,-.69,.25),(.12,-.69,.30)],.034,CY)
    # a notebook in one claw
    G=Matrix.Translation((1.70,-.42,.10))@Euler((rad(8),rad(12),0)).to_matrix().to_4x4(); ob=[box('nb',(0,0,.28),(.82,.12,1.02),M('cover'),.05),box('np',(.03,-.07,.28),(.68,.05,.88),M('paper'),.03)]+[box('nl%d'%i,(.03,-.11,.56-i*.17),(.48,.02,.045),M('ink'),.01) for i in range(4)]+[torus('nr%d'%i,(-.38,-.05,.62-i*.17),.06,.02,M('steel'),F90) for i in range(5)]
    bpy.context.view_layer.update()
    for o in ob: o.matrix_local=G@o.matrix_local
# ---------------------------------------------------------------- pictures for the cases
def face(n,x,y,z,r=.11,m=True):
    for s in(-1,1): eye(n+str(s),x+s*r*1.25,y,z,r)
    if m: smile(n,x,y-.02,z-r*2.1,r*1.0,.03)
def mix():
    box('b',(0,0,-.22),(1.45,1.0,1.15),M('box'),.08); box('l',(0,-.02,.42),(1.62,1.14,.26),M('box'),.06); box('r',(0,-.52,-.22),(.26,.05,1.14),M('yl'),.01); box('r2',(0,-.60,.42),(.28,.04,.27),M('yl'),.01)
    tube('q',[(-.20,-.60,.16),(-.12,-.60,.30),(.10,-.60,.30),(.18,-.60,.12),(.02,-.60,-.06),(0,-.60,-.22)],.075,M('card')); ball('qd',(0,-.60,-.46),(.095,.05,.095),M('card'))
    for s in(-1,1): tube('bw%d'%s,[(0,0,.56),(s*.30,0,.90),(s*.52,0,.72),(s*.10,0,.56)],.09,M('yl'))
def fits():
    box('p',(0,0,.16),(1.95,.12,1.05),M('paper'),.05)
    for i,(x,w) in enumerate(((-.52,.70),(.40,.90))): box('t%d'%i,(x,-.08,.44),(w,.03,.10),M('ink'),.01)
    box('t2',(-.70,-.08,.10),(.34,.03,.10),M('ink'),.01); box('t3',(.72,-.08,.10),(.26,.03,.10),M('ink'),.01); box('h',(.06,-.07,.10),(.92,.03,.30),M('tblue'),.04)
    ob=[box('w',(0,0,0),(.92,.14,.34),M('yl'),.05),box('wt',(0,-.09,0),(.60,.03,.10),M('ink'),.01)]; bpy.context.view_layer.update()
    for o in ob: o.matrix_local=Matrix.Translation((.16,-.3,-.62))@Euler((0,rad(-9),0)).to_matrix().to_4x4()@o.matrix_local
    tube('ar',[(-.62,-.2,-.70),(-.78,-.2,-.44),(-.62,-.2,-.24)],.05,M('tred')); cyl('ah',(-.55,-.2,-.16),.13,.20,M('tred'),(0,rad(28),0),bev=.01,r2=.01)
def opp():
    fl=lambda x,y,z: smin(L((x+.55),y,(z+.30))-.46,cap(x,y,z,(-.55,0,0),(-.44,0,.72),.26,.04),.22); sdf('f',fl,(-1.2,-.6,-.9),(.1,.6,1.0),.016,M('flame')); sdf('f2',lambda x,y,z: smin(L((x+.55),(y+.30),(z+.38))-.26,cap(x,y,z,(-.55,-.3,-.2),(-.50,-.3,.24),.13,.03),.12),(-1.1,-.8,-.8),(0,.2,.5),.016,M('flame2'))
    o=box('i',(.56,0,-.24),(.92,.7,.92),M('ice'),.12,(0,rad(6),0)); box('is',(.36,-.36,.02),(.16,.04,.10),M('wk'),.02)
    face('a',-.55,-.58,-.26,.135); face('b',.58,-.36,-.14,.15)
def same():
    for s in(-1,1):
        sdf('d%d'%s,lambda x,y,z,s=s: smin(smin(L((x-s*.52)/1.0,y,(z+.42)/.80)*.9-.42,L(x-s*.52-.02,y,z-.26)-.34,.10),cap(x,y,z,(s*.52-.34,0,-.34),(s*.52-.56,0,-.06),.13,.04),.10),(-1.3,-.7,-1.0),(1.2,.7,.8),.016,M('yl'))
        cyl('k%d'%s,(s*.52+.12,-.40,.20),.10,.26,M('tank' if 'tank' in CL.EXTRA else 'lab'),(rad(78),0,0),bev=.02,r2=.05); ball('kk%d'%s,(s*.52+.06,-.42,.16),(.19,.12,.06),M('lab')); eye('e%d'%s,s*.52-.10,-.33,.36,.125); eye('g%d'%s,s*.52+.20,-.31,.36,.125); torus('nk%d'%s,(s*.52,0,.0),.27,.05,M('tblue')) 
def nest():
    torus('n',(0,0,-.52),.74,.27,M('nest')); torus('n2',(0,0,-.34),.80,.16,M('nest')); [tube('tw%d'%i,[(-.95+i*.32,-.72+abs(i-2.5)*.10,-.44),(-.80+i*.32,-.86+abs(i-2.5)*.10,-.60),(-.62+i*.32,-.74+abs(i-2.5)*.10,-.78)],.05,M('ink' if i%2 else 'wood')) for i in range(6)]
    for i,(x,y,z) in enumerate(((-.46,0,-.04),(.46,0,-.04),(0,-.18,.0))): ball('e%d'%i,(x,y,z),(.30,.28,.40),M('egg')); [ball('s%d%d'%(i,k),(x+a,y-.26,z+b),(.04,.03,.04),M('cover')) for k,(a,b) in enumerate(((-.1,.16),(.12,.06),(.0,.26)))]
    ball('e9',(0,0,.80),(.28,.26,.36),M('egg')); [ball('s9%d'%k,(a,-.25,.80+b),(.04,.03,.04),M('cover')) for k,(a,b) in enumerate(((-.1,.12),(.12,.02),(0,.22)))]
    for s in(-1,1): tube('v%d'%s,[(s*.46,-.1,.98),(s*.50,-.1,.80),(s*.46,-.1,.62)],.035,M('tred'))
def links():
    def lk(n,x,z,m,r): o=sdf(n,lambda a,b_,c_: np.hypot(np.maximum(np.hypot(np.maximum(abs(a)-.26,0),c_)-.38,-9)*1.0,b_)-.135,(-.95,-.3,-.7),(.95,.3,.7),.014,M(m)); o.matrix_local=Matrix.Translation((x,0,z))@r
    R1=Euler((rad(18),rad(32),0)).to_matrix().to_4x4(); R2=Euler((rad(-18),rad(32),0)).to_matrix().to_4x4(); lk('l1',-.42,.28,'steelL',R1); lk('l2',.42,-.28,'brassL',R2)
def mag(): lensy(Matrix.Translation((.38,0,-.52))@Euler((0,rad(-38),0)).to_matrix().to_4x4()@Matrix.Scale(1.12,4))
def book():
    box('c',(0,0,0),(1.40,.24,1.75),M('cover'),.08); box('p',(.06,-.10,0),(1.24,.10,1.60),M('paper'),.04); box('c2',(0,-.17,0),(1.40,.08,1.75),M('cover'),.06); box('lb',(.06,-.23,.34),(.86,.04,.42),M('paper'),.03)
    for i in range(6): torus('r%d'%i,(-.68,-.06,.66-i*.265),.10,.035,M('steel'),(0,0,0))
    ob=[torus('mr',(.10,-.27,-.32),.24,.055,M('brass'),F90),cyl('ml',(.10,-.26,-.32),.22,.03,M('lens'),F90,bev=.005),tube('mh',[(.27,-.28,-.49),(.36,-.28,-.58),(.45,-.28,-.67)],.06,M('wood'))]; box('l1',(.06,-.26,.42),(.58,.02,.06),M('ink'),.005); box('l2',(.06,-.26,.28),(.40,.02,.06),M('ink'),.005)
def star2(): starbadge(Matrix.Scale(1.28,4))
CW=dict(mix=mix,fits=fits,opp=opp,same=same,nest=nest,links=links,mag=mag,book=book,star=star2)
if __name__=='__main__':
    for n,f in CW.items():
        if 'icons' in want or n in want: CL.render('q-'+n,scene(f),dict(yaw=0,scale=2.65),900,.9 if n in('opp','same') else 1.15)
    if 'carry' in want: CL.render('q-carry',scene(carry),dict(yaw=0,cx=0,cz=.42,scale=4.7),1500,.80)
    if 'det' in want:
        for p in('ready','cheer'): CL.render('q-det-'+p,scene(detective(p)),dict(yaw=9 if p=='ready' else 4,cx=-.28 if p=='ready' else .06,cz=.18,scale=5.8),1700,1.0,halftone=True)
    if 'giz' in want: CL.render('q-giz',scene(gizdet),dict(yaw=-8,cx=.14,cz=.24,scale=5.4),1700,1.0,halftone=True)
