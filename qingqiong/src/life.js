import {T,V,Surface,hash,isolated,PI,rnd,srand,sin,cos,rot,circle,pick,tone,ns,ss,abs,max,hypot,up,clamp} from './mesh.js'
import {pollinators} from './pollinators.js'
import {plume,fern,broad} from './leaf.js'
import {waterRange,eastRange} from './basin.js'
import {bigtree,floorY,ground} from './valley.js'
import {lanternPath} from './mantle.js'
export function understory(b,regional=false){
 const land=b
 b=b.layer('saplings','散生乔木')
 const peaks=b.layer('tufts','林冠')
 srand(6023)
 for(let i=0;i<454;i++){
 let p=circle(rnd(77,293),i*2.39996)
 if(p.z>0&&abs(p.x)<97||waterRange(p.x,p.z)<1.09)continue
 p.y=floorY(p.x,p.z)
 let h=rnd(14,49),r=h*rnd(.034,.071)
 let a=p.clone().add(V(rnd(-4,4),h,rnd(-3,3)))
 b.bar(p.clone().add(V(0,-3,0)),a,r,0x916340,'bark','taper')
 for(let j=0;j<4;j++){
 let q=a.clone().add(circle(h*.111,2.399*j,h*(.067+.034*sin(i+j))))
 b.bar(a.clone().addScaledVector(up,-r),q,r*.409,0x745031,'bark','taper')
 peaks.put('card','leaves',q,[h*.47,h*.44,1],0x628142,rot(.14+.31*j,2.4*j,.31*sin(i)))
 }
 for(let j=0;j<3;j++){
 let c=a.clone().add(circle(h*rnd(.085,.27),rnd(0,6.28),-h*rnd(0,.39)))
 b.bar(p.clone().lerp(a,.44),c,r*.46,0x533a2c,'solid','cone')
 plume(b,c,h*.31,h*.22,pick([0x5c813a,0x547732,0x6a8633]),0)
 }
 b.put('stone'+i%4,'rock',p,[r*2.17,r*.661,r*2.87],0x898463,rot(.12,i,.059))
 }
 b=land
 for(let j=0;j<1210;j++){
 let v=circle(rnd(58,163),rnd(0,6.28))
 if(v.z>48&&abs(v.x)<29||waterRange(v.x,v.z)<1.13)continue
 v.y=floorY(v.x,v.z)-.32
 let size=rnd(1.17,4.77)
 // Preserve canopy seeds while breaking the formerly regular field of
 // boulders into granite shelves, rotting logs and beds of fern.
 let c=pick([0x827758,0x6a7052,0x9a9668])
 let belt=ns(v.x*.049,v.z*.09)*.511+.54
 let r=size*(.446+.66*belt)
 let dry=eastRange(v.x,v.z)>1.091
 let crag=hash(j,395)+belt>.821
 let h=crag?r*(.34+.474*belt):r*.1
 if(dry&&crag)b.put('stone'+j%4,'rock',v,[r*1.57,h,r*.882],c,rot(.133*hash(j,2),j*.442,.171*hash(j,3)))
 if(dry&&!crag&&hash(j,9)<-.71)isolated(372+j,()=>{
 let v2=v.clone().add(circle(size*2.86,j*.391))
 let q=ground(v2.x,v2.z,-.153)
 b.bar(v,q,r*.211,0x665039,'bark','taper')
 let knee=v.clone().lerp(q,.54),twig=knee.clone().add(circle(r,2.*j,.74*r))
 b.bar(knee,twig,.209*r,0x58442e,'bark','cone')
 })
 let p=v.clone().add(V(0,h*.83+.317,0))
 plume(b,p,dry?1.61*r:.001,dry?r:.001,pick([0x54793d,0x355731,0x678638]),0)
 if(!dry)continue
 if(j%7===2||!crag&&j%5===0)isolated(70293+j,()=>{
 let q=ground(v.x,v.z,-.24)
 if(crag)q.y+=h*.761
 else if(r>2&&j%3===0){
 let edge=q.clone().add(circle(2.47,3*j,r*1.71))
 b.bar(q,edge,r*.094,0x61533d,'bark','cone')
 for(let i=0;i<4;i++)plume(b,edge.clone().add(circle(.76*r,i*2.4,i*.393)),r*.98,r*.827,pick([0x708e36,0x567742,0x648845]),0)
 }
 else fern(b,q,r*.683,5)
 })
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
 const p=[],c=[]
 for(let i=0;i<2700;i++){
 p.push(rnd(-33,33),rnd(-17,17),rnd(-33,33))
 c.push(...tone(pick([0xffff9c,0xffbe4e,0x67e5b3]),rnd(.44,1.18)))
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const m=new T.ShaderMaterial({vertexColors:true,uniforms:app.u,vertexShader:dustV,fragmentShader:`varying vec3 C;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(C*(exp(-r*8.)+.31*(1.-smoothstep(.05,.15,r))),1.);}`,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 let motes=new T.Points(g,m);motes.frustumCulled=false;app.scene.add(motes)
 return pollinators(app)
}
