"""Build the hollow living bole and its buttress. Coordinates are metres, Y up.
Run with CPython + numpy + scikit-image + fast-simplification. Both the web
joinery and the excavations below are driven by chambers.json.
"""
from pathlib import Path
from math import sin, cos
import sys, time, struct, gzip, json
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs

art = Path(__file__).resolve().parent
root = art.parent
out = root/'assets'/'heartwood.bin.gz'
plan = json.loads((art/'chambers.json').read_text(encoding='utf8'))
levels,stairs = plan['levels'],plan['stairs']
dx = float(sys.argv[1]) if len(sys.argv)>1 else .15625
faces = int(sys.argv[2]) if len(sys.argv)>2 else 127000
time0=time.time()
def progress(*a): print('%5.1f'%(time.time()-time0),*a,flush=True)

# A longitudinal growth profile. Deep folds form about the high knuckles;
# lobes divide into separate flaring buttresses nearer the forest bed.
yrows=np.array([
 [-12,27,52],[-9,31,60],[-6,35.8,62.8],[-3.5,34.3,63.3],
 [0,31.8,62],[2.31,30.7,59.5],[5.7,28.82,54.3],[7.3,27.86,52.8],
 [9.67,26.9,51.5],[10.81,26.1,47.7],[12.4,24.85,43.41],[15.6,22.68,40.51],
 [18.9,20.6,37.61],[20.72,19.28,32.61],[22.55,18.15,30.32],[23.8,17.68,27.38],
 [26.57,16.36,26.83],[29.46,15.6,24.66],[32.63,14.11,21.69],[36.6,12.9,19.45],
 [42.2,11.78,15.71],[47.66,11.13,11.56],[51.72,9.8,7.4],[57,6,3.1]])
from scipy.interpolate import PchipInterpolator
profile=PchipInterpolator(yrows[:,0],yrows[:,1:])
def ease(t):
 t=np.clip(t,0,1)
 return t*t*(3-2*t)
def softmax(a,b,r):
 h=np.maximum(0,r-np.abs(a-b))
 return np.maximum(a,b)+h*h*(.25/r)
def union(a,b,r):
 return -softmax(-a,-b,r)

ax=np.arange(-42,42,dx,dtype='f')
ay=np.arange(-11.7,55.37,dx,dtype='f')
az=np.arange(-22,70.7,dx,dtype='f')
x=ax[:,None]
z=az[None,:]
field=np.empty((len(ay),len(ax),len(az)),dtype='f')
progress('grid',field.shape)
prez=np.sin(z*.237)
for k,yy in enumerate(ay):
 y=float(yy)
 width,front=map(float,profile(y))
 u=x-.67*sin(.14*y)-.42*cos(y*.47)-.61*prez
 X=u/width
 Z=(z-1.53)/np.where(z>1.53,front-1.53,15.71-.058*y).astype('f')
 a=np.arctan2(X,Z)
 knee=1.055-.38*ease((y-18)/20.)
 depth=np.sqrt(X*X+Z*Z)
 twist=a+.008*y+.017*np.sin(6*a+y*.24)+.009*np.cos(8*a-y*.75)+.023*np.sin(4*a+y*.357)
 crease=np.sin(9*twist+.22*sin(y*.33))*.04+np.cos(17*twist-1.32)*.037
 crease+=np.sin(31*twist+.5*np.sin(a*16+y*.22))*.019+np.sin(57*twist-y*.115)*.011
 crease+=np.sin(87*twist+y*.51)*.005
 # The door jambs occupy a relatively even strip. Large roots grow beside it.
 facing=ease((z-1)/13)*ease((10.66-np.abs(x))*.39)
 f=(depth-1.-crease*knee*(1.-.62*facing))*width
 f+=.147*np.sin(.91*u+.57*prez+.45*y)+.186*np.sin(1.11*z-.86*u+.19*y)
 # Flanking buttresses drain down the sloping bole. Their milled passages
 # are removed *after* union to keep one continuous interior surface.
 for i,s in enumerate((-1.,1.)):
  for j in range(3):
   r=(5.1+.062*(27-y)-1.02*j)*(1.-.94*ease((y-33+2*j)/17))
   if r<.3: continue
   a0=sin(.21*y+j+s)
   xc=s*(min(1.,max(.01,(43.-y)/40))*(10.89+7*j)+5.66+1.23*a0)
   zc=front*(.942-.176*j)-1.85+1.6*cos(y*.15*j+.17*y+s)
   zc-=5.3*ease((y-17.7)/8.2)*(1.-ease((y-34)/9.))*(1.-.24*j)
   xx=(x-xc)*1.167
   zz=(z-zc)*(.792+.07*j)
   m=np.sqrt(xx*xx+zz*zz)-r
   m+=.219*np.sin(1.46*xx+.347*y+zz*.69)+.297*np.cos(1.48*zz+.29*xx+y*.194)
   f=union(f,m,1.38)
 # Rounded shoulders recede above each lintel; retain ridges along the edges.
 ax0=np.abs(x)
 if 16.6<y<34:
  tip=20.18+.59*np.abs(ax0-12.)+.39*np.sin(1.13*x+.23*y)
  bank=tip+29.78*ease((23.694-y)/6.67)+5.11*ease((y-26.21)/5.95)
  f=softmax(f,z-bank-52.*ease((ax0-14.68)/4.)-6.4*ease((7.18-ax0)/2.),1.28)
 if 6.9<y<14.:
  tip=51.17-.024*x*x+.4*np.sin(.98*x+.32*y)
  bank=tip+9.14*ease((y-8.22)/3.76)
  f=softmax(f,z-bank-31.*ease((ax0-14.67)/4.)-6.41*ease((6.69-ax0)/1.8)-6.*ease((8.83-y)/1.89),1.26)
 # Carve the actual rebate under the narrow upper tympanum. Follow the
 # taper of the outer fillet to keep knots clear of the red inlay.
 if 27.13<y<42.27:
  t=min(1.,max(0.,(y-27.789)/13.492))
  r=.063+5.114*(1.-t)**1.736
  taper=np.minimum(1.24,ax0/r)
  depth=26.67-10.325*t-2.66*t*(1.-t)-.81*taper*taper*(1.-t)-.264
  niche=softmax(depth-z,ax0-1.236*r-.168,.54)
  niche=softmax(niche,abs(y-34.463)-6.978,.516)
  f=softmax(f,-niche,.377)
 # Recesses and thresholds. Radiused reveals run back to a full chamber.
 for i,l in enumerate(levels):
  dy=y-l['y']
  if dy<-.9 or dy>4.9: continue
  w=l['w']
  cap=3.13+.31*(1.-np.minimum(1.,(x/w)**2))
  roof=-dy+cap
  d=softmax(np.abs(x)-w,l['back']-z,.49)
  d=softmax(d,-roof,.66)
  d=softmax(d,-dy-.186,.228)
  # A sheltered fan of space beyond the lintel, cut deeper at the sill.
  flap=softmax(l['z']-.57-z,np.abs(x)-w-.709,.37)
  flap=softmax(flap,dy-3.18,.51)
  flap=softmax(flap,-dy-.27,.34)
  d=union(d,flap,.34)
  f=softmax(f,-d,.31)
 # The upper floor has flanking access from the branch streets.
 if 22.5<y<27.61:
  walk=softmax(20.84-.036*(x-7)*(x+7)-z,abs(y-25.09)-1.68,.62)
  walk=softmax(walk,ax0-17.93,.62)
  # The passage clears the outer knuckles. Part of the first east
  # watch-house is embedded behind the right fork.
  side=softmax(15.71-z,14.26-ax0,.648)
  side=softmax(side,abs(y-25.04)-1.68,.428)
  side=softmax(side,ax0-22.51,.527)
  walk=union(walk,side,.36)
  gallery=softmax(np.abs(x-19.92)-2.872,6.76-z,.559)
  gallery=softmax(gallery,abs(y-24.96)-1.89,.647)
  walk=union(walk,gallery,.341)
  f=softmax(f,-walk,.47)
 # Timber corbels carry the outer galleries. Undercut the two lips
 # sufficiently to expose the framing, retaining heartwood around the stair.
 if 18.87<y<24.63:
  bank=23.926-.0251*x*x+.289*np.sin(.93*x)
  bank+=3.11*ease((21.93-y)/1.73)+.77*ease((y-23.03)/.84)
  scoop=softmax(bank-z,ax0-11.497,.974)
  scoop=softmax(scoop,abs(y-22.257)-1.482,1.317)
  f=softmax(f,-scoop,.921)
 if .52<y<8.46:
  bank=50.697+.113*np.sin(1.76*x+.435*y)+2.217*ease((3.37-y)/1.58)
  bank+=2.476*ease((y-5.661)/1.24)
  inset=softmax(bank-z,ax0-4.476+.278*np.sin(x*1.4+.661*y),.977)
  inset=softmax(inset,abs(y-4.387)-2.365,.834)
  f=softmax(f,-inset,.737)
 # Scribe's lodge in the eastern root. A covered stair lets porters
 # reach the door and a narrow path climbs west to the herb garden.
 if 6.2<y<17.8:
  d=softmax(np.abs(x-10.97)-1.935,39.28-z,.49)
  d=softmax(d,abs(y-12.003)-1.694,.396)
  shelf=softmax(np.abs(x-11.56)-3.818,43.67-z,.42)
  shelf=softmax(shelf,abs(y-11.846)-1.61,.42)
  d=union(d,shelf,.362)
  if y>10.5:
   skirt=43.513-.011*x+.33*np.sin(x*.96)+4.86*ease((y-12.96)/4.39)
   flank=softmax(skirt-z,np.abs(x-11.25)-3.51,1.41)
   flank=softmax(flank,abs(y-12.68)-2.314,.61)
   d=union(d,flank,.757)
  t=np.clip((51.04-z)/5.927,0.,1.)
  ref=6.84+t*3.7
  step=softmax(np.abs(x-13.414)-1.07,np.maximum(44.71-z,z-51.74),.309)
  step=softmax(step,ref-y-.38,.373)
  step=softmax(step,y-ref-2.897,.28)
  d=union(d,step,.427)
  f=softmax(f,-d,.314)
  # Leave the outer shoulders intact where the planting deck swings
  # forward and runs outside the tree. Cut only its short inner neck.
  t=(-x-5.269)/12.211
  ww=41.558+9.668*ease((t+.189)/.938)-3.772+.17*np.sin(1.604*x)
  hh=12.218+.172*t+.057*np.sin(5.56*t)
  walk=softmax(ww-z,np.abs(x+10.539)-7.138,.838)
  walk=softmax(walk,np.abs(y-hh-1.17)-1.411,.898)
  f=softmax(f,-walk,.91)
 # Stairs cut diagonally through the core. Allow headroom below every floor.
 for i,l in enumerate(stairs):
  lo=levels[i]['y']; hi=levels[i+1]['y']
  if y<lo-1. or y>hi+4.:continue
  t=np.clip((l['from']-z)/(l['from']-l['to']),0,1)
  ref=lo+(hi-lo)*t
  d=softmax(np.abs(x-l['x'])-l['w']*.5-.237,np.maximum(l['to']-.72-z,z-l['from']-.77),.37)
  d=softmax(d,y-ref-2.785,.38)
  d=softmax(d,ref-y-.42,.16)
  f=softmax(f,-d,.21)
 # A continuous granite stair descends along the root, not through it.
 if -5.<y<10.:
  for y0,y1,z0,z1 in [(-2.7,2.362,74.47,63.35),(2.362,2.362,64.1,61.76),(2.362,6.84,61.95,54.57)]:
   t=np.clip((z0-z)/(z0-z1),0.,1.)
   ref=y0+(y1-y0)*t
   d=softmax(np.abs(x)-1.34,np.maximum(z1-.33-z,z-z0-.39),.339)
   d=softmax(d,ref-y-.37,.37)
   d=softmax(d,y-ref-3.02,.23)
   f=softmax(f,-d,.23)
  if .64<y<6.4:
   opening=softmax(59.36-z,abs(y-4.1)-2.1,.5)
   opening=softmax(opening,np.abs(x)-6.78,.32)
   f=softmax(f,-opening,.43)
 for h,z0,wide in [(6.84,50.58,16.2),(12.21,40.23,7.16),(15.81,36.41,6.41)]:
  dy=y-h
  if -1.1<dy<3.27:
   brow=.59*ease((np.abs(x)-6.64)/1.74)+.37*ease((np.abs(x)-9)/2.74)
   walk=softmax(z0-.14-.020*x*x-z,np.abs(dy-1.27+brow*.5)-1.59+.5*brow,.636)
   walk=softmax(walk,np.abs(x)-wide,.34)
   f=softmax(f,-walk,.29)
 field[k]=f
for axis in range(3):
 for side in [0,-1]:
  sl=[slice(None)]*3;sl[axis]=side
  field[tuple(sl)]=2.
progress('meshing')
v,t,n,val=marching_cubes(field,level=0.,allow_degenerate=False,gradient_direction='ascent')
del field
# x y z in Three.js and in our geometry export.
v=v[:,[1,0,2]]*dx+np.array([ax[0],ay[0],az[0]],dtype='f')
# The two fused leaders leave a throat below the fan of boughs. Keep the
# full-width chambers below and the straight rebate of the upper grille.
m=v[:,1]
v[:,0]*=1.-.213*ease((m-30.25)/11.56)*ease((56.-m)/9.)*ease((abs(v[:,0])-1.2)/4.74)
progress('triangles',len(t))
v,t=fs.simplify(v.astype(np.float64),t.astype(np.int32),target_count=min(len(t)-2,faces),agg=6.3)
v=v.astype('f')
a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]
if (np.cross(b-a,c-a)*a).sum()<0:t=t[:,[2,1,0]]
assert len(v)<65535 and np.all(np.isfinite(v))
# Compact 16-bit bounds for positions and 16-bit triangle indices.
low=v.min(axis=0);span=np.ptp(v,axis=0)
pos=np.round((v-low)/span*65535.).astype('<u2')
tri=t.astype('<u2')
raw=struct.pack('<II6f',len(v),len(t),*low,*span)+pos.tobytes()+tri.tobytes()
out.write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
progress('heartwood vertices',len(v),'triangles',len(t),'bytes',out.stat().st_size)

