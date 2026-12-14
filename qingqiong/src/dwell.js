// Joinery, woven branch baskets and lived-in galleries of the two residential boughs.
// One metre is one world unit. Occupied floor-to-floor height is always storey.
import {V,T,up,circle,rot,PI,tau,abs,sin,cos,ss,max,min,mix,rnd,pick,clamp,tone,blend,sweep,cable,srand,ns,hash,align,floor} from './mesh.js'
import {fireside} from './fireside.js'
import {plume,broad,fern,flowers} from './leaf.js'
import {lamp,storey} from './city.js'
const lr=[-1,1]
const timber=0xce9e68,bone=0xdaba79,red=0x9f4225,black=0x542c1d,brown=0x895333,copper=0xb7803f,patina=0x69816a
const moss=[0x799636,0x6c812d,0x4f7a3b,0x5d7c33,0x8ba64b,0x636f2d]
const fabrics=[0xae573c,0xb06d37,0x4c847a,0xcba265,0x79333b,0x607c83,0xd9c894]
const pos=(p,x,y,z)=>V(p.x+x,p.y+y,p.z+z)
const bar=(b,a,d,r,c=timber)=>b.bar(a,d,r,c,'timber','pole')
const beam=(b,p,x,y,z,c=timber,angle=0)=>b.box(p,[x,y,z],c,rot(0,angle),'timber')
const strut=(b,a,d,r,c=timber)=>b.box(a.clone().lerp(d,.5),[r,a.distanceTo(d),r],c,align(a,d),'timber')
const nail=(b,p,size=.035)=>b.orb(p,size,pick([0x5a5636,0xc28a3e,0x7b6a3d]),undefined,'bronze','pebble')
const rope=(b,a,d,r=.042,c=0xa48753)=>b.bar(a,d,r,c,'rope','pole')
const iron=(b,a,d,r=.044,c=copper)=>b.bar(a,d,r,c,'bronze','pole')
const vpath=(p,path)=>path.map(([x,y,z,r])=>[x+p.x,y+p.y,z+p.z,r])
export const homes=[],walkways=[],hearths=[]
function thread(b,path,c,rad=.065,m='bark',n=15){
 return sweep(b,path.map((p,i)=>[...p,rad*(.86+.14*sin(i*3.72+.41))]),c,m,6,n,{ridge:.087,tile:1.24})
}
export function creeper(b,p,L,f=.8,c=0x63903b,light=false){
 let side=rnd(-1,1),start=rnd(.1,6.27),k=rnd(2.61,4.26),reach=rnd(.07,.38)
 let n=max(4,Math.ceil(L/.201)),last=p
 for(let i=1;i<=n;i++){
 let t=i/n,q=pos(p,f*reach*(.6*sin(start+t*k*1.75)-.6*sin(start)+t*side),-L*t,f*.153*(cos(t*k*2)+t-.94))
 b.bar(last,q,.016*f*(1.45-.91*t),0x657234,'solid','thread')
 if(i%2===0||t<.35){
 let a=(i%2?1:-1)*rnd(.61,1.34),sz=rnd(.087,.22)*f*(1.54-.82*t)
 b.put('leaflet','leaf',q,sz,tone(c,rnd(.76,1.32)),rot(rnd(1.29,2.31),a,.27*side))
 if(light&&i%7===1)b.orb(q,.032,0xebe2a1,undefined,'lit','pebble')
 }
 last=q
 }
}
export function garden(b,p,size=1,drape=0){
 let c=pick(moss)
 for(let j=0;j<5;j++){
 let a=j*2.399,t=rnd(.11,.31)*size
 let q=p.clone().add(circle(t,a,rnd(.013,.078)))
 b.orb(q,[t,.36*t,t*.73],0x70843b,rot(.07,a,.21),'ivy','pebble')
 b.put('small','grass',q,rnd(.18,.46)*size,c,rot(0,a))
 }
 if(size>.62){
 if(rnd()<.74)fern(b,p,size*.74,4)
 else broad(b,p,.56*size,1,6)
 if(rnd()<.44)flowers(b,pos(p,0,.09,.07),size*.62,pick([0xe5732e,0x96aff6,0xf6c37e,0xeddffe]))
 }
 if(drape>0)creeper(b,p,drape,size,c,true)
}
function wrap(b,p,dir,r,len,c=0xbb9256,count=5){
 let a=p.clone().addScaledVector(dir,-len/2)
 for(let j=0;j<count;j++){
 let d=p.clone().addScaledVector(dir,len*((j+1)/count-.5))
 rope(b,a,d,r*(1.033+.024*sin(j*1.4)),tone(c,.84+.11*cos(j*PI)))
 a=d
 }
}
// The parent path is sampled at the very same rings as the ridged bark.
// Seat the timber shoes against the actual surface before tensioning the lines.
function ring(A,t,e=0,delta=0){
 let h=A.t??0
 let d=A.r*(1+(A.ridge??.11)*(.54*sin(5*t+h*6)+.29*sin(9*t-h*8)+.32*sin(3*t-h*3)+.17*sin(16*t+h*4)))
 return A.p.clone().addScaledVector(A.u,(d+e)*cos(t)).addScaledVector(A.v,(d+e)*sin(t)).addScaledVector(A.a,delta)
}
function collar(b,A,id){
 let u=0,v=0,ext=0
 // Three flat straps, wooden spacers and creeping aerial roots conceal parts of the sling.
 for(let j=0;j<42;j++){
 let a=j*tau/42,k=(j+1)*tau/42
 let x=ring(A,a,.056),y=ring(A,k,.056)
 if(j%2===0){
 let q=x.clone().lerp(y,.46)
 bar(b,q.clone().addScaledVector(A.a,-.43),q.clone().addScaledVector(A.a,.43),.112,0x906444)
 }
 for(let r of [-.188,.188])rope(b,ring(A,a,.139,r),ring(A,k,.139,r),.099,0x997345)
 if(j%4===0)iron(b,x.clone().addScaledVector(A.a,-.34),x.clone().addScaledVector(A.a,.34),.141,0x847346)
 if(j%7===1&&x.y>A.p.y-A.r*.57)garden(b,ring(A,a,.19,.49),rnd(.61,1.29),rnd(1.31,3.5))
 }
 for(let j=0;j<4;j++){
 let a=id*.645+j*1.78,pts=[]
 for(let k=0;k<10;k++){
 let t=k/9,ang=a+t*2+.2*sin(t*4.5)
 pts.push(ring(A,ang,-.16+.33*sin(PI*t),.35*cos(t*7+j)+2*t-1))
 }
 thread(b,pts,0xab9563,rnd(.075,.169),'bark',15)
 }
 return sign=>{
 let best=-Infinity,ang=0
 for(let i=0;i<96;i++){
 let a=i*tau/96,P=ring(A,a),k=sign*P.z-.32*P.y
 if(k>best){best=k;ang=a}
 }
 let eye=ring(A,ang,.215)
 let seat=ring(A,ang,.049)
 iron(b,seat,eye,.21,0x685535)
 b.orb(eye,[.162,.174,.16],copper,undefined,'bronze','blob')
 return eye
 }
}
function sling(b,a,d,r=.074){
 let v=d.clone().sub(a).normalize()
 rope(b,a,d,r,0xab8655)
 for(let j of [1,-1]){
 let q=(j===1?a:d).clone().addScaledVector(v,.36*j)
 wrap(b,q,v,r*1.48,.45,0x8a663b,6)
 iron(b,q.clone().addScaledVector(v,-.29),q.clone().addScaledVector(v,-.23),r*1.53)
 }
}
// Bring a large lateral offset back to a living secondary bough. A saddle
// sits on the actual swept surface, then a short double shoe reaches the
// suspension pin. A diagonal returns to the far shoulder of the parent.
function forkShoe(b,R,A,end,dir){
 let delta=end.clone().sub(A);delta.y=0
 let reach=delta.length(),u=delta.clone().normalize()
 let aside=V(-u.z,0,u.x)
 let pin=addDown(end,.268)
 let anchor=A.clone(),armBase=R.p.clone().lerp(A,.55)
 
 const long=reach>2.36
 function addDown(a,h){return a.clone().addScaledVector(up,-h)}
 if(long){
 let r=clamp(.108*reach+.314,.482,1.376)
 let gap=Math.min(1.091,.94*r+.228)
 let v=pin.clone().addScaledVector(u,-gap)
 v.y=A.y+.17+.48*r
 let s=R.p.clone().lerp(A,.36)
 let knee=A.clone().lerp(v,.357).addScaledVector(aside,.34*dir)
 knee.y=A.y+r*.16
 let turn=knee.clone().lerp(v,.68).addScaledVector(aside,-.17*dir)
 turn.y-=.236*r
 let tip=v.clone().addScaledVector(u,r*1.211).addScaledVector(up,r*1.36).addScaledVector(aside,-.61*dir*r)
 let wood=sweep(b,[[...s,r*1.323],[...A.clone().addScaledVector(up,.331*r),r],[...knee,r*.92],[...turn,.65*r],[...v,.52*r],[...tip,r*.114]],0x916345,'bark',13,25,{ridge:.229,tile:1.436})
 for(let n=0;n<6;n++){
 let vein=[]
 for(let i=0;i<=23;i++){
 let row=wood[i],phi=1.071*n+.13*i+.387*sin(i*.572+n)
 vein.push([...row.p.clone().addScaledVector(row.u,.968*row.r*cos(phi)).addScaledVector(row.v,.966*row.r*sin(phi)),row.r*(.123+.055*sin(i*.89+2.64*n))])
 }
 sweep(b,vein,n%2===1?0x715238:0x906744,'bark',5,21,{ridge:.18,tile:.88})
 }
 let socket=wood[20]
 let normal=socket.a
 for(let d of [-.148,.137])wrap(b,v.clone().addScaledVector(normal,d),normal,socket.r*1.191,.206,0xa47946,3)
 // The lower eye meets a root-grown saddle, with tapered hardwood pads.
 let best=1e5
 for(let k=0;k<48;k++){
 let point=ring(socket,k*tau/48,.028),r=point.distanceTo(pin)
 if(r<best){best=r;anchor=point}
 }
 armBase=v
 iron(b,v,anchor,.106,0x715333)
 let twig=tip.clone().addScaledVector(up,.612).addScaledVector(aside,.521)
 bar(b,tip,twig,.043,0x62452e)
 for(let k=0;k<3;k++){
 let pt=twig.clone().add(circle(.19,k*2.399,.052*k))
 b.put('card','spray',pt,[1.16,.934,1],0x7c9437,rot(.32*k,.893*k,.342))
 }
 }
 // Never extend a thin beam out to a whole house. The solid wood arm
 // terminates on the saddle. A compression strut meets its outer pin.
 let x=armBase.clone().lerp(anchor,.222)
 let cap=pin.clone().addScaledVector(up,.132)
 for(let s of lr){
 let tab=aside.clone().multiplyScalar(s*.116)
 bar(b,x.clone().add(tab),cap.clone().add(tab),.104,0x8d6444)
 }
 bar(b,anchor,pin,.132,0x7e5c3b)
 bar(b,addDown(x,-.459),pin,.082,0x99613b)
 iron(b,pos(pin,0,-.122,0),pos(cap,0,.193,0),.105)
 // Over-branch tension line, with a short cleat into the bearing.
 if(reach>1.264){
 let highest=R.p
 for(let j=0;j<48;j++){
 let pt=ring(R,tau*j/48,.138,dir*.187)
 if(pt.y>highest.y)highest=pt
 }
 rope(b,highest,cap,.043,0x735839)
 iron(b,highest,highest.clone().addScaledVector(R.a,-.374*dir),.141,0x886e46)
 }
 let axis=cap.clone().sub(x).normalize()
 wrap(b,cap.clone().lerp(x,.187),axis,.221,.361,0xa77842,5)
 return {pin,anchor:long?anchor:A,reach}
}
function bearing(b,p,w,d,R,t,suspension){
 let g=collar(b,R,p.x+.25*t)
 for(let z of lr){
 let A=g(z)
 let F=pos(p,t*(w*.5+.081),-.533,z*(d*(z>0?.496:.408)))
 const end=V(F.x,A.y,F.z)
 let shoe=A
 if(Math.hypot(A.z-end.z,A.x-end.x)>.042){
 let q=forkShoe(b,R,A,end,t)
 A=q.pin
 shoe=q.anchor
 }
 if(z>0)bar(b,F,pos(F,-t*.28,0,-d*.118),.149,0x63422e)
 sling(b,A,F)
 suspension.push({head:A,heel:F,shoe,collar:R.p})
 iron(b,F,pos(F,-t*.78,0,0),.146,0x8e713d)
 let s=pos(F,-t*.32,0,0)
 wrap(b,s,V(1,0,0),.188,.38,0xc5a66a,6)
 if(z<0){
 // Cross braces connect outside the rear gallery, directly to projecting heels.
 let k=pos(p,-t*w*.41,-.48,-d*.51)
 let eye=A.clone();eye.z=min(eye.z,p.z-d*.5-.18)
 bar(b,eye,A,.104,0x806238)
 rope(b,eye,k,.041)
 bar(b,k,pos(k,0,0,1.17),.121,0xa1744a)
 }
 if(z>0&&rnd()<.73)creeper(b,A,min(rnd(2.2,5.63),.74*A.distanceTo(F)),1.22,pick(moss))
 }
}
export function ladderX(id){
 return id===1?-1.874:id===7?.421:id===3?-.347:null
}
function basket(b,p,w,d,style,gate,reverse=false,hatch=null){
 // Exposed cantilever ribs and a curved woven belly below the planked floor.
 let half=w/2,deep=d/2
 const at=(x,y,z)=>pos(p,x,y,z)
 for(let s of lr){
 beam(b,at(0,-.503,s*d*.408),w+.24,.346,.304,0xa9713f)
 beam(b,at(s*(half-.64),-.638,0),.25,.293,d-.21,0x946337)
 }
 const count=Math.ceil(d/.21)
 let width=z=>half*(1-.098*(z/deep)**4)
 for(let i=0;i<count;i++){
 let z=d*((i+.5)/count-.5),a=width(z)-rnd(.002,.061)
 let gap=sin(i*1.72)*.41
 for(let t of lr){
 let q=at((t*a+gap)*.5,-.075+rnd(-.01,.01),z)
 beam(b,q,a-t*gap-.008,.15,d/count-.008,tone(0xd6ad7d,rnd(.79,1.13)))
 nail(b,at(t*(a-.22),.008,z),.024)
 }
 }
 for(let i=-3;i<=3;i++)beam(b,at((half-.77)*i/3,-.269,0),.161,.2,d+.022,0xad7649)
 let center=at(0,-1.56-style*.21,-.29)
 for(let i=0;i<15;i++){
 let a=i*tau/15,c=cos(a),s=sin(a),x=Math.sign(c)*abs(c)**.65*(half-.43),z=Math.sign(s)*abs(s)**.62*(deep-.39)
 let end=at(x,-.41,z)
 let M=at(x*.76,-1.21+.19*sin(a*5.2),z*.77)
 let origin=at(-x*.08,-1.71-style*.2,-.35)
 sweep(b,[[...origin,.135],[...center.clone().lerp(M,.44).addScaledVector(up,-.092),.146],[...M,.104],[...end,.098]],0xb69269,'bark',7,11,{tile:.81,ridge:.2})
 if(i%3===2)creeper(b,M,rnd(.75,4.55),rnd(.64,.97),pick(moss))
 }
 for(let i=0;i<5;i++){
 let r=.3+.135*i,h=mix(1.53+style*.21,.81,i/4)
 let q=[]
 for(let j=0;j<=28;j++){
 let a=tau*j/28,dx=cos(a),dz=sin(a)
 q.push(at(half*r*Math.sign(dx)*abs(dx)**.69,-h+.07*sin(7*a+i),deep*r*Math.sign(dz)*abs(dz)**.69-.26))
 }
 thread(b,q,0xb79662,.082-i*.005,'bark',40)
 }
 for(let s of lr){
 for(let l of lr){
 let k=at(l*(half-.54),-.29,s*(deep-.25)),m=at(.63*l*half,-.89,s*deep*.99)
 thread(b,[k,m,at(.17*l*half,-1.06,s*deep*.76),at(0,-1.45,s*.35)],0xba8451,.113,'bark',16)
 }
 }
 for(let j=0;j<10;j++){
 let v=at(rnd(-.89,.89)*half,-.28,pick(lr)*(deep-.06))
 creeper(b,v,rnd(.61,3.45),rnd(.57,1.09),pick(moss))
 }
 if(style%2===1){
 let q=pos(center,0,-1.22,0)
 rope(b,center,q,.022);lamp(b,q,.43)
 }
 // Weathered rails. Leave matching open side bays for the bridge ends.
 let x=half*.91,z=deep*.99
 for(let s of lr){
 let k=Math.ceil(w/1.25)
 for(let i=0;i<=k;i++){
 let p0=at(mix(-x,x,i/k),0,z*s)
 if((s>0?gate:reverse)&&abs(p0.x-p.x)<.878)continue
 if(s<0&&hatch!=null&&abs(p0.x-p.x-hatch)<.573)continue
 bar(b,p0,pos(p0,0,1.045,0),.064,0xa47749)
 wrap(b,pos(p0,0,.83,0),up,.078,.138,0xd6b87d,3)
 if(i===0||i===k)iron(b,pos(p0,0,1.01,0),pos(p0,0,1.13,0),.085,0xb79049)
 }
 for(let h of [.118,.44,.93]){
 let a=at(-x,h,z*s),d=at(x,h,z*s)
 if(s<0&&hatch!=null){
 const lo=hatch-.446,hi=hatch+.446
 const span=(a,x)=>{
 if(x-a<.071)return
 let A=at(a,h,-z),B=at(x,h,-z)
 if(h===.44)cable(b,A,B,.029,.046,0x73533b,6)
 else bar(b,A,B,.06,0x825937)
 }
 span(-x,lo)
 if(reverse){span(hi,-.89);span(.89,x)}
 else span(hi,x)
 if(h===.118){
 for(let t of reverse?[lo,hi,-.89,.89]:[lo,hi]){
 let u=at(t,0,-z)
 bar(b,u,at(t,1.102,-z),.065,0x9b633d)
 wrap(b,at(t,.851,-z),up,.078,.164,0xbd905f,3)
 }
 // Chain across the top of the ladder. A pin on the port side opens it.
 cable(b,at(lo,.89,-z),at(hi,.89,-z),.023,.205,0xa88958,10)
 iron(b,at(lo,.859,-z),at(lo,.947,-z),.085)
 }
 }
 else if(s>0?gate:reverse){
 for(let sign of lr){
 let v=at(.89*sign,h,z*s),end=at(sign*x,h,z*s)
 if(h===.118)bar(b,at(.89*sign,0,z*s),at(.89*sign,1.04,z*s),.071)
 if(h===.44)cable(b,v,end,.032,.047,0x7b6442,6)
 else bar(b,v,end,.068,0xb1814a)
 }
 }
 else if(h===.44)cable(b,a,d,.032,.079,0x7b6442,14)
 else beam(b,at(0,h,z*s),x*2+.35,.103,.127,0xb1814a)
 }
 bar(b,at(half*.985*s,0,.52),at(half*.985*s,1.02,.52),.067)
 for(let h of [.32,.94])bar(b,at(x*s,h,-z),at(half*.985*s,h,.52),.044)
 let a=at(s*(x-.22),-.022,z-.12)
 garden(b,a,rnd(.51,1.13),rnd(1.51,4.66))
 for(let j=0;j<4;j++){
 let q=at(rnd(-.76,.76)*x,-.042,s*(z+.09))
 if(s>0&&gate&&abs(q.x-p.x)<1.06||s<0&&reverse&&abs(q.x-p.x)<1.06||s<0&&hatch!=null&&abs(q.x-p.x-hatch)<.92)continue
 if(j<2)garden(b,q,rnd(.58,.83),rnd(.87,2.89))
 else creeper(b,q,rnd(1.56,3.38),.71,0x5b7826)
 }
 }
}
// Roof pitches are built as curved surfaces. A short cap and a second layer
// below the valley line leave a thick, legible edge when seen from the river.
export function oldRoof(b,p,w,d,h,kind=0,toneBase=0x78827b){
 let a=w*.5,l=d*.5
 let cap=min(a*.62,max(.1,a-l*(kind===1?.38:kind===2?.98:.74)))
 let eave=kind===2?.39:kind===1?.17:.28
 let material=b.surf('tile')
 for(let s of lr){
 let calc=(t,k)=>h*(.91*(1-t)**1.81+.09*(1-t)+eave*(abs(k)**3.8)*t**2.53)-.086*sin(PI*t)+.047*sin(2.71*k+t)*t+(kind===4?1.013*Math.exp(-abs(k)*11.1)*t*t:0)
 let angle=(k,t,end=false)=>pos(p,end?s*mix(cap,a,t):k*mix(cap,a,t),calc(t,k),end?k*l*t:s*l*t)
 for(let end of [true,false]){
 let steps=Math.ceil((end?d:w)/.218),rows=14
 const at=(u,t)=>angle(u*2-1,t,end)
 material.grid(steps,rows,(u,t,i,j)=>{
 let q=at(u,h<1.2?.7+.3*t:t)
 let k=i%3===0?1.075:.936
 let oc=.73+.23*t+.17*ns(q.x*1.42,q.z*.87)
 material.add(q,tone(toneBase,k*oc),(end?q.z:q.x)/2.42,(end?q.x:q.z)*s/2.84+.19*t-.47*(q.y-p.y))
 },end?s===1:s===-1)
 let soffit=b.surf('timber')
 soffit.grid(steps,10,(u,t)=>{
 let q=at(u,h<1.2?.7+.3*t:t);q.y-=.152
 soffit.add(q,0xa97747,q.x*.68,q.z*.69)
 },end?s===-1:s===1)
 let edge=[]
 for(let i=0;i<=steps;i++){
 let u=i/steps,E=at(u,1)
 edge.push(E)
 if(i%3===0){
 let J=at(u,.61)
 let A=E.clone().addScaledVector(up,-.21)
 strut(b,J.clone().addScaledVector(up,-.23),A,.109,0xb17d4b)
 nail(b,A,.073)
 }
 if(i%2===0){
 let q=at(u,.995),v=at(u,.925);q.y+=.035;v.y+=.035
 iron(b,q,v,.063,tone(toneBase,.89))
 b.orb(q,.058,0x907442,undefined,'bronze','blob')
 }
 if(i%2===0&&rnd()<(kind===4?.32:.37)){
 let q=at(u,rnd(.82,1));q.y+=.012
 garden(b,q,rnd(.28,.66),rnd()<.35?rnd(.66,1.71):0)
 }
 }
 thread(b,edge.map(t=>t.clone().addScaledVector(up,-.107)),0x9e5537,.121,'timber',steps*2)
 thread(b,edge,0x9b813e,.046,'bronze',steps*2)
 }
 for(let k of lr){
 let path=[]
 for(let i=0;i<11;i++){
 let t=i/10
 path.push([...pos(p,k*mix(cap,a,t),calc(t,k)+.124,s*l*t),.148-.051*t])
 }
 let E=V(...path.at(-1))
 path.push([...pos(E,k*.22,.19,s*.17),.104],[...pos(E,k*.35,.479,s*.31),.071],[...pos(E,k*.36,.75,s*.34),.009])
 sweep(b,path,0xa47742,'bronze',8,22)
 let hook=pos(E,0,-.62,0)
 rope(b,E,hook,.016)
 if((s*k+kind)%3===0)lamp(b,hook,.36)
 else{
 iron(b,pos(hook,0,.071,0),pos(hook,0,-.038,0),.076,0xa48a54)
 for(let i=-1;i<=1;i++){
 let M=pos(hook,i*.044,-.16+.035*(i-1),0)
 bar(b,pos(hook,i*.04,0,0),M,.013,0x9a8455)
 }
 }
 }
 }
 let top=pos(p,0,h+.059,0)
 iron(b,pos(top,-cap,0,0),pos(top,cap,0,0),.194,0x81724b)
 for(let k of lr){
 let a=pos(top,k*cap,0,0)
 let pts=[pos(a,-k*.6,0,0),a,pos(a,.29*k,.18,0),pos(a,.31*k,.393,0),pos(a,.28*k,.48,0)]
 thread(b,pts,0xc49045,.064,'bronze',14)
 if(kind===2||cap<.66)iron(b,a,pos(a,0,.69,0),.061)
 }
}
function cloth(b,a,d,c,h=.76,width=1){
 let g=b.surf('silk'),n=9
 g.grid(n,8,(u,t)=>{
 let q=a.clone().lerp(d,u)
 let fold=sin(u*18.85+t*.9)+.46*cos(u*34.-t*.6)
 q.y-=h*t+.06*sin(PI*u)+.055*abs(cos(3*PI*u))*t
 let billow=fold*.032*width+t*t*(.12+.06*sin(u*4))
 let l=max(.001,Math.hypot(d.x-a.x,d.z-a.z))
 q.z+=billow*abs(d.x-a.x)/l
 q.x-=billow*(d.z-a.z)/l
 g.add(q,tone(t>.77&&t<.9?0xe3be83:c,.81+.15*fold),u,t)
 })
}
export function banner(b,a,d,sag,n=12){
 let q=a
 for(let i=1;i<=n;i++){
 let t=i/n,v=a.clone().lerp(d,t).addScaledVector(up,-sag*4*t*(1-t))
 rope(b,q,v,.016)
 if(i%7!==0){
 const large=n>32
 let m=q.clone().lerp(v,.11),end=q.clone().lerp(v,rnd(large?.297:.57,large?.561:.97))
 cloth(b,m,end,pick(large?[0xbd2d24,0xda4946,0xc64d83,0x98a753,0xd6a050,0xd9902b,0x9c3051,0xdad9b4,0x5652a8]:fabrics),rnd(large?.65:.42,large?1.49:1.18),rnd(.65,1.07))
 }
 q=v
 }
}
function face(b,p,w,d,style,second,local=null){
 let height=storey
 const wall=pick([0x97452d,0x985c43,0xb38e6a,0x894227,0x8d5336,0x795742,0x70412a])
 const n=(w>4.75?5:3),g=w/n
 const ceiling=pos(p,0,height-.135,0)
 beam(b,ceiling,w+.48,.204,d+.46,0x9d754a)
 beam(b,p,w+.22,.139,d+.21,0xbb9b6d)
 const at=(x,y,z)=>pos(p,x,y,z)
 for(let s of lr){
 let c=at(s*w/2,1.46,0)
 b.box(c,[.145,2.92,d],wall,undefined,'panel')
 for(let i of [-1,0,1]){
 let x=s*(w/2+.094),z=i*d/2
 bar(b,at(x,.036,z),at(x,2.84,z),.115,0xa3532c)
 for(let k of [.122,2.376])iron(b,at(x,k,z),at(x,k+.11,z),.139,0x90814b)
 strut(b,at(x,2.22,z),at(x+s*.63,2.82,z),.143,0x864426)
 }
 for(let k of [.14,.78,2.42,2.74])beam(b,at(s*(w/2+.111),k,0),.139,.128,d+.36)
 for(let j=-2;j<=2;j++)beam(b,at(s*(w/2+.186),1.5,j*d*.122),.075,1.97,.071,0xaf7547)
 for(let j of lr){
 strut(b,at(s*(w/2+.16),.74,0),at(s*(w/2+.16),2.35,j*(d/2)),.113,0x72361f)
 }
 let z=s*d/2
 for(let k of [.078,2.38,2.76])beam(b,at(0,k,z),w+.45,k<1?.22:.18,.224,0x9a5d3c)
 for(let j=0;j<=n;j++){
 let x=j*g-w/2
 let q=at(x,0,z+.16*s)
 bar(b,q,pos(q,0,2.91,0),.086,0xa25232)
 for(let h of [.26,2.416])iron(b,pos(q,0,h,0),pos(q,0,h+.085,0),.113,0xb38656)
 strut(b,pos(q,0,2.29,0),pos(q,0,2.92,s*.62),.117,0x93402c)
 for(let t of lr){
 strut(b,pos(q,0,2.41,0),pos(q,t*.34,2.81,s*.27),.103,0xa3693d)
 }
 }
 for(let i=0;i<n;i++){
 let u=i*g-w/2,center=u+g*.5
 let door=i===floor(n/2)&&s>0&&!second
 if(door){
 let dx=min(.52,g*.49)
 for(let side of lr){
 let q=at(center+side*(dx-.029),1.187,z+.03)
 let angle=side*-1.317
 let mid=pos(q,-side*.47*dx*cos(angle),0,-.47*dx*sin(1.317))
 beam(b,mid,.966*dx,2.219,.09,0xb3713a,angle)
 for(let y of [-.79,.63]){
 beam(b,pos(mid,0,y,0),dx,.088,.117,0x7a4a29,angle)
 }
 iron(b,pos(q,0,-1.01,0),pos(q,0,.99,0),.047)
 }
 let left=at(-g*.51,2.44,z+.21),right=at(g*.51,2.44,z+.21)
 bar(b,left,right,.035)
 for(let t of [0,.5])cloth(b,left.clone().lerp(right,t+.017),left.clone().lerp(right,t+.487),pick([0x81393b,0xae4228,0x346866]),rnd(.42,.65),.5)
 }else{
 // Translucent oiled paper set between dark wood muntins.
 let glow=pick([0xe79546,0xf0ad5c,0xad5029,0x975431,0x773f28])
 b.box(at(center,.464,z),[g,.85,.132],wall,undefined,'panel')
 b.box(at(center,2.64,z),[g,.47,.122],wall,undefined,'timber')
 b.box(at(center,1.567,z),[g-.091,1.495,.047],glow,undefined,'paper')
 for(let h of [.86,1.096,2.03,2.346])beam(b,at(center,h,z+.076*s),g,.058,.077,0x633b26)
 for(let k=0;k<=4;k++){
 let dx=u+g*k/4
 beam(b,at(dx,1.58,z+.047*s),k===0?.09:.037,1.63,.067,0x834829)
 if(k===0||k===4)continue
 for(let e of lr)strut(b,at(dx,2.02,z+.084*s),at(dx+g*.126*e,2.18,z+.084*s),.027,0xc7884e)
 }
 if(style%2===1&&i%2){
 for(let j=0;j<7;j++){
 let v=at(center,2.28-j*.075,z+.126*s)
 beam(b,v,g-.136,.062,.029,0x91724a)
 }
 }
 }
 }
 if(style===1||second){
 beam(b,at(0,2.882,z+s*.637),w+.78,.146,.181,0xad633d)
 for(let i=-1;i<=1;i++){
 if(!second&&i===0&&(s===1||style===1))continue
 let dx=i*(w*.46)
 let q=at(dx,.084,z+s*.646)
 bar(b,q,pos(q,0,2.88,0),.085,0x883b24)
 }
 }
 }
 let center=local!==null?at(.18,2.356,-d*.186):at(0,2.093,.16)
 rope(b,center,pos(center,0,.77,0),.019)
 lamp(b,center,.56)
 // Shallow interior with a lit worktable, benches, rear cupboards and small vessels.
 const tableW=min(1.67,w*.55),zT=-d*.186
 beam(b,at(.18,.72,zT),tableW,.112,.62,0xaf7740)
 for(let k of lr){
 let leg=.18+k*(tableW*.5-.091)
 for(let s of lr){
 let support=at(leg,.377,zT+s*.227)
 beam(b,support,.084,.637,.084,0x8e542e)
 if(local!==null){
 for(let h of [-.241,-.189,.109,.191])b.box(pos(support,0,h,0),[.095,.016,.095],0xba8249,undefined,'bronze')
 bar(b,pos(support,0,.005,0),pos(support,-k*.304,.292,0),.031,0x8d5126)
 }
 }
 beam(b,at(leg,.586,zT),.07,.112,.533,0x744125)
 beam(b,at(.18,.629,zT+.232*k),tableW-.139,.089,.058,0x72431b)
 if(local!==null){
 beam(b,at(.18,.701,zT+.313*k),tableW-.014,.021,.008,0x83442c)
 beam(b,at(.18,.137,zT+.232*k),tableW-.132,.041,.045,0x774326)
 }
 let seat=at(.18+k*(tableW*.5+.297),.375,zT+.094*k)
 beam(b,seat,.418,.074,.477,0xb27641)
 for(let t of lr)for(let u of lr)bar(b,pos(seat,.137*u,0,.167*t),pos(seat,.157*u,-.314,.19*t),.038,0x945c34)
 if(local!==null)for(let t of lr)beam(b,pos(seat,0,-.164,.171*t),.312,.041,.033,0x6c3625)
 if(local===null){
 let q=at(k*.35,.85,-d*.164)
 b.orb(q,[.115,.079,.115],0x648688,undefined,'bronze','ball')
 }
 }
 let cupboard=at(w*.217,.56,-d*.5+.29)
 beam(b,cupboard,w*.39,1.12,.48,0xa66e3a)
 for(let j=0;j<4;j++){
 let q=pos(cupboard,0,j*.24-.36,.271)
 beam(b,q,w*.36,.211,.066,0xc38a53)
 nail(b,pos(q,0,0,.061))
 }
 if(local!==null)fireside(b,p,w,d,local)
}
export function vessel(b,p,h,r,color,crate=false){
 let profile=crate?[[0,.84],[.08,.93],[.28,1],[.76,.97],[.94,.88],[1,.84]]:[[0,.71],[.11,.8],[.48,1],[.73,.94],[.88,.51],[.98,.56],[1,.63]]
 let g=b.surf(crate?'timber':'ceramic')
 g.grid(14,profile.length-1,(u,v,i,j)=>{
 let [y,w]=profile[j]
 g.add(p.clone().add(circle(w*r,tau*u,y*h)),tone(color,.84+y*.22),u*2,v)
 })
 for(let y of crate?[.18,.8]:[.71,.83]){
 let radius=(crate?.991:y===.71?.95:.69)*r
 b.put('disc',crate?'bronze':'ceramic',pos(p,0,y*h,0),[radius,.037*h,radius],crate?0x817856:0xbc9352)
 }
 b.put('disc','solid',pos(p,0,h*.962,0),[r*.61,.015,r*.61],0x3f3325)
}
function storage(b,p,s,r=.38){
 let q=pos(p,0,r*.53,0)
 beam(b,q,r*2,r,r*1.46,0xb8814f)
 for(let i of lr)for(let j of lr){
 beam(b,pos(q,i*r*.841,j*r*.4,0),r*.16,r*.34,r*1.6,0xd1a469)
 beam(b,pos(q,i*r*.96,0,j*r*.656),r*.18,r*1.11,r*.19,0x845834)
 }
 for(let i of lr)beam(b,pos(q,0,0,i*r*.72),r*2,.084,r*.11,0x935b39)
 if(s)for(let j=0;j<13;j++){
 let q=p.clone().add(circle(r*.59*Math.sqrt(j/13),j*2.4,r*1.04))
 b.orb(q,r*.164,pick([0xf3952c,0xce5337,0xe8a235,0xfbbb3d]),undefined,'ceramic','blob')
 }
}
function cottage(b,p,w,d,id,tall,yaw=0){
 let style=id%4
 let ww=w*(style===2?.534:style===3?.512:.598),dd=d*(style===3?.42:.509)
 let base=pos(p,style===1?-.127:style===2?.166:0,.031,style===1&&yaw!==0?-.042*d:-.095*d)
 let setBearing=b.frame(base,yaw)
 let tint=[0x879080,0x647878,0x90745b,0x5f7580][style]
 let levels=tall?2:1
 for(let i=0;i<levels;i++){
 let a=pos(base,0,storey*i,0)
 let W=ww-i*.31,D=dd-i*.22
 face(b,a,W,D,style,i,yaw?id:null)
 oldRoof(b,pos(a,0,storey,0),W+1.79,D+1.53,i===levels-1?(style===2?2.48:style===1?1.43:1.96):1.19,style,tint)
 for(let s of lr){
 let pt=pos(a,s*(W*.5+.06),2.09,D*.5+.49)
 rope(b,pt,pos(pt,0,.863,0),.019)
 lamp(b,pt,rnd(.31,.61))
 if(s<0||style>1){
 let tray=pos(a,s*(W*.31),.832,D*.5+.24)
 beam(b,tray,W*.22,.131,.408)
 for(let j=0;j<3;j++){
 let q=pos(tray,(j-1)*W*.069,.073,0)
 vessel(b,q,.19,.119,pick([0xb58052,0xd1bc7a,0x8f5b38,0x3d8878]))
 if(j===1)flowers(b,pos(q,0,.16,0),.379,0xffbb93)
 else broad(b,pos(q,0,.14,0),.291,1,8)
 }
 }
 }
 }
 const J=setBearing()
 let z=d*.443
 // Each platform has a purpose, and wear, tied bundles and plants follow its use.
 if(style===0||style===1){
 let A=pos(p,-w*.44,2.121,z-.11),B=pos(p,-w*.436,2.21,-d*.382)
 if(yaw&&id===1){
 A=pos(p,-w*.503,2.174,-d*.386);B=pos(p,-w*.5,2.2,d*.092)
 for(let x of [A,B]){
 bar(b,pos(x,.086*w,-2.44,0),pos(x,0,-2.216,0),.083)
 bar(b,pos(x,.086*w,-2.44,0),pos(x,0,-1.316,0),.053)
 }
 }
 for(let q of [A,B])bar(b,pos(q,0,-2.26,0),q,.051)
 let prev=A
 for(let j=0;j<6;j++){
 let next=A.clone().lerp(B,(j+1)/6).addScaledVector(up,-.43*sin((j+1)*PI/6))
 rope(b,prev,next,.018)
 if(j!==2)cloth(b,prev.clone().lerp(next,.09),prev.clone().lerp(next,.9),pick(fabrics),rnd(.51,1.41),1.13)
 prev=next
 }
 }
 if(style===0||style===3){
 let l=pos(p,-.39*w,.012,1.041)
 vessel(b,l,.77,.391,0xae8452,true)
 vessel(b,pos(l,.54,0,.45),.48,.237,0x7b816e)
 storage(b,pos(p,.376*w,.03,-.557),true,.343)
 storage(b,pos(p,.324*w,.043,1.292),true,.287)
 }else{
 let q=pos(p,.274*w,.033,z-.31)
 vessel(b,q,.416,.226,0x8d977e)
 broad(b,pos(q,0,.31,0),.728,0,5)
 let v=pos(p,-.319*w,.028,z-(style===1&&yaw!==0?.867:.263))
 storage(b,v,true,.32)
 storage(b,pos(v,.78,0,-.157),style===2,.31)
 }
 if(style!==3){
 let q=pos(p,ww*.231,levels*storey+1.31,-dd*.442)
 if(J)q.applyMatrix4(J)
 b.put('pole','ceramic',q,[.21,2.31,.21],0x786252)
 iron(b,pos(q,0,.827,0),pos(q,0,.94,0),.24,patina)
 let top=pos(q,0,1.13,0)
 hearths.push(top)
 }
 let win=pos(base,-.24,1.57,dd*.51+.2)
 if(J)win.applyMatrix4(J)
 b.glow(win,3.72,0xff913e,.45)
}
function pulley(b,p,h){
 let A=pos(p,.109,1.77,-.41),q=pos(p,.107,2.607,.763)
 bar(b,p,q,.1,0x846036)
 bar(b,A,q,.082,0x81533b)
 bar(b,A,pos(p,0,0,-.83),.087)
 let end=pos(q,0,-h,0)
 rope(b,q,end,.024)
 b.put('disc','bronze',q,[.157,.102,.157],0xa18a52,rot(0,0,1.571))
 let basket=pos(end,0,-.816,0)
 vessel(b,basket,.5,.319,0xc99956,true)
 for(let k of lr)rope(b,end,pos(basket,k*.32,.39,0),.019)
}
// Open-sided relays keep the path between full residences unobstructed.
// Split bamboo awnings are stitched to radial purlins. Some booths have an
// enclosed rear counter, others only a bench for the crossing keeper.
function relay(b,p,w,d,id){
 const closed=id===2||id===4||id===5||id===9
 const q=(x,y,z)=>pos(p,x,y,z-d*.098)
 const n=id===6||id===10?6:8,phase=PI/n
 const height=closed?3:2.617
 const roofHeight=height+(id===4||id===6?.921:id===2?1.188:1.523)
 const W=w*.341,D=d*.271
 const post=(j,h=0,r=1)=>q(sin(j*tau/n+phase)*W*r,h,cos(j*tau/n+phase)*D*r)
 for(let j=0;j<n;j++){
 let foot=post(j),top=post(j,height)
 let leg=post(j+1),head=post(j+1,height)
 bar(b,foot,top,.089,0x88442b)
 for(let h of [.14,.28,height-.447,height-.263]){
 iron(b,post(j,h),post(j,h+.054),.111,0x8f683c)
 }
 for(let y of [height-.374,height-.137,height]){
 bar(b,post(j,y),post(j+1,y),.083,y===height?0xa76e3b:0x663726)
 }
 for(let k of lr)strut(b,post(j,height-.744),post(j+Math.sign(k),height).lerp(top,.59),.116,red)
 let mid=foot.clone().lerp(leg,.5),span=foot.distanceTo(leg),a=Math.atan2(foot.z-leg.z,leg.x-foot.x)
 if(mid.z<p.z-.17&&closed){
 b.box(pos(mid,1e-4,1.438,0),[span,2.834,.109],0x7f3925,rot(0,a),'panel')
 let out=mid.clone().sub(q(0,0,0)).normalize()
 for(let s of lr){
 let center=mid.clone().addScaledVector(out,s*.081)
 b.box(pos(center,0,1.473,0),[span-.149,1.251,.051],id===9?0xce4433:0xc37133,rot(0,a),'paper')
 for(let k=1;k<=4;k++){
 let f=foot.clone().lerp(leg,k/5).addScaledVector(out,s*.13)
 bar(b,pos(f,0,.8,0),pos(f,0,2.174,0),.023,0x582b22)
 }
 }
 }
 if(j%3===0&&id!==4){
 let c=post(j,height-.888,1.134)
 rope(b,c,post(j,height,1.108),.016)
 lamp(b,c,.274)
 }
 }
 const surf=b.surf('tile'),soffit=b.surf('timber')
 const point=(j,t,k=1)=>{
 let a=j*tau/n+phase
 let x=sin(a),z=cos(a)
 let r=1-.069*(1-cos(tau*j))
 let h=height+(roofHeight-height)*(1.-t)**1.941+.396*t**4*(.5+.5*cos(j*tau))+.08*sin(a*3.04)
 return q(x*(t*(w*.55+.046)+.057)*r*k,h,z*(t*d*.499+.057)*r*k)
 }
 const tiles=[0x545641,0x634431,0x5a604e,0x46504a]
 const N=n*7
 for(let m of [surf,soffit])m.grid(N,9,(u,v)=>{
 let v0=point(u*n,v)
 if(m===soffit)v0.y-=.189
 m.add(v0,m===surf?tone(tiles[id%4],.78+.163*ns(v0.x,v0.z)):0x844626,v0.x*.48,v0.z*.49)
 },m===surf)
 for(let j=0;j<N;j++){
 let t=j*n/N,a=point(t,1),d1=point(t+n/N,1)
 bar(b,a,d1,.081,0x5b3827)
 if(j%7===0){
 let path=[]
 for(let k=0;k<=10;k++)path.push([...pos(point(t,k/10),0,.071,0),.083])
 let e=point(t,1,1.112);e.y+=.198
 path.push([...e,.019])
 sweep(b,path,0x958458,'bronze',6,12)
 }else if(j%2===0){
 bar(b,pos(a,0,-.146,0),pos(point(t,.356),0,-.142,0),.068,0x8f582e)
 if(rnd()<.25)garden(b,point(t,.94),.354,0)
 }
 }
 let tip=q(0,roofHeight,0)
 b.put('disc','bronze',tip,[.244,.187,.244],0x855b32)
 b.orb(pos(tip,0,.174,0),[.137,.211,.137],0xb16a30,undefined,'bronze')
 if(id===4||id===9||id===6){
 b.put('disc','timber',q(0,.783,-.019),[.617,.122,.617],0xb07949)
 b.put('disc','timber',q(0,.393,-.019),[.18,.737,.18],0x865129)
 for(let k=0;k<5;k++){
 let p=q(.431*sin(k*2.4),.863,.318*cos(k*2.4))
 vessel(b,p,rnd(.197,.276),.136,pick([0xae9369,0x8bb8a8,0xb86a54,0xb99465]))
 }
 }else{
 let a=q(0,.36,-.549)
 beam(b,a,w*.349,.093,.41,0x855036)
 for(let s of lr)bar(b,pos(a,s*w*.146,-.389,0),pos(a,s*w*.146,0,0),.067)
 }
 let light=q(0,1.982,.03)
 rope(b,light,tip,.021);lamp(b,light,id===9?.552:.388)
 if(id===5||id===6||id===2){
 for(let k=0;k<2;k++)vessel(b,q(W*.84,.031,(k-.44)*.447),.439,.21,0xa77742,true)
 }
}
export function residence(b,rings,index,y,w,d,id,tall=false,seat=null,register=true){
 let R=rings[index],p=seat||V(R.p.x,y,R.p.z),suspension=[]
 basket(b,p,w,d,id%4,[0,2,5,9].includes(id),!!seat&&[1,10].includes(id),seat?ladderX(id):null)
 if(seat&&![1,3,7].includes(id))relay(b,p,w,d,id)
 else cottage(b,p,w,d,id,tall,!seat?0:id===7?-.263:id===3?.152:.213)
 for(let s of lr){
 if(seat&&id===5&&s<0){
 for(let z of lr){
 let v=pos(p,s*w*.43,-.36,z*d*.387)
 let stop=pos(v,-3.141,-3.623,-.196)
 bar(b,v,stop,.238,0x835135)
 bar(b,v,pos(v,-3.423,.15,-.259),.189,0x895231)
 bar(b,stop,pos(v,.997,-.11,0),.171,0x79573b)
 suspension.push({heel:v,head:stop,braced:true,shoe:stop,collar:stop})
 }
 continue
 }
 let j=index,k=Math.sign(rings[index+1].p.x-p.x)*s
 while(j>2&&j<rings.length-2&&(rings[j].p.x-p.x)*s<w*.493)j+=k
 bearing(b,p,w,d,rings[j],s,suspension)
 }
 if(seat){
 for(let j=0;j<12;j++){
 let s=pick(lr),x=rnd(-.37,.37)*w
 let a=pos(p,x,-.446,s*d*.421)
 let len=rnd(.69,6.318)
 let path=[]
 for(let k=0;k<=6;k++){
 let t=k/6
 path.push(pos(a,.156*sin(t*6.13+j),-len*t,.148*cos(4.73*t+j)))
 }
 thread(b,path,0x756244,rnd(.025,.057),'bark',7)
 if(j%5===1)creeper(b,a,len*.92,.758,pick(moss))
 }
 }
 if(!seat&&(id===1||id===4||id===7))pulley(b,pos(p,w*.4,.05,d*.482),id===1?6.75:4.73)
 let q={p,id,w,d,y,suspension,offset:Math.min(d*(id===4||id===2||id===9?.221:.282),2.33),tall}
 if(register)homes.push(q)
 return q
}
export function footway(b,A,D,w=1.51,drop=.52){
 let flat=V(D.x-A.x,0,D.z-A.z),dx=flat.length(),cross=flat.clone().cross(up).normalize()
 let a=Math.atan2(flat.x,flat.z),dy=D.y-A.y
 let n=Math.ceil(max(dx/.268,abs(dy)/.193))
 let deflect=clamp(drop,.039,dx*.11)
 const Q=(u,v,h)=>A.clone().lerp(D,u).addScaledVector(up,h-deflect*4*u*(1-u)).addScaledVector(cross,w*.5*v)
 let nst=Math.ceil(dx/1.23)
 let steps=abs(dy)/dx>.26
 for(let j=0;j<n;j++){
 let t=(j+.5)/n,pt=Q(t,0,-.062)
 let pitch=steps?0:-Math.atan2(dy-4*deflect*(1-t*2),dx)
 b.box(pt,[w+rnd(.014,.109),steps?.182:.126,dx/n/Math.cos(pitch)*(steps?1.07:.953)],tone(0x997752,rnd(.66,1.07)),rot(pitch,a,rnd(-.016,.016)),'timber')
 for(let s of lr)nail(b,Q(t,s*.81,.006),.019)
 if(!steps)b.box(Q(t,0,-.132),[w*.942,.039,dx/n/Math.cos(pitch)*1.031],0x70442b,rot(pitch,a),'timber')
 }
 for(let s of lr){
 for(let j=0;j<nst;j++){
 let u=j/nst,v=(j+1)/nst
 let post=Q(u,s,0)
 bar(b,Q(u,s,-.27),Q(u,s,1.084),.039,0x8b6746)
 for(let h of [-.161,.37,.94]){
 let m=h<0?.078:h<.5?.024:.043
 let l=Q(u,s,h),r=Q(v,s,h)
 if(h>0)cable(b,l,r,m,h<.5?.125:.052,0x72583c,4)
 else rope(b,l,r,m)
 }
 wrap(b,Q(u,s,.94),up,.056,.133,0x98784d,3)
 if(j%5===3&&dx>3.9)lamp(b,Q(u,s,1.219),.31)
 if(j%3===0&&rnd()<.78)creeper(b,Q(u,s,-.062),rnd(.52,2.64),.736,pick(moss))
 }
 bar(b,Q(1,s,-.17),Q(1,s,1.09),.066,0x9c693f)
 }
 if(dx>.54)walkways.push({A,D,dx,dy,Q,ang:a})
}

