import bpy, math, json
from mathutils import Vector
from pathlib import Path
from math import sin,cos,pi
s=bpy.context.scene
out=Path('aurora_p59_output').resolve();out.mkdir(exist_ok=True)
s.frame_set(49)
original={o.name:tuple(tuple(r) for r in o.matrix_world) for o in s.objects if o.type=='MESH'}
core=bpy.data.objects['CROWN_hovering_core']
center=sum((core.matrix_world@Vector(v) for v in core.bound_box),Vector())/8
radius=max((core.matrix_world@Vector(v)-center).length for v in core.bound_box)
# Keep original architecture. Separate the core from architectural accent emission.
m=bpy.data.materials.new('P59 | layered warm energy crystal');m.use_nodes=True
n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
p.inputs['Metallic'].default_value=.25;p.inputs['Roughness'].default_value=.24;p.inputs['IOR'].default_value=1.48
p.inputs['Coat Weight'].default_value=.35
tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=6;tex.inputs['Detail'].default_value=4
r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.22;r.color_ramp.elements[0].color=(.12,.035,.006,1);r.color_ramp.elements[1].position=.8;r.color_ramp.elements[1].color=(.9,.48,.09,1)
l.new(tex.outputs['Fac'],r.inputs[0]);l.new(r.outputs[0],p.inputs['Base Color']);l.new(r.outputs[0],p.inputs['Emission Color'])
mult=n.new('ShaderNodeMath');mult.operation='MULTIPLY';mult.inputs[1].default_value=1.55;l.new(tex.outputs['Fac'],mult.inputs[0]);l.new(mult.outputs[0],p.inputs['Emission Strength'])
for slot in core.material_slots:slot.link='OBJECT';slot.material=m
warm=bpy.data.materials['P57 warm emission'].node_tree.nodes.get('Principled BSDF');warm.inputs['Emission Strength'].default_value=.72
# Make aurora less curtain-like: alternating dark gaps and restrained colors.
for mat in bpy.data.materials:
    if not mat.name.startswith('P58 aurora ribbon') or not mat.use_nodes:continue
    n=mat.node_tree.nodes;l=mat.node_tree.links
    em=next(x for x in n if x.type=='EMISSION');em.inputs['Strength'].default_value*=.48
    uv=next(x for x in n if x.type=='TEX_COORD')
    wave=n.new('ShaderNodeTexNoise');wave.inputs['Scale'].default_value=5.5;wave.inputs['Detail'].default_value=2
    l.new(uv.outputs['UV'],wave.inputs['Vector'])
    cut=n.new('ShaderNodeValToRGB');cut.color_ramp.elements[0].position=.38;cut.color_ramp.elements[0].color=(.07,.07,.07,1);cut.color_ramp.elements[1].position=.65;cut.color_ramp.elements[1].color=(1,1,1,1);l.new(wave.outputs['Fac'],cut.inputs[0])
    mix=next(x for x in n if x.type=='MIX_SHADER');old=mix.inputs[0].links[0].from_socket
    mul=n.new('ShaderNodeMath');mul.operation='MULTIPLY';l.new(old,mul.inputs[0]);l.new(cut.outputs[0],mul.inputs[1]);l.new(mul.outputs[0],mix.inputs[0])
for mat in bpy.data.materials:
    if mat.name.startswith('P58 crown air'):
        for v in mat.node_tree.nodes:
            if v.type=='VOLUME_SCATTER':v.inputs['Density'].default_value=.0022
for ob in s.objects:
    if ob.type=='LIGHT':
        if 'warm' in ob.name.lower():ob.data.energy*=.62
# New narrow physical inlays following the existing central prong silhouettes.
metal=bpy.data.materials['P57 bronze - aged patina']
def tube(name,points,mat,r):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=1;cu.bevel_depth=r;cu.bevel_resolution=2
    sp=cu.splines.new('POLY');sp.points.add(len(points)-1)
    for p,co in zip(sp.points,points):p.co=(*co,1)
    ob=bpy.data.objects.new(name,cu);s.collection.objects.link(ob);cu.materials.append(mat);return ob
decor=[]
for ob in list(s.objects):
    if not ob.name.startswith('CROWN_prong_'):continue
    vs=[ob.matrix_world@Vector(v) for v in ob.bound_box]
    lo=Vector(tuple(min(v[k] for v in vs) for k in range(3)));hi=Vector(tuple(max(v[k] for v in vs) for k in range(3)))
    c=(lo+hi)/2;h=hi.z-lo.z
    if h<1:continue
    # Camera-facing slender border, inset into the front-facing side; preserve original shape.
    y=lo.y-.025
    for side in (-1,1):
        x=c.x+side*(hi.x-lo.x)*.30
        pts=[(x,y,lo.z+h*.12),(x,y,lo.z+h*.48),(c.x+side*(hi.x-lo.x)*.12,y,lo.z+h*.69)]
        decor.append(tube('P59 prong inlay '+ob.name+str(side),pts,metal,.035))
# Artistic local refractive annulus. Blender Cycles bends camera rays through a curved surface.
# It is not a general-relativistic simulation and is excluded from GLB.
cam=s.camera
direction=(cam.location-center).normalized()
right=direction.cross(Vector((0,0,1))).normalized()
up=right.cross(direction).normalized()
lens_center=center+direction*(radius*1.05)
rin=radius*.72;rout=radius*2.45
vs=[];fs=[];seg=144;nr=13
for j in range(nr):
    t=j/(nr-1);rad=rin+(rout-rin)*t
    depth=radius*.28*sin(pi*t)**2*(.75+.25*cos(2*pi*t))
    for i in range(seg):
        a=2*pi*i/seg
        rr=rad*(1+.025*sin(3*a+t*4))
        v=lens_center+right*(rr*cos(a))+up*(rr*sin(a))+direction*depth
        vs.append(tuple(v))
for j in range(nr-1):
    for i in range(seg):
        a=j*seg+i;b=j*seg+(i+1)%seg;fs.append((a,b,b+seg,a+seg))
me=bpy.data.meshes.new('P59 optical annular surface');me.from_pydata(vs,[],fs);me.update()
uv=me.uv_layers.new(name='Radial')
for f in me.polygons:
    f.use_smooth=True
    for li in f.loop_indices:
        vi=me.loops[li].vertex_index;uv.data[li].uv=(vi%seg/seg,vi//seg/(nr-1))
lens=bpy.data.objects.new('P59 artistic refraction field',me);s.collection.objects.link(lens)
mat=bpy.data.materials.new('P59 weak refraction with edge fade');mat.use_nodes=True;n=mat.node_tree.nodes;l=mat.node_tree.links;n.clear()
o=n.new('ShaderNodeOutputMaterial');tr=n.new('ShaderNodeBsdfTransparent');re=n.new('ShaderNodeBsdfRefraction');re.inputs['Color'].default_value=(.93,.98,1,1);re.inputs['IOR'].default_value=1.12;re.inputs['Roughness'].default_value=.015
tc=n.new('ShaderNodeTexCoord');sep=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['UV'],sep.inputs[0])
r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=0;r.color_ramp.elements[0].color=(0,0,0,1);r.color_ramp.elements[1].position=1;r.color_ramp.elements[1].color=(0,0,0,1)
r.color_ramp.elements.new(.34).color=(.76,.76,.76,1);r.color_ramp.elements.new(.72).color=(.38,.38,.38,1);l.new(sep.outputs['Y'],r.inputs[0])
mix=n.new('ShaderNodeMixShader');l.new(r.outputs[0],mix.inputs[0]);l.new(tr.outputs[0],mix.inputs[1]);l.new(re.outputs[0],mix.inputs[2]);l.new(mix.outputs[0],o.inputs[0]);me.materials.append(mat)
# Avoid casting a false shadow from the proxy lens.
lens.visible_shadow=False
assert all(tuple(tuple(r) for r in bpy.data.objects[k].matrix_world)==v for k,v in original.items())
s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=True;s.cycles.max_bounces=10;s.cycles.transmission_bounces=8;s.cycles.transparent_max_bounces=12
s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG'
s.view_settings.exposure=.12
lens.hide_render=True;s.render.filepath=str(out/'P59_lens_off.png');bpy.ops.render.render(write_still=True)
lens.hide_render=False;s.render.filepath=str(out/'P59_lens_on.png');bpy.ops.wm.save_as_mainfile(filepath=str(out/'P59_Aurora.blend'));bpy.ops.render.render(write_still=True)
# Mobile GLB excludes the camera-specific lens, procedural aurora and atmosphere.
bpy.ops.object.select_all(action='DESELECT')
for ob in s.objects:
    if ob.type in {'MESH','CURVE'} and ob!=lens and not ob.name.startswith(('P58 aurora','P58 local crown volume')):ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/'P59_Aurora.glb'),export_format='GLB',use_selection=True,export_apply=True,export_animations=True)
(out/'qa.json').write_text(json.dumps({'source':'P58_Aurora.blend','blender':bpy.app.version_string,'original_meshes_preserved':len(original),'transforms_preserved':True,'inlay_curves':len(decor),'lens_vertices':len(vs),'lens_faces':len(fs),'lens_type':'Cycles artistic refraction; not gravitational lensing','lens_excluded_from_glb':True,'procedural_materials_baked':False,'render_comparison':True},indent=2))
