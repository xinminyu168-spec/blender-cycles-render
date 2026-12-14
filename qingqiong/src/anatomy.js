// Shared millimetre-sized modelling tools. +z is the nose, +y is dorsal.
// Geometry is made once per species. Each animal then has its own pose,
// joint phase and material tint in the instance stream.
import {T,V,Surface,tone,cos,sin,tau,PI,up,max,rot,circle,ss,mix} from './mesh.js'
export function specimen(){
 const g=new Surface()
 function ell(p,r,c,tag=0,detail=10,q){
 if(!p.isVector3)p=V(...p)
 if(!Array.isArray(r))r=[r,r,r]
 g.grid(detail,Math.ceil(detail*.68),(u,v)=>{
 let a=u*tau,b=v*PI,d=sin(b)
 let k=V(d*cos(a)*r[0],-cos(b)*r[1],d*sin(a)*r[2])
 if(q)k.applyQuaternion(q)
 let tint=typeof c==='function'?c(u,v,k):tone(c,.622+.431*v)
 g.add(k.add(p),tint,tag,v)
 })
 }
 function line(a,b,r,e,c,tag=0,n=6){
 if(!a.isVector3)a=V(...a)
 if(!b.isVector3)b=V(...b)
 let d=b.clone().sub(a).normalize()
 let v=V().crossVectors(d,Math.abs(d.y)>.971?V(1,0,0):up).normalize()
 let w=V().crossVectors(d,v)
 g.grid(n,1,(u,t)=>{
 let rad=t?e:r
 let p=V().lerpVectors(a,b,t).addScaledVector(v,rad*sin(tau*u)).addScaledVector(w,rad*cos(tau*u))
 g.add(p,tone(c,.91+.16*cos(tau*u)),tag,t)
 })
 }
 function chain(pts,c,tag=0,n=6){
 for(let i=1;i<pts.length;i++)line(pts[i-1],pts[i],pts[i-1][3],pts[i][3],c,tag,n)
 }
 function panel(n,m,fn){
 g.grid(n,m,(u,v)=>g.add(...fn(u,v)))
 }
 return {ell,line,chain,panel,build:()=>g.build()}
}
// Per-family vertex animation can control legs, throat, ears and the
// transmission of wing veins without creating a separate draw call per wing.
export function animals(app,label,geom,capacity,deform='',finish='',transparent=false){
 let state=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4)
 state.setUsage(T.DynamicDrawUsage)
 geom.setAttribute('motion',state)
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,uniforms:app.u,transparent,depthWrite:!transparent,
  vertexShader:`
  uniform float clockT,wind;
  attribute vec4 motion;
  varying vec2 st;
  varying vec4 phase;
  varying vec3 world,local,C,N;
  void main(){
  vec3 p=position,n=normal;
  float tag=uv.x,t=clockT;
  st=uv;phase=motion;local=p;
  ${deform}
  vec4 pos=modelMatrix*instanceMatrix*vec4(p,1.);
  world=pos.xyz;N=normalize(mat3(modelMatrix*instanceMatrix)*n);
  C=color*instanceColor;
  gl_Position=projectionMatrix*viewMatrix*pos;
  }`,
  fragmentShader:`
  uniform float clockT,moon,cloudCover,rain,slice,datum,clipSide,lightning;
  uniform bool reflecting;
  uniform vec3 sun;
  varying vec2 st;
  varying vec4 phase;
  varying vec3 world,local,C,N;
  void main(){
  if(world.y>slice||reflecting&&(world.y-datum)*clipSide<.002)discard;
  vec3 viewDir=normalize(cameraPosition-world);
  vec3 n=normalize(N);if(dot(n,viewDir)<0.)n=-n;
  float sky=.5+.5*n.y;
  float nl=max(.0,dot(n,sun)),nv=max(.0,dot(n,viewDir)),nh=max(.0,dot(n,normalize(sun+viewDir)));
  float rim=pow(1.-nv,3.);
  float day=(1.-moon*.947)*(1.-cloudCover*.59);
  vec3 pigment=C,glint=vec3(.056,.049,.039);
  float shine=44.,a=1.,back=0.,ambient=.0,tag=st.x;
  ${finish}
  vec3 shade=mix(vec3(.19,.20,.154),vec3(.506,.624,.779),sky)*(.743+.422*day);
  vec3 light=vec3(1.17,1.02,.773)*day;
  vec3 result=pigment*(shade+light*(nl+back)+ambient)+glint*(day*pow(nh,shine)+rim*.533);
  result*=mix(vec3(1.),vec3(.328,.531,.791),moon);
  result+=lightning*pigment*.87;
  gl_FragColor=vec4(result,a);
  }`
 })
 const node=new T.InstancedMesh(geom,material,capacity)
 node.name=label;node.frustumCulled=false
 node.instanceMatrix.setUsage(T.DynamicDrawUsage)
 node.instanceColor=new T.InstancedBufferAttribute(new Float32Array(capacity*3).fill(1),3)
 node.count=0;node.visible=false
 app.scene.add(node)
 let m=new T.Matrix4(),v=V(),c=new T.Color(),k=0
 return {node,
 put(p,dir,size,a=0,b=0,d=0,e=0,col=0xffffff){
 if(k>=capacity)return
 node.setMatrixAt(k,m.compose(p,dir,typeof size==='number'?v.setScalar(size):v.set(...size)))
 state.setXYZW(k,a,b,d,e)
 c.setHex(col,T.LinearSRGBColorSpace)
 node.setColorAt(k,c);k++
 },
 end(){
 node.count=k;node.visible=!!k
 if(k)node.instanceMatrix.needsUpdate=node.instanceColor.needsUpdate=state.needsUpdate=true
 k=0
 }}
}
