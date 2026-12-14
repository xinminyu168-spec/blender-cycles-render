// The houses have a narrow cellar open to the drying wind. The upper
// lattice transfers its weight to the same two saddles as the floor above.
// Use local seeds so splitting one fan of roots never rearranges the street.
import {T,V,Batch,circle,up,rot,align,abs,sin,cos,PI,tau,mix,ss,max,min,clamp,rnd,pick,tone,srand,shapes,sweep,cable} from './mesh.js'
import {vessel,creeper,garden,homes,ladderX} from './dwell.js'
import {lamp} from './city.js'
const lr=[-1,1], to=(p,x,y,z)=>V(p.x+x,p.y+y,p.z+z)
const post=(b,a,e,r,c=0x775339,m='timber')=>b.bar(a,e,r,c,m,'pole')
const line=(b,a,e,r=.039,c=0x755d42)=>post(b,a,e,r,c,'rope')
const band=(b,a,e,t,r,c=0x9a7439)=>{
 let v=e.clone().sub(a).normalize(),p=a.clone().lerp(e,t)
 for(let j of [-1,1])post(b,p.clone().addScaledVector(v,j*.018),p.clone().addScaledVector(v,j*.071),r,c,'bronze')
}
function loft(b,{id,p,w,d}){
 const drop=id===1?4.98:id===7?4.76:4.346,W=w*(id===7?.134:.155),D=.189*d
 const x0=id===1?-1.426:id===3?-.136:.192
 const base=to(p,x0,-drop,-.204*d)
 const pt=(i,k,h=0)=>to(base,W*i,h,D*k)
 // Rebated split bamboo. The lower braces meet under the center of the rack.
 const count=Math.ceil(2*D/.151)
 for(let j=0;j<count;j++){
 let z=2*(j+.5)/count-1
 post(b,pt(-1.08,z,.003),pt(1.08,z,.003),D/count*.954,tone(0x957047,rnd(.6,1.12)))
 }
 for(let side of lr){
 post(b,pt(1.097,side,-.167),pt(-1.097,side,-.167),.132)
 for(let s of lr){
 let bottom=pt(side,s,-.322),cap=to(p,side*w*.268+x0*.5,-.52,d*(s===1?.206:-.414))
 post(b,bottom,cap,.083,0x67523d)
 band(b,bottom,cap,.093,.103);band(b,bottom,cap,.933,.104)
 let run=pt(side,-s,-.311),low=pt(.19*side,.13*s,-.78)
 post(b,bottom,run,.126)
 post(b,low,bottom,.079)
 line(b,run,cap,.039)
 line(b,bottom,to(p,side*w*.487,-.516,s*d*.396),.055)
 for(let h of [.3,.77,1.047]){
 let a=bottom.clone().lerp(cap,(h+.322)/(drop-.198))
 let latch=s>0?base.x:p.x+ladderX(id)+.456*side
 post(b,a,to(a,latch-a.x,0,0),h>.83?.058:.035,0x87643d)
 if(s<0)post(b,to(a,latch-a.x,0,0),to(base,latch-base.x,0,-D),.037,0x6f543c)
 }
 creeper(b,bottom,rnd(1.6,5.1),.69,0x505627)
 }
 // Rear access leaves the occupied floor intact. Each stringer stands
 // outside the overhang and the feet are carried by extended floor joists.
 let L=ladderX(id),toe=to(p,L+side*.321,-drop,-d*.5-.472)
 let rail=to(p,L+side*.321,0,-d*.5-.278)
 let ledger=to(base,L+side*.321-x0,-.13,-D*.159)
 post(b,ledger,to(toe,0,-.13,-.079),.09,0x5c422c)
 post(b,toe,rail,.047,0x774829)
 post(b,rail,to(rail,.123*side,0,.443),.08,0x805837)
 post(b,rail,to(p,L+side*.446,.836,-d*.494),.042,0x8a5b36)
 post(b,to(toe,0,-.102,0),to(p,L+side*.401,-.52,-d*.447),.037,0x7d613e,'rope')
 if(side<0){
 for(let k=1,n=Math.round(drop/.277);k<=n;k++){
 let m=toe.clone().lerp(rail,k/n)
 post(b,to(m,-.048,0,0),to(m,.695,0,0),.032,0x987656)
 }
 let n=Math.ceil((base.z-D-toe.z)/.18)
 for(let k=0;k<n;k++){
 let z=(base.z-D-toe.z)*(k+.5)/n
 b.box(to(toe,.321,-.036,z),[.849,.082,.174],0x846746,undefined,'timber')
 }
 }
 let A=pt(side*.91,.597),E=to(p,w*side*.268+x0*.71,-.204,d*.076)
 post(b,A,E,.053)
 cable(b,pt(side,-1,1.011),pt(side,1,1.011),.03,.086)
 let row=pt(side*.709,-.611,.079)
 for(let k=0;k<4;k++){
 let foot=to(row,rnd(-.071,.072),0,.568*k)
 vessel(b,foot,rnd(.349,.663),rnd(.185,.253),pick([0x876749,0xb6754e,0x638572,0x93825f]),k===2||id===7)
 }
 }
 // Alternate open and woven partitions, retaining gaps between battens.
 for(let k of lr)for(let i=0;i<27;i++){
 if(i>13&&i<21&&k===1||k<0&&abs(base.x+W*(2*(i+.5)/27-1)-p.x-ladderX(id))<.468)continue
 let a=pt(2*(i+.5)/27-1,k,.057),t=rnd(.763,.982)
 let c=to(a,.024*sin(i),t,.132*k)
 post(b,a,c,.035,0x845839)
 for(let j of [.19,.37,.596])line(b,a.clone().lerp(c,j),to(a,2*W/27,j*t,k*.092),.019)
 }
 let pole=pt(-.917,.974),tip=pt(-.939,1.144,2.163)
 post(b,pole,tip,.058)
 post(b,tip,to(tip,.681,0,0),.047)
 line(b,to(tip,.562,0,0),to(tip,.562,-.227,0),.022)
 lamp(b,to(tip,.562,-.441,0),.238)
 garden(b,pt(-.743,1.116,.053),.823,2.621)
 // Strands hang in clumps from the timbers. Several are tied off at a lower
 // rail, the others are living aerial roots with tapered branchlets.
 for(let j=0;j<9;j++){
 let i=rnd(-1,1),s=pick(lr)
 let a=pt(i,s,-.093),z=rnd(-.083,.082),l=rnd(1.821,6.593)
 if(j%3===1){
 let n=pt(clamp(i+rnd(-.787,.974),-.981,.981),s,-.117)
 cable(b,a,n,.026,l*.574,0x583c2a,17)
 continue
 }
 for(let k=0;k<4;k++){
 let e=rnd(.041,.139),len=l*rnd(.52,1.25),u=rnd(-.12,.12),path=[]
 for(let t=0;t<=9;t++){
 let f=t/9
 path.push([...to(a,f*(u+e*sin(4.33*f+.41*k+j)), -f*len,z*f+.112*f*cos(5*f+k)), (.043-.023*f)*(1.2-.13*k)])
 }
 sweep(b,path,k%2===0?0x594030:0x493a27,'bark',5,10,{tile:.68,ridge:.167})
 }
 }
}
export function lofts(b,houses){
 for(let h of houses){
 if([1,3,7].includes(h.id)){srand(h.id*515192);loft(b,h)}
 if([1,4,7].includes(h.id)){srand(h.id*518873);winch(b,h)}
 }
}

// A fixed gallows with a paired timber post, granite quay or pole landing,
// spool and overhanging sheave. The free end is simulated separately.
function winch(b,h){
 let {p,id,d,w}=h,base=to(p,w*.344+.107,-.09,d*.482)
 let end=to(base,0,2.747,1.773),axle=to(base,0,1.128,.077)
 for(let s of lr){
 let a=to(base,s*.268,-.127,-.441),tip=to(end,s*.21,0,.046)
 let head=to(a,0,2.873,0)
 post(b,a,head,.106)
 post(b,head,tip,.083,0x875c37)
 post(b,to(a,0,.995,0),to(tip,0,.002,-.25),.076)
 post(b,to(a,s*.361,0,-.251),to(a,0,1.19,0),.076)
 post(b,to(axle,s*.266,-.108,0),to(a,0,.976,0),.065)
 post(b,to(axle,s*.266,.089,0),to(a,0,1.278,0),.067)
 band(b,a,head,.139,.127)
 band(b,head,tip,.94,.093)
 }
 const wheel=(q,r,len,m,c)=>b.put('disc',m,q,[r,len,r],c,rot(0,0,PI/2))
 for(let q of [axle,end]){
 wheel(q,.058,1.122,'bronze',0x856946)
 wheel(q,.157,.27,'timber',0x755237)
 for(let s of lr)wheel(to(q,.138*s,0,0),.202,.027,'bronze',0xbd904e)
 }
 for(let j=0;j<=6;j++)wheel(to(axle,(j-3)*.0354,0,0),.185,.03,'rope',0x947142)
 let crank=to(axle,.556,0,0),pin=to(crank,0,-.231,-.173)
 post(b,crank,pin,.036,0x7f6643,'bronze')
 post(b,pin,to(pin,.163,0,0),.047,0x895f34)
 let guide=to(base,0,2.804,-.176)
 wheel(guide,.077,.136,'bronze',0xb88654)
 line(b,to(axle,0,0,-.162),to(guide,0,.037,-.075),.028)
 line(b,to(guide,0,.076,0),to(end,0,.155,0),.028)
 let start=to(end,0,0,.158)
 let landing=V(start.x,id===1?-4.09:id===4?-2.663:1.273,start.z)
 h.hoist={start,landing,id}
 let pl=(x,y,z)=>to(landing,x,y,z)
 // Dock piles extend below terrain or water. The two diagonal struts
 // close the transverse and longitudinal triangles rather than floating.
 for(let s of lr){
 let L=id===1?7.63:id===4?2.779:9.42
 for(let k of lr){
 let stem=pl(s*1.291,-L,k*1.037),top=pl(s*1.291,.947,k*1.037)
 post(b,stem,top,.129,0x675234)
 band(b,stem,top,1-.118/(L+.947),.149)
 post(b,pl(s*1.291,-1.942,k*1.037),pl(0,-.264,k*1.037),.082)
 post(b,pl(s*1.291,-1.864,k*1.037),pl(s*1.291,-.29,0),.076)
 if(id===7)post(b,pl(s*1.291,-6.53,k*1.037),pl(-s*1.291,-1.363,k*1.037),.088)
 }
 post(b,pl(-1.479,-.193,s*1.037),pl(1.479,-.193,s*1.037),.123)
 post(b,pl(1.291,.859,s*1.037),pl(-1.291,.859,s*1.037),.05)
 cable(b,pl(1.291,.747,s*1.037),pl(-1.291,.747,s*1.037),.023,.332)
 }
 for(let j=0;j<16;j++)b.box(pl(2.923*((j+.5)/16-.5),-.064,0),[.174,.126,2.441],tone(0xa88058,rnd(.841,1.172)),rot(.004,0,.004),'timber')
 let r=pl(-1.298,0,-1.037)
 post(b,r,to(r,0,2.12,0),.071)
 post(b,to(r,0,2.09,0),to(r,.371,2.09,0),.052)
 line(b,to(r,.289,2.09,0),to(r,.289,1.847,0),.015)
 lamp(b,to(r,.289,1.65,0),.38)
 vessel(b,pl(.99,0,.619),.457,.223,0x637f63)
 vessel(b,pl(.694,0,.704),.31,.142,0x986743,true)
 if(id===7){
 for(let j of [-.294,.296])post(b,pl(1.423,-7.881,j),pl(1.423,1.026,j),.046)
 for(let j=0;j<26;j++)post(b,pl(1.423,-.296*j,-.281),pl(1.423,-.296*j,.281),.033)
 }
}
function cargo(b,id){
 const r=.386
 vessel(b,V(0,-.924,0),.524,r,0x99724b,true)
 for(let k=0;k<13;k++){
 const a=k*tau/13
 let p=circle(r*.861,a,-.931),d=circle(r*.983,a,-.468)
 post(b,p,d,.022,0xb8824a)
 if(k===0||k===4||k===9)line(b,d,V(),.023,0x887043)
 }
 for(let j=0;j<2;j++){
 let q=V(0,-.838+j*.306,0)
 b.put('disc','rope',q,[.391,.039,.39],0xaf8b58)
 }
 for(let j=0;j<12;j++){
 let p=circle(.225*Math.sqrt(j/12),j*2.3999,-.412+.047*sin(j))
 b.orb(p,[.096,.102,.087],id===1?0x719089:id===4?0xc6a642:0xb2703c,rot(.398,j*2.411,.182),'solid','blob')
 }
 b.orb(V(),.056,0xb58942,undefined,'bronze','pebble')
}
export function freight(app){
 const trucks=[]
 for(let {hoist:h} of homes.slice(0,11)){
 if(!h)continue
 let b=new Batch(app.scene,app.material,'藤城运篮 '+h.id)
 cargo(b,h.id)
 const group=b.finish(),rod=new Batch(app.scene,app.material,'卷扬索 '+h.id)
 line(rod,V(0,-.5,0),V(0,.5,0),.028,0xc99d59)
 let stem=rod.finish()
 const L=h.start.y-h.landing.y-.932,D=1.28
 trucks.push({...h,group,stem,L,D,a:V(),vel:V(),t:0,last:L})
 }
 const axis=V(),aim=V(),acc=V()
 return (clock,eye)=>{
 for(let q of trucks){
 let {start,id,L,D,group,stem,vel,a}=q
 let active=eye.distanceToSquared(start)<258*258
 group.visible=stem.visible=active
 if(!active)continue
 const period=84+id*4
 const phase=((clock+id*16+9)%period)/period
 let u=ss(.111,.446,phase)-ss(.583,.922,phase)
 let len=mix(D,L,u)
 let dt=min(.082,max(.00005,clock-q.t))
 if(clock<=q.t||clock-q.t>.41){a.set(0,0,0);vel.set(0,0,0);q.last=len}
 const step=dt/4
 const speed=(len-q.last)/dt
 const gust=app.u.wind.value
 const transition=ss(0,2.,min(L-len,len-D))
 for(let i=0;i<4;i++){
 // Small-angle pendulum with changing line length and viscous drag.
 const time=clock+i*step
 acc.set(.081*sin(.87*time+id)+.036*cos(time*1.82),0,.046*cos(.577*time+1.1*id))
 acc.multiplyScalar(gust*transition/len)
 acc.addScaledVector(a,-9.81/len).addScaledVector(vel,-max(.266,.473+2*speed/len)-(1.-transition)*2.31)
 vel.addScaledVector(acc,step)
 a.addScaledVector(vel,step)
 }
 axis.set(a.x,-1,a.z).normalize()
 aim.copy(start).addScaledVector(axis,len)
 stem.position.lerpVectors(start,aim,.5)
 stem.quaternion.setFromUnitVectors(up,axis)
 stem.scale.y=len
 group.position.copy(aim)
 group.quaternion.setFromUnitVectors(up,axis.negate())
 group.rotateY(.274*sin(.583*clock+.38*id))
 q.t=clock;q.last=len
 }
 }
}
