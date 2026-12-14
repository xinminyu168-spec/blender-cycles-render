// Ferns and woody rain channels growing in the uneven lip outside each
// carved opening. Sampling the signed-distance surface keeps the beds fixed
// to the wood as the silhouette is tuned.
import {V,T,rot,circle,tau,up,cos,sin,min,max,abs,PI,rnd,pick,srand,tone,blend,ss,ns,sweep} from './mesh.js'
import {fern,plume,broad,sapling,flowers} from './leaf.js'
import {creeper,garden} from './dwell.js'
const lr=[-1,1],coppice=[0x517429,0x758f32,0x998d34,0x94a049,0x739949,0x6a9146,0x82ab47]
const add=(p,x,y,z)=>p.clone().add(V(x,y,z))
const pole=(b,p,q,w,c,m='bark')=>b.bar(p,q,w,c,m,'taper')
function bed(b,r,size,drop,dir=0){
 const shade=pick(coppice)
 for(let i=0;i<8;i++){
 let s=rnd(.19,.487)*size,a=i*2.398,q=add(r,s*cos(a)*1.32,s*sin(a)*.58,.129*size*sin(a))
 let c=tone(shade,rnd(.682,1.143))
 b.put('stone'+i%4,'ivy',q,[s,s*.697,s*.857],c,rot(.294,i*1.73,.217*sin(6.93*i)))
 if(i%2)b.put('small','grass',add(q,0,.179*s,.284*s),s*1.267,c,rot(.719,i*2.432,.189))
 if(i===2)fern(b,add(q,0,.42*s,.377*s),size*.69,5)
 if(i===5)broad(b,add(q,0,.231*s,.461*s),size*.563,1,4)
 }
 let n=drop<1?1:4
 for(let i=0;i<n;i++){
 let d=rnd(.437,.963)*size,v=add(r,rnd(-.236,.236)*size,.071,d*.45)
 let L=rnd(.371,1.047)*drop
 if(n!==1)creeper(b,v,L,rnd(.58,1.399),shade)
 let start=add(r,rnd(-.17,.17)*size,0,.2*d)
 let twig=start.clone().add(V(dir*.28,-L*.593,d*.51))
 pole(b,start,twig,.024*size,0x5a5630)
 for(let j=0;j<3;j++){
 let p=twig.clone().lerp(start,.194+.276*j)
 b.put('card','spray',p,[d*1.355,d*1.319,1],tone(shade,rnd(.81,1.21)),rot(.26,rnd(-1.38,1.38),PI+rnd(-.391,.391)))
 }
 }
}
export function roofGarden(b,point){
 srand(63146)
 // Woody lips grow into the buttress, passing behind the balcony.
 for(let [s,x,y,scale] of [[1,16.62,8.65,1.07],[1,6.05,15.11,.784],[-1,6.62,15.14,.901],[-1,4.51,3.06,1.032],[1,6.16,2.49,.766],[-1,13.41,13.15,.713]]){
 let m=point(s*x,y)
 if(!isFinite(m.z)||m.z<2)continue
 for(let j=0;j<6;j++){
 let t=j/6,v=add(m,(t-.47)*3.74*scale,.172+.284*sin(3.14*t),.834+.38*sin(3.13*t))
 if(x>11&&s<0)v.z-=1.414
 let heel=point(v.x+s*.741,y-1.868)
 if(heel.z<3)heel=add(m,s*1.28,-1.863,-1.21)
 let knee=add(v,s*.268,-.761,-.381)
 let mixed=heel.clone().lerp(knee,.38)
 mixed.z+=.264
 sweep(b,[[...add(heel,0,-.174,-.482),.291],[...mixed,.294],[...knee,.197],[...v,.066]],pick([0x805435,0x765435,0x644932]),'bark',6,10,{tile:1.218,ridge:.239})
 bed(b,v,rnd(.513,1.246)*scale,rnd(1.19,3.291),s)
 }
 }
 const groups=[
 // slender bushes to left and right of the upper porch
 [-11.52,26.18,3.741,1.382],[-12.95,27.49,3.187,1.709],[-10.76,29.241,2.46,1.06],[10.294,27.14,3.141,1.873],[13.147,26.4,4.135,1.64],[14.891,26.14,4.441,2.189],
 [10.65,21.97,4.64,1.79],[11.94,22.344,4.165,1.378],[12.31,17.63,3.798,1.961],[6.683,18.86,2.522,1.89],[8.843,17.37,3.594,1.882],
 [17.629,10.29,4.148,1.987],[12.929,6.321,3.417,1.61],[9.69,6.118,3.327,1.974],
 [-11.216,11.858,3.918,1.798],[-9.643,11.718,3.616,2.034],[-7.74,11.711,2.649,.985],[-16.882,6.968,4.933,2.054],[-15.03,5.91,2.533,1.61],[-13.813,3.892,3.79,2.11],
 [15.993,3.973,5.63,2.431],[11.694,3.279,4.67,1.731],[8.133,3.342,4.436,1.863],[14.612,1.392,3.624,2.884],[-8.718,2.66,4.773,2.342],
 [-5.613,1.932,3.447,1.581],[4.47,1.673,3.126,1.737],[9.642,.187,3.831,1.691],[-9.371,.365,4.33,1.86]
 ]
 for(let [i,[x,y,h,w]] of groups.entries()){
 let s=Math.sign(x),p=point(x,y)
 if(!isFinite(p.z)||p.z<5)continue
 let anchor=add(p,0,.03,w*.136)
 let crown=add(anchor,w*.237*s,h*.747,.338*w)
 pole(b,add(p,0,-.334,-.638),crown,.119*w,0x765032)
 for(let k=0;k<8;k++){
 let r=rnd(.327,.799)*w,Q=add(crown,r*cos(2.4*k),rnd(-.371,.27)*h,r*sin(2.407*k)*.7)
 let tip=add(Q,r*.57*s,.312*r,.219*r)
 let knee=anchor.clone().lerp(crown,rnd(.16,.836))
 pole(b,knee,Q,r*.051,0x5a4927)
 pole(b,Q,tip,r*.027,0x665336)
 plume(b,tip,r*rnd(.811,1.876),r*rnd(.618,1.29),pick(coppice),0)
 }
 bed(b,anchor,w*.782,rnd(1.157,3.411),s)
 }
 // Moss follows the lip of the herb walk and dissipates above passages.
 for(let side of lr)for(let i=0;i<32;i++){
 let t=i/31,x=side*(6.133+8.11*t),y=(side<0?12.073:10.278)+.173*sin(t*7)
 let p=point(x,y)
 if(!isFinite(p.z)||p.z<20)continue
 if(side>0&&x>8.34&&x<14.36)continue
 if(side<0)p.z=max(p.z,43.14+2.641*t)
 let m=rnd(.349,.714)
 let drift=add(p,0,-.153,m*.273)
 let target=point(x,y)
 pole(b,add(target,0,-.114,-.369),drift,.118,0x5a4723)
 if(i%4===2)bed(b,drift,m,rnd(1.23,3.621),side)
 else plume(b,drift,m*2.19,m*.847,pick(coppice),0)
 }
}
function ear(b,root,p,span,roll,pitch,tint){
 let path=[[...root,.042],[...add(root.clone().lerp(p,.53),-.23,.156,.022),.027],[...p,.013]]
 sweep(b,path,0x526832,'solid',7,17)
 let g=b.surf('leaf')
 function point(a,k){
 let r=span*(1+.024*cos(a*9.63)+.052*sin(5*a+.44)+.017*cos(24*a))*k
 let u=cos(a),v=sin(a)
 let lip=1.-.447*Math.exp(-64*(v+1)**2-3.46*u*u)
 let ribs=.021*(Math.cos(a*22-r*1.54)+.39*cos(39*a+r*4))*k*k
 let x=r*(u+.132*v)*lip,z=r*.846*v*lip
 return add(p,x,.266*span*sin(k*1.746)+.081*sin(3*a+.63)*k+ribs+roll*x+pitch*z-.194*span*k**3,z)
 }
 g.grid(98,22,(u,k)=>{
 let a=u*tau
 let v=point(a,max(.014,k))
 let c=tone(tint,.66+.273*k+.183*sin(21.66*a+.39*k)+.059*sin(67*a+11*k)+.134*sin(3*a+k))
 g.add(v,c,u,k)
 },true)
 for(let j=0;j<18;j++){
 let path=[]
 for(let i=0;i<10;i++){
 let k=i/9,v=point(tau*j/18+.024*sin(3*k),k*.98)
 path.push([v.x,v.y-.007,v.z,span*(.0116-.0098*k)])
 }
 sweep(b,path,0x627138,'leaf',4,10,{tile:.53})
 }
}
export function elephantEars(b,g){
 const p=g(-7.871,118.937,-.084),v=g(-5.621,119.421,-.107)
 ear(b,p,V(-7.822,4.234,120.19),1.056,-.26,-.531,0x8b9a3c)
 ear(b,p,V(-7.471,3.621,120.32),.876,.391,-.23,0x53742c)
 ear(b,p,V(-8.361,3.86,120.502),.869,.161,-.343,0x677731)
 ear(b,v,V(-5.22,3.482,120.958),.623,.051,-.182,0x627c31)
 ear(b,v,V(-5.571,3.207,121.263),.571,-.063,.141,0x536f25)
}
