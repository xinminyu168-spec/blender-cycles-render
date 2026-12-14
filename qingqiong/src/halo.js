// The two scaffold limbs thicken into a continuous living hoop. Its near edge
// passes high above the trail. The far edge runs lower behind the sanctuary.
// Use a genuinely periodic centreline and a periodic cross section: no end caps.
import {isolated,T,V,up,abs,cos,sin,ns,srand,rnd,pick,PI,tau,mix,min,max,clamp,ss,rot,hash,tone,blend,circle,sweep} from './mesh.js'
import {plume,fern,broad,sapling} from './leaf.js'
import {creeper,garden,banner} from './dwell.js'
import {lamp} from './city.js'
const moss=[0x6d872b,0x749143,0x608336,0x5f7736,0x96a54b,0x4e5930]
const timber=[0x886143,0x855a39,0x876549,0x674831,0x8d7851]
const nodes=[
 [0,69.56,84.47,4.91],[-17.47,68.18,83.13,4.579],[-34.1,65.35,77.24,4.731],[-46.33,62.99,68.103,4.72],
 [-60.78,61.29,55.606,5.903],[-68.74,58.14,38.34,6.591],[-71.43,56.421,21.31,6.167],[-71.28,56.62,7.31,6.971],
 [-69.662,57.698,-9.847,6.36],[-63.89,56.13,-25.181,5.22],[-54.76,54.84,-38.511,5.74],[-43.36,52.21,-50.43,4.547],
 [-26.37,51.12,-57.94,4.711],[-14.93,48.76,-60.34,4.49],[1.55,48.982,-61.19,4.618],[18.281,50.673,-57.674,4.247],
 [34.88,51.76,-52.43,4.722],[50.08,54.91,-41.51,5.924],[61.81,57.21,-27.875,5.463],[67.77,57.26,-12.611,5.77],
 [70.67,57.302,3.274,6.61],[69.124,57.08,15.198,6.773],[65.953,58.641,29.66,6.2],[61.33,60.47,45.468,5.588],
 [54.72,61.860,57.47,5.404],[44.55,64.17,69.11,4.601],[31.33,66.948,79.713,4.377],[17.214,69.112,83.641,4.188]
]
const axis=new T.CatmullRomCurve3(nodes.map(([x,y,z])=>V(x,y,z)),true)
export function rim(t){
 t=t-Math.floor(t)
 let f=t*nodes.length,i=Math.floor(f)
 let p=axis.getPoint(t),d=axis.getTangent(t)
 let r=mix(nodes[i][3],nodes[(i+1)%nodes.length][3],ss(0,1,f-i))
 let a=tau*t
 r*=1+.022*sin(a*24)+.017*cos(a*16.0)+.011*sin(a*89)
 let v=V().crossVectors(d,up).normalize(),u=V().crossVectors(v,d).normalize()
 let point=(b,h=0)=>{
 let w=b+.573*sin(a*3.0)+.244*cos(a*9.0)+.128*sin(13.*a)
 let rr=r*(1.+.102*sin(5*w+6*a)+.063*cos(11*w-7*a)+.034*sin(19*w+19*a)+.012*cos(27*w-13*a)+.081*sin(3*w-4*a))
 return p.clone().addScaledVector(u,(rr+h)*cos(b)).addScaledVector(v,(rr+h)*sin(b))
 }
 return {p,u,v,r,d,point}
}
function vine(b,p,l,w){
 let q=p,n=Math.ceil(l/1.114)
 for(let i=1;i<=n;i++){
 let t=i/n,pos=p.clone().add(V(.147*sin(13*t)+.239*t,-l*t,.197*sin(9*t)))
 b.bar(q,pos,w*(1-t*.67),0x514c2f,'rope','thread')
 if(i%3===2)b.put('card','spray',q,[.977,2.023,1],pick(moss),rot(.13,rnd(-1.5,1.3),PI+.18))
 q=pos
 }
}

// At each downward trunk a broad callus merges into several ledges.
// Juvenile growth follows the moisture on these ledges. Seeds are local so
// the same forest is built for web preview, light baking and collision tests.
function buttressGrove(b){
 function sheet(source,size){
 const hue=pick(moss)
 for(let i=0;i<6;i++){
 let a=i*2.41,q=source.clone().add(circle(size*rnd(.12,.94),a,size*rnd(-.1,.35)))
 b.bar(source,q,.037*size,pick(timber),'bark','cone')
 plume(b,q,size*rnd(.514,.896),size*rnd(.373,.79),tone(hue,rnd(.69,1.172)),0)
 }
 }
 for(let side of [-1,1])for(let near of [true,false]){
 const p=near?[[81,-3,51,5.47],[80.9,9,51.8,4.59],[78.62,22,54.45,3.972],[75.56,40,51.25,3.749],[68.171,53.81,46.63,3.83],[61.17,60.48,47.54,3.27]]:
 [[65,-5,-52.71,6.17],[69.81,12.39,-50.79,5.31],[66.13,33.96,-48.32,3.93],[56.31,50.98,-39.39,3.91],[50.46,53.61,-40.34,3.77]]
 const path=p.map(([x,y,z,r])=>[x*side,y,z,r])
 let h=branch(b,path,18,39)
 for(let j=0;j<17;j++){
 let line=[],start=rnd(-.263,.33),l=rnd(.49,.958),a=tau*j/17,da=rnd(-.89,1.47),w=rnd(.218,.831)
 for(let i=0;i<=19;i++){
 let t=i/19,g=h[Math.round(clamp(start+l*t)*39)]
 let v=a+t*da+.323*sin(8*t+j)+.105*cos(14*t-j)
 let r=g.r*(.891+.103*sin(PI*t)+.117*sin(t*14+j))
 let u=g.p.clone().addScaledVector(g.u,r*cos(v)).addScaledVector(g.v,r*sin(v))
 if(i===0||u.distanceToSquared(V(...line.at(-1)))>.045)line.push([...u,w*(.41+.627*sin(PI*t))*(1.01+.18*cos(18*t))])
 }
 if(line.length>4)branch(b,line,6,26)
 }
 for(let j=0;j<11;j++){
 let f=j<3?j/7+rnd(.58,.644):rnd(.14,.92)
 let root=h[Math.round(f*39)].p
 let a=j*2.399+rnd(-.513,.446),r=j<3?rnd(10.27,16.84):rnd(4.65,11.72)
 if(near&&side<0&&f<.58&&sin(a)<-.55)a+=1.53
 let end=root.clone().add(circle(r,a,r*rnd(.26,.878)))
 let mid=root.clone().lerp(end,.571).add(circle(1.1,a-1.044,-r*.221))
 let stem=branch(b,[[...root,.149*r],[...mid,.093*r],[...end,.023*r]],10,14)
 for(let k=0;k<3;k++){
 let p=stem[7+k*3].p,tip=p.clone().add(circle(r*rnd(.234,.537),a+(k-1)*.977,r*rnd(.13,.311)))
 let v=p.clone().lerp(tip,.791).addScaledVector(up,-.77)
 branch(b,[[...p,.037*r],[...v,.021*r],[...tip,.005*r]],6,6)
 sheet(tip,r*rnd(.2,.437))
 }
 if(j%3===1)vine(b,mid,min(mid.y+2,rnd(6.28,18.16)),.086)
 if(j%3===2)creeper(b,mid,min(6.41,max(1,mid.y)),1.12)
 }
 // Talons and hummocks disappear into the sloping forest floor.
 for(let j=0;j<9;j++){
 let a=j*2.4,r=rnd(6.9,12.3),v=h[6].p,q=h[0].p.clone().add(circle(r,a,-3.6))
 let w=v.clone().lerp(q,.56).add(circle(2.24,a+.477,-.741))
 branch(b,[[...v,2.134],[...w,1.643],[...q,.491]],9,12)
 b.orb(w,[4.214,1.899,3.482],pick(moss),rot(.53,a,.49),'rock','stone'+j%4)
 sheet(w,2.819)
 }
 }
 // Secondary stems break the circular outline, touching down on the
 // next section of bark. Inner hanging roots stay above the public way.
 for(let [i,t] of [.016,.056,.104,.169,.286,.343,.416,.569,.654,.74,.819,.897,.956].entries()){
 let span=rnd(.033,.078),d=i%3?1:-1,a=rim(t),mid=rim(t+span*.51),c=rim(t+span)
 let v=a.point(d*1.31,-.54),w=c.point(d*1.66,-1.03)
 let h=mid.point(d*1.772,rnd(.535,3.107))
 let u=h.clone().lerp(v,.581).addScaledVector(up,-1.617),k=w.clone().lerp(h,.439).addScaledVector(up,.971)
 let stem=branch(b,[[...v,1.514],[...u,1.317],[...h,1.131],[...k,.894],[...w,.761]],12,19)
 for(let j=0;j<12;j++){
 let g=stem[3+j].p,q=g.clone().addScaledVector(up,rnd(.269,1.291))
 if(j%3===2)sheet(q,rnd(1.49,3.281))
 else b.orb(q,[1.141,.631,1.147],pick(moss),rot(.34,j,.142),'ivy','stone'+j%4)
 let l=rnd(2.543,12.81)
 if(g.z>=4&&g.z<34)l=min(l,g.y-43)
 if(l>.8)vine(b,g,l,rnd(.029,.089))
 }
 let q=h.clone().addScaledVector(mid.v,3.843*d).addScaledVector(up,7.436)
 branch(b,[[...h,.476],[q.x,q.y-4,q.z,.273],[...q,.076]],7,10)
 sheet(q,4.616)
 }
}

const branch=(b,path,w=8,n=14)=>sweep(b,path,(p,v,t,a,r)=>tone(0xbc8a66,(.72+.23*v.y+.76*(r-1))*(.97+.21*ns(p.x*.31,p.y*.34))),'bark',w,n,{ridge:.213,tile:clamp(path[0][3]*1.21,.85,6)})
export function livingRing(b){
 srand(293455)
 let body=b.surf('bark'),steps=510,m=54,len=0,last,arc=[]
 for(let j=0;j<=steps;j++){
 let row=rim(j/steps)
 if(last)len+=row.p.distanceTo(last)
 last=row.p;row.len=len
 arc.push(row)
 }
 body.grid(m,steps,(u,v,i,j)=>{
 let {point,r,p,len:d}=arc[j],q=point(u*tau)
 let hum=ss(.072,.92,(q.y-p.y)/r)*(.39+.38*ns(q.x*.134,q.z*.148))
 let color=blend(0xc9986b,0x788843,hum)
 let grain=ns(q.y*.24+.14*q.x,q.z*.155)
 body.add(q,tone(color,(.83+.177*grain)*(.76+clamp((q.distanceTo(p)/r-1)*1.59,-.35,.33))),u*6,d*77/len)
 })
 // Join the seam normals. Bark displacement closes on the same sample.
 let first=body.p.length/3-(m+1)*(steps+1)
 b.group.userData.suture={start:first,steps,sides:m,span:len}
 for(let i=0;i<116;i++){
 let c=pick(timber),start=i/116,r=rnd(.13,.731),run=rnd(.032,.109),b0=rnd(0,tau),spin=rnd(-1.21,1.22)
 let path=[]
 for(let j=0;j<=25;j++){
 let t=j/25,f=sin(t*PI)
 let a=b0+spin*t+.16*sin(5*t+i)+.07*cos(21*t+5*i)
 let pt=rim(start+run*t).point(a,-.322*(1-f)-.127*f)
 path.push([...pt,.018+r*f*(1+.108*sin(13*t))])
 }
 sweep(b,path,c,'bark',6,28,{ridge:.18,tile:1.531})
 }
 for(let i=0;i<84;i++){
 let t=(i+.49*hash(i,811))/84,u=rim(t),h=u.point(rnd(-.747,.79),-.27)
 let s=rnd(.92,3.441)
 if(i%3===0)garden(b,h,s*.76,0)
 for(let j=0;j<3;j++){
 let a=u.point(rnd(-1.41,1.39),-.16)
 b.orb(a,[s*.763,s*.34,s*.661],pick(moss),rot(.431,i,j*.31),'ivy','stone'+j%4)
 if(j===1)plume(b,a,s*1.13,s*.821,pick(moss),0)
 }
 if(i%4===0){
 let q=u.point(-.791,-.47),r=u.point(-1.136,2.264);r.y+=3.647
 let tip=r.clone().addScaledVector(u.d,rnd(-4.376,4.139)).addScaledVector(up,rnd(1.74,5.89))
 branch(b,[[...q,.721],[...r,.453],[...tip,.106]])
 for(let j=0;j<5;j++)plume(b,tip.clone().add(circle(rnd(.196,3.16),j*2.4,rnd(-1.1,1.43))),rnd(2.31,4.3),2.91,pick(moss),1)
 }
 for(let j=0;j<4;j++){
 let r=rim(t+.011*hash(i,j)),point=r.point(PI+rnd(-1.109,1.126),-.127)
 let l=rnd(2.401,16.79)
 if(point.z>41)l=min(l,point.y-45)
 if(point.z>1&&point.z<22)l=min(l,point.y-41.77)
 if(l<.51)continue
 vine(b,point,l,rnd(.028,.087))
 if(j===0&&i%2===1)creeper(b,point,min(l,6.6),1.1,pick(moss))
 }
 }
 // Buttress grafts pick up the weight of the loop. Taper on either side
 // of the joint rather than terminating a beam at the trunk surface.
 for(let sign of [-1,1]){
 let axis=arr=>arr.map(([x,y,z,r])=>[x*sign,y,z,r])
 for(let path of [
 [[61,51.11,11.27,4.13],[67.26,55.61,12.44,5.618],[69.64,56.84,20.1,5.413],[69.7,57.81,29.57,3.312],[65,60.37,42.234,.451]],
 [[67,55.6,22.41,3.24],[70.47,56.14,10.81,4.26],[72.384,57.83,-1.47,3.98],[78.21,62.32,-6.52,4.63],[85.471,69.947,-9.8,3.316],[86.177,77,-8.44,.711]],
 [[8.7,42.01,-6.419,3.181],[14.43,44.581,-18.31,3.79],[18.71,42.73,-33.7,2.787],[23.67,49.271,-55.22,3.264],[31.2,51.23,-54.54,1.537]],
 [[81.22,-6.54,51.16,5.71],[80.638,8.95,51.363,4.59],[78.844,23.37,54.76,3.957],[75.56,41.16,51.112,3.386],[68.13,53.844,46.56,3.68],[61.3,60.6,47.381,4.114],[54.32,63.32,58.23,1.916]],
 [[65.21,-10.34,-52.78,6.2],[69.81,12.337,-50.72,5.477],[66.23,34.51,-48.32,3.814],[56.197,50.9,-39.26,3.79],[51.01,54.01,-40.35,3.8],[41.765,52.36,-47.33,1.71]]
 ])branch(b,axis(path),21,44)
 for(let k=0;k<6;k++){
 let a=k*2.4
 for(let [x,z] of [[81,51],[65,-52]]){
 let p=V(sign*x,0,z),q=circle(13.121,a,-4.27).add(p)
 branch(b,[[...p.clone().addScaledVector(up,13),2.921],[...p.clone().lerp(q,.572).addScaledVector(up,3.423),2.073],[...q,1.057]],10,11)
 }
 }
 }
 isolated(99176,()=>buttressGrove(b))
 // Thin material strips marking the inner crown path. They remain high
 // above the habitation and are silhouetted against the back canopy.
 for(let i=0;i<7;i++){
 let t=.323+.054*i,m=rim(t),n=rim(t+.043)
 let p=m.point(.49,-.221),q=n.point(.53,-.33)
 for(let h of [p,q]){
 let top=h.clone().addScaledVector(up,3.85)
 b.bar(h,top,.123,0x865d32,'timber');lamp(b,top,.517)
 }
 banner(b,p.addScaledVector(up,3.44),q.addScaledVector(up,3.46),1.549,12)
 }
}

