import {V,up,T,circle,rot,PI,tau,abs,sin,cos,ss,max,min,mix,rnd,pick,clamp,tone,blend,sweep,cable,vec,align,srand,ns} from './mesh.js'
import {plume,sapling,fern,broad} from './leaf.js'
import {lamp,palace,pendant,bridge,deck,hall} from './city.js'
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
function branchTown(b,s){
 let path=[[9,34,0,7.84],[22,27.4,6,4.89],[35,26.2,11,3.78],[47,29.3,14,3.61],[59,34.6,13,4.07],[71,44,10,4.94],[82,60,3,6.8],[88,86,-4,8.8],[84,116,-10,10.1]].map(([x,y,z,r])=>[s*x,y+(s>0?1.1*sin(x/5):0),z+(s>0?-3:0),r])
 let rings=limb(b,path,29,160,.11)
 for(let j=0;j<7;j++){
 let q=[],a=rnd(0,tau)
 for(let i=0;i<=36;i++){
 let r=rings[3+i*4],angle=a+i*.13+sin(i*.57)*.31
 q.push([...r.p.clone().addScaledVector(r.u,r.r*cos(angle)).addScaledVector(r.v,r.r*sin(angle)),rnd(.16,.44)])
 }
 limb(b,q,6,45,.1)
 }
 let houses=[]
 for(let [idx,y,w] of (s<0?[[27,14.9,5.9],[46,15.82,7.7],[64,19.2,8.3],[86,24.36,8.7]]:[[26,14.16,5.75],[45,16.35,7],[64,20.06,7.9],[82,24.22,8.75]])){
 let p=pendant(b,rings,idx,y,w,w*.825,1)
 houses.push({p,w})
 }
 for(let i=0;i<houses.length;i++){
 let {p,w}=houses[i],prev=houses[i-1]
 let a=prev?prev.p.clone().add(V(s*prev.w*.48,0,.68)):V(16.2*s,15,9)
 let d=p.clone().add(V(-s*w*.48,0,.68))
 bridge(b,a,d,1.35,min(.91,d.distanceTo(a)*.073))
 droop(b,a.clone().add(V(0,-.45,.34)),d.clone().add(V(0,-.45,.34)),rnd(1.4,2.7))
 }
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
 droop(b,V(s*13,35,11),V(s*58,40,11),5.45,1,true)
 droop(b,V(s*24,26,13),V(s*70,41,14),7.6)
 let r=rings[69]
 limb(b,[[s*56,34,r.p.z,3.5],[s*62,36,24,2.6],[s*66,41,29,2.5],[s*66,53,38,1.4],[s*73,69,40,.45]])
 for(let i=0;i<8;i++)plume(b,V(s*rnd(63,77),rnd(53,70),rnd(28,41)),rnd(5,9),4.75,0x698c33)
 for(let j=0;j<2;j++){
 let z=-26-j*13,x=s*(46+j*21)
 let path=[[s*3,49,0,5.3],[s*24,43,-18,3.75],[x,42+j*4,z,3.13],[x+s*15,47+j*9,z-7,3.2],[x+s*26,61+j*13,z-8,4.7],[x+s*32,92,z-8,5.7]]
 let arm=limb(b,path,15,65)
 pendant(b,arm,27,29+j*5.4,7,5.9,0)
 for(let i=0;i<30;i++)vine(b,arm[18+Math.floor(rnd(0,21))].p.clone().add(V(0,-2,rnd(-2,2))),rnd(2,9),rnd(.02,.07),0)
 }
}
function crown(b){
 // Interlocking fans of branches follow the broad, left-weighted silhouette.
 for(let j=0;j<19;j++){
 let a=j*2.4,r=rnd(31,53),h=rnd(63,72)
 if(j%4===0){r*=.66;h+=3}
 if(j<4){a=[0,PI,PI-.48,.61][j];r=[40,45,41,34][j];h=[66,63,62,61][j]}
 if(sin(a)>.62){r*=.67;h-=9}
 let from=circle(3,a,Math.min(h-21,rnd(40,47)))
 let mid=circle(r*.55,a+.08,h-9)
 let end=circle(r,a,h)
 limb(b,[[...from,rnd(2.2,3.8)],[...circle(r*.34,a,mid.y-3.8),2.71],[...mid,2.37],[...circle(r*.84,a-.04,h-5),1.39],[...end,.51]],15,20)
 for(let i=0;i<7;i++){
 let k=i/7,start=mid.clone().lerp(end,k),ang=a+(i%2?1:-1)*rnd(.35,1.36)
 let pt=start.clone().add(circle(rnd(5,12),ang,rnd(4,11)))
 if(pt.y>80)pt.y=80+4*rnd()
 let m=start.clone().lerp(pt,.47).add(V(rnd(-1,1),rnd(-2.5,.3),1))
 limb(b,[[...start,1.39-k*.77],[...m,.74-k*.41],[...pt,.13]],8,7)
 for(let f=0;f<3;f++){
 let p=pt.clone().add(circle(rnd(2,6),rnd(0,tau),rnd(-2,2.5)))
 b.bar(m,p,.41,0x563728,'solid','cone')
 let c=pick([0x6e9136,0x84a137,0x71913e,0x90b34b,0x577a31])
 plume(b,p,rnd(4.5,8.7),rnd(3.2,5.2),tone(c,clamp(.73+(p.y-63)*.023,.45,1.25)))
 if(f===0)vine(b,p,rnd(3.5,12),rnd(.024,.09),0)
 }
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
 for(let j=0;j<37;j++){
 let q=V(rnd(-47,47),rnd(48,57),rnd(7,21)),end=q.clone().add(V(0,rnd(-3.2,-.61),0))
 let a=V(q.x*.39,47,5)
 limb(b,[[...a,1.12],[...q.clone().lerp(a,.42).add(V(0,1.56,-.14)),.55],[...q,.117]],8,12)
 b.bar(q,end,.041,0x65472e)
 lamp(b,end,rnd(.47,.87))
 }
 srand(701);crown(b)
 for(let s of [-1,1]){
 for(let i=0;i<16;i++){
 let y=rnd(61,69),x=s*rnd(12,47),z=rnd(5,18)
 let end=V(x,y,z)
 limb(b,[[s*7,49,3,2.1],[x*.69,y-6,z*.64,.96],[x,y,z,.137]],7,11)
 for(let j=0;j<6;j++)plume(b,end.clone().add(circle(rnd(1,5),rnd(0,tau),rnd(-3,3))),rnd(3.3,6.9),rnd(2,4.69),pick([0x7f9933,0x9eae48,0x87a843]),1)
 if(i%2===0)vine(b,end,rnd(4,12),.057)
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
