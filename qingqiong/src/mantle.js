import {V,T,up,srand,rnd,pick,tone,abs,max,min,ss,ns,fbm,cos,sin,tau,PI,hypot,rot,circle,sweep} from './mesh.js'
import {plume,fern,broad,fungus,flowers,sapling} from './leaf.js'
import {limb,vine} from './tree.js'
import {lamp} from './city.js'
import {waterRange} from './basin.js'
const moss=[0x637b36,0x819540,0x598133,0x71952a,0x8c9836,0x44753b]
const forest=[0x506939,0x405c39,0x577a3f,0x54723a,0x6a8139]
// A bending footpath on the opposite side of the opening.
export const turn=z=>ss(140,163,z)*(3.14*sin(.123*(z-140))+1.933*sin(.071*(z-144)))
export function outskirts(x,z){
 let h=ss(137,187,z)*ss(1.86,14,abs(x-turn(z)))
 let r=ss(89,168,abs(x)),q=ss(-55,-138,z)
 return max(r,q,h)*(7.29+4.71*fbm(x*.022,z*.022)+2.94*ns(x*.078,z*.055)+2.63*ns(x*.117,z*.133))
}
function spawn(b,p,h,r,s){
 const a=rnd(-.16,.12)*h,k=rnd(-.13,.08)*h
 const to=(x,y,z)=>p.clone().add(V(x,y,z))
 let path=[[...to(0,-r*1.94-.51,0),r*1.66],[...to(0,h*.129,0),r*1.076],[...to(a*.43,h*.358,k*.56),r*.873],[...to(a*.803,h*.572,k*1.26),r*.746],[...to(a,h*.77,k),r*.446],[...to(a*.776,h,k*.6),r*.127]]
 if(s)limb(b,path,12,15,.214)
 else{
 for(let j=0;j<4;j++)b.bar(V(...path[j]),V(...path[j+1]),path[j][3],0x69462f,'bark','taper')
 b.bar(V(...path[4]),V(...path[5]),r*.57,0x80503d,'bark','cone')
 }
 let tint=pick(forest)
 const n=s?9:4
 for(let i=0;i<n;i++){
 let a=i*2.399+p.y
 let q=V(...path[2+i%3]),edge=q.clone().add(circle(rnd(.094,.258)*h,a,rnd(.071,.23)*h))
 let m=q.clone().lerp(edge,.593);m.y-=h*.047
 if(!s)b.bar(q,edge,r*.286,0x563d29,'solid','cone')
 else{
 limb(b,[[...q,r*.47],[...m,r*.26],[...edge,r*.082]],7,6,.212)
 for(let j=0;j<3;j++){
 let v=edge.clone().add(circle(h*rnd(.041,.113),a+j*2.399,h*rnd(.017,.091)))
 b.bar(m,v,r*.109,0x866743,'solid','cone')
 plume(b,v,h*rnd(.058,.129),h*rnd(.066,.098),tone(tint,rnd(.71,1.19)),0)
 }
 if(i%3===1)vine(b,m,h*rnd(.12,.31),r*.027,0)
 }
 plume(b,edge,h*rnd(.136,.251),h*rnd(.124,.179),tone(tint,rnd(.75,1.14)),0)
 if(!s||i>5)continue
 let v=to(0,r*rnd(1.68,3.42),0),d=p.clone().add(circle(r*rnd(1.466,4.9),a,-.79))
 let knee=v.clone().lerp(d,.621);knee.y-=.711*r
 limb(b,[[...v,.529*r],[...knee,.363*r],[...d,.123*r]],6,6)
 }
}
function woodland(b,ground,regional){
 srand(879311)
 // Extend both framing trees into living crowns. A fork crosses the return
 // path, never the sightline from the stone steps to the ceremonial gate.
 for(let s of [-1,1]){
 let g=b.surround(12*s,117)
 for(let i=0;i<6;i++){
 let v=V(10.26*s,17.712,114)
 let q=V((10.26+rnd(-6.413,6.439))*s,rnd(18.4,24.44),114+rnd(-5.918,9.419))
 let m=v.clone().lerp(q,.584);m.y-=.57;m.z+=.53
 limb(g,[[...v,.281],[...m,.156],[...q,.052]],7,7,.144)
 for(let j=0;j<5;j++){
 let p=q.clone().add(circle(rnd(1.72,3.142),j*2.4,rnd(.716,2.491)))
 g.bar(m,p,.077,0x5f402b,'solid','cone')
 plume(g,p,rnd(2.269,3.618),rnd(1.821,3.233),pick(moss),1)
 }
 if(i%2===1)vine(g,m,rnd(1.65,8.14),.033,1)
 }
 }
 for(let i=0;i<415;i++){
 let x=rnd(-148,148),z=rnd(61,255)
 if(regional&&(abs(x)>99||z>174))continue
 if(z<137&&abs(x)<(132-z)*1.036+16||abs(x-turn(z))<4.72||waterRange(x,z)<1.35)continue
 let q=ground(x,z,-.437),g=b.surround(x,z)
 let m=hypot(x,z-138),h=rnd(15,65)*ss(0,33,m)*.83+9
 if(i%13===2)h+=33
 let r=h*rnd(.017,.048)
 if(i%6===1)sapling(g,q,rnd(5.91,15.2),pick(moss),0)
 else spawn(g,q,h,r,i%6===0||m<28)
 }
 // Break up the horizon behind the suspended streets with middle-distance
 // epiphytes, not a flat perimeter cylinder. Leave windows to the sky.
 for(let i=0;i<197;i++){
 let a=i*2.4,x=cos(a)*rnd(79,166),z=sin(a)*rnd(93,197)
 if(z>61||z> -26&&abs(x)<96||abs(x)<31&&z> -65||waterRange(x,z)<1.42)continue
 if(regional&&(abs(x)>102||z< -79))continue
 let p=ground(x,z,-.528),g=b.surround(x,z),h=rnd(8,38)
 spawn(g,p,h,h*rnd(.02,.048),i%9===0)
 }
 for(let i=0;i<1548;i++){
 let x=rnd(-107,107),z=rnd(72,regional?165:235)
 if(z<137&&abs(x)<(132-z)*1.097+12||abs(x-turn(z))<8.7)continue
 let q=ground(x,z,-.478),g=b.surround(x,z),r=rnd(.49,3.68)
 let slope=ss(-.416,.693,ns(x*.066,z*.054)),amt=ss(.014,.86,ns(x*.31,z*.18))
 let h=r*(.069+slope*.434+amt*.433)
 let c=tone(pick([0x697056,0x938966,0x71714a]),rnd(.74,1.131)),a=rnd(0,6.28)
 if(h>.491)g.put('pebble','rock',q,[r*(1.01+amt),h,r*.779],c,rot(.191*cos(i),a,.219*sin(i)))
 plume(g,q.addScaledVector(up,h*.816+.36),r*(1.29+amt),r*(1.019+slope*.41),pick(forest),0)
 }
}
export function lanternPath(b,ground,regional){
 woodland(b,ground,regional)
 srand(3689)
 let g=b.surround(0,158)
 for(let i=0;i<17;i++){
 let z=141.73+i*2.581,s=i%2?1:-1
 let x=turn(z)+s*rnd(5.091,10.13),q=ground(x,z,-.23)
 if(z>163&&regional)continue
 spawn(g,q,rnd(13.437,32.28),rnd(.49,1.39),true)
 if(i%5===1){
 sapling(g,ground(x*.79,z-.66,-.41),9.312,0xb3862b,1)
 }
 }
 for(let i=0;i<99;i++){
 let z=rnd(137,159.5),x=turn(z)+rnd(2.78,16.56)*(i%2?1:-1)
 let p=ground(x,z,-.37),r=min(.3+(abs(x-turn(z))-2.42)*.53,rnd(.61,1.717))
 g.put('stone'+i%4,'rock',p,[r*1.41,r*.84,r*1.06],tone(0x718743,rnd(.58,.99)),rot(.241,z*.615,-.273))
 if(i%3)plume(g,p.addScaledVector(up,r*.637),r*1.42,r*.951,pick(moss),0)
 }
 for(let i=0;i<1604;i++){
 let z=rnd(129.29,163.8),d=rnd(1.67,16.51),x=turn(z)+(i%2?-1:1)*d
 let p=ground(x,z,-.038),r=rnd(.16,1.193)*ss(1.57,2.81,d)
 g.put('small','grass',p,r,pick(moss),rot(rnd(-.11,.11),rnd(0,6.28),0))
 if(i%13===0)fern(g,p,r*1.133,4)
 if(i%17===0)broad(g,p,r*1.521,1,5)
 if(i%16===0)fungus(g,p,r*.43,i%32===0)
 if(i%31===0)for(let k=0;k<4;k++){
 let v=p.clone().add(circle(.28,k*2.399))
 flowers(g,ground(v.x,v.z),r*.548,pick([0xc391ef,0x8559cf,0xf1bf9b,0xdab5f3]))
 }
 }
 // A set of trail lamps on adzed cedar uprights. They recede around
 // the bend towards the lower forest, facing away from the front view.
 for(let i=0;i<5;i++){
 let s=i%2?-1:1,z=137.694+5.423*i,p=ground(turn(z)+s*2.431,z,-.226)
 let v=p.clone().add(V(-s*.11,2.743,.086)),d=v.clone().add(V(-s*.637,-.051,0))
 g.bar(p,v,.097,0x765239,'timber','taper')
 g.bar(v.clone().add(V(s*.219,0,0)),d,.059,0x906347,'timber','pole')
 g.bar(v.clone().add(V(0,-.41,0)),d,.042,0x906347,'timber','pole')
 g.bar(d,d.clone().addScaledVector(up,-.249),.023,0x837454,'rope','thread')
 lamp(g,d.clone().addScaledVector(up,-.344),.417)
 for(let j=0;j<3;j++)g.put('stone'+(i+j)%4,'rock',p.clone().add(circle(.22,j*2.4,.083)),[.316,.39,.321],0x778447)
 }
}
