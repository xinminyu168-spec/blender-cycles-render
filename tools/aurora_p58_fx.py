import bpy, math, random, json
from mathutils import Vector
from pathlib import Path
from math import sin,cos,pi
s=bpy.context.scene
out=Path('aurora_p58_output').resolve();out.mkdir(exist_ok=True)
random.seed(5801)
original={o.name:tuple(tuple(r) for r in o.matrix_world) for o in s.objects if o.type=='MESH'}
# Replace uniform cellular pattern with sparse warped fractures.
def fractures(mat,scale,warp,crystal):
    n=mat.node_tree.nodes;l=mat.node_tree.links;p=n.get('Principled BSDF')
    geo=n.new('ShaderNodeNewGeometry')
    stretch=n.new('ShaderNodeVectorMath');stretch.operation='MULTIPLY';stretch.inputs[1].default_value=(1.1,1.3,.32 if crystal else 1.0);l.new(geo.outputs['Position'],stretch.inputs[0])
    noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=.42;noise.inputs['Detail'].default_value=3;l.new(stretch.outputs[0],noise.inputs['Vector'])
    w=n.new('ShaderNodeVectorMath');w.operation='SCALE';w.inputs['Scale'].default_value=warp;l.new(noise.outputs['Color'],w.inputs[0])
    a=n.new('ShaderNodeVectorMath');a.operation='ADD';l.new(stretch.outputs[0],a.inputs[0]);l.new(w.outputs[0],a.inputs[1])
    v=n.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=scale;l.new(a.outputs[0],v.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.004;r.color_ramp.elements[0].color=(1,1,1,1);r.color_ramp.elements[1].position=.021;r.color_ramp.elements[1].color=(0,0,0,1);l.new(v.outputs['Distance'],r.inputs[0])
    sparse=n.new('ShaderNodeValToRGB');sparse.color_ramp.elements[0].position=.32;sparse.color_ramp.elements[0].color=(0,0,0,1);sparse.color_ramp.elements[1].position=.72;sparse.color_ramp.elements[1].color=(.48,.48,.48,1);l.new(noise.outputs['Fac'],sparse.inputs[0])
    mul=n.new('ShaderNodeMath');mul.operation='MULTIPLY';l.new(r.outputs[0],mul.inputs[0]);l.new(sparse.outputs[0],mul.inputs[1])
    mix=n.new('ShaderNodeMixRGB');l.new(mul.outputs[0],mix.inputs[0]);mix.inputs[1].default_value=(.045,.20,.31,1) if crystal else (.025,.11,.20,1);mix.inputs[2].default_value=(.55,.77,.85,1);l.new(mix.outputs[0],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=.14 if crystal else .24
    p.inputs['Transmission Weight'].default_value=.67 if crystal else .08
    p.inputs['Coat Weight'].default_value=.25
    b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.18;b.inputs['Distance'].default_value=.025
    l.new(mul.outputs[0],b.inputs['Height'])
    if p.inputs['Normal'].is_linked:l.new(p.inputs['Normal'].links[0].from_socket,b.inputs['Normal'])
    l.new(b.outputs[0],p.inputs['Normal'])
fractures(bpy.data.materials['P57 crystal - glacial fracture'],1.15,.95,True)
fractures(bpy.data.materials['P57 lake - frozen plates'],.49,1.9,False)
# Separate visible sky from environment illumination.
world=s.world;n=world.node_tree.nodes;l=world.node_tree.links;n.clear()
o=n.new('ShaderNodeOutputWorld');path=n.new('ShaderNodeLightPath');mix=n.new('ShaderNodeMixShader')
fill=n.new('ShaderNodeBackground');fill.inputs[0].default_value=(.07,.16,.30,1);fill.inputs[1].default_value=.24
sky=n.new('ShaderNodeBackground');sky.inputs[0].default_value=(.007,.016,.045,1);sky.inputs[1].default_value=.55
l.new(path.outputs['Is Camera Ray'],mix.inputs[0]);l.new(fill.outputs[0],mix.inputs[1]);l.new(sky.outputs[0],mix.inputs[2]);l.new(mix.outputs[0],o.inputs[0])
for light in s.objects:
    if light.type=='LIGHT':
        light.data.energy*=.55 if light.data.type=='SUN' else .72
# Three layered aurora curtains with height fade and procedural streak modulation.
def aurora_mat(name,color,strength):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear()
    outn=n.new('ShaderNodeOutputMaterial');tr=n.new('ShaderNodeBsdfTransparent');em=n.new('ShaderNodeEmission');em.inputs['Color'].default_value=(*color,1);em.inputs['Strength'].default_value=strength
    uv=n.new('ShaderNodeTexCoord');sep=n.new('ShaderNodeSeparateXYZ');l.new(uv.outputs['UV'],sep.inputs[0])
    ramp=n.new('ShaderNodeValToRGB');cr=ramp.color_ramp;cr.elements[0].position=0;cr.elements[0].color=(0,0,0,1);cr.elements[1].position=1;cr.elements[1].color=(0,0,0,1)
    for pos,val in [(.12,.62),(.32,.26),(.65,.04)]:cr.elements.new(pos).color=(val,val,val,1)
    l.new(sep.outputs['Y'],ramp.inputs[0])
    st=n.new('ShaderNodeVectorMath');st.operation='MULTIPLY';st.inputs[1].default_value=(85,1.5,1);l.new(uv.outputs['UV'],st.inputs[0])
    tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=3.2;tex.inputs['Detail'].default_value=3;l.new(st.outputs[0],tex.inputs['Vector'])
    mult=n.new('ShaderNodeMath');mult.operation='MULTIPLY';l.new(ramp.outputs[0],mult.inputs[0]);l.new(tex.outputs['Fac'],mult.inputs[1])
    mix=n.new('ShaderNodeMixShader');l.new(mult.outputs[0],mix.inputs[0]);l.new(tr.outputs[0],mix.inputs[1]);l.new(em.outputs[0],mix.inputs[2]);l.new(mix.outputs[0],outn.inputs[0]);return m
def curtain(k,y,z,color,strength):
    vs=[];fs=[];nx=121
    for j in range(nx):
        u=j/(nx-1);x=-103+206*u
        yy=y+10*sin(u*2*pi+k)+4*sin(u*5*pi+.4*k);zz=z+5*sin(u*3*pi+k)+2*sin(u*7*pi)
        vs.extend([(x,yy,zz),(x,yy+2,zz+23+5*sin(u*5*pi+k))])
    for j in range(nx-1):fs.append((2*j,2*j+2,2*j+3,2*j+1))
    me=bpy.data.meshes.new('P58 aurora ribbon %d'%k);me.from_pydata(vs,[],fs);me.update()
    uv=me.uv_layers.new(name='AuroraUV')
    for f in me.polygons:
        for i in f.loop_indices:
            vi=me.loops[i].vertex_index;uv.data[i].uv=(vi//2/(nx-1),vi%2)
    ob=bpy.data.objects.new(me.name,me);s.collection.objects.link(ob);me.materials.append(aurora_mat(me.name,color,strength));return ob
fx=[curtain(0,142,40,(.035,.77,.43),2.8),curtain(1,154,53,(.11,.38,.93),1.7),curtain(2,132,46,(.07,.65,.68),1.5)]
# Localized physical volume around crown, transparent to camera except scattered light.
core=bpy.data.objects['CROWN_hovering_core'];center=sum((core.matrix_world@Vector(v) for v in core.bound_box),Vector())/8
vol=bpy.data.materials.new('P58 crown air scattering');vol.use_nodes=True;n=vol.node_tree.nodes;l=vol.node_tree.links;n.clear();o=n.new('ShaderNodeOutputMaterial');v=n.new('ShaderNodeVolumeScatter');v.inputs['Density'].default_value=.008;v.inputs['Color'].default_value=(.68,.79,.94,1);v.inputs['Anisotropy'].default_value=.35;l.new(v.outputs[0],o.inputs['Volume'])
bpy.ops.mesh.primitive_cube_add(size=2,location=center);fog=bpy.context.object;fog.name='P58 local crown volume';fog.scale=(11,10,12);fog.data.materials.append(vol);fx.append(fog)
# Small shared shard mesh, animate contraction and return (artistic motion, not relativistic lensing).
mesh=bpy.data.meshes.new('P58 shared suspended shard')
mesh.from_pydata([(0,0,1),(0,0,-.65),(.35,0,0),(0,.42,0),(-.38,0,0),(0,-.32,0)],[],[(0,2,3),(0,3,4),(0,4,5),(0,5,2),(1,3,2),(1,4,3),(1,5,4),(1,2,5)]);mesh.update();mesh.materials.append(bpy.data.materials['P57 crystal - glacial fracture'])
shards=[]
for i in range(64):
    ob=bpy.data.objects.new('P58 drift shard %03d'%i,mesh);s.collection.objects.link(ob);shards.append(ob)
    a=i*2.399963;r=random.uniform(3.1,8.2);h=random.uniform(-3,4);q=random.uniform(.08,.38);ob.scale=(q,q,q*random.uniform(.8,2.0));ob.rotation_euler=tuple(random.uniform(-pi,pi) for _ in range(3))
    for frame,f,da in [(1,1,0),(49,.63,.62),(97,1,0)]:
        ob.location=center+Vector((r*f*cos(a+da),r*f*sin(a+da),h*f));ob.keyframe_insert(data_path='location',frame=frame)
s.frame_start=1;s.frame_end=97;s.render.fps=24;s.frame_set(49)
# Existing original mesh transforms remain unchanged.
assert all(tuple(tuple(r) for r in bpy.data.objects[k].matrix_world)==v for k,v in original.items())
s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=True;s.cycles.max_bounces=8;s.cycles.transmission_bounces=5
s.view_settings.exposure=.05;s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG'
s.render.filepath=str(out/'P58_cycles.png');bpy.ops.wm.save_as_mainfile(filepath=str(out/'P58_Aurora.blend'))
bpy.ops.render.render(write_still=True)
# Export original geometry and animated shards only; aurora/volume shaders remain native Blender.
bpy.ops.object.select_all(action='DESELECT')
for ob in s.objects:
    if ob.type=='MESH' and ob not in fx:ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/'P58_Aurora.glb'),export_format='GLB',use_selection=True,export_apply=True,export_animations=True)
(out/'qa.json').write_text(json.dumps({'source':'P57_Aurora.blend','blender':bpy.app.version_string,'engine':s.render.engine,'original_meshes_preserved':len(original),'transforms_preserved':True,'aurora_ribbons':3,'shared_shards':64,'animation_frames':97,'render_frame':49,'true_gravitational_lensing':False,'procedural_materials_baked':False,'aurora_volume_excluded_from_glb':True},indent=2))
