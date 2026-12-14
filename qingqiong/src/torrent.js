// Flow begins at a rock sill. For any given parcel, elapsed time to a point
// along the jet is also the delay at which the incoming pulse reaches it.
// This advects the breaking crests down the actual curved fall.
import {T,V,PI,tau,srand,rnd,clamp,min,max,cos,sin,mix,ns,hash,rot,hypot,up,tone} from './mesh.js'
import {courses} from './cascadePlan.js'
const falls=[
 [-57,26.43,-.27,2.93,5.99,-4.63],[-62,23.14,-1.34,1.78,5.866,-4.63],
 [57,48,-29.24,2.54,4.43,-4.63],[66.8,39.82,-27.63,1.643,5.174,-4.63],
 ...courses
]
export const basins=falls.filter(p=>p[5]<0).map(([x,y,z,w,len,base])=>new T.Vector4(x,z+len,w,base))
const flowNoise=()=>{
 // Four seamless, independently indexed bands. All are generated locally.
 const N=512,a=new Uint8Array(N*N*4)
 for(let octave=0;octave<4;octave++){
 let s=[7,21,58,169][octave],t=s*2+1
 for(let y=0;y<N;y++){
 let v=y*s/N,j=Math.floor(v),g=v-j;g=g*g*(3-2*g)
 for(let x=0;x<N;x++){
 let u=x*t/N,i=Math.floor(u),f=u-i;f=f*f*(3-2*f)
 let p=(k,l)=>hash((k%t)+octave*171,(l%s)+1211)
 let q=mix(mix(p(i,j),p(i+1,j),f),mix(p(i,j+1),p(i+1,j+1),f),g)
 a[(y*N+x)*4+octave]=clamp(128+q*136,0,255)
 }
 }
 }
 let tex=new T.DataTexture(a,N,N,T.RGBAFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
 return tex
}

const common=`
 uniform float clockT,moon,dusk,cloudCover,wind,rain,slice,datum,frost,clipSide;
 uniform bool bake,reflecting;
 uniform vec3 sun;
 uniform sampler2D lace;
 varying vec3 worldP;
`
const front=`
 uniform sampler2D opaqueZ;
 uniform vec2 texel;
 uniform float veil;
 void frontCheck(){
 if(!reflecting&&gl_FragCoord.z>texture2D(opaqueZ,gl_FragCoord.xy*texel).x+.00000012)discard;
 }
 vec3 scatter(vec3 c){
 float d=length(cameraPosition-worldP);
 float amount=1.-exp(-d*(.0023+veil*.0034+rain*.0026));
 return mix(c,vec3(.283,.487,.546)*mix(1.,.17,moon),amount);
 }
`
// The jet entrains air on contact. A shallow, irregular roller at the foot
// of the jet separates the heavy column from the following horizontal wake.
const rollerV=common+`
attribute vec4 bed;
varying vec4 vRoll;
varying vec2 froth;
void main(){
 vec2 normal2=vec2(cos(position.x),sin(position.x));
 float r=position.y,w=position.z;
 float range=bed.w;
 float t=clockT;
 vec2 at=normal2*(.229+r*.771);
 vec4 n=texture2D(lace,at*.183+bed.x*.117-.064*t);
 float shear=sin(5.73*at.y+bed.z+t*3.15)*.174+n.x*.79;
 float crest=sin(14.31*r-7.31*t+shear*6.55+n.b*2.911);
 float pulse=.566+.434*sin(11.14*at.x-5.114*t+sin(13.71*at.y+4.19*t)+7.18*n.b);
 float core=1.-smoothstep(.027,.72,r);
 float peak=smoothstep(.015,.239,r)*(1.-smoothstep(.234,.64,r));
 float ridge=.163*core+(.231+.361*pulse)*peak*(.45+.54*shear);
 float ripple=(.031+.104*peak)*crest*(1.-.591*r);
 float top=range*(ridge+ripple+.021+.231*(n.b-.51)*peak);
 vec2 extent=vec2(w*.56+range*2.86,range*3.49);
 vec2 offset=extent*normal2*r*(.842+.251*n.y+.097*shear);
 offset.y+=r*range*.894;
 vec3 p=bed.xyz+vec3(offset.x,top,offset.y);
 p.y-=.209*smoothstep(.746,.993,r);
 worldP=p;
 froth=offset/vec2(max(1.,w*.31),range);
 vRoll=vec4(r,crest,pulse,range);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const rollerF=common+front+`
varying vec4 vRoll;
varying vec2 froth;
void main(){
 frontCheck();
 if(worldP.y>slice||reflecting&&(worldP.y-datum)*clipSide<.002)discard;
 float t=clockT,r=vRoll.x;
 vec2 st=froth*.134-.16*t;
 vec4 a=texture2D(lace,st+worldP.z*.173);
 vec4 b=texture2D(lace,st*3.29+a.br*.22-.034*t);
 vec4 c=texture2D(lace,worldP.xz*.829+b.gr*.159-.441*t);
 float f=.26*a.r+.261*b.g+.22*c.b+.093*c.a+.166*b.r;
 float wall=smoothstep(.08,.68,vRoll.y)*.15;
 float foam=1.-smoothstep(.0,.149,abs(a.b*.38+.48*b.g+.14*c.a-.558));
 float edge=smoothstep(.269,.856,f+.103*vRoll.y+.191*vRoll.z);
 float alpha=(.491+.207*foam+.301*edge)*(1.-smoothstep(.227,.837,r+.261*(.48-f)-wall));
 if(alpha<.011)discard;
 vec3 surf=normalize(cross(dFdx(worldP),dFdy(worldP)));
 if(surf.y<0.)surf=-surf;
 float side=max(.0,dot(surf,sun));
 vec3 base=mix(vec3(.174,.373,.416),vec3(1.313,1.541,1.59),edge*.807+.113*foam+.08*wall);
 base*=.64+.41*side+.4*c.r;
 base*=mix(vec3(1.),vec3(.091,.178,.243),moon)*(1.-.47*cloudCover);
 base*=mix(vec3(1.),vec3(1.336,.927,.706),dusk);
 gl_FragColor=vec4(scatter(base),alpha);
}`
function boil(g,[x,y,z,w,length,base],material,mobile){
 let R=clamp(Math.sqrt((y-base)*.028),.671,1.91)
 const A=mobile?86:w>7?232:168,B=mobile?29:57
 let p=[],q=[],i=[]
 for(let j=0;j<=B;j++)for(let k=0;k<=A;k++){
 let a=p.length/3
 p.push(k*tau/A,j/B,w)
 q.push(x,base,z+length+.136,R)
 if(j&&k)i.push(a-A-2,a-1,a,a,a-A-1,a-A-2)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('bed',new T.Float32BufferAttribute(q,4))
 geo.setIndex(i)
 const o=new T.Mesh(geo,material)
 o.renderOrder=2.4;o.frustumCulled=false
 g.add(o)
}
const ballistic=`
 attribute vec4 lip,flow,jet;
 varying vec4 vt;
 varying vec3 vq;
 vec3 fallPath(float angle,float f){
 float h=lip.y-jet.w;
 float release=flow.x;
 float T=(sqrt(release*release+19.62*h)-release)/9.81;
 float t=f*T;
 float u=clockT-t;
 float m=flow.w;
 float sector=sin(angle);
 float side=cos(angle);
 vec4 crest=texture2D(lace,vec2(jet.x+.029*side,u*.193+.017*side));
 float shear=crest.r*.54+crest.g*.28+crest.b*.18-.5;
 float pulse=sin(4.6*u+jet.x*11.)+.26*sin(12.31*u+jet.x*19.32);
 float spread=1.+(.18*pulse+.663*shear)*(.43+f)+.29*f*f;
 float arcR=lip.w*spread*side;
 float radius=max(.06,min(lip.w*.53,.717))*(1.+.413*shear)*sector;
 float diffusion=(.13+.063*h)*f*f;
 float x=lip.x+arcR+flow.z*f+(.058*pulse+.481*shear+.03*sin(27.*u))*diffusion;
 float y=lip.y-release*t-4.905*t*t+(.18+.79*f)*shear+.04*pulse;
 float z=lip.z+(flow.y+(.247+.24*f)*pulse)*f+radius;
 z+=.065*(sin(lip.x*2.513+side*lip.w*5.341+f*4.61))+diffusion*.264*shear;
 x+=wind*.014*h*f*f*(.56+.37*sin(clockT*.377+lip.x*.13));
 vt=vec4(arcR,f,u,sector);
 vq=vec3(jet.x,jet.y,jet.z);
 return vec3(x,y,z);
}
`
const liquidV=common+ballistic+`
void main(){
 worldP=fallPath(uv.x*6.2831853,uv.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
 if(bake||worldP.y>slice+2.)gl_Position=vec4(-2.,-2.,-2.,1.);
}`
const liquidF=common+front+`
varying vec4 vt;
varying vec3 vq;
void main(){
 frontCheck();
 if(worldP.y>slice||reflecting&&(worldP.y-datum)*clipSide<.0)discard;
 vec3 V=normalize(cameraPosition-worldP);
 float f=vt.y,x=vt.x,sec=vt.w,seed=vq.x,body=vq.y;
 float k=vt.z;
 float scale=clamp(vq.z*.033,.83,2.07);
 vec2 uv=vec2(x*.206/scale+seed,k*.353+.009*sin(x*5.+seed));
 vec4 a=texture2D(lace,uv*vec2(.53,.497));
 vec4 b=texture2D(lace,uv+vec2(a.b*.026,a.r*.042));
 vec4 g=texture2D(lace,vec2(x*.071+seed,k*.281+seed*.21)+b.rg*.038);
 vec4 c=texture2D(lace,uv*vec2(2.57,1.403)+vec2(b.g*.087+a.b*.03,b.r*.027));
 float ribbons=dot(b,vec4(.38,.33,.21,.08));
 float fine=dot(c,vec4(.34,.27,.237,.153));
 float churn=dot(g,vec4(.343,.295,.261,.101));
 float lanes=.519*ribbons+.19*fine+.291*churn;
 float fade=smoothstep(.06,.89,f);
 float edge=smoothstep(.0,.581,abs(sec));
 float thin=.193+.183*fade+.142*(1.-edge)+.142*(1.-body)-.048*rain;
 if(lanes<thin)discard;
 vec3 n=normalize(cross(dFdx(worldP),dFdy(worldP)));
 if(dot(n,V)<0.)n=-n;
 vec3 bump=vec3(b.r-.5,c.g-.5,c.b-.5)*.316+vec3(a.b-.5,g.g-.5,g.r-.5)*.417;
 n=normalize(n+bump);
 float wrap=clamp(.438+.46*dot(n,sun),0.,1.);
 float aeration=smoothstep(.303,.765,lanes+.14*fade+.081*(1.-body)-.144*body*(1.-fade));
 float ridge=abs(b.g-.468);
 float laceV=pow(1.-smoothstep(.0,.041,ridge),2.);
 float hit=pow(max(.0,dot(n,normalize(sun+V))),77.);
 float glow=pow(1.-clamp(abs(dot(n,V)),.0,1.),2.3);
 float under=smoothstep(.14,.88,(1.-f))*.34+.49;
 float pulse=.87+.13*sin(worldP.y*.141+seed*31.+clockT*.453);
 vec3 base=vec3(.029,.121,.119)*(.67+wrap*.36)+vec3(.056,.121,.159)*(.16+.79*glow);
 vec3 milk=mix(vec3(.427,.703,.784),vec3(1.096,1.19,1.24),aeration);
 float grazing=.31+.38*wrap+.31*under+.12*churn;
 vec3 color=mix(base,milk*milk*(.714+.619*fine)*grazing,aeration*.91+.055);
 color+=vec3(.384,.594,.628)*(.15*laceV+.34*glow)*(.52+fine)+vec3(1.,.982,.88)*min(2.,hit*1.625);
 color*=mix(vec3(1.),vec3(1.121,.73,.487),dusk*.717);
 color*=pulse*(1.-.427*cloudCover)*mix(vec3(1.),vec3(.031,.093,.15),moon);
 color*=.63+.37*smoothstep(.0,.151,f)+.104*f;
 float alpha=(.23+body*.365+.26*aeration)*smoothstep(thin,thin+.113,lanes)*(.61+.39*edge);
 float laceD=smoothstep(.31,.64,lanes+.052*(.5-c.a));
 float torn=smoothstep(.648,.988,f);
 float boiling=.42*b.a+.37*g.g+.21*c.b;
 vec3 frothColor=vec3(.57,.779,.796)*(.42+1.193*boiling+.21*c.a)*(1.-cloudCover*.49)*(1.-moon*.91);
 color=mix(color*.731,frothColor,torn*.77);
 color*=.62+.41*smoothstep(.18,.62,dot(a.grb,vec3(.57,.15,.28)))+.122*wrap;
 float burble=smoothstep(.21,.76,boiling*.638+.362*c.g);
 float bubble=smoothstep(.26,.78,b.g*.216+g.b*.441+c.b*.343);
 color*=.62+.58*burble+.201*bubble;
 alpha*=mix(.261+.491*laceD,.012+.647*laceD,.95*fade)*(.51+.73*bubble);
 alpha+=.174*torn*burble;
 alpha*=1.-.861*smoothstep(.982,.999,f);
 gl_FragColor=vec4(scatter(color),clamp(alpha,.0,.87));
}`
// Point clouds are not a projected waterfall. They model loose droplets,
// rebound jets, climbing bubbles, air-entrained mist and wind-blown spindrift.
const looseV=common+`
 attribute vec4 seed,velocity;
 attribute vec4 source;
 uniform float height;
 varying vec4 state;
 varying float strength;
void main(){
 float id=velocity.w;
 float h=source.y-seed.w;
 float spread=clamp(sqrt(h*.031),.86,2.1);
 float w=source.w;
 float T=(sqrt(velocity.x*velocity.x+19.62*h)-velocity.x)/9.81;
 float r=seed.x;
 float a=6.283185*r;
 float t,age,diam,alpha;
 vec3 p=source.xyz;
 if(id<.5){
 age=fract(clockT/T+seed.y);
 t=T*age;
 p.x+=w*seed.z+velocity.y*age+.079*spread*sin(9.*age+112.6*r);
 p.y-=t*velocity.x+4.905*t*t;
 p.z+=velocity.z*age;
 p.x+=.021*wind*h*age*age*(.66+.42*cos(clockT*.367+source.x*.11));
 p.z+=.073*spread*sin(17.*age+40.*r);
 diam=(.009+.071*fract(237.71*r))*spread*(.33+age);
 alpha=(.19+fract(93.*r)*.59)*smoothstep(.055,.44,age);
 }else{
 p.z+=velocity.z;
 p.y=seed.w;
 p.x+=w*seed.z;
 float q=fract(r*431.65),b=fract(r*63.21);
 if(id<1.5){
 float lift=(1.43+5.987*b*b)*spread;
 T=lift*.20388;
 age=fract(clockT/T+seed.y);t=age*T;
 p.y+=t*lift-4.905*t*t;
 p.x+=cos(a)*t*velocity.y;
 p.z+=sin(a)*t*velocity.y;
 diam=(.014+.059*q)*spread*(1.-.467*age);
 alpha=(.39+.49*b)*smoothstep(.0,.114,age);
 }else if(id<2.5){
 T=1.3+3.74*b;
 age=fract(clockT/T+seed.y);t=age*T;
 p.y+=t*(.61+1.61*q)*spread-.181*age;
 p.x+=t*(cos(a)*.811+.722*wind+.591*sin(clockT*.28+seed.y));
 p.z+=t*(sin(a)*1.13+.792);
 diam=(1.476+2.761*age+2.936*q)*spread;
 alpha=sin(3.14159*age)*(.016+.053*b)*mix(.91,1.49,smoothstep(4.,19.,w));
 }else if(id<3.5){
 T=.899+2.41*q;
 age=fract(clockT/T+seed.y);
 p.y-=T*(1.-age)*(.361+.741*b)*spread;
 p.z+=1.81*age+.079*sin(age*13.12+r*18.);
 p.x+=.461*sin(age*5.314+13.*b);
 diam=(.022+.071*fract(q*76.71))*spread;
 alpha=.741*sin(3.14159*age);
 }else{
 T=1.26+b*1.62;
 age=fract(clockT/T+seed.y);t=age*T;
 p.y+=h*(.021+.531*q*q)-1.218*t*age;
 p.x+=cos(a)*t*velocity.y*.436+wind*.391*t;
 p.z+=sin(a)*t*.829+age*1.432-(1.-sqrt(1.-q*q*.57))*velocity.z;
 diam=(2.04+3.74*age+1.61*b)*spread;
 alpha=(.016+.031*q)*sin(3.14159*age);
 }
 }
 worldP=p;
 vec4 view=viewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*view;
 float size=diam*projectionMatrix[1][1]*height*.5/max(.47,-view.z);
 gl_PointSize=min(id>=1.5&&id<2.5||id>3.5?391.:16.,max(1.08,size));
 state=vec4(id,r,age,a);
 strength=alpha*smoothstep(.11,.7,size)*smoothstep(.39,2.58,-view.z);
 if(bake||p.y>slice||strength<.0006||(cameraPosition.y>=seed.w&&id>2.5&&id<3.5))gl_Position=vec4(-2.,-2.,-2.,1.);
}`
const looseF=common+front+`
 varying vec4 state;
 varying float strength;
void main(){
 frontCheck();
 if(reflecting&&(worldP.y-datum)*clipSide<.004)discard;
 vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);
 if(r>1.)discard;
 float id=state.x;
 vec3 c=vec3(.768,.946,1.);
 float a=strength;
 if((id>1.5&&id<2.5)||id>3.5){
 vec2 uv=d*.33+vec2(.197*state.z+state.y*47.,.143*state.z);
 vec4 n=texture2D(lace,uv*.561);
 float wobble=dot(n,vec4(.36,.33,.211,.099));
 a*=pow(1.-r,1.83)*smoothstep(.187,.846,wobble)*1.928;
 c*=.71+.29*wobble;
 }else{
 a*=1.-smoothstep(.428,1.,r);
 c*=.72+.89*pow(max(.0,1.-length(d+vec2(.3,.47))),5.)+smoothstep(.58,.877,r)*.47;
 if(id>2.5)c*=.42+.68*smoothstep(.49,.83,r);
 }
 c*=mix(vec3(1.),vec3(1.39,.672,.43),dusk*.72)*(1.-.51*cloudCover)*mix(vec3(1.),vec3(.039,.124,.177),moon);
 gl_FragColor=vec4(scatter(c),clamp(a,0.,1.));
}`
function fill(g,name,a,instance=false){
 const Attr=instance?T.InstancedBufferAttribute:T.BufferAttribute
 g.setAttribute(name,new Attr(new Float32Array(a),4))
}
function streams(group,src,mat,mobile){
 let [x,y,z,w,len,base]=src
 let height=y-base
 let geo=new T.InstancedBufferGeometry()
 let sides=mobile?7:11,rows=mobile?45:84
 let surf=new T.PlaneGeometry(1,1,sides,rows)
 geo.index=surf.index
 geo.setAttribute('position',surf.attributes.position)
 geo.setAttribute('uv',surf.attributes.uv)
 let lip=[],flow=[],jet=[]
 let n=Math.round(4+Math.sqrt(w)*2.22)
 // The handful of dark tongues are fed by nearly the full channel.
 // Additional rivulets spill past individual teeth in the sill.
 for(let j=0;j<n*4;j++){
 let body=j<n,kind=body?1:j<n*2?.4:0
 let r=body?w/n*rnd(.538,.765):w/n*rnd(.06,.311)
 let u=body?(j+.52)/n-.5:rnd(-.573,.551)
 let speed=rnd(.93,2.39)
 let d=body?1.+.103*sin(j*2.432)+.071*cos(2.16*j):rnd(.744,1.251)
 let bias=u*w*rnd(.18,.542)+rnd(-1.31,1.31)*(body?.374:.681)*min(1.64,height*.032)
 lip.push(x+w*u,y+rnd(-.062,.095),z+.071*cos(14.43*u)+rnd(-.041,.119)+clamp((w-3)*.041,0,.741)*sin(19*u),r)
 flow.push(speed,len*d,bias,j)
 jet.push(rnd(.1,5.46),kind,height,base-.132)
 }
 for(let [k,a] of [['lip',lip],['flow',flow],['jet',jet]])fill(geo,k,a,true)
 geo.instanceCount=lip.length/4
 const mesh=new T.Mesh(geo,mat);mesh.renderOrder=2;mesh.frustumCulled=false;group.add(mesh)
}
function filaments(group,src,mats,mobile,small){
 let [x,y,z,w,len,base]=src,h=y-base,scale=clamp(Math.sqrt(h*.031),.86,2.1)
 for(let cloud of [false,true]){
 const seed=[],source=[],velocity=[],position=[]
 let geo=new T.BufferGeometry()
 for(let id of cloud?[2,4]:[0,1,3]){
 let count=[4191,2720,211,911,142][id]*clamp(Math.sqrt(w)*.74,.62,2.196)*(mobile?.48:1)*(small?.57:1)
 for(let j=0;j<count;j++){
 let r=rnd(0,1),w0=rnd(-.613,.613)
 let z0=id===0?len*rnd(.81,1.217):len+rnd(-1.051,1.188)*scale
 let u=id===0?w0*w*.347+rnd(-1.026,1.018)*scale:rnd(.91,4.678)*scale
 position.push(x,y,z)
 source.push(x,y,z,w)
 velocity.push(rnd(1.44,2.64),u,z0,id)
 seed.push(r,rnd(),w0,base)
 }
 }
 fill(geo,'seed',seed);fill(geo,'source',source);fill(geo,'velocity',velocity)
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
 const points=new T.Points(geo,mats[cloud?1:0]);points.renderOrder=cloud?4:3;points.frustumCulled=false;group.add(points)
 }
}
export function cataracts(app,regional){
 srand(298691)
 const uniforms={...app.u,levels:{value:new Float32Array(5)},opaqueZ:app.pu.depth,texel:app.pu.texel,lace:{value:flowNoise()}}
 const m=(v,f,solid=false)=>new T.ShaderMaterial({uniforms,vertexShader:v,fragmentShader:f,side:T.DoubleSide,transparent:true,depthWrite:solid,forceSinglePass:true})
 const skin=m(liquidV,liquidF),crown=m(rollerV,rollerF)
 const spray=[m(looseV,looseF),m(looseV,looseF)]
 const collection=[]
 for(let i=0;i<(regional?falls.length:4);i++){
 let src=falls[i],g=new T.Group();g.name='瀑流 '+i
 app.scene.add(g)
 streams(g,src,skin,app.mobile)
 boil(g,src,crown,app.mobile)
 filaments(g,src,spray,app.mobile,i===2||i===3)
 g.traverse(o=>o.layers.set(2))
 collection.push({g,c:V(src[0],(src[1]+src[5])/2,src[2]),d:i<4?278:601})
 }
 const wake=p=>{for(let {g,c,d} of collection)g.visible=p.distanceToSquared(c)<d*d}
 wake.splash=fallingDrops(app,uniforms)
 return wake
}

function fallingDrops(app,uniforms){
 let seed=[]
 const knocks=app.u.knocks.value.concat(Array.from({length:4},()=>new T.Vector4(800,800,-56,.24)))
 const levels=new Float32Array(9).fill(-4.63)
 uniforms={...uniforms,knocks:{value:knocks},levels:{value:levels}}
 for(let j=0;j<9;j++)for(let k=0;k<(j<5?237:72);k++)seed.push(j,rnd(),rnd(),rnd())
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(seed.length*3/4),3))
 fill(g,'seed',seed)
 const m=new T.ShaderMaterial({uniforms,vertexShader:common+`
 attribute vec4 seed;
 uniform vec4 knocks[9];
 uniform float height,levels[9];
 varying vec4 state;varying float strength;
 void main(){
 int slot=int(seed.x);
 vec4 hit=knocks[slot];
 float age=clockT-hit.z-.048*seed.w;
 float a=seed.y*6.283185,r=seed.z;
 float speed=1.33+1.82*r+.33*seed.w;
 float amp=min(1.,hit.w);
 speed*=.431+.569*amp;
 float rise=(4.24-2.09*r+1.37*(seed.w-.5))*amp;
 float t=max(0.,age);
 float y=t*(rise-4.905*t);
 float d=(.023+t*speed)*(.47+.61*seed.w)*(.563+.41*hit.w);
 vec3 p=vec3(hit.x+d*cos(a),levels[slot]+.004+y,hit.y+d*sin(a));
 p.x+=.081*t*wind;worldP=p;
 state=vec4(1.,seed.w,age,a);strength=.94-.46*r;
 vec4 loc=viewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*loc;
 float size=(.019+.064*fract(seed.w*18.21))*amp*(1.+smoothstep(24.,85.,-loc.z));
 gl_PointSize=clamp(size*height*projectionMatrix[1][1]*.5/max(.16,-loc.z),1.,15.);
 if(age<0.||y<0.||age>1.124||bake)gl_Position=vec4(-3.,-3.,-3.,1.);
 }`,fragmentShader:looseF,transparent:true,depthWrite:false})
 let o=new T.Points(g,m)
 o.frustumCulled=false;o.layers.set(2);o.renderOrder=6;o.name='入水 · 反溅'
 app.scene.add(o)
 let i=0,j=0
 app.minorImpact=(p,t,r,h=-4.63)=>{
 knocks[5+j].set(p.x,p.z,t,r)
 levels[5+j]=h
 j=(j+1)%4
 }
 function splash(p,t,r){
 app.u.impulse.value.set(p.x,p.z,t,r)
 app.u.knocks.value[i].copy(app.u.impulse.value)
 uniforms.levels.value[i]=p.y
 i=(i+1)%5
 }
 return splash
}


