"""Beat Lab's art: a band. Gizmo on keys, Circuit Lab's robot on drums, Captain Waffle on the decks, in layers so arms and
drums can move on their own; plus speakers and a picture for each sound. Run in a build folder, then put them into index.html:
  python3 $T/beat_lab.py            # everything, or name some: keys drums dj icons, or one icon such as mic
  python3 $T/beat_embed.py"""
import sys,os
want=sys.argv[1:] or ['keys','drums','dj','icons']
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import circuit_lab as CL
from circuit_lab import *
argv,sys.argv=sys.argv,['explorers.py','waffle','ready','none','1','1']; g0,w0=model.gizmo,model.waffle; import explorers; sys.argv=argv; model.gizmo,model.waffle=g0,w0
CL.OUT=os.path.join(os.getcwd(),'beat'); os.makedirs(CL.OUT,exist_ok=True); F90=(rad(90),0,0); TAU=2*math.pi
CL.EXTRA.update(phone=('FF5C8A','C92F60','FFC4D6'),synth=('7C5CFF','5136C9','C9BBFF'),wk=('FFFFFF','C9D2E4',None),bk=('2A2F40','15182200'[:6],None),deck=('3B2F78','261D55','8C7BE0'),skin=('FFF6DF','E3CFA2','FFFFFF'),shell=('F5404E','B31B2C','FFA9A5'),
  shell2=('2F80ED','1A4FB8','A9CDFF'),brass=('FFC928','D98E12','FFF3B0'),vinyl=('2A2F40','151822','6B7390'),lab=('FF9A45','D96A1B',None),cone=('4A5162','2B303C','8D97AE'),box=('4B3A96','30236B','9A88E8'),grn=('2BD07F','179A58','C9FFE2'),yl=('FFD93D','E69A12','FFF6C0'),
  bcy=('5CE1E6','2BA7B5','DFFCFF'),glv=('F5404E','B31B2C','FFA9A5'),gcuf=('FFC928','D98E12','FFF3B0'),mou=('7A1530','5A0E22',None),stick=('E0A868','A9713A','FFE3BD'))
names=lambda *p: (lambda n: n.startswith(p))
def only(build,test):
    def f():
        build()
        for o in list(bpy.data.objects):
            if o.type in('MESH','CURVE') and not test(o.name): bpy.data.objects.remove(o)
        bpy.context.view_layer.update()
    return f
def layers(pre,build,sets,cam,pal={},H=1500,ink=.72):
    rest=lambda n: not any(t(n) for t in sets.values())
    for k,t in dict(body=rest,**sets).items(): CL.render(f'{pre}-{k}',only(build,t),cam,H,ink,pal,halftone=(k=='body' and pre=='dj'))
def clear():
    GIZMO()
    for o in list(bpy.data.objects):
        if o.type in('MESH','CURVE'): bpy.data.objects.remove(o)
def phones(x,z,top,r=.36):
    P=M('phone'); K=M('strap'); tube('hpband',[(-x,0,z+.1),(-x*.93,0,top-.28),(0,0,top),(x*.93,0,top-.28),(x,0,z+.1)],.095,K)
    for s in(-1,1): cyl('hpc%d'%s,(s*(x+.04),-.02,z),r,.24,P,(0,rad(90),0),bev=.07); cyl('hpk%d'%s,(s*(x-.13),-.02,z),r*.92,.14,K,(0,rad(90),0),bev=.04)
# ---------------------------------------------------------------- Gizmo on keys
def synth():
    G=Matrix.Translation((0,-1.18,-.98))@Euler((rad(38),0,0)).to_matrix().to_4x4(); ob=[]
    ob.append(box('kbody',(0,0,0),(2.95,.92,.24),M('synth'),.07)); ob.append(box('kback',(0,.30,.13),(2.75,.24,.10),M('deck'),.03))
    for i in range(12): ob.append(box('kw%d'%i,(-1.265+i*.23,-.16,.15),(.205,.54,.10),M('wk'),.02))
    for i in(0,1,3,4,5,7,8,10): ob.append(box('kb%d'%i,(-1.15+i*.23,-.03,.22),(.125,.30,.09),M('bk'),.015))
    for i,m in enumerate(('phone','yl','grn','bcy')): ob.append(cyl('kn%d'%i,(-1.0+i*.26,.30,.21),.075,.08,M(m),bev=.02))
    ob.append(box('kscr',(.75,.30,.20),(.75,.16,.04),M('bcy'),.02))
    bpy.context.view_layer.update()
    for o in ob: o.matrix_local=G@o.matrix_local
    for s in(-1,1): tube('kleg%d'%s,[(s*.95,-1.05,-1.12),(0,-1.05,-1.62),(-s*.95,-1.05,-2.12)],.07,M('strap'))
def keysband():
    GIZMO()
    for n in [o.name for o in bpy.data.objects if arm('-1')(o.name) or arm('1')(o.name)]:
        if not n.startswith('sh'): bpy.data.objects.remove(obj(n))
    phones(1.13,.68,1.80)
    for s in(-1,1): explorers.hose(s,[(s*.80,0,-.52),(s*1.42,-.45,-.62),(s*1.36,-1.05,-.16),(s*.72,-1.45,-.18)],180+s*8)
    synth()
hs=lambda s:(lambda n: any(n.startswith(k+s) for k in('xhose','xrib','xwr','xwrr','xclaw')))
def do_keys(): layers('keys',keysband,dict(synth=names('kbody','kback','kw','kb','kn','kscr','kleg'),armL=hs('-1'),armR=hs('1')),dict(yaw=0,cx=0,cz=-.16,scale=5.1))
# ---------------------------------------------------------------- the robot on drums
def kick(y=-1.25,z=-1.18,r=.86,m='shell'):
    cyl('dkshell',(0,y+.18,z),r,.62,M(m),F90,bev=.05); torus('dkrim',(0,y-.14,z),r-.02,.075,M('brass'),F90); cyl('dkhead',(0,y-.12,z),r-.09,.05,M('skin'),F90,bev=.01)
    extr('dkstar',[((.44 if i%2==0 else .20)*math.sin(i*math.pi/5),z+(.44 if i%2==0 else .20)*math.cos(i*math.pi/5)) for i in range(10)],y-.18,.05,M('synth'),bev=.01)
    for i in range(8): a=(i+.5)/8*TAU; cyl('dkl%d'%i,(r*math.cos(a),y-.12,z+r*math.sin(a)),.055,.14,M('steel'),F90,bev=.02)
def snare(x=1.42,z=-.98):
    G=Matrix.Translation((x,-1.25,z))@Euler((rad(26),rad(-8),0)).to_matrix().to_4x4(); ob=[cyl('dsshell',(0,0,0),.50,.42,M('shell2'),bev=.03),torus('dsr1',(0,0,.20),.50,.055,M('steel')),torus('dsr2',(0,0,-.20),.50,.055,M('steel')),cyl('dshead',(0,0,.20),.47,.05,M('skin'),bev=.01)]
    ob+=[box('dsl%d'%i,(.50*math.cos(a),.50*math.sin(a),0),(.07,.07,.30),M('brass'),.02) for i,a in enumerate(np.linspace(0,TAU,8,endpoint=False))]; bpy.context.view_layer.update()
    for o in ob: o.matrix_local=G@o.matrix_local
    for k,dx in enumerate((-.32,0,.32)): tube('dsleg%d'%k,[(x,-1.2,z-.22),(x+dx*.6,-1.2,z-.65),(x+dx,-1.2,z-1.12)],.045,M('steel'))
def hat(x=-1.50,z=-.62):
    tube('dhst',[(x,-1.2,z+.32),(x,-1.2,z-.6),(x,-1.2,z-1.45)],.045,M('steel'))
    for k,dx in enumerate((-.34,.34)): tube('dhl%d'%k,[(x,-1.2,z-1.05),(x+dx*.6,-1.2,z-1.28),(x+dx,-1.2,z-1.48)],.045,M('steel'))
    for k,(dz,r2,r1) in enumerate(((.07,.12,.62),(-.05,.62,.12))):
        o=cyl('dhc%d'%k,(0,0,0),r1,.12,M('brass'),bev=.01,r2=r2); o.matrix_local=Matrix.Translation((x,-1.25,z+dz))@Euler((rad(24),rad(6),0)).to_matrix().to_4x4()
    ball('dhn',(x,-1.30,z+.20),.08,M('strap'))
def drumband():
    sparky(); phones(1.13,.68,1.66)
    for s in(-1,1):
        C=Vector((1.73,-.35,-.06) if s>0 else (-1.55,-.35,.36)); B=Vector((s*1.20,-1.35,-.44 if s>0 else -.22)); A=C+(C-B)*.45; tube('stick%d'%s,[tuple(A),tuple((A+B)/2),tuple(B)],.055,M('stick')); ball('stip%d'%s,tuple(B),.095,M('stick'))
    kick(); snare(); hat()
st=lambda s:(lambda n: arm(s)(n) and not n.startswith('sh') or n.startswith(('stick'+s,'stip'+s)))
def do_drums(): layers('drums',drumband,dict(armL=st('-1'),armR=st('1'),kick=names('dk'),snare=names('ds'),hat=names('dh')),dict(yaw=0,cx=0,cz=-.12,scale=5.5),dict(SP_PAL,brass=('FFC928','D98E12','FFF3B0')))
# ---------------------------------------------------------------- Captain Waffle on the decks
def djband():
    WAF(); phones(1.10,.42,1.72,r=.34)
    box('ztop',(0,-1.05,-1.02),(3.5,1.0,.16),M('box'),.05); box('zfront',(0,-1.30,-1.62),(3.3,.30,1.08),M('deck'),.06)
    for i in range(9):
        h=(.25,.45,.62,.38,.72,.50,.66,.40,.28)[i]; box('zeq%d'%i,(-1.12+i*.28,-1.47,-2.02+h/2),(.17,.05,h),M(('phone','lab','yl','grn','bcy','synth','phone','lab','yl')[i]),.03)
    for s in(-1,1):
        G=Matrix.Translation((s*1.02,-1.20,-.72))@Euler((rad(52),0,0)).to_matrix().to_4x4(); ob=[cyl('zp%d'%s,(0,0,0),.60,.10,M('steel'),bev=.03),cyl('zv%d'%s,(0,0,.07),.53,.05,M('vinyl'),bev=.01),torus('zg%d'%s,(0,0,.095),.38,.012,M('cone')),cyl('zl%d'%s,(0,0,.10),.19,.03,M('phone' if s<0 else 'bcy'),bev=.01),cyl('zd%d'%s,(0,0,.12),.05,.03,M('wk'),bev=.01)]
        bpy.context.view_layer.update()
        for o in ob: o.matrix_local=G@o.matrix_local
    o=box('zmix',(0,-1.28,-.80),(.62,.30,.42),M('strap'),.05)
    for i,m in enumerate(('grn','yl','phone')): ball('zk%d'%i,(-.17+i*.17,-1.45,-.72),(.055,.04,.055),M(m)); box('zf%d'%i,(-.17+i*.17,-1.45,-.89),(.03,.04,.14),M('wk'),.01)
WAF=w0
def do_dj(): layers('dj',djband,dict(deck=names('z')),dict(yaw=0,cx=0,cz=-.02,scale=5.2))
# ---------------------------------------------------------------- speakers and sound icons, about 2 units wide
def spk():
    box('b',(0,.2,0),(1.7,.8,3.3),M('box'),.10); box('g',(0,-.20,0),(1.5,.06,3.1),M('deck'),.05); torus('r',(0,-.26,-.62),.62,.09,M('steel'),F90); cyl('t0',(0,-.24,.88),.40,.06,M('steel'),F90,bev=.02); cyl('t1',(0,-.28,.88),.32,.05,M('cone'),F90,bev=.02); ball('t2',(0,-.30,.88),(.15,.08,.15),M('strap'))
    for x in(-.62,.62):
        for z in(-1.42,1.42): ball('s%.0f%.0f'%(x*9,z*9),(x,-.24,z),(.06,.04,.06),M('steel'))
def woof(): cyl('c',(0,0,0),.86,.12,M('cone'),F90,bev=.05); torus('k',(0,-.07,0),.74,.07,M('strap'),F90); torus('k2',(0,-.10,0),.44,.03,M('strap'),F90); ball('d',(0,-.12,0),(.30,.14,.30),M('steel'))
def tilt(ob,deg):
    bpy.context.view_layer.update(); R=Euler((0,rad(deg),0)).to_matrix().to_4x4()
    for o in ob: o.matrix_local=R@o.matrix_local
def mic(): tilt([cyl('h',(0,0,-.45),.20,1.15,M('strap'),bev=.05,r2=.30),cyl('rg',(0,0,.17),.36,.16,M('brass'),bev=.04),ball('b',(0,0,.55),(.46,.46,.48),M('steel')),torus('w1',(0,0,.55),.46,.03,M('cone')),torus('w2',(0,0,.55),.46,.03,M('cone'),(rad(90),0,0)),box('sw',(0,-.28,-.35),(.10,.06,.24),M('phone'),.02)],32)
def clap():
    for s in(-1,1):
        def hand(x,y,z,s=s):
            x=x*s; d=rbox(x,y,z+.18,.26,.15,.30,.13)
            for i in range(4): a=-.195+i*.13; d=smin(d,cap(x,y,z,(a,0,.05),(a*1.25,0,.62+[-.06,.03,.04,-.08][i]),.080),.025)
            return smin(d,cap(x,y,z,(.20,-.05,-.20),(.46,-.10,.12),.085),.04)
        G=Matrix.Translation((s*-.34,-.12*s,-.12))@Euler((0,rad(s*16),rad(s*-38))).to_matrix().to_4x4(); o=sdf('hd%d'%s,hand,(-.7,-.4,-.7),(.7,.4,.9),.014,M('glv')); o.matrix_local=G; c=cyl('cf%d'%s,(0,0,0),.24,.16,M('gcuf'),bev=.04); c.matrix_local=G@Matrix.Translation((0,0,-.60))
    for i,(x,z,x2,z2) in enumerate(((0,.78,0,1.05),(-.42,.70,-.60,.92),(.42,.70,.60,.92))): tube('ln%d'%i,[(x,-.2,z),((x+x2)/2,-.2,(z+z2)/2),(x2,-.2,z2)],.055,M('yl'))
def cowbell():
    ob=[extr('b',[(-.36,.52),(.36,.52),(.72,-.72),(-.72,-.72)],0,.60,M('brass'),bev=.05),box('lip',(0,0,-.72),(1.50,.70,.12),M('brass'),.04),tube('h',[(-.22,0,.52),(-.20,0,.86),(0,0,.94),(.20,0,.86),(.22,0,.52)],.08,M('strap'))]; tilt(ob,12)
def zap(): extr('b',[(.22,1.0),(-.62,-.12),(-.10,-.12),(-.30,-1.0),(.64,.20),(.10,.20)],0,.22,M('yl'),bev=.04)
def boing():
    tube('s',[(.44*math.cos(t),.44*math.sin(t)*.6,-.80+t*.058) for t in np.linspace(0,TAU*3.5,60)],.085,M('bcy')); box('bs',(0,0,-.92),(1.1,.7,.16),M('synth'),.05); ball('hd',(0,0,.62),(.42,.40,.40),M('grn'))
    for s in(-1,1): ball('e%d'%s,(s*.17,-.36,.72),(.13,.06,.15),M('wk')); ball('p%d'%s,(s*.17,-.42,.72),(.055,.03,.07),M('bk'))
    tube('m',[(-.16,-.40,.50),(0,-.42,.43),(.16,-.40,.50)],.025,M('bk'))
def bongo():
    for s,r in((-1,.50),(1,.42)): cyl('b%d'%s,(s*.50,0,-.12),r*.80,1.0,M('wood'),bev=.03,r2=r); torus('r%d'%s,(s*.50,0,.38),r,.06,M('steel')); o=ball('h%d'%s,(s*.50,0,.40),(r,r,.08),M('skin')); torus('r2%d'%s,(s*.50,0,-.10),r*.93,.035,M('strap'))
    box('j',(.03,-.1,-.05),(.3,.3,.3),M('shell'),.05)
def rbass():
    for i,(r,m) in enumerate(((.92,'shell2'),(.66,'bcy'),(.40,'shell2'))): cyl('c%d'%i,(0,.1-.06*i,0),r,.14,M(m),F90,bev=.04)
    extr('a',[(-.34,0),(.06,.30),(.06,.11),(.34,.11),(.34,-.11),(.06,-.11),(.06,-.30)],-.12,.10,M('wk'),bev=.02)
def burst(m,r=1.0,n=11,y=0): extr('bs',[((r if i%2==0 else r*.66)*math.sin(i*math.pi/n),(r if i%2==0 else r*.66)*math.cos(i*math.pi/n)) for i in range(2*n)],y,.16,M(m),bev=.03)
def screech():
    burst('yl')
    for s in(-1,1): tube('e%d'%s,[(s*.36,-.12,.34),(s*.16,-.12,.20),(s*.38,-.12,.10)],.05,M('bk'))
    ball('m',(0,-.10,-.24),(.24,.05,.28),M('mou')); ball('t',(0,-.14,-.38),(.14,.03,.09),M('phone'))
def hkick(): burst('lab',1.0,9,.6); kick(y=-.2,z=0,r=.52,m='bk')
def horn():
    cyl('c',(.34,0,-.45),.32,.95,M('wk'),bev=.06); cyl('b',(.34,0,-.52),.33,.30,M('shell'),bev=.01); cyl('n',(.34,0,.12),.12,.22,M('steel'),bev=.02); cyl('h',(-.22,0,.42),.62,1.15,M('shell'),(0,rad(90),0),bev=.02,r2=.12); torus('hr',(-.78,0,.42),.60,.07,M('shell'),(0,rad(90),0)); 
def star(): extr('s',[((.98 if i%2==0 else .46)*math.sin(i*math.pi/5),(.98 if i%2==0 else .46)*math.cos(i*math.pi/5)) for i in range(10)],0,.30,M('yl'),bev=.07); [ball('e%d'%s,(s*.18,-.19,.08),(.06,.03,.10),M('bk')) for s in(-1,1)]; tube('m',[(-.16,-.19,-.12),(0,-.19,-.22),(.16,-.19,-.12)],.035,M('bk'))
ICONS=dict(spk=spk,woof=woof,mic=mic,clap=clap,cowbell=cowbell,zap=zap,boing=boing,bongo=bongo,rbass=rbass,screech=screech,hkick=hkick,horn=horn,star=star)
def scene(f): return lambda: (clear(),f())
if __name__=='__main__':
    if 'keys' in want: do_keys()
    if 'drums' in want: do_drums()
    if 'dj' in want: do_dj()
    for n,f in ICONS.items():
        if 'icons' in want or n in want: CL.render('i-'+n,scene(f),dict(yaw=0,scale=3.7 if n=='spk' else 2.5),900,1.0 if n=='spk' else 1.4)
