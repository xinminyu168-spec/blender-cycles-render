// The lower fan grows out on both sides of a slim throat. A bend is
// applied in model space before building the vertex buffers. The back and
// top retain their depth when the observer goes behind or above the tree.
import {V,T,min,max,abs,ss,ns,mix,sin,cos} from './mesh.js'
const P=V(),A=V(),E=V(),R=V(),dir=V(),axis=V(),u=V(),w=V(),q=new T.Quaternion()
function grow(x,y,z,bud=0){
 if(y<29.44||y>94.)return P.set(x,y,z)
 const f=ss(30,42,y)*ss(61,46,y)*ss(40.3,15,abs(x))
 x*=1.-.298*f
 const upper=ss(44.,63.,y)*ss(89,75,y)
 x=x*(1-upper*(.071+.036*ss(11,44,x)))-1.426*upper
 const radial=ns(x*.089,z*.136)+.216*ns(x*.343,z*.52)
 const cap=70.97-.585*(z-20)-.00533*x*x-.031*x+1.377*radial
 // Air below the upturned lower limbs. Retain weight at their origin.
 const rise=ss(9.,23.74,x)*ss(43.,27.,x)*ss(43.57,49.46,y)*ss(62.5,55.1,y)
 y+=rise*4.457+upper*.456*sin(.324*x+.18*z)
 let limit=Math.max(51.18,cap-bud)
 const band=ss(50,58,y)*ss(86,74.91,y)
 // Smooth finite radius, a little growth past the mean profile at the edge.
 y-=band*(.846*max(0,y-limit)+.21*max(0,3.4-abs(y-limit))**2/3.4)
 return P.set(x,y,z)
}
export function shapeCrown(b){
 for(let g of Object.values(b.surfs)){
 let p=g.p
 for(let i=0;i<p.length;i+=3)if(p[i+1]>29.44)grow(p[i],p[i+1],p[i+2]).toArray(p,i)
 }
 for(let a of Object.values(b.instances)){
 const leaf=a.m==='leaves'||a.m==='spray'
 let m=a.mat
 for(let i=0;i<m.length;i+=16){
 if(m[i+13]<29.44)continue
 if(['cone','pole','thread','taper'].includes(a.g)){
 R.fromArray(m,i+12)
 axis.fromArray(m,i+4)
 A.copy(R).addScaledVector(axis,-.5)
 E.copy(R).addScaledVector(axis,.5)
 A.copy(grow(A.x,A.y,A.z))
 E.copy(grow(E.x,E.y,E.z))
 dir.subVectors(E,A)
 if(dir.lengthSq()<.0000001)continue
 dir.toArray(m,i+4)
 q.setFromUnitVectors(axis.normalize(),dir.normalize())
 u.fromArray(m,i).applyQuaternion(q).toArray(m,i)
 w.fromArray(m,i+8).applyQuaternion(q).toArray(m,i+8)
 R.lerpVectors(A,E,.5).toArray(m,i+12)
 continue
 }
 let projected=leaf?.397*(abs(m[i+1]+.555*m[i+2])+abs(m[i+5]+.555*m[i+6])):0
 grow(m[i+12],m[i+13],m[i+14],projected).toArray(m,i+12)
 }
 }
 for(let [p] of b.lights)p.copy(grow(p.x,p.y,p.z))
}

