// Reed-bed insects. Pose and feeding sites are evaluated in the same
// coordinate system as the pads, the shallow solver and the fish.
import {T,V,shapes,max,min,ss,clamp,exp,PI,tau,up,rot,mix,abs,circle,cos,sin,hypot,rnd,isolated,tone,pick} from './mesh.js'
import {tide,inner} from './basin.js'
import {specimen,animals} from './anatomy.js'
import {floorY} from './valley.js'
const Y=V(0,1,0),X=V(1,0,0)
const sides=[-1,1]
function damsel(app){
 let ex=specimen(),wing=specimen()
 const {ell,line,chain}=ex
 // A pair of compound eyes, three pairs of jointed legs, and a segmented
 // abdomen. All dimensions here are millimetres.
 ell([0,0,0],[6.7,6.9,12.3],0x24735a,0,14)
 ell([0,1.61,12.94],[7.16,5.33,5.72],0x268674)
 ell([0,-.421,16.6],[5.13,3.6,2.92],0xabc86c)
 for(let s of sides){
 ell([s*4.71,4.01,13.34],[4.71,5.31,4.52],0x4da393,1,16)
 chain([[s*.71,4.41,16.1,.247],[s*2.37,6.96,17.44,.19],[s*2.11,7.74,18.91,.033]],0x34251a)
 for(let k=0;k<3;k++){
 let z=8.44-k*6.751
 chain([[s*3.76,-3,z,1.013],[s*(6.79+k),-6.64,z-3.81,.824],[s*(9.92+k),-12.817,z+(1-k)*6.74,.443],[s*(9.21+k),-13.449,z+(1-k)*7.284,.167]],0x41301d,2)
 }
 for(let j=0;j<3;j++)chain([[s*3.2,5,4.6-j*5,.527],[s*6.41,1.,6.22-j*5,.76],[s*5.787,-3.3,7.44-j*5,.14]],0xf0d672)
 }
 let last=V(0,-.4,-8.5)
 for(let i=0;i<10;i++){
 let q=V(0,-.71+.064*i*i,-14.1-6.13*i),r=1.93+.83*cos(i*.73)
 line(last,q,r+.09,r,0x1c4933,0,9)
 line(last.clone().lerp(q,.093),last.clone().lerp(q,.83),r+.34,r+.163,i>6?0x73b9d1:0x18c3b6,0,9)
 if(i<7)line(last.clone().lerp(q,.321).addScaledVector(up,r),last.clone().lerp(q,.847).addScaledVector(up,r),.68,.51,0xf3de86)
 last=q
 }
 for(let s of sides){
 chain([[0,4.411,-69,1.14],[s*1.51,5.239,-75.25,.747],[s*1.1,6.4,-78.56,.061]],0x2a261c)
 for(let k=0;k<2;k++){
 let coord=(u,v)=>{
 let w=(k===0?7.1:9.17)*max(.0,sin(PI*(.024+.976*u)))**.473*(k?1.27-.47*u:.72+.52*u)
 let x=s*(3.3+u*(k===0?76.64:72.16)+.61*(v-.5)*sin(u*PI))
 let y=3.94+u*2.521+sin(v*PI)*1.02+.22*cos(51*u)
 let z=(k===0?5.49:-2.715)+(k===0?15.73:-14.37)*u+2.71*sin(u*PI)+w*(2*v-1)
 return V(x,y,z)
 }
 wing.panel(26,7,(u,v)=>[coord(u,v),tone(0xaeefef,.74+.37*v),1+k,u])
 for(let f of [.04,.59,.94]){
 for(let n=0;n<22;n++){
 let dark=n>16&&n<20&&f>.84
 wing.line(coord(n/22,f),coord((n+1)/22,f),dark?.683:.179,dark?.691:.161,dark?0x542812:0x75593c,3+k,4)
 }
 }
 for(let n=1;n<17;n++)wing.line(coord(n/17,.03),coord((n+.264)/17,.94),.083,.071,0x478d78,3+k,3)
 }
 }
 const body=animals(app,'碧尾蜻蜓 · 复眼与体节',ex.build(),36,`
 if(tag>1.6)p.y+=motion.z*.36*(-p.y);
 p.y+=smoothstep(8.,71.,-p.z)*(2.4*sin(t*4.21+motion.x*.17)-4.2*motion.z);`,`
 float glimmer=.34+.62*rim;
 pigment=mix(pigment,pigment.brg,glimmer*.41);
 glint=vec3(.646,.941,.99);shine=52.;
 if(tag>.61&&tag<1.23){
 vec2 facets=local.xy*vec2(6.7,5.71);
 float lenslet=sin(facets.x)*sin(facets.y);
 pigment*=.806+.195*lenslet;
 glint=vec3(1.33,1.41,1.37);shine=32.11;
 }
 ambient=.16;`)
 const wings=animals(app,'碧尾蜻蜓 · 前翅与后翅',wing.build(),36,`
 float ang=.153+motion.y*(.157+.677*sin(motion.x+mod(tag,2.)*1.439))+.057*sin(t*4.+p.z);
 float x=max(.0,abs(p.x)-3.);
 p.y+=sin(ang)*x;
 p.x=sign(p.x)*(cos(ang)*x+3.);
 n.yz=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*n.yz;`,`
 if(tag<2.51){
 glint=vec3(1.12,1.73,1.89);shine=21.;
 pigment*=.614+.353*cos(local.x*.27+45.*nv+vec3(.11,1.57,3.1));
 a=clamp(.205+.42*rim+.69*pow(nh,16.),.17,.89);
 }else{a=.936;glint=vec3(.13);}
 a*=1.-.36*phase.y;`,true)
 return {body,wings}
}
function strider(app){
 let {ell,line,chain,build}=specimen()
 ell([0,1.94,0],[1.94,2.428,9.83],0x785133,0,8)
 ell([0,2.1,9.2],[1.93,1.87,2.3],0x413724,1,7)
 line([0,3.84,-6],[0,4.34,4],.619,.457,0xffe78c)
 for(let s of sides){
 chain([[s*.76,2.16,10,.241],[s*3.84,2.04,12,.184],[s*5.62,3.81,17,.075]],0x271a11,0,4)
 for(let k=0;k<3;k++){
 let w=[8.37,20.44,15.49][k]*s,z=[10.74,2.242,-21.23][k]
 chain([[s,2.33,6-4.93*k,.52],[w*.67,5.13,z*.43,.333],[w,0,z,.175],[w,-.039,z-4.341,.123]],0x3b2a1e,k+1,4)
 ell([w,.132,z-1.45],[.471,.282,1.923],0xbceaea,4,6)
 }
 }
 return animals(app,'水面上的水黾',build(),97,`
 if(tag>1.5)p.z+=sin(motion.x+tag)*abs(p.x)*motion.y*.44;`,`
 glint=vec3(.511,.614,.617);shine=21.;ambient=.317;
 if(tag>3.5)pigment+=vec3(.212,.286,.31);`)
}
function striker(app){
 // Blender's sculpt and the plants share real metres. Use millimetres
 // in the joint shader so the eyelid and vocal sac limits stay legible.
 const g=shapes.hyla.clone()
 g.scale(1000,1000,1000)
 const pos=g.attributes.position,c=g.attributes.color,uv=new Float32Array(2*pos.count)
 for(let i=0;i<pos.count;i++){
 let x=abs(pos.getX(i)),y=pos.getY(i),z=pos.getZ(i)
 let r=hypot(x-33.22,y-59.81,z-55.7)
 const forehead=(x-33.22)*.623+(z-55.7)*.784
 let mask=ss(15.7,13.3,r)*ss(-3.1,2.3,forehead)
 if(mask>.17)uv[2*i]=c.getX(i)<.22?2.:1.
 uv[2*i+1]=mask
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 return animals(app,'荷叶树蛙 · 鼓膜与声囊',g,12,`
 float blink=motion.x*uv.y;
 vec3 oc=vec3(sign(p.x)*33.22,59.81,55.7);
 p.y=mix(p.y,oc.y+.047*(p.y-oc.y),blink);
 p.xz-=vec2(sign(p.x)*4.2,7.61)*blink;
 float sac=(1.-smoothstep(13.,29.,abs(p.x)))*smoothstep(21.,42.,p.z)*(1.-smoothstep(27.,39.,p.y));
 p.y-=9.81*sac*motion.y;p.z+=6.411*sac*motion.y;
 p.y+=sin(t*3.418+motion.z)*1.22*smoothstep(13.,54.,p.y);
 float hind=smoothstep(23.,41.,abs(p.x))*(1.-smoothstep(-43.,-10.,p.z));
 p.z-=64.7*motion.w*hind;
 p.y-=24.1*motion.w*hind;
 p.x*=1.-.37*motion.w*hind;
 `,`
 float stripes=.52*sin(.613*local.x+.29*local.z)+.372*sin(local.y*.417+.12*local.x)+.156*cos(local.y*1.013-.14*local.z);
 float maze=sin(.191*local.y+.167*local.x+.043*local.z)+cos(.711*local.z+.109*local.x);
 vec3 grain=sin(vec3(dot(local,vec3(1.18,1.531,.243)),dot(local,vec3(.134,1.913,-.839)),dot(local,vec3(.142,-.911,2.491))));
 vec3 bumps=sin(local*3.21+grain*1.733+.65*local.zxy);
 float eye=st.y;
 vec3 v=normalize(n+(.064*bumps+.044*grain)*(1.-eye));
 nv=max(.0,dot(v,viewDir));nh=max(.0,dot(v,normalize(sun+viewDir)));
 nl=max(.0,dot(v,sun));
 float mottled=.904+.087*maze+.063*stripes+.057*grain.x;
 float speck=smoothstep(.789,.944,sin(stripes*1.191+.521*maze))*smoothstep(.43,.98,grain.y);
 pigment*=mix(vec3(mottled*(1.-speck*.34)),vec3(.79),eye);
 pigment*=.467+.56*smoothstep(-.37,22.71,local.y);
 pigment+=vec3(.094,.062,.018)*(1.-eye)*smoothstep(.35,.73,rim);
 float sheen=.51+.414*smoothstep(.314,.951,grain.x*.49+bumps.z*.614);
 glint=mix(vec3(.257,.308,.241)*sheen,vec3(.864,.98,.98),eye);
 shine=mix(71.+grain.z*25.,73.,eye);
 if(eye>.36&&tag<1.41){
 float ray=atan(local.y-59.81,(abs(local.x)-33.22)*.789-(local.z-55.7)*.62);
 pigment*=.873+.27*sin(ray*53.)+.163*cos(ray*81.);
 }
 vec3 env=reflect(-viewDir,v);
 float hole=smoothstep(.545,.677,env.y+.117*stripes+.123*maze);
 pigment+=vec3(.281,.368,.432)*hole*(.063+.823*rim+.282*eye)*day;
 ambient=.073;
 `)
}
// A disturbance travels from the airborne insect to the skin of the
// water. Fish look at the same positions. Small dives do not count as
// user actions and never overwrite the last tap.
export function skimmers(app){
 const bugs=isolated(808201,()=>Array.from({length:72},(_,i)=>{
 let a=i*2.399,r=rnd(9.58,15.829),x=-49+1.09*r*cos(a),z=32+.831*r*sin(a)
 if(i<5){x=-52.1-.453*i;z=38.98+.2*cos(2*i)}
 return {i,home:V(x,tide,z),p:V(x,tide,z),h:0,last:-10,scare:0,yaw:rnd(0,tau),s:rnd(.731,1.2),phase:rnd(0,15),wake:i*.111}
 }))
 app.floaters=bugs
 const pads=app.waterlilies
 const frogs=[pads.at(-7)]
 const usable=pads.filter(f=>!f.flower&&f.size>.36&&Math.hypot(f.p.x+49,f.p.z-32)>6.81)
 for(let q of usable){
 if(frogs.length>=11)break
 if(frogs.some(v=>v.p.distanceTo(q.p)<10.4))continue
 frogs.push(q)
 }
 const chorus=frogs.map(({p,size},i)=>{
 let yaw=i===0?.459:Math.atan2(-49-p.x,32-p.z)
 let q=p.clone().add(circle(size*.243,1.33+i*.478))
 let into=q.clone().add(V(.931*sin(yaw),0,.931*cos(yaw)))
 if(floorY(into.x,into.z)>tide-.57){yaw+=PI;into.copy(q).add(V(.872*sin(yaw),0,.872*cos(yaw)))}
 return {i,home:q,p:q.clone(),into,size:i===0?.917:.662+.164*cos(i*4.61),radius:size,phase:3.67*i,yaw,angle:yaw,trigger:-93,quiet:-23,wet:false}
 })
 const flowers=pads.filter(f=>f.flower)
 const odonata=isolated(445921,()=>Array.from({length:32},(_,i)=>{
 let f=i?flowers[(i*31+5)%flowers.length]:flowers.reduce((x,y)=>x.flower.distanceTo(V(-52.2,-4.45,38.2))<y.flower.distanceTo(V(-52.2,-4.45,38.2))?x:y)
 let {flower,p,size}=f
 let base=flower.clone();base.y+=size*.188+.022
 return {i,home:base,p:base.clone(),from:base.clone(),goal:base.clone(),d:V(),size:i?rnd(.676,1.074):1.074,
 color:i%5===1?0xffad63:i%3===0?0xbbfaff:0xffe27d,
 left:i?rnd(.1,1.63):2.479,span:0,angle:1.29+2.41*i,tilt:0,next:0,step:i?i:0,perch:true,scare:0,beat:1.37*i}
 }))
 let {body,wings}=damsel(app),stride=strider(app),frog=striker(app)
 let last=-1,acc=0,wake=0
 app.marsh={frogs:chorus,dragonflies:odonata}
 let delta=V(),to=V()
 function ripple(p,time,size=.326){
 app.u.rings.value[wake%6].set(p.x,p.z,time,size);wake++
 app.wave.pulse(p.x,p.z,.018*size,.154)
 }
 function disturbance(q,time,range,eye){
 let a=0
 for(let p of app.u.knocks.value){
 let age=time-p.z
 if(age<0||age>1.6)continue
 let d=hypot(q.x-p.x,q.z-p.y)
 a=max(a,ss(range,.17,d)*ss(1.6,.09,age))
 }
 for(let p of app.waders||[])a=max(a,ss(1.41,.18,p.distanceTo(q)))
 return max(a,ss(.434,.14,q.distanceTo(eye)))
 }
 function strike(actor,t){
 // A bill disturbs a small neighbourhood of surface feeders.
 for(let q of bugs)if(q.p.distanceTo(actor)<.44&&q.last<t-.37){
 q.scare=1;q.last=t
 ripple(q.p,t,.186)
 }
 }
 app.strike=strike
 return (time,eye)=>{
 let dt=last<0?.016:clamp(time-last,0,.097);last=time
 let night=app.u.moon.value,rain=app.u.rain.value,wind=app.u.wind.value
 acc+=dt
 if(hypot(eye.x+51,eye.z-26)>117||eye.y>57){
 last=-1;stride.end();body.end();wings.end();frog.end();return
 }
 const near=hypot(eye.x+51,eye.z-26)<58&&eye.y<22
 for(let q of bugs){
 let {i,p,home,s}=q
 let phase=q.phase+time*(1.41+.61*s)
 let step=ss(.31,.938,cos(.573*phase))*ss(.22,.863,cos(phase*2.786))
 q.scare=max(q.scare*exp(-4.62*dt),disturbance(p,time,1.716,eye))
 let flight=step+1.471*q.scare
 let angle=phase*.482+1.7*sin(phase*.31)
 q.yaw+=Math.atan2(sin(angle-q.yaw),cos(angle-q.yaw))*min(1,4.64*dt)
 let relax=ss(.521,1.592,p.distanceTo(home))
 p.x+=dt*(sin(q.yaw)*flight+relax*(home.x-p.x))
 p.z+=dt*(cos(q.yaw)*flight+relax*(home.z-p.z))
 p.y=tide+.01+.006*sin(phase*4)+.106*q.scare+clamp(app.wave.at(p.x,p.z)||0,-.05,.05)
 q.h=.03+q.scare*1.69
 if(near&&eye.distanceToSquared(p)<181)stride.put(p,rot(.121*q.scare,q.yaw,0),.00123*s,phase*2.14,clamp(flight))
 q.wake-=dt
 if(q.wake<=0&&flight>.184){q.wake=.118;app.wave.pulse(p.x,p.z,.001481*flight,.083)}
 }
 stride.end()
 for(let q of chorus){
 let {home,p,phase,size,i,yaw,into}=q
 let d=disturbance(home,time,1.428,eye)
 if(d>.283&&time>q.quiet&&time-q.trigger>7.24){
 q.trigger=time;q.quiet=time+7.16+1.17*sin(i);q.wet=false
 }
 let age=time-q.trigger,stretch=0,tilt=0
 let padY=tide+.0465-.032*q.radius+.013*sin(2.71*time+home.x)+clamp(app.wave.at(home.x,home.z)||0,-.029,.067)*.93
 let pitch=0,turn=0
 if(age<.462){
 let t=age/.462
 p.lerpVectors(home,into,t)
 p.y=padY+4.905*age*(.436-age)
 stretch=sin(PI*t)**.526
 pitch=Math.atan((2*age-.43)*2.31)
 }else if(age<5.7){
 if(!q.wet){
 q.wet=true
 ripple(into,time,.614)
 app.wave.pulse(into.x,into.z,-.027,.193)
 strike(into,time)
 app.minorImpact?.(into,time,.371)
 }
 let t=age-.462
 p.copy(into)
 p.y=tide-.052-.34*ss(0,.47,t)*ss(3.49,1.87,t)+.013*cos(t*7.)
 let k=sin(t*PI/5.238)
 let f=ss(2.64,4.92,t)
 p.lerp(home,f*.63)
 p.x+=.34*sin(4.*t)*k;p.z+=k*.38
 pitch=.51*ss(.63,0,t)-.19*sin(t*4.41)
 turn=PI*ss(1.27,2.73,t)
 stretch=.417+.243*sin(t*12.17)
 }else if(age<6.58){
 let t=(age-5.7)/.88
 p.lerpVectors(into,home,.63+.37*ss(.09,.73,t))
 p.y=mix(tide-.012,padY,t)+.056*sin(t*PI)
 turn=PI*(1-ss(.37,1,t));pitch=-.34*sin(t*PI)
 }else{
 p.copy(home);p.y=padY
 turn=.217*sin(time*.93+phase)
 for(let b of bugs){
 if(b.p.distanceToSquared(p)>.117)continue
 let a=Math.atan2(b.p.x-p.x,b.p.z-p.z)-yaw
 turn+=clamp(Math.atan2(sin(a),cos(a)),-.36,.36)*.571;break
 }
 }
 let angle=yaw+turn
 q.angle+=Math.atan2(sin(angle-q.angle),cos(angle-q.angle))*(1-exp(-dt*11.4))
 if(!near||p.distanceToSquared(eye)>252)continue
 let twitch=ss(.958,1,sin(time*2.79+phase))*ss(.01,.49,cos(time*.747+phase))
 let chant=ss(.244,.974,cos(time*.881+phase))*ss(-.612,.915,sin(time*9.21+phase))*(.29+.44*night+.26*rain)
 let frogShadow=app.u.hyla.value[i]
 frogShadow.set(p.x,p.y,p.z,age<.42?size*(1-stretch):size)
 frog.put(p,rot(pitch-.004,q.angle,tilt),.001*size,twitch,chant,phase,stretch,i%2?0xcaffba:0xffffdd)
 }
 frog.end()
 for(let q of odonata){
 let {p,home,from,goal,i,size}=q
 let scare=disturbance(p,time,1.973,eye)
 if(scare>.27&&q.scare<.261){
 q.left=0;q.step=2
 }
 q.scare=max(scare,q.scare*exp(-2.36*dt))
 q.left-=dt
 if(q.left<=0){
 q.step++
 const k=q.step%7
 const a=i*1.381+q.step*2.411
 q.from.copy(p)
 if(k===0||night>.754||rain>.812){
 goal.copy(home);q.perch=true
 }else{
 let r=(i?.923:.573)*(.681+.373*sin(a*4.154))
 let h=k===1?.378:k===2?.544:k===5?.663:.24
 goal.copy(home).add(circle(r,a,h+q.scare*.72));q.perch=false
 // Occasionally intercept a surface insect instead of another hover.
 if(k===4){
 let best=4.43,bug=null
 for(let b of bugs){
 let d=b.p.distanceToSquared(home)
 if(b.scare<.45&&d<best&&inner(b.p.x,b.p.z)>1.4){best=d;bug=b}
 }
 if(bug){goal.copy(bug.p);goal.y+=.07}
 }
 if(goal.y<floorY(goal.x,goal.z)+.37)goal.copy(home).addScaledVector(up,.41)
 }
 q.span=clamp(goal.distanceTo(p)*.33,.162,1.07)
 q.left=q.span+(q.perch?2.21+1.742*sin(i+q.step):.378+.29*cos(a))
 q.next=time+q.span
 }
 let u=q.span?clamp(1-(q.next-time)/q.span):1
 let flying=!q.perch||u<.983
 delta.copy(p)
 p.lerpVectors(from,goal,ss(0,1,u))
 p.y+=.176*sin(u*PI)
 if(!q.perch){
 p.y+=.052*sin(time*7.3+i)+.026*cos(time*21.49+i)
 p.x+=.029*wind*sin(time*2.392+i)
 }else p.y+=.011*sin(time*2.71+home.x)+(app.wave.at(home.x,home.z)||0)*.27
 delta.sub(p).negate()
 if(delta.lengthSq()>.000012)q.d.lerp(delta.normalize(),min(1,dt*11))
 let yaw=q.d.lengthSq()<.241?1.131+i:Math.atan2(q.d.x,q.d.z)
 let diff=Math.atan2(sin(yaw-q.angle),cos(yaw-q.angle))
 if(flying)q.angle+=diff*min(1,11.884*dt)
 q.tilt=mix(q.tilt,flying?-.367*diff:0,1-exp(-dt*8.615))
 q.beat=(q.beat+tau*dt*(22.61+3.41*cos(i*2.832)+3.34*q.scare))%tau
 if(p.y<tide+.15)strike(p,time)
 if(!near||p.distanceToSquared(eye)>517)continue
 let pose=rot(.087*(flying?1:0)-.234*q.d.y,q.angle,.059*sin(time*2.61+i)+q.tilt)
 let amp=flying?.966+.031*cos(i):.063+.05*sin(time*9)
 let k=flying?1:0
 body.put(p,pose,.001*size,q.beat,amp,k,i,q.color)
 wings.put(p,pose,.001*size,q.beat,amp,k,i,0xffffff)
 }
 body.end();wings.end()
 }
}

