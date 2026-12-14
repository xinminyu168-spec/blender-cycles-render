// Layout in metres. The same docking coordinates drive suspension points,
// street ends, tree clearance and the high-detail architecture near the viewer.
import {V,PI,tau,up,hash,srand,rnd,mix,abs,min,max,cos,sin,clamp,hypot,circle} from './mesh.js'
import {height,dist,landmarks} from './land.js'
const xz=(p,q)=>hypot(p.x-q.x,p.z-q.z)
function berth(t,j,i,phase){
 const k=t.id*24+j*12+i+31
 const a=i*tau/12+phase+.023*hash(k,7)
 const axis=circle(1,a),side=V(axis.z,0,-axis.x)
 const r=(j?22.9:28.68)+1.29*hash(k,81)
 const y=t.y+17.94*j+.313*hash(k,37)
 const p=V(t.x,y,t.z).addScaledVector(axis,r)
 const loc=(u,h,v)=>V(p.x+side.x*u+axis.x*v,y+h,p.z+side.z*u+axis.z*v)
 const w=4.21+.337*hash(k,18),d=3.541+.223*hash(k,193)
 const depth=4.11+.168*hash(k,52)
 return {k,i,j,a,y,p,r,axis,side,angle:PI/2-a,phase,loc,w,d,depth,beam:9.31+.26*hash(k,58),peak:1.948+.32*hash(k,98),
  port:loc(0,0,depth-.046),left:loc(-3.913,0,3.173),right:loc(3.913,0,3.173),stair:loc(3.053,0,-3.391)}
}
const outlet=[
 [25.91,0,5.203],[25.91,0,-5.167],[-25.91,0,-5.167],[-25.91,0,5.203],
 [-9.238,0,-24.741],[9.238,0,-24.741],
 [24,4,103.318],[-24,4,103.318]
].map(([x,y,z],i)=>({port:V(710+x,87+y,-478+z),axis:circle(1,i===0||i===1?0:i<4?PI:i<6?-PI/2:PI/2),i}))
function chosen(t,d){
 const axis=V(d.x-t.x,0,d.z-t.z).normalize()
 if(t.market){
 let best=null
 for(let pt of outlet){
 let dot=pt.axis.dot(V(d.x-pt.port.x,0,d.z-pt.port.z).normalize())
 if(dot<.47)continue
 let score=xz(pt.port,d)-24*dot
 if(!best||score<best.score)best={...pt,score}
 }
 return best
 }
 let ring=t.floors[d.y>t.y+14.27?1:0]
 return ring.reduce((prev,v)=>prev.axis.dot(axis)>v.axis.dot(axis)?prev:v)
}
function clearance(from,to,p){
 const u=to.x-from.x,v=to.z-from.z
 const dot=clamp(((p.x-from.x)*u+(p.z-from.z)*v)/(u*u+v*v))
 return hypot(p.x-from.x-dot*u,p.z-from.z-dot*v)
}
function route(a,b,all){
 const u=chosen(a,b),v=chosen(b,a)
 if(!u||!v)return
 let uID=u.i+12*(u.j||0),vID=v.i+12*v.j
 let l=u.port,r=v.port,run=xz(l,r),dy=abs(l.y-r.y)
 if(run<6.4||run>316)return
 let sag=min(run*.039,8.22)
 let grade=(dy+4*sag)/run
 if(grade>.374){sag=min(sag,.23);grade=dy/run}
 const steep=grade>.352
 if(grade>.636)return
 for(let j=1;j<run/6;j++){
 let t=j*6/run,x=mix(l.x,r.x,t),z=mix(l.z,r.z,t),y=mix(l.y,r.y,t)-sag*t*(1-t)*4
 if(height(x,z)>y-3.85)return
 }
 for(let o of all)if(o!==a&&o!==b&&clearance(l,r,o)<(o.market?46:36.5))return
 return {u,v,uID,vID,l,r,len:run,sag,grade,steep,a,b,cost:run+dy*1.39+grade*grade*201+((a.market||b.market)?-58:0)}
}
function connect(all){
 let options=[],links=[],sets=all.map((_,i)=>i)
 let root=i=>sets[i]===i?i:sets[i]=root(sets[i])
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
 if(xz(all[i],all[j])>366)continue
 let q=route(all[i],all[j],all)
 if(q)options.push(q)
 }
 options.sort((a,b)=>a.cost-b.cost)
 function link(q,force=false){
 let {a,b,uID,vID}=q
 if(!force&&(a.used.has(uID)||b.used.has(vID)))return false
 if(links.includes(q))return false
 sets[root(b.id)]=root(a.id)
 a.used.add(uID);b.used.add(vID)
 links.push(q)
 return true
 }
 for(let force of [false,true])for(let q of options)if(root(q.a.id)!==root(q.b.id))link(q,force)
 for(let q of options)if(q.a.market&&q.len<278||q.len<58&&q.a.used.size<3&&q.b.used.size<3)link(q)
 return {links,components:new Set(all.map(a=>root(a.id))).size}
}
export function planStreets(){
 srand(90314)
 let villages=[]
 for(let iz=0;iz<10;iz++)for(let ix=0;ix<16;ix++){
 let x=205+ix*98+rnd(-16,16),z=-1024+iz*104+rnd(-16,16)
 let y=height(x,z),d=dist(x,z,'market')
 if(d<129||hypot(x,z)<346||y< -5||y>122||d>883)continue
 if(villages.some(t=>hypot(t.x-x,t.z-z)<78.7))continue
 if(hypot(x-734,z+380)<56||hypot(x-686,z+380)<56)continue
 villages.push({x,base:y,z})
 }
 villages.sort((a,b)=>dist(a.x,a.z,'market')-dist(b.x,b.z,'market'))
 villages=villages.slice(0,85)
 let head={market:true,x:710,y:87,z:-478,id:0,used:new Set()}
 for(let i=0;i<villages.length;i++){
 let t=villages[i],{x,z,base}=t
 let peak=base
 for(let k=0;k<22;k++)peak=max(peak,height(x+35*cos(k*2.399),z+35*sin(k*2.399)))
 t.y=max(71+7.62*hash(i,71),base+33+3*hash(i,27),peak+11)
 t.phase=hash(i,661)*.176;t.id=i+1;t.used=new Set()
 t.floors=[0,1].map(j=>Array.from({length:12},(_,n)=>berth(t,j,n,t.phase+j*PI/12)))
 }
 const net=connect([head,...villages])
 return {all:villages,head,count:villages.length*24,...net}
}

