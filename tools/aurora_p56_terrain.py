"""P56 Blender terrain asset production. Uses surveyed P55 bounds, not full scene import."""
import bpy, math, json, os
from pathlib import Path
from mathutils import Vector, noise
from math import sin,cos,pi
out=Path('aurora_p56_output').resolve();out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
def material(name,ice):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
    g=n.new('ShaderNodeNewGeometry')
    scale=n.new('ShaderNodeVectorMath');scale.operation='MULTIPLY';scale.inputs[1].default_value=(.23,.23,1.7);l.new(g.outputs['Position'],scale.inputs[0])
    t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=.95;t.inputs['Detail'].default_value=5;l.new(scale.outputs['Vector'],t.inputs['Vector'])
    c=n.new('ShaderNodeValToRGB');c.color_ramp.elements[0].position=.22;c.color_ramp.elements[0].color=(.035,.075,.11,1) if ice else (.035,.04,.055,1);c.color_ramp.elements[1].position=.78;c.color_ramp.elements[1].color=(.22,.43,.53,1) if ice else (.28,.32,.35,1);l.new(t.outputs['Fac'],c.inputs[0])
    sep=n.new('ShaderNodeSeparateXYZ');l.new(g.outputs['Normal'],sep.inputs[0])
    macro=n.new('ShaderNodeTexNoise');macro.inputs['Scale'].default_value=.19;macro.inputs['Detail'].default_value=4;l.new(g.outputs['Position'],macro.inputs['Vector'])
    mul=n.new('ShaderNodeMath');mul.operation='MULTIPLY';mul.inputs[1].default_value=.34;l.new(macro.outputs['Fac'],mul.inputs[0])
    add=n.new('ShaderNodeMath');add.operation='ADD';l.new(sep.outputs['Z'],add.inputs[0]);l.new(mul.outputs[0],add.inputs[1])
    mask=n.new('ShaderNodeValToRGB');mask.color_ramp.elements[0].position=.61;mask.color_ramp.elements[0].color=(0,0,0,1);mask.color_ramp.elements[1].position=.91;mask.color_ramp.elements[1].color=(1,1,1,1);l.new(add.outputs[0],mask.inputs[0])
    mix=n.new('ShaderNodeMixRGB');l.new(mask.outputs[0],mix.inputs[0]);l.new(c.outputs[0],mix.inputs[1]);mix.inputs[2].default_value=(.77,.86,.92,1);l.new(mix.outputs[0],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=.52 if ice else .74
    b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.33;b.inputs['Distance'].default_value=.15;l.new(t.outputs['Fac'],b.inputs['Height'])
    fine=n.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=12;fine.inputs['Detail'].default_value=3;l.new(g.outputs['Position'],fine.inputs['Vector'])
    b2=n.new('ShaderNodeBump');b2.inputs['Strength'].default_value=.23;b2.inputs['Distance'].default_value=.035;l.new(fine.outputs['Fac'],b2.inputs['Height']);l.new(b.outputs['Normal'],b2.inputs['Normal']);l.new(b2.outputs['Normal'],p.inputs['Normal'])
    return m
ice=material('P56 glacier blue strata / slope snow',True);rock=material('P56 rock strata / slope snow',False)
specs=[
('GLACIER_terraced_L',-81.9829,-22.1041,-52.2677,112.4895,-1,37.2065),
('GLACIER_terraced_R',22.1125,81.9360,-52.2792,112.6093,-1,39.7268),
('MOUNTAIN_ridge_00',-115,-19,83.12,160.88,-.35,42.8773),
('MOUNTAIN_ridge_01',-75,-3,112.84,171.16,-.35,38.4709),
('MOUNTAIN_ridge_02',-46,18,134.08,185.92,-.35,23.7767),
('MOUNTAIN_ridge_03',-10,76,113.17,182.83,-.35,42.7763),
('MOUNTAIN_ridge_04',27,117,88.55,161.45,-.35,47.4974)]
def n(x,y,z):return noise.noise(Vector((x,y,z)))
objects=[];qa=[]
for k,(name,x0,x1,y0,y1,z0,z1) in enumerate(specs):
    gl=name.startswith('GLACIER');nx=65 if gl else 57;ny=129 if gl else 57
    verts=[];faces=[]
    for j in range(ny):
        v=j/(ny-1);y=y0+(y1-y0)*v
        for i in range(nx):
            u=i/(nx-1);x=x0+(x1-x0)*u
            if gl:
                a=u if x0>0 else 1-u
                crest=0.64+0.18*sin(v*17+k)+0.1*n(x*.045,y*.045,k)
                envelope=max(0,sin(pi*v))**.28 * max(0,sin(pi*a))**.48
                profile=envelope*(.50+.50*math.exp(-((a-crest)/.25)**2))
            else:
                r=math.sqrt(((u-.5)*2)**2+((v-.5)*2)**2)
                profile=max(0,1-r)**.72
                envelope=max(0,1-r)
            large=n(x*.07,y*.07,k+7);mid=n(x*.21,y*.21,k+10);fine=n(x*.57,y*.57,k+20)
            channel=(1-abs(n(x*.24+large*.7,y*.065,k+11)))**7
            h=max(0,profile+envelope*(.19*large+.082*mid+.025*fine-.15*channel))
            verts.append((x,y,z0+(z1-z0)*min(1,h)))
    # Normalize relief to the surveyed maximum without crossing the surveyed XY footprint.
    maxh=max(p[2] for p in verts)-z0
    verts=[(x,y,z0+(z-z0)*(z1-z0)/maxh) for x,y,z in verts]
    for j in range(ny-1):
        for i in range(nx-1):
            a=j*nx+i;faces.extend(((a,a+1,a+nx+1),(a,a+nx+1,a+nx)))
    mesh=bpy.data.meshes.new(name+' geometry');mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);scene.collection.objects.link(obj);mesh.materials.append(ice if gl else rock)
    for f in mesh.polygons:f.use_smooth=True
    objects.append(obj);qa.append(dict(name=name,vertices=len(verts),triangles=len(faces),surveyed_bounds=[x0,x1,y0,y1,z0,z1]))
# A proxy lake is included for lighting context only, excluded from terrain export.
bpy.ops.mesh.primitive_plane_add(size=2,location=(0,35,-.3));lake=bpy.context.object;lake.name='Preview context only';lake.scale=(125,155,1)
m=bpy.data.materials.new('Preview lake');m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(.055,.14,.22,1);p.inputs['Roughness'].default_value=.28;lake.data.materials.append(m)
world=bpy.data.worlds.new('Polar dusk');scene.world=world;world.use_nodes=True
bg=world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.16,.24,.38,1);bg.inputs[1].default_value=.38
d=bpy.data.lights.new('Cold low sun','SUN');d.energy=2.1;d.angle=math.radians(8);d.color=(.69,.81,1)
o=bpy.data.objects.new('Cold low sun',d);scene.collection.objects.link(o);o.rotation_euler=(math.radians(56),math.radians(-25),math.radians(-30))
d=bpy.data.lights.new('Warm side fill','AREA');d.energy=35000;d.color=(1,.64,.38);d.shape='DISK';d.size=25
o=bpy.data.objects.new('Warm side fill',d);scene.collection.objects.link(o);o.location=(25,10,30);o.rotation_euler=(Vector((0,30,4))-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,-43,7));cam=bpy.context.object;cam.rotation_euler=(Vector((0,70,14))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=24;cam.data.clip_end=600;scene.camera=cam
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=16;scene.cycles.use_denoising=True;scene.view_settings.view_transform='AgX'
scene.render.resolution_x=960;scene.render.resolution_y=540;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.render.filepath=str(out/'P56_terrain_cycles.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'P56_terrain.blend'))
# Export constant-PBR proxies, preserve complete procedural nodes in native blend.
bpy.ops.object.select_all(action='DESELECT')
for obj in objects:obj.select_set(True)
for k,mat in enumerate((ice,rock)):
    proxy=bpy.data.materials.new('P56 GLB terrain proxy '+str(k));proxy.use_nodes=True;bs=proxy.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.16,.28,.35,1) if k==0 else (.20,.23,.26,1);bs.inputs['Roughness'].default_value=.57
    for obj in objects:
        if obj.data.materials[0]==mat:obj.data.materials[0]=proxy
bpy.ops.export_scene.gltf(filepath=str(out/'P56_terrain.glb'),export_format='GLB',use_selection=True)
for obj in objects:obj.data.materials[0]=ice if obj.name.startswith('GLACIER') else rock
bpy.ops.render.render(write_still=True)
(out/'qa.json').write_text(json.dumps({'blender':bpy.app.version_string,'engine':scene.render.engine,'assets':qa,'full_P55_import':False,'material_baking':False,'status':'render_completed'},indent=2))
