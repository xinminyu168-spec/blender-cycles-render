import {V,up,T,circle,rot,PI,tau,abs,sin,cos,ss,max,min,mix,rnd,pick,clamp,tone,blend,sweep,cable,vec,align} from './mesh.js'
import {oldRoof,garden,creeper as ivyTrail,banner,vessel} from './dwell.js'
import {flowers} from './leaf.js'
export const storey=3
const red=0x823621, lacquer=0x572d23,grain=0x71452a,bronze=0xb27538,gold=0xfcc46d,rope=0x645336,wood=0xde9e67
const sides=[-1,1]
export function lamp(b,p,h=.42){
 p=vec(p)
 b.orb(p,[h*.34,h*.51,h*.34],0xff9737,undefined,'lamp')
 for(let s of sides)b.put('pole','solid',p.clone().addScaledVector(up,.43*h*s),[.23*h,h*.09,.23*h],bronze)
 b.bar(p.clone().addScaledVector(up,-h*.47),p.clone().addScaledVector(up,-h*.91),h*.038,red,'solid','thread')
 b.glow(p,h*5.9,0xff6f1e,.82)
}
function line(b,p,q,h=.93,step=1.75,fancy=false){
 let n=Math.ceil(p.distanceTo(q)/step)
 if(!n)return
 for(let i=0;i<=n;i++){
 let x=p.clone().lerp(q,i/n)
 b.bar(x,x.clone().addScaledVector(up,h),.066,grain,'solid','pole')
 if(fancy)b.orb(x.clone().addScaledVector(up,h+.02),.092,bronze,undefined,'solid','blob')
 }
 for(let k of [.39,.92])b.bar(p.clone().addScaledVector(up,h*k),q.clone().addScaledVector(up,h*k),k>.5?.079:.036,k>.5?bronze:lacquer,'solid','thread')
}
// A swept hip roof with rising corner rafters, ridge plates and tile battens.
export function roof(b,p,w,d,h,c,detail=1,angle=0){
 let [x,y,z]=p,cs=cos(angle),sn=sin(angle),A=w*.5,B=d*.5,R=max(.025,(A-B)*.8)
 function convert(a,dy,k){return V(x+cs*a+sn*k,y+dy,z+cs*k-sn*a)}
 let nx=detail?Math.ceil(w/.42):6,ny=detail?7:3
 const surf=b.surf('solid')
 for(let side of sides){
 for(let end of [false,true]){
 function at(u,t){
 let k=2*u-1,corner=Math.pow(abs(k),3.6)
 let ht=h*(.87*Math.pow(1-t,1.88)+.13*(1-t)+.26*corner*t*t*t)
 if(end)return convert(side*mix(R,A,t),ht,k*B*t)
 return convert(k*mix(R,A,t),ht,side*B*t)
 }
 let num=end?max(4,Math.round(nx*d/w)):nx
 surf.grid(num,ny,(u,t,i,j)=>{
 let v=at(u,t)
 surf.add(v,tone(c,(.72+.36*t+.12*cos(i*3.13))*(j===ny?.77:1)),u,t)
 },end?side===1:side===-1)
 for(let i=0;i<num;i++){
 let v=at(i/num,1),q=at((i+1)/num,1)
 b.bar(v,q,.095,bronze,'solid','pole')
 if(detail){
 b.bar(v.clone().addScaledVector(up,-.139),q.clone().addScaledVector(up,-.139),.13,red,'solid','thread')
 for(let k=0;k<ny;k++)b.bar(at(i/num,k/ny),at(i/num,(k+1)/ny),.036,tone(c,1.28),'solid','thread')
 b.orb(v,.072,bronze,undefined,'solid','pebble')
 }
 }
 }
 for(let s of sides){
 let path=[]
 for(let i=0;i<=7;i++){
 let t=i/7
 path.push([...convert(s*mix(R,A,t),h*(.87*(1-t)**1.88+.13*(1-t)+.26*t*t*t)+.075,side*B*t),.11])
 }
 path.push([...convert(s*(A+.27),h*.26+.26,side*(B+.25)),.09],[...convert(s*(A+.34),h*.26+.59,side*(B+.33)),.017])
 sweep(b,path,detail?bronze:grain,'solid',5,12)
 if(detail){
 let p=convert(s*(A-.05),h*.26-.49,side*(B-.05))
 b.bar(p,p.clone().addScaledVector(up,.53),.018,grain,'solid','thread')
 lamp(b,p,.28)
 }
 }
 }
 b.bar(convert(-R-.08,h,0),convert(R+.08,h,0),.165,bronze)
 for(let s of sides){
 let base=convert(s*R,h,0)
 b.put('cone','solid',base.clone().addScaledVector(up,.45),[.155,.93,.155],bronze)
 if(detail)b.orb(base.clone().addScaledVector(up,.26),.18,gold)
 }
}
export function hall(b,p,w,d,floors=1,detail=1,roofColor=0x334142,over=1.2){
 let [x,y,z]=p
 b.box([x,y-.11,z],[w+.52,.26,d+.56],wood,undefined,'wood')
 for(let l=0;l<floors;l++){
 let bottom=y+storey*l
 b.box([x,bottom+1.47,z],[w,2.94,d],0x8e462b,undefined,'wood')
 for(let side of sides){
 for(let end of [0,1]){
 let len=end?d:w,depth=end?w:d
 let at=(dx,h,dz=0)=>V(x+(end?side*(depth/2+dz):dx),bottom+h,z+(end?dx:side*(depth/2+dz)))
 let n=max(2,Math.round(len/2.2)),step=len/n
 for(let i=0;i<n;i++){
 let dx=-len/2+step*(i+.5),door=!end&&side===1&&i===Math.floor(n/2)&&!l
 if(!door){
 b.box(at(dx,1.61,.03),end?[.04,1.29,step*.68]:[step*.68,1.29,.04],pick([0xe6863a,0x7a3624,0xad451e,0xf5a855,0x8c3d1a]),undefined,'lit')
 let m=detail?5:2
 for(let j=1;j<m;j++)b.bar(at(dx+(j/m-.5)*step*.69,.94,.067),at(dx+(j/m-.5)*step*.69,2.31,.067),.046,lacquer,'solid','thread')
 if(detail)for(let k of [1.22,2.01])b.bar(at(dx-step*.35,k,.073),at(dx+step*.35,k,.073),.043,lacquer,'solid','thread')
 }else{
 b.box(at(dx,1.18,.03),[step*.89,2.36,.12],0x381e18)
 b.box(at(dx,1.16,.105),[.039,2.29,.08],bronze)
 for(let q of sides)b.orb(at(dx+q*.13,1.15,.132),.081,gold)
 }
 }
 for(let j=0;j<=n;j++){
 let dx=-len/2+step*j
 let zoff=detail?.38:.175
 b.bar(at(dx,0,zoff),at(dx,3.15,zoff),.126,red)
 if(detail){
 for(let dy of [.18,2.41,2.67])b.bar(at(dx,dy,zoff),at(dx,dy+.14,zoff),.176,bronze)
 for(let sign of sides)b.bar(at(dx,2.48,zoff),at(dx+sign*.57,2.96,zoff+.46),.108,lacquer,'solid','thread')
 if(j%2===0){
 lamp(b,at(dx,2.06,zoff+.44),.46)
 b.bar(at(dx,2.26,zoff+.44),at(dx,2.95,zoff+.44),.019,grain,'solid','thread')
 }
 }
 }
 for(let h of [.19,.8,2.37,2.83])b.bar(at(-len/2-.33,h,.14),at(len/2+.33,h,.14),h>2.7?.166:.075,h>2.7?red:lacquer,'solid','thread')
 }
 }
 roof(b,V(x,bottom+storey,z),w+over*2,d+over*2,l===floors-1?min(3.65,d*.41):1.24,roofColor,detail)
 }
}
export function deck(b,p,w,d,detail=1,opening=2,sideGap=false){
 let [x,y,z]=p
 b.box([x,y-.216,z],[w,.39,d],0xba8754,undefined,'timber')
 for(let s of sides){
 b.box([x,y-.44,z+s*(d*.5-.36)],[w+.3,.37,.35],grain)
 b.box([x+s*(w*.5-.43),y-.58,z],[.36,.41,d+.25],grain)
 if(opening>=0){
 line(b,V(x+s*opening/2,y,z+d/2),V(x+s*w/2,y,z+d/2),.93,1.7,detail)
 if(!sideGap)line(b,V(x+s*w/2,y,z+d/2),V(x+s*w/2,y,z-d/2),.93,1.7,detail)
 else {
 line(b,V(x+s*w/2,y,z+d/2),V(x+s*w/2,y,z+1.51),.93,1.7,detail)
 line(b,V(x+s*w/2,y,z-.13),V(x+s*w/2,y,z-d/2),.93,1.7,detail)
 }
 }
 }
 if(detail)for(let i=0;i<Math.ceil(d/.29);i++)b.box([x,y,z+.5*d-.145-i*.29],[w,.072,.278],tone(wood,rnd(.78,1.08)),undefined,'timber')
}
export function stair(b,p,q,w,lights=false){
 let n=Math.ceil(abs(q.y-p.y)/.177)
 for(let i=1;i<=n;i++){
 let pt=V().lerpVectors(p,q,(i-.5)/n)
 b.box(pt,[w,.207,abs(q.z-p.z)/n+.08],tone(wood,rnd(.79,1.03)),undefined,'wood')
 }
 for(let s of sides){
 let a=p.clone().add(V(s*w*.48,0,0)),d=q.clone().add(V(s*w*.48,0,0))
 line(b,a,d,.96,1.33,true)
 if(lights)for(let v of [a,d])lamp(b,v.clone().addScaledVector(up,1.21),.42)
 a.y-=.22;d.y-=.22;b.bar(a,d,.216,grain,'solid','thread')
 }
}
export function bridge(b,a,d,w=1.43,sag=1,detail=1){
 let delta=d.clone().sub(a),flat=delta.clone();flat.y=0
 let across=flat.clone().cross(up).normalize(),ang=Math.atan2(flat.x,flat.z),n=Math.ceil(flat.length()/(detail?.31:1.33))
 let steep=Math.abs(delta.y)>flat.length()*.39
 if(steep){n=Math.max(n,Math.ceil(Math.abs(delta.y)/.169));sag=Math.min(.12,sag)}
 let at=(t,s,h)=>V().lerpVectors(a,d,t).addScaledVector(across,w*.49*s).addScaledVector(up,h-4*sag*t*(1-t))
 for(let i=0;i<n;i++){
 let t=(i+.5)/n,p=at(t,0,-.045),pitch=steep?0:-Math.atan2(delta.y-4*sag*(1-2*t),flat.length())
 b.box(p,[w+.12,steep?.178:.122,steep?.29:flat.length()/n/Math.cos(pitch)*(detail?.923:1.01)],tone(detail?wood:grain,rnd(.79,1)),rot(pitch,ang),detail?'wood':'solid')
 }
 n=Math.ceil(flat.length()/(detail?1.95:3.6))
 for(let s of sides)for(let i=0;i<n;i++){
 let t=i/n,t1=(i+1)/n
 for(let y of detail?[-.17,.45,1]:[-.14,.95])b.bar(at(t,s,y),at(t1,s,y),y<0?.099:y<.6?.023:.057,rope,'solid','thread')
 b.bar(at(t,s,-.22),at(t,s,1.08),.041,grain,'solid','thread')
 if(detail&&i%5===0)lamp(b,at(t,s,1.22),.32)
 if(i===n-1)b.bar(at(1,s,-.22),at(1,s,1.08),.061,grain,'solid','thread')
 }
}
export function crest(b,x,y,z,r){
 let at=(a,h)=>V(x+a*r,y+h*r,z)
 function disc(depth,rr,c){b.put('disc','solid',[x,y,z+depth*r],[r*rr,r*.129,r*rr],c,rot(PI/2,0,0))}
 disc(0,1.17,0xb0713a);disc(.09,1.03,0x46251e);disc(.15,.845,0x7c3622);disc(.2,.724,0x2d2721)
 for(let i=0;i<12;i++){
 let a=i*PI/6
 let pts=[[.055,0],[.317,.21],[.63,.12],[.772,0],[.63,-.12],[.317,-.21],[.055,0]].map(([d,k])=>[x+r*d*cos(a+k),y+r*d*sin(a+k),z+.306*r,.027*r])
 sweep(b,pts,0xd69545,'solid',5,9)
 b.orb([x+cos(a)*r*.949,y+sin(a)*r*.949,z+.224*r],.059*r,gold,undefined,'solid','blob')
 }
 disc(.277,.127,0xeb8d38)
 for(let s of sides){
 let path=[[.12,-1.21],[1.11,-.87],[1.44,-.11],[1.7,.44],[2.37,.73]].map(([a,h],i)=>[x+s*a*r,y+h*r,z,.165*r*(1.1-i*.22)])
 sweep(b,path,bronze,'solid',8,18)
 }
}
function sanctuary(b){
 let c=0xba8042

 for(let s of sides){
 // Curved eaves trace the old wood of the central hall.
 for(let [y,z,r] of [[24.6,27.4,10.48],[18.6,36.27,7.17],[13.2,44.95,6.69],[8.1,54.12,8.94]]){
 let k=r*.1
 for(let j=0;j<2;j++){
 let path=[[0,-.38],[.19,-.31],[.42,j===0?-.89:-.39],[.79,-.72],[1,.061],[1.053,.49],[1.013,.58],[.996,.33]].map(([u,v],i)=>[s*u*r,y+v*k,z+.19*cos(4*u),(.128-j*.043)*k*(1.11-i*.069)])
 sweep(b,path,j?0xe7ba73:0x9d552d,'solid',7,25)
 }
 }
 let arch=[[1.88,29.64,20.3,1.17],[3.26,32.33,20,1.19],[2.5,35.36,19,.82],[.62,39.16,18,.53],[.11,41.87,17,.13]]
 for(let j=0;j<3;j++)sweep(b,arch.map(([x,y,z,r])=>[s*(x+j*.26),y,z+j*.66,j===0?r:r*.229]),[0x41261c,0xce9140,0x6b703a][j],'solid',10,24)
 for(let i=0;i<8;i++){
 let x=s*(2.37+i*.67)
 b.box([x,27.14,26.31],[.52,.61+i%3*.113,.053],i%3?0x9b2033:0xc4392d,rot(.14,0,s*.073))
 }
 for(let i=0;i<3;i++)lamp(b,[s*(3.42+1.91*i),26.46,26.58],.6)
 }
 b.put('box','solid',[0,32.4,18],[5.16,8,1.66],0x571c1b)
 crest(b,0,34.4,20.98,1.32)
}
// The halls of the Covenant are occupied rooms. Main doors open onto the stairs,
// with a lit shrine at the rear and a narrow circulation aisle on either side.
// Interior timber stays sheltered. Four halls share the same joinery,
// with archives, herb shelves, memorial lamps and a bronze deer.
export function furnish(b,pt,w,d,lvl,sunken=false){
 const R=d/2,z=-R+.135
 const panel=(p,x,h,d,c=0x925338,m='panel',a=0)=>b.box(p,[x,h,d],c,rot(0,0,a),m)
 const post=(p,q,r=.045,c=0x80472b,m='timber')=>b.bar(p,q,r,c,m,'pole')
 const brass=(p,q,r=.018,c=0xc89747)=>post(p,q,r,c,'bronze')
 const timber=0x8a4e33,metal=0xba8e54
 const ink=[0x66312c,0x2b5150,0x17424c,0x214440][lvl]
 const ink2=[0x773429,0x5c2c1f,0x85432e,0x873822][lvl]
 if(!sunken){
 // Recessed ceiling, crossing rafters and bracket ends.
 for(let i=-3;i<=3;i++){
 const a=i*(w-.29)/6
 panel(pt(a,2.744,0),.142,.215,d,0x733e2d,'timber')
 for(let t of [-1,1])panel(pt(a,2.593,t*(R-.41)),.214,.135,.76,0xa94b25,'timber')
 }
 for(let i=-2;i<=2;i++){
 let v=i*(R-.164)/2
 panel(pt(0,2.808,v),w,.149,.176,0xa04024,'timber')
 }
 for(let i=0;i<20;i++){
 let h=d/20
 panel(pt(0,.056,i*h-R+.5*h),w-.22,.058,h-.009,tone(0xcd9964,.931+.157*sin(2.56*i)),'panel')
 }
 }
 // Woven runner, double selvedge, raised diamond chains and short fringes.
 panel(pt(0,.102,.23),2.28,.022,d-.78,ink2,'weft')
 for(let s of sides){
 for(let dx of [.82,1.08])panel(pt(dx*s,.116,.23),.033,.009,d-.798,0xcaa15c,'weft')
 for(let i=0;i<Math.floor((d-.91)/.338);i++){
 let zz=.779+i*.338-R
 for(let j of sides){
 let q=pt(.951*s,.124,zz+j*.146)
 brass(q,pt((.95+.071*j)*s,.124,zz+.004),.012)
 brass(q,pt((.95-.071*j)*s,.124,zz+.004),.008)
 }
 }
 }
 // Rear relief, narrow hanging scrolls of the Covenant.
 panel(pt(0,1.469,z+.078),3.386,2.674,.129,ink,'weft')
 for(let s of sides)for(let k of [-1,1]){
 let xx=s*(w*.5-.34)
 for(let i=0;i<3;i++){
 let p=pt(xx-s*.145,.61+i*.67,k*d*.17)
 for(let a of sides){
 let path=[]
 for(let j=0;j<=9;j++){
 let t=j/9,spiral=t*PI*.96
 let q=p.clone().add(V(-.02*s,(t-.5)*.578,a*.214*sin(spiral)))
 path.push([...q,.016])
 }
 sweep(b,path,0x9c783c,'bronze',4,9)
 }
 }
 }
 if(lvl<3){
 // Duplicate copies of the covenant are read at these small writing desks.
 for(let s of sides){
 if(sunken&&lvl>0&&s===(lvl===1?1:-1))continue
 const x=s*(lvl===0?3.46:2.342),a=R-1.37
 panel(pt(x,.59,a),1.818,.107,.961,0x86442b,'timber')
 for(let side of sides)for(let k of sides)panel(pt(x+.787*side,.328,a+.351*k),.089,.526,.091)
 for(let j=0;j<3;j++)panel(pt(x-.339,.662+.02*j,a-.08+j*.05),.608,.023,.532,0xecd599,'weft')
 for(let j=0;j<6;j++)panel(pt(x-.51+.078*j,.718,a+.041),.012,.008,.341-.057*sin(j*.7),0x42211a,'weft')
 vessel(b,pt(x+.584,.65,a),.246,.107,0x4e8982)
 for(let j=0;j<5;j++)post(pt(x+.581,.75,a),pt(x+.581+.091*sin(j*1.436),1.11-.014*j,a+.09*cos(j*1.41)),.013,0xa76732)
 }
 }
 for(let s of sides){
 panel(pt(s*1.769,1.481,z+.17),.15,2.69,.18,0x653525)
 for(let k of [-1,1]){
 brass(pt(s*(1.59+k*.037),.47,z+.167),pt(s*(1.59+k*.037),2.721,z+.167),.014)
 }
 for(let j=0;j<8;j++){
 let h=.381+j*.319
 brass(pt(s*1.691,h,z+.258),pt(s*1.814,h,z+.258),.026)
 }
 for(let x of [2.116,2.621]){
 let tone=x>2.5?ink:ink2,high=2.53+(x>2.5?.09:0),low=.664+(x>2.5?.31:0)
 panel(pt(s*x,(high+low)*.5,z+.129),.416,high-low,.042,tone,'weft')
 for(let h of [high,low])brass(pt(s*x-.26,h,z+.128),pt(s*x+.26,h,z+.128),.031)
 for(let j=0;j<5;j++){
 let y=high-.235-.276*j
 panel(pt(s*x,y,z+.16),.115,.115,.023,j===1?0xe4a546:0xb6904d,'bronze',.7854)
 }
 }
 for(let k=0;k<4;k++){
 let pts=[]
 for(let j=0;j<=9;j++){
 let t=j/9
 pts.push([...pt(s*(.362+.91*t+.088*k),1.296+.89*t+.18*sin(t*4.84+k)*sin(t*PI)+k*.193,z+.207),.031*(1.-t*.81)])
 }
 sweep(b,pts,0xcd934b,'bronze',6,13)
 }
 let x=w*.5-.34
 for(let sign of sides){
 post(pt(s*x,.08,sign*(R-.29)),pt(s*x,2.81,sign*(R-.29)),.131,0x93402b)
 }
 // Cupboards and scroll compartments.
 let cx=s*(2.86+(w/2-2.87)*.51),span=w/2-3.19
 if(sunken&&lvl===0&&s>0){cx=4.628;span=1.086}
 for(let k of [-1,1])panel(pt(cx+k*.5*span,1.35,z+.347),.093,2.566,.65)
 for(let j=0;j<5;j++){
 let h=.25+j*.573
 panel(pt(cx,h,z+.334),span+.15,.094,.689,0x935433,'timber')
 if(j===4)continue
 let n=max(1,Math.floor(span/.487))
 for(let k=0;k<n;k++){
 let x=cx-span*.5+(k+.5)*span/n
 if((j+k+lvl+s)%4===1||lvl===2){
 let size=.27+.157*sin(3.14*k+j)**2
 vessel(b,pt(x,h+.046,z+.342),size,.149,[0xa97459,0x729385,0x739c9e,0x7a4b24][j])
 }else{
 for(let l=0;l<3;l++){
 let m=z+.329
 panel(pt(x,h+.094+l*.087,m),.358-l*.016,.078,.413,0xcbac7e,'weft')
 panel(pt(x,h+.123+l*.087,m),.368,.021,.417,[ink,ink2,0x45473a][l],'weft')
 panel(pt(x-.093,h+.092+l*.087,m),.022,.087,.432,0xd6a867,'bronze')
 }
 }
 }
 }
 const sx=2.219*s
 post(pt(sx,.103,z+1.06),pt(sx,.986,z+1.06),.069,0xb07837)
 b.put('disc','bronze',pt(sx,.142,z+1.06),[.229,.086,.229],metal)
 b.put('disc','bronze',pt(sx,.956,z+1.06),[.234,.092,.234],metal)
 lamp(b,pt(sx,1.131,z+1.06),.353)
 for(let i=-1;i<=1;i++){
 let v=pt((w/2-.377)*s,1.324,i*d*.173)
 let w1=d*.153
 panel(v,.137,1.772,w1,ink,'weft')
 for(let x of [-1,1])post(pt(s*(w/2-.48),.406,i*d*.173+x*.5*w1),pt(s*(w/2-.48),2.283,i*d*.173+x*.5*w1),.056)
 }
 if(sunken&&((lvl===1&&s>0)||(lvl===2)))continue
 let c=pt((w/2-(sunken?.614:1.16))*s,.091,.63)
 vessel(b,c,.712,.349,0x6c908a)
 for(let k=0;k<6;k++){
 let t=c.clone().add(circle(.323,k*2.399,.98+.34*sin(k)))
 post(c.clone().addScaledVector(up,.658),t,.013,0x647d35,'solid')
 b.put('leaflet','leaf',t,[.277,.39,.293],0x8b9d39,rot(.61,k))
 flowers(b,t,.24,0xf9b882)
 }
 }
 for(let x of [-1.16,-.64,.64,1.16]){
 panel(pt(x,.45,-R+1.39),.048,.746,.073,metal,'bronze')
 }
 for(let y of [.216,.731])brass(pt(-1.373,y,-R+1.391),pt(1.373,y,-R+1.391),.021)
 let q=pt(0,.991,-R+1.166)
 b.put('disc','bronze',q,[.391,.058,.29],metal)
 if(lvl===3||lvl===0){
 b.put('stag','ceramic',q.clone().addScaledVector(up,.045),.264,0xfce8a5,rot(0,-.42,0))
 }else{
 vessel(b,q,.241,.137,ink)
 for(let i=-2;i<=2;i++)brass(q.clone().addScaledVector(up,.196),q.clone().add(V(i*.049,.532,0)),.008)
 }
 brass(pt(0,2.574,.31),pt(0,2.834,.31),.018)
}
function sanctum(b,p,w,d,lvl){
 const h=storey,cap=lvl===0?1.06:.89
 let reach=lvl===0?1.91:lvl===3?1.57:1.37
 let timber=0xb3754b,pillar=0x9c4224
 const pt=(x,y,z)=>V(p.x+x,p.y+y,p.z+z)
 const beam=(a,q,r,c=timber)=>b.bar(a,q,r,c,'timber','pole')
 const rod=(a,q,r,c=bronze)=>b.bar(a,q,r,c,'bronze','pole')
 const box=(q,x,y,z,c,mat='timber',rot0=null)=>b.box(q,[x,y,z],c,rot0||rot(),mat)
 const hood=pt(0,h,0)
 oldRoof(b,hood,w+2*reach,d+2*reach,lvl===0?3.56:lvl===3?2.82:2.28,4,[0x7e604b,0x566f6d,0x51665e,0x616f66][lvl])
 let front=d/2,board=0x965438
 box(pt(0,2.926,0),w+.31,.18,d+.41,0xb58648)
 box(pt(0,.032,0),w+.29,.084,d+.24,0xd19462)
 box(pt(0,1.44,-front),w,2.88,.172,board,'panel')
 const door=lvl===3?1.629:lvl===0?1.47:1.091
 for(let sign of [-1,1]){
 box(pt(w*.5*sign,1.44,0),.17,2.88,d,0xb17545,'panel')
 for(let j=0;j<=4;j++){
 let z=(j-2)*d/4
 beam(pt(w*.5*sign,.062,z),pt(w*.5*sign,2.917,z),.127,pillar)
 beam(pt(w*.5*sign,2.29,z),pt((w*.5+.712)*sign,2.93,z),.094,pillar)
 }
 let sections=Math.max(2,Math.round((w/2-door)/1.65)),gap=(w/2-door)/sections
 for(let i=0;i<sections;i++){
 let a=(door+i*gap)*sign,m=a+gap*.5*sign
 box(pt(m,.47,front),gap,.9,.19,0x8d5433,'panel')
 box(pt(m,1.67,front),gap,1.547,.085,pick([0xd57436,0xdb7338,0xe09644,0xa04d25]),'paper')
 box(pt(m,2.676,front),gap,.525,.174,0x954629)
 for(let k=0;k<=7;k++){
 let dx=a+sign*k/7*gap
 box(pt(dx,1.68,front+.074),.035,1.61,.057,0x67371e)
 if(k%2===1)for(let r of sides)beam(pt(dx,2.056,front+.127),pt(dx+r*gap/7,2.27,front+.127),.021,0xb87b3c)
 }
 for(let y of [.17,.85,1.14,2.04,2.431,2.66])box(pt(m,y,front+.116),gap+.11,.064,.125,y===.85||y===2.431?0xc38e43:0x8d4523)
 for(let y of [.37,.55])box(pt(m,y,front+.117),gap*.81,.076,.126,0xbd723c)
 }
 for(let i=0;i<=sections;i++){
 let x=(door+i*gap)*sign,z=front+.27
 let p=pt(x,0,z)
 beam(p,pt(x,3.18,z),.139,pillar)
 for(let dy of [.14,.43,2.33,2.57]){
 rod(pt(x,dy,z),pt(x,dy+.09,z),.163,dy===.14?0x566252:0x947244)
 }
 b.put('disc','rock',pt(x,.139,z),[.227,.27,.227],0x997e5a)
 for(let j of sides){
 beam(pt(x,2.51,z),pt(x+j*.49,2.914,z+.53),.081,0x9e4826)
 beam(pt(x,2.282,z),pt(x+j*.393,2.914,z+.16),.052,0xa65a2e)
 box(pt(x+.159*j,2.69,z+.32),.472,.175,.174,0x945637)
 }
 box(pt(x,2.814,z+.49),.217,.177,1.19,0xad5939)
 rod(pt(x,2.784,z+.876),pt(x,2.194,z+.876),.019)
 lamp(b,pt(x,1.976,z+.876),i===0?.518:.394)
 if(i%2===1){
 let a=pt(x-.319,2.752,z+.881),d=pt(x+.319,2.752,z+.881)
 banner(b,a,d,.053,3)
 }
 }
 // The bronze-edged doorway and the shadowed reveal break up the front wall.
 let x=sign*door
 let path=[[x,0],[x,1.67],[x*.85,2.288],[x*.47,2.63],[0,2.773]]
 for(let k=0;k<3;k++){
 let curve=path.map(([x,y])=>[...pt(x*(1+k*.061),y*(1+.027*k),front+.282+k*.039),k===0?.135:.052])
 sweep(b,curve,k===0?0x763b28:k===1?0xaf8849:0x6e4824,k?'bronze':'timber',7,16)
 }
 let left=pt(door*sign,1.28,front-.256)
 box(left,.161,2.477,.751,0xad6c3e)
 // Curling fascia and carved gable following the wood, in the plane of the eave.
 let r=w/2+reach,depth=front+reach
 for(let band of [0,1]){
 let path=[[0,.97],[.14,.382],[.29,.039],[.58,-.113],[.78,.003],[.94,.44],[1.03,1.024],[1.01,1.19],[.975,.99]].map(([x,h],j)=>[...pt(sign*x*r,3.0+h*cap+band*.077,depth+.076*cos(x*5)),(.118-band*.057)*(1.-j*.066)])
 sweep(b,path,band?0xdb9a52:0xa04b2a,band?'bronze':'timber',8,24)
 }
 // Decorative corbel spirals on the platform edge.
 for(let i=0;i<3;i++){
 let cx=w*.326+i*.391,scale=1-i*.123
 let points=[]
 for(let j=0;j<21;j++){
 let a=j*.301,r=(1-j/23)*.56*scale
 points.push([...pt(sign*(cx+r*cos(a)),-.31+r*sin(a),front+2.47),.051*scale])
 }
 sweep(b,points,0xac7841,'bronze',6,23)
 }
 }
 // A real open passage, floor cushions, braziers and backed altar.
 let width=min(2.84,w*.57)
 let high=front-1.04
 box(pt(0,.451,-high),width,.77,.663,0xac6239)
 box(pt(0,.879,-high),width+.24,.144,.83,0xc99755)
 furnish(b,pt,w,d,lvl)
 for(let s of sides){
 for(let k=0;k<3;k++){
 let couch=pt(s*(1.718+.713*k),.179,.13+.063*sin(s+k))
 b.put('disc','weft',couch,[.324,.164,.313],0x9b562d)
 b.put('disc','weft',couch.clone().addScaledVector(up,.085),[.294,.024,.295],lvl%2?0x774033:0x466665)
 b.put('disc','bronze',couch.clone().addScaledVector(up,.066),[.339,.022,.326],0xb0854e)
 }
 for(let j=0;j<2;j++){
 let pt0=pt(s*(width*.37-j*.23),1.263,-high)
 rod(pt0,pt0.clone().addScaledVector(up,-.319),.036)
 lamp(b,pt0,.23)
 }
 }
 crest(b,p.x,p.y+1.892,p.z-high-.275,.62)
 let L=pt(0,2.48,.31)
 lamp(b,L,.53)
 let frontCrest=pt(0,3.135,front+reach+.184)
 crest(b,frontCrest.x,frontCrest.y,frontCrest.z,lvl===0?.976:.653)
 for(let j=0;j<31;j++){
 let dx=pick(sides)*rnd(2.16,w/2+2.3)
 let q=pt(dx,-.088,front+2.424)
 if(j%3===0)garden(b,q,rnd(.43,1.18),rnd(.51,3.36))
 else if(j%3===1)ivyTrail(b,q,rnd(.85,3.6),rnd(.58,1.04),0x648339)
 }
 for(let s of sides){
 let pts=[[w*.24,-.88],[w*.46,-1.34],[w*.57,-.761],[w*.61,-.061],[w*.54,.12]].map(([x,y],i)=>[...pt(x*s,y,front+2.39),.216-i*.031])
 sweep(b,pts,0xac7b53,'bark',8,21,{ridge:.21,tile:1.53})
 }
}
export function palace(b){
 sanctuary(b)
 let levels=[[22,24.6,14.7,7.2,1],[31.8,18.6,9.3,5.1,1],[40.8,13.2,8.35,4.57,1],[49.5,8.1,12.8,5.67,1],[58.4,3,7,3.2,0]]
 for(let [z,y,w,d,on] of levels){
 let width=w+(on?6.6:3.3),front=z+d/2+2
 deck(b,V(0,y,z),width,d+4,1,on?width:3.7,z===31.8)
 if(on)for(let s of sides)line(b,V(s*1.85,y,front),V(s*(w/2-.53),y,front),.92,1.42,true)
 for(let s of sides){
 for(let j=0;j<3;j++){
 let x=s*(width/2-.75-j*2.7)
 b.bar([x,y-.39,front-.64],[x*.85,y-6.4,front-4.63],.226,grain)
 b.bar([x,y-.3,front-.59],[x,-6,front-1],.185,lacquer)
 b.bar([x,y-.3,z-d/2],[x,-6,z-d/2],.205,grain)
 b.bar([x,y-1,front-1],[-x,y-6,front-1.5],.129,grain)
 }
 lamp(b,[s*(width/2-.29),y+1.22,front-.13],.51)
 }
 if(on&&z!==22){for(let s of sides){let p=V(s*(w/2+.79),y,z+d/2+.66);b.bar(p,p.clone().addScaledVector(up,3.2),.057,bronze);b.box(p.clone().addScaledVector(up,2.45),[.59,1.53,.044],0x9c3924);b.box(p.clone().addScaledVector(up,1.89),[.6,.064,.055],gold)}}
 if(on)sanctum(b,V(0,y,z-.54),w,d,levels.findIndex(v=>v[0]===z))
 }
 // Split stairs rise around the occupied halls, then meet at the front landings.
 stair(b,V(0,-2.95,71.8),V(0,3,61.9),3.67,true)
 stair(b,V(0,3,62),V(0,8.1,54.3),3.63,true)
 for(let i=0;i<3;i++){
 let [z,y,w,d]=levels[i],[z2,y2,w2,d2]=levels[i+1]
 for(let s of sides){
 let x=s*(w2*.5+1.17)
 let to=V(x,y,z+d/2+.8)
 if(Math.abs(x)+.96>w/2+3.3){b.box([x,y-.155,z+d/2+1],[2.12,.34,2.26],0x94623f)}
 let start=V(x,y2,z2+d2/2+1.19)
 stair(b,start,to,1.76)
 }
 }
 for(let s of sides){
 let p=V(s*15,8.1,45.8)
 deck(b,p,10.4,5.6,1,1.8)
 hall(b,p,6,3.6,1,1,0x395147,.94)
 bridge(b,V(s*8,8.1,51.8),V(s*12,8.1,48.51),1.65,.29)
 for(let j of [-1,1])b.bar([p.x+j*4.37,p.y-.47,p.z+2.25],[p.x+j*3.8,-4,p.z-3.1],.3,grain)
 }
}
function ringPoint(R,t,expand=0){return R.p.clone().addScaledVector(R.u,(R.r+expand)*cos(t)).addScaledVector(R.v,(R.r+expand)*sin(t))}
export function pendant(b,rings,index,y,w=7.5,d=6.45,detail=1){
 const R=rings[index],p=V(R.p.x,y,R.p.z)
 deck(b,p,w,d,detail,0,true)
 hall(b,p,w*.564,d*.529,1,detail,pick([0x3c504c,0x64372a,0x364149]),.83)
 // Two wide double collars encircle sound wood. Four suspension lines attach
 // outside the roof, under two beams. Cross ties resist lateral displacement.
 let step=1
 while(step<index-1&&index+step<rings.length-2&&Math.abs(rings[index+step].p.x-p.x)<w*.41)step++
 for(let s of sides){
 let A=rings[index+s*step]
 let sign=Math.sign(A.p.x-p.x)
 let eyes=[]
 for(let k of [-.156,.156]){
 let prev=null
 for(let j=0;j<=24;j++){
 let q=ringPoint(A,j*tau/24,.23).addScaledVector(A.a,k)
 if(prev)b.bar(prev,q,.133,rope,'solid','pole')
 prev=q
 }
 }
 for(let q of sides){
 let v=0,best=-Infinity
 for(let j=0;j<50;j++){
 let pos=ringPoint(A,j*tau/50)
 if(pos.z*q-.26*pos.y>best){best=pos.z*q-.26*pos.y;v=j*tau/50}
 }
 let anchor=ringPoint(A,v,.23)
 let foot=p.clone().add(V(sign*(w*.5+.13),-.51,q*(d*.5-.35)))
 b.bar(anchor,foot,.083,rope)
 b.orb(anchor,.223,bronze)
 b.bar(foot,foot.clone().add(V(-sign*.8,0,0)),.153,bronze)
 eyes.push(anchor)
 if(q<0){
 let brace=p.clone().add(V(-sign*(w*.5-.31),-.44,-d*.5-.59))
 let braceStart=anchor.clone();braceStart.z=Math.min(braceStart.z,p.z-d*.5-.62)
 b.bar(braceStart,brace,.046,rope,'solid','thread');b.bar(anchor,braceStart,.075,rope)
 b.bar(brace,brace.clone().add(V(0,0,1.28)),.155,grain)
 }
 }
 }
 for(let i=0;i<10;i++){
 let a=p.clone().add(V(rnd(-w*.47,w*.47),-.35,rnd(-d*.4,d*.4)))
 let L=rnd(.9,4.7)
 b.bar(a,a.clone().add(V(rnd(-.19,.19),-L,0)),.024,0x34412b,'solid','thread')
 }
 return p
}
