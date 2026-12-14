// Structural layout for the Covenant house. The façade sits behind the
// bark, with a small sheltered area and continuous paths into the tree.
import {V,T,shapes,up,circle,rot,PI,tau,abs,sin,cos,ss,max,min,mix,rnd,pick,clamp,tone,blend,sweep,cable,srand,ns,floor,ceil} from './mesh.js'
import {lamp,crest,furnish} from './city.js'
import {roofGarden} from './arbors.js'
import {covenant} from './antler.js'
import {garden,creeper,vessel,banner} from './dwell.js'
import {plume,sapling,fern,flowers,broad} from './leaf.js'
import plan from '../art/chambers.json'
import {scions} from './oldgrowth.js'
import {quarters} from './quarters.js'
import {facade,canopies,sideShrine} from './joinery.js'
const {levels,stairs}=plan
const sides=[-1,1],walnut=0x70462f,red=0x7a3c2b,old=0x957043,bronze=0xbf8d4e
const add=(p,x,y,z)=>V(x,y,z).add(p)
const stick=(b,a,q,w=.051,c=old,m='timber')=>b.bar(a,q,w,c,m,'pole')
const line=(b,A,B,w,r=.071,c=walnut,m='timber')=>{
 let d=B.clone().sub(A),a=d.length()
 if(a<.00001)return
 b.box(A.clone().lerp(B,.5),[a+.016,r,w],c,rot(0,-Math.atan2(d.z,d.x),Math.asin(d.y/a)),m)
}
// Plank courses stop at the stringers instead of covering the stairs.
function room(b,l,i){
 const {w,z,back:Z,y}=l,d=z-Z
 const pt=(x,a,h)=>V(x,y+a,Z+d*.5+h)
 const p=stairs[i-1],out=stairs[i]
 const start=p?.to||0,end=p?start+(p.from-p.to)*3.11/(y-levels[i-1].y):0
 const edge=p?p.w*.5+.036:0
 let n=ceil(d/.268)
 function planks(x0,x1,z0,z1,j){
 let h=z1-z0
 b.box([(x0+x1)*.5,y-.139,(z0+z1)*.5],[x1-x0,.041,h+.004],0x543521,undefined,'timber')
 let k=max(1,ceil((x1-x0)/3.83))
 for(let u=0;u<k;u++){
 let a=mix(x0,x1,u/k),q=mix(x0,x1,(u+1)/k)
 b.box([(a+q)/2,y-.026,(z0+z1)*.5],[q-a-.007,.199,h-.007],tone(0xb28258,rnd(.78,1.09)),rot(rnd(-.007,.007)),'panel')
 if(j%2===0&&u<2)for(let x of [a+.069,q-.069])b.put('pole','bronze',[x,y+.074,z0+.106],[.013,.006,.013],0x624032)
 }
 }
 for(let u=0;u<n;u++){
 let z0=Z+u*d/n,z1=z0+d/n
 if(p&&z1>=start&&z0<=end){
 planks(-w,p.x-edge,z0,z1,u);planks(p.x+edge,w,z0,z1,u)
 if(z0<start-.005)planks(p.x-edge,p.x+edge,z0,start+.026,u)
 if(z1>end+.008)planks(p.x-edge,p.x+edge,end,z1,u)
 }else planks(-w,w,z0,z1,u)
 }
 if(p){
 for(let s of sides){
 let a=V(p.x+s*(edge+.069),y,start),d=V(a.x,y,end)
 b.box([a.x,y-.129,(start+end)/2],[.154,.389,end-start+.12],old,undefined,'timber')
 guard(b,a,d,1.01,1.12,0)
 }
 guard(b,V(p.x-edge,y,end),V(p.x+edge,y,end),1.01,1.44,0)
 }
 // Ribbed vault and gilded springers. A stair opening interrupts the
 // rafters on only one side of the nave.
 let ribs=ceil(d/2.67)
 for(let j=0;j<=ribs;j++){
 let zz=Z+.28+j*(d-.71)/ribs
 for(let s of sides){
 let x=s*(w-.31),cross=out&&s*out.x>0&&zz<=out.from+.19
 stick(b,V(x,y,zz),V(x,y+2.93,zz),.132,red)
 for(let h of [.23,2.54,2.607,2.75])b.put('disc','bronze',[x,y+h,zz],[.16,.052,.16],0xb38749)
 for(let a of [-1,1])stick(b,V(x,y+2.239,zz),V(x,y+2.85,zz+.62*a),.065,red)
 if(!cross){
 let knot=V(x,y+2.094,zz)
 sweep(b,[[...knot,.104],[x-s*.27,y+2.665,zz,.091],[x-s*.85,y+2.94,zz,.083],[x-s*1.37,y+3.02,zz,.036]],walnut,'timber',7,11)
 }
 let extent=cross?abs(out.x)-out.w*.5-.21:w-.09
 b.box([s*extent*.49,y+2.982,zz],[extent*1.02,.154,.192],red,undefined,'timber')
 if(!cross&&j%2===1){
 let pt=V(x-s*.34,y+2.197,zz)
 stick(b,pt,add(pt,0,.748,0),.017,bronze,'bronze');lamp(b,pt,.45)
 }
 }
 if(j%2===0&&j!==ribs){
 let p=V(0,y+2.52,zz)
 stick(b,p,add(p,0,.638,0),.032,bronze,'bronze')
 lamp(b,p,.428)
 }
 }
 for(let s of sides){
 for(let a of [0,.37])b.box([s*(w-.243-a),y+2.849,Z+d*.5],[.127,.153,d],0x713325,undefined,'timber')
 b.box([s*.798,y+3.079,Z+d*.5],[.173,.14,d],0x8b4325,undefined,'timber')
 }
 furnish(b,pt,2*w-.239,d-.246,i,true)
 // The relief and fittings depend on the purpose of this chamber.
 b.box([0,y+.854,Z+1.31],[2.81,.138,.799],0x773623,undefined,'timber')
 for(let s of sides)for(let h of [-.283,.283])b.box([s*1.193,y+.48,Z+1.31+h],[.091,.736,.091],0x6e3923,undefined,'timber')
 for(let s of sides){
 for(let x of [.584,.964]){
 let a=V(s*x,y+.954,Z+1.325)
 b.put('disc','bronze',a,[.131,.066,.131],bronze)
 b.put('disc','weft',add(a,0,.132,0),[.042,.241,.042],0xffd997)
 b.orb(add(a,0,.279,0),[.032,.084,.031],0xffb657,undefined,'lamp')
 b.glow(add(a,0,.282,.041),.49,0xff881e,.95)
 }
 }
}
// The porch follows the curvature of each threshold. Width changes only
// beyond the railing breaks used by adjoining stair and suspension bridges.
function porch(b,l,i){
 const {y,z,veranda:F}=l
 const [W,bow,lip,curve,skirt]=[[14.96,5.72,1.071,.021,.196],[5.36,1.13,.744,.021,.204],[4.93,.89,.648,.021,.197],[11.84,6.169,1.44,.018,.291],[6.53,.763,1.02,.011,.158]][i]
 const front=x=>F-bow*(.64*(x/W)**2+.36*(x/W)**4)
 const rear=x=>max(i===3?19.22:0,min(z-lip-curve*x*x,front(x)-2.59))
 const at=x=>V(x,y,front(x))
 let n=ceil(2*W/.282)
 for(let j=0;j<n;j++){
 let x=-W+W*2*(j+.5)/n,R=rear(x),D=front(x)
 let col=tone(i===3?0x936248:0x916f53,rnd(.76,1.14))
 b.box([x,y-.091,(D+R)*.5],[2*W/n-.007,skirt,D-R+.044],col,rot(.001,rnd(-.003,.003),rnd(-.013,.013)),'panel')
 for(let v of [.141,.643])b.put('pole','bronze',[x-.069,y+skirt*.5-.091,D-v],[.017,.009,.017],0x664736)
 }
 let bays=ceil(W/(i===3?1.254:1.43))
 for(let s of sides){
 let last=null
 for(let j=0;j<=bays;j++){
 let x=s*((i===0||i===4?1:0)+(W-(i===0||i===4?1:0))*j/bays)
 let p=at(x),f=front(x),r=rear(x),next=V(x,y-.281,r-.26),edge=add(p,0,-.274,-.13)
 if(i===3&&x>1.61&&x<4.64)next.z=max(25.846,next.z)
 stick(b,edge,next,.137,walnut)
 let lo=add(next,-.26*s,-min(i===2?.366:i===3&&x>1.7&&x<4.62?.746:2.47,(f-r)*.552),-.26)
 stick(b,lo,edge,.114,walnut)
 stick(b,lo,next,.133,0x75492e)
 if(i===4||i===0){
 let h=i===4?-3.46:y-4.48
 if(abs(x)<(i===4?6.42:3.79)){
 let foot=V(x,h-.52,r+.54)
 stick(b,foot,edge,.119)
 if(abs(x)<3.13)stick(b,edge,V(x,h-.22,p.z-1.31),.124)
 }
 }
 if(last){
 let clear=i===0&&s>0&&j>=bays-2||i===3&&j===bays
 if(!clear){
 let height=i===3?.679:i===0&&j<=2?.514:.772
 let a=add(last,0,0,-.145),q=add(p,0,0,-.145)
 guard(b,a,q,height,2.87,i===3?2:0)
 }
 for(let h of [-.173,-.314])line(b,add(last,0,h,0),add(p,0,h,0),.192,.134,h>-.201?old:walnut)
 if(i===3||i===2){
 stick(b,add(last,0,-.091,.126),add(p,0,-.091,.126),.037,bronze,'bronze')
 let mid=edge.clone().lerp(add(last,0,-.34,0),.51)
 let path=[add(last,0,-.38,0),add(mid,0,-.294,.038),add(edge,0,-.125,.12),add(next,0,-.734,0)]
 sweep(b,path.map((p,k)=>[...p,[.058,.114,.116,.057][k]]),0x926141,'timber',6,9,{ridge:.091})
 }else cable(b,add(last,0,-.25,.071),add(p,0,-.227,.061),.029,rnd(.13,.61),0x725033,6)
 }
 last=p
 if((j===0||j===1)&&i===0){
 let p1=add(p,(j===1?.774:.118)*s,0,-.494)
 b.put('pole','bronze',add(p1,0,.198,0),[.144,.486,.144],0x89573a)
 if(j===1)lamp(b,add(p1,0,.526,0),.194)
 }
 if((j>=(i===0?4:2)||i===4&&j>=1)&&rnd()<.712){
 let q=add(p,-s*.186,.02,-.05)
 garden(b,q,rnd(.43,.85),rnd(.67,i===0?3.9:2.21))
 if(i===0||i===4)for(let a=0;a<3;a++)creeper(b,add(q,rnd(-.43,.33),-.08,.208),rnd(1.36,4.31),rnd(.67,1.2))
 }
 }
 // The curved brackets meet the bark well below the rims.
 for(let j=0;j<4;j++){
 let d=j*.126
 let path=[]
 for(let k=0;k<=16;k++){
 let t=k/16,x=s*W*t
 path.push([x,y-.39-d-.319*sin(t*7.7+j*.63),front(x)-.246-.6*t*t-.12*j-.27*cos(t*6.71+j*.69),.126-.063*t+.034*cos(t*7.62+j)])
 }
 sweep(b,path,0x956649,'bark',6,29,{ridge:.23,tile:.87})
 }
 }
 if(i===0||i===4){
 for(let s of sides){
 for(let j=0;j<6;j++){
 let x=s*(1.22+j*.361)
 let p=V(x,y-.41,front(x)-.65)
 let foot=add(p,-.436*s,-4.827,-.647)
 stick(b,p,foot,j%3===0?.086:.037,old)
 if(j%2===0)stick(b,p,add(foot,.912*s,.01,0),.051,0x896443)
 }
 for(let j=0;j<6;j++){
 let a=V(s*1.21,y-.784-j*.611,F-.794)
 stick(b,a,add(a,s*2.064,0,-.124),.056)
 }
 }
 }
 // Stacked baskets and loaded pottery mark the service end of the veranda.
 if(i!==3)for(let s of sides){
 let x=s*(W-.886)
 for(let j=0;j<3;j++){
 let p=add(at(x),-.31*j*s,.03,-1.19-.22*sin(j))
 vessel(b,p,rnd(.292,.691),rnd(.176,.287),pick([0x5b6451,0x98704e,0x867553,0x8e9991]),j===0)
 }
 }
}
// Project onto the triangulated buttress along the viewing axis. This
// attaches the secondary rootlets, moss and ferns to actual points on bark.
export function relief(){
 let g=shapes.heartwood,p=g.attributes.position.array,f=g.index.array
 let w=513,h=362,M=7.1,pix=new Float32Array(w*h)
 for(let k=0;k<f.length;k+=3){
 let a=f[k]*3,b=f[k+1]*3,c=f[k+2]*3
 let x=p[a]*M+256,y=p[a+1]*M+24
 let u=(p[b]-p[a])*M,v=(p[b+1]-p[a+1])*M
 let r=(p[c]-p[a])*M,s=(p[c+1]-p[a+1])*M
 let det=u*s-v*r
 if(det<1e-7)continue
 let j0=max(0,ceil(y+min(0,v,s))),j1=min(h-1,floor(y+max(0,v,s))),i0=max(0,ceil(x+min(0,u,r))),i1=min(w-1,floor(x+max(0,u,r)))
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
 let t=((i-x)*s-(j-y)*r)/det,m=((j-y)*u-(i-x)*v)/det
 if(t<-.0005||m<-.0005||t+m>1.0005)continue
 let z=p[a+2]+t*(p[b+2]-p[a+2])+m*(p[c+2]-p[a+2])
 pix[j*w+i]=max(pix[j*w+i],z)
 }
 }
 let sample=(x,y)=>pix[Math.round(y*M+24)*w+Math.round(x*M+256)]
 return (x,y)=>V(x,y,sample(x,y))
}
function roots(b,point){
 srand(80346)
 for(let s of sides){
 for(let j=0;j<21;j++){
 let x=7.76+j*.849+rnd(-.36,.36),amp=rnd(.46,1.36)
 let path=[],last=0,shift=rnd(0,tau)
 let high=44.76-j*1.17,scale=rnd(.35,1.17)
 function finish(){
 if(path.length>3)sweep(b,path,0xb28b66,'bark',8,path.length*2,{ridge:.246,tile:1.94})
 path=[]
 }
 for(let i=0;i<68;i++){
 let t=i/67,y=mix(high,-2.17,t)
 let xx=amp*(sin(t*14.34+shift)+.54*cos(t*19.2+shift*.37))+(x+2.32*sin(3.73*t))*(1.1-.0173*y)
 let r=scale*(.411+.218*sin(6.72*t+shift)+.71*t)
 let v=point(s*xx,y)
 let near=levels.some(l=>y>l.y-.34&&y<l.y+3.49&&xx<l.w+.91)
 if(abs(v.z-last)>3.32||v.z<.12||near||y>23.22&&y<27.056&&xx<15.24||xx<5.98&&y<30.8||y>6.42&&y<9.84&&xx<16.41||y<3.4&&xx<6.91)finish()
 else{
 path.push([v.x,y,v.z-.512*r,r])
 if(rnd()<.084&&xx>6.6){
 let p=add(v,0,.061,.146*r)
 plume(b,p,rnd(.63,1.67),rnd(.48,1.3),pick([0x81a546,0x5a872d,0x92a540]),1)
 }
 }
 last=v.z
 }
 finish()
 }
 let palette=[0x718b35,0x95ae4a,0x7d9436,0x4e762f,0x7d953e]
 for(let i=0;i<546;i++){
 let y=rnd(-1,32),x=rnd(y>19?6.04:5.46,30.6-.369*y)
 if(y>23&&y<27.9&&x<15.32||y>5.99&&y<9.8&&x<16.39||y>9.9&&y<15.6&&x<15.15&&s===1||y<3.6&&x<7.62)continue
 let p=point(x*s,y)
 if(p.z<3)continue
 let lit=s===-1&&y>10&&y<24
 if(ns(x*.268,y*.257+s) < (lit?-.54:-.21))continue
 let sz=rnd(.29,lit?1.44:.93)
 let c=pick(palette)
 let anchor=add(p,0,.021,-.036)
 b.put('stone'+i%4,'ivy',anchor,[sz,.39*sz,.38*sz],tone(c,rnd(.72,1.18)),rot(.08,.13,rnd(-.54,.54)))
 if(i%3!==0)plume(b,add(anchor,0,sz*.39,.133),sz*1.68,sz*.94,c,i%5===2?1:0)
 if(i%5===0)garden(b,add(anchor,0,.396*sz,.36*sz),sz*.87,rnd(0,2.81))
 if(i%13===0&&x>=8.8&&y<24){
 let h=rnd(1.74,lit?5.8:4.16)
 // Keep all shoots below a bridge's boarding plane at the branch ends.
 if(x<16.9&&y>18.77&&anchor.z<25.92)h=min(h,max(.248,23.04-y)*.754)
 sapling(b,add(anchor,0,-.173,.146),h,c,1)
 }
 else if(i%7===0)fern(b,add(anchor,0,sz*.386,.287*sz),sz*.955,5)
 }
 }
 for(let [x,y,h] of [[-13,13.05,6.63],[-18.62,11.37,7.48],[-11.7,17.01,4.29],[-6.62,15.14,4.17],[6.05,15.11,3.32],[16.62,8.65,4.98],[5.89,27.76,2.14],[-4.51,3.06,3.91],[6.16,2.49,3.65],[-25.5,7.23,6.8],[19.82,5.38,4.26]]){
 let a=point(x,y)
 if(a.z<3)continue
 b.orb(a,[2.199,.58,1.35],0x6a6d3b,rot(0,0,rnd(-.18,.21)),'ivy','stone2')
 sapling(b,add(a,0,-.26,.45),h,pick([0xa4bf54,0x94ae43,0x678e37]),1)
 garden(b,add(a,0,.38,1.17),1.72,3.61)
 }
}
export function heart(b){
 srand(33735)
 b.put('heartwood','heart',V(),1)
 const point=relief()
 roots(b,point)
 for(let [i,l] of levels.entries()){
 srand(71571+i)
 room(b,l,i);porch(b,l,i);facade(b,l,i)
 }
 for(let [i,p] of stairs.entries())flight(b,V(p.x,levels[i].y,p.from),V(p.x,levels[i+1].y,p.to),p.w,true)
 porch(b,{y:2.362,z:59.74,veranda:63.51},4)
 flight(b,V(0,-2.7,74.47),V(0,2.362,63.35),1.713,false)
 flight(b,V(0,2.362,61.95),V(0,6.84,54.57),1.563,false)
 canopies(b,levels,point);sideShrine(b,point,guard,flight)
 for(let [i,l] of levels.entries())quarters(b,l,i)
 scions(b,point)
 covenant(b)
 roofGarden(b,point)
}
// Roundheaded post with a polished spot where hands touch the rail.
function finial(b,p,r,tall=false){
 stick(b,add(p,0,-.059,0),add(p,0,.064,0),r*1.4,0x896342,'bronze')
 b.orb(add(p,0,.08,0),[r*1.29,r*(tall?2.1:1.07),r*1.29],0xc69b65,undefined,'timber','blob')
}
function guard(b,a,d,h=.89,step=1.27,detail=1){
 let n=ceil(a.distanceTo(d)/step),at=t=>a.clone().lerp(d,t)
 for(let j=0;j<=n;j++){
 let p=at(j/n),q=add(p,rnd(-.028,.028),h+.072,0)
 stick(b,add(p,0,-.138,0),q,.049,0x976947)
 if(detail||j===0||j===n)finial(b,q,.052)
 for(let y of [.154,h-.014]){
 b.put('disc','rope',add(p,0,y,0),[.065,.087,.065],0xc29762)
 }
 if(!j)continue
 let v=at((j-1)/n)
 stick(b,add(v,0,h,0),add(p,0,h,0),.041,0xc4926b)
 cable(b,add(v,0,h*.5,0),add(p,0,h*.5,0),.021,.065,0xaa8052,4)
 if(detail===2){
 let mid=p.clone().lerp(v,.51)
 stick(b,add(v,0,h*.52,0),add(mid,0,h*.15,0),.028)
 stick(b,add(mid,0,h*.15,0),add(p,0,h*.52,0),.026)
 }
 }
}
function flight(b,a,d,width,inside){
 let rise=d.y-a.y,run=a.z-d.z
 let n=ceil(rise/.173),tread=run/n
 let at=t=>a.clone().lerp(d,t)
 for(let j=0;j<n;j++){
 let p=at((j+.5)/n)
 p.y+=rise/n*.5
 let wear=rnd(.81,1.07)
 b.box(add(p,0,-.067,0),[width,.139,tread+.021],tone(inside?0xa07450:0xaba18d,wear),rot(rnd(-.019,.019),rnd(-.003,.003),rnd(-.005,.005)),inside?'panel':'rock')
 b.box(add(p,0,-.152,-tread*.39),[width-.042,.094,tread*.22],walnut,undefined,'timber')
 b.box(add(p,0,-.039,tread*.5),[width-.027,.058,.041],tone(0xc1976e,wear),undefined,inside?'timber':'bronze')
 if(!inside&&j%3===0){
 let s=pick(sides),q=add(p,s*width*.451,0,0)
 b.orb(q,[.083,.034,.194],0x698432,rot(0,.087),'ivy','blob')
 b.put('small','grass',q,.23,0x869d39,rot(0,rnd(-1,1)))
 }
 }
 for(let s of sides){
 let near=add(a,s*width*.471,.027,0),far=add(d,s*width*.471,.027,0)
 guard(b,near,far,inside?.949:.819,1.43,1)
 stick(b,add(near,0,-.233,0),add(far,0,-.233,0),.141,walnut)
 if(inside){
 for(let j=0;j<ceil(run/4.67);j++){
 let p=add(near.clone().lerp(far,(j+(s>0?.288:.822))/ceil(run/4.67)),.127*s,1.795,0)
 stick(b,p,add(p,.129*s,.171,-.076),.047,bronze,'bronze');lamp(b,p,.32)
 }
 }else{
 for(let end of [near,far])lamp(b,add(end,.102*s,1.03,.083),.297)
 for(let j=0;j<4;j++){
 let q=near.clone().lerp(far,(j+.4)*.24)
 let lo=add(q,rnd(.19,.59)*s,-(q.z>62?7.57:3.95),-1.77)
 stick(b,q,lo,.142)
 stick(b,add(q,0,-.17,0),add(lo,-s*2.11,1.7,.52),.092)
 }
 }
 }
}
