import {V,Surface,T,circle,rot,PI,tau,abs,sin,cos,ss,max,min,mix,rnd,pick,clamp,tone,blend,sweep,cable,vec,align,srand,ns,fbm,hypot,exp} from './mesh.js'
import {plume,sapling,fern,broad,fungus,flowers} from './leaf.js'
import {vine,limb} from './tree.js'
import {lamp} from './city.js'
export function floorY(x,z){
 let trail=ss(1.46,8,abs(x))
 let core=-5.86+5.86*ss(30,113,z)
 let basis=core+trail*(.47+fbm(x*.054,z*.054)*1.03+.22*ns(x*.43,z*.43)+.11*ns(x*1.1,z*1.1))+.042*ns(x*.72,z*.63)
 basis=mix(basis,1.32,ss(4.85,1.1,hypot(x-7.06,z-113)))
 basis=mix(basis,2.46,ss(3.33,1.18,hypot(x-9.25,z-116.5)))
 basis=mix(basis,1.22,ss(2.1,.58,hypot(x-5.28,z-112.33)))
 return basis
}
export const ground=(x,z,dy=0)=>V(x,floorY(x,z)+dy,z)
export function terrain(b,fn,x0,z0,x1,z1,n,m=n,k=1){
 let g=b.surf('ground')
 g.grid(n,m,(a,t)=>{
 let x=mix(x0,x1,a),z=mix(z0,z1,t),h=fn(x,z)
 let c=blend(0x8b9e53,0x5e8334,ss(-.51,.66,ns(x*.12,z*.12)))
 if(abs(x)<2&&z>46&&z<150)c=blend(0xd3b891,c,ss(.76,1.83,abs(x)))
 g.add(V(x,h,z),tone(c,k*(.76+.23*ns(x*.27,z*.27))),x/5,z/5)
 },true)
}
function rock(b,p,r,col=0x9ba26b){
 b.put('stone'+Math.floor(rnd(0,4)),'rock',p,[r,r*rnd(.44,1.1),r*rnd(.68,1.6)],tone(col,rnd(.65,1.13)),rot(rnd(-.3,.3),rnd(0,tau),rnd(-.34,.34)))
}
export function curtain(b,x,z,y,base,w){
 let surf=b.surf('fall')
 for(let j=0;j<9;j++){
 let t=x+rnd(-w,w),width=rnd(.03,.28)*w,depth=z+rnd(-1,1)
 surf.grid(3,15,(u,v)=>{
 let px=t+(u-.5)*width*(.5+v)
 surf.add(V(px,mix(y,base,v),depth+Math.sqrt(v)*3+.13*sin(u*3+v*13)),tone(0x9fc6ca,rnd(.61,1.08)),u,v*6)
 })
 }
 for(let i=0;i<18;i++)b.glow([x+rnd(-w,w),base+rnd(0,1.61),z+3.72],rnd(2,9),0xa2cfd2,.24)
}
export function bigtree(b,x,z,h,r,base=-7,quality=1){
 let a=rnd(-.12,.12)*h,k=rnd(-.13,.13)*h
 let path=[[x,base-3,z,r*1.6],[x,base+h*.16,z,r],[x+a*.51,base+h*.41,z+k*.43,r*.73],[x+a,base+h*.72,z+k,r*.62],[x+a*.7,base+h,z+k*.58,r*.23]]
 limb(b,path,quality?14:8,quality?19:7,.2)
 for(let j=0;j<(quality?10:5);j++){
 let ang=j*2.4
 if(quality){
 let root=circle(r*2.89,ang,base-.85).add(V(x,0,z))
 limb(b,[[x,base+r*2,z,r*.57],[...root.clone().lerp(V(x,base,z),.52).add(V(0,r*.59,0)),r*.49],[...root,r*.16]],6,6)
 }
 let start=V(...path[j%2?2:3]),end=start.clone().add(circle(h*rnd(.11,.29),ang,h*rnd(.17,.35)))
 let mid=start.clone().lerp(end,.58);mid.y-=h*.063
 if(quality)limb(b,[[...start,r*.46],[...mid,r*.29],[...end,r*.09]],8,9)
 else b.bar(start,end,r*.41,0x62422c,'solid','cone')
 plume(b,end,h*rnd(.13,.23),h*.135,pick([0x678536,0x557e34,0x547641,0x668e34]),quality)
 if(quality)vine(b,mid,rnd(7,20),.16,0)
 }
}
export function explorer(b,p,s,coat,hair,dir=0){
 function pt(x,y,z=0){return p.clone().add(V(x*cos(dir)+z*sin(dir),y,-x*sin(dir)+z*cos(dir)).multiplyScalar(s))}
 const face=0xd29a6a
 for(let k of [-1,1]){
 let hip=pt(.107*k,.89),boot=pt(.139*k,.126,.089*k),knee=pt(.126*k,.497,.049*k-.048)
 b.bar(hip,knee,.096*s,0x423934,'solid','taper');b.bar(boot,knee,.073*s,0x3a2318)
 b.orb(pt(.139*k,.067,.089*k-.043),[.085*s,.068*s,.14*s],0x30221c,rot(0,dir,0))
 let q=pt(k*.23,1.399),elbow=pt(k*.304,1.18),hand=pt(k*.328,1,-.098)
 b.bar(q,elbow,.088*s,coat);b.bar(elbow,hand,.065*s,0x76412c);b.orb(hand,.06*s,face)
 }
 b.put('taper','solid',pt(0,.809),[.279*s,.56*s,.214*s],coat,rot(0,dir,0))
 b.put('taper','solid',pt(0,1.238),[.243*s,.411*s,.169*s],coat,rot(0,dir,PI))
 b.put('pole','solid',pt(0,1.031),[.186*s,.102*s,.143*s],0x975832,rot(0,dir,0))
 b.orb(pt(0,1.413),[.29*s,.097*s,.17*s],coat,rot(0,dir,0))
 b.orb(pt(0,1.596),[.117*s,.152*s,.121*s],face,rot(0,dir,0))
 b.orb(pt(0,1.643,.036),[.137*s,.155*s,.131*s],hair,rot(0,dir,0))
 b.orb(pt(.035,1.776,.106),.081*s,hair)
 // Layered travelling clothes. Folded hem, shoulder leaves, fillets and leather pack.
 let g=b.surf('solid')
 g.grid(36,17,(u,t)=>{
 let a=(u-.5)*3.74
 let fold=.038*sin(u*44+t*1.6)*t,wd=.231+t*.167+fold
 let y=1.414-t*(1.278-.24*abs(a)/1.87+.044*sin(u*23))
 let pt0=pt(wd*sin(a)-.113*t*t,y,wd*.66*cos(a)+.083+.124*t*t)
 let pigment=tone(coat,.69+.31*cos(u*44+t*1.6)+.28*(1-t))
 g.add(pt0,t>.96||u<.031||u>.969?0xbf9046:pigment,u,t)
 })
 for(let k of [-1,1]){
 for(let i=0;i<4;i++){
 b.orb(pt(k*(.125+i*.044),1.47-i*.035,.063),[.113*s,.046*s,.186*s],i===2?0xa98041:tone(coat,1.47-.18*i),rot(.12,dir,-k*.4))
 }
 b.orb(pt(.119*k,1.568,.011),[.025*s,.059*s,.034*s],face,rot(0,dir,.22*k))
 b.orb(pt(.049*k,1.599,-.105),[.018*s,.011*s,.014*s],0x281d15)
 b.bar(pt(.23*k,1.4,.16),pt(-.103*k,1.02,.237),.024*s,0xab7e47)
 b.bar(pt(.304*k,1.18,0),pt(.323*k,1.06,-.071),.072*s,0x74452c)
 for(let j=0;j<3;j++)b.orb(pt(.314*k,1.167-.04*j,-.02*j),[.078*s,.019*s,.078*s],0xb98a40)
 b.bar(pt(k*.139,.134,.089*k),pt(k*.128,.369,.05*k),.084*s,0x473124)
 }
 b.orb(pt(0,1.745,.089),[.137*s,.033*s,.128*s],0xbc8f41,rot(0,dir,0))
 for(let i=0;i<17;i++){
 let v=i*.0077-.07
 let line=[[...pt(v,1.741,.097),.025*s],[...pt(v+.034,1.58,.167),.029*s],[...pt(v-.037,1.39,.249),.026*s],[...pt(v-.134,1.175,.293),.017*s],[...pt(v-.16+.021*sin(i),1.03+.07*sin(i*2.39),.38),.001]]
 sweep(b,line,tone(hair,.7+.29*sin(i)+.19*cos(i)), 'solid',5,10)
 }
 b.bar(pt(-.149,1.767,.122),pt(.161,1.739,.08),.012*s,0xe6c270)
 b.orb(pt(-.149,1.767,.122),.033*s,0x7fd8bd)
 b.bar(pt(.348,.013,-.092),pt(.311,1.948,-.093),.024*s,0x563720)
 b.orb(pt(.31,1.958,-.09),.058*s,0x8bffd5,undefined,'lit')
 b.glow(pt(.31,1.958,-.09),.42*s,0x50fedf)
}
export function valley(b){
 srand(173)
 terrain(b,floorY,-92,-60,92,164,339,398)
 terrain(b,floorY,-330,-310,330,-60,84,38)
 terrain(b,floorY,-330,164,330,300,84,24)
 for(let s of [-1,1])terrain(b,floorY,s<0?-330:92,-60,s<0?-92:330,164,34,42)
 // The flagstones follow the long slope. Keep the processional axis open.
 for(let i=0;i<131;i++){
 let z=56.4+i*.643,x=sin(z*.32)*.119
 for(let j of [-1,0,1]){
 let w=rnd(.82,1.16)
 let p=ground(x+j*1.06,z,.02)
 b.box(p,[w,.14,.625],tone(0xceb491,rnd(.67,1.19)),rot(-.075*ss(114,73,z),rnd(-.057,.057),rnd(-.037,.037)),'rock')
 }
 }
 srand(173);for(let i=0;i<45;i++){
 let a=i*2.399,r=rnd(119,218),x=r*cos(a),z=r*sin(a)
 if(z>102&&abs(x)<60)continue
 bigtree(b,x,z,rnd(118,254),rnd(4,18),-9,0)
 }
 for(let s of [-1,1]){
 for(let j=0;j<18;j++){
 let x=s*rnd(61,119),z=rnd(-94,89)
 if(z>35&&abs(x)<80)continue
 bigtree(b,x,z,rnd(86,154),rnd(4.1,10),-9,j%4===0?1:0)
 }
 for(let j=0;j<28;j++){
 let x=s*rnd(28,92),z=rnd(-5,126)
 let p=ground(x,z)
 if(abs(x)<(132-z)*.815+11)continue
 if(j%3===0)bigtree(b,x,z,rnd(28,56),rnd(1.63,3.5),p.y,1)
 else sapling(b,p,rnd(8,23),pick([0x456832,0x628f39,0x769442]),0)
 }
 for(let j=0;j<6;j++){
 let x=s*rnd(39,94),z=rnd(-40,-10)
 let ht=rnd(36,78),w=rnd(.55,2.1)
 curtain(b,x,z,ht,-7,w)
 limb(b,[[x+11*s,ht+41,z-20,9],[x+4*s,ht+6,z-11,6.4],[x,ht-3,z-5,4],[x-9*s,ht-4,z-11,2.71]])
 plume(b,V(x,ht,z-4),11,5.8,0x607e31,1)
 for(let k=0;k<6;k++)vine(b,V(x+rnd(-6,6),ht,z-3),rnd(11,24),.067,0)
 }
 srand(s<0?42:423)
 // Framing trunks close to the viewer, with transparent gaps for the balconies.
 limb(b,[[s*12,-3,119,2.45],[s*11.8,3,119,1.71],[s*10.35,7,119,1.31],[s*8,11,117,.82],[s*7,18,114,.61]],21,25)
 for(let j=0;j<6;j++){
 let a=V(s*11.6,2+rnd(-1,5),119),p=V(s*rnd(7.3,10.6),rnd(5.6,11.8),rnd(117,120.5))
 let m=a.clone().lerp(p,.54);m.y+=rnd(-1.2,.84)
 limb(b,[[...a,.36],[...m,.21],[...p,.064]],8,11)
 for(let i=0;i<6;i++)plume(b,p.clone().add(circle(rnd(.2,1.86),rnd(0,tau),rnd(-.42,1))),rnd(.96,2.1),rnd(.94,1.94),pick([0x628b37,0x537238,0x415f2b]),1)
 vine(b,m,rnd(.8,3.33),.021,1)
 }
 limb(b,[[s*11,-.1,119,2],[s*8,1.3,117,1.04],[s*5.3,.53,114,.57],[s*4,-.5,112,.19]],10,13)
 }
 sapling(b,ground(-23,53,-.17),15.48,0xffaf2e,1)
 sapling(b,ground(29,39,-.32),17.2,0xcf8c2d,1)
 for(let i=0;i<480;i++){
 let x=rnd(-62,62),z=rnd(-11,138)
 if(abs(x)<max(6,(z-44)*.12)||z>95&&abs(x)<15||abs(x)<(132-z)*.73&&z<44)continue
 let p=ground(x,z),r=rnd(.57,4.71)
 rock(b,p,r)
 plume(b,p.add(V(0,r*.7,0)),r*1.38,r*.86,pick([0x79913b,0x678c33,0x7b9d41]),0)
 }
 for(let i=0;i<5300;i++){
 let z=rnd(50,136),x=pick([-1,1])*rnd(1.35,31),p=ground(x,z,-.065),size=rnd(.14,.94)*ss(1.31,2.76,abs(x))
 if(z>109&&z<118&&x>5.36&&x<10.21)size*=.4
 b.put('small','grass',p,[size,size*rnd(.53,1.14),size],pick([0x96b040,0xb8b749,0x7f983b,0x639447]),rot(0,rnd(0,tau),0))
 if(i%18===0)rock(b,p,size*rnd(.21,.96))
 }
 for(let j=0;j<480;j++){
 let z=rnd(68,128),x=pick([-1,1])*rnd(1.57,min(16,(132-z)*.91)),p=ground(x,z,-.035),r=rnd(.18,1.45)*ss(1,3.5,abs(x))
 if(x>5&&x<10&&z>108&&z<122)continue
 if(j%8===0)fern(b,p,r)
 else if(j%5===0)broad(b,p,r,1,6)
 else if(j%3===0)fungus(b,p,r*.55,j%4===0)
 else for(let k=0;k<7;k++)flowers(b,ground(x+rnd(-.59,.59),z+rnd(-.41,.41)),rnd(.21,.54),pick([0x9960dc,0x9276e5,0xe8d6ff,0x6942af,0xb363de]))
 }
 for(let [x,z,h] of [[-5.28,123.7,1.44],[-6.43,120.4,1.33],[-8.42,118,1.83],[6.1,124.3,.95],[10.55,118.6,.79],[4.1,126.4,.7]])broad(b,ground(x,z),h,0,11)
 for(let [x,z,h] of [[-4.32,111,1.1],[-3.76,110.3,.87],[2.34,99,.77],[-6.43,114,.69],[4.7,110,.64],[5.34,109,.87],[-7,117,.52]])fungus(b,ground(x,z),h,false)
 for(let i=0;i<28;i++){
 let x=rnd(-7.4,-5.3),z=rnd(116,119)
 fungus(b,ground(x,z),rnd(.11,.39),true)
 }
 b.put('stag','deer',ground(7.06,113,-.008),1.07,0xffffff,rot(0,-.27,0))
 b.put('pard','pard',ground(9.25,116.5,-.036),1.16,0xffffff,rot(0,.18,.04))
 explorer(b,ground(-.57,79,.11),.99,0x405353,0x2b211e,.034)
 explorer(b,ground(.12,78.72,.14),1.054,0x735136,0xe9dfb9,-.28)
 explorer(b,ground(5.28,112.33,-.035),.943,0x315244,0x723a22,-.83)
 for(let s of [-1,1])for(let j=0;j<4;j++){
 let p=ground(s*2.02,59+j*4.04)
 b.bar(p,p.clone().add(V(0,1.11,0)),.072,0x79492a);lamp(b,p.add(V(0,1.31,0)),.35)
 }
}
