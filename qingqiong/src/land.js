import {T,V,up,srand,rnd,ns,fbm,hash,ss,mix,tone,blend,abs,cos,sin,hypot,PI,min,max,clamp,exp,floor,Surface,circle,rot,pick,shapes,align} from './mesh.js'
import {floorY} from './valley.js'
export const W=4000,D=2500,L=250,water=-9,topY=10000
export const landmarks={temple:[0,0],market:[710,-478],moon:[-1060,461],gorge:[-195,890],blight:[1430,522],pool:[-1240,-650],echo:[-504,-386],port:[121,river(121)]}
export const landNames={temple:'青穹殿',market:'藤城夜市',moon:'月语花海',gorge:'幽谷深处',blight:'枯黄林带',pool:'垂天瀑',echo:'忘语之根',port:'万藤水道'}
export function river(x){return 339+126*sin(x*.0056-.47)+76*cos(x*.0024+1.2)+36*sin(.013*x)}
export function stream(z){return -1215+102*sin(z*.006+.77)+23*cos(.014*z)}
export const dist=(x,z,tag)=>hypot(x-landmarks[tag][0],z-landmarks[tag][1])
function bump(d,w){let k=d/w;return exp(-k*k)}
export function sick(x,z){return ss(1020,1530,x+z*.31+ns(x*.004,z*.004)*220)}
export function height(x,z){
 let r=max(abs(x)/95,abs(z-42)/122)
 if(r<=1)return floorY(x,z)-.38
 let q=fbm(x/289+7,z/276),a=fbm(x/82,z/81)
 let h=43+57*q+19*a+4.1*ns(x*.062,z*.062)
 h+=ss(710,1270,-z+145*q)*(158+67*a)+ss(1530,2220,abs(x)+100*q)*181
 h+=ss(890,1270,z)*max(13,89+45*q)
 let crag=ss(-.42,.74,ns(x*.0037+52,z*.0037))*(46+62*ss(-.3,.44,q))
 h+=crag
 let d=dist(x,z,'pool')
 h=mix(h,-29+.074*d+4*a,ss(215,121,d))
 h+=ss(-702,-783,z+17*a)*ss(443,196,d)*128
 let ditch=abs(x-stream(z))
 h=mix(h,min(h,-18+ditch*.37+.93*a),ss(114,18,ditch)*ss(748,340,z)*ss(-742,-614,z))
 let rd=abs(z-river(x))
 h=mix(h,-23+rd*.32+1.86*a,ss(143,36,rd))
 let p=dist(x,z,'moon')
 h=mix(h,1.49+.0012*p*p+1.32*a,ss(260,94,p))
 let lake=hypot(x+1050,(z-368)*1.46)
 h=mix(h,-16+.081*lake,ss(129,72,lake))
 for(let [k,w,base] of [['market',145,12],['echo',116,4],['blight',130,21]]){
 let r=dist(x,z,k)
 h=mix(h,base+.013*r+1.62*a+ns(x*.12,z*.12)*.27,ss(1.67*w,.44*w,r))
 }
 let g=dist(x,z,'gorge')
 h=mix(h,2.4+a+ss(27,106,abs(x+195-27*sin((z-890)*.015))+9*q)*(98+a*14),ss(347,110,g))
 return mix(floorY(x,z)-.38,h,ss(1,2.22,r))
}
// The rendered grid is triangulated along its lower-left / upper-right
// diagonal. Keep the eye clear of that exact surface on steep riverbanks.
export function meshHeight(x,z,n=108){
 const step=L/n,ix=floor(x/step),iz=floor(z/step)
 let u=x/step-ix,v=z/step-iz,a=ix*step,b=iz*step
 let d=height(a+step,b),e=height(a,b+step)
 return u+v<=1?(1-u-v)*height(a,b)+d*u+e*v:(u+v-1)*height(a+step,b+step)+d*(1-v)+e*(1-u)
}
export const onLand=(x,z,dy=0)=>V(x,height(x,z)+dy,z)
export function lush(x,z,h){
 const dry=sick(x,z),moist=ss(36,-5,h)
 let c=blend(0x40663b,0x8c9949,ss(-1,.97,ns(x/166,z/166)))
 c=blend(c,0xa9884f,dry);c=blend(c,0x917f56,moist)
 if(dist(x,z,'moon')<108)c=blend(c,0x688365,.7)
 return c
}
function pathZ(x,z){
 return min(abs(z+x*.63-21-20*sin(x*.021))*ss(-180,1,x)+max(0,-x),abs(z+x*.42-63+18*sin(x*.015))+max(0,x),abs(z-x*.34-44+14*cos(x*.016))+max(0,-x))
}
// Forest and structures sample the same clearance corridors in both the
// distant and the streamed cells. Saplings survive below the suspension bridges.
let parcels=new Map()
const bin=(x,z)=>floor(x/64)+128*floor(z/64)
export function reserveStreets(plan){
 parcels.clear()
 function mark(x,z,r,y){
 let q={x,z,r,y}
 for(let i=floor((x-r)/64);i<=floor((x+r)/64);i++)
 for(let j=floor((z-r)/64);j<=floor((z+r)/64);j++){
 let key=i+128*j
 if(!parcels.has(key))parcels.set(key,[])
 parcels.get(key).push(q)
 }
 }
 for(let t of plan.all)mark(t.x,t.z,43.8,t.y-17.3)
 for(let {l,r,sag,len} of plan.links){
 let n=Math.ceil(len/13)
 for(let i=0;i<=n;i++){
 let f=i/n
 mark(mix(l.x,r.x,f),mix(l.z,r.z,f),19.3,mix(l.y,r.y,f)-sag*4*f*(1-f)-9.65)
 }
 }
}
export function overStreet(x,z,r=0){
 for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
 for(let p of parcels.get(bin(x+u*r,z+v*r))||[])if(hypot(p.x-x,p.z-z)<p.r+r)return true
 }
 return false
}
// These seeds describe world positions, independent of which tiles are loaded.
export function treeAt(ix,iz,i){
 let x=ix*L+L*(i%9+.48+hash(ix*123+i,iz*179)*.43)/9,z=iz*L+L*(floor(i/9)+.5+hash(ix*21,iz*8+i)*.41)/9
 let y=height(x,z),r=hash(ix*19+iz,i*39+83)*.5+.5
 let d=hypot(x,z)
 if(x>56&&x<307&&abs(z-river(x))<67)return null
 if(y<water+.14||d<187||dist(x,z,'market')<111||dist(x,z,'gorge')<42||dist(x,z,'moon')<84||dist(x,z,'blight')<68||dist(x,z,'pool')<114||dist(x,z,'echo')<62||pathZ(x,z)<5)return null
 if(ns(x/170,z/170)<-.39&&r<.62)return null
 let h=13+43*r*r+17*(1+ns(x*.0091,z*.0091))
 if(r>.938)h*=1.72
 for(let p of parcels.get(bin(x,z))||[])if(hypot(x-p.x,z-p.z)<p.r)h=min(h,p.y-y)
 if(h<5)return null
 return [x,y,z,h,sick(x,z)]
}
export function groundTile(b,ix,iz,N){
 let x0=ix*L,z0=iz*L,s=b.surf('ground'),rock=b.surf('rock')
 const step=L/N
 let grid=[]
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
 let x=x0+i*step,z=z0+j*step,y=height(x,z)
 grid.push(V(x,y,z))
 }
 // Shared world-space normals keep both LOD boundaries and material transitions continuous.
 const get=(i,j)=>grid[clamp(j,0,N)*(N+1)+clamp(i,0,N)]
 s.grid(N,N,(_,__,i,j)=>{
 let p=get(i,j),x=p.x,y=p.y,z=p.z
 let n=V().subVectors(get(i,j+1),get(i,j-1)).cross(V().subVectors(get(i+1,j),get(i-1,j))).normalize()
 let stone=ss(.82,.49,n.y)
 let c=blend(lush(x,z,y),0x848075,stone)
 let road=ss(4.6,1.46,pathZ(x,z))*ss(39,95,hypot(x,z))*ss(.65,.93,n.y)
 if(road>.001)c=blend(c,0xb59c69,road)
 s.add(p,tone(c,1.02+.14*ns(x*.084,z*.084)),x/6.3,z/6.3,n)
 },true)
 for(let k=0;k<4;k++){
 s.grid(N,1,(u,t,i)=>{
 let p=[get(i,0),get(i,N),get(0,i),get(N,i)][k].clone()
 p.y-=t*8
 s.add(p,0x51512f,u*32,t,up)
 })
 }
 // Water is intersected analytically in the final pass, keeping a continuous bed at LOD seams.
}
export function cliffRing(b){
 // Exterior watershed beyond the traversable rectangle. The surveyed surface stays 10 km².
 for(let side=0;side<4;side++){
 let start=side%2?-D/2:-W/2,sign=side<2?-1:1
 let s=b.surf('rock')
 s.grid(166,24,(u,t)=>{
 let edge=mix(start,-start,u),d=t*1620
 let x=side%2?sign*(W/2+d):edge*(1+d/(W/2)),z=side%2?edge*(1+d/(D/2)):sign*(D/2+d)
 let h=height(x,z)+ss(0,1,t)*(450+451*fbm(x/460,z/446))
 s.add(V(x,h-(t===0?24:0),z),0x637152,x*.034+z*.013,h*.042)
 })
 }
}
export function reliefMap(spots){
 let cn=document.createElement('canvas');cn.width=640;cn.height=400
 let ctx=cn.getContext('2d'),px=ctx.createImageData(640,400)
 let alt=new Float32Array(640*400)
 for(let j=0;j<400;j++)for(let i=0;i<640;i++){
 let k=j*640+i,x=i/640*W-W/2,z=j/400*D-D/2
 let h=alt[k]=height(x,z)
 let shade=clamp(1+((h-(alt[k-1]??h))+(h-(alt[k-640]??h)))*.038,.52,1.57)
 let lit=h<water?blend(0x327589,0x4fa9a4,ss(-24,-8,h)):blend(0x1d443e,0x9b9560,ss(-2,255,h))
 if(h>water&&Math.floor(h/22)!==Math.floor((alt[k-1]??h)/22))shade*=.73
 if(h>=water)lit=blend(lit,0xaf6a37,sick(x,z)*.67)
 px.data.set([...lit.map(c=>c*255*shade),255],k*4)
 }
 ctx.putImageData(px,0,0);ctx.lineWidth=1;ctx.strokeStyle='#d6cd9b27'
 for(let x=0;x<640;x+=80)ctx.strokeRect(x,0,80,400)
 for(let z=0;z<400;z+=80)ctx.strokeRect(0,z,640,80)
 return cn.toDataURL()
}
