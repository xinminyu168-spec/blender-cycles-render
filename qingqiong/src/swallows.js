// River swallows. The lowest flight line follows the water level. Dipping
// the beak, sound, the expanding wake and a passing threat share one event.
import {T,V,Surface,tau,PI,rot,ss,mix,abs,hypot,cos,sin,clamp,hash,tone,max,min,up} from './mesh.js'

function body(){
 const g=new Surface()
 const navy=0x132943,teal=0x267490,cream=0xffe3bc,rust=0xbc5434,umber=0x172236
 function egg(x,y,z,w,h,r,col,bottom=col){
 g.grid(12,9,(u,v)=>{
 let a=tau*u,t=PI*v
 let pt=V(x+w*sin(t)*cos(a),y-h*cos(t),z+r*sin(t)*sin(a))
 g.add(pt,tone(v<.5?bottom:col,.63+v*.549),0,0)
 })
 }
 egg(0,.001,0,.029,.026,.075,teal,cream)
 egg(0,.013,.057,.027,.024,.034,navy,rust)
 egg(0,-.001,.032,.025,.023,.043,navy,cream)
 egg(0,.027,.067,.021,.011,.012,rust)
 g.grid(9,4,(u,v)=>{
 let a=u*tau,r=.012*(1-v)
 g.add(V(r*cos(a),.005+r*.53*sin(a)-.005*v,.08+v*.033),0x251a19)
 })
 for(let s of [-1,1]){
 egg(.021*s,.017,.067,.00618,.0063,.0065,0x080509)
 egg(.026*s,.02,.068,.0015,.00151,.0018,0xf2edd1)
 // The outer primaries sweep back and overlap. Joint weights are
 // interpolated on the wing instead of flapping the entire mesh.
 g.grid(23,8,(u,v)=>{
 let a=.046+.016*sin(u*3.61)-.108*u*u
 let w=.005+.077*(1-u**3.2)+.013*sin(PI*u)
 let p=V(s*(.012+.181*u),.009+.013*sin(v*PI)+.02*sin(PI*u)-.013*u*u,a-v*w)
 let c=v>.64?navy:v<.16?teal:0x214662
 g.add(p,tone(c,.88+.26*sin(v*PI)),1,u)
 })
 for(let j=0;j<12;j++){
 let f=j/12
 g.grid(4,7,(u,v)=>{
 let a=.046+.016*sin(f*3.61)-.108*f*f
 let w=.005+.077*(1-f**3.2)+.013*sin(PI*f)
 let x=.012+.181*f+(u-.5)*.021*(1-v**3.4)+.021*f*v
 let p=V(s*x,.009+.021*sin(f*PI)-.018*f*f-.006*v+.0022*sin(u*PI),a-.654*w-.059*(1-f*.29)*v)
 g.add(p,tone(umber,.617+.428*sin(u*PI)),1,f)
 })
 }
 for(let j=0;j<6;j++)g.grid(4,7,(u,v)=>{
 let r=j/5
 let x=(1+.85*v)*(.001+r*.022)+.012*(u-.5)*(1.-v**3)
 g.add(V(s*x,.003-.014*v+.021*r*v,-.036-(.061+.073*r**3.6)*v),r>.31&&r<.95&&v>.61&&v<.81?cream:navy,2,r)
 })
 }
 return g.build()
}

const flyV=`
attribute vec4 beat;
varying vec3 C,n,pos;
uniform float clockT;
void main(){
 vec3 p=position;
 float a=beat.x;
 float d=beat.z;
 float flap=beat.y;
 float r=abs(p.x);
 if(uv.x==1.){
 float h=.054+.72*flap*sin(a)+.52*d;
 float k=-.122+.965*flap*sin(a-.817)+.346*d;
 float upper=min(.075,r),lower=max(r-.075,.0);
 p.y+=sin(h)*upper+sin(k)*lower;
 p.x=sign(p.x)*(upper*cos(h)+lower*cos(k));
 p.z+=.117*cos(a-.473)*lower*flap;
 }else if(uv.x>1.5){
 p.x*=.784+.518*beat.w+.148*cos(clockT*6.71+a*.016);
 p.y+=.016*beat.w*uv.y;
 }
 p.y+=.0041*flap*sin(a-2.4);
 if(uv.x<.01)p.y-=smoothstep(.027,.104,p.z)*d*.037;
 vec4 v=instanceMatrix*vec4(p,1.);
 pos=v.xyz;
 C=color;
 n=normalize(mat3(instanceMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*v;
}`
const flyF=`
varying vec3 C,n,pos;
uniform bool reflecting;
uniform float slice,moon,datum,clipSide,cloudCover;
uniform vec3 sun;
void main(){
 if(pos.y>slice||reflecting&&(pos.y-datum)*clipSide<.002)discard;
 vec3 v=normalize(cameraPosition-pos);
 float l=.41+.69*abs(dot(n,sun));
 float flare=pow(max(.0,dot(normalize(v+sun),n)),31.);
 vec3 blue=vec3(.136,.389,.53)*flare;
 gl_FragColor=vec4((C*l+blue)*(1.-cloudCover*.47)*mix(vec3(1.),vec3(.29,.38,.61),moon),1.);
}`

export function swallows(app){
 const lanes=[],geom=body()
 function lane(x,y,z,rx,rz,theta,count,speed,local=false){
 for(let j=0;j<count;j++){
 let i=lanes.length,offset=1.41*j+.11*i
 lanes.push({x,y,z,c:cos(theta),s:sin(theta),rx:rx*(1+.122*hash(i,3)),rz:rz*(1+.16*hash(i,7)),a:offset,
  i,local,skim:(j%2===0?.19:PI+.29)+.361*hash(i,4),sgn:i%3===2?-1:1,speed:speed*(1+.12*hash(i,12)),cool:-4,lastY:8,p:V(),size:1.07+.318*hash(i,7)})
 }
 }
 lane(-48.65,-4.63,31.91,11.884,10.776,-.168,5,.751,true)
 lane(60.916,-4.63,-16.427,8.014,5.741,-.047,3,.959,true)
 if(app.u.regional.value){
 lane(184,-9,417,23.44,11.43,-.113,6,.517)
 lane(-1236,-9,-639,31.15,15.71,.146,5,.374)
 lane(-1052,-9,364,27.61,13.6,.32,6,.483)
 }
 let o=new T.InstancedMesh(geom,new T.ShaderMaterial({vertexShader:flyV,fragmentShader:flyF,side:T.DoubleSide,vertexColors:true,uniforms:app.u}),lanes.length)
 let beat=new T.InstancedBufferAttribute(new Float32Array(lanes.length*4),4)
 geom.setAttribute('beat',beat)
 o.frustumCulled=false;o.castShadow=true;o.name='雨燕 · 掠水'
 app.scene.add(o)
 const M=new T.Matrix4(),scale=V(),u=V(),d=V(),d2=V(),p=V(),q=V()
 let ring=3
 function at(v,t,Q){
 let {x,y,z,c,s,a,i,rx,rz,sgn,skim,speed}=v
 let b=a+t*speed*sgn+.089*sin(.783*t+i)
 let f=cos(b-skim),jump=1.-ss(.781,1.,f)
 let r=1.+.042*sin(1.044*t+i)
 let h=.035*v.size+(1.-f)*(1.093+.578*cos(.711*t+i)) +jump*(.769+.537*sin(.84*t+3*i)+.477*sin(1.961*t+i))
 h+=.616*ss(.31,.96,app.u.rain.value)+.94*app.u.moon.value
 let l=r*rx*sin(b),m=r*rz*cos(b)
 return Q.set(x+c*l-s*m,y+h,z+s*l+c*m)
 }
 app.riverbirds={lanes,dips:0}
 return (t,eye)=>{
 let n=0
 for(let v of lanes){
 if(hypot(v.x-eye.x,v.z-eye.z,v.y-eye.y)>126+v.rx){v.lastY=8;continue}
 at(v,t,p);at(v,t-.019,u)
 d.subVectors(at(v,t+.019,q),u).normalize()
 d2.subVectors(at(v,t+.172,q),at(v,t+.134,u)).normalize()
 let bank=clamp((d2.x*d.z-d2.z*d.x)*4.79,-.99,.99)
 let hit=p.y-v.y,dip=1-ss(.05,.273,hit)
 // A brief contact only on descent. Nearby insects move out of the way
 // and the larger fish change direction before the first ring dissipates.
 if(hit<.084&&v.lastY>.081&&t-v.cool>.831){
 v.cool=t;app.riverbirds.dips++
 app.minorImpact?.(p,t,.296,v.y)
 app.u.rings.value[ring].set(p.x,p.z,t,.293)
 ring=(ring+1)%6
 if(v.local&&v.x<0){
 app.strike?.(p,t)
 app.wave.pulse(p.x,p.z,-.037,.179)
 }
 app.dipCall?.(p)
 }
 v.lastY=hit;v.p.copy(p)
 if(hit<.481)app.waders.push(v.p)
 let q0=rot(-Math.asin(clamp(d.y,-1,1)),Math.atan2(d.x,d.z),-bank*(1.-dip*.69))
 o.setMatrixAt(n,M.compose(p,q0,scale.setScalar(v.size)))
 let beatRate=(1.-dip*.953)*ss(-.66,.42,sin(t*2.31+v.i)+.44*d.y)
 beat.setXYZW(n++,t*(48.61+2.11*hash(v.i,8))+v.i*3.44,beatRate,dip,abs(bank))
 }
 o.count=n;o.visible=!!n;o.instanceMatrix.needsUpdate=beat.needsUpdate=true
 }
}
