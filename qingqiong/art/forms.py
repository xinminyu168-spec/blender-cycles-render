"""Blender 5.3, background. SI coordinates, x left/right, y up, z near.
Create the fauna as volumetric, continuous skins plus fitted accessories.
The web pack stores quantized vertices, normals, sRGB pigments and indexed faces."""
import bpy, sys, math, random, struct, gzip
from mathutils import Vector as V, Matrix, Euler, noise
from math import pi,sin,cos,exp,sqrt
from pathlib import Path
random.seed(207)
dest=Path(__file__).resolve().parents[1]/'assets'
random.seed(127)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
def deselect():
 for o in bpy.context.selected_objects:o.select_set(False)
def active(o):
 deselect();o.select_set(True);bpy.context.view_layer.objects.active=o
def mesh(name,v,f,col):
 m=bpy.data.meshes.new(name)
 m.from_pydata(v,[],f);m.update()
 ob=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(ob)
 if col is not None:paint(ob,col)
 return ob
def paint(ob,col):
 c=ob.data.color_attributes.new(name='color',type='BYTE_COLOR',domain='POINT')
 for p in ob.data.vertices:
  a=col(*p.co) if callable(col) else col
  rgb=bytes.fromhex(a) if isinstance(a,str) else a
  c.data[p.index].color_srgb=(*[max(0,min(1,i/255)) for i in rgb],1.)
def egg(p,r,c=None,a=0,b=0,n=16):
 # swept latitudes around the vertical axis
 M=Euler((b,0,a)).to_matrix()
 v=[M@V((r[0]*cos(j*2*pi/n)*cos(t),r[1]*sin(t),-r[2]*sin(j*2*pi/n)*cos(t)))+V(p) for i in range(n//2+1) for t in [pi*(i/(n//2)-.5)] for j in range(n)]
 f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(n//2) for j in range(n)]
 return mesh('volume',v,f,c)
def tube(path,c=None,n=10):
 v=[];f=[];perp=None
 for i,row in enumerate(path):
  p=V(row[:3]);d=V(path[min(i+1,len(path)-1)][:3])-V(path[max(0,i-1)][:3]);d.normalize()
  if perp is None:perp=d.orthogonal()
  u=d.cross(perp).normalized();perp=u.cross(d).normalized()
  for j in range(n):
   t=j*2*pi/n;v.append(p+perp*(row[3]*cos(t))+u*(row[-1]*sin(t)))
   if i:f.append(((i-1)*n+j,(i-1)*n+(j+1)%n,i*n+(j+1)%n,i*n+j))
 f += [tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))]
 return mesh('sweep',v,f,c)
def join(obs):
 active(obs[0])
 for o in obs:o.select_set(True)
 bpy.ops.object.join()
 return obs[0]
def skin(voxel,count,col):
 o=join([o for o in bpy.context.scene.objects if o.type=='MESH' and not o.hide_get() and not o.data.color_attributes])
 o.data.remesh_voxel_size=voxel
 bpy.ops.object.voxel_remesh()
 m=o.modifiers.new('muscle transitions','SMOOTH');m.factor=.72;m.iterations=6
 bpy.ops.object.modifier_apply(modifier=m.name)
 m=o.modifiers.new('silhouette','DECIMATE');m.ratio=min(1,count/(2*len(o.data.polygons)))
 bpy.ops.object.modifier_apply(modifier=m.name);paint(o,col)
def finish(name,offset):
 o=join([o for o in bpy.context.scene.objects if o.name not in finished])
 o.name=name;finished.append(name)
 m=o.data
 m.calc_loop_triangles()
 v=m.vertices;f=m.loop_triangles;cols=m.color_attributes['color'].data
 print(name,len(v),len(f),flush=True)
 assert len(v)<65536
 lo=[min(p.co[i] for p in v) for i in range(3)]
 size=[max(p.co[i] for p in v)-lo[i] for i in range(3)]
 pack=struct.pack('<II6f',len(v),len(f),*lo,*size)
 pack+=b''.join(struct.pack('<HHHbbbBBB',*[round(65535*(p.co[i]-lo[i])/size[i]) for i in range(3)],*[round(j*127) for j in p.normal],*[round(255*j) for j in cols[p.index].color_srgb[:3]]) for p in v)
 pack+=b''.join(struct.pack('<HHH',*t.vertices) for t in f)
 (dest/(name+'.bin.gz')).write_bytes(gzip.compress(pack,9,mtime=0))
 for p in m.polygons:p.use_smooth=True
 o.rotation_euler.x=pi/2;o.location.x=offset
 mat=bpy.data.materials.new(name);mat.use_nodes=True
 graph=mat.node_tree
 attr=graph.nodes.new('ShaderNodeVertexColor');attr.layer_name='color'
 graph.links.new(attr.outputs[0],graph.nodes.get('Principled BSDF').inputs[0])
 m.materials.append(mat)
 o.hide_set(True)
finished=[]

