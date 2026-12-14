// Twin suspended streets. In local coordinates +Z is out along a branch,
// X is tangent to the trunk. Routes meet the public balcony, never the room.
import {T,V,Batch,Surface,up,srand,rnd,ns,hash,ss,mix,tone,blend,abs,cos,sin,hypot,PI,tau,min,max,clamp,exp,floor,circle,rot,pick,shapes,align,sweep,clearGroup} from './mesh.js'
import {height} from './land.js'
import {plume,fern,broad,flowers} from './leaf.js'
import {limb,vine} from './tree.js'
import {lamp,bridge,storey} from './city.js'
import {garden,creeper,vessel,banner} from './dwell.js'
const lr=[-1,1],cedar=0x96593a,tea=0x593324,iron=0x74412d,gold=0xb88449,wicker=0x996635,rope=0x78542f,red=0x97442d
const green=[0x6c8d3a,0x42713a,0x739648,0x7b883e,0x456c43]
const roofs=[0x77645a,0x425355,0x7d422e,0x82744d,0x6d573e,0x3d5758]
const wall=[0x88412c,0x965429,0x704133,0x9a523a,0x884328]
const A=(p,x=0,y=0,z=0)=>V(p.x+x,p.y+y,p.z+z)
function gable(){
 let s=new Surface()
 for(let j=0;j<4;j++){
 let a=j*PI/2
 s.grid(6,4,(u,t)=>{
 let v=V((u*2-1)*t,(1-t)**1.83+.223*t*t*(2*u-1)**4,t).applyAxisAngle(up,a)
 s.add(v,tone(0xffffff,.697+t*.281),u*2.4,t*1.5)
 })
 }
 return s.build()
}
function span(b,p,q,r=.063,c=tea,m='timber'){b.bar(p,q,r,c,m,'thread')}
function frame(b,p,q,w,c=cedar){
 let dist=p.distanceTo(q)
 b.box(p.clone().lerp(q,.5),[w,dist+.03,w],c,align(p,q),'timber')
}
function shortWay(b,p,q,drop=.298,w=1.455){
 let len=hypot(q.x-p.x,q.z-p.z),n=max(2,Math.ceil(len/5.6))
 let across=V(p.z-q.z,0,q.x-p.x).normalize()
 const pos=(t,s=0,h=0)=>V().lerpVectors(p,q,t).addScaledVector(up,h-drop*t*4*(1-t)).addScaledVector(across,s*(w-.067)*.5)
 let yaw=Math.atan2(q.x-p.x,q.z-p.z)
 for(let i=0;i<n;i++){
 let t=i/n,t2=(i+1)/n
 let l=pos(t,0,-.092),r=pos(t2,0,-.092)
 let pitch=-Math.atan2(r.y-l.y,len/n)
 b.box(l.clone().lerp(r,.5),[w,.176,l.distanceTo(r)+.033],0x9d704c,rot(pitch,yaw),'timber')
 for(let s of lr){
 span(b,pos(t,s),pos(t,s,.934),.057,cedar)
 span(b,pos(t,s,.89),pos(t2,s,.89),.051,rope,'rope')
 if(i===n-1)span(b,pos(t2,s),pos(t2,s,.934),.056,cedar)
 }
 }
}
function capsule(b,t,d){
 let {p,loc:P,w,depth,d:len,k,angle,a,beam,peak}=d
 const yaw=rot(0,angle),z=len*.5-.492
 const beamColor=tone(0xad7553,.961+.123*hash(k,1)),material=wall[k%5]
 const box=(x,h,v,w,bh,l,c,m='timber')=>b.box(P(x,h,v),[w,bh,l],c,yaw,m)
 // The timber crosshead takes the slings outside the eaves. It sits on
 // a live bough that bifurcates beyond the platform.
 const root=V(t.x,beam+p.y-1.463,t.z)
 let elbow=root.clone().lerp(p,.554);elbow.y=beam+p.y-2.37
 let end=P(0,beam,4.168)
 limb(b,[[...root,1.537],[...elbow,1.129],[...P(0,beam,-3.4),.931],[...end,.514]],6,6,.117)
 let shoot=P(hash(k,5)*4.848,beam+2.661+hash(k,71),8.584+hash(k,23)*2.394)
 b.bar(end,shoot,.563,0x81654c,'bark','taper')
 plume(b,shoot,3.934,3.49,green[k%5],0)
 box(0,-.173,(depth-3.423)*.5,7.83,.361,depth+3.423,beamColor)
 box(0,storey*.5,-.492,w,storey,len,material,'panel')
 b.put('ridge','tile',P(0,storey,-.492),[w*.5+.921,peak,len*.5+.821],roofs[k%roofs.length],yaw)
 box(0,1.141,z+.103,.966,2.24,.137,0x44221a,'panel')
 for(let s of lr){
 box(s*1.336,1.713,z+.032,1.091,1.271,.048,hash(k,s+3)>.66?0xa75324:0xffa449,'lit')
 box(1.28*s,1.734,z+.082,.071,1.4,.091,tea)
 // Outer edge has a reserved doorway for the bridge between trees.
 box(s*2.449,.836,depth-.119,2.857,.143,.118,cedar)
 box(s*3.713,.438,depth-.119,.12,.909,.121,iron)
 box(s*1.042,.438,depth-.119,.12,.909,.12,iron)
 let vz=s<0?-3.059:2.084
 box(0,-.449,vz,8.27,.356,.336,tea)
 box(0,beam+.85,vz,7.963,.331,.344,iron)
 for(let side of lr){
 let x=3.731*side
 span(b,P(x,-.57,vz),P(x,beam+1.089,vz),.086,rope,'rope')
 span(b,P(x,beam+.722,vz),P(side*.616,beam-.512,vz),.121,iron)
 }
 }
 if(!t.used.has(d.i+d.j*12)){
 box(0,.824,depth-.118,2.119,.107,.132,tea)
 }
 box(d.i?0:-.633,.856,-3.332,d.i?7.491:6.138,.114,.136,cedar)
 // Crossed guys resist horizontal movement of the lower cradle.
 span(b,P(-3.69,-.311,-3.079),P(3.68,beam+.883,-3.079),.047,rope,'rope')
 span(b,P(3.69,-.311,-3.089),P(-3.68,beam+.883,-3.089),.047,rope,'rope')
 for(let s of lr)b.glow(P(1.867*s,2.557,z+.618),2.486,0xff8e2d,.61)
}
function screw(b,t){
 // Each tread overlaps the previous one in plan. The ramp out of the
 // spiral meets a side alley behind house 0 rather than entering its wall.
 const [lo,hi]=t.floors.map(f=>f[0])
 let angles=[lo,hi].map(d=>Math.atan2(d.stair.z-t.z,d.stair.x-t.x))
 const rise=hi.y-lo.y,n=Math.ceil(rise/.174),R=7.816
 let step=(angles[1]+tau-angles[0])/n
 let at=(a,y,w=0)=>V(t.x,y,t.z).add(circle(R+w,a))
 for(let i=0;i<=n;i++){
 let a=angles[0]+step*i,y=lo.y+rise*i/n
 b.box(at(a,y-.103),[2.271,.207,(R+1.13)*step+.028],0xb08051,rot(0,-a),'timber')
 if(i%7===0||i===n){
 let j=i%7||7
 span(b,at(a,y,1),at(a,y+.97,1),.061,tea)
 if(i){
 span(b,at(a-j*step,y-j*rise/n+.938,1),at(a,y+.938,1),.071,rope,'rope')
 frame(b,at(a-j*step,y-j*rise/n-.326),at(a,y-.326),.228)
 }
 span(b,at(a,y-.197,.7),at(a,y-2.14,-4.446),.198,tea)
 }
 }
 shortWay(b,at(angles[0],lo.y),lo.stair,.236,1.279)
 shortWay(b,at(angles[1],hi.y),hi.stair,.224,1.271)
}
function village(b,t){
 srand(789133+t.id*443)
 let {x,y,z,base}=t,h=y+43.68
 let R=(u,v,w)=>V(x+u,v,z+w)
 limb(b,[[x,base-8,z,8.12],[x+1.16,mix(base,y,.456),z-1.27,6.582],[x-.271,y-2,z+.39,5.49],[x,y+19.3,z,5.098],[x+2.784,h+10,z-2.34,2.87]],12,17,.156)
 for(let i=0;i<7;i++){
 let v=circle(rnd(8.1,16.42),i*2.41)
 let p=R(v.x,height(x+v.x,z+v.z)-.757,v.z)
 let f=R(0,base+13,0)
 b.bar(f,p,2.81,0x79573a,'bark','taper')
 let q=R(0,h,0).add(circle(rnd(13.2,23.42),2.4*i,rnd(7.2,18.9)))
 let arm=R(1.216,h-6.87,-1.234),joint=arm.clone().lerp(q,.618);joint.y-=4.76
 limb(b,[[...arm,2.32],[...joint,1.544],[...q,.532]],6,7,.14)
 plume(b,q,rnd(11,18),rnd(6.1,10.2),pick(green),1)
 }
 for(let row of t.floors){
 for(let d of row)capsule(b,t,d)
 for(let i=0;i<row.length;i++){
 let a=row[i],q=row[(i+1)%row.length]
 shortWay(b,a.left,q.right,.273+.061*hash(a.k,21))
 }
 }
 screw(b,t)
}

// Carved rails, shutter pins, sling wraps and domestic work stay local to
// their district. The large-scale support geometry exists at every distance.
function furnish(b,t,d){
 let {p,loc:P,w,d:len,k,angle,depth,beam,peak}=d
 let yaw=rot(0,angle),z=len*.5-.492,back=-len*.5-.492
 let box=(x,y,v,w0,h,dep,c,m='timber')=>b.box(P(x,y,v),[w0,h,dep],c,yaw,m)
 const bar=(a,d,w,c=tea,m)=>span(b,P(...a),P(...d),w,c,m)
 const room=hash(k,191),gardenSide=k%2?1:-1
 for(let i=0;i<23;i++){
 let v=-3.407+(i+.5)*(depth+3.407)/23
 if(v>z||v<back)box(0,.011,v,7.816,.021,(depth+3.407)/23-.009,tone(0xb58150,.671+.144*hash(k,i)))
 else for(let s of lr)box(s*(1.961+w*.25),.011,v,3.871-w*.5,.021,(depth+3.407)/23-.009,tone(0x976544,.91+.121*hash(i,k)))
 }
 for(let s of lr){
 // Each end of the transverse joist hangs from a pair of individually
 // wrapped cords. The sloping back-stays clear the public alley.
 for(let v of [-3.059,2.084]){
 let x=3.73*s
 for(let j of [-.109,.109])bar([x,beam+1.103,v+j],[x,-.54,v+j],.043,0x95673b,'rope')
 for(let h of [-.481,beam+.869]){
 for(let i=0;i<4;i++){
 b.orb(P(x,h+(i-1.5)*.093,v),[.25,.049,.286],i%2?tea:wicker,yaw,'rope','disc')
 }
 }
 bar([x,-.53,v],[.911*s,-1.167,v],.118,tea)
 }
 for(let zz of [z,back]){
 box(w*.489*s,1.503,zz,.189,3.03,.198,iron)
 for(let y of [.19,2.628])box(0,y,zz,w+.21,.151,.157,tea)
 bar([s*w*.467,2.063,zz],[s*(.407+w*.5),2.994,zz+.42],.097,gold)
 }
 for(let dx of [-.52,.52])box(1.329*s+dx,1.705,z+.071,.089,1.471,.111,0x72402c)
 for(let j=1;j<8;j++)box(1.33*s-.55+.1375*j,1.711,z+.08,.023,1.267,.043,0x5b3023)
 for(let y of [1.068,1.289,2.141,2.36])box(1.33*s,y,z+.088,1.187,.063,.071,0x593329)
 for(let j=0;j<8;j++)box(s*(1.132+.348*j),.394,depth-.095,.049,.843,.066,0x5c3020)
 for(let u of [-.5,.5])box(.561*s,1.167,z+.139,.096,2.37,.136,iron)
 b.orb(P(.139*s,1.027,z+.186),.065,0xcc973f,yaw,'bronze','blob')
 box(2.443*s,1.341,-.976,.188,2.46,.169,0x704534)
 // Corner ridges follow the curved roof above. Rain stains and moss
 // respond to slope in the same shader as the front sanctuary.
 for(let side of lr){
 let prev=P(0,storey+peak,-.492)
 for(let i=1;i<=6;i++){
 let a=i/6,q=P((w*.5+.921)*a*s,storey+peak*((1-a)**1.83+.223*a*a),-.492+side*(len*.5+.821)*a)
 span(b,prev,q,.066,i===6?gold:tea)
 prev=q
 }
 b.orb(prev,[.111,.181,.117],gold,yaw,'bronze','blob')
 }
 let point=P(1.873*s,2.984,z+.616)
 bar([1.873*s,2.671,z+.616],[1.873*s,3.004,z+.616],.024,tea)
 lamp(b,P(1.873*s,2.551,z+.616),.321)
 if(s===gardenSide){
 let q=P(2.926*s,.068,1.351)
 vessel(b,q,.45,.271,pick([0x673d27,0x76462e,0x818061]))
 let p1=A(q,0,.484,0)
 plume(b,p1,.681,.671,pick(green),1)
 flowers(b,p1,.639,room>.13?0xe4a926:0xffbec7)
 }else{
 vessel(b,P(2.81*s,.032,-1.816),.635,.364,pick([0x644228,0x947048,0x49847b]),true)
 vessel(b,P(2.774*s,.032,-1.124),.457,.283,0x996543)
 }
 const p2=P(s*2.61,.06,depth+.041)
 for(let j=0;j<4;j++){
 let v=P((2.613-.231*j)*s,.086,depth+.041)
 b.orb(v,[.341,.161,.268],pick(green),yaw,'ivy','stone'+j)
 plume(b,v,.389,.291,pick(green),0)
 }
 creeper(b,p2,rnd(.917,3.161),.536,pick(green))
 let post=P(2.79*s,beam+.971,1.77)
 plume(b,post,1.371,.893,pick(green),1)
 vine(b,post,rnd(1.26,5.37),.037,1)
 }
 box(0,2.251,z+.19,1.546,.153,.127,tea)
 box(0,2.64,z+.21,1.01,.335,.08,0x744011)
 for(let i=0;i<7;i++)box((i-3)*.101,2.641,z+.276,.057,.121+.057*cos(i),.044,gold,'bronze')
 // Occupied drying rails and folded awnings appear on selected houses.
 if(room>.181){
 for(let s of lr)bar([s*2.641,0,3.697],[s*2.641,3.11,3.697],.058,iron)
 banner(b,P(-2.641,2.96,3.697),P(2.641,2.94,3.697),.184,7)
 }
 // A high transom over the door takes the chain. Lichen hangs over
 // the drip edge where the gutter overflows it.
 if(room<-.139){
 box(0,2.812,z+.482,3.671,.127,.562,tea)
 for(let i=0;i<16;i++){
 let x=(i-7.5)*.223,leg=hash(k,i+23)
 let p=P(x,2.873,z+.758)
 b.orb(p,[.198,.119+.041*leg,.171],pick(green),yaw,'ivy','stone'+(i%4))
 if(leg>.49)creeper(b,p,.218+.361*leg,.221,pick(green))
 }
 }else if(room<.181){
 for(let s of lr){
 let u=s*1.331
 box(u,.811,z+.286,1.261,.313,.401,red)
 for(let n=0;n<3;n++){
 let p=P(u+(n-1)*.358,.977,z+.269)
 plume(b,p,.353,.293,pick(green),1)
 if((n+k)%2===0)flowers(b,p,.322,k%4?0xffdd94:0xf193af)
 }
 }
 }
 let next=t.floors[d.j][(d.i+1)%12]
 let p1=d.left,p2=next.right
 let v=V().lerpVectors(p1,p2,.5).addScaledVector(up,-.24)
 for(let a of [p1,p2]){
 span(b,A(a,0,1.307),a,.041,0x9c6b45)
 lamp(b,A(a,0,1.527),.256)
 }
 if(k%2===1)creeper(b,v,rnd(.716,2.693),.53,pick(green))
}
function livingTrunk(b,t){
 srand(4179*t.id)
 const {x,y,z}=t
 // Roots following the trunk between the two floors, with clear sight to
 // the wooden spiral. The ramifying ends meet the load branches.
 for(let i=0;i<24;i++){
 let a=i*2.399,r=4.844+.544*hash(i,t.id)
 let s=V(x,y-13,z).add(circle(r,a)),u=V(x,y+4,z).add(circle(r+.411,a+.64)),v=V(x,y+19,z).add(circle(r-.123,a+.362)),w=V(x+.772,y+30,z).add(circle(.834*r,a-.271))
 limb(b,[[...s,.72],[...u,.613],[...v,.437],[...w,.178]],8,22,.223)
 let p=V(x,y+31+rnd(.44,6.38),z).add(circle(r+2,a))
 plume(b,p,4.634,2.311,pick(green),1)
 vine(b,p,rnd(2.14,7.18),.073,1)
 let q=V(x,y-2,z).add(circle(6.281,a))
 plume(b,q,2.11,1.431,pick(green),1)
 if(i%2===1)vine(b,q,rnd(3.643,11.28),.093,1)
 }
 for(let row of t.floors)for(let d of row){
 furnish(b,t,d)
 let edge=d.loc(0,d.beam,3.281)
 for(let s of lr){
 let tip=d.loc(6.913*s,d.beam+4.64+hash(d.k,s),5.267)
 let join=d.loc(3.871*s,d.beam+1.31,4.06)
 limb(b,[[...edge,.421],[...join,.247],[...tip,.072]],6,9,.169)
 plume(b,tip,rnd(2.17,4.08),2.973,pick(green),1)
 if(hash(d.k,s)>.19)vine(b,join,rnd(2.4,7.18),.064,1)
 }
 }
}
export function wholeCity(app,plan){
 const root=new T.Group()
 root.name='藤城 · 环街与索桥'
 app.scene.add(root)
 shapes.ridge=gable()
 const sectors=new Map(),homes=new Map()
 for(let t of plan.all){
 let key=floor(t.x/310)+floor(t.z/275)*64
 if(!sectors.has(key))sectors.set(key,new Batch(root,app.material,'林灵住区 '+key))
 let b=sectors.get(key)
 village(b,t)
 homes.set(t.id,b)
 }
 for(let q of plan.links){
 if(q.a.market)continue
 // Long slopes need individual treads and a continuous handrail.
 bridge(homes.get(q.a.id),q.l,q.r,1.934,q.sag,q.len<71||q.steep?1:0)
 }
 for(let b of sectors.values())b.finish()
 const trim=new Map()
 root.update=pos=>{
 let use=root.visible
 // Only the closest two villages need the microscopic geometry at once.
 let choices=[]
 if(use&&pos.y<238)for(let t of plan.all){
 let d=hypot(t.x-pos.x,t.z-pos.z,(t.y+8-pos.y)*1.12)
 if(d<(trim.has(t)?104:89))choices.push({t,d})
 }
 choices.sort((a,b)=>a.d-b.d)
 let want=new Set(choices.slice(0,app.mobile?1:2).map(q=>q.t))
 for(let [t,g] of trim)if(!want.has(t)){clearGroup(g);trim.delete(t)}
 for(let t of want){
 if(trim.has(t))continue
 let b=new Batch(root,app.material,'藤城 · '+t.id+' 号环街')
 livingTrunk(b,t);trim.set(t,b.finish());break
 }
 }
 plan.close=trim
 return root
}

