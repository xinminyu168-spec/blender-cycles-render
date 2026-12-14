// Aerial roots and epiphytes turn toward the upper sky. Anchor every
// cluster in the actual folded cross section of a supporting branch.
import {V,T,up,circle,rot,abs,sin,cos,rnd,srand,pick,tau,PI,max,min,ss,mix,ns,tone,sweep} from './mesh.js'
import {fern,broad,plume,sapling} from './leaf.js'
import {creeper} from './dwell.js'
function surface(r,a,dr=0){
 let t=r.t,w=r.ridge
 let l=r.r*(1+w*(.54*sin(5*a+t*6)+.29*sin(9*a-t*8)+.32*sin(3*a-t*3)+.17*sin(16*a+t*4)))+dr
 return r.p.clone().addScaledVector(r.u,l*cos(a)).addScaledVector(r.v,l*sin(a))
}
const shade=[0x735a3e,0x65523a,0x724c35,0x655542,0x8c6846,0x876343]
const leaf=[0x62812b,0x677739,0x88a13d,0x75933a,0x51682b]
function cambium(b,arm,s,outer=false){
 const m=arm.length-1
 const at=(j,a,d)=>surface(arm[Math.min(m,Math.max(0,Math.round(j)))],s*a,d)
 for(let j=0;j<(outer?21:38);j++){
 let c=pick(shade),n=outer?23:31,floor=rnd(.064,.689),start=m*floor
 let end=min(m-1,start+m*rnd(.118,.465)),ang=rnd(.222,2.376),width=rnd(.085,.367)
 let path=[],arg=rnd(-1.294,1.292)
 for(let k=0;k<=n;k++){
 let t=k/n,a=ang+arg*t+.29*sin(j+6.68*t)+.083*sin(t*21+j)+.047*sin(41*t+j*.56)
 let r=width*max(.07,(.28+.966*sin(PI*t))*(1+.13*cos(13*t+3*j)))
 let v=at(mix(start,end,t),a,r*.129-.36*(1-ss(.079,.351,sin(t*PI))))
 path.push([...v,r])
 }
 sweep(b,path,c,'bark',7,n+1,{ridge:.172,tile:1.132})
 }
 // Saturated humus in pockets. Fine roots descend from these pockets,
 // with occasional spore leaves and short carpets of moss on older wood.
 for(let j=0;j<(outer?7:14);j++){
 let i=Math.round(m*(.16+.64*(j+.21)/14)),a=rnd(.31,1.32)
 if(!outer&&(j===6||j===7))a=.753
 let pos=at(i,a,-.049)
 let h=rnd(.64,2.22)
 let R=arm[i],g=R.a.clone().cross(up).normalize()
 for(let k=0;k<9;k++){
 let t=rnd(-1,1),v=at(i+t*h*1.66,a+rnd(-.347,.29),-.077)
 let e=rnd(.157,.706)
 b.orb(v,[e,e*.495,e*.76],pick(leaf),rot(.47,k*1.433,t*.39),'ivy','stone'+k%4)
 if(k%2===1)fern(b,v,e*1.37,4)
 else b.put('small','grass',v,e*1.32,pick(leaf),rot(-.307,j+k*3.411,.128))
 if(k%5===0)broad(b,v,e*1.1,1,4)
 }
 if(j%3===1)plume(b,pos,h*1.33,h*.859,pick(leaf),0)
 let L=rnd(2.29,7.1)
 for(let k=0;k<5;k++){
 let length=L*rnd(.36,1.25),r=rnd(.026,.076),angle=a+.061*k
 let start=i+(k-2)*.56,v=at(start,angle,-.231)
 for(let l=1;l<=9;l++){
 let u=l/9,pt=at(start+u*u*(k<3?.889:-.661),mix(angle,1.918,u)+.057*sin(l*1.42+k),.089)
 b.bar(v,pt,r,0x555437,'bark','thread')
 v=pt
 if(l>3&&l%2===1){
 let c=pick(leaf)
 b.put('card','spray',pt,[.744,.924,1],c,rot(-.086,.537*k,3.01+.28*sin(l)))
 }
 }
 creeper(b,v,length,.93,pick(leaf),true)
 }
 }
}
export function continuation(b,rings,s,above){
 const w=s<0
 srand(w?51174:811536)
 cambium(b,rings,s)
 b=above||b
 // The lower limb is a graft between the sun-tree and a neighbouring tree.
 // It thickens beyond the final roof, curves away and rejoins its parent.
 let path=(w?
 [[56.32,44.1,10.52,3.03],[67.23,52.45,8.34,4.47],[70.24,57.26,5.61,4.83],[71.26,64.34,5.199,5.93],[73.715,73.176,5.861,6.414],[71.34,80.472,7.111,6.983],[63.123,92.14,6.914,4.934],[48.75,107.119,3.177,2.8],[39.842,119.741,-.49,.683]]:
 [[52.71,43.87,12.83,2.793],[59.74,51.492,12.13,4.463],[60.157,56.713,9.612,4.321],[62.918,63.716,5.671,4.711],[62.387,70.329,5.459,5.208],[59.748,74.957,6.019,4.57],[56.14,87.522,4.774,3.352],[46.773,95.37,-3.519,1.861],[39.957,101.462,-5.887,.294]]).map(([x,y,z,w])=>[s*x,y,z,w])
 let arm=sweep(b,path,(v,n,t,a,r)=>tone(0x86664b,(.871+.212*ns(.21*v.x,v.y*.28))*(.876+1.38*(r-1))), 'bark',27,93,{ridge:.232,tile:4.76})
 cambium(b,arm,s,true)
 for(let j=0;j<7;j++){
 let start=arm[78+j*2].p,a=j*2.4,q=start.clone().add(circle(rnd(5,18),a,rnd(4,11)))
 let elbow=start.clone().lerp(q,.65).add(V(0,-1.846,0))
 sweep(b,[[...start,1.062],[...elbow,.769],[...q,.119]],0x825837,'bark',8,13,{ridge:.194})
 for(let k=0;k<6;k++)plume(b,q.clone().add(circle(rnd(.31,4.38),2.481*k,rnd(-.1,2))),rnd(4,7),rnd(3,6),pick(leaf),1)
 }
 for(let j=0;j<16;j++){
 let i=Math.round(rnd(22,58)),p=atPoint(arm[i],j)
 let q=p.clone().add(V(-s*rnd(1.638,4.92),rnd(1.01,4.73),rnd(1.2,3.46)))
 let knee=p.clone().lerp(q,.45).add(V(-s*rnd(.254,1.27),-.61,.496))
 sweep(b,[[...p,.331],[...knee,.137],[...q,.014]],pick(shade),'bark',7,10,{tile:.61,ridge:.174})
 if(j%3===0)plume(b,q,1.87,1.347,pick(leaf),1)
 }
 function atPoint(r,j){return surface(r,s*(.478+.377*sin(j*3.331)),-.26)}
}
