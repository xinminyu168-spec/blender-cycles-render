import {V,ss,clamp,sin,mix} from './mesh.js'
import plan from '../art/chambers.json'

// Path coordinates mark the walking surface, in metres. Soft corners keep
// clear of the timber newels. The camera aims independently of head height.
const {levels:l,stairs:s}=plan
const path=[]
function point(x,y,z,round=.57,place=null){path.push({p:V(x,y,z),round,place})}
point(0,-2.7,74.47,0,'树根石阶')
point(0,2.362,63.35,.38)
point(0,2.362,61.95,.36)
point(0,6.84,54.57,.48,'盟约门廊')
point(0,6.84,50.39,.22,l[0].name)
point(0,6.84,45.81,1.31)
point(3.01,6.84,45.18,1.25)
for(let i=0;i<3;i++){
 const {x,from,to}=s[i],y=l[i].y,h=l[i+1].y
 point(x,y,from,.271,'树腹阶廊')
 point(x,h,to,.263,l[i+1].name)
 if(i===0){
 point(x,h,33.118,.76)
 point(1.545,h,33.118,.96)
 point(-.47,h,37.962,1.14)
 point(-2.821,h,37.955,1.13)
 }
 if(i===1){
 point(x,h,28.84,.99)
 point(-1.247,h,28.79,.69)
 point(.36,h,34.185,1.3)
 point(2.936,h,34.248,1.27)
 }
 if(i===2){
 point(x,h,17.98,.86)
 point(.074,h,17.7,1.18)
 point(0,h,15.849,0)
 }
}
let distance=0
for(let i=0;i<path.length;i++){
 let a=path[i]
 if(i){
 let b=path[i-1],d=a.p.distanceTo(b.p)
 b.v=a.p.clone().sub(b.p).divideScalar(d)
 b.round=Math.min(b.round,d*.48)
 distance+=d;a.round=Math.min(a.round,d*.48)
 }
 a.at=distance
}
function ground(m){
 m=clamp(m,0,distance)
 let i=1
 while(i<path.length-1&&m>path[i].at)i++
 const a=path[i-1],b=path[i],t=m-a.at
 let p=a.p.clone().addScaledVector(a.v,t)
 // Integral of a linearly blended tangent, C1 even at a right angle.
 if(t<a.round)p.addScaledVector(a.v.clone().sub(path[i-2].v),(a.round-t)**2/(4*a.round))
 else if(b.at-m<b.round)p.addScaledVector(b.v.clone().sub(a.v),(m-b.at+b.round)**2/(4*b.round))
 return p
}
function pose(m,steady=false){
 let eye=ground(m),dir=V()
 for(let [k,r] of [[.63,.22],[1.26,.45],[2.31,.33]]){
 let v=ground(m+k).sub(ground(m-k*.56))
 if(v.lengthSq()>0)dir.addScaledVector(v.normalize(),r)
 }
 const place=path.findLast(a=>a.place&&a.at<=m)?.place||path[0].place
 const u=ss(distance-3.8,distance-.26,m)
 dir.lerp(V(0,.043,-1),u).normalize()
 dir.y=dir.y*.73-.021+u*.048
 const k=(steady?0:ss(0,2,m)*(1-ss(distance-1.84,distance,m)))
 eye.y+=1.646+.024*k*sin(m*9.61)
 eye.x+=dir.z*.017*k*sin(m*4.805)
 eye.z-=dir.x*.017*k*sin(m*4.805)
 const q=dir.normalize().multiplyScalar(3).add(eye)
 return {p:eye,q,place,fov:61+ss(18,26,m)*8-ss(distance-8,distance,m)*6}
}
function speed(m){
 // Measured in metres per second along the slope.
 let v=1.617
 for(let i=1;i<path.length-1;i++){
 const a=path[i]
 if(path[i-1].v.dot(a.v)<.64)v=Math.min(v,.774+ss(.15,2.54,Math.abs(a.at-m))*.84)
 }
 return v*(1-.46*ss(distance-2.28,distance,m))
}
export const ascent={ground,pose,distance,path,speed}
