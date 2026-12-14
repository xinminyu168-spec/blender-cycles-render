import {V,Surface,T,up,circle,rot,PI,tau,abs,sin,cos,ss,max,min,mix,rnd,pick,clamp,tone,blend,sweep,cable,vec,align,srand,ns,fbm,hypot,exp} from './mesh.js'
import {plume,sapling,fern,broad,fungus,flowers} from './leaf.js'
import {vine,limb} from './tree.js'
import {terrainUnder,waterRange} from './basin.js'
import {lamp} from './city.js'
import {elephantEars} from './arbors.js'
import {forestPair} from './companions.js'
import {pilgrimPath,verge,canopyEdge,ledge} from './approach.js'
import {outskirts} from './mantle.js'
export function floorY(x,z){
 let trail=ss(1.46,8,abs(x))
 let core=-5.86+5.86*ss(30,113,z)
 let basis=core+trail*(.47+fbm(x*.054,z*.054)*1.03+.22*ns(x*.43,z*.43)+.11*ns(x*1.1,z*1.1))+.042*ns(x*.72,z*.63)
 basis=mix(basis,1.434,ss(3.70,1.04,hypot(x-7.802,z-113)))
 basis=mix(basis,2.432+.2136*ss(8.79,9.321,x),ss(2.422,1.016,hypot(x-9.041,(z-116.5)*1.257)))
 const edge=1-ss(1.48,5.13,abs(x))
 basis+=edge*(.59*ss(75,86,z)*(1-ss(91,102,z))+.771*ss(98,112,z)*(1-ss(121,129,z)))
 basis+=ss(1.72,2.33,abs(x))*(1-ss(3.36,5.36,abs(x)))*.114*ss(116,123,z)*(1-ss(126,131,z))
 // The two visitors have stopped on the last convex course of the approach.
 // A shallow hollow behind it keeps full silhouettes visible from the gate.
 if(z>80.61&&z<126.92){
 let top=1.685-.0592*(132-z)
 let path=top+.027-.228*ss(84.56,89.6,z)-.156*ss(88,91,z)*ss(103,95,z)
 let bed=mix(path,min(basis,path),ss(87.5,91.7,z))
 basis=mix(basis,bed,ss(80.61,84.,z)*ss(126.92,119.67,z)*ss(3.1,1.04,abs(x)))
 }
 basis=mix(basis,1.352,ss(1.442,.364,hypot((x-3.061)*1.057,z-120.96)))
 return terrainUnder(x,z,basis+outskirts(x,z))
}
export const ground=(x,z,dy=0)=>V(x,floorY(x,z)+dy,z)
export function terrain(b,fn,x0,z0,x1,z1,n,m=n,k=1){
 let g=b.surf('ground')
 g.grid(n,m,(a,t)=>{
 let x=mix(x0,x1,a),z=mix(z0,z1,t)
 // A finer contact mesh beneath the four forepaws and the stair approach.
 if(x0===-92&&x1===92&&z1===164){
 const spans=(v,l,lo,hi,r,A,B)=>v<A?mix(l,lo,v/A):v<B?mix(lo,hi,(v-A)/(B-A)):mix(hi,r,(v-B)/(1-B))
 x=spans(a,x0,-11.82,11.82,x1,.326,.674)
 z=spans(t,z0,108.04,129.73,z1,.611,.895)
 }
 let h=fn(x,z)
 let c=blend(0x8b9e53,0x5e8334,ss(-.51,.66,ns(x*.12,z*.12)))
 if(abs(x)<2&&z>46&&z<150)c=blend(0xd3b891,c,ss(.76,1.83,abs(x)))
 g.add(V(x,h,z),tone(c,k*(.76+.23*ns(x*.27,z*.27))),x/5,z/5)
 },true)
}
function rock(b,p,r,col=0x9ba26b){
 b.put('stone'+Math.floor(rnd(0,4)),'rock',p,[r,r*rnd(.44,1.1),r*rnd(.68,1.6)],tone(col,rnd(.65,1.13)),rot(rnd(-.3,.3),rnd(0,tau),rnd(-.34,.34)))
}
function curtain(b,x,z,y,base,w){
 // Channel at the eastern grove. The jet is rendered with the same
 // time-of-flight model as the larger falls, in torrent.js.
 for(let s of [-1,1]){
 let path=[[x-3,y-.32,z-8,1.134],[x+s*w,y-.114,z-4,.837],[x+s*w,y-.22,z-.31,.451]]
 limb(b,path,9,13,.22)
 for(let j=0;j<5;j++){
 let q=V(x+w*s+.42*sin(j),y-.27,z-3.74+.713*j)
 rock(b,q,.72);plume(b,q,.93,.736,0x6c8938,0)
 }
 }
 let vein=b.surf('water')
 vein.grid(14,12,(u,t)=>{
 let p=V(x+w*1.61*(u-.5)-3.*(1.-t)**2,y+.36*(1-t)+.04*sin(11*u),z-.202-7*(1-t))
 vein.add(p,0x4a7681,u,t)
 },true)
}
export function bigtree(b,x,z,h,r,base=-7,quality=1){
 b=b.surround(x,z)
 let a=rnd(-.12,.12)*h,k=rnd(-.13,.13)*h
 // Preserve a clear corridor around the two residential branches.
 if(abs(x)>48&&abs(x)<92&&z>-18&&z<49){x=Math.sign(x)*(104+.33*(abs(x)-54));z-=18.61}

 let path=[[x,base-3,z,r*1.6],[x,base+h*.16,z,r],[x+a*.51,base+h*.41,z+k*.43,r*.73],[x+a,base+h*.72,z+k,r*.62],[x+a*.7,base+h,z+k*.58,r*.23]]
 const nearPond=hypot(x+51,z-26)<44

 limb(b,path,nearPond?27:quality?14:8,nearPond?36:quality?19:7,.2)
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
// Large, ribbed heart leaves along the water's edge. The veins follow each
// folded membrane, so the glints move with the viewer instead of the camera.
function alocasia(b,p,size){
 const material=b.surf('leaf')
 for(let j=0;j<7;j++){
 let a=j*2.4+1.31,k=size*rnd(.73,1.33)
 let dir=circle(1,a),side=circle(1,a+PI/2)
 let root=p.clone().addScaledVector(dir,k*rnd(.137,.46)).addScaledVector(up,k*(j<3?.84:.49))
 let tip=p.clone().addScaledVector(dir,k*rnd(.42,.719)).addScaledVector(up,k*rnd(.74,1.34))
 sweep(b,[[...p,k*.018],[...root.lerp(tip,.39),k*.013],[...tip,k*.008]],0x496227,'solid',6,9)
 let r=k*rnd(.359,.62),roll=rnd(-.41,.42),pitch=rnd(-.27,.43)
 let c=pick([0x668f38,0x8a973c,0x6d9336,0x5a7d29,0xa3aa40])
 function point(u,v){
 let t=2*u-1
 let width=sin(PI*v)**.52*(1.12-.66*v)*(1+.057*cos(v*25))
 let q=tip.clone().addScaledVector(dir,r*(1.83*v-.37-.3*t*t*(1-v)))
 q.addScaledVector(side,r*t*width)
 let vein=Math.pow(abs(cos(21*v-abs(t)*3.9)),4)
 let fold=.071*abs(t)*vein+.021*cos(t*41+v*48)*abs(t)
 q.y+=r*(.32*sin(v*PI)+v*pitch+width*(t*roll+.42*abs(t)-.21*t*t*t*t+.04*vein+fold)+.043*sin(v*8+t))
 return q
 }
 material.grid(22,24,(u,v)=>{
 let t=u*2-1,vein=Math.pow(abs(cos(v*21-abs(t)*3.9)),4)
 material.add(point(u,v),tone(c,.59+.26*vein+.24*v+.49*ss(.23,.0,abs(t))+.12*sin(v*37+t*11)),u,v)
 })
 let path=[]
 b.bar(tip,point(.5,.2),k*.011,0x567832,'leaf')
 for(let i=0;i<=11;i++)path.push([...point(.5,i/11),r*mix(.022,.003,i/11)])
 sweep(b,path,0x9ba350,'leaf',6,13)
 for(let t of lrX)for(let i=1;i<5;i++){
 let q=[]
 for(let k=0;k<6;k++)q.push([...point(.5+t*k*.092,i*.145+.184*k/5),r*.0073*(1-k*.14)])
 sweep(b,q,0x859448,'leaf',4,6)
 }
 }
}
const lrX=[-1,1]
function frameGarden(b){
 srand(33034)
 alocasia(b,ground(-7.923,118.366,.362),1.784)
 alocasia(b,ground(-8.76,117.69,.241),1.927)
 alocasia(b,ground(-5.44,123.77),.685)
 for(let s of [-1,1]){
 for(let j=0;j<19;j++){
 let p=ground(s*rnd(1.37,5.16),rnd(124,129))
 if(p.z>128&&abs(p.x)>3.19)continue
 let k=rnd(.19,.57)
 if(j%3===0)fern(b,p,k,5)
 else if(j%2===0)broad(b,p,k,1,7)
 else fungus(b,p,k*.62,j%3===1)
 }
 for(let j=0;j<18;j++){
 let v=ground(s*(3.4+rnd(-1.02,1.65)),rnd(118.65,121.31),-.04)
 fungus(b,v,rnd(.091,.37),true)
 }
 for(let j=0;j<13;j++){
 let p=V(s*11.84,rnd(3.64,6.63),118.59),v=V(s*rnd(10.134,12.36),rnd(7.41,10.68),rnd(115.69,118.21))
 let q=p.clone().lerp(v,.618).add(V(rnd(-.57,.57),-.64,.17))
 limb(b,[[...p,.093],[...q,.061],[...v,.016]],6,7)
 for(let k=0;k<6;k++)plume(b,v.clone().add(circle(rnd(.17,1.28),k*2.4,rnd(-.47,.28))),rnd(.47,.86),rnd(.45,.803),pick([0x72a546,0x6f9839,0x8c963b]),0)
 }
 }
 for(let i=0;i<42;i++){
 let p=V(-20.37+rnd(-3.16,3.16),rnd(6.03,10.74),rnd(60,64))
 let v=V(-20.7,2.91,61)
 let j=v.clone().lerp(p,.67).add(V(-.42,-.28,0))
 limb(b,[[...v,.139],[...j,.069],[...p,.02]],5,5)
 plume(b,p,rnd(1.27,2.688),rnd(1,2.36),pick([0xf5ab26,0xf99a24,0xd4791e]),0)
 }
 let top=V(-20.7,2.91,61),base=ground(-22,59,-.46)
 limb(b,[[...base,.73],[-21.67,.21,60,.48],[...top,.337],[-20.5,9,62,.19]],9,11)
}
export function valley(b,regional=false){
 srand(173)
 terrain(b,floorY,-92,-60,92,164,486,528)
 if(!regional){
 terrain(b,floorY,-330,-310,330,-60,84,38)
 terrain(b,floorY,-330,164,330,300,84,24)
 for(let s of [-1,1])terrain(b,floorY,s<0?-330:92,-60,s<0?-92:330,164,34,42)
 }
 // The flagstones follow the long slope. Keep the processional axis open.
 pilgrimPath(b,ground)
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
 // Rain channels in the west feed the pool instead of terminating mid-air.
 if(s>0)for(let j=0;j<2;j++){
 let x=57+j*9.8,z=-29+j*1.6
 let ht=48-8.18*j
 curtain(b,x,z,ht,-7,j===0?1.51:.91)
 limb(b,[[x+8,-13,z-11,9],[x+6,ht-23,z-9,6.5],[x,ht-4,z-6,5.4],[x-6,ht+6,z-12,2.32]])
 plume(b,V(x,ht,z-4),11,5.8,0x607e31,1)
 for(let k=0;k<6;k++)vine(b,V(x+rnd(-6,6),ht,z-3),rnd(11,24),.067,0)
 }
 srand(s<0?42:423)
 // Framing trunks close to the viewer, with transparent gaps for the balconies.
 limb(b,[[s*12.51,-3,119,2.18],[s*12.9,3,119,1.58],[s*12.05,7,119,1.014],[s*11.53,11,117,.621],[s*10.26,18,114,.465]],21,25)
 for(let j=0;j<6;j++){
 let a=V(s*12.59,2+rnd(-1,5),119),p=V(s*rnd(9.46,11.44),rnd(5.74,11.71),rnd(117.1,119.86))
 let m=a.clone().lerp(p,.54);m.y+=rnd(-1.2,.84)
 limb(b,[[...a,.36],[...m,.21],[...p,.064]],8,11)
 for(let i=0;i<6;i++)plume(b,p.clone().add(V(.471*s,.313,.072)).add(circle(rnd(.2,1.72),rnd(0,tau),rnd(-.42,1))),rnd(.41,1.08),rnd(.43,1.07),pick([0x628b37,0x537238,0x415f2b]),1)
 vine(b,m,rnd(.8,3.33),.021,1)
 }
 limb(b,s>0?[[11,-.1,119,2],[8.921,1.39,116.865,.946],[6.923,.29,116.177,.695],[4,-.5,112,.19]]:[[s*11,-.1,119,2],[s*8,1.3,117,1.04],[s*5.3,.53,114,.57],[s*4,-.5,112,.19]],10,13)
 }
 sapling(b,ground(-23,53,-.17),15.48,0xffaf2e,1)
 sapling(b,ground(26.31,39,-.32),18.931,0xc58636,1)
 for(let i=0;i<480;i++){
 let x=rnd(-62,62),z=rnd(-11,138)
 if(waterRange(x,z)<1.09||abs(x)<max(6,(z-44)*.12)||z>95&&abs(x)<15||abs(x)<(132-z)*.73&&z<44)continue
 let p=ground(x,z),r=rnd(.57,4.71)
 if(abs(x)<19&&z>69)r*=.216
 rock(b,p,r)
 plume(b,p.add(V(0,r*.7,0)),r*1.38,r*.86,pick([0x79913b,0x678c33,0x7b9d41]),0)
 }
 for(let i=0;i<5300;i++){
 let z=rnd(50,136),x=pick([-1,1])*rnd(1.35,31),p=ground(x,z,-.065),size=rnd(.14,.94)*ss(1.31,2.76,abs(x))
 if(z>109&&z<118&&x>5.36&&x<10.21)size*=.233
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
 for(let [x,z,h] of [[-5.47,123.9,.588],[-6.43,120.4,.86],[-8.42,118,1.47],[6.1,124.3,.95],[10.55,118.6,.79],[4.1,126.4,.7]])broad(b,ground(x,z),h,0,11)
 for(let [x,z,h] of [[-4.64,111,.845],[-3.76,110.3,.613],[2.34,99,.77],[-6.43,114,.49],[4.7,110,.64],[5.34,109,.87],[-7,117,.52]])fungus(b,ground(x,z),h,false)
 for(let i=0;i<28;i++){
 let x=rnd(-7.4,-5.3),z=rnd(116,119)
 fungus(b,ground(x,z),rnd(.11,.39),true)
 }
 frameGarden(b)
 verge(b,ground)
 canopyEdge(b,ground)
 elephantEars(b,ground)
 ledge(b,ground)
 forestPair(b,ground)
 // Distinct, life-scale silhouettes. Even with the crest the listener
 // stands under a metre tall, closer to us than the deer.
 b.put('sylvan','sylvan',ground(3.061,120.96,-.008),.462,0xffffff,rot(0,.342,0))
 b.put('guide','guide',ground(-.892,84.56,.112),.912,0xffffff,rot(.056,-.049,0))
 b.put('seeker','seeker',ground(.044,84.363,.109),.964,0xffffff,rot(.046,.051,0))
 for(let s of [-1,1])for(let j=0;j<4;j++){
 let p=ground(s*2.02,59+j*4.04)
 b.bar(p,p.clone().add(V(0,1.11,0)),.072,0x79492a);lamp(b,p.add(V(0,1.31,0)),.35)
 }
}
