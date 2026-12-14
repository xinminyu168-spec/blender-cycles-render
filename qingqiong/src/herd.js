// A doe and her calf. Reuse the sculpt's topology, removing only disjoint
// antler pieces. The body, eyelids, mane, ears and all four feet are retained.
import {T,V,shapes,up,tau,PI,hash,ss,rot,mix,clamp,cos,sin,hypot,min,max,abs} from './mesh.js'
import {floorY} from './valley.js'
import {height} from './land.js'
import {turn} from './mantle.js'

export function doeForm(){
 let g=shapes.stag.clone(),p=g.attributes.position,count=p.count
 let ind=g.index.array,group=new Int32Array(count),highest=new Float32Array(count),lowest=new Float32Array(count)
 for(let i=0;i<count;i++){group[i]=i;lowest[i]=1e4}
 function root(i){while(group[i]!==i){group[i]=group[group[i]];i=group[i]}return i}
 for(let j=0;j<ind.length;j+=3){
 const a=root(ind[j])
 group[root(ind[j+1])]=a;group[root(ind[j+2])]=a
 }
 for(let i=0;i<count;i++){
 const u=root(i)
 highest[u]=max(highest[u],p.getY(i));lowest[u]=min(lowest[u],p.getY(i))
 }
 let indices=[]
 for(let i=0;i<ind.length;i+=3){
 let a=root(ind[i])
 if(lowest[a]>1.488&&highest[a]>1.763)continue
 indices.push(ind[i],ind[i+1],ind[i+2])
 }
 g.setIndex(indices)
 return g
}
const base=[[-.2931,-.129],[-.5609,.129],[.265,-.129],[.471,.129]]
function family(local,t,eye,flight,side){
 // Follow a curved path with a pause at either end. The calf hesitates
 // and then covers the same distance at a higher cadence.
 let baby=side===1,start=local?141.938:-1068.1,length=local?8.528:16.87
 let delay=baby?.891:0,speed=baby?1.138:.891
 let run=length/speed,period=length/.891+5.3
 let f=(t+period*.304+period*2-delay)%(period*2),sign=f<period?1:-1
 f%=period
 let u=clamp(f/run),moving=ss(.01,.417,f)*(1.-ss(run-.51,run,f)),distance=u*length
 let v=start+(sign>0?distance:length-distance)
 let lane=(baby?.59:-.594)+.093*sin(v*1.476)+.036*sin(2.87*v)
 let x=local?turn(v)+lane:v
 let z=local?v:454.03+lane*1.81+sin(.456*v)
 let nearby=1.-ss(1.361,4.162,hypot(x-eye.x,eye.y-(local?1:3),z-eye.z))
 if(local)x+=nearby*.386*(baby?1:-1)
 else z+=nearby*.458*(baby?1:-1)
 let size=baby?.593:1.001
 let rotate=ss(run+.647,period-.837,f)
 let bend=local?Math.atan2(turn(v+.38)-turn(v-.38),.76):-.427*cos(.456*x)
 let yaw=local?PI*.5+bend:PI+bend
 let outward=(baby?1:-1)*(local?1:-1)
 yaw+=sign>0?PI*rotate*outward:PI*outward*(1.-rotate)
 // A fixed walking distance per period keeps the planted foot almost
 // stationary while the shoulder passes over it.
 let phase=distance/(.881*size)+(baby?.311:0)
 let gaze=.113*cos(t*.71+side*1.38)+.027*sin(2.11*t)
 let watch=(baby?.71:.63)*(1.-nearby)*ss(.31,.77,sin(.683*t+1.617*side)+.19)+.37*(1.-moving)
 let orient=(local?sign:-sign)*cos(PI*rotate)
 gaze+=orient*(baby?1:-1)*watch
 let alert=max(flight,nearby)
 let to=V(eye.x-x,0,eye.z-z).normalize()
 let target=-to.x*sin(yaw)-to.z*cos(yaw)
 gaze=mix(gaze,clamp(target,-.854,.854),alert*.79)
 let nod=.115+.138*sin(t*1.141+side*2.651)+.058*cos(5.128*t)
 nod+=.646*ss(.57,.916,cos(.786*t+side*4.248))*(1.-moving)*(1.-alert)
 nod+=.317*watch*(baby?-.41:1.)-.239*alert
 let twitch=.68*ss(.87,.999,sin(2.583*t+side*2.456))*sin(23.51*t+side)+alert*.786
 return {x,z,size,yaw,moving,phase,nod,gaze,twitch,nearby}
}
export function deerTrail(app){
 const g=doeForm(),n=app.u.regional.value?4:2
 const data={}
 for(let name of ['cycle','flexion','support','posture']){
 let a=data[name]=new T.InstancedBufferAttribute(new Float32Array(n*4),4)
 a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a)
 }
 const mesh=new T.InstancedMesh(g,app.material('herd'),n)
 mesh.name='青鬃鹿 · 母子'
 mesh.frustumCulled=false;mesh.visible=false;mesh.castShadow=true
 for(let i=0;i<n;i++)mesh.setColorAt(i,new T.Color(i%2===1?0xffd292:0xeec599))
 app.scene.add(mesh)
 // Share the same barycentric guard hairs and the exact per-instance
 // gait channels as the skin. Keep the coat at close distance only.
 let coatGeometry=new T.BufferGeometry()
 for(let [k,v] of Object.entries(shapes.stagTuft.attributes))coatGeometry.setAttribute(k,v)
 for(let [k,v] of Object.entries(data))coatGeometry.setAttribute(k,v)
 const coat=new T.InstancedMesh(coatGeometry,app.material('herdFuzz'),n)
 coat.instanceColor=mesh.instanceColor;coat.instanceMatrix=mesh.instanceMatrix
 coat.visible=false;coat.frustumCulled=false;coat.name='青鬃鹿 · 绒毛'
 app.scene.add(coat)
 let shadow=new T.InstancedMesh(new T.PlaneGeometry(),new T.ShaderMaterial({
 side:T.DoubleSide,depthWrite:false,transparent:true,uniforms:app.u,
 vertexShader:`varying vec2 off;varying vec3 v;
 void main(){off=uv-.5;v=(instanceMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
 fragmentShader:`varying vec2 off;varying vec3 v;uniform float slice;
 void main(){if(v.y>slice)discard;float w=1.-smoothstep(.0,.25,dot(off,off));gl_FragColor=vec4(.009,.004,.001,.73*w*w);}`
 }),5*n)
 shadow.renderOrder=2;shadow.frustumCulled=false;shadow.visible=false
 app.scene.add(shadow)
 const scale=V(),p=V(),M=new T.Matrix4(),support=[],cycle=[],flexion=[]
 app.hinds=[]
 let last=-1,alert=[0,0],pace=[0,0]
 return (t,eye)=>{
 let dt=last<0?.015:clamp(t-last,0,.1)
 if(last<0||t<last){pace=[t,13.4+t];alert=[0,0]}
 last=t;app.hinds.length=0
 let w=0,s=0,closest=1e6
 for(let k=0;k<n/2;k++){
 let local=!k
 let range=local?hypot(eye.x,eye.y,eye.z-146):hypot(eye.x+1060,eye.y-2,eye.z-454)
 if(range>81)continue
 let bed=local?(x,z)=>floorY(x,z)+.115:(x,z)=>height(x,z)+.021
 pace[k]+=dt*(1.+.46*alert[k])
 let spooked=0
 for(let j=0;j<2;j++){
 let state=family(local,pace[k],eye,alert[k],j)
 let {x,z,size,yaw,moving,phase,nod,gaze,twitch,nearby}=state
 spooked=max(nearby,spooked)
 let h=0
 for(let i=0;i<4;i++){
 let f=(phase+[0,.5,.79,.29][i])%1.
 let u=f<.61?f/.61:1.-ss(.61,1.,f)
 let x0=cycle[i]=(u-.5)*.536*moving
 let jump=flexion[i]=f<.61?0:.113*moving*sin((f-.61)/.39*PI)**1.329
 let [fx,fz]=base[i]
 let tx=x+size*((fx+x0)*cos(yaw)+fz*sin(yaw)),tz=z+size*(fz*cos(yaw)-(fx+x0)*sin(yaw))
 let y=bed(tx,tz)
 support[i]=y;h+=.25*y
 scale.set(.367,.27,1).multiplyScalar(size*ss(.133,.001,jump))
 shadow.setMatrixAt(s++,M.compose(p.set(tx,y+.023,tz),rot(-PI*.5,yaw),scale))
 }
 p.set(x,h-.014,z)
 scale.setScalar(size)
 mesh.setMatrixAt(w,M.compose(p,rot(0,yaw,0),scale))
 data.cycle.setXYZW(w,...cycle)
 data.flexion.setXYZW(w,...flexion)
 data.posture.setXYZW(w,gaze,nod,twitch,.031*moving*sin(tau*phase*2-.3))
 data.support.setXYZW(w,...support.map(a=>clamp((a-h)/size,-.229,.229)))
 closest=min(closest,eye.distanceToSquared(p));app.hinds.push([x,h,z,yaw,phase,nearby])
 scale.set(2.41*size,.87*size,1)
 shadow.setMatrixAt(s++,M.compose(p.set(x,h+.047,z),rot(-PI*.5,yaw),scale))
 w++
 }
 alert[k]=mix(alert[k],spooked,1.-Math.exp(-dt*(spooked>alert[k]?8.:1.17)))
 }
 mesh.visible=shadow.visible=w>0
 mesh.count=w;shadow.count=s
 coat.count=w;coat.visible=!!w&&closest<(app.mobile?65:268)
 if(w){
 shadow.instanceMatrix.needsUpdate=mesh.instanceMatrix.needsUpdate=true
 for(let k in data)data[k].needsUpdate=true
 }
 }
}
