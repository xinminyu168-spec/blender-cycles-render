"""Small resident of the lotus cove. Run headless in Blender.
Millimetre sculpt, rescaled to metres in the editable master. Pigment,
eye shells and pads are independent of the runtime animation."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from forms import *
random.seed(271105)
def clamp(x):return max(0,min(1,x))
def sm(a,b,x):
 u=clamp((x-a)/(b-a))
 return u*u*(3-2*u)
def lerp(a,b,k):return [u+(v-u)*k for u,v in zip(a,b)]
def field(x,y,z,q):return noise.noise(V((x*q,y*q,z*q)),noise_basis='PERLIN_ORIGINAL')
def colour(x,y,z):
 xx=abs(x)
 fleck=field(x,y,z,.183);wide=field(x,y,z,.055)
 hue=.46+.43*wide+.067*fleck+.153*cos(z*.225+x*.14)
 top=lerp((26,96,50),(153,193,27),clamp(hue))
 # Pigment changes on the turned-under edges of the flanks and around
 # the line where the cheeks meet the pale lower jaw.
 band=47.3+1.2*sin(z*.32)+3.13*sm(13,55,z)+.47*fleck
 side=sm(27,36,xx+.19*max(0,z-52))*sm(-28,14,z)
 bottom=sm(3,-3,y-33.7-.146*max(0,z-26)+fleck*1.33)*side
 throat=sm(37,57,z)*sm(42,36,y)
 leg=sm(35,43,xx)*sm(7,-6,y-22+3*sin(z*.39+xx*.17)+fleck)
 k=max(bottom,throat,leg,sm(22,12,y)*sm(42,28,xx))
 top=lerp(top,(222,213,152),k)
 stripe=sm(7.51,5,abs(y-band))*side
 top=lerp(top,(62,39,21),stripe)
 top=lerp(top,(255,228,129),sm(2.31,.71,abs(y-band+6.07))*side)
 if z<15:
  top=lerp(top,(22,71,41),.53*sm(.22,.31,cos(x*.31+.471*y+.141*z)+fleck-.57)*sm(31,46,xx))
 top=lerp(top,(37,59,26),sm(.263,.531,fleck+wide*.24)*.833)
 top=lerp(top,(223,212,96),sm(.38,.33,abs(fleck+.273))*.081)
 occl=sm(-1,23,y)*.463+.524
 occl*=1.-.296*sm(16,3,abs(xx-37))*sm(31,6,abs(z+3))
 return [k*occl*(1+.146*fleck+random.uniform(-.03,.03)) for k in top]
# Pear-shaped trunk, shoulders and wedge-shaped jaw. Bulges above each
# tympanum form two soft crests that lead into the striped back.
egg((0,33,-7),(34,29,53),b=-.18,n=40)
egg((0,32,-33),(27,21,33),b=-.24,n=32)
egg((0,43,15),(34.4,25,39),b=-.04,n=36)
egg((0,34,35),(34,22,33),n=42)
egg((0,46,39),(43,19,32),n=44)
egg((0,46,56),(36,14,23),n=42)
egg((0,43,68),(25,10,14),n=36)
egg((0,35.8,54),(33.3,13.2,23),n=36)
egg((0,27,43),(28.9,15.4,26.8),n=28)
for s in [-1,1]:
 egg((s*25.4,57.4,42.2),(16.6,16.4,21.3),n=32)
 egg((s*23.4,48.4,58.4),(11.7,10.3,17.7),n=28)
 tube([(s*25,61.41,46,6.71),(s*30.17,59.21,30,5.6),(s*30.16,55.71,23,4.22),(s*29.15,53.6,14,3.1),(s*22.13,50.21,-21,2.2)],n=15)
 # Folded femur, shin, elongated tarsus and toe pads.
 tube([(s*15,29,-44,12),(s*31,32,-33,16),(s*42,34,-18,16.7),(s*46.7,27,-7,13.61),(s*49.6,23.5,-1.7,10.4)],n=24)
 egg((s*46.46,28.8,-10.36),(14.9,15,18.6),n=28)
 egg((s*49.6,23.5,-1.7),(10.45,10.8,10.7),n=22)
 tube([(s*49.6,23.3,-1.94,9.17),(s*51.12,14.61,-16.34,11.6),(s*43.61,10.64,-36.72,9.64),(s*31.16,9.15,-57.13,6.13),(s*28.633,7.62,-65.3,5.33)],n=19)
 egg((s*29.21,8.17,-65.2),(6.11,6.23,6.36),n=18)
 tube([(s*29.16,7.91,-65.,4.72),(s*45.31,4.41,-51.16,5.14),(s*52.41,3.92,-39.81,4.1)],n=14)
 # Forearm folds behind the elbow then turns forward. Palms contact plane y=0.
 tube([(s*19.42,36.73,24.3,12.46),(s*33.83,33.61,18.3,11.12),(s*41.5,25.71,7,8.4),(s*43,24,6.52,7.69)],n=18)
 egg((s*42.56,24.44,7.617),(8.4,8.79,8.112),n=22)
 tube([(s*43.52,24.21,7.47,7.34),(s*47.61,18.3,17.61,8.77),(s*45.43,11.31,30.412,7.103),(s*43.11,5.78,39.21,4.42),(s*43.48,3.431,43.437,4.46)],n=20)
 egg((s*43.7,3.78,44.736),(9.3,3.76,8.644),n=18)
skin(.861,28390,colour)
def gold(x,y,z):
 k=math.atan2(y-59.44,(abs(x)-31.86)*.6-(z-54.54)*.84)
 ledge=clamp(.7+random.random()*.222+.18*sin(49.11*k)+.131*cos(22*k))
 return [a*ledge for a in [241,165,55]]
for s in [-1,1]:
 # Cornea and eyelids. Angle the pupil outwards in the horizontal plane.
 egg((s*31.86,59.44,54.54),(12.731,12.74,12.733),'261914',n=36)
 egg((s*33.22,59.81,55.7),(12.956,12.891,12.61),gold,n=44)
 # Render the horizontal pupil on the convex surface, with a dark limbal ring.
 v=[];faces=[]
 for j in range(11):
  for i in range(41):
   k=i*pi/20;d=10.53*cos(k)*j/10;r=4.17*sin(k)*j/10
   along=sqrt(13.11**2-r*r-d*d)
   v.append((s*(33.22+.62*along+.7846*d),59.81+r,55.71+.7846*along-.62*d))
   if j and i:
    a=len(v)-1
    faces.append((a-42,a-41,a,a-1))
 mesh('pupil',v,faces,'100e0a')
 egg((s*36.81,64.78,66.79),(1.41,1.417,1.314),'ffeccc',n=12)
 # Nostrils, mouth crease and a narrow pale edge along the lower lip.
 egg((s*11.4,50.63,75.04),(2.99,1.67,2.17),'798735',n=14)
 egg((s*11.81,51.28,76.94),(1.451,.941,1.193),'301f0d',n=11)
 path=[(0,40.53,81.961,.87),(s*8.27,40.26,81.091,.923),(s*16.11,40.03,78.04,1.06),(s*20.21,39.133,73.84,1.11),(s*26.213,38.97,70.18,1.071),(s*30.931,38.37,63.54,.89),(s*35.82,38.566,55.314,.637),(s*38.787,39.411,47.492,.21)]
 tube(path,'47271b',n=9)
 tube([(x,y-1.32,z-.3,r*1.21) for x,y,z,r in path],'ecd793',n=8)
 for j in range(4):
  x=(j-1.54);fx=44.36+13.71*x
  fz=63.2+4.64*(1-x*x)
  tube([(s*(43.26+3.71*x),3.33,43.92,2.617),(s*(46.38+7.26*x),2.713,51.62,2.23),(s*(fx+.577),2.05,fz-3.46,1.52),(s*fx,1.94,fz,1.636)],'c5b454',n=9)
  egg((s*fx,1.81,fz),(3.28,1.716,3.721),'e2a23d',n=13)
  egg((s*fx,2.84,fz+.21),(1.89,.861,2.316),'f6ca67',n=8)
 for j in range(5):
  x=52.693+2.94*j;z=-31.34-j*1.94
  tube([(s*51.73,3.93,-41.161,2.542),(s*(x+2.31),2.61,z,1.81),(s*(x+3.21),2.024,z+7.12,1.314)],'8eab35',n=8)
  egg((s*(x+3.71),1.97,z+8.381),(2.481,1.721,3.61),'e8a347',n=11)
for o in bpy.context.scene.objects:o.data.transform(Matrix.Scale(.001,4))
finish('hyla',0)
for o in bpy.context.scene.objects:o.hide_set(False)
bpy.ops.wm.save_as_mainfile(filepath=str(dest.parents[1]/'work'/'荷间树蛙.blend'),compress=True)

