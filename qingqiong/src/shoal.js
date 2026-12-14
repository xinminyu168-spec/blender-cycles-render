// Common motion state for fish, dippers and the surface film. Distances in
// metres. Steering changes heading and speed before position is integrated.
import {T,V,min,max,clamp,sin,cos,ss,hypot,exp,PI,tau,rot,abs,mix} from './mesh.js'
import {inner,tide} from './basin.js'
import {floorY} from './valley.js'

export function shoal(app,animals,group){
 const body=group.children[0]
 body.frustumCulled=false
 const live=new T.InstancedBufferAttribute(new Float32Array(animals.length*4),4)
 live.setUsage(T.DynamicDrawUsage);body.geometry.setAttribute('swim',live)
 const {u,wave}=app
 app.koi=animals
 for(let [i,a] of animals.entries()){
 let {t,r,s,sign}=a
 let p=V(-49+1.09*r*cos(t),tide-a.depth,32+.831*r*sin(t)+.856*cos(t*2.61))
 const d=V(-1.09*sin(t)*sign,0,.831*cos(t)*sign).normalize()
 Object.assign(a,{p,d,yaw:Math.atan2(d.x,d.z),pitch:0,turn:0,flick:2.4*i,urge:0,velocity:.58*a.speed,goal:0,wake:i*.047,peck:0,stomach:i*.371,touch:-9,attention:0,alert:0,feeding:0,swerves:0})
 }
 let M=new T.Matrix4(),scale=V(),last=-1,ripple=0
 const threats=[],near=V(),next=V(),force=V(),sep=V(),align=V(),center=V(),axis=V(),away=V()
 const shorten=a=>Math.atan2(sin(a),cos(a))
 function step(t,dt,eye){
 // Droplets have a fast front followed by a longer quiet recovery. Passing
 // low over the surface briefly sends the larger fish down under the pads.
 threats.length=0
 for(let q of u.knocks.value){
 const age=t-q.z
 if(age<0||age>2.68)continue
 threats.push({x:q.x,z:q.y,power:4.1*exp(-age*1.52),range:3.69+2.14*age,age})
 }
 for(let q of app.waders||[])if(q.y<tide+4.72)threats.push({x:q.x,z:q.z,power:(tide+4.8-q.y)*.467,range:3.61})
 if(eye.y<tide+1.234)threats.push({x:eye.x,z:eye.z,power:ss(1.27,-.27,eye.y-tide)*1.78,range:2.14})
 let rain=u.rain.value,dim=u.moon.value
 for(let [i,a] of animals.entries()){
 const {p,s,d,sign}=a
 // Tangent of an elliptical stream plus slowly meandering cross-current.
 const x=(p.x+49)/1.09,z=(p.z-32)/.831
 let r=hypot(x,z),ca=x/r,sa=z/r
 let meander=.78*sin(.516*t+i)+.404*cos(.219*t+a.t*1.9)
 let bend=(a.r+meander-r)*.51
 axis.set(ca,0,sa)
 force.set(-sa*sign*1.09,0,ca*sign*.831).normalize().addScaledVector(axis,bend)
 let dy=0,flock=0,count=0,fright=0
 sep.setScalar(0);align.setScalar(0);center.setScalar(0)
 for(let other of animals){
 if(other===a)continue
 near.subVectors(p,other.p)
 if(near.lengthSq()>10.93)continue
 let dist=near.length(),space=(s+other.s)*.436
 if(dist<1.432*space){
 let k=1-ss(.33*space,1.432*space,dist)
 sep.addScaledVector(near,2.79*k/max(.04,dist))
 dy+=near.y*k
 }
 if(other.sign!==sign||other.d.dot(d)<-.3)continue
 let w=1-ss(1.3,3.32,dist)
 align.addScaledVector(other.d,w)
 center.addScaledVector(near,-w)
 flock+=w
 count++
 fright=max(fright,.43*other.alert*(1-ss(.53,2.19,dist)))
 }
 if(count){
 force.addScaledVector(align,.51/max(1,flock))
 force.addScaledVector(center,.166/max(1,flock))
 }
 away.setScalar(0)
 for(let q of threats){
 let dx=p.x-q.x,dz=p.z-q.z,dist=hypot(dx,dz,.58*(p.y-tide))
 if(dist>q.range)continue
 let k=q.power*(1.-ss(.41,q.range,dist))
 fright=max(fright,k)
 away.x+=dx*k/max(.24,dist);away.z+=dz*k/max(.24,dist)
 }
 if(fright>.69&&a.alert<.61)a.swerves++
 a.alert=mix(a.alert,min(1.6,fright),1-exp(-dt*(fright>a.alert?17.:1.869)))
 let source=null,mind=2.919
 a.stomach-=dt
 if(a.depth<1.173&&a.alert<.305&&a.stomach<0&&dim<.696&&rain<.596){
 for(let food of app.floaters||[]){
 if(food.sunk||food.h>1.1||food.last>t-.72)continue
 let q=food.p,dx=q.x-p.x,dz=q.z-p.z
 if(dx*d.x+dz*d.z<-.04)continue
 let dist=hypot(dx,dz)
 if(dist<mind){source=food;mind=dist}
 }
 }
 a.goal=mix(a.goal,source?1:0,1-exp(-dt*4.43))
 if(source){
 let q=source.p
 near.set(q.x-p.x,0,q.z-p.z).normalize()
 force.lerp(near,.832*a.goal)
 if(mind<.49*s+.149&&tide-p.y<.459*s+.111){
 source.last=t;source.scare=1;source.hit=(source.hit||0)+1
 a.stomach=5.93+4.1*a.s;a.peck=1;a.feeding++
 wave.pulse(q.x,q.z,.019,.183)
 u.rings.value[(ripple++)%6].set(q.x,q.z,t,.356*s)
 }
 }
 a.peck*=exp(-dt*4.13)
 // Avoid the walls before steering becomes saturated. Steep terrain near
 // the islet is seen by two extra whiskers on either side of the snout.
 force.add(sep).addScaledVector(away,1.8)
 let edge=1-ss(8.21,9.58,r),outer=ss(16.39,18.36,r)
 force.addScaledVector(axis,3.11*edge-3.738*outer)
 for(let side of [-1,1]){
 let fx=p.x+d.x*(1.21+s*.414)+side*d.z*.644,fz=p.z+d.z*(1.21+s*.414)-side*d.x*.644
 let land=floorY(fx,fz),k=ss(-.71,.68,land-p.y)
 force.x-=side*k*d.z*2.9;force.z+=side*k*d.x*2.9
 }
 let target=Math.atan2(force.x,force.z)
 let diff=shorten(target-a.yaw),limit=1.613+.42/max(.47,s)+2.08*a.alert
 let turn=clamp(diff*4.772,-limit,limit)
 a.turn=mix(a.turn,turn,1-exp(-dt*10.71))
 a.yaw=shorten(a.yaw+a.turn*dt)
 let speed=a.speed*(.864+.33*sin(.59*t+a.t*4.32))*(1-.31*dim-.24*rain)
 speed*=1-.46*ss(.53,2.1,abs(diff))
 speed*=1-.35*a.goal
 speed+=1.558*a.alert
 a.velocity=mix(a.velocity,speed,1-exp(-dt*(fright>.55?8.1:2.604)))
 let down=.16*s+.038
 let depth=a.depth+.119*sin(.713*t+a.t*4.13)+.37*dim+.282*rain+1.157*min(a.alert,1.24)
 depth=mix(depth,down+.021,a.goal);depth-=a.peck*.113
 let want=tide-clamp(depth-dy*.51,down-.032*a.peck,4.8)
 next.copy(p);next.x+=sin(a.yaw)*a.velocity*dt;next.z+=cos(a.yaw)*a.velocity*dt
 let floor=floorY(next.x,next.z)+.186*s+.124
 // A last-resort rejection is only needed if multiple competing
 // disturbances pin the fish against an impermeable bank.
 if(floor>tide-down||inner(next.x,next.z)<1.213){
 next.copy(p)
 a.yaw+=sign*2.89*dt
 a.velocity*=exp(-dt*2.91)
 }else{
 let vx=clamp((max(floor,want)-p.y)*1.587,-a.velocity*.871,a.velocity*.792)
 next.y=clamp(p.y+vx*dt,floor,tide-down+.021*a.peck)
 }
 a.pitch=mix(a.pitch,-Math.atan2((next.y-p.y)/dt,max(a.velocity,.37)),1-exp(-dt*8.1))
 a.flick=(a.flick+dt*(3.406+2.531*a.velocity/max(.686,s)+.64*a.alert))%tau
 p.copy(next);d.set(sin(a.yaw),0,cos(a.yaw))
 a.wake-=dt
 if(a.wake<0){
 a.wake=.112+.068*s
 let power=ss(.161,.93,a.velocity)*ss(.66*s,.186*s,tide-p.y)
 if(power>.041){
 let dx=d.x*s*.427,dz=d.z*s*.427
 let k=power*.0117*cos(a.flick-.71)
 wave.pulse(p.x-dx+.48*dz,p.z-dz-.48*dx,k,.138*s)
 wave.pulse(p.x-dx-.48*dz,p.z-dz+.48*dx,-k,.138*s)
 wave.pulse(p.x+dx,p.z+dz,power*.00441,.129*max(.86,s))
 }
 }
 }
 }
 return (time,pos)=>{
 group.visible=hypot(pos.x+51,pos.z-26)<161&&pos.y<96
 if(!group.visible){last=-1;return}
 let dt=last<0?.016:min(.0834,time-last);last=time
 const n=Math.ceil(dt*48)
 for(let i=0;i<n;i++)step(time-(n-1-i)*dt/n,dt/n,pos)
 for(let [i,a] of animals.entries()){
 let bank=clamp(a.turn*.106,-.48,.48)
 let q=rot(a.pitch,a.yaw,bank)
 M.compose(a.p,q,scale.setScalar(a.s))
 body.setMatrixAt(i,M);live.setXYZW(i,a.flick,a.velocity,a.turn,a.peck)
 }
 body.instanceMatrix.needsUpdate=live.needsUpdate=true
 }
}
