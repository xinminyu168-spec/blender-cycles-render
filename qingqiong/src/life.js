import {T,V,Surface,PI,rnd,srand,sin,cos,rot,circle,pick,tone,ns,ss,abs,max,hypot,up,clamp} from './mesh.js'
import {plume,fern,broad} from './leaf.js'
import {waterRange} from './basin.js'
import {bigtree,floorY,ground} from './valley.js'
import {lanternPath} from './mantle.js'
export function understory(b,regional=false){
 srand(6023)
 for(let i=0;i<454;i++){
 let p=circle(rnd(77,293),i*2.39996)
 if(p.z>0&&abs(p.x)<97||waterRange(p.x,p.z)<1.09)continue
 p.y=floorY(p.x,p.z)
 let h=rnd(14,49),r=h*rnd(.034,.071)
 let a=p.clone().add(V(rnd(-4,4),h,rnd(-3,3)))
 b.bar(p.clone().add(V(0,-3,0)),a,r,0x664935,'solid','taper')
 for(let j=0;j<3;j++){
 let c=a.clone().add(circle(h*rnd(.085,.27),rnd(0,6.28),-h*rnd(0,.39)))
 b.bar(p.clone().lerp(a,.44),c,r*.46,0x533a2c,'solid','cone')
 plume(b,c,h*.31,h*.22,pick([0x5c813a,0x547732,0x6a8633]),0)
 }
 b.put('stone'+i%4,'rock',p,[r*3.62,r*2.58,r*4.83],0x808941)
 }
 for(let j=0;j<1210;j++){
 let v=circle(rnd(58,163),rnd(0,6.28))
 if(v.z>48&&abs(v.x)<29||waterRange(v.x,v.z)<1.13)continue
 v.y=floorY(v.x,v.z)-.32
 let r=rnd(1.17,4.77)
 b.put('stone'+j%4,'rock',v,[r*1.52,r*1.23,r*1.07],pick([0x596829,0x657331,0x828c48]))
 plume(b,v.add(V(0,r*.78,0)),1.61*r,r,pick([0x5c7a36,0x538439,0x76963f]),0)
 }
 for(let i=0;i<92;i++){
 let p=ground(rnd(-8,8),rnd(109,119))
 if(abs(p.x)<2.5||p.distanceTo(V(7,1.32,113))<1.2)continue
 if(i%2===0)fern(b,p,rnd(.19,.49),4)
 else broad(b,p,rnd(.12,.48),1,6)
 }
 // Extended scene perimeter behind the first ring of sentinels.
 for(let i=0;i<37;i++){
 let p=circle(rnd(238,316),i*2.4)
 bigtree(b,p.x,p.z,rnd(116,292),rnd(6,18),-12,0)
 }
 lanternPath(b,ground,regional)
}
function wing(bird){
 const g=new Surface()
 for(let side of [-1,1]){
 if(bird){
 g.grid(5,3,(u,t)=>g.add(V(side*u,.19*sin(u*PI),(.51-t)*.59*(1-u*u)+.26*u*u),tone(0xfbecce,.63+.37*t),u,t))
 }else{
 for(let k of [0,1]){
 g.grid(10,10,(u,t)=>{
 let q=u*PI,a=sin(q)**.52
 let x=.021+u*(k?.65:1),z=k?.21+.27*a*(2*t-1):.06-.56*u+.45*a*(2*t-1)
 let c=blendWing(t,u,k)
 g.add(V(side*x,.08*sin(u*PI),z),c,u,t)
 })
 }
 }
 }
 return g.build()
}
function blendWing(t,u,k){
 let ring=hypot((t-.46)*1.21,(u-.73)*1.43)
 let spot=ring<.118?0x112226:ring<.172?0xf7d15d:0
 return spot||((u>.84&&u<.96&&Math.sin(32*t)>0)?0xe3ffca:(t<.13||t>.91||u>.87||u<.11||Math.sin(t*29+u*3)>.91)?0x112327:k?0x56ac64:0x62ecae)
}
const vert=`
uniform float clockT,moon,slice,wind,rain;
varying vec3 C;
void main(){
 vec3 p=position,home=instanceMatrix[3].xyz;
 float seed=home.x*2.41+home.y*1.21;
 float t=clockT*(1.+.18*sin(seed))+seed;
 #ifdef BIRD
 float flutter=sin(t*4.62)*.59;
 vec3 offset=vec3(20.*sin(.24*t),2.*cos(.81*t),20.*cos(.24*t));
 float bearing=.24*t-1.57;
 #else
 float flutter=sin(t*23.)*1.14+.34;
 vec3 offset=vec3(.79*sin(t*1.42),.4*sin(t*2.14)+.19*cos(t*4.1),.57*cos(t*1.42));
 offset.x+=wind*.137*cos(t*2.421);
 offset.y-=rain*1.157;
 float bearing=t*1.42-1.57;
 #endif
 p.y+=abs(p.x)*sin(flutter);
 p.x*=cos(flutter);
 p.xz=mat2(cos(bearing),-sin(bearing),sin(bearing),cos(bearing))*p.xz;
 vec4 w=instanceMatrix*vec4(p,1.);
 w.xyz+=offset;
 gl_Position=w.y>slice?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*w;
 C=color*instanceColor*(.72+.31*cos(flutter))*(1.-.36*moon);
}`
const dustV=`
uniform float clockT,moon,height,slice,wind;
varying vec3 C;
void main(){
 vec3 p=position;
 float t=clockT*.41+position.z*4.;
 p+=vec3(1.54*wind*sin(t),cos(t*1.78),sin(t*.88));
 vec3 anchor=cameraPosition;
 p=anchor+mod(p-anchor+vec3(33.,17.,33.),vec3(66.,34.,66.))-vec3(33.,17.,33.);
 vec4 q=viewMatrix*vec4(p,1.);
 gl_Position=p.y>slice?vec4(2.,2.,2.,1.):projectionMatrix*q;
 float flick=.56+.44*sin(t*6.);
 float fade=smoothstep(2.,6.,-q.z)*(1.-smoothstep(13.,29.,length(q.xyz)));
 C=color*flick*fade*(.56+moon*1.48);
 gl_PointSize=clamp(height*projectionMatrix[1][1]*(.033+.088*moon)/(-q.z),1.,24.);
}`
export function life(app){
 srand(76137)
 for(let bird of [false]){
 const shader=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:app.u,defines:bird?{BIRD:1}:{},vertexShader:vert,fragmentShader:'varying vec3 C;void main(){gl_FragColor=vec4(C,1.);}'})
 let n=bird?43:93,o=new T.InstancedMesh(wing(bird),shader,n)
 for(let i=0;i<n;i++){
 let x=rnd(-17,17),z=rnd(64,121),y=rnd(.62,7)
 if(i<18){x=rnd(3.1,7.9);z=rnd(109,119);y=rnd(2.6,5.31)}
 if(i>=18&&i<27){x=rnd(-9,-4);z=rnd(112,121);y=rnd(3,8)}
 if(i>=78&&i<85){x=rnd(-6.02,-5.246);z=rnd(120.32,122.49);y=rnd(5.6,6.3)}
 if(i>=85&&i<89){x=rnd(-6.41,-4.77);z=rnd(115.57,117.99);y=rnd(2.2,3.02)}
 if(i>=89){x=rnd(5.77,8.19);z=rnd(112.3,116.51);y=rnd(3.42,4.93)}
 if(bird){x=rnd(-52,52);y=rnd(31,68);z=rnd(16,44)}
 let size=bird?rnd(.22,.57):i>=78?rnd(.108,.228):rnd(.052,.177)
 o.setMatrixAt(i,new T.Matrix4().makeScale(size,size,size).setPosition(x,y,z))
 o.setColorAt(i,new T.Color(i>=78?pick([0x729647,0xaaba83,0x719b5a,0xb8b877]):bird?0x987753:pick([0xffffff,0xccfebb,0x5befff,0x9ecfff])))
 }
 o.frustumCulled=false;app.scene.add(o)
 }
 const p=[],c=[]
 for(let i=0;i<2700;i++){
 p.push(rnd(-33,33),rnd(-17,17),rnd(-33,33))
 c.push(...tone(pick([0xffff9c,0xffbe4e,0x67e5b3]),rnd(.44,1.18)))
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const m=new T.ShaderMaterial({vertexColors:true,uniforms:app.u,vertexShader:dustV,fragmentShader:`varying vec3 C;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(C*(exp(-r*8.)+.31*(1.-smoothstep(.05,.15,r))),1.);}`,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 let motes=new T.Points(g,m);motes.frustumCulled=false;app.scene.add(motes)
}
