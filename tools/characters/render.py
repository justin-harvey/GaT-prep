"""python3 render.py waffle|gizmo pbr|toon|pix|clay HEIGHT SAMPLES: renders one character."""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
OUT=os.environ.get('OUT',os.getcwd())
from model import *
import model
which,mode,H,spp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
PXU=6/.415; PCZ=dict(waffle=0.0,gizmo=0.0); K=CAM[which]; sc=build(which,K['yaw']); Wd=int(H*.92)
camera(sc,Wd,H,K['cx'],K['cz'],K['scale'])
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=spp; cy.use_denoising=(mode!='toon'); cy.use_adaptive_sampling=True; cy.max_bounces=6
if mode=='pix':
    ROOT_=model.ROOT; ROOT_.rotation_euler=(0,0,0); c=sc.camera; c.data.type='ORTHO'; c.data.sensor_fit='VERTICAL'; c.data.ortho_scale=H/20/PXU; c.location=(0,-12,PCZ[which]); c.rotation_euler=(math.pi/2,0,0); sc.render.resolution_x=sc.render.resolution_y=H
sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
def clay():
    tx=bpy.data.textures.new('lump','CLOUDS'); tx.noise_scale=.34
    for mt in bpy.data.materials:
        nt=mt.node_tree
        if nt is None or mt.name in('glint',): continue
        b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
        if b is None: continue
        shiny=mt.name in('black','glass')
        for k,v in(('Roughness',.35 if shiny else .62),('Metallic',0),('Coat Weight',.25 if shiny else 0),('Transmission Weight',0),('Emission Strength',.12 if mt.name=='cyan' else 0),('Sheen Weight',0),('Subsurface Weight',.12)): b.inputs[k].default_value=v
        for l in list(b.inputs['Normal'].links): nt.links.remove(l)
        co=nt.nodes.new('ShaderNodeTexCoord'); g=nt.nodes.new('ShaderNodeNewGeometry')
        wv=nt.nodes.new('ShaderNodeTexWave'); wv.wave_type='RINGS'; wv.inputs['Scale'].default_value=7.5; wv.inputs['Distortion'].default_value=9; wv.inputs['Detail'].default_value=1.2; wv.inputs['Detail Scale'].default_value=.55
        ns=nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=2.6
        rp=nt.nodes.new('ShaderNodeMapRange'); rp.inputs[1].default_value=.50; rp.inputs[2].default_value=.62
        fn=nt.nodes.new('ShaderNodeTexNoise'); fn.inputs['Scale'].default_value=9; fn.inputs['Detail'].default_value=3
        mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; ad=nt.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.22
        for n in(wv,ns,fn): nt.links.new(g.outputs['Position'],n.inputs['Vector'])
        nt.links.new(ns.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],mu.inputs[1]); nt.links.new(wv.outputs[1],mu.inputs[0]); nt.links.new(mu.outputs[0],ad.inputs[0]); nt.links.new(fn.outputs[0],ad.inputs[2])
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=0 if shiny else .38; bp.inputs['Distance'].default_value=.05
        nt.links.new(ad.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    for o in list(bpy.data.objects):
        if o.type!='MESH' or o.name.startswith(('glint','eg','tr','scr','vent')): continue
        if len(o.data.vertices)<3000 and not o.name.startswith(('mouth','teeth','eye','iris','pupil','cheek','tongue','rib')):
            r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=.02; r.use_smooth_shade=True
            sm=o.modifiers.new('sm','SMOOTH'); sm.factor=.5; sm.iterations=5
        if o.name.startswith(('mouth','teeth','iris','pupil','cheek','tongue','eye','screen','mask')): continue
        d=o.modifiers.new('d','DISPLACE'); d.texture=tx; d.strength=.055; d.mid_level=.5; d.texture_coords='GLOBAL'
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND')
if mode in('toon','pix'):
    for mt in bpy.data.materials:
        for n in mt.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                for l in list(n.inputs['Normal'].links): mt.node_tree.links.remove(l)
if mode=='clay': clay()
if mode in('pbr','clay'):
    bg.inputs[0].default_value=(.62,.74,1,1); bg.inputs[1].default_value=.42
    light('key','AREA',(-3.6,-5,5.0),(0,0,0),500,2.6,(1,.95,.86)); light('fill','AREA',(4.5,-4.5,1.0),(0,0,0),110,4,(.80,.88,1))
    light('rimL','AREA',(-3.8,3.6,2.4),(0,0,.2),300,2,(.75,.88,1)); light('rimR','AREA',(3.8,3.2,3.4),(0,0,.2),420,2,(1,.93,.8))
    light('low','AREA',(0,-4,-3),(0,0,0),45,4,(.7,.8,1))
    sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    sc.render.filepath=OUT+f'/{which}_{mode}.png'
else:
    bg.inputs[1].default_value=0
    light('sun','SUN',(-3.0,-5.2,4.6),(0,0,0),3.14,.02)
    vl=sc.view_layers[0]; vl.use_pass_normal=vl.use_pass_z=vl.use_pass_diffuse_direct=vl.use_pass_diffuse_color=vl.use_pass_object_index=vl.use_pass_material_index=vl.use_pass_ambient_occlusion=True
    s=sc.render.image_settings
    try: s.media_type='MULTI_LAYER_IMAGE'
    except Exception as e: print(e)
    s.file_format='OPEN_EXR_MULTILAYER'; s.color_depth='32'
    sc.render.filepath=OUT+f'/{which}_{mode}.exr'
    import json; json.dump(model.MID,open(OUT+f'/{which}_mid.json','w'))
sc.render.threads_mode='AUTO'
bpy.ops.render.render(write_still=True)
