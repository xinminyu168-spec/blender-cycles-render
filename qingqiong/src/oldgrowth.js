import {V,up,circle,rot,PI,tau,sin,cos,ss,abs,min,max,rnd,srand,pick,mix,tone,blend,sweep,ns,hypot} from './mesh.js'
import {plume,sapling,broad,fern,flowers} from './leaf.js'
import {creeper,garden,vessel} from './dwell.js'
import {lamp} from './city.js'
const add=(p,x,y,z)=>p.clone().add(V(x,y,z))
const sides=[-1,1]
export const gardenDeck=(t,z=0,h=0)=>V(-5.269-12.211*t,12.218+.172*t+.057*sin(5.56*t)+h,41.558+9.668*ss(-.189,.749,t)+z)
// Curved water-stained rolls follow the measured bark relief. Terminate at
// reveals and stair wells; do not put a generic ivy wall across the doors.
export function scions(b,surface){
 srand(148225)
 let bark=[0x865335,0x956445,0x77432f,0x6b4b33,0x76533c]
 function roll(path,color,thick=1,s=22){
 let frames=sweep(b,path.map(([x,y,z,r])=>[x,y,z,r*thick]),color,'bark',10,s,{ridge:.233,tile:1.98})
 for(let j=0;j<3;j++){
 let l=[]
 for(let k=0;k<frames.length;k++){
 let t=k/s,q=frames[k],a=j*2.094+t*4.9+.306*sin(t*13.74+j)
 let p=q.p.clone().addScaledVector(q.u,.98*q.r*cos(a)).addScaledVector(q.v,.97*q.r*sin(a))
 l.push([...p,q.r*(.106+.068*sin(t*8.57+j*1.73))])
 }
 sweep(b,l,tone(color,rnd(.75,1.159)),'bark',5,s,{ridge:.165,tile:1.2})
 }
 return frames
 }
 function skirt(s,seq,j,scale){
 let path=[]
 for(let [x,y,d,r] of seq){
 let xx=x+.14*cos(.744*y+j*2.41)+j*scale
 let q=surface(xx*s,y+.05*sin(xx*2.1))
 if(!isFinite(q.z)||q.z<1)continue
 path.push([q.x,q.y,q.z+d,r*rnd(.782,1.31)])
 }
 if(path.length>=3)roll(path,pick(bark),rnd(.69,1.071))
 }
 for(let s of sides){
 for(let j=0;j<4;j++){
 // Each lateral arch bends around the entrance and ends under a projecting shoulder.
 skirt(s,[[4.97,20.14,-.412,.219],[5.61,19.32,-.16,.31],[5.74,17.98,-.31,.56],[6.19,16.5,-.28,.641],[6.717,15.36,-.19,.483],[7.149,14.103,-.22,.397],[7.88,13.236,-.52,.36]],j,.392)
 skirt(s,[[4.9,13.2,-.642,.213],[5.46,12.44,-.23,.428],[6.33,11.21,-.31,.623],[6.415,10.196,-.14,.38],[7.92,9.482,-.58,.24]],j,.241)
 }
 for(let j=0;j<(s<0?4:5);j++){
 // The diameter follows the available space. The root disappears into the
 // wood at both ends, even if a neighbour branch pushes the bark outward.
 let path=[],start=1.67+.718*j+rnd(-.32,.32),end=6.29+j*.907+rnd(-.35,.37)
 let delta=rnd(0,tau),size=rnd(.178,.481)
 for(let k=0;k<=34;k++){
 let t=k/34
 let y=mix(23.22,17.812,t),x=s*(mix(start,end,ss(0,.913,t))+.31*sin(t*11.6+delta)+.34*sin(t*7.13+delta*.54))
 let q=surface(x,y)
 let r=size*(.58+.619*sin(t*PI)+.224*cos(9.38*t+delta))
 q.z+=r*(.21+.22*cos(9.64*t)-1.91*(ss(.802,.99,t)+ss(.178,.03,t)))
 path.push([...q,r])
 }
 roll(path,pick(bark),.834,46)
 }
 for(let j=0;j<8;j++){
 let h=j*.302
 let r=rnd(.25,.751)
 const start=V(s*(4.471+j*1.172),6.542,51.12-.352*j)
 const end=V(s*(6.796+j*2.301),-1.9,64.604-1.116*j)
 const mid=start.clone().lerp(end,.46).add(V(s*(3.391-j*.69),1.18*cos(j*.912),rnd(1.331,3.16)))
 let path=[[...start,.144],[...add(start,.376*s,-.745,2.687),.618*r],[...mid,r],[...add(end,s*(-1.2+.446*j),2.166,-1.091),.738*r],[...end,.303*r]]
 roll(path,pick(bark),1,21)
 }
 // A bank of broad-leaved epiphytes takes hold in the fork below the passage.
 for(let j=0;j<55;j++){
 let x=s*rnd(5.027,11.12),y=rnd(19.43,22.49)
 if(y>21.83&&abs(x)>7.561)continue
 let p=surface(x,y)
 if(p.z<17.71||p.z>39)continue
 let r=rnd(.273,.727)
 let t=add(p,0,.117,.111)
 b.put('stone'+j%4,'ivy',t,[r,.47*r,r*.51],0x849340,rot(.241,.49,rnd(-.38,.38)))
 if(j%2)plume(b,add(t,0,.603*r,.41*r),r*1.77,r*1.38,pick([0xb2be58,0x638433,0x989d49,0x779945]),0)
 else if(j%7)fern(b,add(t,0,.437*r,.359*r),r*1.784,5)
 }
 // Mossy toes of roots break up the long verges of the lower flight.
 for(let j=0;j<227;j++){
 let x=s*rnd(2.751,20.626),y=rnd(-2.53,6.108)
 if(abs(x)<6.06&&y<2.932&&y>1.966)continue
 let Q=surface(x,y)
 if(Q.z<24||!isFinite(Q.z))continue
 let r=rnd(.24,.985)*(abs(x)<4?.47:1.)
 let v=add(Q,0,.06,r*.112)
 b.put('stone'+j%4,'ivy',v,[r*1.07,.41*r,r*.842],tone(0x889041,rnd(.531,1.071)),rot(-.149,rnd(0,2.99),.124*sin(y)))
 if(j%3===0)broad(b,add(v,0,.271*r,.54*r),r*rnd(.794,1.238),1,6)
 else if(j%3===2)plume(b,add(v,0,r*.471,.477*r),r*1.647,r*.981,0x6e963c,0)
 if(j%17===0&&abs(x)>5.52)creeper(b,v,1.276*r,.854)
 }
 }
 // The western terrace carries a small shade garden, with a free edge
 // over the lower root and an old drain feeding its tumbling vines.
 const pos=gardenDeck
 function pole(a,v,r=.069,c=0x795135,m='timber'){b.bar(a,v,r,c,m,'pole')}
 let prev=null
 for(let j=0;j<=47;j++){
 let t=j/47,p=pos(t)
 let a=pos(t,-3.824,-.218)
 let hue=tone(0x9b7251,rnd(.724,.978))
 b.box(pos(t,-1.981,-.08),[.2583,.161,4.157],hue,rot(.005,.0,.034),'panel')
 if(j%6===0||j===47){
 let foot=pos(t,-3.417,-2.927)
 pole(foot,pos(t,.03,-.24),.136)
 pole(a,foot,.114)
 pole(a,pos(t,.03,-.219),.126)
 pole(pos(t,.065,-.797),pos(t,.019,.864),.063)
 if(prev!==null){
 for(let h of [-.148,-.333,.41,.739])pole(pos(prev,.033,h),pos(t,.033,h),h<0?.073:.043)
 }
 prev=t
 }
 let v=pos(t,.047,.014)
 if(j%4===0)garden(b,v,1.121,rnd(.621,2.949))
 if(j>13&&j<37){
 let r=rnd(.26,.67)
 b.orb(add(v,0,-.026,.07),[.4,.263,.291],0x829045,undefined,'ivy','blob')
 creeper(b,v,rnd(.634,2.802),rnd(.619,1.146),0x9bb446,true)
 }
 if(j%3===0&&j<21&&j>6){
 let c=pos(t,-3.31,.013)
 vessel(b,c,.433,.311,pick([0x70482f,0x557a68,0x845d32]),true)
 let pt=add(c,0,.412,0)
 fern(b,pt,rnd(.64,1.031),8)
 flowers(b,pt,.692,0xd19953)
 }
 }
 for(let j=0;j<16;j++){
 let p=pos(rnd(.436,1),rnd(-3.751,-2.83),-.227)
 sapling(b,p,rnd(1.59,5.243),pick([0x81a740,0x607c2f,0x9caa43,0xabb94b]),j%3===0?1:0)
 }
 for(let j=0;j<7;j++){
 let t=j/6
 let x=pos(t,-3.983,-.27)
 let p=pos(t,-1.736,-1.276)
 let end=surface(x.x,p.y)
 if(end.z<2.)continue
 pole(end,p,.154)
 pole(x,pos(t,.094,-.24),.157)
 pole(p,pos(t,.094,-.224),.154)
 }
 for(let [t,h] of [[.146,2.18],[.537,1.93],[.779,1.527]]){
 let v=pos(t,-.421),q=add(v,.08,h,.107)
 pole(v,q,.041)
 let r=add(q,0,0,.65)
 pole(add(v,0,h-.091,0),r,.041)
 pole(r,add(r,0,-.36,0),.021)
 lamp(b,add(r,0,-.39,0),.29)
 let cloth=b.surf('silk')
 cloth.grid(5,6,(u,s)=>cloth.add(add(q,.46*u,-.102-.698*s,.074*sin(u*8.27)),t>.32?0x387572:0xb34725,u,s))
 }
 // The last bay widens into a wash and drying station. Its sill and
 // paired triangular braces bear against the end of the high root.
 const end=(w,h,z)=>add(pos(1,z,h),-w,0,0)
 for(let j=0;j<6;j++)b.box(end(.246+j*.247,-.084,-1.98),[.243,.174,4.17],tone(0x835339,rnd(.8,1.1)),rot(.008,0,.003),'panel')
 for(let z of [.023,-1.261,-2.57,-3.91]){
 pole(end(1.583,-.477,z),end(1.583,.972,z),.083)
 pole(end(-.68,-.216,z),end(1.731,-.196,z),.117)
 pole(end(-.68,-1.258,z),end(1.472,-.218,z),.128)
 for(let h of [.482,.888,-.237]){
 if(z>.0)pole(end(0,h,z),end(1.583,h,z),.052)
 if(z> -3.61)pole(end(1.583,h,z),end(1.583,h,z-1.34),.049)
 }
 for(let h of [.031,.077,.124])b.orb(end(1.583,h,z),[.095,.027,.095],0x887054,undefined,'rope')
 }
 for(let z of [-.503,-2.299]){
 for(let w of [.618,1.298])pole(end(w,0,z),end(w,.686,z),.055)
 pole(end(.49,.668,z),end(1.439,.668,z),.05)
 }
 for(let j=0;j<4;j++)b.box(end(.58+j*.224,.762,-1.482),[.222,.113,2.461],tone(0xa1714f,rnd(.8,1.1)),rot(0,0,.007),'panel')
 for(let [z,w] of [[-.692,.952],[-1.304,.861],[-2.012,1.029]]){
 let p=end(w,.819,z)
 b.orb(add(p,0,.048,0),[.264,.052,.264],0x714529,undefined,'weft','disc')
 b.orb(add(p,0,.079,0),[.251,.047,.251],0xbe966a,undefined,'weft','disc')
 for(let i=0;i<39;i++){
 let u=p.clone().add(circle(rnd(.006,.199),i*2.36,rnd(.128,.146)))
 b.orb(u,[.022,.013,.053],pick(z>-.8?[0xac5239,0xdd6e3c]:z>-1.5?[0x98ae56,0x657234]:[0xdd9751,0xedbf77]),rot(.16,rnd(0,6.28),0),'solid','pebble')
 }
 }
 for(let i=0;i<51;i++){
 let t=rnd(.24,.991), p=pos(t,-rnd(3.21,3.98),.016)
 b.orb(p,[.46,.241,.641],tone(0x829343,rnd(.69,1.112)),rot(.172,.678,rnd(-.11,.11)),'ivy','blob')
 if(i%2)fern(b,add(p,0,.15,0),rnd(.484,1.272),5)
 }
}
