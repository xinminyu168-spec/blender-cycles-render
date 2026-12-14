import {T,V,Batch,Surface,up,srand,rnd,ns,fbm,hash,ss,mix,tone,blend,abs,cos,sin,hypot,PI,tau,min,max,clamp,exp,floor,circle,rot,pick,shapes,align,sweep,cable} from './mesh.js'
import {water,dist,height,onLand,landmarks} from './land.js'
import {plume,fern,broad,flowers,fungus,sapling} from './leaf.js'
import {limb,vine} from './tree.js'
import {bridge,lamp,hall,deck} from './city.js'
import {explorer} from './valley.js'
const signs=[-1,1]
function stone(b,p,r,h,color=0x848567){
 b.put('stone'+floor(rnd(0,4)),'rock',p,[r,h,r*rnd(.69,1.35)],tone(color,rnd(.74,1.11)),rot(rnd(-.16,.16),rnd(0,tau),rnd(-.18,.18)))
}
function petalMesh(){
 let body=new Surface()
 for(let i=0;i<6;i++){
 let a=tau*i/6
 body.grid(2,3,(u,t)=>{
 let v=V((u-.5)*.83*(.09+sin(PI*t)),.24*t+.21*t*t+.095*abs(2*u-1),t).applyAxisAngle(up,a)
 body.add(v,blend(0x539599,0xe8fdff,ss(0,.71,t)),u,t)
 })
 }
 return body.build()
}
export function moonfield(b){
 srand(117)
 let [x,z]=landmarks.moon
 shapes.moonbud=petalMesh()
 for(let j=0;j<3800;j++){
 let p=circle(59*Math.sqrt(rnd()),rnd(0,tau))
 let px=x+p.x,pz=z+p.z
 if(height(px,pz)<water||ns(px*.21,pz*.21)<-.43)continue
 let h=rnd(.28,.76)
 for(let i=0;i<3;i++){
 let q=onLand(px+rnd(-.49,.49),pz+rnd(-.49,.49))
 let end=q.clone().add(V(rnd(-.13,.13),h,rnd(-.15,.15)))
 let r=h*rnd(.282,.58)
 b.bar(q.clone().addScaledVector(up,-.3),end,.013,0x63935f,'solid','thread')
 b.put('moonbud','moonbud',end,[r,r,r],pick([0xffffff,0xd9efff,0xacf7ff,0xd7d9ff]),rot(rnd(-.28,.28),rnd(0,tau),rnd(-.24,.24)))
 if(i===1){
 b.glow(end,r*7,0x79bafa,.34)
 b.put('small','grass',q,h*.92,0x719f5a,rot(0,rnd(0,tau),0))
 }
 }
 }
 for(let j=0;j<58;j++){
 let a=rnd(0,tau),r=rnd(45,119),p=onLand(x+r*cos(a),z+r*sin(a))
 if(p.y<water||p.z<z-24&&abs(p.x-x)<44)continue
 sapling(b,p,rnd(9,31),pick([0x47768b,0x568797,0x7c86aa,0x4c9180,0xb2bfe1]),1)
 stone(b,p,3.4,2.17)
 }
 for(let sign of signs){
 let path=[[x+sign*31,-4,z-24,4],[x+sign*22,6,z-24,3.2],[x+sign*18,21,z-23,2.1],[x+sign*11,27,z-21,1.6],[x-sign*7,31,z-24,.91],[x-sign*18,38,z-24,.13]]
 let rings=limb(b,path,14,29)
 for(let i=12;i<28;i++){
 let p=rings[i].p
 vine(b,p,rnd(3,18),.075,1)
 if(i%2===0)plume(b,p,rnd(4,9),4.13,pick([0x7295aa,0x5d94a1,0x72a28b]))
 }
 }
 // The luminous seed is framed by a pair of natural arches.
 for(let i=0;i<86;i++){
 let p=V(x+4,9,z-32).add(circle(rnd(.5,4),i*2.39,rnd(-3.4,3.65)))
 b.orb(p,rnd(.021,.093),0xb9eaff,undefined,'lit','pebble');b.glow(p,1.22,0x83a6ff,.8)
 }
 let p=onLand(x-9,z-12)
 b.put('stag','deer',p,1.149,0xefffff,rot(0,2.881,0))
 explorer(b,onLand(x+1.3,z+1),.44,0x336563,0xd19a61,-.6)
}
export function gorge(b){
 srand(261)
 let [x,z]=landmarks.gorge
 for(let s of signs)for(let j=0;j<26;j++){
 let px=x+s*rnd(17,33),pz=z-105+7.1*j,y=height(px,pz)-4
 let h=rnd(21,62)
 stone(b,V(px,y,pz),rnd(5.7,13),h,0x596766)
 let start=V(px,y+h*.77,pz)
 if(j%2===0){
 let end=V(x-s*26,29+rnd(2,15),pz+8)
 let mid=V(x+3,24+rnd(0,13),pz+4)
 let rings=limb(b,[[...start,4.33],[...mid,rnd(1.38,3.16)],[...end,4.2]],11,14)
 for(let k=3;k<=11;k++){
 let p=rings[k].p;vine(b,p,rnd(5.7,24),rnd(.038,.16),1)
 plume(b,p,rnd(4,9),4,0x3c803d,0)
 }
 }
 }
 for(let j=0;j<648;j++){
 let p=onLand(x+rnd(-21,21),z+rnd(-54,38)),r=rnd(.3,2.91)
 if(abs(p.x-x)<3.3)continue
 if(rnd()>.5)stone(b,p,r,r*rnd(.43,1.33),0x526e66)
 if(j%6===0)fern(b,p,r*.83,5)
 if(j%3===0)broad(b,p,r*.67,1,5)
 }
 for(let j=0;j<106;j++){
 let a=x+pick(signs)*rnd(3,15),d=z+rnd(-46,29)
 let h=rnd(.6,2.81)*(j%11===0?2.2:1)
 for(let k=0;k<7;k++){
 let p=onLand(a+rnd(-1.21,1.21),d+rnd(-1.22,1.22))
 fungus(b,p,h*rnd(.22,1),k%4===0)
 }
 }
 for(let i=0;i<167;i++){
 let t=rnd(-.1,1.1),p=onLand(x+1.32*sin(t*14)+rnd(-.76,.76),z+19-61*t,.054)
 b.orb(p,[rnd(.43,1.68),.11,rnd(.52,1.11)],0x23536a,undefined,'water','blob')
 if(i%3===0)b.glow(p,1.82,0x50bbdd,.42)
 }
 bridge(b,V(x-19,13,z-11),V(x+19,13,z-11),1.74,3.16)
 for(let s of signs)limb(b,[[x+s*18,-3,z-12,3.6],[x+s*19,12,z-11,2.31],[x+s*26,26,z-8,1.67]])
}
function infection(b,p,scale){
 for(let j=0;j<17;j++){
 let a=j*2.4,t=rnd(8,29)*scale
 let root=[],vein=[]
 for(let k=0;k<=8;k++){
 let r=t*(k/8),q=p.clone().add(circle(r,a+.27*sin(k*.96),0))
 q.y=height(q.x,q.z)+Math.pow(1-k/8,3)*6*scale
 let w=mix(1.24,.082,k/8)*scale
 root.push([...q,w])
 q.y+=w*.974
 vein.push([q.x,q.y,q.z,.088*scale])
 if(k===5)b.glow(q,2.86*scale,0xb030ff,.56)
 }
 limb(b,root,8,21)
 sweep(b,vein,0x9e32cb,'lit',5,21)
 }
}
export function blight(b){
 srand(1131)
 let [x,z]=landmarks.blight
 for(let i=0;i<94;i++){
 let a=i*2.4,r=rnd(18,118),p=onLand(x+cos(a)*r,z+sin(a)*r)
 if(p.z>z-6&&abs(p.x-x)<18)continue
 sapling(b,p,rnd(9,42),pick([0xc07415,0xdd9633,0x9c4818,0xb96317,0xc5a959]),1)
 }
 for(let i=0;i<7;i++){
 let p=onLand(x+(i?rnd(-56,56):-3),z+(i?rnd(-53,-22):-5))
 let path=[[p.x,p.y-5,p.z,5.17],[p.x+1,p.y+16,p.z,3.77],[p.x-3,p.y+29,p.z-4,2.51],[p.x+1,p.y+45,p.z,.33]]
 limb(b,path,19,32,.22)
 infection(b,p,i?.62:1)
 for(let k=0;k<13;k++){
 let start=V(...path[k%2+1]),end=start.clone().add(circle(rnd(7,18),k*2.4,rnd(6,19))),m=V().lerpVectors(start,end,.47);m.y-=3.16
 limb(b,[[...start,1.56],[...m,.86],[...end,.11]],8,8)
 for(let j=0;j<3;j++)plume(b,end.clone().add(circle(3.5,j*2.4,i)),rnd(5,8),4,pick([0xcb6213,0xd28828,0xb4791d]))
 }
 }
 for(let i=0;i<1577;i++){
 let v=onLand(x+rnd(-36,36),z+rnd(-24,41))
 b.put('tuft','grass',v,rnd(.24,.93),pick([0xd69136,0xbd7927,0xa3531d]))
 }
}
export function echo(b){
 srand(9293)
 let [x,z]=landmarks.echo
 let p=onLand(x,z-5)
 limb(b,[[p.x,-8,p.z,11],[p.x,25,p.z,6.28],[p.x+5,61,p.z-4,5.43],[p.x-13,131,p.z,2.43]])
 infection(b,p,1.21)
 // A spectral deer, associated with the awakening in chapter 9.
 let stag=V(x,8,z+6)
 b.put('stag','spirit',stag,4.63,0xb5ffea,rot(0,-.19,0))
 for(let i=0;i<154;i++){
 let q=stag.clone().add(circle(rnd(.23,5.7),i*2.4,rnd(.38,12.3)))
 b.orb(q,rnd(.018,.079),0x97ffe1,undefined,'lit','pebble')
 b.glow(q,1.47,0x77ffcb,.51)
 }
 for(let s of signs){
 let path=[[x+s*28,0,z+17,5],[x+s*21,12,z+8,4],[x+s*14,21,z+4,2.84],[x,32,z-7,2.03],[x,43,z-8,.41]]
 let rings=limb(b,path,14,35)
 for(let i=7;i<32;i++){
 let q=rings[i].p
 vine(b,q,rnd(4,12),.078,1)
 plume(b,q,5,4,pick([0x497347,0x679d75,0x76b165]))
 }
 }
 for(let j=0;j<280;j++){
 let p=onLand(x+rnd(-18,18),z+rnd(-8,23))
 if(abs(p.x-x)<2.6)continue
 if(j%7===0)fungus(b,p,rnd(.4,1.75),true)
 else fern(b,p,rnd(.6,1.75),5)
 }
 explorer(b,onLand(x-1.41,z+13),1,0x335842,0x844323,.08)
}
export {waterfall} from './scarp.js'
