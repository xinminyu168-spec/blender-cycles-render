import bpy, math, random
from mathutils import Vector
random.seed(42)
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,color,scale):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    n=m.node_tree.nodes; l=m.node_tree.links; p=n.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1); p.inputs['Roughness'].default_value=.83
    ramp=n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position=.22; ramp.color_ramp.elements[0].color=(*[c*.48 for c in color],1); ramp.color_ramp.elements[1].position=.78; ramp.color_ramp.elements[1].color=(*[min(c*1.45,1) for c in color],1)
    wave=n.new('ShaderNodeTexWave'); wave.wave_type='BANDS'; wave.bands_direction='Z'; wave.inputs['Scale'].default_value=13; wave.inputs['Distortion'].default_value=5; wave.inputs['Detail'].default_value=4
    l.new(wave.outputs['Color'],ramp.inputs[0]); l.new(ramp.outputs[0],p.inputs['Base Color'])
    if name=='Sand':
        l.remove(p.inputs['Base Color'].links[0])
    else:
        ramp.color_ramp.elements[0].color=(*[c*.88 for c in color],1)
        ramp.color_ramp.elements[1].color=(*[min(c*1.09,1) for c in color],1)
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.32; b.inputs['Distance'].default_value=.16
    l.new(t.outputs['Fac'],b.inputs['Height']); l.new(b.outputs['Normal'],p.inputs['Normal'])
    tc=n.new('ShaderNodeTexCoord')
    l.new(tc.outputs['Object'],t.inputs['Vector'])
    t.inputs['Detail'].default_value=5
    grain=n.new('ShaderNodeTexNoise'); grain.inputs['Scale'].default_value=65 if name=='Sand' else 24
    l.new(tc.outputs['Object'],grain.inputs['Vector'])
    fine=n.new('ShaderNodeBump'); fine.inputs['Strength'].default_value=.38; fine.inputs['Distance'].default_value=.065
    l.new(grain.outputs['Fac'],fine.inputs['Height']); l.new(b.outputs['Normal'],fine.inputs['Normal']); l.new(fine.outputs['Normal'],p.inputs['Normal'])
    tint=n.new('ShaderNodeValToRGB')
    tint.color_ramp.elements[0].color=(*[c*.65 for c in color],1)
    tint.color_ramp.elements[1].color=(*[min(c*1.25,1) for c in color],1)
    l.new(t.outputs['Fac'],tint.inputs[0])
    if name=='Sand':
        l.new(tint.outputs[0],p.inputs['Base Color'])
    else:
        mix=n.new('ShaderNodeMixRGB'); mix.blend_type='MIX'; mix.inputs[0].default_value=.65
        l.new(ramp.outputs[0],mix.inputs[1]); l.new(tint.outputs[0],mix.inputs[2]); l.new(mix.outputs[0],p.inputs['Base Color'])
    # P11: spatially varying roughness and directional micro-relief.
    rough=n.new('ShaderNodeMapRange')
    rough.inputs['To Min'].default_value=.66 if name=='Sand' else .57
    rough.inputs['To Max'].default_value=.94
    l.new(t.outputs['Fac'],rough.inputs['Value'])
    l.new(rough.outputs['Result'],p.inputs['Roughness'])
    if name=='Sand':
        ripple=n.new('ShaderNodeTexWave'); ripple.wave_type='BANDS'; ripple.bands_direction='X'
        ripple.inputs['Scale'].default_value=8
        ripple.inputs['Distortion'].default_value=3
        ripple.inputs['Detail'].default_value=3
        l.new(tc.outputs['Object'],ripple.inputs['Vector'])
        relief=n.new('ShaderNodeBump'); relief.inputs['Strength'].default_value=.24
        relief.inputs['Distance'].default_value=.035
        l.new(ripple.outputs['Fac'],relief.inputs['Height'])
        l.new(fine.outputs['Normal'],relief.inputs['Normal'])
        l.new(relief.outputs['Normal'],p.inputs['Normal'])
    return m
sand=mat('Sand',(.48,.29,.13),18)
rock=mat('Sandstone',(.36,.19,.09),7)
def height(x,y): return 2.8*math.sin(x*.065+y*.025)+1.25*math.cos(y*.11-x*.035)+.65*math.sin(x*.19+y*.12)
def mesh(name,v,f,m):
    d=bpy.data.meshes.new(name); d.from_pydata(v,[],f); d.update(); d.materials.append(m)
    for poly in d.polygons: poly.use_smooth=True
    o=bpy.data.objects.new(name,d); bpy.context.collection.objects.link(o); return o
N=120
v=[(x*180/N-90,y*240/N-120,height(x*180/N-90,y*240/N-120)) for y in range(N+1) for x in range(N+1)]
f=[(i,i+1,i+N+2,i+N+1) for y in range(N) for x in range(N) for i in [y*(N+1)+x]]
mesh('Dunes',v,f,sand)
protos=[]
for k in range(8):
    v=[]; f=[]; R=64; S=48
    for j in range(R+1):
        z=j/R
        for i in range(S):
            a=i*math.tau/S
            r=(1-.53*z)*(.85+.24*math.sin(a*3+k+z*3)+.045*math.sin(z*38+k)+.09*math.cos(a*7+z*13))
            # Eroded ledges and angular vertical fractures.
            ledge=.065*math.tanh(5*math.sin(z*53+k*.7))
            fissure=.12*max(0,math.cos(a*9+k+z*1.8))**12
            r=max(.12,r+ledge-fissure)
            v.append((r*math.cos(a)+.15*z*math.sin(k),r*math.sin(a),z*3 + .09*z**5*math.sin(a*3+k)))
    for j in range(R):
        for i in range(S):
            q=j*S+i; w=j*S+(i+1)%S; f.append((q,w,w+S,q+S))
    f.append(tuple(reversed(range(S))))
    top=len(v)
    v.append((.15*math.sin(k),0,2.95))
    for i in range(S): f.append((R*S+i,R*S+(i+1)%S,top))
    o=mesh('Pillar_%02d'%k,v,f,rock); protos.append(o.data); bpy.data.objects.remove(o,do_unlink=True)
for i in range(115):
    x=random.uniform(-80,80); y=random.uniform(-95,110)
    if abs(x)<8: x+=15 if x>=0 else -15
    o=bpy.data.objects.new('Rock_%03d'%i,protos[i%8]); bpy.context.collection.objects.link(o)
    o.location=(x,y,height(x,y)-.2); s=random.uniform(1.1,4); o.scale=(s*random.uniform(.8,1.8),s*random.uniform(.8,1.4),s*random.uniform(.45,1.6)); o.rotation_euler.z=random.random()*math.tau
# Layered canyon buttresses, sharing existing mesh prototypes.
rng=random.Random(805)
for side in (-1,1):
    for j in range(19):
        y=-22+j*7.2
        x=side*(32+8*math.sin(j*.42)+rng.uniform(-3,3))
        o=bpy.data.objects.new('Canyon_%s_%02d'%(side,j),protos[j%8])
        bpy.context.collection.objects.link(o)
        o.location=(x,y,height(x,y)-1.5)
        o.scale=(rng.uniform(7,13),rng.uniform(6,10),rng.uniform(5,10))
        o.rotation_euler.z=rng.uniform(-.5,.5)
for k in range(8):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1)
    o=bpy.context.object; o.data.materials.append(rock)
    d=o.data
    for j in range(250):
        x=random.uniform(-85,85); y=random.uniform(-110,110); s=random.uniform(.12,.65)
        p=bpy.data.objects.new('Debris',d); bpy.context.collection.objects.link(p); p.location=(x,y,height(x,y)); p.scale=(s,s*.7,s*.45)
    bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.object.camera_add(location=(2,-68,8))
cam=bpy.context.object; cam.rotation_euler=(Vector((0,20,7))-cam.location).to_track_quat('-Z','Y').to_euler()
sc=bpy.context.scene; sc.camera=cam; cam.data.lens=28
bpy.ops.object.light_add(type='SUN',location=(0,0,30)); sun=bpy.context.object; sun.rotation_euler=(.65,-.6,-.5); sun.data.energy=3.2; sun.data.angle=.035
sc.world=bpy.data.worlds.new('Desert Sky'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.52,.68,.92,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value=.22
sky=sc.world.node_tree.nodes.new('ShaderNodeTexSky'); sky.sky_type='MULTIPLE_SCATTERING'; sky.sun_elevation=math.radians(28); sky.sun_rotation=math.radians(130); sky.sun_disc=False
if hasattr(sky,'dust_density'): sky.dust_density=1.5
sc.world.node_tree.links.new(sky.outputs['Color'],sc.world.node_tree.nodes['Background'].inputs[0])
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,15,18))
fog=bpy.context.object; fog.name='Atmospheric dust'; fog.dimensions=(220,270,45)
fm=bpy.data.materials.new('Dust volume'); fm.use_nodes=True; fn=fm.node_tree.nodes; fl=fm.node_tree.links; fn.clear(); out=fn.new('ShaderNodeOutputMaterial'); vol=fn.new('ShaderNodeVolumePrincipled'); vol.inputs['Density'].default_value=.0035; vol.inputs['Color'].default_value=(.75,.58,.38,1); vol.inputs['Anisotropy'].default_value=.35; fl.new(vol.outputs['Volume'],out.inputs['Volume']); fog.data.materials.append(fm)
sc.render.engine='CYCLES'; sc.cycles.samples=32; sc.cycles.use_denoising=True; sc.render.resolution_x=1280; sc.render.resolution_y=720; sc.render.resolution_percentage=100
# P12: physically consistent sun/sky direction and cinematic color management.
elevation=math.radians(22)
azimuth=math.radians(130)
direction=Vector((math.cos(elevation)*math.cos(azimuth),math.cos(elevation)*math.sin(azimuth),math.sin(elevation)))
sun.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
sun.data.angle=math.radians(.65)
sun.data.color=(1.0,.84,.65)
sky.sun_elevation=elevation
sky.sun_rotation=azimuth
sc.view_settings.view_transform='AgX'
sc.view_settings.exposure=0.0
sc.cycles.samples=64
# Export lighting settings separately for real-time engines.
import json
with open('wind-output/lighting.json','w') as fp:
    json.dump({'sun_direction_blender':list(direction),'sun_color':list(sun.data.color),'sun_energy_blender':sun.data.energy,'sun_angular_diameter_degrees':.65,'sky_elevation_degrees':22,'sky_azimuth_degrees':130,'view_transform':'AgX','exposure_ev':0,'fog_density':.0035,'note':'Engine-specific light intensity conversion required'},fp,indent=2)
bpy.ops.wm.save_as_mainfile(filepath='wind-output/wind.blend')
bpy.ops.object.select_all(action='DESELECT')
for o in sc.objects:
    if o.type=='MESH' and o.name!='Atmospheric dust': o.select_set(True)
bpy.ops.export_scene.gltf(filepath='wind-output/wind.glb',use_selection=True)
# Export reusable mobile texture swatches using the actual procedural materials.
# Plane UVs provide a repeatable planar sample, not a unique mesh unwrap.
import os
selected=[o for o in sc.objects if o.select_get()]
for name,source in [('sand',sand),('sandstone',rock)]:
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.mesh.primitive_plane_add(size=4,location=(0,0,-100))
    plane=bpy.context.object
    m=source.copy(); plane.data.materials.append(m)
    nodes=m.node_tree.nodes; links=m.node_tree.links
    p=nodes.get('Principled BSDF')
    out=next(n for n in nodes if n.type=='OUTPUT_MATERIAL')
    for channel,kind,res in [('basecolor','DIFFUSE',2048),('normal','NORMAL',2048),('roughness','ROUGHNESS',1024)]:
        img=bpy.data.images.new(name+'_'+channel,width=res,height=res,alpha=False)
        if channel!='basecolor': img.colorspace_settings.name='Non-Color'
        node=nodes.new('ShaderNodeTexImage'); node.image=img; nodes.active=node
        sc.cycles.samples=8
        if kind=='DIFFUSE':
            bpy.ops.object.bake(type=kind,pass_filter={'COLOR'},margin=8)
        else:
            bpy.ops.object.bake(type=kind,margin=8)
        img.filepath_raw=os.path.abspath('wind-output/'+name+'_'+channel+'.png')
        img.file_format='PNG'; img.save()
        nodes.remove(node)
    bpy.data.objects.remove(plane,do_unlink=True)
sc.cycles.samples=64

sc.render.filepath='wind-output/preview.png'; bpy.ops.render.render(write_still=True)

# Mobile variant: preserve the original procedural .blend and preview.
from mathutils import Vector
mobile={}
for name in ('sand','sandstone'):
    m=bpy.data.materials.new('Mobile_'+name); m.use_nodes=True
    n=m.node_tree.nodes; l=m.node_tree.links; p=n.get('Principled BSDF')
    for channel in ('basecolor','normal','roughness'):
        im=bpy.data.images.load(os.path.abspath('wind-output/'+name+'_'+channel+'.png'),check_existing=True)
        im.colorspace_settings.name='sRGB' if channel=='basecolor' else 'Non-Color'
        t=n.new('ShaderNodeTexImage'); t.image=im; t.extension='REPEAT'
        if channel=='normal':
            normal=n.new('ShaderNodeNormalMap'); l.new(t.outputs['Color'],normal.inputs['Color']); l.new(normal.outputs['Normal'],p.inputs['Normal'])
        else: l.new(t.outputs['Color'],p.inputs['Base Color' if channel=='basecolor' else 'Roughness'])
    mobile[name]=m
seen=set()
for o in selected:
    if o.type!='MESH' or o.data.name in seen: continue
    d=o.data; seen.add(d.name)
    is_sand=o.name=='Dunes'
    uv=d.uv_layers.active or d.uv_layers.new(name='MobileUV')
    for poly in d.polygons:
        axis=max(range(3),key=lambda i:abs(poly.normal[i]))
        for li in poly.loop_indices:
            co=d.vertices[d.loops[li].vertex_index].co
            if is_sand or axis==2: u,v=co.x,co.y
            elif axis==0: u,v=co.y,co.z
            else: u,v=co.x,co.z
            uv.data[li].uv=(u/4,v/4)
    d.materials.clear(); d.materials.append(mobile['sand' if is_sand else 'sandstone'])
bpy.ops.object.select_all(action='DESELECT')
for o in selected: o.select_set(True)
bpy.context.view_layer.objects.active=selected[0]
bpy.ops.export_scene.gltf(filepath='wind-output/wind_mobile.glb',use_selection=True)
assert os.path.getsize('wind-output/wind_mobile.glb')>0

# P10: matched-camera material parity reference and geometry budget report.
import json
from collections import Counter
sc.render.filepath='wind-output/preview_mobile_materials.png'
bpy.ops.render.render(write_still=True)
meshes={o.data.name:o.data for o in selected if o.type=='MESH'}
for d in meshes.values(): d.calc_loop_triangles()
counts=Counter(o.data.name for o in selected if o.type=='MESH')
report={'mesh_instances':sum(counts.values()),'unique_meshes':len(meshes),
        'unique_triangles':sum(len(d.loop_triangles) for d in meshes.values()),
        'instanced_triangles':sum(len(d.loop_triangles)*counts[n] for n,d in meshes.items()),
        'mobile_glb_bytes':os.path.getsize('wind-output/wind_mobile.glb'),
        'reference_renderer':'Cycles CPU; not Android performance measurement',
        'texture_files':{n:os.path.getsize('wind-output/'+n) for n in os.listdir('wind-output') if n.endswith('.png')},
        'comparison':['preview.png','preview_mobile_materials.png']}
with open('wind-output/quality_report.json','w') as fp: json.dump(report,fp,indent=2)
