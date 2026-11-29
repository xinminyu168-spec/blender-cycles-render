"""P57: polish original Aurora scene after native terrain rebuild. Blender only."""
import bpy, math, json, os
from pathlib import Path
from collections import Counter
out=Path('aurora_full_output').resolve();out.mkdir(exist_ok=True)
s=bpy.context.scene
original={o.name:tuple(tuple(r) for r in o.matrix_world) for o in s.objects if o.type=='MESH'}
def material(name,base,rough,metal=0,trans=0,em=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*base,1)
    n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*base,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    p.inputs['Transmission Weight'].default_value=trans;p.inputs['IOR'].default_value=1.31 if trans else 1.45
    p.inputs['Emission Color'].default_value=(*base,1);p.inputs['Emission Strength'].default_value=em
    return m,n,l,p
def detail(name,base,dark,light,rough,metal=0,trans=0,freq=5,dist=.03,veins=False,em=0):
    m,n,l,p=material(name,base,rough,metal,trans,em)
    geo=n.new('ShaderNodeNewGeometry')
    tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=freq;tex.inputs['Detail'].default_value=5;l.new(geo.outputs['Position'],tex.inputs['Vector'])
    ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.21;ramp.color_ramp.elements[0].color=(*dark,1);ramp.color_ramp.elements[1].position=.81;ramp.color_ramp.elements[1].color=(*light,1);l.new(tex.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs[0],p.inputs['Base Color'])
    fine=n.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=freq*7;fine.inputs['Detail'].default_value=3;l.new(geo.outputs['Position'],fine.inputs['Vector'])
    bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.25;bump.inputs['Distance'].default_value=dist;l.new(fine.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
    if veins:
        v=n.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=.85;l.new(geo.outputs['Position'],v.inputs['Vector'])
        mask=n.new('ShaderNodeValToRGB');mask.color_ramp.elements[0].position=.012;mask.color_ramp.elements[0].color=(1,1,1,1);mask.color_ramp.elements[1].position=.055;mask.color_ramp.elements[1].color=(0,0,0,1);l.new(v.outputs['Distance'],mask.inputs[0])
        mix=n.new('ShaderNodeMixRGB');l.new(mask.outputs[0],mix.inputs[0]);l.new(ramp.outputs[0],mix.inputs[1]);mix.inputs[2].default_value=(.48,.72,.81,1);l.new(mix.outputs[0],p.inputs['Base Color'])
        p.inputs['Coat Weight'].default_value=.28
    return m
ice=detail('P57 crystal - glacial fracture',(.20,.47,.62),(.045,.17,.26),(.30,.58,.70),.17,trans=.53,freq=3,dist=.012,veins=True)
snow=detail('P57 snow - micro grains',(.72,.82,.89),(.43,.55,.65),(.84,.90,.95),.78,freq=9,dist=.018)
rock=detail('P57 stone - layered basalt',(.14,.17,.19),(.04,.055,.068),(.28,.33,.35),.71,freq=1.6,dist=.065)
bronze=detail('P57 bronze - aged patina',(.30,.16,.065),(.045,.13,.12),(.46,.29,.11),.43,metal=.78,freq=2.6,dist=.018)
lake=detail('P57 lake - frozen plates',(.07,.19,.29),(.02,.08,.13),(.16,.35,.48),.20,trans=.07,freq=1.7,dist=.008,veins=True)
waterfall=detail('P57 waterfall - frosted ice',(.22,.45,.59),(.065,.22,.34),(.58,.77,.84),.31,trans=.19,freq=3,dist=.024,veins=True)
gold,n,l,p=material('P57 warm emission',(.95,.45,.07),.27,.26,0,3.0)
internal,n,l,p=material('P57 internal air and frost',(.56,.80,.91),.31,0,.12)
crease,n,l,p=material('P57 dark fissure',(.018,.042,.067),.66)
# Assign per-object material slots, retaining mesh sharing across instances.
def assign(o,m):
    if not o.material_slots:o.data.materials.append(m)
    for slot in o.material_slots:slot.link='OBJECT';slot.material=m
count=Counter();bevels=[]
for o in list(s.objects):
    if o.type!='MESH':continue
    name=o.name;low=name.lower();m=None
    if name.startswith(('CRYSTAL','P55_crystal')):m=ice
    elif name.startswith('ICE_INTERNAL'):m=internal
    elif name.startswith(('SNOW','P31_wind')):m=snow
    elif name.startswith('LAKE_plate'):m=lake
    elif name.startswith(('GUIDE','P15','LAKE_crack')):m=crease
    elif name.startswith('WATERFALL'):m=waterfall
    elif name.startswith('CROWN'):m=gold if 'core' in low else bronze
    elif name.startswith('RELIC'):m=rock
    elif name.startswith(('P17','P30')):m=gold if any(x in low for x in ('inlay','trim','glow','energy','light','trace','halo_core')) else bronze if any(x in low for x in ('crown','metal','halo')) else rock
    elif name.startswith('P31'):m=ice
    elif name.startswith('GROUND'):m=rock
    elif name.startswith('MOUNTAIN') and not name.startswith('MOUNTAIN_ridge'):m=rock
    # Leave P56 glacier and ridge procedural snow/strata intact.
    if m is not None:assign(o,m);count[m.name]+=1
    if (name.startswith(('CROWN_prong','RELIC','P17_plinth_arc','P30_crown_frame','P30_buttress')) and len(o.data.polygons)>3):
        sc=max(o.matrix_world.to_scale());dim=min(o.dimensions)
        if sc>0 and dim>.04:
            mod=o.modifiers.new('P57 precision edge chamfer','BEVEL');mod.width=min(.075,dim*.055)/sc;mod.segments=2;mod.limit_method='ANGLE';mod.angle_limit=math.radians(32)
            bevels.append(name)
assert all(tuple(tuple(r) for r in bpy.data.objects[k].matrix_world)==v for k,v in original.items())
s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=True;s.cycles.max_bounces=8;s.cycles.transmission_bounces=5
s.render.resolution_x=960;s.render.resolution_y=540;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.filepath=str(out/'P57_cycles.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'P57_Aurora.blend'))
bpy.ops.render.render(write_still=True)
# Export full scene geometry, plus simple PBR proxies for node materials.
# This export is NOT a procedural texture bake.
bpy.ops.object.select_all(action='DESELECT')
for o in s.objects:
    if o.type=='MESH':o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/'P57_Aurora.glb'),export_format='GLB',use_selection=True,export_apply=True)
(out/'qa.json').write_text(json.dumps({'blender':bpy.app.version_string,'source':'original P55 scene and six replacement crystals','original_mesh_objects_after_terrain':len(original),'material_assignments':dict(count),'bevel_modifiers':len(bevels),'transforms_preserved':True,'engine':'CYCLES','full_glb_export':True,'procedural_materials_baked':False,'runtime_effects_migrated':False},indent=2))
