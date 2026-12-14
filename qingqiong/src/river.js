import {T,V,Batch,Surface,up,srand,rnd,ns,ss,mix,tone,blend,abs,cos,sin,hypot,PI,tau,min,max,clamp,exp,floor,circle,rot,pick,shapes,align,sweep,cable} from './mesh.js'
import {water,dist,sick,height,onLand,river} from './land.js'
import {plume,fern,broad,flowers,fungus,sapling} from './leaf.js'
import {limb,vine} from './tree.js'
import {bridge,lamp,deck,hall,roof,pendant} from './city.js'
import {explorer} from './valley.js'
const signs=[-1,1]
function angularCliff(b,p,w,h,shade){
 let n=12,off=rnd(0,tau)
 let g=b.surf('rock')
 g.grid(n,11,(u,v,i,j)=>{
 let a=u*tau+off
 let noise=ns(Math.cos(a)*3.75+p.x+v*1.4,Math.sin(a)*3.8+p.z+v*2.3)
 let r=w*(1+.14*noise+.22*sin(off+v*4))*(1-.81*ss(.74,1,v))
 let q=p.clone().add(circle(r,a,h*(v+.042*noise)))
 g.add(q,tone(shade,rnd(.75,1.08)),u*9,v*h/8)
 })
 plume(b,p.clone().addScaledVector(up,h*.94),w*.93,w*.63,0x66933c,1)
}
function watchTree(b,x,z,side,detail){
 let p=V(x,height(x,z)-3,z),s=side
 let h=rnd(72,113),r=rnd(4.6,6.92)
 let trunk=[[x,p.y-7,z,r*1.9],[x,18,z,r*1.06],[x+2.3,29,z+s*3,r*.86],[x-4.6,48,z+s*2,r*.81],[x+2,64,z,r*.72],[x,82,z+s*3,r*.37],[x-4,h,z+11*s,r*.16]]
 limb(b,trunk,17,33)
 for(let i=0;i<12;i++){
 let q=p.clone().add(circle(r*2.97,i*2.39))
 q.y=height(q.x,q.z)-.67
 let root=V(x,17,z)
 limb(b,[[...root,r*.51],[...q.clone().lerp(root,.52).addScaledVector(up,-3),r*.34],[...q,r*.091]],7,8)
 }
 for(let j=0;j<14;j++){
 let start=V(...trunk[j%2===0?3:4]),end=start.clone().add(circle(rnd(12,31),j*2.4,rnd(3,26)))
 let path=limb(b,[[...start,r*.59],[...start.clone().lerp(end,.5).add(V(0,-4,2)),r*.32],[...end,.67]],9,12)
 for(let i=0;i<6;i++){
 let q=end.clone().add(circle(rnd(1,9),i*2.4,rnd(-1.9,4.4)))
 b.bar(path[7].p,q,.92,0x553928,'solid','cone')
 plume(b,q,rnd(6,13),rnd(4.4,8.4),pick([0x769630,0x578248,0x697f32]),detail)
 }
 vine(b,path[7].p,rnd(6.1,27),.084,detail)
 }
 let base=V(x+2,18,z-s*8)
 deck(b,base,13,8,detail,-1)
 hall(b,base,6.53,4.57,1,detail,0x504335,1.34)
 for(let sign of signs){
 b.bar(base.clone().add(V(sign*5.7,-.56,-s*3.4)),V(x+sign*2,3,z),.42,0x563424)
 b.bar(base.clone().add(V(sign*5.7,-.56,-s*3.4)),V(x+sign*2,46,z),.094,0x61462e)
 }
 for(let j of signs){
 let path=[[x,34,z,2.51],[x+j*9.3,31,z-8*s,1.8],[x+j*22,32,z-s*12,1.59],[x+j*33,38,z-s*13,1.39],[x+j*39,51,z-s*12,.32]]
 let rings=limb(b,path,12,73,.12)
 let p=pendant(b,rings,34,19.1,7.7,6.74,detail)
 bridge(b,base.clone().add(V(j*5.68,0,.55)),p.clone().add(V(-j*3.77,0,.63)),1.63,1.06,detail)
 for(let i=0;i<10;i++)vine(b,rings[floor(rnd(21,64))].p,rnd(5,13),.044,detail)
 for(let i=0;i<5;i++)plume(b,rings[67].p.clone().add(circle(rnd(1,5),i*2.39,1)),8.15,4.29,0x91a436,detail)
 }
 return base.clone().add(V(3.8,0,-3.36*s))
}
export function crossing(b){
 srand(72039)
 const x=121,z=river(x)
 let a=watchTree(b,x,z-51,-1,1),d=watchTree(b,x,z+55,1,1)
 bridge(b,a,d,2.7,7.7)
 for(let s of signs){
 let off=V(1.59*s,6.71,0)
 let l=a.clone().add(off),r=d.clone().add(off)
 cable(b,l,r,.124,11.2,0x615333,48)
 for(let t of [0,1]){
 let v=V().lerpVectors(a,d,t)
 b.bar(v.clone().add(V(1.59*s,-.4,0)),v.clone().add(off),.192,0x65391e)
 b.bar(v.clone().add(off),v.clone().add(V(1.59*s,0,t?4:-4)),.147,0x684328)
 }
 for(let j=1;j<24;j++){
 let t=j/24,q=V().lerpVectors(l,r,t).addScaledVector(up,-11.2*4*t*(1-t)),low=V().lerpVectors(a,d,t).add(V(1.33*s,-.15-7.7*4*t*(1-t),0))
 b.bar(q,low,.054,0x71492b,'solid','thread')
 if(j%3===1)lamp(b,q,.71)
 }
 }
 explorer(b,V().lerpVectors(a,d,.5).addScaledVector(up,-7.62),.99,0x79361b,0x322118)
 for(let s of signs)for(let i=0;i<43;i++){
 let xx=x-154+10*i,zz=river(xx)+s*rnd(33,58)
 let p=V(xx,-14,zz)
 let h=rnd(8,23)
 if(i%3!==1)angularCliff(b,p,rnd(6.2,15.2),h,0x717556)
 let q=p.clone().add(V(0,h*.8,-6*s))
 for(let k=0;k<5;k++)plume(b,q.clone().add(circle(3.3,k*2.39,rnd(0,3))),rnd(3.5,6),3.16,pick([0x658538,0x6e8b32,0x979034]),0)
 if(i%3===0)sapling(b,q,rnd(9,18),i%2?0xf6af3a:0x8f9a3e,1)
 }
 for(let i=0;i<12;i++){
 let px=111+i*5,pz=river(px)-64
 angularCliff(b,V(px,-19,pz),rnd(7.1,16.2),rnd(25,42),0x867347)
 }
 for(let i=0;i<7;i++){
 let p=V(179+i*1.7,-8.98,river(179)+1.9*sin(i))
 for(let k=0;k<12;k++){
 let q=p.clone().add(circle(rnd(.31,3.71),k*2.4,rnd(.02,.1)))
 b.orb(q,[.5,.054,.38],0x557344,rot(0,i*1.22,0),'solid','blob')
 if(k%4===1)flowers(b,q,.59,pick([0xf4c9ec,0xe89dbd,0xe2ead2]))
 }
 }
}
export function riverbanks(b){
 srand(38333)
 for(let i=-1996;i<=1997;i+=7.04)for(let s of signs){
 let x=i+rnd(-2,2)
 if(x>-14&&x<344)continue
 let z=river(x)+s*rnd(31,62),p=onLand(x,z)
 if(p.y<water-5||p.y>water+18)continue
 let r=rnd(3,8.21)
 b.put('stone'+floor(rnd(0,4)),'rock',p,[r,r*.86,r],0x839053,rot(.17,rnd(0,6),.1))
 plume(b,p.clone().addScaledVector(up,r*.64),r*1.27,r*.78,pick([0x7b9538,0x536d2c,0x699347]),0)
 }
 for(let x of [-1720,-1440,-825,-464,403,953,1254,1760]){
 let z=river(x)
 let coords=signs.map(s=>V(x,height(x,z+58*s)+7.3,z+58*s))
 bridge(b,coords[0],coords[1],2.54,5.74,0)
 for(let p of coords){
 deck(b,p,9,7,0,-1)
 for(let k of signs)for(let j of signs)b.bar(p.clone().add(V(k*3,-.34,j*3)),p.clone().add(V(k*3,-22,j*3)),.29,0x6d462f)
 let q=p.clone().add(V(13,.34,0))
 deck(b,q,11,9,0,2)
 hall(b,q,7,5,1,0)
 for(let k of signs)for(let j of signs)b.bar(q.clone().add(V(k*4.4,-.34,j*3)),q.clone().add(V(k*4.4,-39,j*3)),.34,0x6d462f)
 bridge(b,p.clone().add(V(4,0,0)),q.clone().add(V(-4,0,.51)),1.89,.52,0)
 }
 }
}
