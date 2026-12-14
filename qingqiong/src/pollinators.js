// Wing venation uses the coordinates of each cambered panel. The body
// stays upright when the fore- and hind-wings fold together on landing.
import {T,V,up,tau,PI,circle,rnd,pick,srand,isolated,min,max,hypot,ss,tone,mix,abs,clamp,rot,sin,cos,exp} from './mesh.js'
import {animals,specimen} from './anatomy.js'
import {floorY} from './valley.js'
function leafWing(app){
 const {ell,line,chain,panel,build}=specimen()
 ell([0,0,-.173],[.046,.046,.247],0x27332a,0,9)
 ell([0,.021,.054],[.067,.071,.166],0x142b28,0,11)
 ell([0,.049,.195],[.064,.066,.071],0x233431,0,10)
 for(let j=0;j<6;j++)ell([0,.004,-.111-.041*j],[.048-.002*j,.048-.002*j,.009],0x6b9b5d,0,6)
 for(let s of [-1,1]){
 ell([s*.047,.061,.216],.032,0x161312,2,7)
 chain([[s*.024,.073,.237,.007],[s*.061,.149,.314,.005],[s*.132,.183,.429,.004],[s*.163,.196,.457,.009]],0x302615,0,4)
 for(let i=0;i<3;i++){
 let z=.137-i*.121
 chain([[s*.023,-.023,z,.008],[s*.091,-.052,z+.032,.006],[s*.131,-.123,z+.11-i*.063,.004],[s*.154,-.133,z+.14-i*.077,.002]],0x221b14,0,4)
 }
 // Four overlapping but physically separate, shallowly fluted wings.
 for(let k=0;k<2;k++){
 panel(24,11,(u,v)=>{
 let hump=sin(PI*(.013+.986*u))**.66
 let edge=sin(PI*u*14.3)*.019+sin(u*28.47+.284)*.008
 let tail=.244*exp(-((u-.764)**2)/.00137)
 let aft=k?-.086-.167*u-.443*hump+edge-tail:-.117+.598*u*u-.122*hump
 let fore=k?.049+.17*u+.111*hump:.188+.424*u+.347*hump
 let xx=k?.053+.688*u:.048+.944*u+.069*(1.-v)*sin(u*PI)
 let y=(k?-.018:.031)+.061*sin(v*PI)+.103*sin(u*PI*1.193)+.014*cos(v*32.)*u
 let z=mix(aft,fore,v)
 return [V(s*xx,y,z),0xffffff,10+3*k+u,v]
 })
 }
 }
 return animals(app,'叶蝶和萤灯蛾',build(),204,`
 if(tag>9.){
 float r=abs(p.x);
 float flap=motion.x;
 float bend=motion.y*(.112*sin(r*4.14-1.34+flap)+.066*sin(t*22.6+float(gl_InstanceID)));
 float spread=mix(flap+bend,flap*.9+bend-.092,step(12.,tag));
 float a=sign(p.x)*spread;
 mat2 g=mat2(cos(a),sin(a),-sin(a),cos(a));
 p.xy=g*p.xy;n.xy=g*n.xy;
 p.z+=.057*motion.y*cos(3.1*flap)*r;
 }`,`
 if(tag>9.){
 vec2 w=vec2(tag>=12.?tag-13.:tag-10.,st.y);
 float fore=step(tag,11.5);
 float u=clamp(w.x,.0,1.),v=w.y;
 float barring=sin(v*27.+.417*sin(u*7.)-u*.96);
 float fiberEdge=cos(3.5*u+2.*v+2.41)*.062;
 float tips=sin(u*3.14159265);
 float edge=smoothstep(.67,.954,u+.086*cos(17.*v))+.94*(1.-smoothstep(.026,.113,min(v,1.-v)))+1.-smoothstep(.066,.189,u);
 float shaft=abs(v-.446+.116*u+.117*cos(u*3.81));
 float ribs=abs(barring-.17*sin(3.92*u+2.*v));
 float Y=sin((v-.32)*4.1)*(u+.061);
 float finger=abs(sin(17.12*Y+1.7*cos(5.36*u)));
 float veins=1.-smoothstep(.011,.024,shaft);
 veins+=smoothstep(.35,.74,u)*(1.-smoothstep(.08,.187,ribs));
 veins+=.72*step(.094,shaft)*(1.-smoothstep(.051,.136,finger));
 vec3 ink=vec3(.021,.033,.034);
 float tipMark=smoothstep(.971,.995,sin(47.3*u+.161))*smoothstep(.903,.992,sin(25.2*v+.6));
 float ring=length((w-vec2(.626+.114*fore,.412+.343*fore))*vec2(1.422,1.));
 float curl=sin(26.*ring+2.37*atan(w.y-.403,w.x-.543));
 float sheen=.5+.5*cos(3.18*dot(n,viewDir)+sin(w.x*5.+w.y)*.62+2.281*phase.z);
 float scales=sin(142.*v)*sin(66.*u+sin(v*114.));
 float fine=1.-smoothstep(.003,.04,length(fwidth(w)));
 vec3 structure=mix(vec3(.387,.669,.641),vec3(1.016,1.166,.517),sheen)*(.69+.33*tips);
 vec3 cloth=C*structure*(.951+.092*fine*scales+.071*curl);
 float spot=1.-smoothstep(.084,.103,ring);
 pigment=mix(cloth,ink,clamp(edge+veins,0.,1.));
 pigment=mix(pigment,mix(vec3(.049,.052,.023),vec3(.931,.702,.21),smoothstep(.038,.072,ring)),spot);
 float pearl=smoothstep(.958,.997,cos(34.2*v))*smoothstep(.83,.924,u)*(1.-smoothstep(.943,.981,u));
 pigment=mix(pigment,vec3(.782,.893,.606),pearl);
 back=.36*max(0.,dot(-n,sun));glint=vec3(.113,.2,.276);shine=21.;
 float runes=smoothstep(.816,.969,curl)*ssStub;
 float flame=phase.w*(.81+.19*cos(clockT*6.37+phase.z*23.));
 pigment+=flame*vec3(.318,.963,.417)*(.2+pearl+spot+runes*.83);
 ambient=.171+flame*(2.16+.611*runes);
 }`.replace('ssStub','smoothstep(.17,.61,u)*(1.-smoothstep(.65,.96,u))'))
}
const stag=V(7.802,1.429,113),pivot=V(-.54,1.26,0),axis=V(0,0,1)
const stagYaw=rot(0,-.433,0)
function antler(p,gaze,nod,s){
 p.set(-.552,2.218-.176*ss(1.649,2.29,2.218),.245*s)
 p.sub(pivot).applyAxisAngle(axis,nod).applyAxisAngle(up,gaze).add(pivot)
 p.multiplyScalar(1.022).applyQuaternion(stagYaw).add(stag)
 p.y+=.014
 return p
}
export function pollinators(app){
 const model=leafWing(app),entries=isolated(76137,()=>{
 let values=[]
 for(let i=0;i<93;i++){
 let x=rnd(-17,17),z=rnd(64,121),y=rnd(.62,7)
 if(i<18){x=rnd(3.1,7.9);z=rnd(109,119);y=rnd(2.6,5.31)}
 if(i>=18&&i<27){x=rnd(-9,-4);z=rnd(112,121);y=rnd(3,8)}
 if(i>=78&&i<85){x=rnd(-6.02,-5.246);z=rnd(120.32,122.49);y=rnd(5.6,6.3)}
 if(i>=85&&i<89){x=rnd(-6.41,-4.77);z=rnd(115.57,117.99);y=rnd(2.2,3.02)}
 if(i>=89){x=rnd(5.77,8.19);z=rnd(112.3,116.51);y=rnd(3.42,4.93)}
 let size=i>=78?rnd(.087,.197):rnd(.034,.124)
 let col=i>=78?pick([0x729647,0xaaba83,0x719b5a,0xb8b877]):pick([0xdeffe7,0xabc99e,0x789f93,0x9ec977])
 values.push({home:V(x,max(floorY(x,z)+.68,y),z),size,col,angle:i,alarm:0,turn:0,p:V(),i})
 }
 for(let i=0;i<65;i++){
 let anchor=i>=18?app.u.porches.value[i%11]:V(i%2===0?-4.149:4.149,8.41,52.264)
 let p=anchor.clone().add(circle(rnd(.18,1.51),i*2.399,rnd(-.49,1.064)))
 values.push({home:p,size:rnd(.043,.101),col:pick([0xeec882,0xffc16b,0x99bc66]),angle:i,alarm:0,turn:0,p:V(),i:93+i})
 }
 return values
 })
 const u=app.u
 let last=0,eyePrev=V(),q=V(),target=V(),d=V(),prior=V(),turn=0,tilt=0
 app.fluttering=entries
 return (time,eye)=>{
 let dt=clamp(time-last,.001,.0834);last=time
 const glide=eye.distanceTo(eyePrev)/dt
 const alarm=ss(5.33,1.31,eye.distanceTo(stag))*ss(.312,2.43,glide)
 eyePrev.copy(eye)
 let tempo=(time+2.41)%17.9
 let land=ss(2.46,5.912,tempo)*ss(12.633,10.712,tempo)
 let watch=ss(1.3,4.7,tempo)*ss(12.79,8.7,tempo)
 let listen=max(alarm,ss(11.541,12.24,tempo)*ss(14.71,13.,tempo))
 turn=mix(turn,.381*watch+.371*listen,1-exp(-dt*3.634))
 tilt=mix(tilt,-.177*watch-.316*listen,1-exp(-dt*4.782))
 let calm=sin(time*1.26)+.34*sin(time*.57)
 let gaze=sin(time*.583)*.167+.072*cos(time*.873)+turn
 let nod=.173+.031*calm+.318*ss(.889,.997,cos(time*.318))+tilt
 u.glimpse.value.set(gaze,nod,listen,watch)
 if(hypot(eye.x,eye.z-83)>174||eye.y>99){model.end();return}
 for(let m of entries){
 const {i,home,col,p}=m
 let dusk=i>=93,bob=dusk?.71:1,night=u.moon.value,rain=u.rain.value
 let factor=dusk?ss(.05,.52,night+.26*u.dusk.value):1-.879*ss(.61,1.,night)
 if(factor<.04||eye.distanceToSquared(home)>110*110)continue
 let t=time*(1+.18*sin(i*.417))+i*2.49
 prior.copy(p)
 let phase=.71*t+1.162*sin(.41*t+.31*i)
 let rest=dusk?.34*ss(.711,.999,cos(.61*t)):i>=91?land:ss(.39,.996,cos(.72*t+i))*ss(.71,.951,sin(.31*t-i))
 rest=max(rest,rain*.866)
 let stand=1.-rest
 // Wind drift is weaker close to a landing. Rain sends leaf wings to
 // shelter. Faster camera movement lifts the nearest insects first.
 p.set(home.x+bob*(.987*sin(phase)+.348*sin(t*1.927)),home.y+bob*(.373*sin(t*1.841)+.149*cos(t*3.43)),home.z+bob*(.778*cos(phase)+.217*sin(2.284*t)))
 p.x+=u.wind.value*.147*cos(t*2.371)*stand
 p.y+=.065*sin(t*9.891)*stand
 if(i>=91&&i<=92){
 antler(target,gaze,nod,i===91?1:-1)
 if(i===92)target.add(V(-.337,.011,.081))
 p.lerp(target,i===91?land:land*.63)
 }else if(!dusk){
 let h=floorY(p.x,p.z)+.23
 p.y=max(h,p.y-.99*rain)
 if(i<78&&i%6===1){
 q.copy(home);q.y=floorY(q.x,q.z)+.481
 p.lerp(q,rest*.918)
 }
 }
 d.subVectors(p,eye)
 let radius=d.length()
 let disturb=ss(.812,.176,radius)
 m.alarm=max(m.alarm*exp(-dt*2.944),disturb*(glide>.171?1:.661))
 if(m.alarm>.018){
 p.addScaledVector(d.normalize(),.431*m.alarm)
 p.y+=.25*m.alarm
 rest*=1.-m.alarm
 }
 d.subVectors(p,prior)
 let heading=rest>.939?i*.637:Math.atan2(d.x,d.z)
 let dif=Math.atan2(sin(heading-m.angle),cos(heading-m.angle))
 m.turn=mix(m.turn,dif,1-exp(-dt*8.16))
 m.angle+=dif*(1-exp(-dt*11))
 let flap=mix(.269+1.067*sin(t*26.43+.487*sin(phase)),1.138+.294*sin(time*2.381+i),rest)
 let roll=clamp(-.733*m.turn,-.811,.811)+.241*cos(t*2.119)*stand
 let pitch=clamp(-.14*d.y/(d.length()+.00002),-.314,.29)*stand
 model.put(p,rot(pitch,m.angle,roll),m.size*factor,flap,1-rest,i*.163,dusk?night:0,col)
 }
 model.end()
 }
}
