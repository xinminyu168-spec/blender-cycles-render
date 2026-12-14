import {V,up,T,circle,rot,PI,tau,abs,sin,cos,ss,max,min,mix,rnd,pick,clamp,tone,blend,sweep,cable,vec,align,srand,ns,floor} from './mesh.js'
import {plume,sapling,fern,broad} from './leaf.js'
import {lamp,palace,pendant,bridge,deck,hall} from './city.js'
import {residence,footway,banner} from './dwell.js'
const bark=(p,d,t,a,f)=>tone(blend(0xcd9b79,0x839348,ss(.32,.88,d.y)*.81),(.91+.17*ns(p.x*.18+p.y*.08,p.z*.24))*(.91+clamp((f-1)*1.95,-.39,.28)))
export function limb(b,path,n=14,steps=16,k=.17){
 return sweep(b,path,bark,'bark',n,steps,{ridge:k,tile:Math.min(6.2,Math.max(1.37,path[0][3]*1.37))})
}
export function vine(b,p,len,w,detail=1){
 let k=rnd(1,6),m=rnd(.06,.3),q=p
 let n=detail?Math.ceil(len/1.1):4
 for(let i=1;i<=n;i++){
 let t=i/n,d=p.clone().add(V(m*sin(t*7+k),-t*len,m*sin(t*9-k)))
 b.bar(q,d,w*(1.12-.67*t),0x38452a,'solid','thread')
 if(detail&&rnd()<.49)b.put('card','spray',q,[.6+6*w,1.21+w*6,1],pick([0x64853d,0x50723b,0x607d37]),rot(0,rnd(-1.3,1.3),PI+.23))
 q=d
 }
}
function droop(b,a,d,sag,k=1,flags=false){
 let p=a,n=Math.ceil(a.distanceTo(d)/.73)
 for(let j=1;j<=n;j++){
 let t=j/n,q=a.clone().lerp(d,t)
 q.y-=4*sag*t*(1-t)
 b.bar(p,q,.038*k,0x414328,'solid','thread')
 if(flags&&j%2===0){
 let c=pick([0xaa4730,0x78435e,0xf7aa55,0x487f79,0xe4c684])
 b.box(q.clone().add(V(0,-.38,0)),[.53,.84,.035],c,rot(.19,.11,rnd(-.2,.2)))
 }else if(rnd()<.23)vine(b,q,rnd(1,3.5)*k,.03,0)
 p=q
 }
}
function sentinel(b,s,width,z,h){
 let x=s*width,r=h*.068,span=width*.26
 let trunk=[[x+s*5,-14,z-2,r*1.56],[x,17,z+4,r*1.09],[x-s*4,38,z-2,r*.94],[x,59,z,r*.87],[x+s*3,81,z-4,r*.61]]
 limb(b,trunk,20,27,.21)
 for(let j=0;j<9;j++){
 let end=circle(r*2.79,j*2.4,-8.7).add(V(x,0,z))
 let q=V(x,23,z)
 limb(b,[[...q,r*.41],[...q.clone().lerp(end,.61).addScaledVector(up,-5),r*.31],[...end,r*.13]],7,8)
 }
 let g=b.surround(x,z)
 for(let j=0;j<12;j++){
 let a=j*2.4,base=V(...trunk[3+j%2]),q=circle(rnd(.41,1.74)*span,a,h*rnd(.77,1.11)).add(V(x,0,z))
 let m=base.clone().lerp(q,.45)
 m.x+=s*4;m.y-=5.54
 limb(g,[[...base,4.39],[...m,3.32],[...q,.66]],10,10)
 for(let i=0;i<4;i++){
 let v=q.clone().add(circle(rnd(3,14),i*2.4,rnd(-2,7)))
 g.bar(m,v,1.62,0x89512b,'bark','cone')
 plume(g,v,rnd(10,19),rnd(7,11),pick([0x6e953c,0x759145,0x4f7031,0x6d8d3c]),1)
 }
 vine(g,m,rnd(12,37),.144,0)
 }
}
function branchTown(b,s){
 let path=[[9,34,0,7.84],[22,27.4,6,4.89],[35,26.2,11,3.78],[47,29.3,14,3.61],[59,36.3,13,4.07],[71,48.4,10,4.94],[82,60,3,6.8],[88,68,-4,6.5],[81,76,-10,.81]].map(([x,y,z,r])=>[s*x,y+(s>0?1.1*sin(x/5):0),z+(s>0?-3:0),r])
 let rings=limb(b,path,29,160,.16)
 sentinel(b,s,84,0,151)
 for(let j=0;j<19;j++)plume(b,V(s*rnd(72,93),rnd(70,80),rnd(-19,7)),rnd(7,13),rnd(5,9),pick([0x50782e,0x789332,0x819945]),1)
 for(let j=0;j<7;j++){
 let q=[],a=rnd(0,tau)
 for(let i=0;i<=36;i++){
 let r=rings[3+i*4],angle=a+i*.13+sin(i*.57)*.31
 q.push([...r.p.clone().addScaledVector(r.u,r.r*cos(angle)).addScaledVector(r.v,r.r*sin(angle)),rnd(.16,.44)])
 }
 limb(b,q,6,45,.1)
 }
 let houses=[]
 srand(s<0?71980:37423)
 const profile=s<0?[[27,12.52,6.08,5.27],[46,14.53,8.58,6.93],[68,18.92,9.46,7.61],[96,26.93,8.31,6.93]]:[[25,11.43,5.85,5.69],[44,11.77,7.68,6.65],[66,17.66,8.69,7.05],[98,26.47,9.76,7.15]]
 for(let i=0;i<profile.length;i++){
 let [idx,y,w,d]=profile[i]
 let q=residence(b,rings,idx,y,w,d,(s<0?[0,3,1,2]:[5,6,4,7])[i],s<0?i===2:i===3)
 houses.push(q)
 }
 for(let i=0;i<houses.length;i++){
 let {p,w,d,offset}=houses[i],prev=houses[i-1]
 let a=prev?prev.p.clone().add(V(s*prev.w*.468,0,prev.offset)):V(16.2*s,12.33,10)
 let e=p.clone().add(V(-s*w*.468,0,offset))
 footway(b,a,e,1.359,min(.96,e.distanceTo(a)*.078))
 droop(b,a.clone().add(V(0,-.45,.34)),e.clone().add(V(0,-.45,.34)),rnd(1.4,2.7))
 if(i%2===0&&prev)banner(b,a.clone().add(V(0,2.93,-.6)),e.clone().add(V(0,2.98,-.6)),.52,9)
 }
 let last=houses.at(-1)
 let q=last.p.clone().add(V(s*last.w*.463,0,last.offset))
 let r2=rings[118],dock=V(r2.p.x-s*1.1,q.y+4.7,r2.p.z+.81)
 footway(b,q,dock,1.42,.33)
 deck(b,dock,4.62,4.11,1,1.57,true)
 for(let u of [-1,1])for(let t of [-1,1]){
 let v=dock.clone().add(V(2*u,-.32,1.79*t))
 b.bar(v,v.clone().setY(r2.p.y),.081,0xac8b63,'rope')
 }
 let near=houses[0].p
 let docking=V(s*16.2,12.33,10)
 deck(b,docking,5.11,4.79,1,2,true)
 for(let t of [-1,1])b.bar([s*16.94,12,10+1.94*t],[s*12.72,5,10+t],.34,0x91603b,'timber')
 srand(s<0?32917:903752)
  for(let j=0;j<180;j++){
 let R=rings[Math.floor(rnd(4,114))],p=R.p.clone().add(V(0,-R.r*.64,rnd(-.73,.73)*R.r))
 vine(b,p,rnd(1.2,9.9),rnd(.019,.088),j%3===0)
 }
 for(let j=0;j<66;j++){
 let R=rings[Math.floor(rnd(5,105))],p=R.p.clone().add(V(0,R.r*.82,R.r*rnd(-.59,.58)))
 if(j<8)sapling(b,p,rnd(2,5.6),pick([0xb2be5a,0x719744,0x607933]),0)
 else plume(b,p,rnd(.81,2.71),rnd(.56,1.42),pick([0x507742,0x689342,0xa0b345]),0)
 }
 for(let j=28;j<=88;j+=4){
 let p=rings[j].p.clone().add(V(0,rings[j].r,1))
 let q=rings[j+4].p.clone().add(V(0,rings[j+4].r,1))
 for(let r of [p,q])b.bar(r.clone().add(V(0,-1,0)),r.clone().add(V(0,1.2,0)),.088,0x493927)
 cable(b,p.add(V(0,1,0)),q.add(V(0,1,0)),.05,.32,0x73573b,5)
 }
 banner(b,V(s*13,35,8),V(s*59,38,11),4.36,41)
 droop(b,V(s*24,26,13),V(s*70,41,14),7.6)
 let r=rings[69]
 limb(b,[[s*56,34,r.p.z,3.5],[s*62,36,24,2.6],[s*66,41,29,2.5],[s*66,53,38,1.4],[s*73,69,40,.45]])
 for(let i=0;i<8;i++)plume(b,V(s*rnd(63,77),rnd(53,70),rnd(28,41)),rnd(5,9),4.75,0x698c33)
 for(let j=0;j<2;j++){
 let z=-26-j*13,x=s*(46+j*21)
 let path=[[s*3,49,0,4.21],[s*24,45-5*j,-18,2.99],[x,42+j*4,z,2.92],[x+s*15,47+j*9,z-7,2.77],[x+s*23,55+j*4,z-8,3.51],[x+s*23,66+j*8,z-8,.31]]
 let arm=limb(b,path,15,65)
 sentinel(b,s,Math.abs(x)+22,z-9,114+j*14)
 for(let k=0;k<16;k++)plume(b,V(x+s*(23+rnd(-11,11)),66+j*8+rnd(-5,5),z-8+rnd(-11,11)),rnd(7.4,11),rnd(4,6.7),pick([0x5b7232,0x6c933e,0x8b973d]),1)
 let hut=pendant(b,arm,27,29+j*5.4,7,5.9,1)
 let anchor=V(s*23,26+j*4,-17-j*7)
 deck(b,anchor,4.17,3.57,1,1.53,true)
 for(let a of [-1,1])for(let f of [-1,1]){
 let foot=anchor.clone().add(V(a*1.71,-.37,f*1.52))
 let top=arm[14+j*2].p.clone().add(V(a,0,f))
 b.bar(foot,top,.058,0xac935c,'rope')
 }
 bridge(b,anchor,hut.clone().add(V(-3.41*s,0,.7)),1.046,1.66,1)
 for(let k=0;k<21;k++){
 let a=hut.clone().add(V(rnd(-3.14,3.14),-.36,rnd(2.28,2.91)))
 vine(b,a,rnd(1.22,6.1),.033,1)
 if(k%3===0)plume(b,a,.93,.69,0x828d36,0)
 }
 for(let i=0;i<30;i++)vine(b,arm[18+Math.floor(rnd(0,21))].p.clone().add(V(0,-2,rnd(-2,2))),rnd(2,9),rnd(.02,.07),0)
 }
}
function crown(b){
 // The sun-crown is low and wide. The eastern branch forks late, the western
 // one splits earlier and reaches farther out over the water.
 for(let s of [-1,1]){
 let data=s<0?[
 [[4,47,1,5.3],[13,54,1,3.3],[22,56,7,2.47],[30,55.6,13,1.45],[42,58,15,.71],[49,62,13,.23]],
 [[6,44,2,4.51],[12,49,4,3.33],[22,52,8,1.84],[32,52,10,1.17],[39,57,8,.51]],
 [[4,44,1,4.16],[8,54,6,3.63],[15,61,10,2.66],[27,64,8,1.67],[32,66,5,.81]],
 [[6,43,-4,4.74],[14,48,-4,2.94],[19,48,-7,1.93],[38,51,-6,.97],[46,57,-7,.36]],
 [[3,48,6,3.47],[7,55,11,2.27],[14,58,19,1.33],[22,59,23,.94],[23,64,22,.46]]
 ]:[
 [[5,46,-1,5.31],[13,51,3,3.57],[20,52,6,2.47],[31,56,8,1.79],[41,61,12,.88],[45,64,14,.25]],
 [[4,46,1,4.67],[7,53,4,3.48],[15,60,7,2.82],[20,63,5,1.37],[26,67,3,.69]],
 [[7,52,-4,4.83],[17,57,-6,3.18],[24,60,-6,2.03],[37,61,-10,1.21],[45,60,-13,.41]],
 [[3,49,4,3.62],[7,54,10,2.27],[13,57,14,1.89],[24,58,18,.89],[31,62,21,.47]],
 [[5,49,3,3.73],[10,59,4,2.93],[11,64,6,1.34],[21,68,12,.61],[26,69,15,.25]]
 ]
 for(let [row,path] of data.entries()){
 let rings=limb(b,path.map(([x,y,z,r])=>[s*x,y,z,r]),19,40,.213)
 for(let j=0;j<9;j++){
 let k=floor(10+j*3.67),R=rings[k]
 let p=R.p,m=V(s*rnd(.38,4.76),rnd(.87,5.3),rnd(-5,4)).add(p)
 let tip=m.clone().add(V(s*rnd(-3,5),rnd(3.26,6.57),rnd(-2.61,3.11)))
 let r=clamp(R.r*.52,.25,.89)
 limb(b,[[...p,r],[...m,r*.63],[...tip,.094]],8,9,.243)
 let col=pick([0x659035,0x81a037,0x758d34,0x729548,0x628637])
 for(let i=0;i<4;i++){
 let end=tip.clone().add(circle(rnd(1.37,5.13),i*2.39+row,rnd(-1.8,2.3)))
 b.bar(m,end,r*.39,0x76482c,'bark','taper')
 plume(b,end,rnd(3.13,6.06),rnd(2.4,4.57),tone(col,rnd(.78,1.12)),1)
 }
 if(j%3===0){
 let q=R.p.clone().addScaledVector(up,-R.r*.49)
 vine(b,q,rnd(2,7.2),.056,1)
 let v=q.clone().add(V(.28,rnd(-4.17,-1.48),.28))
 b.bar(q,v,.028,0x7a5b28,'rope','thread');lamp(b,v,rnd(.39,.64))
 }
 }
 // Tangential strips of bark bridge each fork back to its parent trunk.
 for(let j=0;j<5;j++){
 let points=[]
 for(let k=0;k<10;k++){
 let R=rings[k*4],a=j*1.22+.2*k+.56*cos(k*.74)
 let q=R.p.clone().addScaledVector(R.u,R.r*.94*cos(a)).addScaledVector(R.v,R.r*.94*sin(a))
 points.push([...q,rnd(.113,.24)*R.r])
 }
 limb(b,points,7,27,.17)
 }
 }
 }
 for(let i=0;i<73;i++){
 let ang=i*2.399,r=43*Math.sqrt((i+.77)/73)
 let x=cos(ang)*r,z=sin(ang)*r*.59+1
 let y=74-.0061*x*x-.25*z+rnd(-2.07,2.28)
 let start=V(x*.24,54+rnd(1,5),z*.344-3),m=V(x*.69,y-4.74,z*.633)
 let q=V(x,y,z)
 limb(b,[[...start,1.42],[...m,.83],[...q,.117]],7,8)
 for(let j=0;j<6;j++){
 let tip=q.clone().add(circle(rnd(2.1,5.91),j*2.4,rnd(-1.38,2.63)))
 let c=pick([0x8da443,0x7c9f36,0x849f42,0x69902d,0x88a843])
 b.bar(m,tip,.23,0x754025,'bark','cone')
 plume(b,tip,rnd(4.17,7.36),rnd(3.2,4.62),tone(c,rnd(.69,1.17)),1)
 }
 }
}
export function hero(b){
 srand(710)
 // The lower bole divides around a vertical keyhole and rejoins behind the sunlit bough.
 limb(b,[[0,-14,0,35],[0,4,-2,28],[0,16,-3,22],[0,28,-5,16.3],[.8,35,-6,12.4],[1,51,-6,8],[0,64,-5,6]],56,49,.21)
 for(let s of [-1,1]){
 limb(b,[[s*6,15,-4,10],[s*8,37,0,7.77],[s*9.6,49,1,8.2],[s*8.6,58,-2,9.31],[s*5,70,-3,11.4],[s*4,90,-8,11.8],[s*6,119,-12,10]],42,77,.2)
 for(let n=0;n<15;n++){
 let a=n*tau/15,path=[]
 for(let j=0;j<9;j++){
 let h=j*7+14,r=7.6+1.7*cos(j*.59)
 let ang=a+sin(j*.91+n)*.21+j*.28
 path.push([s*(7+sin(j*.42)*2.5)+cos(ang)*r,h,-1+sin(ang)*r+(j<2?3:0),rnd(1,2.21)])
 }
 limb(b,path,10,29,.18)
 }
 }
 for(let i=0;i<29;i++){
 let a=i*2.4,r=rnd(36,55),k=sin(a)
 if(k>.68)r=rnd(38,50)
 else if(k>-.32)r=rnd(29,40)
 let w=rnd(3.6,6.7)
 function section(d,h,rad,da){return [...circle(d,a+da,h),rad]}
 let curve=[section(6,rnd(35,44),w*.38,-.21),section(15,21,w*1.03,-.13),section(k>.64?25:20,k>.64?13:8,w*1.07,.06),section(r*.8,k>.6?5:1,w*.73,.13),section(r,-2,w*.54,.062),section(r+13,-7,w*.14,-.23)]
 let rings=limb(b,curve,19,24,.23)
 for(let j=0;j<4;j++){
 let c=[],v=rnd(0,tau)
 for(let t=0;t<rings.length;t+=3){
 let R=rings[t],ang=v+.22*t+sin(t*.38)*.37
 c.push([...R.p.clone().addScaledVector(R.u,cos(ang)*R.r).addScaledVector(R.v,sin(ang)*R.r),rnd(.36,1.27)])
 }
 limb(b,c,7,17)
 }
 for(let k=0;k<31;k++){
 let R=rings[Math.floor(rnd(4,19))],p=R.p.clone().add(V(rnd(-.51,.51)*R.r,R.r*rnd(.59,1),rnd(-.45,.45)*R.r))
 if(p.z>15&&abs(p.x)<9||abs(p.x)>22&&p.y>10)continue
 let m=rnd(.75,2.58)
 b.orb(p,[m,m*rnd(.35,.68),m],pick([0x869450,0x818842,0x668b43,0x8f954a]),rot(0,rnd(0,5),rnd(-.34,.34)),'rock','stone'+k%4)
 if(k%6===0)sapling(b,p,rnd(2,6.7),pick([0x8fa23b,0x9bae4f,0x4c7f33]),0)
 else if(k%2===0)plume(b,p.add(V(0,.76,0)),m,m*.6,pick([0x5f842e,0x72913f,0x95aa42]),0)
 }
 }
 // The paired leaders continue above the visible crown.
 for(let s of [-1,1])limb(b,[[s*5,90,-8,11],[s*6,118,-12,10.82],[s*3,160,-19,12],[s*7,231,-11,12],[s*5,410,-20,10.5]],25,33,.21)
 srand(903)
 for(let i=0;i<29;i++){
 let a=i*2.399,h=rnd(84,136),r=rnd(20,49)
 let p=circle(r,a,h)
 limb(b,[[0,h-18,-10,3.51],[...circle(r*.56,a,h-6),2.34],[...p,.21]],10,11)
 for(let j=0;j<7;j++){
 let q=p.clone().add(circle(rnd(1,13),j*2.39,rnd(-1.4,4.6)))
 b.bar(p,q,.69,0x4a361c,'solid','cone')
 plume(b,q,rnd(6,11),rnd(3,5.14),pick([0x6c8b3d,0x7e9436,0x668439]),1)
 }
 }
 for(let j=0;j<14;j++){
 let v=V(rnd(-28,28),rnd(67,76),rnd(13,26))
 limb(b,[[0,55,0,1.54],[v.x*.72,v.y-6,v.z*.63,.95],[...v,.18]],8,9)
 for(let i=0;i<5;i++)plume(b,v.clone().add(circle(rnd(1,6),i*2.39,rnd(-1.93,3))),rnd(3.8,7.9),3.16,0x92aa41,1)
 }
 srand(701);crown(b)
 for(let s of [-1,1]){
 for(let j=0;j<41;j++){
 let x=s*rnd(18,48),z=rnd(4.19,19.6),h=57.2+.0048*x*x+rnd(-4.9,1.43)
 let q=V(x,h,z),start=V(x*.57,54-.46*cos(x*.224),9)
 limb(b,[[...start,.674],[x*.866,h-.87,z-.71,.321],[...q,.076]],7,9,.23)
 for(let u=0;u<5;u++){
 let v=q.clone().add(circle(rnd(.21,2.21),u*2.4,rnd(-1.09,1.24)))
 plume(b,v,rnd(2,4.73),rnd(2.1,3.9),pick([0x718936,0x779240,0x89a343,0x75943d]),0)
 }
 if(j%5===0)vine(b,q,rnd(3,8.24),.047,1)
 }
 }
 // Small broken shoots with epiphytes at the palest upper knot.
 for(let s of [-1,1]){
 for(let j=0;j<9;j++){
 let root=V(s*rnd(7.31,13.74),rnd(35,49),rnd(-1,5)),p=root.clone().add(V(s*rnd(2.46,6.42),rnd(-1.09,2.24),2))
 let kink=root.clone().lerp(p,.48).add(V(s*.72,-.79,0))
 limb(b,[[...root,.64],[...kink,.37],[...p,.136]],8,11)
 for(let k=0;k<4;k++){
 let q=p.clone().add(circle(rnd(.43,1.99),k*2.4,rnd(.41,1.41)))
 plume(b,q,rnd(1.13,2.38),1.036,0x8eac46,1)
 }
 vine(b,p,rnd(1.71,5.1),.033)
 }
 }
  branchTown(b,-1);branchTown(b,1)
 palace(b)
 // Pocket gardens on the broad root shoulders and at the footings.
 for(let s of [-1,1]){
 for(let j=0;j<19;j++){
 let x=s*rnd(9.8,22.1),z=rnd(21,44),h=24-.41*z-.42*abs(x)
 let p=V(x,h,z),r=rnd(1.5,3.5)
 if(abs(x)<12&&z>30)continue
 b.put('stone'+j%4,'rock',p.clone().add(V(0,-7,0)),[r*1.27,7.8,r*1.18],0x839345)
 sapling(b,p,rnd(2,6.4),pick([0x85a441,0x93b34a,0xaeb432]),0)
 for(let k=0;k<5;k++)plume(b,p.clone().add(circle(rnd(0,2.3),rnd(0,tau),rnd(-.33,.97))),rnd(1,2.28),1.93,0x74a132,0)
 }
 for(let i=0;i<14;i++){
 let v=V(s*rnd(4,19),rnd(1,5.3),rnd(48,55))
 let r=rnd(2,4.1)
 b.put('stone'+i%4,'rock',v.clone().add(V(0,-5.2,0)),[r,5.76,r],pick([0x699233,0x8aa439,0x8a904b]))
 plume(b,v,r,r*.67,0x6b8f34,1)
 if(i%4===0)sapling(b,v,3.74,0xa6c441,1)
 }
 for(let i=0;i<48;i++){
 let x=s*rnd(4,20),h=rnd(8.1,10),p=V(x,h,x*s>9?48.65:54.45)
 if(i%2===0)vine(b,p,rnd(1.8,5),.047,1)
 else plume(b,p,1.25,.79,0x628633,0)
 }
 for(let i=0;i<13;i++){
 let p=V(s*rnd(6,16),rnd(26,32),rnd(9.4,14))
 b.put('stone'+i%4,'rock',p.clone().add(V(0,-4,0)),[2.2,4.41,2.8],0x828243)
 plume(b,p,2.98,2,0x83a449,1)
 if(i%4===0)sapling(b,p,3.94,0xb6b938,1)
 }
 }
}
