import {V,up,T,circle,rot,PI,tau,abs,sin,cos,ss,max,min,mix,rnd,pick,clamp,tone,blend,sweep,cable,vec,align,srand,ns,floor} from './mesh.js'
import {plume,sapling,fern,broad} from './leaf.js'
import {livingRing} from './halo.js'
import {highFork} from './highfork.js'
import {continuation} from './epiphytes.js'
import {shapeCrown,crook} from './crownform.js'
import {lofts} from './loadbay.js'
import {cambium,outbuildings} from './aging.js'
import {heart} from './heart.js'
import {lamp,pendant,bridge,deck,hall,roof} from './city.js'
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
 b=b.layer('sentinel','环外林木')
 b.group.userData.root=V(s*width,0,z)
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
 const west=s<0
 // Two unequal, rising arms. Anchors are located in physical metres along
 // parallel-transported rings, independent of the number of tessellation steps.
 let path=(west?[[8.5,29.88,3,5.56],[19.7,29.27,4.34,3.55],[29.1,29.89,11.4,2.64],[38.6,32.98,10.42,2.43],[48.2,37.11,12.27,3.32],[55.51,43.54,10.67,3.66],[65.8,52.46,7.87,4.63],[78.12,63.16,4.61,5.57],[89.63,72.11,-3.42,6.21],[84.64,79,-8,.89]]:
 [[8.5,30.47,2.7,5.81],[20.1,30.432,6.35,3.42],[31.86,31.567,10.39,2.95],[42.71,36.39,10.83,3.16],[50.8,42.54,12.35,3.21],[60.6,52.16,12.23,4.49],[71.3,58.49,8.23,5.04],[78.37,63.52,5.12,5.63],[90.42,70.89,-2,6.87],[83.4,79,-11,.85]]).map(([x,y,z,r])=>[x*s,y,z,r])
 let rings=limb(b,path,37,180,.205)
 let after=x=>rings.reduce((k,R,i)=>abs(R.p.x-x*s)<abs(rings[k].p.x-x*s)?i:k,5)
 sentinel(b,s,94,-4.5,151)
 let edge=b.layer('upper','外围高枝')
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
 const profile=west?[
 [27.42,19.64,15.86,4.50,4.65,0],[37.89,25.50,10.05,5.91,5.29,4],[47.76,26.89,13.14,9.71,6.42,3],[59.24,32.61,4.5,5.74,5.36,2],[64.72,33.08,14.41,10.56,7.44,1]
 ]:[
 [19.61,23.53,10.19,5.31,5.63,5],[25.41,23.47,10.49,4.41,4.33,6],[31.44,22.71,10.76,4.61,4.51,8],[40.76,27.11,8.49,3.88,4.31,9],[43.74,25.09,15.1,4.85,4.52,10],[56.45,29.03,13.14,11.18,7.59,7]
 ]
 for(let [x,y,z,w,d,id] of profile){
 const q=residence(b,rings,after(x),y,w,d,id,false,V(s*x,y,z))
 houses.push(q)
 }
 const shelf=(p,w,d,sideBars=false)=>{
 for(let i=0;i<12;i++)b.box(p.clone().add(V(0,-.069,d*((i+.5)/12-.5))),[w,.138,d/12-.014],tone(0xbc9163,rnd(.71,1.13)),rot(.004,0,rnd(-.004,.004)),'timber')
 for(let k of [-1,1]){
 let x=k*(.5*w-.29),q=p.clone().add(V(x,-.236,0))
 b.box(q,[.219,.227,d+.23],0x654132,undefined,'timber')
 for(let t of [-1,1]){
 let v=q.clone().add(V(0,.04,t*d*.441))
 b.bar(v,v.clone().add(V(0,1.337,0)),.076,0x906036,'timber')
 if(t===k)lamp(b,v.clone().add(V(.037,1.427,0)),.31)
 let foot=v.clone().add(V(-s*max(1.12,abs(p.x)-17.32),-6.9,-.528))
 b.bar(v,foot,.199,0x785437,'timber')
 b.bar(v.clone().add(V(-k*w*.618,0,0)),foot,.137,0x8e5e42,'timber')
 }
 if(sideBars&&k===s)for(let y of [.51,1.09])b.bar(q.clone().add(V(0,y,.44*d)),q.clone().add(V(0,y,-.44*d)),.055,0x895538,'timber')
 }
 }
 // The outer pairs sit one behind the other. A bridge turns into a matching
 // rear bay instead of climbing diagonally through a front corner sling.
 let near=houses[0],port=(q,k)=>q.p.clone().add(V(k*q.w*.491,0,q.offset))
 let docking=west?V(-27.39,20.729,23.41):V(19.81,23.713,16.799)
 for(let i=0;i<houses.length;i++){
 let h=houses[i],{p,w,d,offset}=h,prev=houses[i-1]
 let a=prev?port(prev,s):docking.clone().add(V(0,0,-1.79))
 let e=prev?port(h,-s):p.clone().add(V(0,0,d*.49))
 if(i===4){
 a=prev.p.clone().add(V(0,0,prev.d*.49))
 e=h.p.clone().add(V(0,0,-h.d*.49))
 }
 if(west&&i===3){
 e.x+=.237;e.z-=.167
 // Splice an extra tread onto the rim where the stair makes land at 43 degrees.
 let az=Math.atan2(e.x-a.x,e.z-a.z)
 b.box(e.clone().add(V(.159*sin(az),-.089,.159*cos(az))),[1.189,.149,.473],0xa07648,rot(0,az,.007),'timber')
 for(let k of [-1,1])b.bar(e.clone().add(V(0,-.133,k*.447)),e.clone().add(V(-.946,-.699,k*.447)),.075,0x725433,'timber')
 }
 let length=a.distanceTo(e)
 footway(b,a,e,1.187,min(.553,length*.046))
 if(length>3.72)droop(b,a.clone().add(V(0,-.47,.17)),e.clone().add(V(0,-.477,.21)),rnd(.7,1.447),.87)
 if(prev&&i%3===0){
 const v=V(e.z-a.z,0,a.x-e.x).normalize()
 if(v.z>0)v.negate()
 function flagPost(p){
 let base=p.clone().addScaledVector(v,.579)
 let tip=base.clone().addScaledVector(v,.297).addScaledVector(up,3.42)
 b.bar(base.clone().addScaledVector(up,-.11),tip,.047,0x805434,'timber')
 b.bar(base.clone().addScaledVector(up,1.06),tip.clone().addScaledVector(v,-.16).addScaledVector(up,-.99),.033,0x9d6e47,'rope')
 return tip
 }
 banner(b,flagPost(a),flagPost(e),.31,7)
 }
 }
 let last=houses.at(-1),q=port(last,s)
 let r2=rings[after(west?79.7:74.3)],dock=V(s*(west?79.3:74.3),q.y+(west?4.09:5.65),west?13.19:14.6)
 footway(b,q,dock.clone().add(V(-2.124*s,0,.71)),1.269,.493)
 deck(b,dock,4.25,4.11,1,-1,true)
 for(let x of [-1.61,1.61])for(let z of [-1.35,1.35]){
 let v=dock.clone().add(V(x,0,z))
 b.bar(v,v.clone().addScaledVector(up,2.81),.106,0x9f5533,'timber')
 if(z>0)lamp(b,v.clone().add(V(0,2.27,.22)),.415)
 }
 b.box(dock.clone().add(V(0,.37,-1.42)),[2.94,.18,.52],0xc07847,undefined,'timber')
 for(let k of [-1,1])b.box(dock.clone().add(V(k*1.18,.151,-1.42)),[.26,.39,.42],0x8f4d37,undefined,'timber')
 roof(b,dock.clone().addScaledVector(up,2.79),4.06,3.71,1.47,0x3f5a56,1)
 for(let u of [-1,1])for(let t of [-1,1]){
 let v=dock.clone().add(V(2*u,-.32,1.79*t)),a=r2.p.clone().add(V(u*1.57,0,2.51*t))
 b.bar(v,a,.081,0xac8b63,'rope')
 }
 let hinge=west?V(-18.83,23.76,21.1):V(14.82,23.76,20.97),land=V(11.68*s,23.76,20.69)
 shelf(docking,3.99,3.83,true);shelf(hinge,west?4.08:2.61,3.37,false)
 footway(b,docking.clone().add(V(-1.86*s,0,.531)),hinge.clone().add(V((west?1.93:1.179)*s,0,.402)),1.421,.183)
 footway(b,hinge.clone().add(V((west?-1.91:-1.176)*s,0,.29)),land,1.39,.146)
 for(let i=0;i<8;i++)vine(b,hinge.clone().add(V(s*rnd(-1.44,1.44),-.12,1.64)),rnd(1.14,4),.039,1)
 outbuildings(b,s,rings,houses)
 lofts(b,houses)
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
 // The cloth line terminates in the heartwood and a pegged outer cleat.
 const eye=V(s*52.71,43.326,west?15.34:16.26)
 const plumb=rings[after(52.7)].p
 b.bar(plumb,eye,.122,0x664832,'timber')
 b.bar(eye,rings[after(50.82)].p,.073,0x715033,'timber')
 const inn=V(s*10.22,40.14,10.216)
 b.bar(inn,V(6.6*s,40,6.41),.134,0x96683e,'timber')
 banner(b,inn,eye,west?6.113:4.877,41)
 droop(b,V(s*24,29,13),V(s*70,46.14,14),6.4)
 let r=rings[after(west?54.4:53.5)]
 limb(b,[[...r.p,2.56],[s*59,44.52,20,1.93],[s*65,48,26,1.67],[s*66,54.42,34,1.4],[s*73,69,40,.45]],18,27,.202)
 for(let i=0;i<8;i++)plume(b,V(s*rnd(63,77),rnd(53,70),rnd(28,41)),rnd(5,9),4.75,0x698c33)
 for(let j=0;j<2;j++){
 let z=-26-j*13,x=s*(46+j*21)
 let path=[[s*3,49,0,4.21],[s*24,45-5*j,-18,2.99],[x,42+j*4,z,2.92],[x+s*15,47+j*9,z-7,2.77],[x+s*23,55+j*4,z-8,3.51],[x+s*23,66+j*8,z-8,.31]]
 const glass=!west&&j===0
 if(glass)path=[[5,64,-2,4.514],[20.15,61.94,-12,3.52],[39.082,56.675,-19.76,3.079],[54.608,56.172,-21.019,3.092],[66.28,64.321,-26.24,3.81],[68.87,71.17,-30.65,.84]]
 let arm=limb(b,path,glass?23:15,65)
 // Feed the rain branches from behind the runout. Their toes remain
 // anchored to the bed instead of passing through a falling sheet.
 sentinel(b,s,Math.abs(x)+22,glass?-48.64:z-9,114+j*14)
 for(let k=0;k<16;k++)plume(b,V(x+s*(23+rnd(-11,11)),66+j*8+rnd(-5,5),z-8+rnd(-11,11)),rnd(7.4,11),rnd(4,6.7),pick([0x5b7232,0x6c933e,0x8b973d]),1)
 let hut=glass?residence(b,arm,29,47.87,8.42,6.03,4,false,V(42.16,47.87,-19.916),false).p:pendant(b,arm,27,29+j*5.4,7,5.9,1)
 let anchor=glass?V(23.81,46.22,-14.5):V(s*23,26+j*4,-17-j*7)
 deck(b,anchor,4.17,3.57,1,1.53,true)
 for(let a of [-1,1])for(let f of [-1,1]){
 let foot=anchor.clone().add(V(a*1.71,-.37,f*1.52))
 let top=arm[14+j*2].p.clone().add(V(a,0,f))
 b.bar(foot,top,.058,0xac935c,'rope')
 }
 bridge(b,anchor,hut.clone().add(V(glass?-4.18:-3.41*s,0,glass?1.331:.7)),1.046,glass?.938:1.66,1)
 for(let k=0;k<21;k++){
 let a=hut.clone().add(V(rnd(-3.14,3.14),-.36,rnd(2.28,2.91)))
 vine(b,a,rnd(1.22,6.1),.033,1)
 if(k%3===0)plume(b,a,.93,.69,0x828d36,0)
 }
 for(let i=0;i<30;i++)vine(b,arm[18+Math.floor(rnd(0,21))].p.clone().add(V(0,-2,rnd(-2,2))),rnd(2,9),rnd(.02,.07),0)
 }
 continuation(b,rings,s,edge)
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
 let y=67.87-.0053*x*x-.226*z+rnd(-1.47,1.78)
 let start=V(x*.24,54+rnd(1,5),z*.344-3),m=V(x*.69,y-4.74,z*.633)
 let q=V(x,y,z)
 let elbow=start.clone().lerp(m,.436).add(V(1.13*sin(ang*7),-.891,1.64*cos(ang*11)))
 let far=m.clone().lerp(q,.55).add(V(.32*cos(ang),-.49,.361*sin(3.7*ang)))
 limb(b,[[...start,1.42],[...elbow,1.26],[...m,.83],[...far,.332],[...q,.117]],8,13)
 for(let j=0;j<6;j++){
 let tip=q.clone().add(circle(rnd(2.1,5.91),j*2.4,rnd(-1.38,2.63)))
 let c=pick([0x8da443,0x7c9f36,0x849f42,0x69902d,0x88a843])
 b.bar(m,tip,.23,0x754025,'bark','cone')
 plume(b,tip,rnd(4.17,7.36),rnd(3.2,4.62),tone(c,rnd(.69,1.17)),1)
 }
 }
}

// Flattening everything into the envelope of a single crown loses the short
// shoots on its sunward face. Each group below is one free-growing leader.
// A few lateral fruiting sprays hang well below the crown, framing the fork.
function parasol(b){
 srand(218643)
 const spots=[
 [-40.29,54.32,22.9,3.57],[-35.37,55.72,22.06,4.38],[-30.48,57.91,20.42,4.17],
 [-26.52,60.86,22.19,4.35],[-21.64,60.08,23.07,3.816],[-16.52,63.84,22.24,4.461],
 [-9.75,66.61,21.49,5.139],[-5.132,65.39,22.73,4.197],[.433,64.918,22.2,3.563],
 [5.51,66.65,22.918,5.237],[9.792,66.942,22.743,5.24],[14.43,65.07,22.512,4.46],
 [17.29,64.33,22.78,4.93],[21.31,62.53,22.49,4.78],[27.792,60.53,22.846,4.29],
 [32.48,57.63,22.718,4.751],[35.216,54.246,21.829,4.317],
 [34.12,52.08,20.96,2.6],[28.75,57.624,20.417,2.95],[5.13,57.51,24.37,3.42],
 [1.366,57.318,25.156,2.66],[-24.523,51.294,23.69,1.69],[-33.17,53.617,21.44,2.369],
 [-13.213,42.19,18.216,1.873],[-16.544,41.697,17.64,2.32],[15.013,46.348,13.672,1.87]]
 for(let [i,[x,y,z,r]] of spots.entries()){
 let end=V(x,y,z),side=x<0?-1:1
 let base=V(x*.51,y>49?51.18+.098*abs(x):43.42,13.14),mid=V(x*.827+.83*sin(i*4),mix(base.y,y,.38),19.13)
 if(y<49){base.set(x*.491,42.97,12.41);mid.y-=.84}
 let stem=limb(b,[[...base,.224*r],[...mid,.138*r],[x-.386*r*side,y-.364*r,z-.171*r,.096*r],[...end,.031*r]],9,17,.156)
 let tint=pick([0x679239,0x738e34,0x81a449,0x588537,0x659137,0x88a34a,0x66893a])
 for(let k=0;k<14;k++){
 let a=k*2.399+i,d=r*rnd(.287,1.213)
 let tip=end.clone().add(circle(d,a,r*(rnd(.024,.534)-.314*(d/r)**2)))
 let start=stem[9+k%9].p,m=start.clone().lerp(tip,.588)
 m.y-=.612
 limb(b,[[...start,.037*r],[...m,.024*r],[...tip,.005*r]],5,5,.17)
 let lit=clamp(.844+.235*(tip.y-y)/r-.034*(tip.x-x),.59,1.136)
 plume(b,tip,r*rnd(.371,.679),r*rnd(.377,.61),tone(tint,lit),k%3===0?1:0)
 if(k%5===0){
 let tip2=tip.clone().add(circle(rnd(.44,1.37),a+.829,rnd(-1.615,-.36)))
 b.bar(m,tip2,.043,0x70573e,'bark','cone')
 plume(b,tip2,r*.298,r*.441,tone(tint,.77),0)
 }
 }
 if((i<3||i>15)&&i%3===0){
 let q=stem[12].p
 vine(b,q,rnd(3.44,6.279),.036)
 }
 }
}

export function hero(b){
 srand(710)
 // The lower bole divides around a vertical keyhole and rejoins behind the sunlit bough.
 limb(b,[[0,-14,0,35],[0,4,-2,28],[0,16,-3,22],[0,28,-5,16.3],[.8,35,-6,12.4],[1,51,-6,8],[1,59,-5,5.74],[0,61.2,-5,.83]],56,49,.21)
 const leaders=b.layer('upper','第二层树心')
 for(let s of [-1,1]){
 limb(b,[[s*6,15,-4,10],[s*8,37,0,7.77],[s*9.6,49,1,8.2],[s*8.6,55,-1.7,8.31],[s*6.75,58,-.66,5.85],[s*4.332,61.115,-.494,1.236]],42,51,.2)
 limb(leaders,[[s*9.6,47,1,7.9],[s*8.6,58,-2,9.31],[s*5,70,-3,11.4],[s*4,90,-8,11.8],[s*6,119,-12,10]],42,49,.2)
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
 if(k>.164)continue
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
 // Keep the old rear leaders behind the new hollow. They fuse below the crown.
 let wood=b.surf('bark').p
 for(let i=0;i<wood.length;i+=3){
 let x=wood[i],y=wood[i+1],z=wood[i+2]
 if(z>5.4)wood[i+2]=mix(z,5.4+(z-5.4)*.074,ss(29,15,abs(x))*ss(-6,4,y)*ss(39,30,y))
 }
 crook(b);crook(leaders)
 const trunk=b
 b=trunk.layer('upper','冠层以上')
 // The paired leaders continue above the visible crown.
 for(let s of [-1,1])limb(b,[[s*5,90,-8,11],[s*6,118,-12,10.82],[s*3,160,-19,12],[s*7,231,-11,12],[s*5,410,-20,10.5]],25,33,.21)
 srand(903)
 for(let i=0;i<29;i++){
 let a=i*2.399,h=rnd(108,151),r=rnd(20,49)
 let p=circle(r,a,h)
 limb(b,[[0,h-18,-10,3.51],[...circle(r*.56,a,h-6),2.34],[...p,.21]],10,11)
 for(let j=0;j<7;j++){
 let q=p.clone().add(circle(rnd(1,13),j*2.39,rnd(-1.4,4.6)))
 b.bar(p,q,.69,0x4a361c,'solid','cone')
 plume(b,q,rnd(6,11),rnd(3,5.14),pick([0x6c8b3d,0x7e9436,0x668439]),1)
 }
 }
 b=trunk.layer('crown','低层伞冠')
 for(let j=0;j<14;j++){
 let v=V(rnd(-28,28),rnd(62.1,67.67),rnd(13,26))
 limb(b,[[0,55,0,1.54],[v.x*.72,v.y-6,v.z*.63,.95],[...v,.18]],8,9)
 for(let i=0;i<5;i++)plume(b,v.clone().add(circle(rnd(1,6),i*2.39,rnd(-1.93,3))),rnd(3.8,7.9),3.16,0x92aa41,1)
 }
 srand(701);crown(b)
 for(let s of [-1,1]){
 for(let j=0;j<18;j++){
 let x=s*rnd(16,47),z=rnd(4.19,19.6),h=58.9+.00186*x*x+rnd(-3.2,1.27)
 let q=V(x,h,z),start=V(s*(9.34+sin(3.714*j)),51.72+.786*cos(j*1.6),4.67)
 limb(b,[[...start,.724],[x*.562,53.72+1.222*sin(4.67*j),z*.643,.532],[x*.798,h-2.179,z-.824,.298],[...q,.076]],7,14,.23)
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
 twinCrown(b)
 shapeCrown(b)
 parasol(b)
 // Fill the forks between the leading stems. These shoots remain visible
 // from directly overhead when the next storey of the forest is hidden.
 srand(760382)
 for(let i=0;i<44;i++){
 let a=i*2.398,h=63.61+2.313*cos(i*.926)+1.754*sin(2.4*a)
 let p=circle(rnd(1.24,19.33),a,h);p.z-=2.61
 let u=V(p.x*.31,51.73,-2.33)
 limb(b,[[...u,.829],[p.x*.71,h-4.544,p.z*.721,.47],[...p,.098]],8,8,.21)
 for(let j=0;j<6;j++){
 let q=p.clone().add(circle(rnd(.16,3),j*2.4,rnd(-1.54,.66)))
 plume(b,q,rnd(2.663,5.22),rnd(2.13,3.541),pick([0x91a643,0x96aa46,0x6c8835,0x59833c]),1)
 }
 }
 b=trunk
 branchTown(b.layer('residential','西侧住宅枝'),-1);branchTown(b.layer('residential','东侧住宅枝'),1)
 heart(b);cambium(b)
 highFork(b)
 livingRing(b.layer('ring','母树 · 合生环枝'))
}

// The leading shoots are arranged by branch, so each patch of sunlit
// foliage has a wood path all the way back into the two parent leaders.
function twinCrown(b){
 srand(739141)
 const colors=[0x668833,0x72993b,0x889d44,0x829b3c,0x5f7e3a]
 function crownlet(b,axis,span,h,side,depth=1){
 const p=axis[0],v=axis[axis.length-1]
 let branch=limb(b,axis,depth?12:8,depth?17:12,.209)
 const tint=pick(colors)
 for(let i=0;i<(depth?12:7);i++){
 let t=(i+rnd(.024,.969))/(depth?12:7),q=branch[floor((.41+.56*t)*(branch.length-1))].p
 let phi=i*2.399+side
 let end=V(...v).add(circle(span*rnd(.29,1.14),phi,h*rnd(-.592,.456)))
 end.y+=.715*sin(phi*3.273)
 let e=q.clone().lerp(end,.51).add(V(rnd(-.78,.471),rnd(-.41,.19),rnd(-.941,.514)))
 let r=span*rnd(.018,.053)
 limb(b,[[...q,r],[...e,.746*r],[...end,r*.144]],6,7,.19)
 plume(b,end,rnd(.49,.91)*span,rnd(.478,.943)*h,tone(tint,rnd(.71,1.124)),0)
 if(i%2){
 let leaf=e.clone().add(circle(span*rnd(.141,.52),phi+.82,rnd(.113,h*.69)))
 b.bar(e,leaf,.211*r,0x614531,'bark','cone')
 plume(b,leaf,span*.46,h*.546,tone(tint,rnd(.81,1.26)),0)
 }
 }
 }
 // Unequal tufts spill down the broad arch. Upturned broken branches
 // immediately underneath retain distinct patches of sky.
 for(let k=0;k<29;k++){
 let f=(k+.45)/29,x=-46.+f*92.67+rnd(-.64,.864)
 let s=x<0?-1:1, a=abs(x)/46
 let z=rnd(19.14,25.641)-a*a*7.713
 let y=67.43-.532*(z-20.71)-a*a*10.594-1.238*(1.-ss(.3,.62,a))+1.321*sin(12.36*f)+rnd(-.671,.814)
 let axis=[[x*.36,52.93,4.16,2.196],[x*.59+sin(f*27.78),54.97,10.23,1.312],[x*.746,56.81+1.302*cos(f*43.32),14.61,.857],[x+1.11*sin(k*2.61)-s*1.74,y-3.613,z-1.72,.478],[x,y,z,.114]]
 crownlet(b,axis,rnd(3.861,5.461),rnd(2.883,4.238),s)
 }
 for(let s of [-1,1]){
 for(let i=0;i<4;i++){
 let h=rnd(52.77,56.63),x=s*rnd(23.746,42.718),z=rnd(6.27,19.43)
 let sx=s*(8.1+i*.946),sw=1.334*cos(i*1.77)
 crownlet(b,[[sx,48.98+i*.731,3.14,1.03],[x*.619,51.197+sw,6.913,.731],[x*.791,h-1.764,z-2.221,.467],[x,h,z,.164]],rnd(2.22,4.51),rnd(1.77,3.132),s,0)
 if(i%2)vine(b,V(sx,49.18,3.17),rnd(2.55,5.96),.041)
 }
 for(let i=0;i<6;i++){
 let r=rnd(13.56,27.743),z=rnd(9.3,19.3),y=rnd(89.4,99.57)
 let curve=[[s*4,74.2,-2.,4.87],[s*12.3,82.8,5.1,2.982],[s*r*.91,y-5,z*.76,1.561],[s*r,y,z,.612]]
 let arm=limb(b,curve,12,22)
 for(let j=0;j<18;j++){
 let stem=arm[9+j%13].p
 let v=stem.clone().add(circle(rnd(4.31,13.71),j*2.399,rnd(2.1,7.39)))
 let m=stem.clone().lerp(v,.58);m.y-=1.73
 limb(b,[[...stem,.911],[...m,.561],[...v,.16]],6,6,.15)
 plume(b,v,rnd(6.44,11.18),rnd(4.3,7.612),tone(pick(colors),.734),0)
 }
 }
 }
}
