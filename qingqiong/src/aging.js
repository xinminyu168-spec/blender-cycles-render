import {V,up,rot,circle,abs,sin,cos,tau,PI,clamp,ss,min,max,pick,tone,sweep,srand,rnd,cable,mix} from './mesh.js'
import {plume,sapling,broad,fern} from './leaf.js'
import {garden,creeper,banner,vessel,oldRoof} from './dwell.js'
import {lamp} from './city.js'
const lr=[-1,1],wood=0x70452a,bronze=0x9e7043,reed=0x916739
const to=(p,x,y,z)=>p.clone().add(V(x,y,z))
const rod=(b,a,d,r=.049,m='timber',c=wood)=>b.bar(a,d,r,c,m,'pole')
function sprig(b,p,l=1.4,c=0x87a13a){
 let a=rnd(0,tau),v=p.clone().add(circle(l,a,l*rnd(.215,.816)))
 let q=p.clone().lerp(v,.53);q.y-=l*.113
 rod(b,p,q,.038*l);rod(b,q,v,.022*l)
 for(let k of [-1,1]){
 let x=v.clone().add(circle(l*.47,a+k*.787,l*.17))
 rod(b,q,x,.018*l)
 plume(b,x,l*.71,l*.69,tone(c,rnd(.72,1.091)),1)
 }
 plume(b,v,l*.724,l*.684,c,1)
}
// The fluted bole continues through the crown with smooth longitudinal
// growth lines fanning from both sides of the tall gable into each fork.
export function cambium(b){
 srand(110723)
 for(let s of lr){
 for(let k=0;k<9;k++){
 let t=k/8,a=k*2.4+s
 let path=[
 [s*(5.37+t*5.16),27.87+1.84*t,16.53-8.141*t,.74+t*.34],
 [s*(5.49+t*7.89),28.87+2.22*t,20.14-6.49*t,.93+t*.463],
 [s*(3.882+t*8.63+.616*sin(a)),34.24,18.4-t*4.88,1.36+t*.32],
 [s*(1.998+t*8.41+.613*cos(a)),39.44,14.8-t*4.56,1.326+t*.601],
 [s*(.35+t*9.521+.61*cos(a*.765)),44.41,12.84-t*5.322,1.83],
 [s*(1.987+t*10.79+.59*sin(a)),49.33+2*t,10.67-5.6*t,2.181],
 [s*(7.23+t*12),54.73-2.191*t,8.643-7.72*t,1.598],
 [s*(13+t*16.81),56-1.317*t,5.54+2*t,.379]]
 const col=pick([0x986344,0xa36746,0x81523f,0x89543b,0x865038])
 const frames=sweep(b,path,col,'bark',12,28,{ridge:.189,tile:3.86})
 for(let j=0;j<4;j++){
 let arr=[]
 for(let [i,r] of frames.entries()){
 let d=1.483*j+.193*i+.31*sin(.716*i+k)
 let p=r.p.clone().addScaledVector(r.u,.927*cos(d)*r.r).addScaledVector(r.v,.93*sin(d)*r.r)
 let width=(.14+.064*cos(i*.563+j))*(.71+.261*sin(i*PI/29))*r.r
 arr.push([...p,width])
 }
 sweep(b,arr,tone(col,rnd(.71,1.13)),'bark',6,27,{ridge:.12,tile:1.87})
 }
 }
 // Forked boughs frame skylight holes. Fine ramification continues up into the leaf cards.
 for(let k=0;k<13;k++){
 let i=k/12,p=V(s*(7.96+5.61*i),46.387+8.29*i,6.46+2.316*sin(k))
 let spread=rnd(13.72,27.43),z=rnd(12,21)
 let end=V(s*spread,rnd(54.53,61.82),z)
 let a=p.clone().lerp(end,.42).add(V(s*1.192,-1.073,.31))
 let m=p.clone().lerp(end,.71).add(V(s*.639,-.737,-.662))
 let path=[[...p,rnd(.82,1.613)],[...a,.917],[...m,.688],[...end,.233]]
 let c=pick([0xb46a45,0x8b583d,0x96644d])
 sweep(b,path,c,'bark',10,14,{ridge:.198,tile:2.43})
 for(let j=0;j<6;j++){
 let v=m.clone().lerp(end,rnd(.19,.97)),t=v.clone().add(circle(rnd(2.11,6.51),j*2.453,rnd(1.18,4.03)))
 let knee=v.clone().lerp(t,.64).add(V(.31,-.37,.73))
 sweep(b,[[...v,.221],[...knee,.142],[...t,.051]],c,'bark',6,6,{ridge:.123,tile:1.21})
 plume(b,t,rnd(2.047,3.96),rnd(1.664,3.18),pick([0x64793b,0x768f38,0x556c2d,0x70932f]),1)
 if(j%3===0)sprig(b,t,rnd(.87,2.618))
 }
 if(k%2===0){
 let end=a.clone().addScaledVector(up,-rnd(1.936,3.93))
 rod(b,a,end,.021,'rope');lamp(b,end,.468)
 }
 }
 // Canted roots framing the two irregular openings above the stairs.
 for(let i=0;i<8;i++){
 let r=rnd(.173,.41),d=rnd(0,2.7),x=rnd(.16,.72)
 let path=[[s*(2.32+d),-3,65.7+d,.268],[s*(6.11+d),-.68,62.6,r],[s*(6.92+d),1.231+d*.326,60.321,.72*r],[s*(7.72+d),4.85,55.42+d*.77,r],[s*(9.36+d),6.338,49.1,r*.67]]
 sweep(b,path,0x8b633e,'bark',8,23,{ridge:.216,tile:1.34})
 if(i%2===0)sprig(b,V(...path[2]),rnd(.76,1.49))
 }
 }
 // A low half-rosette under the long red gallery cradled in root ribs.
 for(let s of lr){
 for(let j=0;j<7;j++){
 let path=[]
 for(let k=0;k<=19;k++){
 let t=k/19,f=t*t
 let x=s*(.027+10.97*t),y=23.14-.346*sin(t*7.8+.65*j)-.086*j+.13*cos(9.47*t+j)
 let z=28.38-4.448*f-.094*j-.143*sin(11.42*t+.468*j)
 path.push([x,y,z,.109+.041*sin(j*3.718+t*12)])
 }
 sweep(b,path,pick([0x90613b,0x694025,0x502d20,0xa58154]),j%4?'bark':'timber',7,33,{ridge:.163,tile:.91})
 }
 for(let j=0;j<4;j++){
 let path=[[.126,22.755,28.67],[.535,23.016,28.63],[.795,22.641,28.749],[.56,22.351,28.94],[.39,22.598,29.131],[.653,22.461,29.643],[1.011,21.834,30.844],[1.741,21.291,33.561],[3.487,19.817,36.923],[4.561,18.461,39.161]]
 sweep(b,path.map(([x,y,z],i)=>[s*(x+j*.118),y-.039*j,z+.069*j,.092+.071*cos(i*1.54+j)]),j===1?bronze:0x6f4a2e,j===1?'bronze':'timber',7,26,{ridge:.061,tile:1.21})
 }
 for(let t of [.6,.713,.832]){
 let v=V(10.84*s*t,23.012,28.41-4.52*t*t)
 garden(b,v,rnd(.72,1.31),rnd(1.871,4.217))
 if(t>.68)sapling(b,v,rnd(1.312,2.37),0x97ae49,0)
 }
 for(let j=0;j<33;j++){
 let x=s*rnd(6.5,14.96),z=54.65-5.72*(.64*(x/14.96)**2+.36*(x/14.96)**4)
 let p=V(x,6.724,z+.036)
 if(j%4===0)fern(b,p,rnd(.3,.94),6)
 creeper(b,p,rnd(.414,s>0?5.617:3.416),rnd(.51,.963),pick([0x5d702e,0x4f7638,0x537d2d]))
 }
 }
}
// Edge houses have smaller freight cradles and long flexible root tassels
// below the beams. The long transmission ropes span only real anchor points.
export function outbuildings(b,s,rings,houses){
 srand(s<0?3930:68211)
 const west=s<0
 const ring=x=>rings.reduce((a,r)=>abs(r.p.x-s*x)<abs(a.p.x-s*x)?r:a,rings[2])
 const hook=(w,v,k)=>to(w.p,v*w.w*.377,-.556,w.d*k)
 for(let [i,v] of houses.entries()){
 if(v.id===5)continue
 let post=hook(v,s,.348)
 for(let j=0;j<12;j++){
 let p=hook(v,rnd(-1.108,1.108),rnd(-.24,.396))
 let len=rnd(1.236,7.4)*(v.w>7?1.65:.826)
 let a=rnd(.059,.273),path=[]
 for(let t=0;t<=9;t++){
 let k=t/9
 let q=to(p,a*sin(6.46*k-j),-len*k,.174*cos(4.88*k+j))
 path.push([...q,.053*(1-.703*k)])
 }
 sweep(b,path,pick([0x51483a,0x584332,0x39492a]),'bark',5,10,{ridge:.126,tile:.57})
 if(j%3===0){
 let bottom=V(...path[7]),d=V(...path[5]).add(V(.644,.361,.106))
 rod(b,bottom,d,.046)
 rod(b,p,d,.041)
 if(j%2===0)lamp(b,to(d,0,-.186,0),.241)
 }
 }
 if(v.id===1||v.id===3||v.id===7){
 for(let k of lr){
 let post=hook(v,k,.403),p=to(post,-.14*k,.071,.721),end=to(p,k*.45,-4.49,.24)
 rod(b,post,p,.123)
 for(let m of lr){
 let v=to(end,m*.451,0,0)
 rod(b,p,v,.027,'rope')
 rod(b,v,to(end,0,-.726,.09),.102,'bark')
 }
 b.put('disc','timber',to(end,0,-.094,0),[.717,.141,.704],wood)
 let R=to(end,0,.983,0)
 for(let j=0;j<6;j++){
 let a=j*tau/6,d=to(end,.621*cos(a),.021,.63*sin(a))
 rod(b,d,to(d,0,.94,0),.051);rod(b,to(d,0,.94,0),to(R,0,.426,0),.058)
 }
 b.put('taper','timber',R,[.797,.478,.779],0x735139)
 lamp(b,to(end,0,.436,0),.516)
 }
 }
 if(i){
 let a=hook(houses[i-1],s,.308),d=hook(v,-s,.304)
 let n=max(16,Math.round(a.distanceTo(d)/.41))
 cable(b,a,d,.054,1.69,0x3b392b,n)
 let mid=a.clone().lerp(d,.5).addScaledVector(up,-1.69)
 rod(b,mid,to(mid,0,-.77,0),.026,'rope')
 lamp(b,to(mid,0,-.921,0),.496)
 }
 }
 // Root fibres parallel to the load-bearing boughs break up the smooth silhouette.
 for(let j=0;j<22;j++){
 let start=Math.floor(rnd(8,76)),t=rnd(.71,1.52),len=Math.floor(rnd(11,36))
 let path=[]
 for(let k=0;k<=len;k++){
 let r=rings[start+k]
 let a=(west?-1:1)*(-PI*.5+j*.081-.722+.237*sin(k*.34+j*5.26)+.043*k)
 let p=r.p.clone().addScaledVector(r.u,r.r*.991*cos(a)).addScaledVector(r.v,r.r*.991*sin(a))
 path.push([...p,t*(.102+.031*sin(k*.41+j))*(.52+.61*sin(PI*k/len))])
 }
 sweep(b,path,pick([0x8f7354,0x745c43,0x876b44]),'bark',6,len+4,{ridge:.142,tile:1.035})
 }
 // Seats on the upper surface have access from the high branch footpath.
 let A=ring(west?41.27:24.14),p=to(A.p,0,A.r*.92+.187,.38)
 for(let i=0;i<13;i++)b.box(to(p,0,-.066,(i-6)*.333),[5.19,.18,.322],tone(0x95653e,rnd(.77,1.21)),undefined,'panel')
 for(let v of lr)for(let u of lr){
 let q=to(p,v*1.73,0,u*1.53)
 rod(b,to(q,0,-3.83,0),to(q,0,2.314,0),.114)
 if(u===1)lamp(b,to(q,0,1.75,.125),.34)
 }
 oldRoof(b,to(p,0,2.29,0),5.47,4.687,1.91,west?1:2,west?0x647469:0x54644e)
 if(west){
 // A sun-bleached woven canopy, clamped above the steep outer fork.
 let A=ring(50.73),base=V(-50.612,45.673,12.611),ridge=to(base,0,2.912,0)
 for(let j=0;j<9;j++){
 let p=base.clone().add(circle(3.17,j*tau/9,-.273))
 let foot=to(A.p,rnd(-1,1),-.13,rnd(-1,1))
 rod(b,foot,p,.129)
 rod(b,p,ridge,.086)
 }
 for(let j=0;j<4;j++){
 let surf=b.surf('timber')
 let calc=(u,t)=>{
 let a=tau*u,r=4.362*(1.06-(j+t*.99)*.259)
 let p=base.clone().add(V(1.078*r*cos(a),.711*(j+t)-.239*(1-t)+.038*sin(41*a),.81*r*sin(a)))
 p.y+=.25*sin(a*2.+.6)+.627*cos(a)
 return p
 }
 surf.grid(132,4,(u,v)=>surf.add(calc(u,v),tone(0xffde85,rnd(.782,1.369)),u*13,v*.69))
 for(let k=0;k<159;k++){
 let u=k/159,c=pick([0xccab70,0xf9dd82,0xb38b49,0xe3ae68])
 rod(b,to(calc(u,0),0,rnd(-.173,0),0),calc(u,1),.048,'timber',c)
 }
 }
 rod(b,ridge,to(ridge,0,.741,0),.096,'bronze',bronze)
 }
}
