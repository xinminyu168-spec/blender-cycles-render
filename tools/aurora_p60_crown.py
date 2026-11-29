import bpy, math, json
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import sin,cos,pi
s=bpy.context.scene;s.frame_set(49)
out=Path('aurora_p60_output').resolve();out.mkdir(exist_ok=True)
original={o.name:tuple(tuple(r) for r in o.matrix_world) for o in s.objects if o.type=='MESH'}
lens=bpy.data.objects['P59 artistic refraction field'];lens.hide_render=True;lens.hide_viewport=True
for o in s.objects:
    if o.name.startswith('P59 prong inlay'):
        o.hide_render=True;o.hide_viewport=True
core=bpy.data.objects['CROWN_hovering_core']
corners=[core.matrix_world@Vector(v) for v in core.bound_box]
lo=Vector(tuple(min(v[k] for v in corners) for k in range(3)))
hi=Vector(tuple(max(v[k] for v in corners) for k in range(3)))
c=(lo+hi)/2;extent=(hi-lo)/2
def mat(name,base,rough,metal=0,emit=0,trans=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*base,1)
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*base,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    p.inputs['Emission Color'].default_value=(*base,1);p.inputs['Emission Strength'].default_value=emit
    p.inputs['Transmission Weight'].default_value=trans;p.inputs['IOR'].default_value=1.46
    return m
amber=mat('P60 | honey amber crystal',(.62,.22,.035),.17,.18,.24,.38)
dark=mat('P60 | dark internal amber facets',(.20,.055,.009),.24,.36,.07,.15)
bright=mat('P60 | thin refractive champagne facets',(.92,.53,.11),.13,.12,.6,.42)
gold=mat('P60 | brushed champagne alloy',(.58,.32,.10),.31,.86)
gunmetal=mat('P60 | blackened bronze alloy',(.075,.045,.022),.46,.82)
glow=mat('P60 | warm narrow energy traces',(.88,.35,.045),.3,.25,1.4)
# Preserve original core datablock in the native project, replace geometry in place.
old=core.data;old.name='P59 core backup';old.use_fake_user=True
# 8-sided staggered tapered gemstone, with bevel-like narrow girdle facets.
rings=[(-.91,.16),(-.69,.45),(-.23,.91),(-.075,1.0),(.075,1.0),(.23,.91),(.69,.45),(.91,.16)]
N=8;vs=[];fs=[];mi=[]
inv=core.matrix_world.inverted()
for j,(z,r) in enumerate(rings):
    for i in range(N):
        a=2*pi*i/N
        shift=.025*sin(i*2.1+j*.7) if j not in (3,4) else 0
        p=c+Vector((extent.x*r*cos(a),extent.y*r*sin(a),extent.z*(z+shift)))
        vs.append(tuple(inv@p))
vs.extend([tuple(inv@(c+Vector((0,0,-extent.z)))),tuple(inv@(c+Vector((0,0,extent.z))))])
for j in range(len(rings)-1):
    for i in range(N):
        a=j*N+i;b=j*N+(i+1)%N
        fs.append((a,b,b+N,a+N));mi.append(2 if j in (2,4) else 1 if (i+2*j)%5==0 else 0)
for i in range(N):
    fs.append((len(vs)-2,(i+1)%N,i));mi.append(i%2)
    a=(len(rings)-1)*N+i;b=(len(rings)-1)*N+(i+1)%N
    fs.append((len(vs)-1,a,b));mi.append(0 if i%2 else 2)
me=bpy.data.meshes.new('P60 core precision faceted');me.from_pydata(vs,[],fs);me.update()
for m in (amber,dark,bright):me.materials.append(m)
core.data=me
for p,i in zip(me.polygons,mi):p.material_index=i
for slot,m in zip(core.material_slots,(amber,dark,bright)):slot.link='DATA';slot.material=m
# Native Blender curve bevels for stepped engraved tracks; ray cast onto evaluated surfaces.
col=bpy.data.collections.new('P60 crown precision detailing');s.collection.children.link(col)
def tube(name,points,mat,r):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=1;cu.bevel_depth=r;cu.bevel_resolution=2
    sp=cu.splines.new('POLY');sp.points.add(len(points)-1)
    for p,co in zip(sp.points,points):p.co=(*co,1)
    ob=bpy.data.objects.new(name,cu);col.objects.link(ob);cu.materials.append(mat);return ob
details=[];counts={}
dg=bpy.context.evaluated_depsgraph_get()
for ob in list(s.objects):
    if not ob.name.startswith('CROWN_prong_') or ob.type!='MESH':continue
    ev=ob.evaluated_get(dg);mesh=ev.to_mesh();world=[ev.matrix_world@v.co for v in mesh.vertices]
    faces=[tuple(p.vertices) for p in mesh.polygons]
    bvh=BVHTree.FromPolygons(world,faces)
    xmin=min(v.x for v in world);xmax=max(v.x for v in world);ymin=min(v.y for v in world);zmin=min(v.z for v in world);zmax=max(v.z for v in world)
    width=xmax-xmin;height=zmax-zmin
    if height<2 or width<.1:ev.to_mesh_clear();continue
    def surface(x,z,offset):
        p,n,idx,d=bvh.ray_cast(Vector((x,ymin-2,z)),Vector((0,1,0)))
        return None if p is None else p+n*offset
    def row(t):
        z=zmin+height*t
        hits=[xmin+width*i/100 for i in range(101) if surface(xmin+width*i/100,z,0) is not None]
        return (min(hits),max(hits),z) if len(hits)>5 else None
    before=len(details)
    for side in (.24,.76):
        points=[]
        for i in range(43):
            t=.08+.74*i/42;rr=row(t)
            if not rr:continue
            a,b,z=rr;frac=side+(.5-side)*.2*sin(t*pi)
            p=surface(a+(b-a)*frac,z,.024)
            if p is not None:points.append(p)
        if len(points)>5:
            details.append(tube('P60 dark recess '+ob.name+str(side),points,gunmetal,.057))
            # Metal highlight offset slightly toward camera, not coplanar with recess.
            details.append(tube('P60 gold track '+ob.name+str(side),[p+Vector((0,-.035,0)) for p in points],gold,.026))
    for t in (.20,.41,.61):
        rr=row(t)
        if not rr:continue
        a,b,z=rr;pts=[]
        for i in range(17):
            x=a+(b-a)*(.24+.52*i/16);p=surface(x,z,.032)
            if p is not None:pts.append(p)
        if len(pts)>8:details.append(tube('P60 bridge '+ob.name+str(t),pts,gold,.031))
    rr=row(.46)
    if rr:
        a,b,z=rr;pts=[surface(a+(b-a)*f,z,.055) for f in (.43,.50,.57)]
        if all(p is not None for p in pts):details.append(tube('P60 luminous insert '+ob.name,pts,glow,.043))
    ev.to_mesh_clear();counts[ob.name]=len(details)-before
# Thin girdle band integrated at the center gemstone's existing maximum radius.
for z in (-.055,.055):
    pts=[c+Vector((extent.x*1.012*cos(2*pi*i/N),extent.y*1.012*sin(2*pi*i/N),extent.z*z)) for i in range(N+1)]
    details.append(tube('P60 core metallic girdle '+str(z),pts,gold,.036))
# Preserve existing architecture, replace only core mesh and the rejected lens/inlays visibility.
assert all(tuple(tuple(r) for r in bpy.data.objects[k].matrix_world)==v for k,v in original.items())
s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=True;s.cycles.max_bounces=10;s.cycles.transmission_bounces=6
s.render.image_settings.file_format='PNG';s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=100
s.render.filepath=str(out/'P60_main.png')
main=s.camera
bpy.ops.wm.save_as_mainfile(filepath=str(out/'P60_Aurora.blend'))
bpy.ops.render.render(write_still=True)
# Separate camera for model quality review; main camera remains unchanged in saved project.
camdata=bpy.data.cameras.new('P60 detail camera');cam=bpy.data.objects.new('P60 detail camera',camdata);s.collection.objects.link(cam)
direction=(main.location-c).normalized()
cam.location=c+direction*28+Vector((2,0,2))
cam.rotation_euler=(c-Vector((0,0,1.2))-cam.location).to_track_quat('-Z','Y').to_euler();camdata.lens=42;camdata.clip_end=400
s.camera=cam;s.render.filepath=str(out/'P60_detail.png');bpy.ops.render.render(write_still=True);s.camera=main
bpy.ops.object.select_all(action='DESELECT')
for ob in s.objects:
    if ob.type in {'MESH','CURVE'} and not ob.hide_render and not ob.name.startswith(('P58 aurora','P58 local crown volume')):ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/'P60_Aurora.glb'),export_format='GLB',use_selection=True,export_apply=True,export_animations=True)
(out/'qa.json').write_text(json.dumps({'source':'P59_Aurora.blend','blender':bpy.app.version_string,'engine':'CYCLES','original_meshes_preserved':len(original),'transforms_preserved':True,'original_core_faces':len(old.polygons),'new_core_faces':len(me.polygons),'core_vertices':len(me.vertices),'surface_track_counts':counts,'new_detail_curves':len(details),'rejected_lens_disabled':True,'procedural_materials_baked':False,'runtime_verified':False},indent=2))
