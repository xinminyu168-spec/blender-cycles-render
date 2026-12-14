import {T,V,Batch,Surface,up,srand,rnd,ns,ss,mix,tone,blend,abs,cos,sin,hypot,PI,tau,min,max,clamp,exp,floor,circle,rot,pick,shapes,align,sweep,cable} from './mesh.js'
import {exchange,marketLane,encroaching} from './bazaar.js'
import {height,dist,landmarks,onLand} from './land.js'
import {plume,fern,broad,flowers,fungus,sapling} from './leaf.js'
import {limb,vine} from './tree.js'
import {bridge,lamp,deck,hall,roof,storey} from './city.js'
import {explorer} from './valley.js'
const sides=[-1,1]
import {planStreets} from './streets.js'
export function towns(){return planStreets()}
function garland(b,p,q,sag,color){
 let n=Math.ceil(p.distanceTo(q)/1.9)
 let last=p
 for(let i=1;i<=n;i++){
 let t=i/n,pt=p.clone().lerp(q,t);pt.y-=sag*4*t*(1-t)
 b.bar(last,pt,.036,0x594329,'solid','thread')
 if(i%2===1)lamp(b,pt.clone().addScaledVector(up,-.23),.44)
 else b.box(pt.clone().addScaledVector(up,-.39),[.58,.79,.048],pick(color),rot(.11,.25,.02))
 last=pt
 }
}
export function market(b,cities){
 srand(1850)
 const [x,z]=landmarks.market,level=87
 const p=(u,y,v)=>V(x+u,level+y,z+v)
 limb(b,[[x,-12,z,21],[x,34,z,15],[x,84,z,11.5],[x+2,135,z,9],[x-9,185,z+3,6],[x-2,240,z,4]],22,49,.18)
 for(let j=0;j<16;j++){
 let a=j*2.4,base=p(0,rnd(27,79),0),end=base.clone().add(circle(rnd(33,71),a,rnd(13,42)))
 let m=base.clone().lerp(end,.54).addScaledVector(up,-8.1)
 limb(b,[[...base,5],[...m,3],[...end,1.24]],10,13)
 plume(b,end,29,19,0x79903b,1)
 vine(b,m,rnd(12,30),.19,1)
 }
 for(let j=0;j<8;j++){
 let a=j*tau/8
 let start=p(0,-14,0),end=p(0,-2.43,0).add(circle(j===2?66:38,a))
 limb(b,[[...start,5],[...start.clone().lerp(end,.46).addScaledVector(up,2.1),3.84],[...end,2.12]],10,12)
 }
 for(let s of sides){
 deck(b,p(s*19,0,0),14,49.68,0,-1)
 deck(b,p(0,0,18.2*s),25,13.24,0,-1)
 for(let j=-1;j<=1;j++)hall(b,p(s*20.43,0,j*10.16),6,6,j===0?2:1,1,pick([0x5f3328,0x325153]))
 hall(b,p(20.461*s,0,19.47),5.47,5.31,2,1,0x344749)
 for(let j=0;j<3;j++){
 let h=6.5*j+5.85,r=16.2-j*.72
 for(let k=-1;k<=1;k++){
 let v=p(k*9.13,h,r*s)
 deck(b,v,9.14,5.64,0,-1)
 hall(b,v,7.3,3.89,1,j===0?1:0,j===2?0x7e3028:0x304447)
 for(let e of sides)b.bar(v.clone().add(V(3.4*e,0,2*s)),p(k*9.13+3*e,h-6.66,9*s),.23,0x583b2c)
 }
 }
 }
 marketLane(b)
 exchange(b)
 encroaching(b)
 srand(87117)
 for(let s of sides){
 bridge(b,p(s*5.87,0,62.53),p(s*24,4,92.79),2.7,2.417)
 limb(b,[[x+41*s,2,z+126,7],[x+28*s,64,z+101,4.46],[x+33*s,88,z+103,3.91],[x+34*s,157,z+91,2.6]],13,18)
 deck(b,p(s*24,4,98),11,11,1,2.9)
 limb(b,[[x+31*s,77,z+102,2.53],[x+28*s,86,z+99,2.27],[x+23*s,89.7,z+98,1.27],[x+18*s,90.1,z+98,.446]],12,13,.21)
 garland(b,p(s*6.79,6.61,26),p(s*20,9.41,18),2,[0x7a5034,0xaa5533])
 }
 for(let q of cities.links)if(q.a.market)bridge(b,q.l,q.r,1.934,q.sag,1)
}
