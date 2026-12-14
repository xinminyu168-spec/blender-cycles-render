// Market traffic. The seller and the visitor share a clock only when a sale
// is taking place. All other hands, stopping times and strides use local time.
import {T,V,hash,tau,PI,sin,cos,rot,mix,ss,clamp,abs,hypot,max,min} from './mesh.js'
import {character,skinVertex,skinFrag} from './inhabitants.js'
const cc=V(710,87,-435)
const P=(x,y,z)=>V(710+x,87+y,-478+z)
const std=(s,j)=>[s*(4.137+.154*sin(j*2.398+s)),26.69+j*5.316+hash(j,s+3)*.239]
export function crowd(app,residents){
 const walk=alleyWalk(app,residents)
 const world=new T.Group()
 app.scene.add(world)
 world.name='藤城 · 摊主与过客'
 const mat=new T.ShaderMaterial({side:T.DoubleSide,defines:{BAZAAR:1},vertexShader:skinVertex,fragmentShader:skinFrag,vertexColors:true,uniforms:app.u})
 const actors=[],sales=[]
 for(let s of [-1,1])for(let j=0;j<7;j++){
 let [x,z]=std(s,j),k=j*2+(s>0?1:0)
 let q={s,x,z,k,a:s*PI*.5,visitor:k%4!==2&&k!==3&&k!==7,period:13.1+hash(k,8)*1.53,time:6+hash(k,4)*5}
 sales.push(q)
 actors.push({def:q,seller:true,job:(j+(s>0?1:0)+2)%4,scale:.456+hash(k,23)*.033})
 if(q.visitor)actors.push({def:q,guest:true,job:(2*j+(s<0?1:0)+(j>4?1:0))%4,scale:.423+hash(k,41)*.047})
 }
 // One direction per track, offset rest points and a turn at the ends.
 for(let j=0;j<10;j++){
 let s=j%2===0?1:-1,k=Math.floor(j/2)
 let z1=22.4+k*7.68,z2=z1+6.73
 if(s<0){z1+=1.71;z2+=1.71}
 actors.push({job:(j*3+1)%4,scale:.417+hash(j,59)*.039,lane:s*(.63+.09*sin(5.231*j)),z1,z2,speed:.816+.213*hash(32,j),def:{k:j+14}})
 }
 const crowdGroups=[]
 for(let seller of [true,false])for(let job=0;job<4;job++){
 let track=actors.filter(a=>!!a.seller===seller&&a.job===job),n=track.length
 if(!n)continue
 let g=character(job,seller),mesh=new T.InstancedMesh(g,mat,n)
 let action=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
 let errand=action.clone()
 g.setAttribute('action',action);g.setAttribute('errand',errand)
 mesh.frustumCulled=false;mesh.castShadow=true
 world.add(mesh);crowdGroups.push({mesh,action,errand,track})
 }
 const contact=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
 uniforms:app.u,depthWrite:false,transparent:true,side:T.DoubleSide,
 vertexShader:`varying vec2 off;
 void main(){off=uv-.5;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 off;
 void main(){float shadow=1.-smoothstep(.01,.225,dot(off,off));gl_FragColor=vec4(.006,.003,.001,.634*shadow*shadow);}`
 }),actors.length)
 contact.frustumCulled=false;contact.renderOrder=1
 world.add(contact)
 const m=new T.Matrix4(),scale=V(),normal=rot(PI*.5),pad=V(.66,.71,1)
 return function tick(time,eye){
 walk(time,eye)
 world.visible=cc.distanceToSquared(eye)<154*154
 if(!world.visible)return
 for(let sale of sales){
 let {period,k}=sale,t=(time+sale.time)%period
 sale.browse=ss(1.2,3.95,t)*(1-ss(8.1,10.9,t))
 sale.hand=ss(4.51,5.617,t)*(1-ss(6.173,7.43,t))
 sale.turn=ss(1.14,3.07,t)*(1-ss(8.4,10.43,t))
 sale.phase=t
 }
 let sh=0
 for(let {mesh,action,errand,track} of crowdGroups){
 for(let i=0;i<track.length;i++){
 let unit=track[i],{def:d,scale:h}=unit,{s,x,z,a,k,browse,turn,hand}=d
 let q,ang,move=0,reach=0,look=0,phase=0
 if(unit.seller){
 let trade=d.visitor?browse:0
 let u=(1.-trade)*sin(.864*time+k)*.476
 q=P(x+s*(.078+.106*cos(.733*time+k)),.512,z+u+.116*trade)
 ang=-a+.237*sin(.511*time+k)*(1.-trade)
 move=.385*(1.-trade)*abs(cos(.864*time+k))
 phase=u/(1.33*h)*tau
 reach=d.visitor?hand:.37+.34*sin(.69*time+2*k)
 look=.64*sin(1.73*time+3.1*k)*(1.-trade)-.117*trade*s
 }else if(unit.guest){
 let dist=.56,offset=(k%3?1:-1)*.964
 let u=offset*(1.-browse)
 q=P(x-s*(1.712+dist*(1.-browse)),.026,z+u-.16)
 ang=a-s*offset*(1.-turn)*.57
 move=.633*4.*browse*(1.-browse)
 reach=hand*.593
 phase=(1.-browse)*hypot(offset,dist)/(h*1.36)*tau
 look=.32*sin(2*k+time*.7)*(1.-browse)+.13*s
 }else{
 let {lane,z1,z2,speed}=unit,len=z2-z1
 let duration=len/speed,period=duration+1.34
 let t=(time+period*(.74+.68*hash(k,6)))%(2*period)
 let forward=t<period
 t=t%period
 let d=clamp(t/duration),f=forward?d:1.-d
 move=ss(0,.25,t)*(1.-ss(duration-.27,duration,t))
 ang=(forward?0:PI)+PI*ss(duration+.05,period-.16,t)
 let x=lane+.093*sin(3.413*f+k),v=mix(z1,z2,f)
 let give=(1.-ss(.37,1.81,hypot(x+710-eye.x,v-478-eye.z,87.91-eye.y)))*Math.sign(lane)
 q=P(x+.287*give,.026,v)
 ang+=.183*give
 phase=tau*len*f/(h*1.362)
 look=.53*sin(.641*time+k*.791)
 }
 mesh.setMatrixAt(i,m.compose(q,rot(0,ang),scale.setScalar(h)))
 action.setXYZ(i,move,phase,k*3.41+(unit.seller?1.7:0))
 errand.setXYZ(i,reach,look,hash(k+2,unit.seller?71:24))
 q.y+=.009
 contact.setMatrixAt(sh++,m.compose(q,normal,pad))
 }
 action.needsUpdate=errand.needsUpdate=mesh.instanceMatrix.needsUpdate=true
 }
 contact.instanceMatrix.needsUpdate=true
 }
}

// Only districts with active near detail need animated inhabitants. Each
// route crosses a single footbridge, stops by the next doorway and returns.
function alleyWalk(app,plan){
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:skinVertex,fragmentShader:skinFrag,vertexColors:true,uniforms:app.u})
 let bins=[]
 for(let job=0;job<4;job++){
 const geo=character(job,false),count=23
 let batch=new T.InstancedMesh(geo,mat,count)
 batch.frustumCulled=false;batch.castShadow=true
 let walk=new T.InstancedBufferAttribute(new Float32Array(count*3),3)
 geo.setAttribute('action',walk)
 batch.name='林灵 · 串门';batch.visible=false
 app.scene.add(batch);bins.push({batch,walk,n:0})
 }
 const shade=new T.InstancedMesh(new T.PlaneGeometry(.617,.656),new T.ShaderMaterial({
 uniforms:app.u,depthWrite:false,transparent:true,side:T.DoubleSide,
 vertexShader:`varying vec2 off;
 void main(){off=uv-.5;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 off;
 void main(){float shadow=1.-smoothstep(.01,.225,dot(off,off));gl_FragColor=vec4(.006,.003,.001,.684*shadow*shadow);}`
 }),80)
 shade.frustumCulled=false;shade.visible=false;shade.renderOrder=1;app.scene.add(shade)
 let routes=new Map()
 function visit(t){
 let paths=[]
 for(let row of t.floors)for(let i=0;i<12;i++){
 let d=row[i],q=row[(i+1)%12],k=d.k
 if(hash(k,431)<-.412&&!t.used.has(d.i+d.j*12))continue
 let a=d.left,b=q.right,start=d.loc(-.486,0,2.879),end=q.loc(.487,0,2.881)
 let dist=a.distanceTo(b),tail=b.distanceTo(end),head=start.distanceTo(a),length=head+dist+tail
 let sag=.273+.061*hash(k,21)
 let n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/5.6)
 const line=(t)=>a.y+t*(b.y-a.y)-4*t*(1-t)*sag
 function at(s,p){
 if(s<head)return p.lerpVectors(start,a,s/head)
 if(s>head+dist)return p.lerpVectors(b,end,(s-head-dist)/tail)
 let h=(s-head)/dist,j=Math.min(n-1,Math.floor(n*h))
 p.lerpVectors(a,b,h)
 p.y=mix(line(j/n),line((j+1)/n),h*n-j)
 return p
 }
 let dur=length/(.751+.18*hash(k,277)),pause=3.86+2.01*hash(k,440)
 paths.push({k,at,dur,pause,length,height:.437+.054*hash(k,73),initial:hash(k,36)*dur})
 }
 return paths
 }
 const p=V(),q=V(),r=V(),M=new T.Matrix4(),scale=V()
 return (time,eye)=>{
 for(let b of bins)b.n=0
 shade.count=0
 for(let t of routes.keys())if(!plan.close.has(t))routes.delete(t)
 for(let t of plan.close.keys()){
 if(!routes.has(t))routes.set(t,visit(t))
 for(let {k,at,dur,pause,length,height,initial} of routes.get(t)){
 let every=dur+pause,now=(time+initial+every*2)%(every*2),dir=now<every?1:-1
 now%=every
 let s=dir>0?min(now/dur,1):1-min(now/dur,1)
 let f=s*length
 at(f,p)
 if(p.distanceToSquared(eye)>69*69)continue
 let {batch,walk,n}=bins[k%4]
 if(n>=batch.instanceMatrix.count)continue
 at(min(f+.317,length),q);at(max(f-.317,0),r);q.sub(r)
 let a=Math.atan2(q.x,q.z),slope=-Math.atan2(q.y,hypot(q.x,q.z))
 let turn=PI*.48*ss(dur-.17,dur+.87,now)+PI*.52*ss(every-.94,every,now)
 // Stop to face the doorway. Making the turn on the landing also
 // avoids a trip across the vertical sling at each end of the bridge.
 let facing=a+(dir<0?PI:0)+turn+.13*sin(1.561*time+k)
 let close=1-ss(.37,1.56,hypot(eye.x-p.x,eye.y-p.y-.93,eye.z-p.z))
 p.x+=.269*close*cos(a);p.z-=.269*close*sin(a)
 let gait=ss(0,.249,now)*(1-ss(dur-.346,dur,now))
 let phase=tau*(dir>0?f:length-f)/(height*1.362)
 p.y+=.032
 batch.setMatrixAt(n,M.compose(p,rot(0,facing),scale.setScalar(height)))
 walk.setXYZ(n,gait,phase,k*2.469)
 bins[k%4].n++
 p.y+=.009
 shade.setMatrixAt(shade.count++,M.compose(p,rot(PI*.5+slope,a),scale.setScalar(1)))
 }
 }
 for(let {batch,walk,n} of bins){
 batch.count=n;batch.visible=n>0
 if(n)batch.instanceMatrix.needsUpdate=walk.needsUpdate=true
 }
 shade.visible=shade.count>0
 if(shade.visible)shade.instanceMatrix.needsUpdate=true
 }
}

