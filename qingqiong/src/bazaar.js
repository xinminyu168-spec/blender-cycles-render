// The market follows the great southern bough of a second tree.
// Merchants face the aisle. Counters are stepped down to meet small visitors.
import {T,V,up,srand,rnd,pick,tone,hash,ss,mix,max,min,abs,PI,tau,sin,cos,circle,sweep,rot,align} from './mesh.js'
import {lamp,bridge,stair,crest,storey} from './city.js'
import {limb,vine} from './tree.js'
import {plume,fern,broad,flowers,fungus} from './leaf.js'
import {garden,oldRoof,vessel,creeper} from './dwell.js'
const Origin=V(710,87,-478)
const sides=[-1,1]
const P=(x,y,z)=>V(710+x,87+y,-478+z)
const A=(p,x=0,y=0,z=0)=>V(p.x+x,p.y+y,p.z+z)
const pole=(b,a,d,r,c=0x914a32,m='timber')=>b.bar(a,d,r,c,m)
const ink=0x23434b,clay=0xaa572a,brass=0xc78b42,honey=0xf0b341,yellow=0xe0b874,rose=0xa1352c,teal=0x417773,green=0x739442,cord=0xae8845,old=0x64341e,red=0x944624,cedar=0xaa7242
const pigments=[0x486f70,0x792e30,0x856126,0x9e4529,0x46878a,0xb17136,0x283e52]
const glyphs=['藤城夜市','灵光菇粉','月语花蜜','心语兰露','茶歇','长明灯','染坊','山果','藏卷','香料','陶器','叶笺','清露','草木','织锦']
export function lettering(){
 const cv=document.createElement('canvas')
 cv.width=1536;cv.height=1536
 const g=cv.getContext('2d',{willReadFrequently:true})
 g.fillStyle='black';g.fillRect(0,0,cv.width,cv.height)
 g.textBaseline='middle';g.textAlign='center'
 g.fillStyle='white';g.strokeStyle='#fff'
 for(let [i,name] of glyphs.entries()){
 if(!i){
 g.font='bold 196px KaiTi, STKaiti, "Noto Serif SC", serif'
 for(let k=0;k<name.length;k++)g.fillText(name[k],(k+.5)*384,143)
 }else{
 let k=i-1,x=k%7*216+108,y=272+636*Math.floor(k/7)
 g.font='bold '+(name.length>3?139:152)+'px KaiTi, STKaiti, "Noto Serif SC", serif'
 for(let j=0;j<name.length;j++){
 let u=y+302+(j-(name.length-1)*.5)*(name.length>3?139:153)
 g.fillText(name[j],x,u)
 }
 g.fillStyle='#666';g.fillRect(x-57,y+5,114,6);g.fillRect(x-54,y+590,108,6);g.fillStyle='white'
 }
 }
 const tex=new T.CanvasTexture(cv);tex.anisotropy=4;tex.needsUpdate=true
 return tex
}

export function encroaching(b){
 // As the branch thickens it becomes the deep keel of the market.
 srand(166367)
 const fc=[0x819541,0x73913c,0x4d753b,0x738242,0x9ba544]
 for(let s of sides){
 // Living cambium curls up in the gaps between the framing timbers.
 for(let j=0;j<5;j++){
 let a=j*.743+.234*s
 let arr=[]
 for(let k=0;k<8;k++){
 let y=-59+k*23.47,ang=a+.31*sin(k*1.31+j),r=11.511-.046*y
 let q=P(r*cos(ang)*s+3.65*sin(y*.043),y,r*sin(ang)*s)
 arr.push([...q,rnd(1.165,2.08)*(1-.00391*y)])
 if(k>3){
 plume(b,q,5.7,6.6,pick(fc),1)
 vine(b,q,rnd(5,12),.088)
 }
 }
 limb(b,arr,9,37,.134)
 }
 let pos=P(s*3.941,-5.96,27)
 limb(b,[[...P(s*3.53,-13.91,3.04),4.27],[...pos,2.923],[...P(s*6.113,-3.416,49.87),1.89],[...P(s*10.23,-1.57,57.35),.97],[...P(s*16.29,4.667,62.111),.411]],11,21)
 for(let k=0;k<6;k++){
 let p=P(s*(4.92+k*.197),-4.11,25.16+5.897*k)
 let r=rnd(1.22,2.69)
 let m=A(p,3.654*s,2.951,-3)
 let z=A(p,s*rnd(6.88,11.262),rnd(5.84,16.57),rnd(-6.41,3.41))
 let d=A(z,s*rnd(3.76,7.91),rnd(5.21,10.342),rnd(-4.2,7.1))
 limb(b,[[...p,.623],[...m,.418],[...z,.299],[...d,.08]],8,15,.142)
 for(let i=0;i<6;i++){
 let u=i/6,pos=z.clone().lerp(d,u),a=k*2.41+1.89*i
 let crown=pos.clone().add(circle(rnd(1.45,6.04),a,rnd(1.11,6.22)))
 let mid=pos.clone().lerp(crown,.54);mid.y-=1.134
 limb(b,[[...pos,.151],[...mid,.12],[...crown,.037]],6,6)
 plume(b,crown,rnd(2.73,5.34),rnd(2.51,4.21),pick(fc),1)
 if(i%3===0)vine(b,mid,rnd(3,9),.048,1)
 }
 plume(b,m,r*1.84,r*1.26,pick(fc),1)
 if(k%2)vine(b,m,rnd(7,15),.047)
 garden(b,A(m,-s*.668,1.26,0),1.68,2.3)
 }
 // The two main piers pass below the deck rather than through its centre.
 let y=-2.964,z=99
 for(let u of [-1,1]){
 let foot=P(s*24,-4.053,101),elbow=P(s*(24+3.24*u),1.511,102)
 pole(b,foot,P(s*(24+4.54*u),3.677,93.297),.224,old)
 pole(b,foot,P(s*(24+4.46*u),3.677,102),.203,old)
 pole(b,foot,elbow,.431,old)
 pole(b,elbow,A(elbow,0,2.361),.281,old)
 }
 for(let i=0;i<10;i++){
 let pos=P(s*33.6,rnd(42,66),91.982)
 let end=pos.clone().add(circle(rnd(10.71,24.22),i*2.39,rnd(9.625,24.8)))
 limb(b,[[...pos,1.711],[...pos.clone().lerp(end,.52).addScaledVector(up,-1.881),1.236],[...end,.39]],9,11)
 plume(b,end,12.41,10.094,pick(fc),1)
 vine(b,end,rnd(9,31),.124,1)
 }
 }
 // No square-cut ends on a living limb. The load-bearing fork continues
 // beyond the square into older fruiting branches and pendant vines.
 for(let j=0;j<8;j++){
 let a=j*tau/8,p=P(0,-2.43,0).add(circle(j===2?66:38,a))
 let c=cos(a),s=sin(a)
 for(let side of sides){
 let q=p.clone().add(circle(rnd(10.8,18.92),a+side*.54,rnd(1.24,5.38)))
 let end=q.clone().add(circle(rnd(5.04,11.91),a+side*.92,rnd(5.91,10.913)))
 limb(b,[[...A(p,-c*2,-1.23,-s*2),2.12],[...p,1.866],[...q,1.06],[...end,.393]],11,18,.128)
 vine(b,p,rnd(8.29,18.79),.093)
 for(let i=0;i<5;i++){
 let center=q.clone().lerp(end,.21*i),d=center.clone().add(circle(rnd(4.52,9.77),i*2.421,rnd(3.12,8.341)))
 let f=center.clone().lerp(d,.52);f.y-=1.621
 limb(b,[[...center,.379],[...f,.22],[...d,.044]],6,8)
 plume(b,d,rnd(4.42,7.71),5.99,pick(fc),1)
 vine(b,f,rnd(3,9),.083)
 }
 }
 }
}


export function exchange(b){
 srand(780006)
 for(let s of sides){
 for(let j=0;j<7;j++){
 let x=s*(3.301+3.526*j),rear=Math.max(3.74,11.7-.009*x*x)
 let q=P(x,0,23.166),depth=23.25-rear
 const head=P(x,5.576,22.817),base=P(x*.364,-12.263,8.6)
 b.box(P(x,-.349,(23.33+rear)*.5),[.283,.34,depth+.24],0x6b3b2a,undefined,'timber')
 pole(b,P(x,-.472,22.74),base,.36,old)
 pole(b,P(x,-.482,16.799),base,.396,old)
 if(j>=4)continue
 staff(b,q,5.938,.231)
 staff(b,P(x,0,16.77),5.938,.229)
 for(let y of [.257,.367,.472,3.642,4.112,4.196,4.963,5.233]){
 b.put('disc','bronze',A(q,0,y),[.257,.069,.257],y>3.5?brass:0x93623b)
 }
 for(let k of sides){
 pole(b,A(q,0,3.327),A(head,k*1.462,-.36,.319),.169,red)
 pole(b,A(q,0,3.411),A(head,0,-.123,-1.996*k),.148,red)
 }
 for(let i=0;i<3;i++){
 let width=.674+.433*i
 b.box(A(q,0,4.568+.189*i,.118+.204*i),[width,.206,.849],red,undefined,'timber')
 b.box(A(q,0,4.642+.189*i,.181+.204*i),[width+.139,.061,.927],brass,undefined,'bronze')
 }
 let M=A(q,-s*.121,3.698,.683)
 pole(b,M,A(M,0,1.197),.024,old)
 lamp(b,M,j===0?.832:.545)
 let vineStart=A(head,s*.211,.057,.567)
 if(j%2===1)garden(b,vineStart,1.231,3.418)
 if(j%3!==2)creeper(b,vineStart,rnd(1.817,3.028),1)
 }
 for(let h of [4.396,5.234,5.472])b.box(P(s*8.816,h,23.046),[17.619,.268,.41],0x914322,undefined,'timber')
 b.box(P(s*8.816,4.633,23.261),[17.619,.073,.096],brass,undefined,'bronze')
 }
 plaque(b,P(0,4.473,23.521),5.09,1.106,0,0,ink)
 for(let s of sides){
 for(let i=0;i<6;i++){
 let a=P(3.312*s,3.114,23.13+.168*i)
 let path=[a,A(a,-.129*s,.523),A(a,-.378*s,.731),A(a,-.994*s,.823)]
 sweep(b,path.map((v,j)=>[...v,j===0?.087:.065]),i%2===0?0x924328:0xb68345,'timber',6,13)
 }
 }
 // The stairs lie outside the roofs. Continuous front balconies serve
 // all three shops on each level. Landings turn into side galleries.
 for(let side of sides)for(let i=0;i<3;i++){
 const y=5.85+6.5*i,z=23.4-i*.735
 for(let s of sides){
 let dz=z-18.45+.73*i
 b.box(P(s*7.104,y-.14,side*(z-dz*.5)),[14.232,.268,dz+.057],0x94623e,undefined,'panel')
 b.box(P(s*7.01,y-.301,side*z),[14.152,.28,.31],old,undefined,'timber')
 for(let j=0;j<10;j++){
 let x=s*(.142+j*1.516),q=P(x,y,side*z)
 staff(b,q,1.157,.073)
 if(j<9)for(let h of [.441,.954])pole(b,A(q,0,h),A(q,1.516*s,h),.051,0xa36941)
 if((i+j)%4===0)garden(b,A(q,0,.23,.143*side),.719,1.086)
 if((i+j)%2===0)lamp(b,A(q,0,1.336),.336)
 if(j%3===1)creeper(b,A(q,0,.049,.16*side),rnd(1.44,4.313),.71)
 if(j%2===1)pole(b,A(q,0,-.218),A(q,0,-2.234,-2.61*side),.135,red)
 }
 }
 }
 for(let side of sides)for(let s of sides){
 let x=s*15.453
 for(let j=0;j<3;j++){
 let y=j?5.85+(j-1)*6.5:0,v=j===0?5.85:6.5
 let a=P(x,y,21.521*side),q=P(x,y+v,9.623*side)
 if(j===1){a.z=P(x,y,9.623*side).z;q.z=P(x,y+v,21.521*side).z}
 stair(b,a,q,1.71,true)
 for(let t of [8.4,22.56]){
 let ctr=P(s*14.712,y+v-.144,t*side)
 b.box(ctr,[3.627,.284,2.111],cedar,undefined,'timber')
 pole(b,A(ctr,-s*1.674,-2.132),A(ctr,s*1.531,-.197),.164,old)
 let tip=A(ctr,1.714*s,0,t<10?-1.04*side:1.014*side)
 lamp(b,A(tip,0,1.251),.327)
 pole(b,A(tip,0,-.231),A(tip,0,1.215),.072,red)
 for(let h of [.597,1.068])pole(b,A(tip,0,h),A(tip,-3.541*s,h),.044,cedar)
 }
 const mid=P(13.176*s,y+v-.13,15.76*side)
 b.box(mid,[1.468,.253,14.46],cedar,undefined,'timber')
 for(let t of [7.374,19.121,23.307]){
 let base=P(13.31*s,y,t*side)
 pole(b,base,A(base,0,v),.188,red)
 pole(b,A(base,0,v-1.884),A(base,-1.347*s,v),.159,old)
 pole(b,A(base,0,v-1.813),A(base,1.444*s,v),.159,old)
 }
 }
 }
 restAltar(b)
}

function restAltar(b){
 // A well-used altar below the galleries, leaving the trunk alive and clear.
 let q=P(0,.036,14.428)
 const at=(x,y,z)=>A(q,x,y,z)
 oldRoof(b,at(0,3.311,-.013),6.247,4.074,1.45,1,0x446055)
 for(let s of sides){
 for(let z of [1.322,-1.276]){
 let p=at(s*2.451,0,z)
 staff(b,p,3.355,.16)
 for(let k of [0,.377,2.464,2.793])b.put('disc','bronze',A(p,0,k),[.181,.11,.181],brass)
 pole(b,A(p,0,2.164),A(p,-s*1.072,3.185),.092,old)
 pole(b,A(p,0,2.164),A(p,0,3.261,-.922*Math.sign(z)),.09,old)
 }
 pole(b,at(s*1.962,3.177,1.567),at(s*1.962,2.02,1.567),.018,cord,'rope')
 lamp(b,at(s*1.962,2.067,1.567),.521)
 garden(b,at(s*2.69,.04,1.354),1.28,0)
 vessel(b,at(s*1.594,.771,.441),.471,.198,teal)
 flowers(b,at(s*1.594,1.156,.457),.77,0xffde7a)
 for(let k=0;k<4;k++){
 let h=.142+.131*hash(k,s),p=at(s*(.513+.198*k),.793,.785+.128*sin(k))
 pole(b,p,A(p,0,h),.062,rose);b.orb(A(p,0,h+.049),[.023,.078,.023],0xffcb55,undefined,'lamp')
 }
 }
 for(let u of [0,.082,.175]){
 b.box(at(0,u+.012,.03),[5.32-u*3,.081,3.22-u*3],red,undefined,'timber')
 }
 for(let s of sides)b.box(at(1.667*s,.423,.562),[.242,.597,1.058],old,undefined,'timber')
 b.box(at(0,.711,.561),[3.932,.12,1.15],0x8d4932,undefined,'panel')
 b.box(at(0,.685,1.146),[3.993,.046,.037],brass,undefined,'bronze')
 b.box(at(0,1.723,-.461),[3.207,2.867,.137],0x4b271f,undefined,'timber')
 for(let s of sides)b.box(at(s*1.473,1.756,-.352),[.059,2.68,.046],brass,undefined,'bronze')
 crest(b,q.x,q.y+1.969,q.z-.284,.95)
 vessel(b,at(0,.77,.698),.33,.263,brass)
 for(let k=0;k<8;k++){
 let p=at(.101*sin(k*2.4),.968,.712+.076*cos(k*2.4))
 let end=A(p,.067*sin(3*k),.398+.099*sin(k))
 pole(b,p,end,.009,cedar)
 b.orb(end,.019,0xff5b11,undefined,'lamp')
 }
 for(let s of sides)for(let u of [0,1,2])fern(b,at(s*(2.101+u*.425),0,1.816-.958*u),.714,7)
}

function plaque(b,p,r,h,idx,yaw,c){
 const g=b.surf('inscription'),ca=cos(yaw),sa=sin(yaw)
 const at=(x,y,z)=>A(p,x*ca+z*sa,y,-x*sa+z*ca)
 b.box(p,[r+.066,h+.069,.084],old,rot(0,yaw),'panel')
 for(let s of sides){
 b.box(at(s*(r*.5+.007),0,.048),[.024,h+.119,.034],brass,rot(0,yaw),'bronze')
 b.box(at(0,s*(h*.5+.019),.054),[r+.15,.032,.062],brass,rot(0,yaw),'bronze')
 for(let u of sides)b.orb(at(s*(r*.5-.045),u*(h*.5-.064),.096),idx?.017:.034,brass,undefined,'bronze','blob')
 }
 g.grid(1,1,(u,v)=>{
 const x=idx?((idx-1)%7+u)*216:u*1536
 const y=idx?272+636*Math.floor((idx-1)/7)+v*604:v*260
 g.add(at((u-.5)*r,(.5-v)*h,.051),c,x/1536,1-y/1536)
 },true)
}
function staff(b,p,h,r=.089){
 pole(b,A(p,0,-.254),A(p,0,h),r,old)
 for(let y of [.113,.312,h-.328,h-.189]){
 b.put('disc','bronze',A(p,0,y),[r*1.142,.051,r*1.142],brass)
 }
}
function stringOfLights(b,l,r,sag,segments,phase=0){
 let pt=t=>l.clone().lerp(r,t).addScaledVector(up,-4*sag*t*(1-t))
 for(let j=0;j<segments;j++){
 let a=pt(j/segments),q=pt((j+1)/segments)
 pole(b,a,q,.019,0x896339,'rope')
 let i=(j+phase)%11
 if(i===2||i===6||i===10){
 let pos=pt((j+.5)/segments),h=rnd(.285,.438)
 let m=A(pos,0,-rnd(.39,.841))
 pole(b,pos,m,.01,cord,'rope');lamp(b,m,h)
 }else if(i!==3){
 let col=pick([ink,rose,0xb15528,0xede3b4,0x538e79,0xd69141,0x936795]),flap=b.surf('silk')
 let length=rnd(.299,.673),cut=j%3===1?.72:.13
 flap.grid(7,4,(u,v)=>{
 let f=(u-.5)*.53*(1-v*cut)
 let p=a.clone().lerp(q,.523+f)
 p.y-=length*v+.02*sin(u*PI)
 p.z+=.019*cos(12*u)*v
 p.x+=.064*v*v
 flap.add(p,tone(v>.6&&v<.85?yellow:col,.776+.163*cos(12*u)),u,v)
 })
 }
 }
}
function basket(b,p,r,col=cedar,k=.244){
 let surf=b.surf('rope')
 surf.grid(22,7,(u,v,i,j)=>{
 let f=(.621+.534*v-.17*v*v)*r+.009*sin(j*PI*.5+i*PI*.5)
 let C=tone(j===6?yellow:col,.65+.126*((i+j)%3))
 surf.add(p.clone().add(circle(f,u*tau,v*k)),C,u*6,v)
 },true)
 for(let i=0;i<11;i++){
 let a=tau*i/11
 pole(b,p.clone().add(circle(r*.578,a)),p.clone().add(circle(r*.974,a,k)),.011,cord,'rope')
 }
 b.put('disc','timber',A(p,0,k*.75),[r*.824,.034,r*.824],0x82562e)
}
function bench(b,p,sign,j){
 const idx=(sign<0?[7,13,5,10,3,1,12]:[6,4,8,11,14,2,9])[j]
 const at=(x,y,z)=>A(p,x*sign,y,z)
 const color=pigments[(idx*3+2)%7],edge=pick([0xc57e32,0x83402d,0xc1a076,0x9b6435])
 const awn=rnd(-.062,.218),rise=rnd(-.06,.129),depth=rnd(1.505,1.793)
 const h=idx===5||idx===10?.725:.624
 let q=b.surf('weft'),trim=b.surf('silk')
 const top=(u,v)=>{
 const sunken=.204*sin(v*PI)+.043*sin(3*v*PI)
 const crease=.027*sin(v*47.22+u*2.9)+.018*cos(88.*v+3.*u)
 const peak=.718*(1-abs(u-.61)*1.65)
 return at(-1.853+3.575*u,2.586+rise+awn*u+peak-.231*u-sunken+crease,4.123*(v-.5))
 }
 q.grid(18,56,(u,v,i,k)=>{
 let c=k%14<1?edge:color
 q.add(top(u,v),tone(c,.87+.09*sin(47*v+u*3)+.076*cos(87.*v+u*2)),u*4,v*4)
 })
 for(let s of sides){
 let z=depth*s
 for(let a of [-1.345,.286,1.388]){
 let u=(a+1.853)/3.575,base=at(a,0,z),cap=top(u,.5+z/4.123)
 staff(b,base,cap.y-p.y+.013,a<0?.074:.089)
 for(let k=0;k<5;k++)pole(b,A(cap,0,-.222+k*.031,0),A(cap,0,-.201+k*.031,0),.102,cord,'rope')
 pole(b,A(cap,0,-.52,0),A(cap,0,-.117,-.628*s),.052,old)
 }
 let low=at(-1.344,.721,z)
 pole(b,low,at(1.388,.721,z),.067,cedar)
 pole(b,at(-1.344,.227,z),at(1.388,.719,z),.06,cedar)
 for(let u of [0,.612,1])pole(b,top(u,.5+z/4.123),top(u,s>0?.999:.001),.042,old)
 for(let u of [.31,.805])pole(b,top(2*u-.612,.5+z/4.123),top(.612,.5+z/4.123),.057,old)
 }
 for(let u of [.012,.612,.991]){
 let f=.5-depth/4.123
 for(let i=0;i<12;i++)pole(b,A(top(u,f+(1-2*f)*i/12),0,-.043),A(top(u,f+(1-2*f)*(i+1)/12),0,-.043),.038,0x7c4024)
 }
 for(let k=0;k<11;k++){
 let H=rnd(.298,.478)
 trim.grid(6,6,(u,v,i,j)=>{
 let pos=top(0,(k+.03+u*.951)/11)
 pos.y-=v*(H+.049*sin(u*PI));pos.x-=sign*(.027*cos(u*8.93)+.088*v)
 trim.add(pos,j===5?edge:tone(k%3===0?edge:color,.96+.098*sin(7*u)),u,v)
 })
 }
 // Individually nailed counter boards, a market apron and a low rear platform.
 const face=-1.391
 let skirt=b.surf('weft')
 for(let t=0;t<=14;t++){
 let w=2*depth/15,z=w*(t-7)
 b.box(at(-.874,h-.043,z),[1.136,.091,w-.005],tone(cedar,rnd(.79,1.13)),rot(0,.003*sin(t)),'panel')
 b.box(at(.484,.448,z),[1.501,.081,w-.007],tone(cedar,rnd(.61,.87)),undefined,'timber')
 for(let i of [face+.06,-.394])b.put('pole','bronze',at(i,h+.005,z),[.012,.009,.012],0x85653a)
 b.box(at(face,h*.48,z),[.068,h-.063,w-.008],tone(old,rnd(.75,1.22)),undefined,'panel')
 }
 for(let s of sides){
 b.box(at(-.888,.078,s*(depth-.289)),[1.111,.137,.09],cedar,undefined,'timber')
 for(let x of [-1.326,-.459,.129,1.021])b.box(at(x,x<0?.281:.201,s*(depth-.178)),[.113,x<0?.634:.425,.123],woodTone(s),undefined,'timber')
 for(let x of [.154,.913])b.box(at(x,.369,0),[.131,.108,2*depth],old,undefined,'timber')
 }
 function woodTone(s){return s>0?old:cedar}
 for(let y of [.083,h-.143])b.box(at(face-.033,y,0),[.081,.112,depth*2+.153],0x864329,undefined,'timber')
 for(let z of [-1,0,1]){
 skirt.grid(10,8,(u,v,i,k)=>{
 let x=-1.477-.013*cos(u*18.+z*.84)-.026*v
 let p=at(x,h+.021-v*.415,z*(depth*.607)+(u-.5)*.952)
 skirt.add(p,k===6||i===1||i===9?yellow:tone(k===7?red:color,.88+.14*sin(u*18.5)),u,v)
 })
 }
 b.box(at(-1.416,h+.014,0),[.136,.044,2*depth+.017],red,undefined,'panel')
 b.box(at(1.36,1.259,0),[.053,2.473,depth*2],tone(color,.72),undefined,'weft')
 for(let t of [.497,1.128,1.761,2.253])b.box(at(1.129,t,0),[.44,.082,depth*2],old,undefined,'timber')
 for(let k=-3;k<=3;k++)for(let y of [.548,1.178,1.817]){
 let z=k*.387
 if((k+idx+Math.round(y*6))%4===0)continue
 if(idx%3===0||idx===8||idx===11){
 for(let i=0;i<3;i++)b.put('disc','weft',at(1.09,y+.077+.139*i,z),[.067,.371,.067],tone(pigments[(i+k+8)%7],.94),rot(0,0,PI*.5))
 }else vessel(b,at(1.084,y,z),rnd(.183,.367),rnd(.102,.148),pick([0x75837d,0x966544,0x884730,0x918967,0x427172]))
 }
 for(let z of [-1,1]){
 let knot=top(.14,.5+z*.326)
 let pt=at(-1.653,1.812+rise+.126*z,1.389*z)
 pole(b,knot,pt,.013,cord,'rope')
 lamp(b,pt,z>0?.328:.401)
 }
 let signpost=at(-1.39,2.29,depth-.066)
 let board=at(-1.821,1.772,depth-.021)
 pole(b,signpost,A(signpost,-sign*.926,0,0),.044,old)
 for(let u of [-.134,.134])pole(b,A(board,u,.491),A(board,u,.517),.014,brass,'bronze')
 plaque(b,board,.386,.911,idx,-.493*sign,color)
 // Small merchants step up onto the rear serving deck from the open end.
 for(let i=0;i<2;i++){
 let a=at(.45,.075+.157*i,-depth-.419+i*.278)
 b.box(a,[.927,.149,.294],cedar,undefined,'panel')
 if(i)for(let side of sides)b.box(A(a,.339*side,-.155),[.121,.185,.188],old,undefined,'timber')
 }
 let task=at(.538,1.825,-.497)
 pole(b,A(task,0,.051),A(task,0,1.192),.014,cord,'rope')
 lamp(b,task,.247)
 // Props for the people serving from the platforms.
 pole(b,at(.748,.232,1.449),at(.743,.798,1.43),.077,old)
 b.put('disc','panel',at(.748,.808,1.42),[.243,.062,.243],cedar)
 showGoods(b,at,idx,h+.01,depth)
}

function showGoods(b,at,idx,h,depth){
 const hh=h+.154
 let tincture=idx===1||idx===2||idx===3||idx===12
 for(let k=-2;k<=2;k++){
 let z=k*(depth*.381)
 let q=at(-.936,h,z)
 if(tincture){
 // Ember honey in sealed vessels, mushroom powder and petal dew.
 let shade=[0,0x569e9c,0xd2832d,0x578c72,0x97846a][idx===12?4:idx]
 b.put('disc','panel',A(q,0,.023),[.255,.043,.256],old)
 for(let j=0;j<3;j++){
 let r=.083+.007*cos(k+4*j),H=rnd(.214,.326)
 let a=q.clone().add(circle(.139,j*tau/3,.046))
 let c=tone(shade,.876+.078*j)
 vessel(b,a,H,r,c)
 b.put('disc','timber',A(a,0,H+.013),[r*.536,.053,r*.536],cord)
 for(let y of [.327,.582,.873])b.put('disc','weft',A(a,0,H*y),[r*(y>.7?.73:1.035),.026,r*(y>.7?.73:1.035)],y===.873?red:yellow)
 if(idx===3||idx===12)for(let i=0;i<3;i++)b.orb(A(a,.034*sin(2*i),H+.049,.026*cos(i*2)),[.061,.009,.016],green,rot(.21,i*2,.15),'solid','blob')
 }
 if(k%2===0){
 if(idx===1)fungus(b,at(-.573,h,k*.42-.13),.404,true)
 else{
 vessel(b,at(-.546,h,k*.416),.296,.113,teal)
 flowers(b,at(-.546,h+.246,k*.416),.244,idx===2?0xfff6db:0xba8cff)
 }
 }
 }else if(idx===6||idx===11||idx===14||idx===8){
 if(idx===8||idx===11){
 for(let j=0;j<3+abs(k);j++){
 let a=A(q,0,.033+j*.057),r=rot(0,rnd(-.10,.10))
 b.box(a,[.641,.058,.396],0xdbc598,r,'weft')
 b.box(A(a,0,.025),[.665,.014,.403],pigments[(k*2+9)%7],r,'weft')
 for(let t of sides)b.box(A(a,t*.217,0),[.024,.079,.415],0xcc9c63,r,'weft')
 }
 }else for(let j=0;j<3;j++){
 let a=A(q,0,.087+j*.173),s=rot(0,.038,PI*.5)
 b.put('disc','weft',a,[.091,.711,.091],tone(pigments[(j+3*k+15)%7],1.08),s)
 b.put('pole','timber',a,[.037,.781,.037],cedar,s)
 }
 }else if(idx===4||idx===10){
 let c=pick([0xac755c,0x68979d,0xce784e,0x438779])
 vessel(b,q,.311+.099*sin(k),.169,c)
 for(let z of [-.13,.13]){
 let k=A(q,-.268*Math.sign(q.x-Origin.x),0,z)
 for(let i=0;i<3;i++){
 b.put('taper','ceramic',A(k,0,.082+i*.048),[.099,.109,.099],c,rot(PI))
 b.put('disc','ceramic',A(k,0,.14+i*.048),[.101,.012,.101],brass)
 }
 b.put('disc','solid',A(k,0,.242),[.089,.009,.089],0x352317)
 }
 }else if(idx===5){
 for(let j of sides){
 let a=A(q,j*.23,0,0),r=j>0?.27:.44
 b.put('disc','bronze',A(a,0,.043),[.171,.048,.171],brass)
 pole(b,a,A(a,0,.176),.038,old)
 lamp(b,A(a,0,.174+r*.5),r)
 }
 }else{
 let color=idx===7?[0xb73828,0xee9b41,0xd9b23e,0xa94721,0xd59b24][k+2]:idx===13?0x729346:[0x955232,0x834326,0x916835,0xcb6637,0xa84e45][k+2]
 basket(b,q,.268,0xb48049,.16)
 let scale=idx===9?.054:.075
 for(let j=0;j<20;j++){
 let r=.207*Math.sqrt(j/20),a=2.399*j
 let t=q.clone().add(circle(r,a,.321-.163*j/20))
 if(idx===13)b.orb(t,[.113,.044,.071],tone(color,rnd(.87,1.23)),rot(.932,a,.17),'solid','blob')
 else{
 b.orb(t,[scale,scale*.899,scale],tone(color,rnd(.77,1.13)),rot(.23,a),'ceramic','blob')
 if(idx===7&&j<14)b.orb(A(t,0,.067),[.047,.009,.021],green,rot(.36,a,.13),'leaf','blob')
 }
 }
 }
 }
}
function road(b){
 const rear=23.618,front=62.67,len=front-rear
 for(let s of sides){
 for(let i=0;i<9;i++){
 let z=rear+2.31+i*4.45,foot=P(s*.73,-3.482,z-1.32)
 pole(b,foot,P(s*7.21,-.49,z),.237,old)
 pole(b,foot,P(s*4.47,-.54,z),.198,0x6e3926)
 b.box(P(s*3.86,-.345,z),[8.45,.408,.313],0x7b432e,undefined,'timber')
 if(i%2===0)creeper(b,P(s*7.46,-.319,z+.12),rnd(3,9),1)
 }
 for(let x of [2.31,3.744,6,7.73])b.box(P(s*x,-.224,(rear+front)/2),[.218,.275,len+.298],old,undefined,'panel')
 for(let i=0;i<28;i++){
 let z=rear+len*i/27,y=.913+.064*sin(z*.2)
 let p=P(s*7.889,.043,z)
 staff(b,p,y,.087)
 if(i>0){
 let a=P(s*7.889,.043,z-len/27)
 for(let h of [.43,.887])pole(b,A(a,0,h),A(p,0,h),.048,cedar)
 }
 if(i%3===2)garden(b,A(p,-s*.274,0,0),.565,2.67)
 if(i%4===1)lamp(b,A(p,0,1.091),.273)
 }
 }
 // The planks are staggered over longitudinal joists. The centre runner
 // has a worn band of lighter wood polished by the long traffic of feet.
 for(let i=0;i<152;i++){
 let z=rear+len*(i+.5)/152
 let joint=i%2===0?.173:-.281
 for(let [a,d] of [[-8.05,-3.7],[-3.7,joint],[joint,3.782],[3.782,8.05]]){
 let p=P((a+d)*.5,-.061+rnd(-.006,.006),z)
 b.box(p,[d-a-.006,.157,len/152-.007],tone(abs(p.x-710)<2.31?0xad7549:0x925737,rnd(.672,1.04)),rot(.002,.001,rnd(-.005,.005)),'timber')
 for(let x of [a+.182,d-.181])b.put('pole','bronze',P(x,.017,z),[.016,.008,.016],0x7e5637)
 }
 }
 for(let s of sides){
 for(let j=0;j<7;j++){
 let z=26.69+j*5.316+hash(j,s+3)*.239
 let v=P(s*6.71,.049,z)
 let post=A(v,0,5.902+.191*sin(z))
 staff(b,v,post.y-v.y,.127)
 let edge=A(post,-s*.617,.017,0)
 pole(b,A(post,0,-1.12),edge,.066,red)
 pole(b,A(post,s*.148),A(edge,-s*.214),.071,cedar)
 if(s<0){
 let q=P(6.71,5.93+.191*sin(z),26.69+j*5.316+hash(j,4)*.239)
 stringOfLights(b,post,q,1.28+.203*sin(j),19,j+1)
 }
 if(j%2===1){
 let knot=A(post,-s*.456,-.189)
 let u=A(post,-s*.768,-2.842,.429)
 pole(b,knot,u,.043,cord,'rope')
 creeper(b,A(knot,0,-.246),1.777,1.173)
 }
 }
 }
}
export function marketLane(b){
 srand(21124)
 road(b)
 for(let s of sides)for(let j=0;j<7;j++){
 srand(79922+13*j+s*171)
 let z=26.69+j*5.316+hash(j,s+3)*.239
 let p=P(s*(4.137+.154*sin(j*2.398+s)),.019,z)
 bench(b,p,s,j)
 let v=A(p,s*1.421,.031,1.844)
 vessel(b,v,.587,.253,0x894831,true)
 garden(b,A(v,s*.471,.051,.236),.799,1.42)
 if(j%2===0){
 let m=A(p,s*.481,.046,-2.307)
 for(let k of sides)vessel(b,A(m,k*.279),k>0?.642:.482,.25,k>0?0x537974:clay)
 }
 }
}


