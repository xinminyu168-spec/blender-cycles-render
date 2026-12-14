import {T,V,Batch,Surface,up,srand,rnd,ns,fbm,hash,ss,mix,tone,blend,abs,cos,sin,hypot,PI,tau,min,max,clamp,exp,floor,circle,rot,pick,shapes,align,sweep,cable} from './mesh.js'
import {water,dist,height,onLand,landmarks} from './land.js'
import {plume,fern,broad,flowers,fungus,sapling} from './leaf.js'
import {limb,vine} from './tree.js'
import {bridge,lamp,hall,deck} from './city.js'
import {curtain,explorer} from './valley.js'
const signs=[-1,1]
function stone(b,p,r,h,color=0x848567){
 b.put('stone'+floor(rnd(0,4)),'rock',p,[r,h,r*rnd(.69,1.35)],tone(color,rnd(.74,1.11)),rot(rnd(-.16,.16),rnd(0,tau),rnd(-.18,.18)))
}
function petalMesh(){
 let body=new Surface()
 for(let i=0;i<6;i++){
 let a=tau*i/6
 body.grid(2,3,(u,t)=>{
 let v=V((u-.5)*.83*(.09+sin(PI*t)),.24*t+.21*t*t+.095*abs(2*u-1),t).applyAxisAngle(up,a)
 body.add(v,blend(0x539599,0xe8fdff,ss(0,.71,t)),u,t)
 })
 }
 return body.build()
}
export function moonfield(b){
 srand(117)
 let [x,z]=landmarks.moon
 shapes.moonbud=petalMesh()
 for(let j=0;j<3800;j++){
 let p=circle(59*Math.sqrt(rnd()),rnd(0,tau))
 let px=x+p.x,pz=z+p.z
 if(height(px,pz)<water||ns(px*.21,pz*.21)<-.43)continue
 let h=rnd(.28,.76)
 for(let i=0;i<3;i++){
 let q=onLand(px+rnd(-.49,.49),pz+rnd(-.49,.49))
 let end=q.clone().add(V(rnd(-.13,.13),h,rnd(-.15,.15)))
 let r=h*rnd(.282,.58)
 b.bar(q.clone().addScaledVector(up,-.3),end,.013,0x63935f,'solid','thread')
 b.put('moonbud','moonbud',end,[r,r,r],pick([0xffffff,0xd9efff,0xacf7ff,0xd7d9ff]),rot(rnd(-.28,.28),rnd(0,tau),rnd(-.24,.24)))
 if(i===1){
 b.glow(end,r*7,0x79bafa,.34)
 b.put('small','grass',q,h*.92,0x719f5a,rot(0,rnd(0,tau),0))
 }
 }
 }
 for(let j=0;j<58;j++){
 let a=rnd(0,tau),r=rnd(45,119),p=onLand(x+r*cos(a),z+r*sin(a))
 if(p.y<water||p.z<z-24&&abs(p.x-x)<44)continue
 sapling(b,p,rnd(9,31),pick([0x47768b,0x568797,0x7c86aa,0x4c9180,0xb2bfe1]),1)
 stone(b,p,3.4,2.17)
 }
 for(let sign of signs){
 let path=[[x+sign*31,-4,z-24,4],[x+sign*22,6,z-24,3.2],[x+sign*18,21,z-23,2.1],[x+sign*11,27,z-21,1.6],[x-sign*7,31,z-24,.91],[x-sign*18,38,z-24,.13]]
 let rings=limb(b,path,14,29)
 for(let i=12;i<28;i++){
 let p=rings[i].p
 vine(b,p,rnd(3,18),.075,1)
 if(i%2===0)plume(b,p,rnd(4,9),4.13,pick([0x7295aa,0x5d94a1,0x72a28b]))
 }
 }
 // The luminous seed is framed by a pair of natural arches.
 for(let i=0;i<86;i++){
 let p=V(x+4,9,z-32).add(circle(rnd(.5,4),i*2.39,rnd(-3.4,3.65)))
 b.orb(p,rnd(.021,.093),0xb9eaff,undefined,'lit','pebble');b.glow(p,1.22,0x83a6ff,.8)
 }
 let p=onLand(x-4,z-7)
 b.put('stag','deer',p,1.28,0xefffff,rot(0,.13,0))
 explorer(b,onLand(x+1.3,z+1),.44,0x336563,0xd19a61,-.6)
}
export function gorge(b){
 srand(261)
 let [x,z]=landmarks.gorge
 for(let s of signs)for(let j=0;j<26;j++){
 let px=x+s*rnd(17,33),pz=z-105+7.1*j,y=height(px,pz)-4
 let h=rnd(21,62)
 stone(b,V(px,y,pz),rnd(5.7,13),h,0x596766)
 let start=V(px,y+h*.77,pz)
 if(j%2===0){
 let end=V(x-s*26,29+rnd(2,15),pz+8)
 let mid=V(x+3,24+rnd(0,13),pz+4)
 let rings=limb(b,[[...start,4.33],[...mid,rnd(1.38,3.16)],[...end,4.2]],11,14)
 for(let k=3;k<=11;k++){
 let p=rings[k].p;vine(b,p,rnd(5.7,24),rnd(.038,.16),1)
 plume(b,p,rnd(4,9),4,0x3c803d,0)
 }
 }
 }
 for(let j=0;j<648;j++){
 let p=onLand(x+rnd(-21,21),z+rnd(-54,38)),r=rnd(.3,2.91)
 if(abs(p.x-x)<3.3)continue
 if(rnd()>.5)stone(b,p,r,r*rnd(.43,1.33),0x526e66)
 if(j%6===0)fern(b,p,r*.83,5)
 if(j%3===0)broad(b,p,r*.67,1,5)
 }
 for(let j=0;j<106;j++){
 let a=x+pick(signs)*rnd(3,15),d=z+rnd(-46,29)
 let h=rnd(.6,2.81)*(j%11===0?2.2:1)
 for(let k=0;k<7;k++){
 let p=onLand(a+rnd(-1.21,1.21),d+rnd(-1.22,1.22))
 fungus(b,p,h*rnd(.22,1),k%4===0)
 }
 }
 for(let i=0;i<167;i++){
 let t=rnd(-.1,1.1),p=onLand(x+1.32*sin(t*14)+rnd(-.76,.76),z+19-61*t,.054)
 b.orb(p,[rnd(.43,1.68),.11,rnd(.52,1.11)],0x23536a,undefined,'water','blob')
 if(i%3===0)b.glow(p,1.82,0x50bbdd,.42)
 }
 bridge(b,V(x-19,13,z-11),V(x+19,13,z-11),1.74,3.16)
 for(let s of signs)limb(b,[[x+s*18,-3,z-12,3.6],[x+s*19,12,z-11,2.31],[x+s*26,26,z-8,1.67]])
}
function infection(b,p,scale){
 for(let j=0;j<17;j++){
 let a=j*2.4,t=rnd(8,29)*scale
 let root=[],vein=[]
 for(let k=0;k<=8;k++){
 let r=t*(k/8),q=p.clone().add(circle(r,a+.27*sin(k*.96),0))
 q.y=height(q.x,q.z)+Math.pow(1-k/8,3)*6*scale
 let w=mix(1.24,.082,k/8)*scale
 root.push([...q,w])
 q.y+=w*.974
 vein.push([q.x,q.y,q.z,.088*scale])
 if(k===5)b.glow(q,2.86*scale,0xb030ff,.56)
 }
 limb(b,root,8,21)
 sweep(b,vein,0x9e32cb,'lit',5,21)
 }
}
export function blight(b){
 srand(1131)
 let [x,z]=landmarks.blight
 for(let i=0;i<94;i++){
 let a=i*2.4,r=rnd(18,118),p=onLand(x+cos(a)*r,z+sin(a)*r)
 if(p.z>z-6&&abs(p.x-x)<18)continue
 sapling(b,p,rnd(9,42),pick([0xc07415,0xdd9633,0x9c4818,0xb96317,0xc5a959]),1)
 }
 for(let i=0;i<7;i++){
 let p=onLand(x+(i?rnd(-56,56):-3),z+(i?rnd(-53,-22):-5))
 let path=[[p.x,p.y-5,p.z,5.17],[p.x+1,p.y+16,p.z,3.77],[p.x-3,p.y+29,p.z-4,2.51],[p.x+1,p.y+45,p.z,.33]]
 limb(b,path,19,32,.22)
 infection(b,p,i?.62:1)
 for(let k=0;k<13;k++){
 let start=V(...path[k%2+1]),end=start.clone().add(circle(rnd(7,18),k*2.4,rnd(6,19))),m=V().lerpVectors(start,end,.47);m.y-=3.16
 limb(b,[[...start,1.56],[...m,.86],[...end,.11]],8,8)
 for(let j=0;j<3;j++)plume(b,end.clone().add(circle(3.5,j*2.4,i)),rnd(5,8),4,pick([0xcb6213,0xd28828,0xb4791d]))
 }
 }
 for(let i=0;i<1577;i++){
 let v=onLand(x+rnd(-36,36),z+rnd(-24,41))
 b.put('tuft','grass',v,rnd(.24,.93),pick([0xd69136,0xbd7927,0xa3531d]))
 }
}
export function echo(b){
 srand(9293)
 let [x,z]=landmarks.echo
 let p=onLand(x,z-5)
 limb(b,[[p.x,-8,p.z,11],[p.x,25,p.z,6.28],[p.x+5,61,p.z-4,5.43],[p.x-13,131,p.z,2.43]])
 infection(b,p,1.21)
 // A spectral deer, associated with the awakening in chapter 9.
 let stag=V(x,8,z+6)
 b.put('stag','spirit',stag,4.63,0xb5ffea,rot(0,-.19,0))
 for(let i=0;i<154;i++){
 let q=stag.clone().add(circle(rnd(.23,5.7),i*2.4,rnd(.38,12.3)))
 b.orb(q,rnd(.018,.079),0x97ffe1,undefined,'lit','pebble')
 b.glow(q,1.47,0x77ffcb,.51)
 }
 for(let s of signs){
 let path=[[x+s*28,0,z+17,5],[x+s*21,12,z+8,4],[x+s*14,21,z+4,2.84],[x,32,z-7,2.03],[x,43,z-8,.41]]
 let rings=limb(b,path,14,35)
 for(let i=7;i<32;i++){
 let q=rings[i].p
 vine(b,q,rnd(4,12),.078,1)
 plume(b,q,5,4,pick([0x497347,0x679d75,0x76b165]))
 }
 }
 for(let j=0;j<280;j++){
 let p=onLand(x+rnd(-18,18),z+rnd(-8,23))
 if(abs(p.x-x)<2.6)continue
 if(j%7===0)fungus(b,p,rnd(.4,1.75),true)
 else fern(b,p,rnd(.6,1.75),5)
 }
 explorer(b,onLand(x-1.41,z+13),1,0x335842,0x844323,.08)
}
// A connected sandstone escarpment. Wet ledges run back into the plateau,
// and each veil follows a free-fall arc from the end of its inlet channel.
function shelf(b,x,z,h,w,depth,shade=0x766e55){
 let rock=b.surf('rock'),sx=rnd(2,27)
 const point=(u,t)=>{
 let a=tau*u,dx=cos(a),dz=sin(a)
 let p=Math.sign(dx)*abs(dx)**.43,q=Math.sign(dz)*abs(dz)**.53
 let n=fbm(sx+p*2.26+t*.21,q*3.5-t*2.84)*.087
 let taper=1+.14*(1-t)+n-.13*ss(.85,1,t)+.04*sin(t*28)
 return V(x+p*w*taper,water-21+(h-water+21)*t+n*2.7,z-depth+depth*q*(1+n*.33-.062*t)+.39*sin(t*31))
 }
 rock.grid(44,22,(u,t)=>{
 let p=point(u,t)
 let f=ns(p.x*.22,p.z*.19+t*.21),s=ss(.73,.93,t)
 let c=blend(shade,0x6c7d37,s*.87)
 rock.add(p,tone(c,.89+.22*f+.044*cos(113*t)),u*12,t*h/9)
 })
 rock.grid(44,6,(u,t)=>{
 let p=point(u,1).lerp(V(x,h-.4,z-depth),t)
 p.y+=sin(t*PI)*.3
 rock.add(p,0x687b46,p.x*.2,p.z*.2)
 })
}
function chute(b,x,z,h,w){
 let flow=b.surf('cascade'),run=b.surf('water')
 let brink=z-2
 run.grid(24,18,(u,v)=>{
 let a=u*2-1
 let f=1+.07*cos(v*16+a)
 run.add(V(x+w*a*f,h+.26+.14*v+ns(u*6,v*8)*.145,brink-44*(1-v)),0x507b7a,u,v)
 },true)
 // y follows t^2. The bottoms widen in the spray and break into strands.
 const depth=h-water, reach=8+depth*.075
 for(let i=-1;i<23;i++){
 let wide=i<0?w*2:w*rnd(.024,.297)
 let offset=i<0?0:rnd(-w,w),bend=.064*offset+jitter(),phase=rnd(0,6.28),reachZ=reach*(i<0?1:rnd(.9,1.29))
 function jitter(){return rnd(-.93,.93)}
 let tint=tone(0xb6dce1,i<0?.83:rnd(.64,1.18))
 flow.grid(i<0?24:3,31,(u,t)=>{
 let strain=sin(t*7+phase)+sin(t*21+phase)*.28
 let xx=x+offset*(1+.21*t*t)+bend*t+(u-.5)*wide*(1+.31*t+.24*t*t*t)+strain*t*.55
 let yy=h+.38-(depth+1.53)*t*t+.23*t*sin(phase+u*4+t*2)
 let zz=brink+reachZ*t+.53*sin(phase+1.12*t+xx*1.7)+.27*t*sin(phase+t*12)
 flow.add(V(xx,yy,zz),tint,u,t)
 })
 }
 for(let j=0;j<163;j++){
 let dx=rnd(-w*1.44,w*1.44),dz=rnd(-5,8)
 let p=V(x+dx,water+rnd(-.13,.16),brink+reach+dz)
 b.orb(p,[rnd(.59,3.87),rnd(.18,.76),rnd(.77,2.13)],0xc1e4e1,undefined,'fall','pebble')
 if(j%3===0){
 p.y+=rnd(.1,3.64)
 b.glow(p,rnd(4.74,15),0xa1d9e5,rnd(.105,.25))
 }
 }
 // Decorative wet streaks and hanging roots stay on the flanking columns.
 for(let s of signs){
 let l=x+s*(w+5.2)
 shelf(b,l,z+1.93,h+rnd(2,9),6.7,17,0x687658)
 for(let j=0;j<15;j++){
 let q=V(l+rnd(-4,4),h+4.5,z+rnd(-9,-.7))
 if(j%3===0)plume(b,q,rnd(6,10),5.1,pick([0x8f9936,0x6e932b,0x468432]),1)
 vine(b,q,rnd(6,45),rnd(.057,.185),1)
 }
 }
}
export function waterfall(b){
 srand(22141)
 let [x,z]=landmarks.pool
 for(let i=0;i<31;i++){
 let px=x-150+i*10,pz=z-95+((px-x)/18)**2,h=103+38*ns(px*.044,pz*.024)
 shelf(b,px,pz,h,rnd(17,26),42,0x676958)
 plume(b,V(px,h,pz-8),20,12,0x87a54e,1)
 if(i%2)sapling(b,V(px,h-2,pz-8),rnd(12,29),0x709343,1)
 for(let k=0;k<4;k++)vine(b,V(px+rnd(-7,7),h,pz-1),rnd(18,67),.16,1)
 }
 for(let i=0;i<5;i++){
 let px=x+[-63,-34,-16,12,58][i],h=[58,86,75,97,49][i]
 let pz=z-65+((px-x)/17)**2
 let w=[5.6,8,2,13,4][i]
 shelf(b,px,pz,h,w+6.4,29,0x4e6052)
 chute(b,px,pz,h,w)
 }
 for(let i=0;i<10;i++){
 let px=x+31+i*1.84,pz=z-55+sin(i)*8,h=72+18*sin(i*.7)
 shelf(b,px,pz,h,rnd(5.5,9.2),24,0x73785b)
 let top=V(px,h,pz-4.72)
 plume(b,top,14,8,pick([0x60742a,0x679e52,0x9fa93e]),1)
 if(i%2===0)sapling(b,top,rnd(8,19),i===2?0xf7bd32:0x669e39,1)
 }
 for(let s of signs)for(let i=0;i<17;i++){
 let v=V(x+s*rnd(78,124),-9,z-52+i*7)
 stone(b,v,rnd(12,26),rnd(16,49))
 plume(b,v.clone().addScaledVector(up,21),22,15,0x6c9034,1)
 }
 for(let i=0;i<19;i++){
 let p=V(x+cos(i*2.4)*rnd(36,89),-10,z+sin(i*2.4)*rnd(16,64))
 if(abs(p.x-x)<20)continue
 let h=rnd(2,11)
 stone(b,p,rnd(5,12),h)
 plume(b,p.clone().addScaledVector(up,h*.76),6.8,3.7,0x71953d,1)
 if(i%3===0)sapling(b,p.clone().addScaledVector(up,h*.79),9.1,0x87953e,1)
 }
 for(let s of signs){
 let p=V(x+s*59,14,z+1)
 limb(b,[[p.x,-29,p.z,8],[...p,4.64],[p.x+6,63,p.z,3.37],[p.x+28*s,123,p.z-1,1.17]])
 deck(b,p,11,9,1,1.7)
 hall(b,p,7,5.2,1,1,0x475353)
 }
 bridge(b,V(x-59,14,z+4),V(x+59,14,z+4),2.6,9.6)
}
