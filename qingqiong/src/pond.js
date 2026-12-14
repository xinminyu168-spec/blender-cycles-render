// The rain garden beneath the west street. Geometry and water share the same
// bed elevation. A second camera measures the reflection, including live actors.
import {T,V,Batch,Surface,shapes,sweep,up,mix,min,max,clamp,abs,hypot,PI,tau,ss,sin,cos,srand,rnd,rot,circle,pick,blend,tone,ns,fbm,hash,floor,exp} from './mesh.js'
import {waterRange,inner,tide,ox,oz,isSubmerged} from './basin.js'
import {floorY,ground,explorer} from './valley.js'
import {limb,vine} from './tree.js'
import {lamp,bridge} from './city.js'
import {creeper,garden} from './dwell.js'
import {plume,sapling,fern,flowers,broad,fungus} from './leaf.js'
const lr=[-1,1]
const off=(p,x,y,z)=>V(p.x+x,p.y+y,p.z+z)
const leafs=[0x649332,0x74a246,0x698639,0x587736,0x4c843d]
function shoreRock(b,p,r,h,c=0xb4b195,index=0){
 let q=rot(rnd(-.36,.32),rnd(0,tau),rnd(-.29,.26))
 b.put('stone'+index%4,'rock',p,[r,h,r*rnd(.67,1.31)],tone(c,rnd(.74,1.21)),q)
}
function foliage(b,p,r,tint=0x8d9b3a){
 for(let j=0;j<8;j++){
 let v=p.clone().add(circle(rnd(.11,.7)*r,j*2.4,rnd(-.16,.32)*r))
 b.put('small','grass',v,rnd(.34,.68)*r,tint,rot(0,j*2.4))
 if(j===2)fern(b,v,.66*r,5)
 if(j===1||j===5)flowers(b,v,rnd(.22,.724)*r,pick([0xead799,0xa690eb,0xd6e8ff,0xce82b4]))
 }
}
function lotusShapes(){
 let g=new Surface()
 g.grid(16,3,(u,t)=>{
 let a=.16+u*(tau-.29),r=t*(1+.084*sin(3*a)+.033*cos(5*a))
 let v=circle(r,a,.07*t*t+.037*t*t*sin(4*a)-.038)
 let band=.77+.21*sin(12.0*a)**8
 g.add(v,tone(0xe7ffae,band*(.69+.4*t)),u,t)
 })
 shapes.lotus=g.build()
 let bud=new Surface()
 for(let i=0;i<18;i++){
 let a=i*2.4,r=1-.44*i/18
 bud.grid(3,4,(u,t)=>{
 let v=V((u-.5)*.59*sin(PI*t)**.63,.23*t+.18*t*t+.091*(2*u-1)**2+.047*sin(i*3.4),.031+.68*t+.07*sin(PI*t)).multiplyScalar(r)
 v.applyAxisAngle(V(1,0,0),-.053*i);v.applyAxisAngle(up,a)
 let shade=blend(0xf4e3b1,0xff6797,t**2.33)
 bud.add(v,tone(shade,.72+.23*sin(u*PI)+.19*t),u,t)
 })
 }
 shapes.lotusFlower=bud.build()
}
function bloom(b,x,z,size,blossom){
 let p=V(x,tide+.044,z),height=floorY(x,z)
 if(height>tide-.086)return
 b.put('lotus','lily',p,size,pick([0x5f9439,0x6e9b43,0x888e37,0x539353]),rot(.016,rnd(0,tau),.047))
 let origin=V(x+.13,height-.17,z-.09)
 b.bar(origin,p,.012,0x668b42,'solid','thread')
 if(blossom){
 let v=off(p,size*.53,size*rnd(.38,1.12),-.42*size)
 b.bar(origin,v,.009,0x799843,'solid','thread')
 b.put('lotusFlower','petal',v,size*rnd(.67,1.07),0xffeee6,rot(.09,rnd(0,tau),.113))
 b.orb(off(v,0,.058,0),size*.12,0xffbf54,undefined,'lamp','blob')
 }
}
// A six-sided tea shelter. The swept ridge has separate tiles and bracket layers.
function pavilion(b,x,y,z){
 const P=(r,a,h)=>circle(r,a,y+h).add(V(x,0,z))
 const n=6
 for(let i=0;i<3;i++){
 let h=.23-i*.081,r=2.36+i*.11
 b.put('hexFloor','rock',V(x,y+h-.148,z),[r,.248,r],0xcecb9f,rot(0,PI/6))
 }
 let top=V(x,y+3.21,z)
 let roof=b.surf('tile'),vault=b.surf('timber')
 for(let j=0;j<n;j++){
 let a=j*tau/n,t=(j+1)*tau/n
 let p=P(2.11,a,.22),q=P(2.11,t,.22)
 let tip=P(2.11,a,3.11)
 b.bar(p,tip,.103,0xb95636,'timber')
 for(let k of [.23,.52,2.78,2.95]){
 let v=P(2.11,a,k)
 b.put('pole',k<1?'rock':'bronze',v,[.154,.129,.154],k<1?0xb5b499:0xbb8645)
 }
 for(let side of lr){
 b.bar(P(2.11,a,2.42),P(2.13,a+.29*side,3.04),.066,0xa65f33,'timber','pole')
 b.bar(P(2.11,a,2.78),P(2.71,a+.07*side,3.36),.08,0x916039,'timber')
 }
 if(j!==1){
 for(let h of [.43,.64,1.046])b.bar(off(p,0,h,0),off(q,0,h,0),h>.8?.061:.045,0xbc7042,'timber')
 for(let i=1;i<9;i++){
 let v=p.clone().lerp(q,i/9)
 b.bar(v,off(v,0,.98,0),.023,0x98512f,'timber','thread')
 }
 }
 b.bar(P(2.13,a,3.07),P(2.13,t,3.07),.136,0x99391f,'timber')
 const shingle=(u,v)=>{
 let r=mix(.12,3.31,v)
 let h=3.14+2.52*(1-v)**2.29+v*v*v*(.83*abs(2*u-1)**2.71-.121)
 return P(r,a,h).lerp(P(r,t,h),u)
 }
 roof.grid(27,20,(u,v)=>{
 let q=shingle(u,v);roof.add(q,0x69848a,q.x*.46,q.z*.46+(q.y-y)*.21)
 })
 vault.grid(15,12,(u,v)=>{
 let q=shingle(u,v);q.y-=.106;vault.add(q,0x7c4d2f,q.x*.54,q.z*.54)
 })
 let edge=[],ridge=[]
 for(let i=0;i<=18;i++){
 let v=shingle(i/18,1)
 edge.push([...off(v,0,-.043,0),.067])
 ridge.push([...off(shingle(0,i/18),0,.057,0),.078])
 if(i%2===0){
 let first=off(shingle(i/18,.82),0,-.103,0)
 b.bar(first,off(v,0,-.099,0),.041,0xb16941,'timber')
 }
 }
 ridge.push([...P(3.53,a,4.22),.071],[...P(3.58,a,4.51),.016])
 sweep(b,edge,0xa3643b,'timber',6,23)
 sweep(b,ridge,0xa78454,'bronze',8,24)
 let v=shingle(0,1),end=off(v,0,-.65,0)
 b.bar(v,end,.017,0xb49754,'rope')
 lamp(b,end,.32)
 }
 b.bar(off(top,0,2.34,0),off(top,0,3.62,0),.137,0xc79851,'bronze','cone')
 for(let i=0;i<3;i++)b.orb(off(top,0,2.49+i*.226,0),.238-i*.057,0x9b8c54,undefined,'bronze')
 b.put('disc','timber',V(x,y+.83,z),[.74,.138,.74],0xb28859)
 b.bar(V(x,y+.16,z),V(x,y+.79,z),.18,0x784027,'timber')
 for(let i=0;i<4;i++){
 let p=P(1.13,i*PI/2,.41)
 b.put('pole','rock',p,[.24,.387,.24],0xc9cfa9)
 b.orb(P(.47,i*PI/2,.94),[.073,.064,.073],0xc4f6dd,undefined,'ceramic')
 }
}
function islet(b){
 const x=-49,z=32,y=tide+3.64
 shapes.hexFloor=new T.CylinderGeometry(1,1,1,6)
 let basis=V(x,y,z)
 for(let i=0;i<176;i++){
 let a=i*2.399,r=rnd(2.27,8.79),px=x+cos(a)*r+.26*r*sin(a),pz=z+r*.82*sin(a)
 let h=floorY(px,pz)
 if(h<tide-1.51||pz>z&&abs(px-x-.46*(pz-z))<1.02)continue
 let size=rnd(.53,1.69)*ss(9,4,r)
 let p=V(px,h-.43*size,pz)
 shoreRock(b,p,size,size*rnd(.39,.83),pick([0xcac595,0xb8c394,0xccccbe,0x858670]),i)
 if(i%3===0&&h>tide){
 foliage(b,off(p,0,.51*size,0),rnd(.49,1.11))
 if(i%6===0)plume(b,off(p,0,.39,0),rnd(.57,1.25),.81,pick(leafs),1)
 }
 }
 for(let s of lr)for(let i=0;i<68;i++){
 let h=rnd(.27,1.19)
 let px=x+s*rnd(1.82,5.11)+1,pz=z+rnd(.95,5.21)
 let p=ground(px,pz,-.26)
 if(p.y<tide-.491)continue
 shoreRock(b,p,h*1.09,h*.99,pick([0xadad8d,0x8f946e,0x8b9b59]),i)
 if(i%3===1)foliage(b,off(p,0,h*.87,0),h*1.07)
 }
 for(let i=0;i<17;i++){
 let p=V(x+.118*i+sin(.3*i)*.51,y+.125-.215*i,z+2.01+.275*i)
 b.box(off(p,0,-.249,0),[1.36+rnd(-.13,.16),.48,.42],tone(0xd6cea8,rnd(.81,1.12)),rot(.07,-.052+sin(i*.58)*.056,.014),'rock')
 let foot=floorY(p.x,p.z)
 let base=min(tide-1.16,foot-.36)
 b.box(V(p.x,(p.y+base)/2-.21,p.z),[1.24,p.y-base+.131,.316],0xa29c86,rot(0,-.051,.0),'rock')
 for(let s of lr)if(i%2===0)foliage(b,off(p,s*.922,-.17,.1),rnd(.41,.98))
 }
 for(let i=0;i<11;i++){
 let v=basis.clone().add(circle(rnd(2.21,3.11),i*2.399,-2.16))
 if(v.z>z&&v.x>x-.35&&v.x<x+1.49)continue
 shoreRock(b,v,rnd(1.08,2.14),1.93,0xbab194,i)
 }
 pavilion(b,x,y,z)
 for(let i=0;i<145;i++){
 let a=rnd(0,tau),l=rnd(.31,1.17),x0=x+cos(a)*l*7.29+.93*sin(a),z0=z+sin(a)*l*5.5
 if(z0>32&&abs(x0+49-.32*(z0-32))<.94)continue
 let h=floorY(x0,z0)
 if(h<tide-.117||h>y-.38)continue
 let v=V(x0,h+.21,z0)
 if(i%3===0)plume(b,off(v,0,.23,0),rnd(.59,1.34),.79,pick(leafs),1)
 if(i%2===0)fern(b,v,rnd(.24,.92),5)
 for(let k=0;k<6;k++){
 let u=v.clone().add(circle(rnd(.13,.41),k*2.4,-.14))
 b.put('tuft','grass',u,rnd(.28,.81),pick(leafs),rot(0,k*1.51))
 if(k===0)flowers(b,v,rnd(.42,.85),pick([0xc0a0de,0xe5b175,0xe68637]))
 }
 }
 // An old bank tree leans into the light above the small roof.
 let tree=[[-52.86,tide-.39,31,.907],[-52.28,tide+2.11,31.11,.661],[-51.95,tide+5.01,30.68,.51],[-53.37,tide+7.32,30.4,.399],[-53.07,tide+8.7,30.3,.261],[-52,tide+10.51,30,.049]]
 let branch=limb(b,tree,19,31,.31)
 for(let i=0;i<26;i++){
 let a=i*2.4,t=branch[16+i%12].p,r=rnd(1.83,4.11)
 let end=t.clone().add(circle(r,a,rnd(1.26,3.79)))
 end.x-=1.27;end.y+=.37;end.z-=.6
 let m=t.clone().lerp(end,.53);m.y-=.26
 limb(b,[[...t,.248],[...m,.132],[...end,.041]],8,11,.23)
 for(let j=0;j<6;j++){
 let q=end.clone().add(circle(rnd(.76,1.67),j*2.4,rnd(-.16,1.01)))
 b.bar(m,q,.059,0x7a5738,'bark','cone')
 plume(b,q,rnd(.89,1.76),rnd(.7,1.62),pick([0x649436,0x779341,0x90b849,0x88a736]),1)
 }
 }
 for(let [px,pz,h] of [[-45.66,31.6,3.22],[-52,34.7,1.91],[-44.8,33.22,4.21],[-49,28.6,2.67]]){
 sapling(b,ground(px,pz),h,pick(leafs),1)
 }
}
function cutwater(b){
 // Cords of the living buttress wrap the old boles at the waterline. Its
 // heels carry the stone beach. Each reed starts on the gravel, below water.
 srand(717817)
 for(let [x,z,r] of [[-81.4,36.37,8.37],[-87.25,12.1,7.67]]){
 let arc=x< -38?-.22:2.74
 for(let j=0;j<11;j++){
 let s=arc+(j-5)*.237,angle=s+.12*cos(j)
 let f=j%3===0?.514:.327,k=r*f
 let A=(h,w,da=0)=>V(x+r*w*cos(s+da),h,z+r*w*sin(s+da))
 let toe=A(tide-rnd(2.46,5.64),rnd(1.94,2.67),.176)
 let knee=A(tide+rnd(1.37,3.91),1.257,.09)
 let path=limb(b,[[...A(r*2.64,.626),k*.361],[...A(r+1,.89,-.061),k*.59],[...knee,k*.533],[...A(tide-.34,1.66,.096),k*.423],[...toe,k*.13]],11,21,.177)
 for(let i=0;i<3;i++){
 let v=path[7+i*3],q=off(v.p,.67*v.r,.516*v.r,.41*v.r)
 plume(b,q,rnd(.47,1.06)*k,.817*k,pick(leafs),1)
 if(i===0)creeper(b,q,rnd(2.4,5.9),1.22)
 else fern(b,q,rnd(.65,1.9),6)
 }
 if(j%2===0){
 let p=A(tide-.261,1.598,.12)
 for(let i=0;i<12;i++){
 let q=p.clone().add(circle(rnd(.75,2.63),i*2.397,rnd(-.671,.19)))
 let size=rnd(.36,1.68)
 shoreRock(b,q,size*1.36,size,0xa19b78,j+i)
 if(i%4===0)foliage(b,off(q,0,size*.61,0),size*1.03)
 if(i%5===0)reed(b,q,rnd(.37,.97))
 }
 }
 }
 }
}
function reed(b,p,s){
 const hue=pick([0x989833,0x6f8837,0x609541,0x61873b])
 for(let i=0;i<7;i++){
 let x=p.x+s*rnd(-.34,.34),z=p.z+s*rnd(-.31,.31)
 let root=V(x,min(p.y-.18,tide-.68),z),top=V(x+s*rnd(-.33,.33),tide+s*rnd(.76,1.89),z+s*rnd(-.37,.37))
 b.bar(root,top,.013*s,hue,'solid','thread')
 let q=root.clone().lerp(top,.76)
 b.put('leaflet','grass',q,[s*.39,s*.84,s*.51],hue,rot(.69,i*2.4))
 if(i%3===0)b.bar(top,top.clone().addScaledVector(up,.247*s),.039*s,0x9a5d33,'solid','pole')
 }
}
function wildGarden(b){
 srand(78541)
 // Broken shoreline, old flagstones, small stands of iris and azalea.
 for(let [x,z,r] of [[-54.49,34.29,1.2],[-53.29,34.81,.97],[-45.41,33.98,1.24],[-44.21,34.28,1.21],[-43.12,30.99,1.08],[-55.79,30.82,.874],[-51.73,36.43,.664]]){
 let p=V(x,tide-.31,z),v=off(p,0,1.33*r,0)
 shoreRock(b,p,1.91*r,1.639*r,0xafaf80,2)
 shoreRock(b,off(p,.669,-.041,.37),1.18*r,.81*r,0x868b68,1)
 for(let i=0;i<6;i++){
 let a=i*2.399,q=off(v,cos(a)*.67*r,-.31*r,sin(a)*.77*r)
 plume(b,q,rnd(.573,1.04)*r,rnd(.514,1.31)*r,pick(leafs),1)
 if(i%2===1)fern(b,q,.74*r)
 else creeper(b,q,.93*r,1.32)
 }
 let lower=off(p,x<-49?-1.48:1.48,0,.3)
 reed(b,lower,rnd(.54,1.04))
 let hue=pick([0xfac4cd,0xf6e490,0xe37e91,0xf69b88,0xd6b4eb])
 for(let i=0;i<19;i++){
 let q=v.clone().add(circle(rnd(.25,.961)*r,2.394*i,rnd(-.238,.149)*r))
 flowers(b,q,rnd(.49,.79)*r,hue)
 }
 }
 // A branch with its own forked twigs, catkins and individually opening flowers.
 for(let [x,y,z,angle,r] of [[-52.43,1.4,30.59,-2.8,4.43],[-52.2,1.1,31.36,2.47,3.8],[-44.8,-3.67,33.34,.26,2.8],[-54.3,-3.71,34.1,2.11,2.2]]){
 let p=V(x,y,z)
 let high=p.clone().add(circle(r*.44,angle,.67*r))
 for(let j=0;j<6;j++){
 let a=angle+rnd(-.94,.94)
 let end=high.clone().add(circle(r*rnd(.31,.89),a,r*rnd(-.082,.624)))
 let q=high.clone().lerp(end,.44);q.y-=.499
 limb(b,[[...p,.184],[...high,.125],[...q,.079],[...end,.021]],8,13,.13)
 for(let i=0;i<7;i++){
 let leaf=end.clone().add(circle(rnd(.31,.934),2.41*i,rnd(-.26,.67)))
 b.bar(q,leaf,.026,0x8c633e,'bark','cone')
 if(i<3)plume(b,leaf,rnd(.67,1.49),rnd(.58,.92),pick([0x789737,0x82ac3f,0x8daf41]),1)
 for(let k=0;k<8;k++){
 let u=leaf.clone().add(circle(rnd(.043,.333),k*2.41,rnd(-.19,.27)))
 let size=rnd(.076,.146)
 b.put('pebble','blossom',u,[size,size*.77,size],pick([0xffc591,0xffcbde,0xff88a6,0xffeff0]),rot(i*2.93,k*.98))
 }
 }
 }
 }
 for(let [x,z] of [[-49.9,35.42],[-46.04,36.23],[-52.25,34.73],[-50.64,33.89]]){
 let p=ground(x,z,.01)
 garden(b,p,rnd(.79,1.29))
 }
}
function rainchute(b,x,z,width,y){
 // Acceleration from a sloping lip into the pool. The feed runs along the branch.
 let h=y-tide,curtain=b.surf('cascade')
 let feed=limb(b,[[x-5,-14,z-8,5.4],[x-7,y-15,z-8,4.07],[x-6,y-7,z-5,3.41],[x-4,y-3.44,z-4,3.17],[x,y-1.55,z-1.51,1.72],[x+.33,y-1.42,z+.45,1.17]],18,26,.21)
 for(let i=0;i<26;i++){
 let a=rnd(0,tau),q=feed[i].p.clone().add(circle(feed[i].r*.89,a,.32))
 plume(b,q,rnd(1.56,3.24),1.47,pick(leafs),1)
 if(i%3===1)vine(b,q,rnd(2.4,9.75),.057,1)
 }
 let reach=6.13
 for(let j=0;j<12;j++){
 let w=j===0?width:rnd(.094,.37)*width,u0=j===0?0:rnd(-width*.52,width*.52),alpha=rnd(.46,1.13)
 let r=j===0?reach:rnd(.87,1.19)*reach
 curtain.grid(j===0?12:3,21,(u,t)=>{
 let q=V(x+(u-.5)*w*(1+t*.56)+u0*(1+t*.44)+sin(18*t+u)*.076,y+.033-(h+.16)*t*t,z-.52+r*t+.19*sin((u+t)*10.1+j))
 curtain.add(q,tone(0x93bec9,alpha),u,t)
 })
 }
 for(let i=0;i<92;i++){
 let a=V(x+rnd(-2.76,2.76),tide+rnd(-.14,.03),z+reach+rnd(-1.76,.7))
 b.orb(a,[rnd(.16,.83),rnd(.111,.41),rnd(.34,1.23)],0xb5d9e8,undefined,'fall','pebble')
 if(i%3===0)b.glow(off(a,0,.344,0),rnd(1.02,3.46),0xa7eced,.29)
 }
}
function bank(b){
 for(let i=0;i<356;i++){
 let a=i*2.4,r=rnd(.86,1.17),x=ox+32*r*cos(a),z=oz+39.5*r*sin(a)
 let p=ground(x,z,-.439),h=rnd(.41,2.79)
 if(p.y<tide-2.19)continue
 shoreRock(b,p,h*1.32,h,0xa6a888,i)
 if(i%3===0)foliage(b,off(p,0,.76*h,0),rnd(.75,1.79))
 if(i%6===0&&p.y>tide-.33){
 let c=pick([0x92aa3d,0x809534,0x4f7436,0x68863c,0x5a7841])
 if(i%18===0)sapling(b,p,rnd(4.33,9.12),c,1)
 else plume(b,p.addScaledVector(up,h*.69),h*1.06,h*.963,c,1)
 }
 }
 for(let j=0;j<91;j++){
 let a=j*2.4,r=rnd(.75,.969)
 let x=ox+32*r*cos(a),z=oz+39.5*r*sin(a)
 if(j%3===1){x=-49+rnd(6.26,8.19)*cos(a);z=32+rnd(4.91,5.61)*sin(a)}
 for(let i=0;i<17;i++){
 let p=circle(rnd(.092,2.09),i*2.4)
 bloom(b,x+p.x,z+p.z,rnd(.14,.46),i===1||i===7||i===14)
 }
 }
 for(let i=0;i<314;i++){
 let a=i*2.4,r=rnd(.29,.972)
 let p=ground(ox+32*r*cos(a),oz+39.5*r*sin(a))
 if(p.y>tide-.55)continue
 let s=rnd(.14,1.2)
 shoreRock(b,p,s,s*rnd(.47,1.33),0x809976,i)
 for(let j=0;j<4;j++){
 let q=p.clone().add(circle(.86,j*2.39,0))
 q.y=floorY(q.x,q.z)
 b.put('leaflet','weed',q,[s,s*rnd(.73,2.21),s],pick([0x71a330,0x3b7c48,0x479358]),rot(rnd(-.23,.28),j*2.4))
 }
 }
}
function koi(){
 let f=new Surface()
 // Local +Z is forward. Taper the caudal peduncle before the tail flukes.
 f.grid(20,28,(u,t)=>{
 let a=u*tau,r=(.106+.051*t)*Math.pow(sin(PI*t),.66)*(.611+.597*t)
 r+=.018*(1-t)+.029*t
 let p=V(sin(a)*r,.018+cos(a)*r*1.12+.024*sin(t*PI)-.026*t,-.358+.818*t)
 let pigment=.82+.23*cos(a)
 f.add(p,tone(0xffffee,pigment),u,t)
 })
 for(let s of lr){
 let side=s*.108
 for(let k of [0,1]){
 f.grid(7,5,(u,v)=>{
 let p=V(s*(k?.082+.15*v:.083+.116*v),-.02-.084*v-.019*sin(PI*u)*cos(v*3), (k?.19:-.075)+.091*u-.174*v-.04*sin(v*PI))
 f.add(p,tone(0xf4e0ab,.76+.12*cos(7*PI*u)),u,v)
 })
 }
 f.grid(5,9,(u,v)=>{
 let p=V(.022*sin(v*4.),s*(.018+.085*v)*u+.046*s*v,-.33-v*(.11+.12*u)+.014*sin(u*PI))
 f.add(p,tone(0xffb67a,.77+.17*cos(PI*u*6)),u,v)
 })
 }
 f.grid(6,3,(u,v)=>f.add(V(.006*cos(u*7),.127+.117*sin(u*PI)+.051*v,.134-.371*u-.04*v),0xeec080,u,v))
 return f.build()
}
function fauna(app){
 srand(7529)
 shapes.fish=koi()
 let fish=new Batch(app.scene,app.material,'林潭锦鲤')
 let animals=[]
 for(let j=0;j<49;j++){
 let m=j%9,r=9.69+m*.93+rnd(-.49,.49),s=j<20?rnd(.86,1.54):rnd(.25,.93)
 let t=tau*(j/49)+.084*sin(j*1.55)
 let c=pick([0xe24512,0xf4a316,0xd95213,0xecc03b,0xf8d8aa,0xb3270c,0xff8927])
 fish.put('fish','fish',V(),s,c)
 for(let u of lr)fish.orb(V(),.018*s,0x151010,undefined,'solid','pebble')
 animals.push({s,t,r,sign:j%5===0?-1:1,depth:j<12?.32+rnd(0,.22):rnd(.47,2.76),speed:rnd(.67,1.71)})
 }
 let group=fish.finish(),[body,eyes]=group.children
 for(let g of group.children)g.frustumCulled=false
 let m=new T.Matrix4(),m2=new T.Matrix4(),q=new T.Quaternion(),scale=V()
 const point=(j,time)=>{
 let {s,t,r,sign,depth,speed}=animals[j]
 let a=t+sign*time*speed/r+.071*sin(time*.64+t*3.7)
 let radius=r+.52*sin(.51*time+j)
 let x=-49+radius*1.09*cos(a),z=32+radius*.831*sin(a)+.856*cos(a*2.61)
 let touch=app.u.impulse.value
 let dt=time-touch.z
 if(dt>0&&dt<5){
 let dx=x-touch.x,dz=z-touch.y,d=hypot(dx,dz),k=exp(-d*.55)*sin(PI*dt/5)*2.76/(d+.68)
 x+=dx*k;z+=dz*k
 }
 let y=tide-depth+.154*sin(.69*time+t*4.13)
 return V(x,y,z)
 }
 function update(time,pos){
 group.visible=hypot(pos.x-ox,pos.z-oz)<177&&pos.y<121
 if(!group.visible)return
 for(let j=0;j<animals.length;j++){
 let p=point(j,time),d=point(j,time+.092).sub(p).normalize(),s=animals[j].s
 q.setFromUnitVectors(V(0,0,1),d)
 q.copy(rot(-Math.asin(clamp(d.y,-1,1)),Math.atan2(d.x,d.z),0))
 scale.setScalar(s);m.compose(p,q,scale);body.setMatrixAt(j,m)
 for(let k=0;k<2;k++){
 m2.makeScale(.021,.021,.02).setPosition((k?1:-1)*.089,.055,.364)
 eyes.setMatrixAt(j*2+k,m2.premultiply(m))
 }
 if(j<6){
 let a=app.u.rings.value[j],dt=time-a.z
 if(dt>2.08+.31*j||a.z<0)a.set(p.x,p.z,time,clamp(s,.27,1.61))
 }
 }
 body.instanceMatrix.needsUpdate=eyes.instanceMatrix.needsUpdate=true
 }
 return update
}
export function fen(app){
 srand(937303)
 const b=new Batch(app.scene,app.material,'听雨潭')
 lotusShapes();islet(b);bank(b)
 rainchute(b,-57,0,2.64,26.4)
 rainchute(b,-62,-1,1.36,23.13)
 cutwater(b)
 wildGarden(b)
 const pond=b.finish(),tick=fauna(app)
 return (time,pos)=>{
 pond.visible=hypot(pos.x-ox,pos.z-oz)<342&&pos.y<325
 tick(time,pos)
 }
}
