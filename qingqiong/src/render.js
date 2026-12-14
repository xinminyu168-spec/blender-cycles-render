import {T,V,clamp,mix,ss,animal} from './mesh.js'
import {clusterTexture} from './leaf.js'
const core=`
uniform float clockT,moon;
#if defined(DEER) || defined(PARD)
varying vec3 local;
#endif
uniform mat4 sunVP;
uniform vec3 sun;
uniform bool bake;
`
const vertex=core+`
varying vec3 wp,N,C;
varying vec2 st;
void main(){
 vec4 v=vec4(position,1.);
 #if defined(DEER) || defined(PARD)
 local=position;
 #endif
 N=normal;
 C=color;
 st=uv;
 #ifdef USE_INSTANCING
   v=instanceMatrix*v;
   mat3 im=mat3(instanceMatrix);
   N=normalize(im*(normal/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]))));
   C*=instanceColor;
 #endif
 v=modelMatrix*v;
 N=normalize(mat3(modelMatrix)*N);
 #ifdef WIND
 if(!bake){
 float w=sin(v.x*.61+v.z*.21+clockT*1.26)+.48*sin(v.y*1.3+clockT*2.25);
 v.xz+=vec2(.7,.46)*w*WIND*uv.y*uv.y;
 }
 #endif
 #ifdef WATER
 v.y+=.037*sin(v.x*1.8+clockT)*sin(v.z*.89+clockT*.7);
 #endif
 wp=v.xyz;
 gl_Position=projectionMatrix*viewMatrix*v;
}`
const frag=core+`
varying vec3 wp,N,C;
varying vec2 st;
uniform sampler2D shade,albedo,normMap,detail;
uniform float pixel;
float shadow(vec3 pt){
 vec3 l=(sunVP*vec4(pt,1.)).xyz*.5+.5;
 float border=max(abs(l.x-.5),abs(l.y-.5));
 if(border>.5||l.z>1.||l.z<0.)return .74;
 vec2 uv=l.xy;
 float z=l.z-.00016;
 vec2 a=vec2(.32,1.07)*pixel;
 float s=step(z,texture2D(shade,uv+a).r)+step(z,texture2D(shade,uv-a).r)+step(z,texture2D(shade,uv+vec2(a.y,-a.x)).r)+step(z,texture2D(shade,uv-vec2(a.y,-a.x)).r);
 return mix(.25*s,.74,smoothstep(.461,.5,border));
}
vec3 perturb(vec3 N0, vec3 p, vec2 uv, vec3 map){
 vec3 a=dFdx(p),b=dFdy(p);
 vec2 x=dFdx(uv),y=dFdy(uv);
 vec3 c=cross(b,N0),d=cross(N0,a);
 vec3 u=c*x.x+d*y.x,v=c*x.y+d*y.y;
 float f=inversesqrt(max(1e-16,max(dot(u,u),dot(v,v))));
 return normalize(mat3(u*f,v*f,N0)*map);
}
void main(){
 vec3 col=C;
 #ifdef CUT
 vec4 a=texture2D(albedo,st);
 if(a.a<.41)discard;
 col*=a.rgb*1.56;
 #endif
 if(bake&&wp.y>90.)discard;
 if(bake){gl_FragColor=vec4(1.);return;}
 vec3 n=normalize(N);
 if(!gl_FrontFacing)n=-n;
 vec3 eye=normalize(cameraPosition-wp);
 float gloss=.055;
 #if defined(PARD) || defined(DEER)
 float fibers=fract(52.982*fract(dot(floor(local.xy*vec2(520.,930.)+local.z*270.),vec2(.06711,.005837))));
 vec2 uv0=local.xy+vec2(.24,-.33)*local.z;
 vec2 pattern=uv0*vec2(8.4,9.7);
 pattern+=.19*sin(pattern.yx*2.4)+.067*sin(pattern.xy*6.)+.06*fibers;
 vec2 cell=floor(pattern);
 float variation=fract(36.5*sin(dot(cell,vec2(44.1,96.51))));
 float radius=length(fract(pattern)-.5);
 #ifdef PARD
 if(local.x>-.575&&local.x<.624&&local.y>.26){
 vec3 fur=mix(vec3(.93,.841,.69),vec3(.716,.542,.32),smoothstep(.446,.65,local.y));
 float spot=smoothstep(.256,.286,radius)*(1.-smoothstep(.373,.41,radius));
 if(local.y<.48||variation>.83)spot=1.-smoothstep(.135,.186,radius);
 col=mix(fur*(.78+.22*smoothstep(.22,.39,radius)),vec3(.12,.09,.066),spot);
 }
 #else
 if(local.x>-.52&&local.x<.58&&local.y>.75&&local.y<1.255){
 vec3 fur=mix(vec3(.935,.82,.66),vec3(.645,.349,.147),smoothstep(.754,.94,local.y));
 fur*=.78+.22*smoothstep(1.24,.97,local.y);
 float spot=(1.-smoothstep(.085,.153+.07*variation,radius))*smoothstep(.83,.91,local.y);
 col=mix(fur,vec3(.95,.846,.616),spot);
 }
 #endif
 col*=.86+fibers*.2;
 gloss=.024;
 #endif
 #ifdef TEX
 vec2 uv=st;
 vec3 tex=texture2D(albedo,uv).rgb;
 vec3 dp=texture2D(normMap,uv).rgb*2.-1.;
 dp.xy*=.82;
 n=perturb(n,wp,uv,dp);
 #ifdef BARK
 float moss=smoothstep(.61,.93,n.y*.44+.27+texture2D(detail,wp.xz*.16+wp.y*.07).g*.51);
 tex=mix(tex,vec3(.54,.68,.31)*texture2D(detail,wp.xz*.35).rgb*1.8,moss);
 gloss=.08;
 #endif
 #ifdef GROUND
 tex=mix(tex,texture2D(detail,uv*.186).rgb,.23);
 #endif
 col*=tex*1.72;
 #endif
 #ifdef WATER
 vec2 q=wp.xz;
 n=normalize(vec3(.12*sin(q.y*4.+clockT)+.05*sin(q.x*11.+clockT),1.,.15*sin(q.x*2.+q.y+clockT)+.05*cos(q.y*13.-clockT)));
 float fres=pow(1.-abs(dot(n,eye)),3.);
 col=mix(col,vec3(.68,.89,.96),fres*.88+.25);
 gloss=.78;
 #endif
 #ifdef FALL
 float current=texture2D(detail,st*vec2(3.,.3)+vec2(.0,-clockT*.42)).g;
 col*=.7+current*1.23;
 #endif
 #ifdef LIT
 gl_FragColor=vec4(col*(1.24+moon*.35),1.);return;
 #endif
 float nd=dot(n,sun);
 float diff=max(0.,nd);
 float nl=clamp(n.y*.5+.5,.0,1.);
 float sh=shadow(wp+normalize(N)*pixel*85.);
 float gobo=texture2D(detail, (wp.xz-sun.xz/sun.y*wp.y)*.014).g;
 float gaps=smoothstep(.21,.5,gobo);
 float open=smoothstep(.25,.47,texture2D(detail,(wp.xz-sun.xz/sun.y*wp.y)*.061).g);
 sh=max(sh,(.045+.49*gaps*open)*smoothstep(-.2,.65,n.y)*.86);
 sh*=.45+.85*gaps;
 #ifdef LEAF
 diff=.26+.77*abs(nd);
 nl=.67+.30*n.y;
 gloss=.09;
 col*=mix(vec3(1.),vec3(1.33,1.14,.64),max(-nd,0.)*sh);
 #endif
 vec3 sky=mix(vec3(.24,.205,.21),vec3(.54,.65,.72),nl);
 sky*=mix(vec3(1.),vec3(.28,.45,.72),moon);
 vec3 ray=mix(vec3(1.42,1.29,1.01),vec3(.22,.41,.72),moon);
 float spec=pow(max(0.,dot(n,normalize(eye+sun))),24.)*gloss;
 vec3 result=col*(sky+ray*diff*sh*.98)+ray*(spec*sh+.016*pow(1.-abs(dot(n,eye)),3.));
 #ifdef WATER
 result+=vec3(.12,.18,.19)*(1.-moon*.7);
 #endif
 #ifdef FALL
 result+=vec3(.19,.22,.23)*(1.-moon*.64);
 #endif
 // Secondary canopy filter, warm skylight on the south-facing overstory
 float corridor=1.-smoothstep(5.,16.,abs(wp.x));
 float face=smoothstep(100.,121.,wp.z)*(1.-smoothstep(1.5,7.,wp.y));
 result*=1.-face*(.24+.34*(1.-corridor));
 #ifdef GROUND
 vec2 hoof=wp.xz-vec2(7.06,113.);
 vec2 paw=wp.xz-vec2(9.25,116.5);
 vec2 staff=wp.xz-vec2(5.28,112.33);
 result*=1.-.58*exp(-dot(hoof,hoof)*2.5)-.67*exp(-dot(paw,paw)*2.4)-.73*exp(-dot(staff,staff)*8.7);
 #endif
 #ifdef CUT
 float high=smoothstep(46.,63.,wp.y)*(1.-smoothstep(58.,78.,length(wp.xz)));
 result+=col*vec3(1.,.95,.69)*high*(.19+1.18*gaps)*(.43+.58*nl)*(1.-moon);
 if(wp.z>103.)result*=.59;
 #endif
 #ifdef BARK
 result*=1.-.24*face;
 #endif
 gl_FragColor=vec4(result,1.);
}`
const postVertex=`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
const screen=core+`
varying vec2 v;
uniform sampler2D colors,depth,shade,original,originalZ,halo;
uniform mat4 invVP,fromHero;
uniform vec2 texel;
uniform float projectionMix,nearZ,farZ,haze,density,strength;
float meters(float z){return nearZ*farZ/(farZ+z*(nearZ-farZ));}
float rand(vec2 a){return fract(52.982*fract(dot(a,vec2(.06711056,.00583715))));}
vec3 point(vec2 uv,float z){vec4 p=invVP*vec4(uv*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
vec3 grade(vec3 x){
 vec3 high=max(vec3(0.),x-.678);
 x=min(x,vec3(.678))+.36*(1.-exp(-high*2.98));
 return max(vec3(0.),(x-.205)*1.076+.197);
}
void main(){
 float z=texture2D(depth,v).r;
 float d=meters(z);
 vec3 world=point(v,z), dir=normalize(world-cameraPosition);
 float distanceEye=length(world-cameraPosition);
 float noise=rand(gl_FragCoord.xy);
 vec3 x=texture2D(colors,v).rgb;
 float occlusion=0.;
 vec2 axis=vec2(cos(noise*6.283),sin(noise*6.283));
 float radius=clamp(.68/d,.002,.045);
 for(int i=0;i<10;i++){
 vec2 uv=v+axis*radius*(texel/texel.y)*(.1+.09*float(i));
 float dz=d-meters(texture2D(depth,uv).r);
 occlusion+=smoothstep(.001*d,.009*d,dz)*(1.-smoothstep(.035*d,.082*d,dz));
 axis=mat2(-.7374,-.6755,.6755,-.7374)*axis;
 }
 x*=1.-.046*occlusion;
 float powSun=pow(max(0.,dot(dir,sun)),6.);
 vec3 mist=mix(vec3(.44,.625,.769),vec3(.88,.93,.92),powSun);
 mist=mix(mist,vec3(.091,.177,.326)+powSun*.17,moon);
 float excess=max(0.,distanceEye-152.)*smoothstep(.002,.0035,density);
 float air=1.-exp(-density*pow(distanceEye,.99)-excess*.009);
 float floorFog=haze*exp(-abs(world.y+1.)*.13)*smoothstep(24.,100.,distanceEye);
 x=mix(x,mist,min(.999,air+floorFog*(1.-air)));
 if(z>=.9999999){
 x=mix(mix(mix(vec3(.425,.603,.697),vec3(.86,.94,.94),smoothstep(-.05,.26,dir.y)),vec3(.274,.56,.776),smoothstep(-.09,.88,dir.y)),vec3(.046,.069,.15),moon);
 x+=vec3(1.,.85,.6)*powSun*(1.-moon*.8);
 if(moon>.1){
 vec2 celestial=dir.xz/(1.02+dir.y);
 vec2 cell=celestial*360.;
 float star=smoothstep(.993,1.,rand(floor(cell)))*(1.-smoothstep(.016,.31,length(fract(cell)-.5)));
 float ring=abs(dot(dir,normalize(vec3(.58,.56,.23)))-.63);
 x+=moon*(vec3(.51,.68,1.)*(star+exp(-ring*90.)*.32+exp(-ring*1100.)*.6)+vec3(1.,.94,.78)*smoothstep(.9984,.9988,dot(dir,sun)));
 }
 }
 // March in the actual directional shadow volume. Jitter avoids slice banding.
 vec3 a=(sunVP*vec4(cameraPosition,1.)).xyz*.5+.5;
 float span=min(distanceEye,210.);
 vec3 dv=(sunVP*vec4(dir*span,0.)).xyz*.5/float(SAMPLES);
 a+=dv*noise;
 float light=0.;
 for(int i=0;i<SAMPLES;i++){
 if(max(abs(a.x-.5),abs(a.y-.5))<.499)light+=step(a.z,texture2D(shade,a.xy).r);
 a+=dv;
 }
 light*=span*.00066/float(SAMPLES);
 // Fine shafts cross the finite gaps between the tall trees.
 vec3 beamRay=vec3(.35,-1.,.17);
 vec2 slope=dir.xz-beamRay.xz*dir.y/beamRay.y;
 vec2 ro=cameraPosition.xz-beamRay.xz*cameraPosition.y/beamRay.y;
 float qd=max(.00001,dot(slope,slope));
 float rays=0.;
 for(int i=0;i<9;i++){
 float k=float(i);
 vec2 src=vec2(-23.+sin(k*2.741)*32.,56.+41.*sin(k*6.967));
 float along=clamp(dot(src-ro,slope)/qd,0.,min(168.,distanceEye));
 vec2 dr=ro+slope*along-src;
 float rr=dot(dr,dr)/(5.+k*2.);
 rays+=exp(-rr)*smoothstep(0.,11.,along)*smoothstep(0.,8.,distanceEye-along)*(1.-smoothstep(52.,90.,cameraPosition.y+dir.y*along));
 }
 x+=vec3(1.,.958,.79)*rays*.119*(1.-moon*.92)*strength;
 x+=vec3(1.,.956,.74)*light*(1.+powSun*2.)*(1.-moon*.83)*strength;
 x+=texture2D(halo,v).rgb*.46;
 x=grade(x);
 x=mix(x,vec3(dot(x,vec3(.26,.62,.12))),.077*(1.-moon));
 x=mix(x,x*vec3(.9,.985,1.12),.51*(1.-smoothstep(.09,.47,x.g)));
 x*=1.-.21*pow(length((v-.5)*1.35),2.35);
 if(projectionMix>.001){
 // Project high-frequency paint only onto surfaces visible from the survey camera.
 vec4 s=fromHero*vec4(world,1.);
 vec3 uvz=s.xyz/s.w*.5+.5;
 vec2 edge=min(uvz.xy,1.-uvz.xy);
 if(s.w>0.&&min(edge.x,edge.y)>0.){
 float witness=texture2D(originalZ,uvz.xy).r;
 float visible=mix(1.-smoothstep(.000016,.00013,abs(witness-uvz.z)),1.,smoothstep(.66,.95,projectionMix));
 vec3 art=texture2D(original,uvz.xy,-1.2).rgb;
 float edgeK=smoothstep(0.,.002,min(edge.x,edge.y));
 x=mix(x,art+light*.095+texture2D(halo,v).rgb*.095,visible*projectionMix*edgeK);
 }
 }
 gl_FragColor=vec4(x+(noise-.5)*.009,1.);
}`
const bloom=`varying vec2 v; uniform sampler2D src;uniform vec2 stepV; uniform float cutoff;
void main(){vec3 s=vec3(0.);for(int i=-6;i<=6;i++){
 vec3 c=texture2D(src,v+stepV*float(i)).rgb;
 s+=max(c-cutoff,vec3(0.))*exp(-float(i*i)/16.);
}gl_FragColor=vec4(s*.146,1.);}`
const glowV=core+`
attribute float size;varying vec3 c;uniform float height;
void main(){
 vec4 p=viewMatrix*modelMatrix*vec4(position,1.);
 p.z+=min(size*.22,-p.z*.12);
 gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(size*height*projectionMatrix[1][1]/(-2.*p.z),1.,280.);
 c=color*(.88+.12*sin(clockT*2.+position.x))*(1.+moon*.45);
}`
const glowF=core+`varying vec3 c;void main(){
 if(bake)discard;
 float d=length(gl_PointCoord-.5)*2.;
 gl_FragColor=vec4(c*(exp(-d*5.)+.3*exp(-d*d*11.))*(1.-smoothstep(.77,1.,d)),1.);
}`
export const origin=V(0,1.82,132),lens=2*Math.atan(273/795)*180/Math.PI,tilt=Math.atan(.244)
function entry(value){return {value}}
function vp(c){c.updateMatrixWorld();return new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)}
function target(w,h,hdr=false,depth=true){
 let t=new T.WebGLRenderTarget(w,h,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:depth})
 if(depth)t.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
 return t
}
export async function createRenderer(canvas,world){
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<760
 const renderer=new T.WebGLRenderer({canvas,alpha:false,powerPreference:'high-performance',antialias:false})
 renderer.info.autoReset=false
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(lens,1,.14,2600)
 const cam0=new T.PerspectiveCamera(lens,1280/546,.14,2600)
 cam0.position.copy(origin);cam0.rotation.x=tilt
 const shadows=mobile?2048:4096,shadow=target(shadows,shadows),initial=target(1280,546)
 const sunCam=new T.OrthographicCamera(-111,111,111,-111,.1,615)
 const rt=target(4,4,hdr),b1=target(4,4,hdr,false),b2=target(4,4,hdr,false)
 const lib={},mats={}
 const loader=new T.TextureLoader()
 await Promise.all(Object.entries(window.dataPack).map(async ([k,d])=>{
 if(k==='stag'||k==='pard')return animal(d,k)
 const map=await loader.loadAsync('data:image/'+(k==='projection'?'jpeg':'webp')+';base64,'+d)
 if(k!=='projection')map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=mobile?2:4;lib[k]=map
 }))
 delete window.dataPack
 lib.leaves=clusterTexture(false);lib.spray=clusterTexture(true)
 const u={clockT:entry(0),moon:entry(0),sunVP:entry(new T.Matrix4()),sun:entry(V(-.68,1,.49).normalize()),shade:entry(null),pixel:entry(1/shadows),bake:entry(false),height:entry(500),detail:entry(lib.rock)}
 function material(k){
 if(mats[k])return mats[k]
 let defines={},common={uniforms:u,vertexColors:true}
 if(k==='glow')return mats[k]=new T.ShaderMaterial({...common,vertexShader:glowV,fragmentShader:glowF,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
 if(['leaves','spray','leaf','grass'].includes(k))defines.LEAF=1
 if(k==='leaves'||k==='spray'){defines.CUT=1;defines.WIND=k==='spray'?.056:.145}
 if(k==='grass'||k==='leaf')defines.WIND=.032
 if(k==='pard')defines.PARD=1
 if(k==='deer')defines.DEER=1
 if(k==='lit')defines.LIT=1
 if(k==='water')defines.WATER=1
 if(k==='fall')defines.FALL=1
 if(k==='ground')defines.GROUND=1
 if(k==='bark')defines.BARK=1
 if(lib[k+'N'])defines.TEX=1
 let mat=new T.ShaderMaterial({...common,uniforms:{...u,albedo:entry(lib[k]||null),normMap:entry(lib[k+'N']||null)},defines,vertexShader:vertex,fragmentShader:frag,side:T.DoubleSide})
 mat.defaultAttributeValues={color:[1,1,1],uv:[0,0]};return mats[k]=mat
 }
 const pu={...u,colors:entry(rt.texture),depth:entry(rt.depthTexture),original:entry(lib.projection),originalZ:entry(initial.depthTexture),fromHero:entry(vp(cam0)),texel:entry(new T.Vector2()),invVP:entry(new T.Matrix4()),projectionMix:entry(0),nearZ:entry(.14),farZ:entry(2600),haze:entry(.35),density:entry(.0037),strength:entry(1),halo:entry(b2.texture)}
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({defines:{SAMPLES:mobile?8:18},vertexShader:postVertex,fragmentShader:screen,uniforms:pu,depthTest:false,depthWrite:false}))
 quad.frustumCulled=false
 const blur=new T.Mesh(quad.geometry,new T.ShaderMaterial({vertexShader:postVertex,fragmentShader:bloom,uniforms:{src:entry(null),stepV:entry(new T.Vector2()),cutoff:entry(.73)},depthTest:false,depthWrite:false}))
 blur.frustumCulled=false
 const shadowCenter=V(0,29,43)
 function bake(center=shadowCenter,r=111){
 shadowCenter.copy(center);sunCam.position.copy(center).addScaledVector(u.sun.value,315);sunCam.lookAt(center)
 Object.assign(sunCam,{left:-r,right:r,top:r,bottom:-r});sunCam.updateProjectionMatrix()
 u.sunVP.value.copy(vp(sunCam));u.bake.value=true;u.shade.value=null
 renderer.setRenderTarget(shadow);renderer.render(scene,sunCam)
 u.shade.value=shadow.depthTexture;u.bake.value=false
 }
 function survey(){u.bake.value=true;renderer.setRenderTarget(initial);renderer.render(scene,cam0);u.bake.value=false}
 function resize(scale=1){
 let w=canvas.clientWidth,h=canvas.clientHeight
 let ratio=clamp(minDpr(w,h)*scale,.48,2)
 renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false)
 let x=canvas.width,y=canvas.height
 camera.aspect=w/h
 camera.updateProjectionMatrix()
 rt.setSize(x,y);b1.setSize(Math.ceil(x/4),Math.ceil(y/4));b2.setSize(b1.width,b1.height)
 u.height.value=y;pu.texel.value.set(1/x,1/y)
 }
 function minDpr(w,h){return Math.min(Math.max(devicePixelRatio,mobile?1.1:1.23),Math.sqrt((mobile?1300000:3250000)/(w*h)))}
 function draw(time,night,proj){
 renderer.info.reset()
 u.clockT.value=time;u.moon.value=night
 pu.projectionMix.value=proj
 pu.invVP.value.copy(vp(camera)).invert()
 pu.nearZ.value=camera.near;pu.farZ.value=camera.far
 renderer.setRenderTarget(rt);renderer.render(scene,camera)
 const f=blur.material.uniforms
 f.src.value=rt.texture;f.stepV.value.set(1/b1.width,0);f.cutoff.value=.78
 renderer.setRenderTarget(b1);renderer.render(blur,camera)
 f.src.value=b1.texture;f.stepV.value.set(0,1/b1.height);f.cutoff.value=0
 renderer.setRenderTarget(b2);renderer.render(blur,camera)
 renderer.setRenderTarget(null);renderer.render(quad,camera)
 }
 return {renderer,scene,camera,material,bake,survey,resize,draw,pu,u,mobile,shadowCenter,hdr}
}
