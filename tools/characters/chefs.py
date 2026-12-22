"""The heroes as chefs, for Waffle Works. Adds hats and tools to the models in model.py, renders them with render.py
and inks them with toon.py. The models themselves are not changed. Run in a build folder; writes waffle-works/heroes/*.png:
  for c in waffle gizmo; do for p in ready cheer; do python3 $T/chefs.py $c $p 2200 12; done; done"""
import os,sys,runpy
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
which,pose,H,spp=sys.argv[1:5]
import bpy, model, numpy as np
from model import *
obj=lambda n: bpy.data.objects[n]
def drop(*names):
    for n in names: bpy.data.objects.remove(obj(n))
def turn(names,pivot,deg):   # swing parts around a joint, as seen from the front
    P=Matrix.Translation(pivot); R=P@Euler((0,rad(deg),0)).to_matrix().to_4x4()@P.inverted(); bpy.context.view_layer.update()
    for n in names: o=obj(n); o.matrix_local=R@o.matrix_local
def hat(z,s=1,tilt=0):
    """a tall chef's hat: a pleated band under a puffy top"""
    CL=mat('cloth','FBFBF7',.75,sss=.1); M=basis((0,0,z),rad(-4),rad(tilt),0,s)
    puffs=[(.50*math.cos(a),.36*math.sin(a),.78+.05*math.sin(3*a),.34) for a in np.arange(7)/7*2*math.pi+.3]+[(0,0,1.0,.46)]
    def f(x,y,q):
        a=np.arctan2(y/.72,x); r=np.hypot(x,y/.72)
        d=np.maximum((r-(.60+.012*np.cos(a*22)))*.72,abs(q-.28)-.34)-.02
        for px,py,pz,pr in puffs: d=smin(d,L(x-px,y-py,q-pz)-pr,.07)
        return d
    o=sdf('chefhat',f,(-1.05,-.9,-.15),(1.05,.9,1.6),.016,CL); o.matrix_local=M
    o=torus('hatband',(0,0,0),.615,.05,mat('band','E02636',.5)); o.matrix_local=M@Matrix.Translation((0,0,.05))@Matrix.Diagonal((1,.74,1.6,1))
    return M
def spatula(M):
    ST=mat('tool','8D9DB8',.3,metal=.5,coat=.3); WO=mat('wood','B0713A',.5)
    for n,o,T in(('sgrip',cyl('sgrip',(0,0,0),.082,.78,WO,bev=.04),(0,0,-.12)),('srod',cyl('srod',(0,0,0),.045,.62,ST,bev=.01),(0,0,.50))): o.matrix_local=M@Matrix.Translation(T)
    def blade(x,y,q):
        d=slab(x,y,q,.36,.045,.42,.10,.02)
        for k in(-.18,0,.18): d=smax(d,-(np.maximum(abs(x-k)-.045,abs(q)-.26)),.02)
        return d
    o=sdf('blade',blade,(-.45,-.12,-.5),(.45,.12,.5),.012,ST); o.matrix_local=M@Matrix.Translation((0,0,1.18))
def whisk(M):
    ST=mat('tool','8D9DB8',.3,metal=.5,coat=.3); WO=mat('wood','B0713A',.5)
    o=cyl('wgrip',(0,0,0),.09,.62,WO,bev=.04); o.matrix_local=M@Matrix.Translation((0,0,.10)); names=['wgrip']
    for i in range(3):
        a=i*math.pi/3+.2; P=[(r*math.cos(a),r*math.sin(a),z) for r,z in((.04,.40),(.26,.78),(.25,1.08),(0,1.26),(-.25,1.08),(-.26,.78),(-.04,.40))]
        o=tube('wire%d'%i,P,.052,ST); o.matrix_local=M; names.append('wire%d'%i)
    return names
def waffle_gear():
    GO=mat('gold','FFC928',.25,metal=.35,coat=.5); GV=bpy.data.materials['glove']
    M=hat(1.26,1.02,-6); obj('butter').matrix_local=M@Matrix.Translation((0,0,1.50))@Euler((rad(6),rad(6),rad(24))).to_matrix().to_4x4()
    spatula(basis((-1.45,-.17,1.02),0,rad(-10),0,1.05))
    if pose=='cheer':
        drop('armR','fistR','cR')
        tube('armR',[(.88,.0,-.12),(1.22,-.04,-.12),(1.42,-.10,.18),(1.44,-.14,.62)],.105,bpy.data.materials['limb'])
        fist('fistR',basis((1.45,-.15,1.02),0,rad(6),rad(-8),1.25),GV,-1); tube('cuffR',[(1.44,-.14,.60),(1.447,-.145,.74)],.2,GV,[1.0,.80]); torus('cR',(1.44,-.14,.60),.185,.042,GO,(0,rad(4),0))
def gizmo_gear():
    hat(1.36,1.0,5)
    for n in('antb','spring','bulb'): obj(n).location.z+=1.32; obj(n).location.x+=.10
    side=lambda s: [o.name for o in bpy.data.objects if o.name.startswith(tuple(k+s for k in('hose','rib','wr','wrr','claw'))) and ('-' in o.name.split('_')[0])==(s=='-1')]
    Lf,Rt=side('-1'),side('1')
    M=Matrix.Translation((1.60,-.2,-.38))@Euler((0,rad(24),0)).to_matrix().to_4x4(); Rt+=whisk(M@Matrix.Translation((0,-.05,.36)))
    if pose=='ready': turn(Rt,(.80,0,-.52),-10)
    else:
        turn(Lf,(-.80,0,-.52),16); turn(Rt,(.80,0,-.52),-26)
        CY=bpy.data.materials['cyan']; hz=.72; drop('eye-1','eye1','eg-1','eg1','smile')
        for s in(-1,1): tube('happy%d'%s,[(s*.33-.17,-.683,hz+.02),(s*.33-.09,-.683,hz+.15),(s*.33,-.683,hz+.19),(s*.33+.09,-.683,hz+.15),(s*.33+.17,-.683,hz+.02)],.042,CY)
        t=np.linspace(0,math.pi,20); extr('grin',[(-.24*math.cos(q),hz-.16-.20*math.sin(q)) for q in t],-.688,.02,CY,bev=0)
plain={'waffle':model.waffle,'gizmo':model.gizmo}; gear={'waffle':waffle_gear,'gizmo':gizmo_gear}
def dressed(): plain[which](); gear[which]()
setattr(model,which,dressed)
model.CAM.update(waffle=dict(yaw=8,cx=.05,cz=.62,scale=6.1),gizmo=dict(yaw=-12,cx=.10,cz=.80,scale=6.3))
sys.argv=['render.py',which,'toon',H,spp]; runpy.run_path(os.path.join(HERE,'render.py'),run_name='__main__')
os.replace(f'{which}_toon.exr',f'{which}_P.exr'); import toon
toon.PAL.update(cloth=('FFFFFF','C9D6EA',None),band=('F5404E','B31B2C',None),wood=('C98548','8E5628',None),tool=('C3CFE2','8294B0','FFFFFF'))
toon.toon(which,out=f'{which}-{pose}.png')
import cv2
from PIL import Image
im=cv2.imread(f'{which}-{pose}.png',-1); y,x=np.where(im[...,3]>0); im=im[y.min():y.max()+1,x.min():x.max()+1]; h=440; w=round(im.shape[1]*h/im.shape[0])
f=im.astype(np.float32); f[...,:3]*=f[...,3:]/255; f=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA); f[...,:3]/=np.maximum(f[...,3:]/255,1e-3)
Image.fromarray(np.clip(f,0,255).astype(np.uint8)[...,[2,1,0,3]]).quantize(128,method=Image.Quantize.FASTOCTREE).save(os.path.join(HERE,'..','..','waffle-works','heroes',f'{which}-{pose}.png'))
