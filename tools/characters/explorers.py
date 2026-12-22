"""The heroes in explorer gear, for Earth Layers Lab. Adds hats, tools and new arms to the models in model.py, then
renders them with render.py and, for toon, inks them with toon.py. The models themselves are not changed.
  python3 explorers.py waffle|gizmo ready|cheer pbr|toon HEIGHT SAMPLES
The game's pictures (run in a build folder; writes earth-lab/heroes/*.png):
  for c in waffle gizmo; do for p in ready cheer; do python3 $T/explorers.py $c $p toon 2200 24; done; done"""
import os,sys,runpy
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
which,pose,mode,H,spp=sys.argv[1:6]
import bpy, model, numpy as np
from model import *
from mathutils import Matrix, Vector, Euler
obj=lambda n: bpy.data.objects[n]
def drop(*names):
    for n in names: bpy.data.objects.remove(obj(n))
def turn(names,pivot,deg):   # swing parts around a joint, as seen from the front
    P=Matrix.Translation(pivot); R=P@Euler((0,rad(deg),0)).to_matrix().to_4x4()@P.inverted()
    for n in names: o=obj(n); bpy.context.view_layer.update(); o.matrix_local=R@o.matrix_local
def hat(rx,ry,h,z,m,name='hat'):
    """a hard hat: ridged dome and a brim that sticks out further in front"""
    def dome(x,y,q):
        k=np.sqrt((x/rx)**2+(y/ry)**2+(np.maximum(q-z,0)/h)**2); d=(k-1)*min(rx,ry,h)*1.0
        for c,w in((0,.10),(-.40*rx,.055),(.40*rx,.055)):
            d=smin(d,np.maximum(abs(x-c)-w,d-.055),.03)
        return smax(d,-(q-z),.03)
    def brim(x,y,q):
        fy=np.where(y<0,ry+.34,ry+.10); k=np.sqrt((x/(rx+.10))**2+(y/fy)**2)
        droop=.09*np.clip(-y-ry*.3,0,2)
        return smax((k-1)*ry,abs(q-z-.01+droop)-.055,.05)
    return sdf(name,lambda x,y,q: smin(dome(x,y,q),brim(x,y,q),.05),(-rx-.25,-ry-.5,z-.28),(rx+.25,ry+.25,z+h+.2),.016,m)
def lamp(y,z,s=1):
    a=(rad(90),0,0); cyl('lampbase',(0,y+.05,z),.25*s,.16,mat('dark','22262E',.45),a,bev=.04)
    cyl('lampring',(0,y-.05,z),.235*s,.14,mat('steel','AFBED6',.32,metal=.25,coat=.5),a,bev=.04); cyl('lampglass',(0,y-.13,z),.17*s,.05,mat('glowy','FFD21F',.3,emit=.55,coat=.6),a,bev=.02)
def hammer(M):
    WO=mat('wood','B0713A',.5,bump=.1); TO_=mat('tool','8D9DB8',.3,metal=.5,coat=.3)
    o=cyl('handle',(0,0,0),.075,1.62,WO,bev=.03); o.matrix_local=M@Matrix.Translation((0,0,.46))
    o=cyl('grip',(0,0,0),.092,.26,mat('leather','7A4A26',.5),bev=.03); o.matrix_local=M@Matrix.Translation((0,0,-.30))
    def head(x,y,q):
        d=rbox(x+.12,y,q,.29,.12,.125,.05)
        t=np.clip((x-.08)/.62,0,1); return smin(d,np.maximum(np.maximum(abs(q+.20*t*t)-(.115-.085*t),abs(y)-(.10-.05*t)),np.maximum(-x+.05,x-.72))*.9-.012,.04)
    o=sdf('hammerhead',head,(-.5,-.2,-.45),(.85,.2,.2),.013,TO_); o.matrix_local=M@Matrix.Translation((0,0,1.24))
def ammonite(M):
    """a ribbed spiral shell; every turn is 1.75 times wider than the one inside it"""
    FO=mat('fossil','DDB07A',.55,bump=.15); LI=mat('ribline','6A3F1E',.6); b=math.log(1.75)/(2*math.pi); T=2*math.pi*2.55; R0=.50; n=170
    c=lambda t: R0*math.exp(b*(t-T))
    P=lambda t,k=0: (c(t)*(1+.27*k)*math.cos(t+1.15),-.27*c(t)*math.sqrt(max(0,1-k*k)),c(t)*(1+.27*k)*math.sin(t+1.15))
    t_=[T*i/(n-1) for i in range(n)]
    o=tube('ammonite',[(c(t)*math.cos(t+1.15),0,c(t)*math.sin(t+1.15)) for t in t_],1,FO,[c(t)*.285 for t in t_]); o.matrix_local=M
    o=ball('ammcore',(0,0,0),(.15,.06,.15),FO); o.matrix_local=M@Matrix.Diagonal((.15,.06,.15,1))
    for k in range(13):
        t=T-.42-k*.44; o=tube('amrib%d'%k,[P(t-.10*q*q,q) for q in(-.35,.1,.5,.86)],.010,LI); o.matrix_local=M
def waffle_gear():
    GV=mat('glove','E3202F',.34,coat=.4); GO=mat('gold','FFC928',.25,metal=.35,coat=.5); LIMB=bpy.data.materials['limb']; LE=mat('leather','7A4A26',.5,bump=.1)
    hat(1.10,.66,.72,.91,mat('hat','FFB800',.28,coat=.7)); lamp(-.76,1.17,.92)
    # his syrup and butter sit on top of the hat, so he still looks like himself
    def top(x,y,q):
        k=lambda t: (np.sqrt((x/1.10)**2+(y/.66)**2+(np.maximum(q-.91,0)/.72)**2)-1)*.6-t
        a=np.arctan2(y/.66,x/1.10); edge=np.hypot(x/1.10,y/.66)-(.50+.09*np.sin(a*5+.6)+.05*np.sin(a*3+2)); return smax(k(.085),edge*.6,.07)
    sdf('syruptop',top,(-1,-.7,1.2),(1,.7,1.85),.014,bpy.data.materials['syrup'])
    obj('butter').matrix_local=basis((0,-.02,1.86),rad(9),rad(-7),rad(24),1.0)
    # belt, buckle and pouches
    b0=lambda x,y,z: slab(x,y,z,.97,.30,1.17,.36,.13)
    sdf('belt',lambda x,y,z: smax(b0(x,y,z)-.055,abs(z+.80)-.085,.03),(-1.1,-.42,-.95),(1.1,.42,-.65),.0125,LE)
    box('buckle',(0,-.37,-.80),(.27,.06,.23),GO,.03); box('buckleh',(0,-.405,-.80),(.15,.03,.11),LE,.02)
    box('pouch',(-.52,-.42,-.89),(.40,.20,.36),LE,.07); box('flap',(-.52,-.45,-.79),(.42,.20,.17),mat('leather2','9C6436',.5),.06); ball('stud',(-.52,-.565,-.84),.035,GO)
    for s in(-1,1): obj('boot%d'%s).data.materials[0]=LE
    def hold(s):   # an arm out to the side with a hammer; s=-1 is the viewer's left
        a=75; C=Vector((s*1.93,-.20,-.24)); M=basis(C,0,rad(s*a),0,1.18); k='L' if s<0 else 'R'; fist('fist'+k,M,GV,-s)
        w=[M@Vector((0,.02,q)) for q in(-.27,-.36,-.46)]
        tube('arm'+k,[(s*.88,0,-.12),(s*1.04,-.06,-.33),tuple(w[2]),tuple(w[0])],.105,LIMB); o=torus('c'+k,(0,0,0),.165,.042,GO); o.matrix_local=M@Matrix.Translation((0,.02,-.285))
        hammer(basis(C,0,rad(s*9),0)@(Matrix.Identity(4) if s<0 else Matrix.Diagonal((-1,1,1,1))))
    if pose=='ready': drop('armL','fistL','cuffL','cL'); hold(-1)
    else: drop('armR','fistR','cR'); hold(1); ammonite(basis((-1.50,-.16,1.78),0,rad(-20),0,1.0))
def hose(s,pts,ang):   # a new ribbed arm and claw, built like the ones in model.py
    DK,ST,ST2,RED=[bpy.data.materials[k] for k in('dark','steel','steel2','red')]
    tube('xhose%d'%s,pts,.085,DK); c=bpy.data.curves.new('tmp','CURVE'); c.dimensions='3D'; sp=c.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1); sp.resolution_u=12
    for p,q in zip(sp.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    ob=bpy.data.objects.new('tmp',c); bpy.context.collection.objects.link(ob); bpy.context.view_layer.update(); P=[v.co.copy() for v in ob.to_mesh().vertices]; bpy.data.objects.remove(ob)
    for k in range(1,len(P)-2,3):
        o=torus('xrib%d_%d'%(s,k),P[k],.085,.032,DK); o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector((0,0,1)).rotation_difference((P[k+1]-P[k-1]).normalized())
    M=Matrix.Translation(pts[-1])@Euler((0,rad(ang),0)).to_matrix().to_4x4()
    o=cyl('xwr%d'%s,(0,0,0),.165,.2,ST,bev=.04); o.matrix_local=M@Matrix.Translation((0,0,.05)); o=torus('xwrr%d'%s,(0,0,0),.165,.035,RED); o.matrix_local=M
    for g,(a0,a1) in enumerate(((125,262),(278,415))):
        a=np.radians(np.linspace(a0,a1,8)); o=tube('xclaw%d%d'%(s,g),[(.2*math.cos(q),0,.36+.2*math.sin(q)) for q in a],.078,ST2,[.62]+[1.0]*7 if g==0 else [1.0]*7+[.62]); o.matrix_local=M
    return M
def gizmo_gear():
    hat(1.03,.74,.50,1.36,mat('hatg','1FA765',.3,coat=.7)); lamp(-.78,1.56,.92)
    for n in('antb','spring','bulb'): obj(n).location.z+=.44
    RE=mat('bandana','E02636',.6,sheen=.4)
    o=torus('band',(0,0,-.13),.40,.095,RE); o.scale=(1.35,1.05,1)
    sdf('bandtip',lambda x,y,z: smax(np.maximum(abs(x)-.50*(1-np.clip((-z-.12)/.40,0,1)),abs(y+.50+.10*z)-.045),np.maximum(-z-.50,z+.10),.04),(-.6,-.65,-.56),(.6,-.35,0),.012,RE)
    L_=[o.name for o in bpy.data.objects if o.name.startswith(('hose-1','rib-1','wr-1','wrr-1','claw-1'))]; R_=[o.name for o in bpy.data.objects if o.name.startswith(('hose1','rib1','wr1','wrr1','claw1'))]
    M=Matrix.Translation((1.60,-.2,-.38))@Euler((0,rad(24),0)).to_matrix().to_4x4()
    if pose=='cheer':
        drop(*L_,*R_); R_=[]
        hose(-1,[(-.80,0,-.52),(-1.22,-.10,-.52),(-1.62,-.20,-.10),(-1.66,-.25,.42)],-8); M=hose(1,[(.80,0,-.52),(1.22,-.10,-.52),(1.64,-.20,-.12),(1.72,-.25,.34)],13)
    G=M@Matrix.Translation((0,-.05,.40))
    WO=mat('wood','B0713A',.5,bump=.1); ST=mat('steel2','7D8DA8',.35,metal=.5)
    for n,o,T in(('mhandle',cyl('mhandle',(0,0,0),.085,.62,WO,bev=.04),(0,0,.16)),('mcollar',cyl('mcollar',(0,0,0),.105,.12,ST,bev=.03),(0,0,.47)),('mring',torus('mring',(0,0,0),.40,.07,ST),(0,0,.96)),('mlens',cyl('mlens',(0,0,0),.385,.05,mat('lens','CFEFF8',.08,coat=1),bev=.02),(0,0,.96)),('mshine',tube('mshine',[(-.22,0,.02),(-.16,0,.16),(-.02,0,.23)],.030,mat('glint','FFFFFF',.3,emit=1.2)),(0,-.05,.96))):
        o.matrix_local=G@Matrix.Translation(T)@(Euler((rad(90),0,0)).to_matrix().to_4x4() if n in('mring','mlens') else Matrix.Identity(4)); R_.append(n)
    if pose=='ready': turn(R_,(.80,0,-.52),-12)
    if pose=='cheer':
        CY=bpy.data.materials['cyan']; hz=.72
        drop('eye-1','eye1','eg-1','eg1','smile')
        for s in(-1,1): tube('happy%d'%s,[(s*.33-.17,-.683,hz+.02),(s*.33-.09,-.683,hz+.15),(s*.33,-.683,hz+.19),(s*.33+.09,-.683,hz+.15),(s*.33+.17,-.683,hz+.02)],.042,CY)
        t=np.linspace(0,math.pi,20); extr('grin',[(-.24*math.cos(q),hz-.16-.20*math.sin(q)) for q in t],-.688,.02,CY,bev=0)
plain={'waffle':model.waffle,'gizmo':model.gizmo}; gear={'waffle':waffle_gear,'gizmo':gizmo_gear}
def dressed():
    plain[which](); gear[which]()
setattr(model,which,dressed)
model.CAM.update(waffle=dict(yaw=9 if pose=='ready' else 4,cx=-.28 if pose=='ready' else .20,cz=.18,scale=5.7),gizmo=dict(yaw=-13 if pose=='ready' else -6,cx=.30 if pose=='ready' else .16,cz=.26,scale=5.5))
if mode=='pbr' or mode=='toon':
    sys.argv=['render.py',which,mode,H,spp]; runpy.run_path(os.path.join(HERE,'render.py'),run_name='__main__')
if mode=='toon':
    os.replace(f'{which}_toon.exr',f'{which}_P.exr'); import toon
    toon.PAL.update(hat=('FFC928','E08A12','FFF3B0'),hatg=('35C77A','188A50','B8F5D3'),leather=('9C6436','6A3F1E',None),leather2=('B97A45','85522A',None),wood=('C98548','8E5628',None),tool=('B4C2D8','7183A0','FFFFFF'),fossil=('EBC792','B9854E',None),ribline=('8E5F33','8E5F33',None),lens=('D8F4FA','B4E2EE',None),bandana=('F5404E','B31B2C',None))
    toon.toon(which,out=f'{which}-{pose}.png')
    import cv2
    im=cv2.imread(f'{which}-{pose}.png',-1); y,x=np.where(im[...,3]>0); im=im[y.min():y.max()+1,x.min():x.max()+1]; h=384; w=round(im.shape[1]*h/im.shape[0])
    f=im.astype(np.float32); f[...,:3]*=f[...,3:]/255; f=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA); f[...,:3]/=np.maximum(f[...,3:]/255,1e-3)
    from PIL import Image
    d=os.path.join(HERE,'..','..','earth-lab','heroes'); os.makedirs(d,exist_ok=True)
    Image.fromarray(np.clip(f,0,255).astype(np.uint8)[...,[2,1,0,3]]).quantize(128,method=Image.Quantize.FASTOCTREE).save(os.path.join(d,f'{which}-{pose}.png'))
