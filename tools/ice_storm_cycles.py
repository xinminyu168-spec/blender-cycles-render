import bpy, math, random, os, json
from mathutils import Vector
from math import sin,cos,pi
from pathlib import Path
random.seed(1129)
out=Path(os.environ.get('ICE_OUTPUT','ice_output')).resolve();out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=24;s.cycles.use_denoising=True
s.cycles.max_bounces=8;s.cycles.transmission_bounces=6;s.cycles.transparent_max_bounces=6
s.render.resolution_x=960;s.render.resolution_y=540;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.image_settings.color_depth='16'
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.25
def mat(name,color,rough,metal=0,trans=0,ior=1.31):
 m=bpy.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough
 p.inputs['Metallic'].default_value=metal;p.inputs['Transmission Weight'].default_value=trans;p.inputs['IOR'].default_value=ior
 return m,p
ice,p=mat('ICE | bulk dielectric',(.46,.74,.85),.16,0,.68)
n=ice.node_tree.nodes;l=ice.node_tree.links
tc=n.new('ShaderNodeTexCoord');v=n.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=6;l.new(tc.outputs['Generated'],v.inputs['Vector'])
r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.012;r.color_ramp.elements[0].color=(.75,.92,1,1);r.color_ramp.elements[1].position=.085;r.color_ramp.elements[1].color=(.17,.45,.61,1)
l.new(v.outputs['Distance'],r.inputs[0]);l.new(r.outputs[0],p.inputs['Base Color'])
noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=35;noise.inputs['Detail'].default_value=3;l.new(tc.outputs['Generated'],noise.inputs['Vector'])
b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.22;b.inputs['Distance'].default_value=.025;l.new(noise.outputs['Fac'],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
frost,p=mat('ICE | opaque frost',(.52,.73,.82),.42,0,.1)
n=frost.node_tree.nodes;l=frost.node_tree.links
noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=28;noise.inputs['Detail'].default_value=4
b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.28;b.inputs['Distance'].default_value=.065;l.new(noise.outputs['Fac'],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
plate,p=mat('ICE | frozen lake',(.12,.28,.39),.18,0,.22)
p.inputs['Coat Weight'].default_value=.4
n=plate.node_tree.nodes;l=plate.node_tree.links
noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=45;noise.inputs['Detail'].default_value=3
b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.18;b.inputs['Distance'].default_value=.025;l.new(noise.outputs['Fac'],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
snow,_=mat('ICE | snow dust',(.63,.76,.83),.78)
dark,_=mat('Ground | wet dark stone',(.045,.065,.08),.35)
def mesh(name,verts,faces,mats):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
 for m in mats:me.materials.append(m)
 return me
def obj(name,me,loc=(0,0,0),scale=(1,1,1),rot=(0,0,0)):
 o=bpy.data.objects.new(name,me);s.collection.objects.link(o);o.location=loc;o.scale=scale;o.rotation_euler=rot;return o
def prism(poly,z0,z1,materials,name):
 n=len(poly);vs=[(x,y,z) for z in [z0,z1] for x,y in poly]
 fs=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 m=mesh(name,vs,fs,materials)
 for f in m.polygons:
  if f.index!=1 and len(materials)>1:f.material_index=1
 return m
def clip(poly,nx,ny,limit):
 result=[]
 for a,b in zip(poly,poly[1:]+poly[:1]):
  da=a[0]*nx+a[1]*ny-limit;db=b[0]*nx+b[1]*ny-limit
  if da<=0:result.append(a)
  if (da<0 and db>0) or (da>0 and db<0):
   t=da/(da-db);result.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
 return result
# Actual Voronoi geometry, not texture-only cracks.
seeds=[(x+random.uniform(-.65,.65),y+random.uniform(-.65,.65)) for x in range(-18,19,2) for y in range(-19,34,2)]
for i,(x,y) in enumerate(seeds):
 poly=[(-20,-21),(20,-21),(20,35),(-20,35)]
 for j,(u,v) in enumerate(seeds):
  if i==j or abs(u-x)>7 or abs(v-y)>7:continue
  poly=clip(poly,u-x,v-y,(u*u+v*v-x*x-y*y)/2)
  if len(poly)<3:break
 if len(poly)<3:continue
 shrink=random.uniform(.91,.985);poly=[((a-x)*shrink,(b-y)*shrink) for a,b in poly]
 edge=max(0,(abs(x)-4)/15);h=random.uniform(-.09,.12)+edge*random.uniform(.05,.75)
 m=prism(poly,-.35,0,[plate if abs(x)<10 else frost,ice],'Ice slab')
 o=obj('Lake cell %04d'%i,m,(x,y,h),rot=(random.uniform(-.02,.02),random.uniform(-.03,.03),0))
 # bevel world-space edges and create true highlights
 if abs(y)<14 and abs(x)<11:
  mod=o.modifiers.new('Edge bevel','BEVEL');mod.width=.018;mod.segments=1
ground=prism([(-70,-70),(70,-70),(70,90),(-70,90)],-.65,-.6,[dark],'base')
obj('Under ice',ground)
# Shared crystal prototypes. Narrow facets, broken tips, slight irregularity.
prototypes=[]
for k in range(8):
 ns=random.choice([5,6,7]);v=[]
 for z,rad in [(-.5,.65),(-.18,1),(.31,.77)]:
  for j in range(ns):
   a=2*pi*j/ns; rr=rad*random.uniform(.86,1.12);v.append((rr*cos(a),rr*sin(a),z+random.uniform(-.07,.07)))
 v.append((random.uniform(-.25,.25),random.uniform(-.2,.2),random.uniform(.58,.8)))
 f=[tuple(reversed(range(ns)))]
 for ring in range(2):
  for j in range(ns): f.append((ring*ns+j,ring*ns+(j+1)%ns,(ring+1)*ns+(j+1)%ns,(ring+1)*ns+j))
 for j in range(ns):f.append((2*ns+j,2*ns+(j+1)%ns,3*ns))
 me=mesh('Shared crystal %02d'%k,v,f,[ice,frost])
 for face in me.polygons:
  if random.random()<.23:face.material_index=1
 prototypes.append(me)
# Central cluster, not a ring or a fantasy glowing orb.
for i in range(17):
 a=i*2.39996; rr=random.uniform(.05,1.55)
 o=obj('Main crystal %02d'%i,prototypes[i%8],(rr*cos(a),10+rr*sin(a),5.7+random.uniform(-.7,.7)),(random.uniform(.38,.85),random.uniform(.38,.85),random.uniform(1.8,4.2)),(random.uniform(-.55,.55),random.uniform(-.55,.55),a))
# Large broken pieces at varying depths, small ones densely clustered in wind streams.
for i in range(1050):
 a=random.uniform(0,2*pi); rr=random.uniform(2.5,17); h=random.uniform(.65,12)
 # open center; two turbulent ribbons with widely dispersed individual pieces
 if i%3==0:
  rr=random.uniform(3,11);h=4.7+2.4*sin(a*1.5)+random.uniform(-1.2,1.2)
 x=rr*cos(a);y=10+rr*sin(a)
 q=random.uniform(.24,.75) if i<65 else random.uniform(.045,.23) if i<400 else random.uniform(.008,.07)
 if i<10:q*=1.8
 o=obj('Drift ice %04d'%i,random.choice(prototypes),(x,y,h),(q,q*random.uniform(.55,1.15),q*random.uniform(.7,2.5)),tuple(random.uniform(-pi,pi) for _ in range(3)))
# Near-ground shards and staggered banks from the very same prototypes.
for i in range(240):
 x=random.choice([-1,1])*random.uniform(4.5,19); y=random.uniform(-17,30);z=random.uniform(.05,.55)
 q=random.uniform(.08,.55)
 obj('Shore shard %03d'%i,random.choice(prototypes),(x,y,z),(q,q,q*random.uniform(.6,2.3)),(random.uniform(-.6,.6),random.uniform(-.6,.6),random.uniform(-pi,pi)))
# Snow dust uses one shared tiny octahedron, no large glowing sprites.
dust=mesh('Snow grain',[(0,0,1),(0,0,-1),(1,0,0),(-1,0,0),(0,1,0),(0,-1,0)],[(0,2,4),(0,4,3),(0,3,5),(0,5,2),(1,4,2),(1,3,4),(1,5,3),(1,2,5)],[snow])
for i in range(1700):
 a=random.uniform(0,2*pi);rr=random.uniform(1.5,22);q=random.uniform(.006,.025)
 obj('Snow grain %04d'%i,dust,(rr*cos(a),8+rr*sin(a),random.uniform(.15,13)),(q,q,q))
# Procedural terrain silhouette from coarse low-poly crest strips, no complex sculpted mountains.
for side in [-1,1]:
 vs=[];fs=[]
 for row in range(4):
  for j in range(28):
   x=side*(16+row*4+random.uniform(-1,1));y=-15+j*2.6;z=max(0,row*1.45+random.uniform(-.5,1.5));vs.append((x,y,z))
 for row in range(3):
  for j in range(27):
   a=row*28+j;fs.extend([(a,a+1,a+29),(a,a+29,a+28)])
 obj('Distant low ice bank',mesh('bank',vs,fs,[frost]))
world=bpy.data.worlds.new('Polar dusk');s.world=world;world.use_nodes=True;bg=world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.07,.125,.22,1);bg.inputs[1].default_value=.32
def area(name,loc,target,power,color,size,sy=None):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.color=color;d.shape='RECTANGLE' if sy else 'DISK';d.size=size
 if sy:d.size_y=sy
 o=bpy.data.objects.new(name,d);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
area('Soft cyan key',(-8,3,14),(0,10,3),3200,(.48,.78,1),9)
area('Silver rim',(7,18,11),(0,7,3),4600,(.69,.83,1),6)
area('Low warm contrast',(9,-2,4),(0,8,2),900,(1,.57,.33),5)
area('Ice reflection strip',(-14,9,5),(0,7,1),1800,(.32,.66,1),12,2)
# Pale distant aurora ribbon, actual mesh emission with procedural intensity, not a cosmic ring.
aur=bpy.data.materials.new('Aurora | restrained emission');aur.use_nodes=True
n=aur.node_tree.nodes;l=aur.node_tree.links;n.clear();outn=n.new('ShaderNodeOutputMaterial');em=n.new('ShaderNodeEmission');em.inputs['Color'].default_value=(.08,.56,.38,1);em.inputs['Strength'].default_value=.35
tr=n.new('ShaderNodeBsdfTransparent');mix=n.new('ShaderNodeMixShader');tex=n.new('ShaderNodeTexCoord');sep=n.new('ShaderNodeSeparateXYZ');l.new(tex.outputs['UV'],sep.inputs[0]);ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=0;ramp.color_ramp.elements[0].color=(.1,.1,.1,1);ramp.color_ramp.elements[1].position=1;ramp.color_ramp.elements[1].color=(0,0,0,1);mid=ramp.color_ramp.elements.new(.22);mid.color=(.65,.65,.65,1);l.new(sep.outputs['Y'],ramp.inputs[0]);l.new(ramp.outputs[0],mix.inputs[0]);l.new(tr.outputs[0],mix.inputs[1]);l.new(em.outputs[0],mix.inputs[2]);l.new(mix.outputs[0],outn.inputs[0])
vs=[];fs=[]
for j in range(65):
 x=-38+j*76/64; y=36+4*sin(x*.18);z=12+3*sin(x*.11)
 vs.extend([(x,y,z),(x,y,z+7+1.5*sin(x*.27))])
for j in range(64):fs.append((2*j,2*j+2,2*j+3,2*j+1))
me=mesh('Aurora curtain',vs,fs,[aur]);uv=me.uv_layers.new()
for poly in me.polygons:
 for li in poly.loop_indices:
  vi=me.loops[li].vertex_index;uv.data[li].uv=(vi//2/64,vi%2)
obj('Aurora distant',me)
# Atmospheric scattering is a real low-density volume restricted to scene bounds.
vol=bpy.data.materials.new('Air | light scattering');vol.use_nodes=True;n=vol.node_tree.nodes;l=vol.node_tree.links;n.clear();a=n.new('ShaderNodeOutputMaterial');v=n.new('ShaderNodeVolumeScatter');v.inputs['Density'].default_value=.004;v.inputs['Color'].default_value=(.63,.77,.9,1);v.inputs['Anisotropy'].default_value=.25;l.new(v.outputs[0],a.inputs['Volume'])
bpy.ops.mesh.primitive_cube_add(size=2,location=(0,8,7));o=bpy.context.object;o.name='Atmospheric volume';o.scale=(25,30,15);o.data.materials.append(vol)
bpy.ops.object.camera_add(location=(0,-16,2.4));cam=bpy.context.object;cam.rotation_euler=(Vector((0,10,4.6))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=29;cam.data.clip_end=150;s.camera=cam
# Save exact renderable geometry first. Do not claim this as an Android runtime result.
s.render.filepath=str(out/'IceStorm_cycles_preview.png');bpy.ops.wm.save_as_mainfile(filepath=str(out/'IceStorm.blend'))
print('ICE_GEOMETRY_READY',json.dumps({'objects':len(s.objects),'crystal_prototypes':len(prototypes),'floating_fragments':1050,'snow_instances':1700,'engine':s.render.engine,'samples':s.cycles.samples}),flush=True)
bpy.ops.render.render(write_still=True)
assert (out/'IceStorm_cycles_preview.png').stat().st_size>1000
print('ICE_CYCLES_RENDER_COMPLETE',flush=True)
