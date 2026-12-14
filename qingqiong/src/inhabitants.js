// A lightweight articulated population, with one shared mesh for each occupation.
// Step phase derives from distance along each bridge, not the screen refresh rate.
import {T,V,shapes,rot,geo,up,align,clamp,mix,min,max,floor,sin,cos,ss,tau,PI,circle,hypot,abs,blend,tone,srand,rnd,pick} from './mesh.js'
import {homes,walkways} from './dwell.js'
import {floorY} from './valley.js'
const lr=[-1,1]
export function character(job,vendor=false){
 let pos=[],idx=[],rgb=[],norm=[],skin=[],tex=[]
 let matrix=new T.Matrix4(),M=new T.Matrix3(),p=V(),n=V()
 let joint=0
 function piece(name,x,y,z,a,b,c,col,r=rot()){
 let body=shapes[name],v=body.attributes.position,normal=body.attributes.normal,offset=pos.length/3
 matrix.compose(V(x,y,z),r,V(a,b,c));M.getNormalMatrix(matrix)
 for(let i=0;i<v.count;i++){
 p.fromBufferAttribute(v,i).applyMatrix4(matrix)
 n.fromBufferAttribute(normal,i).applyMatrix3(M).normalize()
 pos.push(...p);norm.push(...n)
 rgb.push(...tone(col,.94+.11*n.y));skin.push(joint)
 tex.push(col===0xffb64a?1:0,col===0x241b1a?1:0)
 }
 if(body.index)for(let k of body.index.array)idx.push(k+offset)
 else for(let i=0;i<v.count;i++)idx.push(i+offset)
 }
 const ball=(...args)=>piece('ball',...args)
 function line(a,b,r,c,form='pole'){
 let p=V(...a),d=V(...b),q=p.clone().lerp(d,.5)
 piece(form,...q,r,p.distanceTo(d),r,c,align(p,d))
 }
 let coat=[0x497269,0x953f2d,0x4c6657,0x8e6435][job],hair=[0x322021,0x382219,0xdddbb1,0x3b2d21][job],gold=0xd4a75a,skinC=0xe4a86f
 for(let side of lr){
 let x=.12*side
 joint=side
 line([x,.873,0],[x,.531,.017],.123,0x453728,'taper')
 joint=side*2
 line([x,.54,.014],[x,.127,0],.078,0x3a2421,'taper')
 line([x,.29,0],[x,.353,.003],.087,0x966b46)
 line([x,.199,.012],[x,.283,0],.085,0x967546)
 ball(x,.094,.061,.095,.083,.166,0x351f19)
 ball(x,.054,.071,.103,.044,.166,0x281c18)
 }
 joint=0
 piece('taper',0,.891,0,.289,.416,.208,coat)
 piece('taper',0,1.181,0,.289,.431,.194,coat,rot(0,0,PI))
 piece('taper',0,.728,0,.305,.091,.226,gold)
 piece('pole',0,.997,0,.234,.141,.183,0x6c3b24)
 ball(0,1.017,.181,.074,.063,.026,gold)
 ball(0,1.373,0,.303,.143,.224,coat)
 for(let side of lr){
 line([side*.148,1.48,.07],[-side*.064,1.141,.193],.023,0xe9b965)
 line([side*.13,1.387,-.123],[side*.165,1.068,.132],.041,0x6d4022)
 let sx=side*.226
 joint=3*side
 line([sx,1.371,0],[.341*side,1.125,.029],.123,coat,'taper')
 joint=4*side
 line([.34*side,1.16,.02],[.34*side,.938,.094],.089,0x975e35,'taper')
 line([.34*side,.993,.078],[.34*side,.964,.085],.072,gold)
 ball(.34*side,.912,.112,.071,.087,.074,skinC)
 if(!vendor&&job===1&&side===1){
 line([.34,.91,.11],[.34,.606,.13],.018,0x8a603c)
 ball(.34,.513,.13,.113,.153,.113,0xffb64a)
 for(let h of [.385,.652])piece('disc',.34,h,.13,.074,.034,.074,0x9f6230)
 }
 }
 joint=0
 if(!vendor&&(job===0||job===3)){
 piece('taper',0,1.176,-.26,.234,.446,.174,0x91532c,rot(0,0,PI))
 for(let i=0;i<6;i++){
 let r=.13+.017*i
 piece('pole',0,1.021+i*.071,-.281,r*1.15,.061,r*.79,i%2?0xa47639:0xdda650)
 }
 for(let i=0;i<9;i++){
 let p=circle(.125,i*2.4,1.416)
 ball(p.x,p.y-.018*sin(i),p.z-.265,.064,.071,.066,i%3===0?0xdb6032:0xe0ab4e)
 }
 for(let side of lr)line([.124*side,1.35,-.29],[.155*side,1.423,.13],.028,0x784a22)
 }
 if(!vendor&&job===2){
 piece('taper',0,1.222,-.247,.279,.674,.12,0xc2a651,rot(.14,0,0))
 }
 if(vendor){
 // Linen apron, seams, ties and a small purse with a horn catch.
 piece('box',0,.828,.212,.412,.406,.028,0x9a6842,rot(-.082,0))
 piece('box',0,.707,.241,.411,.038,.017,0xffd580)
 for(let s of lr){
 line([s*.191,.642,.242],[s*.191,.987,.219],.012,0xe4ac66,'thread')
 line([s*.191,.942,.216],[s*.15,1.417,.123],.019,0x946235)
 }
 ball(.215,.918,.178,.082,.119,.063,0x713323)
 ball(.215,.975,.241,.019,.019,.006,gold)
 for(let j=-3;j<=3;j++)piece('box',j*.052,.792,.241,.024,.024,.008,0xeabe5d,rot(0,0,.785))
 }
 joint=5
 ball(0,1.631,.018,.174,.201,.178,skinC)
 ball(0,1.733,-.027,.191,.167,.19,hair)
 ball(0,1.572,-.091,.182,.171,.119,hair)
 ball(0,1.847,-.104,.113,.116,.129,hair)
 piece('pole',0,1.819,-.1,.115,.043,.111,0xa97942)
 ball(0,1.593,.193,.031,.031,.022,0xda9663)
 ball(0,1.541,.176,.041,.013,.009,0x8c4833)
 for(let side of lr){
 line([.14*side,1.626,.015],[.312*side,1.789,-.08],.068,skinC,'cone')
 line([.151*side,1.641,.058],[.271*side,1.751,-.021],.033,0xc47146,'cone')
 ball(side*.17,1.586,.035,.021,.051,.021,gold)
 ball(side*.063,1.638,.175,.029,.036,.017,0x241b1a)
 ball(side*.066,1.648,.193,.011,.01,.004,0xfef1cd)
 ball(side*.064,1.683,.17,.041,.009,.01,hair,rot(0,0,.156*side))
 ball(side*.164,1.671,.051,.029,.116,.053,hair)
 }
 if(vendor){
 for(let s of lr){
 for(let i=0;i<5;i++){
 let z=.101+i*.009,dx=.145+.013*sin(2.1*i)
 ball(s*dx,1.641-i*.051,z,.025,.047,.032,hair)
 }
 line([s*.15,1.446,.12],[s*.15,1.491,.12],.032,gold)
 ball(s*.178,1.515,.054,.019,.042,.021,job%2?0x85bdb4:0xcc5124)
 }
 if(job!==3){
 ball(0,1.796,-.039,.194,.051,.192,job===0?0xad5129:0x417877)
 for(let i=-2;i<=2;i++){
 ball(i*.035,1.787,.148-.009*i*i,.011,.018,.013,gold)
 }
 }
 }
 if(job===3)piece('cone',0,1.87,-.012,.363,.265,.338,0xc28941)
 if(job===1)line([-.179,1.879,-.138],[.164,1.821,-.117],.016,gold)
 let g=geo(pos,rgb,tex,idx,norm)
 g.setAttribute('joint',new T.Float32BufferAttribute(skin,1))
 return g
}
export const skinVertex=`attribute float joint;
attribute vec3 action;
#ifdef BAZAAR
attribute vec3 errand;
varying float hem;
#endif
varying vec3 albedo,nrm,wp;
varying float lamp;
uniform float clockT;
vec3 pitch(vec3 p,float a,vec3 center){
 p-=center;p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;return p+center;
}
void main(){
 vec3 p=position;
 float gait=action.x,phase=action.y,t=clockT+action.z;
 float part=abs(joint),side=sign(joint);
 #ifdef BAZAAR
 float serving=errand.x;
 hem=errand.z;
 #endif
 float stepTime=phase+(side<0.?3.14159:0.);
 float swing=sin(stepTime);
 float raised=max(.0,-cos(stepTime));
 if(part>0.&&part<2.5){
 if(part>1.4)p=pitch(p,-.76*raised*gait,vec3(side*.12,.533,.014));
 p=pitch(p,gait*(.51*swing+.21*raised),vec3(side*.12,.881,.01));
 p.y-=.069*swing*swing*gait;
 }else if(part>2.5&&part<4.5){
 float reach=(.29+.19*sin(t*1.5))*(1.-gait);
 #ifdef BAZAAR
 reach+=serving*(side>0.?.292:.111);
 #endif
 if(part>3.6)p=pitch(p,-.476-reach*1.33,vec3(side*.341,1.151,.023));
 p=pitch(p,.39*swing*gait-reach,vec3(.21*side,1.371,0.));
 }else if(part>4.5){
 p=pitch(p,.069*sin(t*.79)-.12*(1.-gait),vec3(0.,1.396,.0));
 float a=.23*sin(t*1.12)*(.98-.51*gait);
 p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
 }
 #ifdef BAZAAR
 if(part==0.||part>=2.9){
 p=pitch(p,.16*serving,vec3(0.,.954,0.));
 float look=errand.y*(part>4.5?1.:.38);
 p.xz=mat2(cos(look),-sin(look),sin(look),cos(look))*p.xz;
 }
 #endif
 p.y+=.039*sin(phase)*sin(phase)*gait+.013*sin(t*2.81);
 p.x+=.029*cos(phase)*gait;
 wp=(instanceMatrix*vec4(p,1.)).xyz;
 albedo=color;nrm=normalize(mat3(instanceMatrix)*normal);lamp=uv.x;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
export const skinFrag=`varying vec3 albedo,nrm,wp;varying float lamp;
 uniform float moon,cloudCover,slice,clockT,datum,clipSide;
 uniform bool reflecting;
 uniform vec3 sun;
 uniform sampler2D detail;
 #ifdef BAZAAR
 uniform highp sampler3D u_trade;
 varying float hem;
 #endif
 void main(){
 if(wp.y>slice||reflecting&&(wp.y-datum)*clipSide<.004)discard;
 float nd=max(.0,dot(sun,normalize(nrm)));
 vec3 sky=mix(vec3(.41,.465,.51),vec3(1.06,1.,.83),nd*(1.-cloudCover*.74));
 float light=1.-smoothstep(.0,3.1,abs(wp.y-23.81));
 vec3 color=albedo*(sky*mix(1.,.46,moon)+vec3(.74,.35,.14)*(.256+light*.46+moon*.34));
 color*=.79+texture2D(detail,wp.xy*5.+wp.z).g*.51;
 #ifdef BAZAAR
 vec3 axis=normalize(nrm);
 vec3 uv=(wp+.052*axis-vec3(697.52,85.3,-469.02))/vec3(24.96,10.4,60.32);
 uv.x*=.5;
 vec4 dir=texture(u_trade,uv),fill=texture(u_trade,uv+vec3(.5,0.,0.));
 vec3 d=dir.rgb*2.-1.;
 float lightFace=.38*(1.-length(d))+.85*max(.0,dot(d,axis));
 vec3 halfSpot=normalize(normalize(cameraPosition-wp)+normalize(d+vec3(.0001)));
 color*=mix(vec3(1.),vec3(.53,.48,.48),moon);
 color+=albedo*vec3(1.12,.67,.34)*(.24+lightFace*dir.a*dir.a*10.42+fill.r*fill.r*1.09)*(.39+.61*fill.g);
 color+=vec3(1.,.86,.53)*pow(max(.0,dot(axis,halfSpot)),22.)*dir.a*.28;
 color*=vec3(1.+hem*.24,1.+hem*.083,1.-hem*.17);
 #endif
 if(lamp>.5)color=vec3(1.46,.71,.17);
 gl_FragColor=vec4(color,1.);
 }`
export function residents(app){
 srand(878779)
 const routes=[]
 for(let i=0;i<walkways.length;i++){
 let {Q,dx,dy,ang}=walkways[i],len=hypot(dx,dy)
 if(dx<2.43)continue
 let speed=.72+rnd(.031,.24)
 routes.push({job:i%4,len,speed,ang,bridge:true,give:(i%2?1:-1),fn:t=>Q(t,(i%2?1:-1)*.13,.014),size:rnd(.373,.452)})
 }
 for(let h of homes){
 let sign=h.id%2?1:-1,q=h.p.clone().add(V(h.w*.117*sign,.036,h.d*.313))
 routes.push({job:(h.id+1)%4,len:0,ang:sign*.69,fn:t=>q,size:.414})
 }
 for(let i=0;i<9;i++){
 let z0=74.72+i*.48,l=rnd(1.9,4.13),x=i%2?rnd(.84,1.214):rnd(-1.18,-.73)
 let speed=rnd(.611,.913),size=rnd(.361,.446)
 if(i===1||i===4)routes.push({job:i%4,len:l,speed,ang:0,fn:t=>{let z=z0+t*l;return V(x,floorY(x,z)+.117,z)},size})
 if(i===6||i===7){
 const a=i===6?-1:1
 routes.push({job:i%4,len:4.03,speed,ang:0,fn:t=>{let z=131.96+4.03*t,x=a*(1.39+.139*sin(t*PI));return V(x,floorY(x,z)+.122,z)},size})
 }
 if(i===8||!i){
 const a=i===8?-1:1
 routes.push({job:i%4,len:3.517,speed,ang:0,fn:t=>{let z=87.8+3.517*t,x=4.21*a;return V(x,floorY(x,z),z)},size})
 }
 }
 for(let [z,h,r] of [[53.14,6.84,7.55],[25.37,23.76,6.42],[41.91,12.21,4.31],[37.53,15.81,4.16]]){
 for(let s of lr)routes.push({job:s>0?1:3,len:r*.78,speed:.831,ang:PI*.5*s,fn:t=>V(s*r*(.19+.77*t),h+.056,z),size:.418})
 }
 for(let [z,h,l,d] of [[74.47,-2.7,11.12,5.062],[61.95,2.362,7.38,4.478],[43.334,6.84,9.154,5.37],[36.92,12.21,6.74,3.6],[32.76,15.81,13.547,7.95]]){
 let x=z>50?0:z>41?3.01:z>35?-2.821:2.936
 let side=x>0?1:-1
 routes.push({job:z>40?1:3,len:l,speed:.632,ang:PI,side,fn:t=>V(x+side*.104,h+.113+t*d,z-t*l),size:.41})
 }
 for(let [x,y,z,ang,job] of [[-2.929,6.932,48.528,-.62,2],[3.606,6.932,48.574,.31,1],[-3.329,12.304,34.249,-2.819,3],[2.115,15.902,29.518,2.9,1],[-4.789,23.852,18.264,-1.46,3],[4.516,23.852,20.741,1.75,2],[-3.711,23.852,15.782,-.78,1]]){
 routes.push({job,len:0,ang,fn:()=>V(x,y,z),size:.431})
 }
 routes.push({job:2,len:0,ang:.87,fn:()=>V(-48.12,-.763,32.77),size:.428})
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:skinVertex,fragmentShader:skinFrag,vertexColors:true,uniforms:app.u})
 let groups=[]
 for(let i=0;i<4;i++){
 let track=routes.filter(a=>a.job===i)
 let g=character(i),mesh=new T.InstancedMesh(g,mat,track.length)
 let action=new T.InstancedBufferAttribute(new Float32Array(track.length*3),3)
 g.setAttribute('action',action)
 mesh.frustumCulled=false;app.scene.add(mesh);groups.push({mesh,action,track})
 }
 let m=new T.Matrix4(),scale=V()
 function tick(time,eye){
 for(let {mesh,action,track} of groups){
 mesh.visible=eye.length()<232
 if(!mesh.visible)continue
 for(let i=0;i<track.length;i++){
 let {size,ang,len,fn,speed}=track[i]
 let phase=0,u=0,walking=0,angle=ang
 if(len){
 let duration=len/speed,period=duration+2.36
 let local=(time+(i*2.399+1.7)*period)% (period*2)
 let forward=local<period,t=local%period
 u=clamp(t/duration)
 let progress=forward?u:1-u
 walking=ss(-.06,.26,t)*ss(duration+.13,duration-.18,t)
 angle+=PI*(forward?0:1)+PI*ss(duration+.62,period-.19,t)
 phase=progress*len/(size*1.39)*tau
 u=progress
 }else angle+=.21*sin(.68*time+i)
 let q=fn(u)
 if(track[i].bridge){
 const dx=eye.x-q.x,dz=eye.z-q.z,dy=eye.y-q.y-1.46,d=hypot(dx,dz,dy)
 let c=cos(ang),s=sin(ang),right=dx*c-dz*s,forward=dx*s+dz*c
 if(d>2.31)track[i].passing=0
 else if(!track[i].passing)track[i].passing=abs(right)>.117?-Math.sign(right):-track[i].give
 let yieldTo=(1-ss(.611,2.31,d))*(track[i].passing||0)
 let adjust=.333*yieldTo+.071*track[i].give*abs(yieldTo)
 q.x+=adjust*c;q.z-=adjust*s
 angle+=.258*yieldTo*Math.tanh(forward*1.5)
 }
 if(track[i].side){
 let step=1-ss(.62,3.12,hypot(q.z-eye.z,q.y+1.03-eye.y,q.x-eye.x))
 q.x+=track[i].side*step*.333
 angle+=.23*track[i].side*step
 }
 m.compose(q,rot(0,angle),scale.setScalar(size))
 mesh.setMatrixAt(i,m)
 action.setXYZ(i,walking,phase,i*6.74+ang)
 }
 action.needsUpdate=mesh.instanceMatrix.needsUpdate=true
 }
 }
 return tick
}
