import bpy, math, json
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene;s.frame_set(49)
out=Path('aurora_p61_output').resolve();out.mkdir(exist_ok=True)
original={o.name:tuple(tuple(r) for r in o.matrix_world) for o in s.objects if o.type=='MESH'}
def ice_material(name,bulk=False):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(.25,.49,.62,1)
    n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');o=n.get('Material Output')
    p.inputs['IOR'].default_value=1.31;p.inputs['Metallic'].default_value=0
    p.inputs['Coat Weight'].default_value=.12;p.inputs['Coat Roughness'].default_value=.15
    g=n.new('ShaderNodeNewGeometry');tc=n.new('ShaderNodeTexCoord')
    stretch=n.new('ShaderNodeVectorMath');stretch.operation='MULTIPLY';stretch.inputs[1].default_value=(1.8,1.8,.38);l.new(g.outputs['Position'],stretch.inputs[0])
    warp=n.new('ShaderNodeTexNoise');warp.inputs['Scale'].default_value=.85;warp.inputs['Detail'].default_value=4;l.new(stretch.outputs[0],warp.inputs['Vector'])
    scale=n.new('ShaderNodeVectorMath');scale.operation='SCALE';scale.inputs['Scale'].default_value=.65;l.new(warp.outputs['Color'],scale.inputs[0])
    add=n.new('ShaderNodeVectorMath');add.operation='ADD';l.new(stretch.outputs[0],add.inputs[0]);l.new(scale.outputs[0],add.inputs[1])
    v=n.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=2.1;l.new(add.outputs[0],v.inputs['Vector'])
    def ramp(socket,a,b,c0,c1):
        r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=a;r.color_ramp.elements[0].color=c0;r.color_ramp.elements[1].position=b;r.color_ramp.elements[1].color=c1;l.new(socket,r.inputs[0]);return r.outputs[0]
    cracks=ramp(v.outputs['Distance'],.003,.018,(1,1,1,1),(0,0,0,1))
    sparse=ramp(warp.outputs['Fac'],.39,.64,(0,0,0,1),(.65,.65,.65,1))
    mul=n.new('ShaderNodeMath');mul.operation='MULTIPLY';l.new(cracks,mul.inputs[0]);l.new(sparse,mul.inputs[1])
    # Local frost varies by broad noise and upward facing surfaces.
    frost=n.new('ShaderNodeTexNoise');frost.inputs['Scale'].default_value=1.7;frost.inputs['Detail'].default_value=4;l.new(g.outputs['Position'],frost.inputs['Vector'])
    sep=n.new('ShaderNodeSeparateXYZ');l.new(g.outputs['Normal'],sep.inputs[0])
    z=n.new('ShaderNodeMath');z.operation='MAXIMUM';z.inputs[1].default_value=0;l.new(sep.outputs['Z'],z.inputs[0])
    zm=n.new('ShaderNodeMath');zm.operation='MULTIPLY';zm.inputs[1].default_value=.20;l.new(z.outputs[0],zm.inputs[0])
    fm=n.new('ShaderNodeMath');fm.operation='ADD';l.new(frost.outputs['Fac'],fm.inputs[0]);l.new(zm.outputs[0],fm.inputs[1])
    mask=ramp(fm.outputs[0],.54,.78,(0,0,0,1),(.95,.95,.95,1))
    mx=n.new('ShaderNodeMixRGB');l.new(mask,mx.inputs[0]);mx.inputs[1].default_value=(.56,.79,.88,1);mx.inputs[2].default_value=(.83,.90,.94,1)
    mix=n.new('ShaderNodeMixRGB');l.new(mul.outputs[0],mix.inputs[0]);l.new(mx.outputs[0],mix.inputs[1]);mix.inputs[2].default_value=(.83,.94,.98,1);l.new(mix.outputs[0],p.inputs['Base Color'])
    rough=n.new('ShaderNodeMapRange');rough.inputs['To Min'].default_value=.075;rough.inputs['To Max'].default_value=.57;l.new(mask,rough.inputs['Value']);l.new(rough.outputs[0],p.inputs['Roughness'])
    trans=n.new('ShaderNodeMapRange');trans.inputs['To Min'].default_value=.89 if bulk else .56;trans.inputs['To Max'].default_value=.06;l.new(mask,trans.inputs['Value']);l.new(trans.outputs[0],p.inputs['Transmission Weight'])
    fine=n.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=42;fine.inputs['Detail'].default_value=3;l.new(g.outputs['Position'],fine.inputs['Vector'])
    bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.18;bump.inputs['Distance'].default_value=.012;l.new(fine.outputs['Fac'],bump.inputs['Height'])
    b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.14;b.inputs['Distance'].default_value=.018;l.new(mul.outputs[0],b.inputs['Height']);l.new(bump.outputs[0],b.inputs['Normal']);l.new(b.outputs[0],p.inputs['Normal'])
    if bulk:
        absorb=n.new('ShaderNodeVolumeAbsorption');absorb.inputs['Color'].default_value=(.29,.67,.83,1);absorb.inputs['Density'].default_value=.055;l.new(absorb.outputs[0],o.inputs['Volume'])
    return m
bulk=ice_material('P61 | hero ice - volumetric absorption',True)
surface=ice_material('P61 | shared ice - frost and fracture',False)
heroes=[];counts={'bulk':0,'surface':0}
for ob in s.objects:
    if ob.type!='MESH':continue
    name=ob.name
    if not name.startswith(('CRYSTAL','P55_crystal','P58 drift shard')):continue
    m=bulk if name.startswith('P55_crystal') else surface
    if m==bulk:heroes.append(ob);counts['bulk']+=1
    else:counts['surface']+=1
    if not ob.material_slots:ob.data.materials.append(m)
    for slot in ob.material_slots:slot.link='OBJECT';slot.material=m
assert len(heroes)==6, [o.name for o in heroes]
# Preserve existing ice inclusions; make them pale instead of saturated opaque blue.
internal=bpy.data.materials.get('P57 internal air and frost')
if internal:
    p=internal.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(.72,.87,.93,1);p.inputs['Roughness'].default_value=.40;p.inputs['Transmission Weight'].default_value=.18
assert all(tuple(tuple(r) for r in bpy.data.objects[k].matrix_world)==v for k,v in original.items())
s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=True;s.cycles.max_bounces=12;s.cycles.transmission_bounces=9;s.cycles.transparent_max_bounces=12;s.cycles.volume_bounces=2
s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG'
main=s.camera;s.render.filepath=str(out/'P61_main.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'P61_Aurora.blend'));bpy.ops.render.render(write_still=True)
# A separate asset-review camera targets the nearest hero crystal and preserves the saved main camera.
hero=min(heroes,key=lambda ob:(ob.matrix_world.translation-main.location).length)
bb=[hero.matrix_world@Vector(v) for v in hero.bound_box];c=sum(bb,Vector())/8
size=max((v-c).length for v in bb)
direction=(main.location-c).normalized();direction.z=max(.05,direction.z);direction.normalize()
camdata=bpy.data.cameras.new('P61 ice inspection');cam=bpy.data.objects.new('P61 ice inspection',camdata);s.collection.objects.link(cam)
cam.location=c+direction*max(size*3.5,4)+Vector((0,0,size*.13));cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler();camdata.lens=48;camdata.clip_end=500;s.camera=cam
s.render.filepath=str(out/'P61_ice_detail.png');bpy.ops.render.render(write_still=True);s.camera=main
# Export mobile geometry with simple PBR defaults. Native procedural shading requires a later bake.
bpy.ops.object.select_all(action='DESELECT')
for ob in s.objects:
    if ob.type in {'MESH','CURVE'} and not ob.hide_render and not ob.name.startswith(('P58 aurora','P58 local crown volume')):ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/'P61_Aurora.glb'),export_format='GLB',use_selection=True,export_apply=True,export_animations=True)
(out/'qa.json').write_text(json.dumps({'source':'P60_Aurora.blend','blender':bpy.app.version_string,'engine':'CYCLES','original_meshes_preserved':len(original),'transforms_preserved':True,'material_assignments':counts,'hero_detail_camera':hero.name,'bulk_absorption':True,'procedural_frost':True,'scanned_textures':False,'procedural_materials_baked':False,'runtime_verified':False},indent=2))
