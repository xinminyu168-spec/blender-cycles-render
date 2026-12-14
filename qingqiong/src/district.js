import {T,V,Batch,Surface,up,srand,rnd,ns,ss,mix,tone,blend,abs,cos,sin,hypot,PI,tau,min,max,clamp,exp,floor,circle,rot,pick,shapes,align,sweep,cable} from './mesh.js'
import {height,dist,landmarks,onLand} from './land.js'
import {plume,fern,broad,flowers,fungus,sapling} from './leaf.js'
import {limb,vine} from './tree.js'
import {bridge,lamp,deck,hall,roof,storey} from './city.js'
import {explorer} from './valley.js'
const sides=[-1,1]
function marketRoof(){
 let s=new Surface()
 for(let j=0;j<4;j++){
 let a=j*PI/2
 s.grid(4,3,(u,t)=>{
 let v=V((u*2-1)*t,(1-t)**1.73+.18*t*t*(2*u-1)**4,t).applyAxisAngle(up,a)
 s.add(v,tone(0xffffff,.7+t*.29),u,t)
 })
 }
 return s.build()
}
function passage(b,a,d){
 let m=V().lerpVectors(a,d,.5);m.y-=.59
 for(let [l,r] of [[a,m],[m,d]]){
 let diff=r.clone().sub(l),len=diff.length()
 let angle=Math.atan2(diff.x,diff.z),pitch=-Math.asin(diff.y/len)
 b.box(V().lerpVectors(l,r,.5),[1.36,.17,len+.02],0x866040,rot(pitch,angle))
 for(let sign of sides){
 let h=V(sign*.66,.95,0).applyAxisAngle(up,angle)
 b.bar(l,l.clone().add(h),.041,0x604627,'solid','thread')
 b.bar(l.clone().add(h),r.clone().add(h),.051,0x614730,'solid','thread')
 }
 }
}
export function towns(b){
 srand(90314)
 shapes.vRoof=marketRoof()
 let villages=[]
 // A primary stem supports two radial street rings. Eight raised limbs
 // above each ring bear paired platforms. The upper and lower streets stagger.
 for(let iz=0;iz<10;iz++)for(let ix=0;ix<16;ix++){
 let x=205+ix*98+rnd(-16,16),z=-1024+iz*104+rnd(-16,16)
 let y=height(x,z),d=dist(x,z,'market')
 if(d<129||hypot(x,z)<346||y<-5||y>122||d>883)continue
 villages.push({x,y,z})
 }
 villages.sort((a,b)=>dist(a.x,a.z,'market')-dist(b.x,b.z,'market'))
 villages=villages.slice(0,85)
 let count=0,all=[]
 for(let {x,y,z} of villages){
 let level=max(66,y+32)+rnd(5,19),h=level+50
 let trunk=V(x,y-11,z)
 b.bar(trunk,V(x,h+12,z),7.1,0x926444,'bark','taper')
 for(let i=0;i<6;i++){
 let p=V(x,h,z).add(circle(20,2.4*i,rnd(11,26)))
 b.bar([x,h-7,z],p,2.2,0x694631,'solid','taper')
 plume(b,p,21,13,pick([0x6b8b32,0x578445,0x5b6942]),0)
 }
 let floors=[]
 for(let j=0;j<2;j++){
 let ring=[],phase=j*PI/12
 for(let i=0;i<12;i++){
 let a=i*tau/12+phase,angle=PI/2-a
 let p=V(x,level+j*18,z).add(circle(j?22:28,a))
 let beam=p.clone().add(V(0,10,0)),base=V(x,beam.y+2,z)
 b.bar(base,beam.clone().add(circle(4.5,a)),1.07,0x65462d,'solid','pole')
 const rel=(u,h,v)=>p.clone().add(V(u,h,v).applyAxisAngle(up,angle))
 b.box(rel(0,-.19,0),[7,.42,6.4],0x765239,rot(0,angle))
 b.box(rel(0,storey/2,0),[4.25,storey,3.64],pick([0x9b5229,0x793d23,0x613827]),rot(0,angle))
 b.put('vRoof','solid',rel(0,storey,0),[2.94,rnd(1.73,2.46),2.61],pick([0x533127,0x31464b,0x4f4641]),rot(0,angle))
 for(let s of sides){
 b.box(rel(1.19*s,1.61,1.84),[1.04,1.31,.061],pick([0xff9439,0xe86626,0x943b16]),rot(0,angle),'lit')
 for(let t of sides)b.bar(rel(3.36*t,-.19,2.96*s),rel(.51*t,10,2.96*s),.073,0x513925,'solid','thread')
 b.box(rel(0,-.45,2.93*s),[7.22,.32,.32],0x59412b,rot(0,angle))
 }
 b.glow(rel(0,1.69,2.43),8,0xf96d21,.53)
 ring.push(p);count++
 }
 for(let i=0;i<12;i++)passage(b,ring[i],ring[(i+1)%12])
 floors.push(ring)
 }
 // A helical stair around the stem links the two levels.
 for(let i=0;i<=60;i++){
 let a=PI*2*i/60,t=i/60,p=V(x,level+t*18,z).add(circle(7.83,a+PI*t/12))
 b.box(p,[2,.33,.91],0x8b6342,rot(0,-a-PI*t/12,0))
 }
 for(let j=0;j<=1;j++)passage(b,V(x,level+18*j,z).add(circle(8,PI*j/12)),floors[j][0])
 let prev=all.filter(r=>Math.abs(r.y-level)<14).sort((p,q)=>hypot(p.x-x,p.z-z)-hypot(q.x-x,q.z-z))[0]
 if(prev&&hypot(x-prev.x,z-prev.z)<187){
 let a=Math.round(Math.atan2(prev.z-z,prev.x-x)*12/tau)
 passage(b,floors[0][(a+12)%12],prev.ring[(a+18)%12])
 }
 all.push({x,y:level,z,ring:floors[0]})
 }
 return {count,all}
}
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
function stall(b,p,s){
 const at=(x,y,z)=>p.clone().add(V(s*x,y,z))
 let color=pick([0x9d482e,0x3c8282,0xb88a42,0x823541])
 for(let i of sides)for(let k of sides)b.bar(at(i*1.26,0,k*1.73),at(i*1.26,2.88,k*1.73),.063,0x603921)
 let g=b.surf('solid')
 g.grid(8,9,(u,v)=>g.add(at((u*2-1)*1.69,3.2-.53*cos(PI*u)-.24*sin(PI*v),4.3*v-2.15),tone(color,.77+.24*sin(18*PI*v)),u,v))
 for(let k=0;k<10;k++)b.box(at(-1.61,2.48,.43*k-1.94),[.068,k%2?.39:.49,.413],k%2?color:0xdac687)
 b.box(at(-.85,.51,0),[1.05,.94,3.64],0xb87546,undefined,'wood')
 for(let j=-2;j<=2;j++){
 let q=at(-.87,1.01,j*.644)
 b.orb(q,[.39,.18,.314],0x945523)
 let c=pick([0xe98d28,0xd85329,0xb2ce55,0x76ceba,0xf6ca66])
 for(let i=0;i<11;i++){
 let v=q.clone().add(circle(.22*Math.sqrt(i/11),i*2.399,.261-i*.009))
 b.orb(v,.087,tone(c,rnd(.78,1.07)),undefined,'solid','blob')
 }
 }
 for(let i of sides)lamp(b,at(-1.36,2.04,i*1.71),.48)
 explorer(b,at(.29,0,.14),.43,pick([0x637c52,0x6a4432,0xac7843]),0x372618,s*PI/2)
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
 deck(b,p(s*19,0,0),14,48,0,-1)
 deck(b,p(0,0,19*s),25,12,0,-1)
 for(let j=-1;j<=1;j++)hall(b,p(s*21.8,0,j*11.4),6,6,j===0?2:1,1,pick([0x5f3328,0x325153]))
 hall(b,p(14.5*s,0,19.47),7.23,5.31,2,1,0x344749)
 for(let j=0;j<3;j++){
 let h=6.5*j+5.85,r=16.2-j*.72
 for(let k=-1;k<=1;k++){
 let v=p(k*9.13,h,r*s)
 deck(b,v,9.77,5.64,0,1)
 hall(b,v,7.3,3.89,1,j===0?1:0,j===2?0x7e3028:0x304447)
 for(let e of sides)b.bar(v.clone().add(V(3.4*e,0,2*s)),p(k*9.13+3*e,h-6.66,9*s),.23,0x583b2c)
 }
 }
 }
 deck(b,p(0,0,43),16,39,1,-1)
 for(let s of sides)for(let j=0;j<7;j++){
 let v=26+j*5.56
 stall(b,p(s*4.21,0,v),s)
 let k=p(s*6.79,0,v)
 b.bar(k,k.clone().addScaledVector(up,6.9),.099,0x51311f)
 if(s<0)garland(b,k.clone().addScaledVector(up,6.61),p(6.79,6.61,v),1.63,[0x81212a,0xdc7923,0x498782])
 b.bar(p(s*7,-.45,v),p(0,-4.1,v-2),.27,0x795139)
 if(j%2===0)explorer(b,p(s*rnd(1.48,2.16),0,v-.99),j===2?.91:.438,pick([0x984135,0x456451,0xa5823a]),0x291b18,s*.46)
 }
 for(let s of sides){
 bridge(b,p(s*6,0,62),p(s*24,4,98),2.7,3)
 limb(b,[[x+41*s,2,z+126,7],[x+28*s,64,z+101,4.46],[x+24*s,88,z+98,4.21],[x+34*s,157,z+91,2.6]],13,18)
 deck(b,p(s*24,4,98),11,11,1,2.9)
 garland(b,p(s*6.79,6.61,26),p(s*20,9.41,18),2,[0x7a5034,0xaa5533])
 }
 for(let j=0;j<6;j++){
 let a=j*tau/6,start=p(0,0,0).add(circle(23,a))
 let target=cities.all.map(n=>n.ring).flat().filter(v=>abs(Math.atan2(sin(Math.atan2(v.z-z,v.x-x)-a),cos(Math.atan2(v.z-z,v.x-x)-a)))<.51&&abs(v.y-level)<21).sort((l,r)=>l.distanceToSquared(start)-r.distanceToSquared(start))[0]
 if(target)bridge(b,start,target,2.22,5.1,0)
 }
}
