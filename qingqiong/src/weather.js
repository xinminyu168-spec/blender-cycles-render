import {V,T,rnd,srand,tau,PI,sin,cos,mix,clamp,ss} from './mesh.js'
import {hearths} from './dwell.js'
const $=id=>document.getElementById(id)
const presets=[
 ['林间晴光','#86984a97', 0,0,0,0,1,0,0,0],
 ['晨雾','#5e98a499', 0,0,0,.971,.71,.84,0,0],
 ['雷季骤雨','#53649ab8', 1,0,0,.63,2.52,.89,0,0],
 ['晚秋','#c16a2db5', 0,1,0,.11,1.73,.17,0,.314],
 ['落雪','#8eabcebc', 0,.05,1,.47,.83,.62,0,0],
 ['雨后','#438673b8', 0,0,0,.25,.87,.12,0,0],
 ['春日花信','#bb819497',0,0,0,.126,1.09,.061,1,0],
 ['暮霞','#cc7136ab',0,.106,0,.139,.89,.146,0,1]
]
const attributes=['rain','autumn','frost','veil','wind','cloudCover','spring','dusk']
const stages=[6,0,2,5,3,7,4,1]
function particles(app){
 srand(7204)
 let cnt=app.mobile?3700:7900
 let mesh=new T.InstancedBufferGeometry()
 let square=new T.PlaneGeometry(1,1)
 mesh.setAttribute('position',square.attributes.position)
 mesh.setAttribute('uv',square.attributes.uv);mesh.setIndex(square.index)
 const p=[]
 for(let i=0;i<cnt;i++)p.push(rnd(-27,27),rnd(-16,16),rnd(-27,27),rnd())
 mesh.setAttribute('seed',new T.InstancedBufferAttribute(new T.Float32BufferAttribute(p,4).array,4))
 mesh.instanceCount=cnt
 let mat=new T.ShaderMaterial({
 vertexShader:`attribute vec4 seed;
 uniform float clockT,moon,rain,frost,autumn,wind,height,spring,slice,windDistance;
 uniform sampler2D rainDepth;
 varying vec3 colorP;varying vec2 v;varying float opacity,kind;
 void main(){
 float t=clockT,s=seed.w;
 vec3 p=seed.xyz;v=uv;
 float speed=mix(8.1,13.5,s);
 float drift=sin(1.63*t+seed.x)*.73+cos(.73*t+seed.z)*.66;
 vec2 size=vec2(.01,.37);
 float angle=0.;
 kind=0.;opacity=rain*.49;
 colorP=vec3(.76,.89,.97);
 if(rain>.014){
 p.y-=t*speed; p.x+=windDistance*.63; p.z+=windDistance*.41;
 size=vec2(.007+.007*s,.19+.26*s);
 }else if(frost>.01){
 kind=1.;opacity=frost*(.53+.41*s);colorP=vec3(.954,.984,1.);
 p.y-=t*(.52+1.33*s);
 p.x+=.67*t+drift*.49; p.z+=.56*sin(1.32*t+seed.z)+.41*t;
 size=vec2(.016+.036*s);
 }else{
 kind=2.;opacity=autumn*.94;colorP=mix(vec3(.86,.35,.067),vec3(1.,.79,.14),s);
 p.y-=t*(.71+s);p.x+=windDistance*.61+.58*drift;
 p.z+=.81*sin(t*2.14+seed.z)+.44*t;
 angle=t*(1.73+1.1*s)+seed.x;
 size=vec2(.067+.043*sin(2.21*t+seed.z),.131+.061*s);
 if(spring>.086){opacity=spring*.89;size*=.574;colorP=mix(vec3(1.,.629,.681),vec3(1.,.925,.837),s);}
 }
 p=cameraPosition+mod(p-cameraPosition+vec3(27.,16.,27.),vec3(54.,32.,54.))-vec3(27.,16.,27.);
 vec2 exposure=.5+vec2(p.x,51.-p.z)/198.;
 float top=-2.e4;
 if(max(abs(exposure.x-.5),abs(exposure.y-.5))<.499)top=51.9-68.*texture2D(rainDepth,exposure).r;
 if(p.y<top||p.y>slice){gl_Position=vec4(2.,2.,2.,1.);return;}
 if(kind<.5)size.y=min(size.y,1.97*max(.0,p.y-top));
 vec4 mv=viewMatrix*vec4(p,1.);
 opacity*=smoothstep(.31,2.4,-mv.z)*(1.-smoothstep(16.,27.,length(mv.xyz)));
 opacity*=1.-.38*moon;
 if(kind<.5){
 vec4 delta=viewMatrix*vec4(normalize(vec3(-wind*.63,speed,-wind*.41)),0.);
 vec2 direction=normalize(delta.xy);
 vec2 offset=direction*position.y*size.y+vec2(direction.y,-direction.x)*position.x*max(size.x,-mv.z/height*.89);
 mv.xy+=offset;
 }else mv.xy+=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*position.xy*size;
 gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 colorP;varying vec2 v;varying float opacity,kind;
 void main(){
 float d=length(v-.5)*2.;
 float mask=1.-smoothstep(.18,1.,d);
 if(kind>1.5)mask=1.-smoothstep(.83,.99,d);
 gl_FragColor=vec4(colorP,mask*opacity);
 }`,uniforms:app.u,depthWrite:false,transparent:true,side:T.DoubleSide})
 let g=new T.Mesh(mesh,mat);g.frustumCulled=false;g.visible=false;g.renderOrder=22
 app.scene.add(g)
 return g
}
// Short-lived secondary spray thrown up from a local wet surface. Every
// cluster of three beads follows a ballistic arc with the same impact point.
function splash(app){
 const g=new T.BufferGeometry(),a=[]
 srand(17283)
 for(let i=0;i<(app.mobile?351:1193);i++){
 let x=rnd(-16,16),z=rnd(-16,16),offset=rnd()
 for(let k=0;k<3;k++)a.push(x,offset,z)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 const m=new T.ShaderMaterial({
 uniforms:app.u,transparent:true,depthWrite:false,
 vertexShader:`
 varying float alpha;
 uniform sampler2D rainDepth;
 uniform float height,clockT,slice,rain,moon;
 void main(){
 float s=float(gl_VertexID);
 float event=clockT*(1.14+position.y*.417)+position.y*19.35;
 float age=fract(event)*.778;
 vec2 shift=vec2(5.21,9.78)*floor(event);
 vec2 q=cameraPosition.xz+mod(position.xz-cameraPosition.xz+shift+16.,32.)-16.;
 vec2 uv=.5+vec2(q.x,51.-q.y)/198.;
 float h=51.9-68.*texture2D(rainDepth,uv).r;
 float v=.74+.54*fract(s*.618405);
 float y=age*(v-age*4.905);
 if(y<=0.||h>slice||h< -4.75||max(abs(uv.x-.5),abs(uv.y-.5))>.499||abs(h-cameraPosition.y)>18.){
 gl_Position=vec4(2.,2.,2.,1.);alpha=0.;gl_PointSize=1.;return;
 }
 float fi=2.399963*s+position.y*7.;
 vec2 xz=q+age*vec2(cos(fi),sin(fi))*(.39+v*.37);
 vec4 p=viewMatrix*vec4(xz.x,h+.008+y,xz.y,1.);
 gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(height*projectionMatrix[1][1]*.0085/max(.4,-p.z),1.,5.);
 alpha=(1.-smoothstep(7.,16.,length(p.xyz)))*rain*.58*(1.-.58*moon);
 }`,
 fragmentShader:`varying float alpha;void main(){
 gl_FragColor=vec4(.818,.914,1.,alpha*(1.-smoothstep(.1,.49,length(gl_PointCoord-.5))));
 }`
 })
 let beads=new T.Points(g,m)
 beads.frustumCulled=false;beads.renderOrder=23;beads.visible=false
 app.scene.add(beads);return beads
}
function smoke(app){
 let p=[]
 for(let [i,v] of hearths.entries())for(let j=0;j<16;j++)p.push(v.x+.01*j,v.y,v.z+.004*i)
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 let m=new T.ShaderMaterial({uniforms:app.u,transparent:true,depthWrite:false,
 vertexShader:`
 uniform float clockT,wind,moon,height,rain,slice;
 varying float alpha;varying vec3 tint;
 void main(){
 float phase=fract(float(gl_VertexID)*.0625+position.z*.51+clockT*.224);
 vec3 p=position;
 float d=phase*phase;
 p+=vec3((1.34*wind+.59*sin(1.81*clockT+p.x))*d,phase*4.39,d*.83*wind+sin(2.81*clockT+p.x)*.26*phase);
 vec4 m=viewMatrix*vec4(p,1.);
 if(p.y>slice){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;alpha=0.;return;}
 gl_Position=projectionMatrix*m;
 gl_PointSize=clamp(height*projectionMatrix[1][1]*(.36+phase*1.68)/(-m.z),1.,188.);
 alpha=.177*(1.-phase)*smoothstep(0.,.13,phase)*(1.-rain*.72);
 tint=mix(vec3(.782,.793,.753),vec3(.21,.273,.291),moon);
 }`,
 fragmentShader:`varying vec3 tint;varying float alpha;void main(){
 float d=length(gl_PointCoord-.5);
 gl_FragColor=vec4(tint,(1.-smoothstep(.07,.5,d))*alpha);
 }`})
 let smoke=new T.Points(geo,m)
 smoke.frustumCulled=false;smoke.renderOrder=7;app.scene.add(smoke)
 return smoke
}
export function seasons(app,openPanel,note,reduced){
 let target=0,cycle=false,elapsed=0,slot=0,seed=19.3,rumble=0
 const rain=particles(app),vapor=smoke(app),beads=splash(app),u=app.u
 function choose(index,manual=true){
 if(manual)cycle=false
 target=index;elapsed=0
 if(target===2)seed=4.32
 update()
 }
 function update(){
 let n=cycle?'四季':target===0?'时令':presets[target][0]
 $('weather').querySelector('span').textContent=n
 $('weather').setAttribute('aria-pressed',String(target!==0||cycle))
 for(let q of document.querySelectorAll('[data-weather]'))q.setAttribute('aria-pressed',String(!cycle&&target===Number(q.dataset.weather)))
 if($('cycle'))$('cycle').setAttribute('aria-pressed',String(cycle))
 }
 function open(){
 openPanel('四季与天气','<div id="weatherPanel">'+presets.map(([name,c],i)=>'<button data-weather="'+i+'" style="--tint:'+c+'">'+name+'</button>').join('')+'</div><div class="seasonRow"><strong>随时间更替</strong><button id="cycle">四季轮转</button></div><p>花开、晴雨、晚霞与落雪会渐变。选择轮转可在一分钟内走过四季。按 N 单独切换昼夜。</p><button id="resume">返回林间</button>')
 update()
 for(let q of document.querySelectorAll('[data-weather]'))q.onclick=()=>{choose(+q.dataset.weather);$('drawer').close()}
 $('resume').onclick=()=>$('drawer').close()
 $('cycle').onclick=()=>{cycle=!cycle;slot=0;if(cycle)choose(stages[0],false);update();$('drawer').close()}
 }
 function tick(dt,time){
 elapsed+=dt;seed-=dt
 if(cycle&&elapsed>=60/stages.length){slot=(slot+1)%stages.length;choose(stages[slot],false)}
 let m=presets[target]
 for(let [k,a] of attributes.entries())u[a].value=mix(u[a].value,m[2+k],1-Math.exp(-dt*(a==='frost'?1.09:1.73)))
 const wetness=target===2?1:target===5?.96:0
 u.wet.value=mix(u.wet.value,wetness,1-Math.exp(-dt*(wetness>.4?.92:.32)))
 u.wind.value*=1+dt*.125*sin(time*.82)
 u.windDistance.value+=dt*u.wind.value
 u.lightning.value*=Math.exp(-dt*5.37)
 if(!reduced&&target===2&&seed<0){
 seed=10.9+7.3*Math.random();u.lightning.value=.35
 rumble=1.78
 }
 rumble-=dt
 let active=app.camera.position.y>app.u.datum.value&&app.camera.position.y<8650
 rain.visible=active&&Math.max(u.rain.value,u.frost.value,u.autumn.value,u.spring.value)>.016
 rain.geometry.instanceCount=Math.floor((app.mobile?3700:7900)*(u.rain.value>.014?1:u.frost.value>.01?.64:.084))
 beads.visible=rain.visible&&u.rain.value>.03&&app.camera.position.lengthSq()<210**2
 vapor.visible=active&&Math.hypot(app.camera.position.x,app.camera.position.z)<216
 return rumble<=0&&rumble+dt>0
 }
 $('weather').onclick=open
 return {tick,choose,open,get current(){return target}}
}
