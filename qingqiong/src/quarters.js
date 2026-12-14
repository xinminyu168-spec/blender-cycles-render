// Built-ins of the four chambers. The low worktops and steps suit the
// Linling. The centreline of every hall stays open to visiting beasts.
import {V,rot,circle,tau,PI,cos,sin,tone,pick,rnd,srand,sweep} from './mesh.js'
import {vessel} from './dwell.js'
import {lamp,crest} from './city.js'
import {broad,fern,flowers} from './leaf.js'
const red=0x88432a,brown=0x613b28,ink=0x244446,brass=0xcd9a51,linen=0xf2dda5,black=0x3b3026
const sides=[-1,1]
export function quarters(b,l,i){
 const {w,back:Z,y,z:F}=l
 const p=(x,h,z)=>V(x,y+h,z)
 const box=(x,h,z,a,c,d,color=red,m='panel',ry=0)=>b.box(p(x,h,z),[a,c,d],color,rot(0,ry,0),m)
 const rod=(x,h,z,x2,h2,z2,r,col=brass,m='bronze')=>b.bar(p(x,h,z),p(x2,h2,z2),r,col,m,'pole')
 const plate=(x,h,z,r,t,c,m='ceramic',a=0)=>b.put('disc',m,p(x,h,z),[r,t,r],c,rot(a))
 const jar=(x,h,z,r=.11,t=.234,seal=true)=>{
 let c=pick([0x739092,0x678677,0x3a5455,0xab7150,0xb79766])
 vessel(b,p(x,h,z),t,r,c)
 if(seal){
 plate(x,h+t+.019,z,r*.68,.05,0xa58251,'timber')
 box(x,h+t*.552,z+r,.087,.083,.006,linen,'weft')
 box(x,h+t*.552,z+r+.004,.039,.014,.005,red,'weft')
 }
 }
 const table=(x,z,width,depth,tall=.53)=>{
 box(x,tall-.053,z,width,.106,depth,0x8a4d34)
 for(let s of sides){
 box(x,tall-.121,z+s*(depth*.5-.088),width-.144,.132,.083,brown,'timber')
 box(x+s*(width*.5-.069),tall-.078,z,.037,.098,depth+.022,brass,'bronze')
 for(let d of sides){
 let a=x+s*(width*.5-.139),c=z+d*(depth*.5-.1)
 rod(a,.064,c,a,tall-.094,c,.054,brown,'timber')
 plate(a,.095,c,.071,.065,brass,'bronze')
 }
 }
 }
 function manuscript(x,h,z,a=.27,rolled=false){
 let angle=a+.023*rnd(-1,1)
 let A=(u,v,t=0)=>[x+cos(angle)*u+sin(angle)*v,h+t,z-sin(angle)*u+cos(angle)*v]
 if(rolled){
 let q=A(0,0,.064)
 b.put('disc','weft',q,[.058,.521,.058],tone(linen,rnd(.68,.98)),rot(PI*.5,angle))
 for(let u of [-1,1]){
 b.put('disc','timber',A(0,.27*u,.064),[.043,.034,.043],brown,rot(PI*.5,angle))
 b.put('disc','weft',A(0,.15*u,.064),[.061,.022,.061],pick([ink,red]),rot(PI*.5,angle))
 }
 return
 }
 box(...A(0,0,.009),.63,.013,.452,linen,'weft',angle)
 for(let j=0;j<9;j++){
 let q=-.185+j*.046
 box(...A(q,-.03,.017),.013,.006,.223+rnd(0,.088),black,'weft',angle)
 }
 box(...A(-.206,.147,.022),.067,.01,.067,0xb52b1e,'weft',angle)
 for(let u of sides)b.put('disc','weft',A(u*.31,0,.043),[.042,.465,.042],0xdfc58c,rot(PI*.5,angle))
 }
 function shade(x,z,h,c=0xf3b86d){
 rod(x,2.963,z,x,h,z,.017)
 lamp(b,p(x,h,z),.384)
 for(let s of sides){
 plate(x,h+s*.173,z,.114,.035,brass,'bronze')
 plate(x,h+s*.123,z,.119,.016,red,'timber')
 }
 }
 function seat(x,z,h=.134,r=.303,c=ink){
 plate(x,h+.025,z,r,.071,c,'weft')
 plate(x,h-.011,z,r*.948,.052,brass,'weft')
 plate(x,h-.037,z,r*.974,.044,brown,'timber')
 }
 function crestleaf(x,h,z,a,t){
 let tip=V(Math.sin(a),Math.cos(a),0),norm=V(tip.y,-tip.x,0)
 function S(u,v){return p(x,h,z).addScaledVector(tip,u*t).addScaledVector(norm,v*t)}
 for(let s of sides){
 let arc=[[0,0],[.23,.21],[.61,.18],[1,0]].map(([u,v],i)=>[...S(u,v*s),[.037,.027,.022,.008][i]])
 sweep(b,arc,brass,'bronze',6,12)
 for(let j=1;j<4;j++){
 let u=j*.196
 b.bar(S(u,0),S(u+.141,(.19-.126*u)*s),.014,brass,'bronze')
 }
 }
 b.bar(S(0,0),S(1,0),.019,brass,'bronze')
 }
 srand(398132+i)
 // Small runners, kick plates and details that cast a contact shadow at the rear wall.
 for(let side of sides){
 // North kick plate runs out against the jamb at each end of the great hall.
 let end=i===3?22.07:F-.23,back=Z+.23
 box(side*(w-.182),.206,(back+end)*.5,.119,.273,end-back,brown,'timber')
 box(side*(w-.183),.365,(back+end)*.5,.142,.043,end-back,brass,'bronze')
 if(i===3){
 const x=side*(w-.2)
 for(let z of [22.103,24.177]){
 rod(x,.038,z,x,2.78,z,.082,red,'timber')
 for(let h of [.124,.259,2.142,2.233,2.711])plate(x,h,z,.105,.047,brass,'bronze')
 }
 for(let h of [2.359,2.638])box(x,h,23.14,.216,.158,2.36,red,'timber')
 for(let j=-3;j<=3;j++)box(x,2.494,23.14+j*.267,.079,.208,.087,brass,'bronze',.5)
 box(x,.096,23.14,.357,.072,2.01,brass,'bronze')
 }
 }
 if(i===0||i===3)crest(b,0,y+1.891,Z+.52,i===0?.51:.608)
 if(i===0){
 // Arrival hall. Two waiting benches, mats, a rack for rolled rain-cloaks and a visitor's book.
 for(let j=0;j<2;j++){
 let z=Z+2.601+j*3.02
 table(-4.027,z,.812,2.31,.443)
 for(let d of [-1,0,1]){
 seat(-4.03,z+d*.667,.49,.282,d?ink:0x87361f)
 box(-4.353,.66,z+d*.667,.113,.38,.581,d?ink:0x87361f,'weft')
 }
 }
 for(let k=0;k<4;k++)manuscript(3.54+.128*k,.647,49.256,0,true)
 for(let a of [-1,1]){
 let x=a*3.31
 box(x,.149,47.13,1.44,.114,.437,0x985d32)
 box(x,.209,47.13,1.27,.022,.368,ink,'weft')
 }
 for(let x of [4.75,4.16])rod(x,.096,45.11,x,1.68,45.11,.043,brown,'timber')
 rod(4.05,1.63,45.11,4.86,1.63,45.11,.042,brown,'timber')
 for(let j=0;j<4;j++){
 let x=4.17+j*.17
 b.put('taper','weft',p(x,1.231,45.13),[.114,.739,.111],pick([0x636c46,0x434c3b,0x967347]),rot(.03,0,.06))
 plate(x,1.6,45.13,.046,.099,brass,'bronze')
 }
 }
 if(i===1){
 for(let a of [-1.13,-.64,0,.64,1.13])crestleaf(0,1.342,Z+.55,a,1.19-.347*Math.abs(a))
 // Small medicinal garden on the dry side, pods and picked sprigs set above a ventilated rack.
 table(-3.052,33.47,1.685,1.086,.553)
 for(let j=0;j<7;j++){
 let x=-3.68+.213*j,point=p(x,.561,33.119)
 vessel(b,point,.209,.106,pick([0x968063,0x677f79,0xc5825e]))
 let v=point.clone();v.y+=.19
 fern(b,v,rnd(.191,.336),6)
 if(j%2)flowers(b,v,.287,j%3?0xf9e7b8:0xe79fa2)
 }
 for(let x of [-3.62,-3.21,-2.812]){
 plate(x,.562,33.63,.169,.027,brown)
 plate(x,.583,33.63,.148,.019,0xbd9761)
 for(let j=0;j<7;j++){
 let x0=x+.094*sin(2.4*j),z=33.63+.083*cos(2.4*j)
 b.orb(p(x0,.613,z),[.042,.036,.031],j%2?0xe1ad54:0xc79047,rot(.46,j),'ceramic','blob')
 }
 }
 jar(-2.399,.562,33.68,.169,.264,false)
 rod(-2.399,.688,33.68,-2.303,1.015,33.71,.032,brown,'timber')
 // Strings of herbs hang by a west-facing opening, away from the stairs.
 for(let x of [-3.493,-1.521])rod(x,2.97,39.232,x,2.397,39.232,.017,0xa88a5a,'rope')
 rod(-3.63,2.416,39.232,-1.48,2.416,39.232,.033,brown,'timber')
 for(let j=0;j<8;j++){
 let x=-3.495+j*.236
 for(let n=0;n<5;n++){
 let X=x+rnd(-.086,.086),h=rnd(1.825,2.195),z=rnd(39.131,39.385)
 rod(x,2.428,39.232,X,h,z,.007,0x927246,'rope')
 b.put('leaflet','leaf',p(X,h,z),[.068,.147,.111],pick([0xab9947,0x908540,0x6c7735]),rot(2.81,j+n))
 }
 }
 shade(-2.292,39.858,1.962)
 for(let j=0;j<4;j++)jar(-2.612+.233*j,.637,39.294,.103,rnd(.188,.357))
 for(let x of [-3.714,-3.347]){vessel(b,p(x,.105,37.851),.36,.193,0x837454,true);fern(b,p(x,.483,37.851),.465)}
 }
 if(i===2){
 // Cabinet face with individually bound scrolls and metal pulls. Scribes work at two heights.
 for(let s of sides)box(.601*s,1.968,Z+.534,.786,1.292,.082,ink,'weft',-s*.14)
 for(let j=0;j<13;j++){
 let x=(j-6)*.138,z=Z+.643-.087*Math.abs(x)
 box(x,1.985,z,.119,1.169,.075,tone(0xce9f5f,.77+.137*cos(j*2.4)),'timber')
 for(let k=0;k<6;k++)box(x,1.607+k*.149,z+.048,.026,.099,.012,black,'weft')
 }
 for(let a of [1.58,2.36])rod(-1,a,Z+.755,1,a,Z+.755,.025)
 for(let j=0;j<3;j++){
 let x=2.277+j*.559
 box(x,1.317,27.006,.536,2.462,.787,brown)
 for(let r=0;r<7;r++){
 let h=.292+r*.337,z=27.419+rnd(-.025,.018)
 box(x,h,z,.508,.309,.065,tone(red,rnd(.8,1.2)))
 box(x,h+.013,z+.047,.216,.119,.036,brass,'bronze')
 box(x,h+.019,z+.069,.162,.074,.019,linen,'weft')
 plate(x,h-.05,z+.116,.039,.069,brass,'bronze',PI*.5)
 }
 }
 shade(2.89,28.172,2.12)
 table(2.67,28.816,2.159,.942,.684)
 manuscript(2.52,.688,28.911,-.189)
 for(let j=0;j<4;j++)manuscript(3.02+j*.14,.688,28.712,-.02,true)
 jar(1.936,.694,28.596,.125,.238,false)
 seat(2.722,29.72,.19,.329,red)
 }
 if(i===3){
 // Deliberation chambers. Paired lecterns flank an open central aisle.
 for(let a of sides){
 const mid=a*5.642
 table(mid,18.717,1.142,5.71,.728)
 let cols=[0x375958,0x623b30,0x44685b]
 for(let j=0;j<4;j++){
 let z=16.64+1.38*j
 seat(mid+.996*a,z,.208,.437,cols[j%3])
 manuscript(mid,.733,z+.06,a*1.57+rnd(-.11,.13),j===1&&a===1)
 plate(mid+a*.241,.751,z+.423,.091,.039,0x508989)
 plate(mid+a*.241,.798,z+.423,.068,.078,0x91b9a8)
 plate(mid+a*.241,.838,z+.423,.056,.004,0x4b2b18)
 }
 for(let z of [16.52,20.58])shade(mid,z,1.988)
 for(let j=0;j<3;j++){
 let x=a*(2.496+.574*j)
 seat(x,15.19,.139,.274,j===0?red:ink)
 }
 table(a*3.105,14.643,1.931,.537,.434)
 manuscript(a*3.11,.441,14.633,.063)
 jar(a*3.839,.439,14.636,.124,.228)
 for(let k=0;k<2;k++){
 let x=a*(6.365+k*.587),h=.376+.173*k
 vessel(b,p(x,.107,22.746),h,.259,0x457876)
 let point=p(x,h+.12,22.746)
 broad(b,point,.693,1,7);flowers(b,point,.649,0xfff2c3)
 }
 }
 // Twelve bronze rays over the host's seal, pitched towards the centre aisle.
 for(let k=0;k<12;k++){
 let a=tau*k/12
 for(let t of [0,1]){
 let v=circle(.61+.15*t,a)
 rod(v.x,2.798,v.z+18.229,.958*cos(a),2.944,.958*sin(a)+18.229,.023)
 }
 }
 }
}
