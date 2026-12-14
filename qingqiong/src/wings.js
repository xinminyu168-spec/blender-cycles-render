// Plumage built around a continuous body and a swept neck.
// The inner wing drives the stroke. Wrists follow, and the longest primaries
// bend last. The path tangent supplies yaw and pitch, curvature supplies roll.
import {T,V,Surface,mix,ss,up,PI,tau,clamp,rnd,srand,rot,cos,sin,max,min,abs,hypot,align,tone,blend,circle,sweep,shapes} from './mesh.js'
import {swallows} from './swallows.js'
function crane(){
 let g=new Surface()
 let white=0xfff6dd,black=0x212435,red=0xad2916
 function tissue(p,r,c){
 g.grid(13,9,(u,v)=>{
 let a=u*tau,t=v*PI,m=sin(t)
 let k=V(cos(a)*r[0]*m,-cos(t)*r[1],sin(a)*r[2]*m)
 g.add(k.add(V(...p)),tone(c,.61+.47*v),0,0)
 })
 }
 function taper(path,c){
 sweep({surf:()=>g},path,c,'solid',8,11,{tile:.48})
 }
 tissue([0,0,0],[.103,.123,.363],white)
 tissue([0,.023,-.24],[.083,.063,.166],black)
 taper([[0,.013,.198,.094],[0,.027,.32,.061],[0,.048,.529,.039],[0,.067,.731,.038]],black)
 taper([[0,.061,.287,.057],[0,.084,.433,.041],[0,.09,.642,.032],[0,.093,.716,.03]],white)
 tissue([0,.077,.714],[.06,.066,.098],white)
 tissue([0,.126,.707],[.051,.023,.061],red)
 taper([[0,.079,.774,.024],[0,.075,.91,.016],[0,.063,1.049,.001]],0xb99546)
 for(let side of [-1,1]){
 tissue([side*.053,.097,.745],[.012,.012,.012],0x0e1013)
 taper([[side*.038,-.049,-.23,.019],[side*.051,-.087,-.54,.014],[side*.067,-.127,-.94,.007]],black)
 for(let i=-1;i<=1;i++)taper([[side*.066,-.127,-.93,.007],[side*.074+i*.018,-.14,-1.04,.002]],0x3b3027)
 // The wing root is cambered. Distinct overlapping feathers form a scalloped outline.
 let base=g.p.length/3
 g.grid(22,6,(u,v)=>{
 let edge=.113+.17*sin(u*PI*1.31)-.1*u
 let width=(.36+.076*sin(PI*u))*max(.01,sin((1.21+u*1.89)))**.373
 let p=V(side*(.043+u*.984),.027+.066*sin(v*PI)+.021*sin(u*4.1),edge-v*width)
 g.add(p,tone(white,.86+.126*sin(PI*v)),1,u)
 })
 for(let i=0;i<24;i++){
 let t=i/23,a=.131+.144*sin(t*PI*1.31)-.106*t
 let radius=.24+.122*t,offset=i<12?-.19+.18*t:.43*(t-.53)
 let c=i<14?0xffffee:0x191e2b
 g.grid(4,7,(u,v)=>{
 let s=u*2-1,shape=.049*max(.0,sin(v*2.71+.36))**.61
 let x=.058+t*.964+offset*v+shape*s
 let y=.052+.029*sin(v*PI)+.017*sin(u*PI)-v*v*.014
 let z=a-.149-v*radius*(1-.19*t*t)+s*.036*t
 g.add(V(x*side,y,z),tone(c,.72+.21*sin(PI*u)+.056*sin(i)),1,x)
 })
 }
 for(let j=0;j<9;j++){
 g.grid(3,4,(u,t)=>{
 let x=(j+u-4.5)*.016*t
 g.add(V(side*x,.047-.074*t,-.23-.29*t),tone(0x232534,.72+.18*sin(j)),0,0)
 })
 }
 }
 return g.build()
}
export function birds(app){
 const shape=crane(),skimming=swallows(app)
 const material=new T.ShaderMaterial({uniforms:app.u,vertexColors:true,side:T.DoubleSide,vertexShader:`
 uniform float clockT;varying vec3 C;varying vec3 worldPos;
 void main(){
 vec3 p=position;
 float t=clockT+float(gl_InstanceID)*1.791;
 float flap=t*12.43+sin(t*.576+1.14);
 float beating=smoothstep(-.91,.31,sin(t*1.34));
 float r=abs(p.x),outer=max(.0,r-.49);
 if(r>.106&&p.z>-.69&&p.z<.49){
 float inner=.168+.687*sin(flap)*beating;
 float wrist=-.138+.91*sin(flap-1.17)*beating;
 float u=min(.49,r);
 p.y+=sin(inner)*u+sin(wrist)*outer;
 p.x=sign(p.x)*(cos(inner)*u+cos(wrist)*outer);
 p.z+=.132*outer*cos(flap-.54)*beating;
 p.y+=.137*outer*sin(flap+2.*p.z-1.77)*beating;
 }
 p.y+=.037*sin(flap-2.27)*beating;
 vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);
 worldPos=w.xyz;
 C=color*(.81+.26*max(.0,sin(flap+1.054))+.12*p.y);
 gl_Position=projectionMatrix*viewMatrix*w;
 }
 `,fragmentShader:`
 uniform float moon,cloudCover,slice,clipSide,datum;uniform bool reflecting;
 varying vec3 C;varying vec3 worldPos;
 void main(){
 if(worldPos.y>slice||reflecting&&(worldPos.y-datum)*clipSide<.004)discard;
 vec3 tint=C*mix(vec3(1.07,1.04,1.),vec3(.36,.52,.79),moon)* (1.-cloudCover*.22);
 gl_FragColor=vec4(tint,1.);
 }`})
 let lists=[
 [5,1.19,(t,i)=>V(46*sin(t*.18+.07),13.41+sin(t*.62)*2.32+i*.25,79.4+9.71*cos(t*.18)+2.076*sin(t*.67))],
 [8,1.03,(t,i)=>V(53.21*sin(t*.131-2.09),36.62+2.43*cos(t*.29)+i*.21,46.26+11.78*cos(t*.131-2.09))],
 [4,.934,(t,i)=>V(-48.82+14.34*sin(t*.361-.327),-.41+.906*sin(t*.682)+1.63*cos(t*.361-.327),31.52+14.27*cos(t*.361-.327))],
 [3,.817,(t,i)=>V(-49.43+14.491*sin(t*.412+1.776),5.24+1.07*sin(t*.94),29.66+15.32*cos(t*.412+1.776))],
 [7,1.61,(t,i)=>V(57*sin(t*.146+.73),80.8+3.41*cos(t*.38),59.79+13.34*cos(t*.146+.73))],
 [4,1.071,(t,i)=>V(47+10.7*sin(t*.357+.14),8.97+1.23*cos(.68*t),44.213+8.37*cos(t*.357+.14))]
 ]
 if(document.body.dataset.world==='1')lists.push(
 [7,1.47,(t,i)=>V(155+49*sin(t*.16+1.22),27.43+2.95*sin(.38*t),400+28*cos(t*.16+1.22))],
 [12,1.934,(t,i)=>V(538+74*sin(t*.164),10254+2.13*sin(t*.56+i*.27),896+36*cos(t*.164))],
 [9,3.7,(t,i)=>V(396+148*sin(t*.079),10156+13*sin(.16*t),673+57*cos(t*.079))],
 [8,1.19,(t,i)=>V(-1239+47*sin(t*.161),24+3*cos(t*.69),-632+34*cos(t*.161))])
 const waders=app.waders=[],positions=app.flocks=[]
 let groups=lists.map(([count,size,path])=>{
 let o=new T.InstancedMesh(shape,material,count);o.frustumCulled=false;o.castShadow=true;app.scene.add(o)
 return {o,count,size,path}
 })
 let m=new T.Matrix4(),v=V()
 return (time,eye)=>{
 waders.length=0;positions.length=0
 for(let {o,count,size,path} of groups){
 o.visible=eye.distanceTo(path(time,0))<(size>2?1409:392)
 if(!o.visible)continue
 for(let i=0;i<count;i++){
 let j=Math.ceil(i*.5),t=time-j*.266+.056*cos(i)
 let p=path(t,i),dir=path(t+.12,i).sub(p).normalize()
 let lateral=V(dir.z,0,-dir.x).normalize()
 p.addScaledVector(lateral,(i%2?-1:1)*j*(1.821*size+.229*cos(i+time*.228)))
 p.y+=.374*sin(i+time*.463)+.35*j
 const future=path(t+.5,i).sub(path(t+.42,i)).normalize()
 let bank=clamp((future.x*dir.z-future.z*dir.x)*2.1,-.54,.54)
 let q=rot(-Math.asin(clamp(dir.y,-1,1)),Math.atan2(dir.x,dir.z),-bank)
 v.setScalar(size*(1+.136*sin(i*4.32)))
 positions.push(p)
 if(p.x< -25&&p.x> -78&&p.y<2.1)waders.push(p)
 o.setMatrixAt(i,m.compose(p,q,v))
 }
 o.instanceMatrix.needsUpdate=true
 }
 skimming(time,eye)
 }
}
