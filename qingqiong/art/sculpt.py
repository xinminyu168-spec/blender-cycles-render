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
# Red deer anatomy. The high withers carry the mane, hocks articulate aft.
egg((0,.96,0),(.605,.252,.203))
egg((-.36,.99,0),(.255,.318,.21))
egg((.39,1.,0),(.24,.273,.21))
tube([(-.4,.91,0,.18),(-.51,1.155,0,.185),(-.625,1.35,0,.131),(-.708,1.57,0,.104)])
egg((-.735,1.56,0),(.16,.136,.109),a=.4)
tube([(-.75,1.56,0,.11),(-.88,1.524,0,.09),(-1.012,1.5,0,.065)])
tube([(.5,1.1,0,.08),(.62,1.07,0,.068),(.718,.959,0,.015)])
for s in [-1,1]:
 z=s*.129;off=s*.103
 egg((.394,1.,z),(.185,.255,.116),a=-.28)
 tube([(.416,1.,z,.142),(.318,.752,z,.108),(.488+off,.425,z,.048),(.47+off,.373,z,.038),(.405+off,.12,z,.029),(.38+off,.052,z,.037)])
 egg((-.355,.997,z),(.145,.246,.1),a=.26)
 tube([(-.39,1.,z,.117),(-.307,.708,z,.066),(-.385-off,.46,z,.039),(-.375-off,.4,z,.043),(-.38-1.3*off,.124,z,.025),(-.403-1.3*off,.056,z,.04)])
 tube([(-.69,1.604,s*.06,.035),(-.613,1.685,s*.154,.056,.037),(-.531,1.75,s*.215,.008)])
def deer(x,y,z):
 c=[182,108,55]
 w=min(1,max(0,(.868-y)*10))*min(1,max(0,(.54-abs(x))*15))
 if x<-.48 and y>1.04:w=max(w,min(1,max(0,(-.39-x-.57*(y-1))*7)))
 if y<.66:w=0
 if y<.53:c=[67,46,31]
 if x<-.49 and y>1.19:c=[141,94,56]
 if abs(z)>.116 and -.48<x<.51 and .865<y<1.18:
  t=math.floor(y*14);u=x*12+.5*(t%2)+.1*sin(35*y)
  if (u-round(u))**2+((y*14)%1-.5)**2<.058:c=[246,221,174]
 return [v*(1-w)+b*w+random.uniform(-7,7) for v,b in zip(c,[244,206,149])]
skin(.009,19000,deer)
egg((-1.012,1.519,0),(.039,.043,.065),'282220')
for s in [-1,1]:
 for x in [.368+s*.103,-.427-1.3*s*.103]:
  egg((x,.045,s*.129),(.069,.046,.041),'251f1b',a=.1)
 egg((-.824,1.601,s*.087),(.026,.024,.012),'160e0c')
 egg((-.833,1.61,s*.097),(.007,.006,.005),'fff0b9',n=8)
 tube([(-.698,1.635,s*.056,.037),(-.64,1.817,s*.136,.033),(-.497,1.935,s*.205,.023),(-.334,2.057,s*.279,.017),(-.271,2.233,s*.276,.001)],'57422c')
 for line in [[(-.647,1.8,.134,.024),(-.81,1.862,.155,.016),(-.889,1.977,.143,.002)],[(-.495,1.936,.20,.023),(-.554,2.045,.256,.016),(-.551,2.22,.245,.002)],[(-.34,2.052,.27,.017),(-.19,2.067,.278,.012),(-.061,2.19,.26,.001)],[(-.448,1.969,.233,.018),(-.402,2.13,.222,.001)]]:
  tube([(x,y,s*z,r) for x,y,z,r in line],'765638')
 for j in range(29):
  h=random.random();x=-.626+h*.354;y=1.56-h*.397
  tube([(x,y,s*.042,.036),(x+.063,y-.018,s*.062,.027),(x+.158,y-.09,s*.052,.001)],random.choice(['174443','285859','366661','163337']),6)
finish('stag',0)
# Clouded leopard. Scapula, jaw, paws, long ringed tail.
egg((.022,.61,0),(.618,.192,.167))
egg((-.43,.645,0),(.195,.217,.182))
egg((.414,.651,0),(.24,.21,.184))
tube([(-.391,.65,0,.161),(-.65,.735,0,.129)])
egg((-.717,.774,0),(.155,.136,.143))
egg((-.838,.725,0),(.117,.073,.092))
for s in [-1,1]:
 z=.115*s;q=s*.108
 tube([(-.654,.838,.088*s,.068),(-.639,.956,.131*s,.032)])
 egg((.405,.59,z),(.158,.218,.104),a=-.35)
 tube([(.447,.65,z,.122),(.314,.425,z,.094),(.533+q,.23,z,.055),(.436+q,.071,z,.04)])
 tube([(-.424,.699,z,.107),(-.355,.4,z,.074),(-.47-q,.09,z,.044)])
 for x in [.394+q,-.511-q]:egg((x,.051,z),(.098,.052,.062))
tail=[(.504,.694,0,.065),(.688,.721,0,.045),(.818,.865,-.019,.037),(.876,1.043,-.053,.034),(.97,1.123,-.14,.034),(1.114,1.132,-.19,.036),(1.214,1.209,-.19,.03),(1.162,1.28,-.19,.02)]
tube(tail)
def leopard(x,y,z):
 u=x*6.6+.26*sin(y*34+x*9);v=7.2*(y+z*.32)+.16*cos(x*25)
 d=(u-round(u))**2+(.9*(v-round(v)))**2
 if x>.635:dark=sin((x+y)*36)>.1
 elif y<.395 or x<-.565:dark=sin(x*78+cos(y*44))*cos(y*74)>.22
 else:dark=.077<d<.17
 val=random.uniform(-9,9)
 return [k+val for k in ([30,27,25] if dark else [209,198,167] if y<.52 or x<-.81 else [135,109,82] if d<.077 else [183,157,111])]
skin(.008,16500,leopard)
for s in [-1,1]:
 egg((-.824,.802,.088*s),(.029,.024,.024),'171718')
 egg((-.837,.808,.098*s),(.016,.017,.016),'d5d650')
 egg((-.846,.808,.106*s),(.009,.013,.009),'101413')
 for k in range(5):tube([(-.883,.726,.074*s,.002),(-.94,.735-k*.008,.146*s,.0013),(-1.015,.76-.024*k,.195*s,.0001)],'eddcb5',5)
egg((-.942,.75,0),(.024,.021,.045),'29201f')
finish('pard',2.5)
for o in bpy.context.scene.objects:o.hide_set(False)
bpy.context.scene.render.engine='CYCLES'
(dest.parents[1]/'work').mkdir(parents=True,exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(dest.parents[1]/'work'/'青鬃鹿与云纹豹.blend'),compress=True)
