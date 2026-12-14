import {T,V,Batch,Surface,up,srand,rnd,ns,fbm,hash,ss,mix,tone,blend,abs,cos,sin,hypot,PI,tau,min,max,clamp,exp,floor,circle,rot,pick,shapes,align,sweep} from './mesh.js'
import {overStreet,water,dist,sick,height,onLand,treeAt,L,W,D} from './land.js'
import {plume,fern,broad,flowers,fungus,sapling} from './leaf.js'
import {limb,vine} from './tree.js'
import {bridge,lamp} from './city.js'
const palette=[0x42633e,0x507639,0x6a8637,0x698148,0x597c41,0x68863c,0x43745a]
const rust=[0xa56d23,0xdaa53a,0xa55622,0x914525,0x947126]
export function leafColor(s){return blend(tone(pick(palette),rnd(.72,1.31)),pick(rust),s)}
function crownShape(){
 const geo=new T.SphereGeometry(1,9,6),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
 let m=1+.24*fbm(x*2.91+z,y*2.88)
 p.setXYZ(i,x*m,y*(.91+.36*sin(z*5+x*4)),z*m)
 }
 geo.computeVertexNormals()
 shapes.dome=geo
}
export function forestTiles(app){
 crownShape()
 let chunks=[]
 for(let ix=-8;ix<8;ix+=2)for(let iz=-5;iz<5;iz+=2){
 let b=new Batch(app.scene,app.material,'林海 · '+ix+'/'+iz)
 srand((ix+99)*8837+(iz+123)*1973)
 for(let u=ix;u<ix+2;u++)for(let v=iz;v<iz+2;v++){
 for(let k=0;k<81;k++){
 let t=treeAt(u,v,k);if(!t)continue
 const [x,y,z,h,s]=t
 let p=V(x,y-2,z),q=p.clone().add(V(rnd(-.048,.048)*h,h,rnd(-.053,.053)*h)),w=h*rnd(.154,.285)+2.76
 let r=h*rnd(.026,.057),c=leafColor(s)
 b.bar(p,q,r,0x946c4a,'bark','taper')
 if(s>.81&&rnd()<.28){
 for(let j=0;j<3;j++)b.bar(p.clone().lerp(q,rnd(.51,.69)),q.clone().add(circle(w,j*2.4,-rnd(.06,.24)*h)),r*.57,0x48302c,'solid','cone')
 continue
 }
 let pos=q.clone().addScaledVector(up,-h*.087)
 b.put('pebble','canopy',pos,[w*.59,w*.34,w*.59],tone(c,.6),rot(rnd(-.17,.17),rnd(0,tau),0))
 for(let j=0;j<4;j++){
 let a=j*2.4+k*1.72,l=pos.clone().add(circle(.36*w,a,rnd(-.29,.31)*w))
 b.put('card','leaves',l,[w*1.99,w*1.63,1],tone(c,rnd(.91,1.37)),rot(rnd(.37,1.43),a,rnd(-.82,.82)))
 }
 if(h>63)for(let j=0;j<4;j++){
 let l=p.clone().lerp(q,rnd(.47,.74)),end=l.clone().add(circle(h*.21,j*2.4+k,h*.11))
 b.bar(l,end,r*.61,0x624b39,'solid','cone')
 plume(b,end,w*.78,w*.51,tone(c,.91),0)
 }
 }
 }
 chunks.push({g:b.finish(),x:(ix+1)*L,z:(iz+1)*L})
 }
 return chunks
}
export function nearForest(b,ix,iz){
 srand((ix+78)*2431+(iz+36)*1543)
 let d0=hypot((ix+.5)*L,(iz+.5)*L)
 for(let j=0;j<81;j++){
 let tree=treeAt(ix,iz,j)
 if(!tree)continue
 let [x,y,z,h,s]=tree,r=h*.033
 let start=V(x,y-.6,z)
 for(let i=0;i<5;i++){
 let a=j*2.4+i*1.23,p=start.clone().add(circle(r*3.2,a))
 p.y=height(p.x,p.z)
 let q=start.clone().addScaledVector(up,r*rnd(1.55,4.47))
 limb(b,[[...q,.71*r],[...q.clone().lerp(p,.54).add(V(0,-r*.38,0)),.48*r],[...p,.21*r],[...p.clone().add(circle(r*1.34,a,-r-.81)),.026]],5,4)
 }
 for(let i=0;i<4;i++){
 let end=start.clone().add(circle(h*rnd(.131,.264),rnd(0,tau),h*rnd(.51,.91)))
 let o=V(x,end.y-h*.16,z)
 b.bar(o,end,r*.46,0x5f4431,'solid','taper')
 plume(b,end,h*.176,h*.12,leafColor(s),0)
 if(i%2===0)vine(b,end,h*.37,.067,0)
 }
 }
 for(let i=0;i<720;i++){
 let x=(ix+rnd())*L,z=(iz+rnd())*L
 if(hypot(x,z)<129||dist(x,z,'market')<43||dist(x,z,'moon')<49||dist(x,z,'gorge')<21||dist(x,z,'blight')<38||dist(x,z,'echo')<24)continue
 let y=height(x,z)
 if(y<water-.8)continue
 let p=V(x,y-.19,z),r=rnd(.75,4.3),dry=sick(x,z)
 if(i%3===0)b.put('stone'+i%4,'rock',p.clone().addScaledVector(up,-.27*r),[r*1.4,r,r],tone(blend(0x8b9a62,0xb58568,dry),rnd(.55,1)),rot(rnd(-.41,.41),rnd(0,tau),.1))
 if(i%5===0)plume(b,p.clone().addScaledVector(up,.56*r),r*1.24,r*.92,leafColor(dry),0)
 if(i%14===0)sapling(b,p,rnd(3,10),leafColor(dry),0)
 for(let j=0;j<3;j++){
 let pt=p.clone().add(circle(rnd(.39,3.48),rnd(0,tau)))
 pt.y=height(pt.x,pt.z)-.13
 b.put('small','grass',pt,rnd(.72,1.84),leafColor(dry),rot(0,rnd(0,tau),0))
 }
 }
}
export function forestFloor(b,ix,iz){
 srand((ix+95)*1731+(iz+86)*7747)
 for(let j=0;j<175;j++){
 let x=(ix+rnd())*54,z=(iz+rnd())*54
 let y=height(x,z)
 if(y<water-.4||hypot(x,z)<129)continue
 let s=sick(x,z),p=V(x,y-.067,z)
 let h=rnd(.14,.84),c=leafColor(s)
 for(let k=0;k<6;k++){
 let q=p.clone().add(circle(rnd(.08,2.42),rnd(0,tau)))
 q.y=height(q.x,q.z)-.047
 b.put('small','grass',q,h*rnd(.33,1.42),tone(c,1.39),rot(0,rnd(0,tau),0))
 }
 if(j%9===0)fern(b,p,h*1.07,5)
 else if(j%8===0)broad(b,p,h,1,5)
 else if(j%6===0)fungus(b,p,h*.54,j%24===0)
 else if(j%5===0)flowers(b,p,h*.68,s>.5?0xd38538:0xb078cf)
 }
}
function ancient(b,x,z,base,h,r,dry){
 let m=h>650?.025:.14,mx=rnd(-m,m)*h,mz=rnd(-m,m)*h
 let path=[[x,base-r,z,r*1.76],[x,base+.11*h,z,r*1.11],[x+mx*.33,base+.43*h,z+mz*.43,r*.78],[x+mx,base+.73*h,z+mz,r*.63],[x+mx*.7,base+h,z+mz*.61,r*.26]]
 limb(b,path,11,16,.23)
 for(let k=0;k<6;k++){
 let p=circle(2.71*r,k*2.4,base-5).add(V(x,0,z))
 b.bar(V(x,base+2.65*r,z),p,r*.62,0x6a4434,'solid','taper')
 }
 let c=leafColor(dry)
 for(let j=0;j<12;j++){
 let start=V(...path[j%3===0?2:3]),ang=j*2.399+r*.17
 let end=start.clone().add(circle(h*rnd(.105,.301),ang,h*rnd(.073,.312)))
 let mid=start.clone().lerp(end,.51);mid.y-=h*.053
 limb(b,[[...start,r*.46],[...mid,r*.245],[...end,r*.055]],7,5,.18)
 if(dry<.84||rnd()<.65){
 let w=h*rnd(.112,.185)
 if(h<455)b.put('blob','canopy',end,[w*.49,w*.175,w*.49],tone(c,.76))
 b.put('card','leaves',end.clone().addScaledVector(up,w*.32),[w*2.64,w*2.38,1],tone(c,1.12),rot(1.49,ang,0))
 plume(b,end,w*1.36,w*.89,c,1)
 }
 if(j%3===0)vine(b,mid,h*rnd(.12,.25),.23,0)
 }
}
export function highWoods(b){
 srand(67139)
 for(let ix=-10;ix<10;ix++)for(let iz=-6;iz<6;iz++){
 let x=(ix+rnd(.14,.85))*217,z=(iz+rnd(.17,.86))*216
 if(overStreet(x,z,31)||hypot(x,z)<315||hypot(x-154,z-404)<156||x>300&&x<1060&&z< -203&&z> -760||Object.keys({market:1,pool:1,moon:1,echo:1,blight:1,gorge:1}).some(k=>dist(x,z,k)<183))continue
 let y=height(x,z)
 if(y<water||rnd()<.25)continue
 ancient(b,x,z,y,rnd(145,358),rnd(8.2,21),sick(x,z))
 }
}
export function titans(b){
 srand(521)
 // A handful of ancient trees break through the lower cloud layer.
 for(let j=0;j<47;j++){
 let p=circle(rnd(780,1950),j*2.4)
 if(overStreet(p.x,p.z,121)||(p.z>80&&p.x>-974&&p.x<545)||abs(p.z)>1190||abs(p.x)>1940||dist(p.x,p.z,'blight')<204||dist(p.x,p.z,'pool')<189||dist(p.x,p.z,'moon')<198||dist(p.x,p.z,'market')<180)continue
 let y=height(p.x,p.z),h=rnd(820,3170)
 ancient(b,p.x,p.z,y,h,h*.012,sick(p.x,p.z))
 }
 // The mother tree continues through the heights recorded in the lore.
 let trunk=[]
 for(let i=0;i<=50;i++){
 let t=i/50
 let upper=ss(.906,.974,t)
 trunk.push([31*sin(t*27)*(1-upper),350+t*9562,-12+(41*sin(t*14)-6)*(1-upper),13+27*sin(PI*t)**.62+13*upper])
 }
 limb(b,[[0,-9,-14,19],[0,94,-12,12.7],...trunk],26,161,.23)
 for(let i=0;i<72;i++){
 let t=i/72,ring=trunk[floor(1+t*48)]
 let a=i*2.4,origin=V(...ring),D=rnd(156,468)*(1+t)
 if(i%3>0&&t>.53&&t<.87)continue
 let end=origin.clone().add(circle(D,a,D*.32)),mid=origin.clone().lerp(end,.46).addScaledVector(up,D*.04)
 limb(b,[[...origin,17],[...mid,10],[...end,1.6]],9,12)
 for(let j=0;j<11;j++){
 let q=end.clone().add(circle(D*rnd(.05,.31),j*2.4,D*rnd(.04,.15)))
 b.bar(mid,q,4.91,0x583b28,'solid','taper')
 let r=D*rnd(.13,.27)
 let fresh=leafColor(.023)
 if(q.y<7352)b.put('dome','canopy',q,[r*.72,r*.24,r*.72],fresh)
 else{
 for(let m=0;m<7;m++){
 let offset=circle(r*(m?.53:0),m*2.4+j,r*.14*hash(j,m))
 let c=q.clone().add(offset),a=r*(m?.36:.47)
 b.put('cloudtree'+m%4,'canopy',c,[a,a*.447,a],tone(fresh,.731+.266*hash(m+37,j)))
 for(let h=0;h<8;h++){
 let v=c.clone().add(circle(a*.69,h*2.4,a*(.344+.248*hash(m,h))))
 b.put('card','leaves',v,[a*1.21,a*1.016,1],tone(fresh,.91+.142*hash(h,j)),rot(1.264,h*2.401,m*.746))
 }
 }
 }
 plume(b,q,r*1.44,r*.55,leafColor(.03),1)
 }
 }
}
