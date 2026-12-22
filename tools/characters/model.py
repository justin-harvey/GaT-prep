"""The two characters as geometry and materials, built in Blender from code."""
import bpy, sys, math, numpy as np
from skimage.measure import marching_cubes
from mathutils import Vector, Euler, Matrix
rad=math.radians
def lin(h,a=1):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return [*(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c),a]
MID={}
def mat(name,col,rough=.4,sss=0,coat=0,metal=0,emit=0,bump=0,bscale=30,attr=None,trans=0,sheen=0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m=bpy.data.materials.new(name); m.use_nodes=True
    MID[name]=len(MID)+1; m.pass_index=MID[name]
    nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    def s(k,v):
        if k in b.inputs: b.inputs[k].default_value=v
    s('Base Color',lin(col)); s('Roughness',rough); s('Metallic',metal)
    s('Subsurface Weight',sss); s('Subsurface Radius',(.25,.12,.05)); s('Subsurface Scale',.35)
    s('Coat Weight',coat); s('Coat Roughness',.06); s('Transmission Weight',trans); s('Sheen Weight',sheen)
    if emit: s('Emission Color',lin(col)); s('Emission Strength',emit)
    if attr:
        a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name=attr
        nt.links.new(a.outputs['Color'],b.inputs['Base Color'])
    if bump:
        t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bscale; t.inputs['Detail'].default_value=5
        co=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(co.outputs['Object'],t.inputs['Vector'])
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02
        nt.links.new(t.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    return m
ROOT=None; OID=[0]
def add(o,m,pid=None):
    if m: o.data.materials.append(m)
    o.parent=ROOT; OID[0]+=1; o.pass_index=pid or OID[0]; return o
def frompy(name,v,f,m,smooth=True,col=None):
    me=bpy.data.meshes.new(name); me.from_pydata(np.asarray(v).tolist(),[],(f.tolist() if isinstance(f,np.ndarray) else [list(q) for q in f])); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if col is not None:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.asarray(col,dtype=np.float32).ravel())
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return add(o,m)
# ---- sdf helpers (numpy)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def L(*a): return np.sqrt(sum(x*x for x in a))
def rbox(x,y,z,bx,by,bz,r):
    qx,qy,qz=abs(x)-bx+r,abs(y)-by+r,abs(z)-bz+r
    return L(np.maximum(qx,0),np.maximum(qy,0),np.maximum(qz,0))+np.minimum(np.maximum(qx,np.maximum(qy,qz)),0)-r
def cap(x,y,z,a,b,r,r2=None):
    a,b=np.array(a,float),np.array(b,float); d=b-a
    t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/(d@d),0,1)
    return L(x-a[0]-t*d[0],y-a[1]-t*d[1],z-a[2]-t*d[2])-(r if r2 is None else r+(r2-r)*t)
def slab(x,y,z,bx,by,bz,R,e):   # rounded-rect outline R, edge round e
    qx,qz=abs(x)-bx+R,abs(z)-bz+R
    d=np.hypot(np.maximum(qx,0),np.maximum(qz,0))+np.minimum(np.maximum(qx,qz),0)-R
    w0,w1=d+e,abs(y)-by+e
    return np.minimum(np.maximum(w0,w1),0)+np.hypot(np.maximum(w0,0),np.maximum(w1,0))-e
def sdf(name,f,lo,hi,res,m,colf=None,M=None):
    ax=[np.arange(l,h+res,res,dtype=np.float32) for l,h in zip(lo,hi)]
    X,Y,Z=np.meshgrid(*ax,indexing='ij'); D=f(X,Y,Z)
    v,fc,_,_=marching_cubes(D,0,spacing=(res,)*3); v=v+np.array(lo)
    col=colf(v) if colf else None
    o=frompy(name,v,fc[:,::-1],m,col=col)
    if M is not None: o.matrix_local=M
    return o
def box(name,loc,size,m,bev=.1,rot=(0,0,0),seg=6):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.name=name; o.scale=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='NONE'
    for p in o.data.polygons: p.use_smooth=True
    o.location=loc; o.rotation_euler=rot; return add(o,m)
def cyl(name,loc,r,h,m,rot=(0,0,0),bev=.03,r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=72,radius1=r,radius2=r if r2 is None else r2,depth=h); o=bpy.context.object; o.name=name
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=rad(50)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)<10
    o.location=loc; o.rotation_euler=rot; return add(o,m)
def ball(name,loc,s,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=1); o=bpy.context.object; o.name=name
    o.scale=(s,)*3 if np.isscalar(s) else s
    for p in o.data.polygons: p.use_smooth=True
    o.location=loc; o.rotation_euler=rot; return add(o,m)
def torus(name,loc,R,r,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=72,minor_segments=20); o=bpy.context.object; o.name=name
    for p in o.data.polygons: p.use_smooth=True
    o.location=loc; o.rotation_euler=rot; return add(o,m)
def tube(name,pts,r,m,radii=None,closed=False,fill=False):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.resolution_u=24; c.use_fill_caps=True
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u=closed
    for i,(p,q) in enumerate(zip(s.bezier_points,pts)):
        p.co=q; p.handle_left_type=p.handle_right_type='AUTO'; p.radius=radii[i] if radii else 1
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o); s.use_smooth=True; return add(o,m)
def extr(name,poly,y,d,m,bev=.02):   # polygon in XZ extruded along y
    n=len(poly); v=[(x,y-d/2,z) for x,z in poly]+[(x,y+d/2,z) for x,z in poly]
    f=[list(range(n)),list(range(2*n-1,n-1,-1))]+[[i,i+n,(i+1)%n+n,(i+1)%n] for i in range(n)]
    o=frompy(name,v,f,m,smooth=False)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=rad(60)
    return o
def basis(loc,rx=0,ry=0,rz=0,s=1): return Matrix.Translation(loc)@Euler((rx,ry,rz)).to_matrix().to_4x4()@Matrix.Scale(s,4)

import os
HIP=float(os.environ.get('HIP','165'))
def fist(name,M,m,mirror=1,wl=.3):
    def f(x,y,z):
        x=x*mirror
        d=rbox(x,y-.03,z,.21,.15,.2,.12)
        for i in range(4):
            a=-.155+i*.104; h=[.0,.025,.02,-.015][i]
            d=smin(d,cap(x,y,z,(a,-.115,.085+h),(a,-.17,-.045+h),.066),.018)
        for i in range(4):   # first finger joints wrap over the top, so knuckles read from behind too
            a=-.155+i*.104; h=[.0,.025,.02,-.015][i]
            d=smin(d,cap(x,y,z,(a,.05,.115+h),(a,-.10,.105+h),.066),.018)
            d=smin(d,cap(x,y,z,(a,.150,-.03),(a,.095,.095+h),.052,.074),.016)
        d=smin(d,cap(x,y,z,(.21,-.08,-.12),(-.05,-.215,-.135),.072),.025)
        return smin(d,cap(x,y,z,(0,.02,-.15),(0,.02,-wl),.13),.06)
    return sdf(name,f,(-.36,-.36,-.45),(.36,.3,.36),.012,m,M=M)

def waffle():
    W=mat('waffle','F2B84B',.55,sss=.25,bump=.35,bscale=26,attr='Col')
    BL=mat('blue','0A69EA',.36,coat=.3); GV=mat('glove','E3202F',.34,coat=.4); RED=mat('cape','E02636',.6,sheen=.4,bump=.12,bscale=90)
    SY=mat('syrup','6E2F08',.12,coat=1,sss=.15); BU=mat('butter','FFE270',.35,sss=.4,coat=.2)
    WH=mat('eyewhite','FFFFFF',.2,coat=1); BK=mat('black','0B0B0D',.12,coat=1); IR=mat('iris','6A3A14',.2,coat=1)
    LIMB=mat('limb','E09A34',.55,sss=.2,bump=.2,bscale=26); MO=mat('mouth','5A0F18',.5); TO=mat('tongue','F0606B',.35,sss=.3); GO=mat('gold','FFC928',.25,metal=.35,coat=.5)
    CAPE_IN=RED
    P=.415
    def body0(x,y,z): return slab(x,y,z,.97,.30,1.17,.36,.13)
    def pockets(x,z):
        cx=x-P*(np.floor(x/P)+.5); cz=(z)-P*(np.floor(z/P+.5)); return cx,cz
    def body(x,y,z):
        d=body0(x,y,z); cx,cz=pockets(x,z)
        pk=rbox(cx,abs(y)-.31,cz,.148,.15,.148,.05)
        # flatten the pockets where the smile sits so the face reads clean
        fill=np.exp(-((x/.5)**4+((z+.33)/.27)**4))*(y<0); pk=pk+.13*fill
        lim=np.maximum(abs(x)-.87,abs(z)-1.07); pk=smax(pk,lim,.05)
        return smax(d,-pk,.05)
    def col(v):
        x,y,z=v.T; cx,cz=pockets(x,z); dep=np.clip((.30-abs(y))/.13,0,1)*(np.maximum(abs(x)/.97,abs(z)/1.17)<.95)
        rng=np.sin(x*7+1.3)*np.sin(z*6+.4)*.5+.5
        hi,lo,br=[np.array(lin(c)) for c in('F6BE4E','E08E24','C9721A')]
        edge=np.clip(body0(x,y,z)*0+np.maximum(abs(x)-.72,abs(z)-.92)/.3,0,1)
        t=(dep*.85)[:,None]; c=hi*(1-t)+lo*t; e=(edge*.55+rng*.14)[:,None]; c=c*(1-e)+br*e; c[:,3]=1; return c
    sdf('body',body,(-1.05,-.4,-1.25),(1.05,.4,1.25),.0125,W,col)
    # syrup hair
    drips=[(-.78,.52,.10),(-.50,.86,.075),(-.22,.90,.09),(.16,.90,.07),(.40,.89,.09),(.80,.40,.105)]
    def syr(x,y,z):
        o=body0(x,y,z)-.05
        cut=(1.03+.05*np.sin(x*8+.7))-z
        d=smax(o,cut,.09)
        for a,b,r in drips:
            for s in(-1,1):
                d=smin(d,cap(x,y,z,(a,s*.30,1.0),(a+.01,s*.325,b),r*.85,r),.07)
        d=smin(d,cap(x,y,z,(.98,0,.95),(1.0,0,.60),.07,.085),.07); d=smin(d,cap(x,y,z,(-.98,0,.95),(-1.0,0,.6),.07,.085),.07)
        d=smin(d,L(x*.72,y*1.5,(z-1.17)*2.0)-.40,.12)
        return d
    sdf('syrup',syr,(-1.15,-.55,.1),(1.15,.55,1.6),.014,SY)
    def but(x,y,z): return smin(rbox(x,y,z,.25,.22,.11,.05),L(x*.8,y*.9,(z+.12)*2.6)-.30,.05)
    sdf('butter',but,(-.5,-.45,-.3),(.5,.45,.25),.012,BU,M=basis((-.02,-.03,1.47),rad(9),rad(-7),rad(24)))
    # mask
    ex=.355; ez=.275
    def mask(x,y,z):
        o=body0(x,y,z)-.065
        zc=.27; top=.255+.07*np.clip(abs(x)/.6,0,1)**2; bot=.245-.10*np.exp(-(x/.12)**2)
        band=np.maximum(z-zc-top,-(z-zc)-bot)
        d=smax(o,band,.05); d=smax(d,-(body0(x,y,z)+.02),.02)
        for s in(-1,1):
            h=np.where(y<0,(np.hypot((x-s*ex)/1.02,(z-ez))-.232),1.); d=smax(d,-h,.03)
        return d
    sdf('mask',mask,(-1.15,-.5,-.1),(1.15,.5,.75),.0125,BL)
    for i,s in enumerate((-1,1)):
        ball('eye%d'%i,(s*ex,-.27,ez),(.245,.15,.24),WH)
        lx=s*ex+.045; ball('iris%d'%i,(lx,-.385,ez-.005),(.142,.05,.15),IR); ball('pupil%d'%i,(lx+.005,-.412,ez-.005),(.098,.034,.105),BK)
        ball('glint%d'%i,(lx-.05,-.447,ez+.062),(.036,.012,.036),mat('glint','FFFFFF',.3,emit=1.2))
        ball('glintb%d'%i,(lx+.045,-.443,ez-.06),(.017,.008,.017),mat('glint','FFFFFF',.3,emit=1.2))
        tube('brow%d'%i,[(s*.62,-.385,.575),(s*.39,-.395,.690),(s*.17,-.385,.640)],.050,SY,[.6,1.1,.8])
    # mouth
    t=np.linspace(0,1,40); mx=.40; my=-.17
    top=[(-mx+2*mx*a,my-.05*math.sin(math.pi*a)) for a in t]; bot=[(mx-2*mx*a,my-.05*math.sin(math.pi*a)-.33*math.sin(math.pi*a)**.75) for a in t[1:-1]]
    sh=top+bot; extr('mouth',sh,-.325,.05,MO,bev=0)
    def clip(p,f): return [q for q in p if f(q)]
    teeth=[(x*.93,z-.012) for x,z in top]+[(x*.93,z-.105+.0*x) for x,z in top[::-1]]
    teeth=[(x,max(z,my-.05*math.sin(math.pi*(x+mx)/(2*mx))-.33*max(math.sin(math.pi*(x+mx)/(2*mx)),0)**.75+.012)) for x,z in teeth]
    extr('teeth',teeth,-.35,.03,WH,bev=.008)
    ball('tongue',(.0,-.338,my-.275),(.17,.026,.075),TO)
    tube('lip',[(x,-.345,z) for x,z in sh[::3]],.028,mat('lip','B8651A',.5,sss=.2),closed=True)
    for s in(-1,1): ball('cheek%d'%s,(s*.60,-.30,-.18),(.12,.03,.085),mat('cheek','F58A4B',.6,sss=.3))
    # arms
    tube('armL',[(-.88,.0,-.12),(-1.22,-.04,-.12),(-1.42,-.10,.18),(-1.44,-.14,.62)],.105,LIMB)
    fist('fistL',basis((-1.45,-.15,1.02),0,rad(-6),rad(8),1.25),GV,1)
    tube('cuffL',[(-1.440,-.14,.60),(-1.447,-.145,.74)],.2,GV,[1.0,.80]); torus('cL',(-1.44,-.14,.60),.185,.042,GO,(rad(0),rad(-4),0))
    R=basis((1.02,-.30,-.80),0,rad(-118),0,1.12)@Matrix.Rotation(rad(HIP),4,'Z'); fist('fistR',R,GV,-1,.20)
    w=R@Vector((0,.02,-.27)); w2=R@Vector((0,.02,-.42))
    tube('armR',[(.88,.0,-.10),(1.22,-.03,-.13),(1.44,-.12,-.34),tuple(w2),tuple(w)],.105,LIMB)
    o=torus('cR',(0,0,0),.165,.040,GO); o.matrix_local=R@Matrix.Translation((0,.02,-.285))
    # legs
    for s in(-1,1):
        tube('leg%d'%s,[(s*.40,0,-1.05),(s*.44,-.02,-1.35),(s*.46,-.02,-1.58)],.115,LIMB)
        def boot(x,y,z):
            d=cap(x,y,z,(0,0,.36),(0,0,0),.165,.185); d=smin(d,L(x/1.0,(y+.16)/1.5,(z+.01)/.86)*.9-.215,.1); return smax(d,-(z+.12),.04)
        M=basis((s*.47,-.02,-1.84),0,0,rad(s*16),1.0)
        sdf('boot%d'%s,boot,(-.36,-.62,-.2),(.36,.34,.6),.013,BL,M=M)
        c=cyl('sole%d'%s,(0,0,0),.235,.09,mat('white','F7F4EC',.5),bev=.03); c.matrix_local=M@Matrix.Translation((0,-.135,-.135))@Matrix.Diagonal((.98,1.5,1,1))
        c=torus('bcuff%d'%s,(0,0,0),.175,.05,GO); c.matrix_local=M@Matrix.Translation((0,0,.42))
    # cape, blowing to the viewer's right
    nu,nv=140,90; V=[];F=[]
    for j in range(nv):
        v=j/(nv-1)
        for i in range(nu):
            u=2*i/(nu-1)-1
            wd=.98+.70*v**.75; x=u*wd+.46*v**1.6
            fold=math.sin(u*8.5+1.2*v+.4)*.13*v**.8+math.sin(u*3.7-2*v)*.10*v
            y=.33+.10*(1-abs(u))+.62*v**1.3+fold
            z=.62-2.22*v-.10*math.cos(u*2.2)*v+.30*v**2*max(u,0)**2+.05*math.sin(u*8.5+1.6)*v**3
            V.append((x,y,z))
    for j in range(nv-1):
        for i in range(nu-1): a=j*nu+i; F.append((a,a+1,a+nu+1,a+nu))
    c=frompy('cape',V,F,RED); s=c.modifiers.new('s','SOLIDIFY'); s.thickness=.045; 

def gizmo():
    ST=mat('steel','AFBED6',.32,metal=.25,coat=.5); BL=mat('blue','0A69EA',.28,coat=.6); RED=mat('red','E02636',.28,coat=.7)
    GL=mat('glass','0D1A28',.08,coat=1); DK=mat('dark','22262E',.45); RU=mat('rubber','191B20',.75); CY=mat('cyan','3FE9F0',.3,emit=.95)
    YE=mat('glowy','FFD21F',.3,emit=.55,coat=.6); GR=mat('green','1FC46A',.3,emit=.45,coat=.8); RB=mat('redb','FF3040',.3,emit=.4,coat=.8); GO=mat('gold','FFC928',.25,metal=.35,coat=.5); ST2=mat('steel2','7D8DA8',.35,metal=.5)
    hz=.72
    box('head',(0,0,hz),(1.86,1.16,1.38),ST,.30,seg=10)
    box('bezel',(0,-.52,hz-.0),(1.52,.24,1.06),ST2,.115,seg=8)
    box('screen',(0,-.555,hz),(1.40,.24,.94),GL,.115,seg=8)
    def flat(name,poly,m,y=-.688): return extr(name,poly,y,.02,m,bev=0)
    t=np.linspace(0,2*np.pi,48,endpoint=False)
    for s in(-1,1): ball('eye%d'%s,(s*.33,-.676,hz+.10),(.155,.016,.185),CY); ball('eg%d'%s,(s*.33-.05,-.694,hz+.165),(.042,.006,.05),mat('glint','FFFFFF',.3,emit=1.2))
    tube('smile',[(-.20,-.683,hz-.19),(-.11,-.683,hz-.262),(0,-.683,hz-.285),(.11,-.683,hz-.262),(.20,-.683,hz-.19)],.030,CY)
    for s in(-1,1): 
        for sz in(-1,1): cyl('scr%d%d'%(s,sz),(s*.80,-.53,hz+sz*.55),.045,.05,ST2,(rad(90),0,0),bev=.012)
        cyl('ear%d'%s,(s*1.0,0,hz),.30,.20,RED,(0,rad(90),0),bev=.06); cyl('earb%d'%s,(s*1.12,0,hz),.18,.10,GO,(0,rad(90),0),bev=.03)
    cyl('antb',(0,0,hz+.72),.17,.12,RED,bev=.04)
    n=60; tube('spring',[(.075*math.cos(i*.9),.075*math.sin(i*.9),hz+.78+.40*i/n) for i in range(n)],.022,ST2)
    ball('bulb',(0,0,hz+1.32),.185,YE)
    for i in range(3): torus('neck%d'%i,(0,0,-.04-.085*i),.26,.06,DK)
    box('torso',(0,0,-.72),(1.42,.98,1.02),BL,.24,seg=10)
    box('panel',(0,-.47,-.66),(1.02,.10,.44),ST,.045); 
    for i,(x,m) in enumerate(((-.31,YE),(0,GR),(.31,RB))): cyl('br%d'%i,(x,-.525,-.66),.125,.05,DK,(rad(90),0,0),bev=.015); ball('btn%d'%i,(x,-.545,-.66),(.092,.055,.092),m)
    for i in range(4): box('vent%d'%i,(-.21+i*.14,-.488,-1.02),(.075,.03,.12),DK,.012)
    # arms: ribbed hose + claw
    def arm(s,pts,ang):
        cyl('sh%d'%s,(s*.76,0,-.52),.19,.16,ST,(0,rad(90),0),bev=.05)
        c=tube('hose%d'%s,pts,.085,DK)
        # ribs along a sampled bezier
        me=bpy.data.curves.new('tmp','CURVE'); me.dimensions='3D'; sp=me.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1); sp.resolution_u=12
        for p,q in zip(sp.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
        ob=bpy.data.objects.new('tmp',me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.update()
        P=[v.co.copy() for v in ob.to_mesh().vertices]; bpy.data.objects.remove(ob)
        for k in range(1,len(P)-2,3):
            d=(P[k+1]-P[k-1]).normalized(); o=torus('rib%d_%d'%(s,k),P[k],.085,.032,DK); o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector((0,0,1)).rotation_difference(d)
        e=Vector(pts[-1]); M=Matrix.Translation(e)@Euler((0,rad(ang),0)).to_matrix().to_4x4()
        o=cyl('wr%d'%s,(0,0,0),.165,.2,ST,bev=.04); o.matrix_local=M@Matrix.Translation((0,0,.05))
        o=torus('wrr%d'%s,(0,0,0),.165,.035,RED); o.matrix_local=M@Matrix.Translation((0,0,.0))
        a=np.linspace(rad(-235),rad(55),13); R=.20
        for g,(a0,a1) in enumerate(((125,262),(278,415))):
            a=np.radians(np.linspace(a0,a1,8)); o=tube('claw%d%d'%(s,g),[(R*math.cos(q),0,.36+R*math.sin(q)) for q in a],.078,ST2,[.62]+[1.0]*6+[1.0] if g==0 else [1.0]*7+[.62]); o.matrix_local=M
    arm(-1,[(-.80,0,-.52),(-1.12,-.05,-.62),(-1.38,-.12,-.36),(-1.46,-.18,.02)],-10)
    arm(1,[(.80,0,-.52),(1.10,-.05,-.72),(1.42,-.12,-.66),(1.60,-.2,-.38)],24)
    # wheels
    box('axle',(0,0,-1.36),(1.0,.5,.30),DK,.1)
    for s in(-1,1):
        cyl('wheel%d'%s,(s*.50,-.06,-1.60),.40,.34,RU,(0,rad(90),0),bev=.09)
        for k in range(18):
            a=k/18*2*math.pi; box('tr%d_%d'%(s,k),(s*.50,-.06+.392*math.cos(a),-1.60+.392*math.sin(a)),(.30,.075,.05),RU,.016,(a-math.pi/2,0,0),seg=2)
        cyl('hub%d'%s,(s*.70,-.06,-1.60),.23,.06,ST,(0,rad(90),0),bev=.02); cyl('hubc%d'%s,(s*.735,-.06,-1.60),.09,.06,GO,(0,rad(90),0),bev=.02)
        # guard
        a=np.radians(np.linspace(12,168,25)); 
        ou=[(.535*math.cos(q),.535*math.sin(q)) for q in a]; inn=[(.455*math.cos(q),.455*math.sin(q)) for q in a[::-1]]
        o=extr('fend%d'%s,ou+inn,0,.42,BL,bev=.03); o.matrix_local=basis((s*.50,-.06,-1.60),0,0,rad(90))
        for p in o.data.polygons: p.use_smooth=True

def build(which,yaw):
    global ROOT
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ROOT=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(ROOT)
    (waffle if which=='waffle' else gizmo)()
    ROOT.rotation_euler=(0,0,rad(yaw)); return bpy.context.scene
def light(name,typ,loc,target,e,size=1,col=(1,1,1)):
    l=bpy.data.lights.new(name,typ); l.energy=e; l.color=col
    if typ=='AREA': l.size=size
    if typ=='SUN': l.angle=size
    o=bpy.data.objects.new(name,l); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def camera(sc,w,h,cx,cz,scale,elev=4):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); sc.camera=o
    c.lens=70; c.sensor_width=36; c.sensor_fit='VERTICAL'; c.sensor_height=36
    d=scale*70/36; e=rad(elev); o.location=(cx,-d*math.cos(e),cz+d*math.sin(e))
    o.rotation_euler=(Vector((cx,0,cz))-o.location).to_track_quat('-Z','Y').to_euler()
    sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.film_transparent=True
CAM={'waffle':dict(yaw=9,cx=.10,cz=.08,scale=4.95),'gizmo':dict(yaw=-13,cx=.06,cz=.08,scale=4.95)}
