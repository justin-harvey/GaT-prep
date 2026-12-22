"""python3 rig.py waffle|gizmo [blend]: adds the skeleton and animations, and exports a .glb (and .blend)."""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
OUT=os.environ.get('OUT',os.getcwd())
from model import *; import model
from mathutils import Quaternion
which=sys.argv[1]; sc=build(which,0); vl=bpy.context.view_layer; vl.update()
W=which=='waffle'
if W:
    R=basis((1.02,-.30,-.80),0,rad(-118),0,1.12)
    hR=tuple(R@Vector((0,.02,-.27)))
    B=dict(root=((0,0,-2),(0,0,-1.6),None),body=((0,0,-1.1),(0,0,.6),'root'),butter=((0,0,1.36),(0,0,1.7),'body'),eyes=((0,-.3,.275),(0,-.3,.5),'body'),
     upperarmL=((-.88,0,-.12),(-1.36,-.07,.02),'body'),forearmL=((-1.36,-.07,.02),(-1.44,-.14,.62),'upperarmL'),handL=((-1.44,-.14,.62),(-1.45,-.15,1.1),'forearmL'),
     upperarmR=((.88,0,-.10),(1.40,-.09,-.27),'body'),forearmR=((1.40,-.09,-.27),hR,'upperarmR'),handR=(hR,(1.02,-.30,-.80),'forearmR'),
     legL=((-.40,0,-1.05),(-.47,-.02,-1.84),'root'),legR=((.40,0,-1.05),(.47,-.02,-1.84),'root'),
     cape1=((0,.36,.62),(.12,.6,-.35),'body'),cape2=((.12,.6,-.35),(.4,.95,-1.4),'cape1'))
else:
    B=dict(root=((0,0,-2),(0,0,-1.6),None),body=((0,0,-1.25),(0,0,-.2),'root'),head=((0,0,-.12),(0,0,1.3),'body'),antenna=((0,0,1.5),(0,0,2.04),'head'),eyes=((0,-.68,.82),(0,-.68,1.1),'head'),
     upperarmL=((-.80,0,-.52),(-1.27,-.09,-.53),'body'),forearmL=((-1.27,-.09,-.53),(-1.46,-.18,.02),'upperarmL'),handL=((-1.46,-.18,.02),(-1.53,-.18,.5),'forearmL'),
     upperarmR=((.80,0,-.52),(1.32,-.10,-.72),'body'),forearmR=((1.32,-.10,-.72),(1.60,-.2,-.38),'upperarmR'),handR=((1.60,-.2,-.38),(1.8,-.2,.05),'forearmR'),
     wheelL=((-.5,-.06,-1.60),(-.5,-.06,-1.2),'root'),wheelR=((.5,-.06,-1.60),(.5,-.06,-1.2),'root'))
def group(n):
    if W:
        if n=='butter': return 'butter'
        if n.startswith(('eye','iris','pupil','glint')): return 'eyes'
        if n in('fistL','cuffL','cL'): return 'handL'
        if n in('fistR','cR'): return 'handR'
        if n in('armL','armR'): return n
        if n=='cape': return 'cape'
        for a in('leg','boot','sole','bcuff'):
            if n.startswith(a): return 'legL' if '-1' in n else 'legR'
        return 'body'
    if n.startswith(('hose','rib')): return 'armL' if '-1' in n[:6] else 'armR'
    if n.startswith(('wr','claw')): return 'handL' if '-1' in n[:7] else 'handR'
    if n.startswith(('wheel','tr','hub')): return 'wheelL' if '-1' in n[:7] else 'wheelR'
    if n.startswith(('eye','eg')): return 'eyes'
    if n in('bulb','spring'): return 'antenna'
    if n.startswith(('head','bezel','screen','smile','scr','ear','antb')): return 'head'
    if n.startswith('neck'): return 'neck'
    return 'body' if n.startswith(('torso','panel','br','btn','vent','sh')) else 'root'
# note: names with '-1' are the viewer's left
LIM=dict(body=13000,syrup=6000,mask=3600,fistL=3000,fistR=3000,butter=700,armL=900,armR=900,**{'boot-1':1300,'boot1':1300},cape=3000) if W else dict(head=2400,torso=1800,screen=900,bezel=1100,bulb=900)
dg=vl.depsgraph; parts=[]
for o in [o for o in bpy.data.objects if o.type in('MESH','CURVE')]:
    n=o.name; vl.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(o.matrix_world)
    q=bpy.data.objects.new('x_'+n,me); bpy.context.collection.objects.link(q)
    t=sum(len(p.vertices)-2 for p in me.polygons); lim=LIM.get(n, 130 if n.startswith(('rib','tr','scr','vent')) else 420 if n.startswith(('c','bcuff','wrr','neck','glint','cheek','brow','hub','vent','br','btn')) else 800)
    if t>lim:
        d=q.modifiers.new('d','DECIMATE'); d.ratio=lim/t; vl.update(); m2=bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); q.modifiers.clear(); q.data=m2
    me=q.data
    if 'Col' not in me.color_attributes:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.ones(len(me.vertices)*4,dtype=np.float32))
    P=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); g=group(n)
    def setw(b,w):
        vg=q.vertex_groups.get(b) or q.vertex_groups.new(name=b)
        for i,x in enumerate(w):
            if x>.004: vg.add([i],float(x),'REPLACE')
    if g in('armL','armR'):
        s=g[-1]; bs=['upperarm'+s,'forearm'+s]
        if n.startswith('rib'): P=np.repeat(P.mean(0)[None],len(P),0)
        ds=[]
        for b in bs:
            a,c=np.array(B[b][0]),np.array(B[b][1]); d=c-a; t_=np.clip(((P-a)@d)/(d@d),0,1); ds.append(np.linalg.norm(P-a-t_[:,None]*d,axis=1)+.03)
        # blend by distance past the elbow so it bends like a hose
        w=1/np.array(ds)**3; w/=w.sum(0); [setw(b,x) for b,x in zip(bs,w)]
    elif g=='cape': k=np.clip((.55-P[:,2])/1.5,0,1); k=k*k*(3-2*k); setw('cape1',1-k); setw('cape2',k)
    elif g=='neck': k=np.clip((P[:,2]+.27)/.3,0,1); setw('head',k); setw('body',1-k)
    else: setw(g,np.ones(len(P)))
    parts.append(q)
for o in list(bpy.data.objects):
    if o not in parts: bpy.data.objects.remove(o)
for q in parts: q.select_set(True)
vl.objects.active=parts[0]; bpy.ops.object.join(); mesh=bpy.context.object; mesh.name={'waffle':'CaptainWaffle','gizmo':'Gizmo'}[which]; mesh.data.name=mesh.name
mesh.data.color_attributes.active_color=mesh.data.color_attributes['Col']
for m in mesh.data.materials: pass
# merge duplicate material slots
bpy.ops.object.material_slot_remove_unused()
# strip procedural nodes: keep plain values so every engine reads them the same
for m in bpy.data.materials:
    b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not b: continue
    for l in list(b.inputs['Normal'].links): m.node_tree.links.remove(l)
    b.inputs['Subsurface Weight'].default_value=0; b.inputs['Sheen Weight'].default_value=0
ad=bpy.data.armatures.new('Rig'); arm=bpy.data.objects.new('Rig',ad); bpy.context.collection.objects.link(arm)
for o in bpy.context.selected_objects: o.select_set(False)
vl.objects.active=arm; arm.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
for n,(h,t,p) in B.items():
    b=ad.edit_bones.new(n); b.head=h; b.tail=t
    if p: b.parent=ad.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')
mesh.parent=arm; mo=mesh.modifiers.new('a','ARMATURE'); mo.object=arm
pb=arm.pose.bones; sc.render.fps=24
for b in pb: b.rotation_mode='QUATERNION'
rest={b.name:ad.bones[b.name].matrix_local.to_quaternion() for b in pb}
def key(f,n,rx=0,ry=0,rz=0,t=None,s=None):
    q=rest[n]; R_=Euler((rad(rx),rad(ry),rad(rz))).to_quaternion(); b=pb[n]
    b.rotation_quaternion=q.inverted()@R_@q; b.keyframe_insert('rotation_quaternion',frame=f)
    b.location=q.inverted()@Vector(t or (0,0,0)); b.keyframe_insert('location',frame=f)
    if s: S=Vector(s); m=(q.inverted().to_matrix()@Matrix.Diagonal(S)@q.to_matrix()); b.scale=(m[0][0],m[1][1],m[2][2]); 
    else: b.scale=(1,1,1)
    b.keyframe_insert('scale',frame=f)
def clip(name,N,fn):
    ac=bpy.data.actions.new(name); arm.animation_data_create(); arm.animation_data.action=ac
    fn(N)
    tr=arm.animation_data.nla_tracks.new(); tr.name=name; st=tr.strips.new(name,0,ac); st.name=name
    if hasattr(st,'action_slot') and ac.slots: st.action_slot=ac.slots[0]
    tr.mute=True; arm.animation_data.action=None
    for b in pb: b.rotation_quaternion=(1,0,0,0); b.location=(0,0,0); b.scale=(1,1,1)
sn=lambda f,N,k=1,p=0: math.sin(2*math.pi*(k*f/N)+p)
def common(f,N,amp=1):
    if W:
        key(f,'butter',ry=4*sn(f,N,2,.6)*amp,rx=3*sn(f,N,2)*amp)
        key(f,'cape1',rx=-3+4*sn(f,N,1,.3)*amp,rz=0,ry=2*sn(f,N,1)); key(f,'cape2',rx=-4+9*sn(f,N,1,-.7)*amp,ry=4*sn(f,N,2,-.4)*amp)
    else: key(f,'antenna',ry=9*sn(f,N,2,.5)*amp,rx=4*sn(f,N,1))
def blink(N,at): 
    for f,z in((0,1),(at-2,1),(at,.08),(at+2,1),(N,1)): key(f,'eyes',s=(1,1,z))
def idle(N):
    for f in range(0,N+1,4):
        s=sn(f,N,2); key(f,'body',t=(0,0,.030*s),ry=1.3*sn(f,N)); common(f,N)
        key(f,'root'); key(f,'upperarmL',ry=3*sn(f,N,2,-.6)); key(f,'forearmL',ry=3*sn(f,N,2,-1)); key(f,'handL',ry=4*sn(f,N,2,-1.4))
        k=1 if W else 3
        key(f,'upperarmR',ry=-k*1.2*sn(f,N,2,-.6)); key(f,'forearmR',ry=-k*sn(f,N,2,-1)); key(f,'handR',ry=-k*1.3*sn(f,N,2,-1.4))
        if not W: key(f,'head',ry=2.6*sn(f,N,1,.8),rz=5*sn(f,N,1)); [key(f,b) for b in('wheelL','wheelR')]
        else: [key(f,b) for b in('legL','legR')]
    blink(N,int(N*.62))
def wave(N):
    for f in range(0,N+1,3):
        e=min(1,f/8,(N-f)/8); e=e*e*(3-2*e); w=math.sin(2*math.pi*f/12)*e
        key(f,'body',t=(0,0,.02*sn(f,N,4)),ry=-4*e); common(f,N,1.2); key(f,'root')
        if W: key(f,'upperarmL',ry=6*e); key(f,'forearmL',ry=-6*e+17*w); key(f,'handL',ry=10*w); key(f,'upperarmR'); key(f,'forearmR'); key(f,'handR'); [key(f,b) for b in('legL','legR')]
        else: key(f,'upperarmR',ry=-20*e); key(f,'forearmR',ry=6*e+17*w); key(f,'handR',ry=-6*e+12*w); key(f,'upperarmL',ry=-6*e); key(f,'forearmL'); key(f,'handL'); key(f,'head',ry=5*e,rz=8*e); [key(f,b) for b in('wheelL','wheelR')]
    blink(N,int(N*.5))
def jump(N):
    for f in range(0,N+1,2):
        u=f/N; cr=math.exp(-((u-.18)/.07)**2)+.75*math.exp(-((u-.80)/.06)**2); a=np.clip((u-.27)/.46,0,1); h=4*a*(1-a)*.85; air=min(1,h/.45)
        key(f,'root',t=(0,0,h)); key(f,'body',t=(0,0,-.17*cr)); common(f,N,1.5)
        if W:
            key(f,'legL',ry=20*air,rx=-10*air); key(f,'legR',ry=-20*air,rx=16*air)
            key(f,'cape1',rx=16*air-6*cr); key(f,'cape2',rx=30*air-10*cr)
            key(f,'upperarmL',ry=10*air-12*cr); key(f,'forearmL',ry=6*air); key(f,'handL'); 
            key(f,'upperarmR',ry=-84*air); key(f,'forearmR',ry=-66*air); key(f,'handR',ry=-34*air)
        else:
            key(f,'upperarmL',ry=10*air-14*cr); key(f,'forearmL',ry=-6*air); key(f,'handL',ry=4*air); key(f,'upperarmR',ry=-26*air+14*cr); key(f,'forearmR',ry=6*air); key(f,'handR',ry=-6*air)
            key(f,'head',t=(0,0,-.05*cr+.05*air)); [key(f,b,rx=360*min(1,max(0,(u-.2)/.6))) for b in('wheelL','wheelR')]
    blink(N,int(N*.8))
clip('Idle',72,idle); clip('Wave',48,wave); clip('Jump',34,jump)
for t in arm.animation_data.nla_tracks: t.mute=False
print('TRIS',sum(len(p.vertices)-2 for p in mesh.data.polygons),'MATS',len(mesh.data.materials))
if len(sys.argv)>2 and sys.argv[2]=='blend': bpy.ops.wm.save_as_mainfile(filepath=OUT+f'/{which}.blend')
bpy.ops.export_scene.gltf(filepath=OUT+f'/{which}.glb',export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True,export_apply=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_force_sampling=True,export_frame_step=2,export_optimize_animation_size=True,export_skins=True,export_texcoords=False,export_tangents=False)
