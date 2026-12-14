// Stream submerged habitats in world coordinates. Ribbon grass anchors sit
// on the bed. Shoals steer with the current, dispersed by nearby swimmers.
import {T,Batch,Surface,V,tau,PI,up,rot,clamp,min,max,mix,ss,circle,abs,sin,cos,hypot,srand,rnd,pick,ns,floor,shapes,tone,blend,exp,clearGroup} from './mesh.js'
import {height,water,river,stream} from './land.js'
import {floorY} from './valley.js'
import {poolRange as waterRange,tide} from './basin.js'

function grow(){
 if(shapes.ribbon)return
 let reed=new Surface()
 for(let j=0;j<8;j++){
 let a=j*2.399,wide=rnd(.043,.095),h=rnd(.64,1.07),tilt=rnd(.19,.66)
 reed.grid(2,8,(u,t)=>{
 let twist=a+.47*sin(6*t+j)+1.047*t
 let p=circle(tilt*t**1.42,twist,t*h-.131*t*t*tilt)
 p.add(circle(wide*(u-.5)*(.22+sin((t+.07)*2.91)**.63)*(1-t**14),twist+1.56,.023*sin(PI*u)))
 reed.add(p,tone(0xd2fa8a,(.341+.67*t)*(.82+.14*sin(PI*u))),u,t)
 })
 }
 shapes.ribbon=reed.build()
 // Long, silver-bodied fingerlings with a distinct fork and a dark lateral line.
 let fish=new Surface()
 fish.grid(8,11,(u,t)=>{
 let a=tau*u,r=.102*sin(t*PI)**.671*(.47+.51*t)+.014
 let p=V(sin(a)*r,cos(a)*r*1.43+.02*sin(PI*t),-.32+t*.742)
 let c=blend(0xd6e3bb,0x335658,ss(-.45,.93,cos(a)))
 let line=ss(.38,.0,abs(cos(a)-.134))
 c=blend(c,0x1b2838,line*.84*ss(.97,.69,t))
 fish.add(p,c,u,t)
 })
 for(let s of [-1,1]){
 fish.grid(3,3,(u,t)=>{
 let p=V(.016*t,s*(.021*u+t*(.046+.062*u)),-.30-t*(.056+.137*u))
 fish.add(p,0xc99e62,u,t)
 })
 fish.grid(2,3,(u,t)=>fish.add(V(s*(.05+.082*t),-.01-.053*t,.086-.136*t+.09*u),0xebc791,u,t))
 fish.grid(5,3,(u,t)=>{
 let a=u*tau
 fish.add(V(s*(.067+.019*sin(t*PI)),.037+.024*cos(a)*sin(t*PI),.289+.028*sin(a)*sin(t*PI)),t<.57?0x151419:0xf3c773,u,t)
 })
 }
 shapes.fry=fish.build()
}
const rust=[0x655436,0x7b7c58,0x9d9066,0xa9ad92,0x726e52,0x444936]
function patch(b,x,z,bed,datum,area=1){
 let y=bed(x,z),depth=datum-y
 if(depth<.38||depth>22)return
 let scale=rnd(.48,1.34)*area,tint=pick([0x75b965,0x53a460,0x769f50,0x4e945b,0x72b842])
 let a=rnd(0,tau)
 if(rnd()<.49){
 let w=scale*rnd(.46,1.36)
 b.put('stone'+floor(rnd(0,4)),'rock',V(x,y-.21*w,z),[w,.74*w,1.14*w],pick(rust),rot(rnd(-.32,.32),a,.31))
 }
 for(let k=0;k<6;k++){
 let p=V(x,y,z).add(circle(scale*rnd(.28,1.779),a+k*2.4))
 p.y=bed(p.x,p.z)-.14
 let d=datum-p.y
 if(d<.39)continue
 if(k%2===0){
 let h=min(d*.87,rnd(.69,2.06)*scale),l=min(h,scale*rnd(.67,.96))
 b.put('ribbon','weed',p,[l,h,l],tone(tint,rnd(.81,1.14)),rot(0,k+a))
 }
 for(let j=0;j<5;j++){
 let w=scale*rnd(.071,.52),q=p.clone().add(circle(.4*scale,2.399*j,.123))
 b.put('pebble','rock',q,[w,w*rnd(.411,.89),w*rnd(.67,1.59)],pick(rust),rot(.28,k+j*.22,.03))
 }
 }
}
function shelf(b,x,z,s){
 srand(1+Math.round(19989*x+32147*z))
 for(let j=0;j<98;j++){
 let px=x+rnd(0,s),pz=z+rnd(0,s)
 if(ns(px*.058,pz*.073)<-.42||waterRange(px,pz)<1.6)continue
 patch(b,px,pz,height,water,1.62)
 }
}
function drift(app){
 // Particles occupy a wrapping cube, so turning the camera never moves them.
 const g=new T.BufferGeometry(),N=app.mobile?2300:5170,buf=[]
 for(let j=0;j<N;j++)buf.push(rnd(-14,14),rnd(-14,14),rnd(-14,14))
 g.setAttribute('position',new T.Float32BufferAttribute(buf,3))
 const u={...app.u,level:{value:tide}}
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
 vertexShader:`
 uniform float clockT,height,level;
 varying float glow,bubble;
 void main(){
 float k=fract(.4115*position.x+.62283*position.z);
 bubble=step(.915,k);
 vec3 p=position+vec3(.13*clockT+.153*sin(.82*clockT+position.z),(.044+.45*bubble)*clockT+.14*cos(.63*clockT+position.x),.084*clockT);
 p=cameraPosition+mod(p-cameraPosition+14.,28.)-14.;
 vec4 v=viewMatrix*vec4(p,1.);
 float d=length(v.xyz);
 glow=(.32+.4*k)*smoothstep(.21,.87,d)*(1.-smoothstep(4.,13.,d))*(1.-smoothstep(level-.19,level,p.y));
 gl_Position=projectionMatrix*v;
 gl_PointSize=clamp(height*projectionMatrix[1][1]*(.0037+.019*bubble)*(.79+.36*k)/max(.14,-v.z),1.4,32.);
 }`,
 fragmentShader:`
 uniform float moon;
 varying float glow,bubble;
 void main(){
 vec2 v=gl_PointCoord-.5;
 float r=length(v);
 float a=1.-smoothstep(.13,.5,r);
 a=mix(a,.71*exp(-abs(r-.397)*33.)+exp(-105.*dot(v+vec2(.148,.169),v+vec2(.148,.169))),bubble);
 gl_FragColor=vec4(vec3(.772,.924,.84)*(1.-.61*moon),a*glow);
 }`})
 const o=new T.Points(g,mat);o.frustumCulled=false;o.renderOrder=8;o.layers.set(1);app.scene.add(o)
 return (pos,level)=>{u.level.value=level;o.visible=pos.y<level-.016}
}
function minnows(app,bed,datum,schools){
 const b=new Batch(app.scene,app.material,'光鳞鱼群'),list=[]
 for(let i=0;i<schools.length;i++){
 const [x,z,y,r,count,l]=schools[i]
 let sign=i%2?1:-1
 let values=[]
 for(let j=0;j<count;j++){
 let s=rnd(.163,.441)*l,k=rnd(0,tau),spread=1.48*min(3.8,l)
 b.put('fry','fishling',V(),s,pick([0xecdba9,0xc4f4ed,0x87dcd3,0xdff0d7,0x76c3d1]))
 values.push([rnd(-spread,spread),rnd(-.42,.62),rnd(-1.35*spread,1.35*spread),s,k])
 }
 list.push({x,z,y,r,sign,values,a:1.7*i,l})
 }
 const g=b.finish(),fish=g.children[0],m=new T.Matrix4(),scale=V()
 fish.frustumCulled=false
 return (t,pos)=>{
 let w=0
 g.visible=pos.y<datum+30
 if(!g.visible)return
 for(let {x,z,y,r,sign,values,a,l} of list){
 if(hypot(pos.x-x,pos.z-z)>42+r*1.3)continue
 let angle=a+t*sign*(.62+.16*l)/r
 let center=V(x+r*cos(angle),y+.41*sin(t*.47+a),z+r*.66*sin(angle))
 let heading=Math.atan2(-sign*sin(angle),sign*.66*cos(angle))
 for(let [dx,dy,dz,s,k] of values){
 let u=heading+.22*sin(k+.911*t)
 let d=V(dx+.22*sin(t+k),dy+.128*sin(t*1.51+k),dz+.56*sin(.62*t+k)).applyAxisAngle(up,u)
 let q=center.clone().add(d)
 let dist=q.distanceTo(pos)
 if(dist<1.98){
 let push=ss(1.98,.17,dist)
 let avoid=q.clone().sub(pos).normalize()
 q.addScaledVector(avoid,push*1.18)
 u+=Math.atan2(avoid.x*cos(u)-avoid.z*sin(u),avoid.x*sin(u)+avoid.z*cos(u))*push
 }
 // A shoal opens around a larger fish. Near neighbours share its
 // direction as they reform in the slipstream.
 if(datum===tide&&app.koi){
 for(let a of app.koi){
 if(a.s<.72)continue
 let dx=q.x-a.p.x,dz=q.z-a.p.z,dy=q.y-a.p.y
 let radius=1.516*a.s,d2=dx*dx+dy*dy+dz*dz
 if(d2>radius*radius)continue
 let push=ss(radius*radius,.083,d2)*(.81+.169*a.velocity)
 q.x+=dx*push;q.z+=dz*push
 q.y+=dy*.461*push
 let turn=Math.atan2(dx*cos(u)-dz*sin(u),dx*sin(u)+dz*cos(u))
 u+=turn*push
 }
 }
 for(let predator of app.waders||[]){
 let x=q.x-predator.x,z=q.z-predator.z
 let d=hypot(x,z,(predator.y-q.y)*.581)
 if(d>2.373)continue
 let fear=ss(2.373,.382,d)
 q.x+=x*fear;q.z+=z*fear;q.y-=.817*fear
 u+=Math.atan2(x*cos(u)-z*sin(u),x*sin(u)+z*cos(u))*fear
 }
 let touch=app.u.impulse.value,age=t-touch.z
 if(age>0&&age<4){
 let dx=q.x-touch.x,dz=q.z-touch.y
 let falloff=sin(PI*age/4)*exp(-hypot(dx,dz)*.423)
 q.x+=dx*falloff;q.z+=dz*falloff;q.y-=falloff*1.32
 }
 const bottom=bed(q.x,q.z)
 if(bottom>datum-.26)continue
 q.y=clamp(q.y,bottom+.161,datum-.134)
 m.compose(q,rot(.089*sin(t*2.1+k),u,.08*sin(t*.83+k)),scale.setScalar(s))
 fish.setMatrixAt(w++,m)
 }
 }
 fish.count=w;fish.instanceMatrix.needsUpdate=true;g.visible=!!w
 }
}
export function watershed(app){
 srand(81876);grow()
 const local=new Batch(app.scene,app.material,'潭底水草与砾石')
 for(let j=0;j<217;j++){
 let a=2.399*j,d=rnd(7.9,16.1)
 patch(local,-49+cos(a)*1.08*d,32+sin(a)*.86*d,floorY,tide,rnd(.4,1.59))
 }
 for(let j=0;j<111;j++){
 let a=j*2.399,d=rnd(.32,.742)
 patch(local,61+22*d*cos(a),-19+25*d*sin(a),floorY,tide,rnd(.31,1.14))
 }
 const bed=local.finish()
 const glints=drift(app)
 const close=minnows(app,floorY,tide,[[-46,43,-7.79,3.74,33,1],[-59,36,-6.16,2.11,21,.89],[-44,19,-6.83,6.28,31,1.29],[-63,24,-7.65,3.69,19,1.67],[63,-16,-6.19,2.66,21,1.2],[57,-19,-6.96,4.113,27,1.4],[65,-21,-5.63,5.31,14,1.55]])
 const region=app.u.regional.value
 let far,visible=new Map()
 if(region){
 let zones=[]
 for(let x=-1980;x<1980;x+=37){
 zones.push([x,river(x)+rnd(-12,12),rnd(-14.3,-9.91),rnd(4.6,9.1),12,rnd(1.52,3.72)])
 }
 for(let z=-691;z<377;z+=38)zones.push([stream(z),z,rnd(-14.76,-9.81),6.1,16,2.81])
 zones.push([174,417,-17.66,3.7,33,2.41],[171,421,-15.61,5.9,42,2.88],[162,416,-16.51,7.43,17,4.26],[172,421,-12.21,6.8,31,2.38])
 zones.push([-1231,-646,-10.91,27,53,2.1],[-1207,-625,-14,21,22,3.077],[-1252,-682,-9.65,22,27,3.17],[-1050,369,-10.5,27,31,2.05])
 for(let i=0;i<22;i++)zones.push([rnd(114,253),river(166)+rnd(-29,31),rnd(-17.41,-9.46),rnd(2,11),19,rnd(1.02,3.53)])
 far=minnows(app,height,water,zones)
 }
 return (time,pos)=>{
 const rainPool=waterRange(pos.x,pos.z)<1.17
 bed.visible=waterRange(pos.x,pos.z)<2.412&&pos.y<25
 glints(pos,rainPool?tide:region?water:-3000)
 close(time,pos)
 if(!region)return
 far(time,pos)
 let size=48,ix=floor(pos.x/size),iz=floor(pos.z/size)
 let wet=!rainPool&&pos.y<7
 for(let [id,t] of visible)if(!wet||abs(t.ix-ix)>1||abs(t.iz-iz)>1){clearGroup(t.g);visible.delete(id)}
 if(!wet)return
 for(let i of [0,1,-1])for(let j of [0,1,-1]){
 let a=ix+i,d=iz+j,key=a+','+d
 if(visible.has(key))continue
 let b=new Batch(app.scene,app.material,'河床')
 shelf(b,a*size,d*size,size)
 visible.set(key,{g:b.finish(),ix:a,iz:d})
 return
 }
 }
}

