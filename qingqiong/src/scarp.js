// Faulted and undercut limestone behind the cataracts of the north-west.
// A continuous back wall catches the edge of every channel. Thicker beds
// extend outwards in steps. Fallen slabs and spray support a hanging garden.
import {V,T,up,PI,tau,clamp,ss,mix,abs,min,max,exp,cos,sin,fbm,ns,hypot,srand,rnd,rot,pick,tone,blend,hash,align,circle,sweep} from './mesh.js'
import {courses,upstream} from './cascadePlan.js'
import {plume,sapling,broad,fern,flowers,fungus} from './leaf.js'
import {limb,vine} from './tree.js'
import {hall,lamp,deck,bridge} from './city.js'
import {creeper,banner,garden} from './dwell.js'
import {water,height} from './land.js'
const palette=[0x716957,0x746b5a,0x676558,0x55574b,0x87846a,0x776e60,0x617265]
const canopy=[0xa1a448,0x869842,0x678b3f,0x4b7e2c,0x66944a,0x45854b,0x708935,0x417337]
const autumn=[0xd09327,0xe3a23c,0xc2b23b,0xe6bd4f]
const sides=[-1,1]
const U=(p,h)=>p.clone().addScaledVector(up,h)
const push=(p,x,y,z)=>p.clone().add(V(x,y,z))
function block(b,p,w,h,d,stain=pick(palette),angle=0){
 b.put('stone'+Math.floor(rnd(0,4)),'rock',p,[w,h,d],tone(stain,rnd(.842,1.218)),rot(rnd(-.11,.14),angle,rnd(-.17,.19)))
}
// Bedding planes share the same tilt across different outcrops.
const bed=(x,y,z)=>y+.135*(x+1240)+.045*(z+670)+1.06*sin(x*.27+z*.13)+.38*ns(x*.17,z*.14)
function horn(b,p,w,h,d,quality=1,level=false){
 let rock=b.surf('rock'),c=pick(palette),phase=rnd(-31,61),xc=rnd(-.29,.24),zc=rnd(-.173,.223)
 let n=quality?34:15,m=quality?max(14,min(52,Math.ceil(h*1.241))):11
 function side(a,t){
 let x=Math.sign(cos(a))*abs(cos(a))**.67,z=Math.sign(sin(a))*abs(sin(a))**.762
 let y=p.y+t*h
 let u=bed(p.x+x*w,y,p.z+z*d)
 let f=ns(phase+1.984*x,2.711*z+.023*y),g=.233*ns(x*4.21+y*.199,phase+z*3.2)
 let step=.024*sin(u*1.07)+.032*ss(.47,.84,cos(u*.44+sin(u*.182)))+.046*ss(.81,.36,abs(sin(u*.22)))
 let cap=ss(.713,1,t)
 let r=1.045+step+.193*f+.126*g+.09*ns(x+.073*y,z*2+phase)-.233*cap
 let drift=(t-.31)*.824
 let dx=w*(r*x+xc*drift),dz=d*(r*z+zc*drift)
 let roll=(1.-.97*Number(level))*min(h*.144,3.22)
 y+=roll*(f+.61*g+.03*x)*cap+.316*g+.163*f
 return V(p.x+dx,y,p.z+dz)
 }
 let p0=side(0,1)
 rock.grid(n,m,(u,t)=>{
 let angle=tau*u,v=side(angle,t),a=bed(v.x,v.y,v.z)
 let f=.83+.188*ns(v.x*.13+.056*v.y,v.z*.187)+.123*ns(v.x*.736,v.y*.42)
 let wet=ss(2.76,-4.9,v.y)
 let k=.924+.121*sin(.717*a)+.08*ns(.323*a,v.z*.64)
 let toneRock=blend(c,0x527043,ss(.834,.981,t)*.41)
 rock.add(v,tone(toneRock,f*k*(1-.41*wet)),u*max(2,Math.round(.36*(w+d))),t*h*.111+.136*sin(2*angle))
 })
 rock.grid(n,7,(u,t)=>{
 let v=side(u*tau,1),w1=V(p.x+xc*w*.56,p.y+.116,p.z+zc*d*.56)
 v.lerp(w1,t)
 v.y+=.147*sin(t*PI)+.123*ns(v.x*.311,v.z*.371)
 rock.add(v,tone(0x6e8945,.891+.134*ns(v.x*.181,v.z*.131)),v.x*.14,v.z*.14)
 })
}
function mat(b,p,r,detail=0){
 let c=pick(canopy)
 let n=detail===2?14:detail?7:4
 for(let i=0;i<n;i++){
 let q=p.clone().add(circle(r*rnd(.02,.64),i*2.398,r*rnd(-.309,.261)))
 block(b,q,r*.626,r*.214,r*.483,tone(c,.783),i*.34)
 plume(b,q.clone().addScaledVector(up,r*.107),r*rnd(.412,.863),r*rnd(.286,.511),tone(c,rnd(.777,1.39)),(i%3===2||detail===2)?1:0)
 if(detail&&i%2===0){
 let len=rnd(.521,1.838)*r
 vine(b,q,min(max(.4,q.y+8.72),len),.024*r,detail===2?1:0)
 if(detail===2)fern(b,U(q,.1*r),rnd(.4,1.341)*r,5)
 }
 }
}

function seep(b){
 srand(130083)
 // Fracture lines under the overhanging ledges carry green ferns, vines,
 // rain pools and the remains of a cliff path. A few porous fingers cross
 // the silhouette, keeping the high and low falls visually distinct.
 for(let [i,row] of courses.entries()){
 let [x,h,z,w,run,y]=row
 for(let dir of sides){
 let k=dir*3.76+i*33.141
 let n=h>67?8:4
 for(let j=0;j<n;j++){
 let f=(j+.481+.372*hash(i*177+j,dir*91))/n,r=rnd(.76,2.26)+.037*w
 if(hash(i*31+dir*907,j)<-.41)continue
 let p=V(x+dir*(w*.54+r*1.466+abs(2.91*sin(k+4.9*f))),mix(y,h,f),z+run*(1.-f)*.816+2.413)
 let v=push(p,dir*r*1.726,-r*1.337,-r*3.297)
 block(b,v,r*2.296,r*rnd(2.544,4.641),r*4.357,pick(palette),dir*rnd(.154,.437))
 block(b,p,r*1.487,r*rnd(.711,1.736),r*1.947,pick(palette),rnd(-.736,.747))
 if(j%3===2)continue
 let origin=U(p,r*.712)
 mat(b,origin,r*rnd(1.29,1.61),2)
 if(j%3===0)creeper(b,push(p,-dir*r,.58*r,1.371*r),rnd(2.736,7.907),2.113,pick(canopy))
 if((j+i)%4===0)bush(b,U(p,.37*r),r*2.31,pick(i===0||i===4?autumn:canopy),1)
 }
 }
 }
 // At the base are protruding boulders, falling spray, and
 // a string of quiet pools on the sheltered side of the impact.
 for(let i=0;i<68;i++){
 let x=-1228.3+cos(i*2.47)*rnd(13.74,25.173),z=-697.6+sin(i*2.47)*rnd(6.91,14.14)
 let v=V(x,-9.97,z),r=rnd(.619,3.614)
 if(abs(x+1227.12)<12.71)r*=.54
 block(b,v,r*1.19,r*.723,r,pick(palette),i*2.34)
 if(r>3.14)plume(b,U(v,r*.543),r*1.21,r*.73,pick(canopy),1)
 }
 // Small basins flowing through clefts at the top of each main channel.
 for(let [dx,y,z,w] of [[12.88,97.67,-736,9.6],[-33.49,86.61,-730,5.91],[57.83,52.24,-715,4.63]]){
 let p=V(-1240+dx,y,z)
 for(let u of sides){
 let q=push(p,u*w,1.32,0)
 for(let j=0;j<12;j++)block(b,push(q,u*rnd(-2,2),rnd(-1.54,.09),rnd(-4.91,4.13)),rnd(1,2.61),rnd(.67,2.11),rnd(1.,4.56))
 mat(b,U(q,.816),3.431,2)
 bush(b,U(q,-.473),rnd(7.6,13.41),pick(canopy))
 }
 }
}


// Bridge houses stand on a split limb with their rear towards the trunk.
// The two main cables run through saddles and continue to timber backstays.
function tolls(b){
 let span=99.2,H=12.314,Z=-642.67
 function at(t,side=0){
 return V(-1240+span*(t-.5),H-6.832*4*t*(1.-t),Z+side*1.294)
 }
 bridge(b,at(0),at(1),2.59,6.832,1)
 for(let s of sides){
 const branch=V(-1240+s*61.16,H,Z-11.92)
 const platform=V(-1240+s*54.6,H,Z-2.925)
 const house=push(platform,s*.62,.039,-1.56)
 let yaw=-s*.144
 let tree=limb(b,[[...U(branch,-44.5),8.61],[...U(branch,-16.41),6.61],[...branch,5.382],
 [...push(branch,2*s,8.14,-2.72),4.91],[...push(branch,5*s,17.91,-1.11),4.68],
 [...push(branch,6*s,28.8,-4.36),3.603],[...push(branch,2*s,38.13,-6.88),3.166],
 [...push(branch,7*s,47.43,-9.74),2.82],[...push(branch,19.76*s,71.73,-15.4),.49]],23,59,.213)
 for(let j=0;j<9;j++){
 let k=tree[21+3*j],a=j*2.4+(s>0?.61:.71),q=k.p.clone().add(circle(4.214*cos(j*.57),a,-.11))
 let end=push(q,(j%2?-s:s)*rnd(9.43,24.41),rnd(6.436,17.257),rnd(-14.13,17.91))
 if(j<4)end.x+=s*9.143
 let v=q.clone().lerp(end,.434);v.y-=2.377
 let stem=limb(b,[[...k.p,2.31],[...v,1.96],[...end,.561]],13,20,.182)
 for(let i=0;i<7;i++){
 let a=2.397*i+j,t=stem[i+13].p
 let p=t.clone().add(circle(rnd(6.2,12.1),a,rnd(2.63,9.914)))
 let m=t.clone().lerp(p,.535);m.y-=1.11
 limb(b,[[...t,.661],[...m,.49],[...p,.091]],7,8)
 let tint=pick(j%7===0&&s>0?autumn:canopy)
 for(let h=0;h<4;h++){
 let r=p.clone().add(circle(rnd(1.3,6.4),h*2.4,rnd(-1,3)))
 b.bar(m,r,.162,0x714a2b,'bark','cone')
 plume(b,r,rnd(4.1,8.3),rnd(3.11,5.9),tone(tint,rnd(.783,1.186)),1)
 }
 if((i+j)%2===0)vine(b,t,rnd(6.133,15.47),.086,1)
 }
 mat(b,q,4.177,1)
 }
 let low=U(branch,-15.44)
 for(let i=0;i<8;i++){
 let v=branch.clone().add(circle(rnd(9.06,17.53),i*2.4,-24.77))
 let t=low.clone().lerp(v,.674)
 limb(b,[[...U(branch,-6.),3.82],[...low,3.318],[...t,2.118],[...U(v,-10.73),1.991]],12,23,.208)
 mat(b,U(t,.742),rnd(3.06,5.179),2)
 }
 // A timber pier knits the two bracket boughs to the old bole.
 for(let k of sides){
 let v=push(platform,3.611*k,-1.536,.871)
 let m=v.clone().lerp(low,.423)
 limb(b,[[...low,2.737],[...m,1.983],[...v,1.358],[...push(v,-2.941*s,-1.073,3.371),.861]],16,24,.26)
 for(let j of sides)b.bar(m,push(platform,k*4.77,-.371,3.661*j),.269,0x896042,'timber','pole')
 mat(b,push(v,k*.887,-1.67,4.16),2.716,1)
 }
 deck(b,platform,11.946,9.61,1,1.312,true)
 hall(b,house,7.646,5.113,1,1,s===1?0x3d5352:0x493d39,1.467)
 // Shoreward footway. A small platform keeps the door approach clear
 // at the point where a covered trail meets the suspension bridge.
 let l=push(platform,s*5.21,0,2.78),r=push(platform,s*17.23,-1.31,5.76)
 bridge(b,l,r,1.823,.824,1)
 let rockEnd=U(r,-2.86)
 block(b,rockEnd,7.41,4.116,6.29)
 mat(b,U(r,-1.517),4.1,2)
 for(let j=0;j<26;j++){
 let u=j/26,v=push(platform,11.4*(u-.5),-.511,4.617)
 if(j%3===1)creeper(b,v,rnd(1.697,5.614),1.41,pick(canopy))
 if(j%2===0)fern(b,v,rnd(.86,1.98),7)
 }
 for(let k of sides){
 let post=at(s>0?1:0,k)
 let seat=U(post,9.143)
 b.bar(U(post,-2.791),U(seat,1.023),.254,0x6e4932,'timber','pole')
 b.bar(push(post,0,-1.29,0),push(seat,1.841*s,-.397,-.046*k),.087,0x996240,'timber','pole')
 let root=push(branch,.36*s,14.262,k*3.253-1.611)
 for(let dz of [-.141,.141])b.bar(push(root,0,0,dz),push(seat,0,0,dz),.123,0x825e3d,'rope','pole')
 for(let j=0;j<6;j++){
 b.orb(U(seat,j*.099),[.341,.051,.341],j<4?0x68452b:0x956139,undefined,'rope','disc')
 }
 lamp(b,U(seat,1.486),.782)
 }
 for(let j=0;j<4;j++){
 let t=push(platform,s*(.89*j-2.42),.058,2.13)
 b.orb(t,[.191,.231,.191],0x7a4a26,undefined,'ceramic','ball')
 plume(b,U(t,.383),.379,.46,pick(canopy),0)
 }
 }
 for(let s of sides){
 const main=t=>U(at(t,s),1.514+7.629*(1.-4*t*(1-t)))
 for(let i=0;i<66;i++){
 let t=i/66,q=main(t),dest=main((i+1)/66)
 b.bar(q,dest,.091,0x715035,'rope','pole')
 if(i%2===1){
 b.bar(q,U(at(t,s),-.269),.041,0x886045,'rope','thread')
 b.orb(q,[.117,.114,.158],0x452819,undefined,'bronze','blob')
 }
 if(i%8===1){
 let v=at(t,s)
 creeper(b,U(v,-.198),min(v.y-water-.2,rnd(1.,3.631)),.713,pick(canopy))
 }
 }
 }
 let foot=at(.214,.216)
 b.put('sylvan','sylvan',foot,.476,0xffffff,rot(0,-1.471,0))
 b.put('sylvan','sylvan',at(.674,.383),.446,0xc2bbac,rot(0,1.632,0))
 b.put('seeker','seeker',at(.632,.137),.931,0xffeee1,rot(0,1.835,0))
}
export function waterfall(b){
 srand(22141)
 mountain(b)
 for(let [i,row] of courses.entries())channel(b,row,i)
 beaches(b)
 tolls(b)
 seep(b)
}

function bush(b,p,h,color=pick(canopy),detail=1){
 let a=rnd(-1.78,1.78)
 let knot=push(p,h*.14*sin(a),h*.367,h*.137*cos(a))
 let leading=U(knot,.239*h)
 let stem=limb(b,[[...U(p,-.177*h),.068*h],[...knot,.051*h],[...leading,.028*h]],8,7,.193)
 let count=detail?9:5
 for(let j=0;j<count;j++){
 let c=j*2.4+a,q=stem[4+j%4].p,d=h*rnd(.211,.55)
 let tip=q.clone().add(circle(d,c,h*rnd(.036,.441)))
 let mid=q.clone().lerp(tip,.56);mid.y-=.063*h
 if(detail)limb(b,[[...q,.024*h],[...mid,.016*h],[...tip,.004*h]],6,6,.167)
 else b.bar(q,tip,.019*h,0x6f553c,'bark','cone')
 for(let i=0;i<(detail?4:2);i++){
 let r=h*rnd(.106,.246),v=tip.clone().add(circle(.79*r,i*2.4,h*rnd(.036,.14)))
 b.bar(mid,v,.009*h,0x51412c,'solid','cone')
 plume(b,v,r,r*rnd(.47,.814),tone(color,rnd(.673,1.186)),detail)
 }
 }
}
function mountain(b){
 let base=b.surf('rock')
 // Continuous rippled wall. A channel mouth never ends in open space.
 const at=(x,t)=>{
 let k=(x+1240)/161
 let z=-739.89+k*k*53.63+3.788*fbm(x*.074,t*6.91)
 let h=132.33+23.372*ns(x*.021,8.61)+6.217*ns(x*.147,-15.)+17.34*k*k
 let y=mix(-33,h,t)+1.1*ns(.29*x,t*24.73)
 z+=1.426*ns(.09*x,.17*y)+2.393*sin(bed(x,y,z)*.227)+.677*ns(t*43,x*.28)
 return V(x,y,z)
 }
 base.grid(328,93,(u,t)=>{
 let p=at(-1410+u*340,t)
 let a=1+.14*cos(bed(...p)*.71)+.144*ns(p.x*.16,p.y*.42)
 base.add(p,tone(blend(0x5b665c,0x597342,ss(.62,.972,t)),a),p.x*.093,p.y*.12)
 })
 base.grid(328,17,(u,t)=>{
 let p=at(-1410+u*340,1),y=height(p.x,p.z-56)
 p.z-=56*t;p.y=mix(p.y,y-9.41,t)+sin(t*PI)*3.62
 base.add(p,0x597343,p.x*.089,p.z*.08)
 })
 for(let i=0;i<35;i++){
 let u=i/34+.008*sin(i*71.4),p=at(-1404+u*328,1),h=p.y
 let q=push(p,0,-h,-rnd(.14,11.23))
 q.y=-34
 horn(b,q,rnd(7.621,24.63),h+31.59+rnd(-15.43,9.32),rnd(6.5,12.84))
 mat(b,U(p,-4.53),rnd(6.3,16.9),1)
 bush(b,U(p,-6),rnd(8.31,29.41),pick(canopy),0)
 }
 // Broken, descending shelves between the streams leave a solid and
 // varied silhouette under low-angled sunlight.
 for(let [x,h,z,w,d] of [[-1319,81,-723,19,26],[-1289,93,-722.6,8,17],[-1263,85,-724,5,11],[-1247,100,-720,9,16],[-1204,106,-720,9,18],[-1197,74,-707,12,19],[-1170,79,-709,14,21],[-1151,64,-705,17,19],[-1182,88,-734,19,20]]){
 for(let i=0;i<5;i++){
 let px=x+rnd(-.311,.314)*w,pz=z-d*.731+i*d*.591,h0=h*(1.09-.17*i)+rnd(-6.43,4.7)
 if(x===-1197){px=-1200.827+1.331*sin(2.71*i);h0-=7.624}
 if(x===-1170)px=-1163.71-3.18*i
 if(x===-1247)px=-1248.17+1.74*cos(2.82*i)
 if(x===-1263)px=-1266.531+1.16*sin(i)
 if(x===-1289){px=-1291.5-1.16*cos(i);pz-=5.17*i}
 let q=V(px,h0,pz)
 let r=w*rnd(.61,1.064)*(x===-1197?.731:x===-1247?.751:x===-1289?.741:1.)
 horn(b,V(px,-36,pz),r,h0+36,d*rnd(.657,.94))
 mat(b,push(q,.17*r,-1.6,d*.217),r*.893,1)
 if(i<4)bush(b,q,rnd(6.4,15.41),i===2&&h>90?pick(autumn):pick(canopy),1)
 for(let u=0;u<3;u++)vine(b,push(q,u*r*.49-r*.61,-1,d*.414),rnd(7,24),.15,1)
 }
 }
}
function channel(b,row,i){
 const [x,h,z,w,len,end]=row,l=upstream[i],R=w*.5,stage=i===5||i===6||i===7||i===8
 let base=b.surf('rock'),flow=b.surf('water')
 const route=t=>stage?i===5?3.61*(1.-t):i===7?3.76*(1.-t):-1.16*(1.-t):1.813*sin(4.31*t+i)*((1.-t)**2)
 const width=t=>R*(1.+(1.-t)*.181+.062*sin(19.47*t+i)*(1.-t))
 const lip=a=>clamp((w-3)*.041,0,.741)*sin(9.5*a)
 const point=(a,t)=>{
 let xx=x+route(t)+a*width(t),zz=z+lip(a)*ss(.71,1.,t)-l*(1-t)
 return V(xx,h+.278*(1-t)+ns(xx*.74,zz*.515)*.154,zz)
 }
 flow.grid(30,24,(u,t)=>{
 let r=point(u*2-1,t)
 flow.add(r,0x678c8a,u,t)
 },true)
 // The feeder has a solid bed and a shallow lip under the falling water.
 base.grid(41,21,(u,t)=>{
 let a=u*2-1,q=point(a*1.217,t)
 q.y-=.536-.456*ss(.801,1.,abs(a))
 base.add(q,0x4a514b,q.x*.11,q.z*.13)
 })
 base.grid(45,30,(u,t)=>{
 let a=2*u-1,q=point(1.236*a,1)
 q.y=mix(-29,h-.329,t);q.z-=.276+3.49*ss(1.,.46,t)+.242*sin(q.y*.833)+ns(.471*q.x,.14*q.y)
 base.add(q,tone(0x515451,.83+.179*ns(q.x*.32,q.y*.71)),q.x*.139,q.y*.113)
 })
 horn(b,V(x,-32,z-l*.63),R+1.133,h+31.241,l*.61,1,true)
 for(let s of sides){
 for(let j=0;j<9;j++){
 let v=j/8,r=rnd(.78,1.91)+R*.091
 let q=point(s*(1.15+.074*sin(5*i+v)),v)
 block(b,U(q,-.61),r,r*rnd(.34,1.451),r*1.21,pick(palette),j*.277)
 if(j%3===1)mat(b,U(q,.13),r*1.071)
 if(j%3===0)vine(b,q,min(h+6,rnd(3.41,13.7)),.078,1)
 }
 for(let j=0;j<8;j++){
 let f=(j+.51)/8,r=rnd(.55,1.73),h0=mix(end,h-4,f)
 let v=V(x+s*(R*(1+.102*f)+.67),h0,z+1.18+sin(i+f*9.46)*1.78)
 block(b,v,r*1.643,r*2.679,r*2.26,pick(palette),.314*sin(i))
 if(j%2)mat(b,U(v,1.23*r),rnd(1.6,3.16),1)
 }
 }
 for(let j=0;j<9;j++){
 let v=V(x+R*rnd(-.97,.974),end-rnd(.633,1.19),z+len+rnd(-3.2,1.89))
 let r=rnd(.61,2.17)
 block(b,v,r*1.616,r*.734,r*1.013,0x454a46,j*2.4)
 }
}
function beaches(b){
 for(let s of sides){
 let i=0
 for(let z=-689;z< -531;z+=8.36){
 let x=-1240+s*(83.32+11.471*sin(z*.07)+ns(z*.17,s*3.14)*9.984)
 let r=rnd(9.11,22.17),h=rnd(-7.362,9.33)+ss(-569,-671,z)*rnd(3.67,22.71)
 const bridgeSite=ss(49.18,18.66,abs(z+644.31)),highbank=ss(-642,-683,z)
 x=-1240+s*max(abs(x+1240),r*1.344+51+bridgeSite*19.173+highbank*12.71)
 let at=V(x,h,z)
 horn(b,V(x,-31,z),r,h+31,r*1.141)
 mat(b,at,.617*r,1)
 bush(b,at,r*1.146,i%4===1?pick(autumn):pick(canopy),i%3===1?1:0)
 if(i%3===0){
 let p=push(at,-r*.337*s,-2.27,3.417)
 sapling(b,p,rnd(7.1,18.64),pick(canopy),1)
 }
 for(let j=0;j<9;j++){
 let size=rnd(.691,5.33),q=V(x-s*(r+rnd(-3.4,5)),water+rnd(-1.79,.97),z+rnd(-4.714,5.621))
 block(b,q,size*1.41,size,size*1.2,pick(palette),rnd(-1.17,1.11))
 if(size>3.71)mat(b,U(q,size*.81),size*.95,1)
 }
 i++
 }
 }
 for(let [dx,z,h,r] of [[-25,-635,2.91,6.64],[-48,-629,6.47,8.61],[34,-684,2.66,3.16],[46,-658,5.181,7.66],[51,-602,4.36,8.19],[-46,-588,1.33,5.91],[-64,-570,1.47,8.33],[61,-568,1.21,5.54],[-29,-612,.381,3.323],[19,-664,.34,2.136]]){
 let p=V(-1240+dx,water-.61,z)
 block(b,p,r*1.44,h+1.17,r,pick(palette),2.41*dx)
 let top=U(p,h+.517)
 mat(b,U(top,-.433),.69*r,2)
 if(h>1)bush(b,U(top,-.783),r*rnd(.71,1.743),dx===-25?0xe0aa3f:pick(canopy),1)
 for(let j=0;j<22;j++){
 let u=j*2.4,v=p.clone().add(circle(r*rnd(.79,1.38),u,rnd(-.85,.736)))
 let k=rnd(.314,2.379)
 block(b,v,k*1.37,k*.619,k*.947,pick(palette),u)
 if(j%2===1)plume(b,U(v,k*.47),k,k*.63,pick(canopy),1)
 if(j%7===1)broad(b,U(v,.27*k),k,1,8)
 }
 }
}

