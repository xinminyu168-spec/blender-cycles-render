import {V,T,up,circle,rot,PI,tau,abs,sin,cos,ss,max,min,mix,rnd,pick,clamp,tone,blend,sweep,cable,srand,ns,floor,ceil} from './mesh.js'
import {lamp,crest} from './city.js'
import {garden,creeper,vessel,banner,oldRoof} from './dwell.js'
import {plume,sapling,fern,flowers,broad} from './leaf.js'
const sides=[-1,1],dark=0x442e26,red=0x8c422f,oxide=0x9b5436,old=0x9a744a,metal=0xc7934e
const add=(p,x,y,z)=>V(x,y,z).add(p)
const stick=(b,a,q,w=.051,c=old,m='timber')=>b.bar(a,q,w,c,m,'pole')
const rail=(b,path,c=old,m='timber',n=8,k=(path.length-1)*2)=>sweep(b,path,c,m,n,k,{ridge:.035,tile:.85})
const peg=(b,p,r=.042)=>b.orb(p,[r,r,r*.69],0xc39657,undefined,'bronze','blob')
const panel=(b,p,x,h,d,c=dark,m='panel',r=0)=>b.box(p,[x,h,d],c,rot(0,0,r),m)
function roundel(b,p,r,c,m,dep=.086){
 b.put('disc',m,p,[r,dep,r],c,rot(PI/2))
}
// Translucent oiled paper and an independent radial lattice in a round reveal.
function tracery(b,p,r,hot=true){
 const q=(x,y,d)=>add(p,x*r,y*r,d*r)
 roundel(b,q(0,0,0),r*1.184,0x77422a,'timber',.183)
 roundel(b,q(0,0,.127),r*1.05,0xb88246,'bronze')
 roundel(b,q(0,0,.226),r*.957,hot?0xffb45f:0x5c251d,hot?'paper':'weft')
 for(let a of [.343,.85,1.078]){
 let path=[]
 for(let j=0;j<=32;j++)path.push([...q(a*cos(j*tau/32),a*sin(j*tau/32),.327),a===.85?.033:.022])
 rail(b,path,0x834725,a===1.078?'bronze':'timber',5,32)
 }
 for(let k=0;k<12;k++){
 let a=tau*k/12
 let chain=[[.18,0],[.39,.152],[.69,.193],[.846,0],[.69,-.193],[.39,-.152],[.18,0]].map(([R,t])=>[...q(cos(a+t)*R,sin(a+t)*R,.314),.017])
 rail(b,chain,0x603323,'timber',4,9)
 stick(b,q(.81*cos(a),.81*sin(a),.313),q(1.08*cos(a),1.08*sin(a),.316),.022,0x644027)
 peg(b,q(cos(a)*1.075,sin(a)*1.075,.344),.031)
 }
 roundel(b,q(0,0,.391),r*.162,0xb67a3a,'bronze')
 if(hot)b.glow(q(0,0,.419),r*4.31,0xff7818,.732)
}
function door(b,p,w,h,grade=0){
 const pt=(x,y,z)=>add(p,x,y,z)
 const dt=.28
 let strip=b.surf('panel')
 for(let side of [-1,1]){
 strip.grid(28,1,(u,t)=>{
 let a=u*PI
 let x=cos(a)*w,y=h-w*.93+sin(a)*w*.93
 strip.add(pt(x,mix(y,3.17,t),dt*.5*side),red,x,mix(y,3.17,t))},side>0)
 }
 let path=(offset,d,r)=>{
 let k=w+offset,P=[[k,0],[k,.66],[k,h-.93*w]]
 for(let j=1;j<=23;j++){
 let a=j*PI/23
 P.push([k*cos(a),h-.93*w+k*.93*sin(a)])
 }
 P.push([-k,.66],[-k,0])
 return P.map(([x,y])=>[...pt(x,y,d),r])
 }
 for(let i=0;i<4;i++){
 let [a,d,r,c]=[[.012,.013,.132,red],[.025,.156,.051,metal],[.213,.13,.104,0x75422a],[.347,.16,.041,old]][i]
 rail(b,path(a,d,r),c,i===1?'bronze':'timber',9,34)
 }
 for(let s of sides){
 let x=s*(w+.203)
 for(let q of [.121,.266,h-.69]){
 panel(b,pt(x,q,.09),.364,.111,.436,0x935731,'timber')
 panel(b,pt(x,q+.049,.099),.392,.035,.43,metal,'bronze')
 }
 for(let j=0;j<8;j++)peg(b,pt(x,.429+j*.141,.26),.021)
 // Raked flap on the inner edge, left open into the timber reveal.
 let hinge=pt(s*(w+.104),.07,-.13)
 let leaf=(a,t,d)=>add(hinge,s*(a*.198+d*.98),t,-.98*a+.198*d)
 let yaw=Math.atan2(.98,.198*s)
 b.box(leaf(.473,1.089,0),[.933,2.157,.105],0x76351f,rot(0,yaw),'panel')
 for(let y of [.177,1.058,1.897]){
 for(let d of [-.063,.063])stick(b,leaf(.051,y,d),leaf(.894,y,d),.052,0x9e5a31)
 for(let a of [.107,.286,.55,.821])peg(b,leaf(a,y,-.104),.041)
 }
 }
 b.box(pt(0,.079,0),[w*2,.091,.37],0xc29561,undefined,'timber')
 if(grade===0){
 let q=pt(0,h-.182,.128)
 stick(b,q,pt(0,h+.162,.099),.022,metal,'bronze')
 lamp(b,q,.244)
 }
}
export function facade(b,l,i){
 const {y,z,w,door:D}=l
 const q=(x,h,d=0)=>V(x,y+h,z+d)
 const high=i===3,lower=i===0
 let H=lower?2.438:high?2.735:2.296
 door(b,q(0,0,0),D,H,i)
 for(let s of sides){
 let W=w+.212,span=W-D
 // A deep jamb returns into the opening. Cut ends disappear in the living wood.
 panel(b,q(s*(D+span*.5),1.571,-.111),span,3.146,.365,high?0x893323:0x5e3827)
 for(let j=0;j<ceil(span/.239);j++){
 let dx=(j+.5)*span/ceil(span/.239)
 panel(b,q(s*(D+dx),1.578,.074),span/ceil(span/.239)-.008,3.15,.048,tone(high?0xac4133:0x7f4733,rnd(.64,1.04)))
 }
 for(let x of [D+.245,lower?3.244:w*.71,w-.103]){
 stick(b,q(s*x,.035,.188),q(s*x,3.131,.188),.134,0x75372b)
 for(let [h,r] of [[.156,.186],[.293,.149],[2.36,.15],[2.49,.19],[2.641,.213],[2.81,.236]]){
 b.put('disc',h===.293||h===2.36?'bronze':'timber',q(s*x,h,.18),[r,.106,r],h===.293||h===2.36?metal:0xa25d38)
 }
 for(let j=0;j<3;j++){
 let W=.557+j*.267
 panel(b,q(s*x,2.692+.132*j,.253+j*.126),W,.143,.493,red,'timber')
 peg(b,q(s*x,2.702+.132*j,.496+j*.126))
 }
 }
 for(let k of [0,1,2]){
 let x=s*(D+span*.5)
 panel(b,q(x,[.347,2.218,2.778][k],.144),span,.112,.17,0x5e311e,'timber')
 panel(b,q(x,[.418,2.303,2.827][k],.212),span,.043,.09,0xb97d4e,'bronze')
 }
 if(lower){
 let p=q(s*2.146,1.235,.193)
 for(let r of [1.49,2.827])panel(b,q(s*r,1.267,.154),.081,1.569,.144,0x73402e,'timber')
 tracery(b,p,.547)
 panel(b,add(p,0,-.686,0),1.47,.124,.499,old,'timber')
 let a=q(s*4.023,1.129,.183)
 panel(b,a,1.112,1.43,.106,0x372623,'weft')
 for(let j=0;j<10;j++)panel(b,add(a,(j-4.5)*.098,0,.097),.031,1.445,.073,0x533726,'timber')
 // Swept cheeks grow up from the ends of the wall into the posts.
 for(let j=0;j<4;j++){
 let path=[[3.46,.107],[4.41,.28],[5.22,.453],[5.55,1.04],[5.31,1.49],[4.422,1.88],[3.63,2.467],[3.466,2.97]].map(([x,h],k)=>[...q(s*(x+j*.131),h+j*.045,.396+.12*cos(k*1.97)+.128*sin(.43*k+j)),j===0?.134:j===2?.033:.066])
 rail(b,path,j===2?metal:0x6a3624,j===2?'bronze':'timber',7,19)
 }
 tracery(b,q(s*4.971,1.012,.464),.31,false)
 }else{
 // A bank of separate shaded panes catches light from occupied rooms.
 let x0=D+.583,dx=(w-.587-x0)/(high?5:3)
 for(let j=0;j<(high?5:3);j++){
 let x=s*(x0+dx*(j+.5)),tone=high?pick([0xc85733,0xaa3526,0xc66532,0x993e2b]):0x7a432e
 panel(b,q(x,1.397,.201),dx-.112,1.395,.042,tone,high?'paper':'weft')
 for(let a of [-.444,-.171,.18,.445])panel(b,q(x+dx*a,1.397,.25),.04,1.618,.085,0x592922,'timber')
 for(let h of [.657,.852,1.741,2.07])panel(b,q(x,h,.261),dx+.048,.067,.121,0x834327,'timber')
 if(high||j%2===1)for(let k of [-1,1])panel(b,q(x+.109*k,1.328,.281),.047,.739,.041,0x713a27,'timber',.409*k)
 if(high&&j%2===0)lamp(b,q(x,1.874,.521),.359)
 }
 }
 // Milled roots on both sides of the door merge into old branch knees.
 for(let j=0;j<3;j++){
 let col=j===1?0x805534:0x967356
 let x0=w+s*.062+j*.114
 let path=[[x0-.38,0,.11,.303],[x0+.41,.38,.49,.344],[x0+.53,1.54,.428,.23],[x0+.217,2.517,.437,.252],[x0-.664,3.15,.658,.224],[x0-1.19,3.38,-.18,.053]].map(([x,h,d,r],k)=>[...q(s*x,h,d+.194*sin(j*1.137+k)),r*(1-.31*j)])
 rail(b,path,col,'bark',7,20)
 }
 }
 panel(b,q(0,2.951,.117),w*2+.38,.232,.418,0x672e22,'timber')
 for(let s of sides){
 let path=[[.01,3.257],[.32,3.08],[.73,2.812],[1.088,2.678],[1.727,2.764],[w,2.822]]
 for(let j=0;j<3;j++)rail(b,path.map(([x,h])=>[...q(s*x,h-j*.123,.439),j===0?.067:.033]),j===1?metal:red,j===1?'bronze':'timber',6,17)
 }
}
// Each lintel follows a measured silhouette. The roof, soffit, gable
// infill and projecting flashings use the same two-variable surface.
function eave(b,l,i){
 let R=l.over
 const [front,base,bow,rise,depth,fin,green]=[
 [53.18,3.168,1.276,2.948,7.919,.396,0x5b4b3e],
 [43.49,2.744,1.137,1.26,4.27,.381,0x534530],
 [39.71,2.313,1.029,2.1,6.42,.347,0x464434],
 [27.87,3.143,6.01,3.18,6.32,-.449,0x576151]
 ][i]
 const lower=i===0,high=i===3
 const at=(u,t=0)=>{
 let k=abs(u),f=k**3.76
 let peak=(i===0?.926*Math.exp(-k*k*41):i===1?.163*Math.exp(-k*k*7.6):i===2?.935*Math.exp(-k*k*6.91):1.96*Math.exp(-k*k*6.91))
 let corner=fin*f**1.53
 let load=(i===0?.363:i===2?.938:.76)*Math.exp(-k*k*(i===0?9:6.53))*sin(t*PI*.77)*t**1.27
 let y=l.y+base+peak*(1.-t*(i===0?.859:.45))+corner+rise*t**1.717+load+.036*cos(6.94*u+.77*t)-.085*sin(PI*k)
 let x=R*u*(1.-(i===0?.827*t**.84:i===2?.741*t:.247*t))
 let z=front-bow*(.67*k*k+.33*f)-depth*t+.143*(1.-k)*cos(4.52*t)
 return V(x,y,z)
 }
 let n=2*ceil(R/.196),rows=26
 for(let layer of [0,1]){
 let surf=b.surf(layer?'timber':'tile')
 surf.grid(n,rows,(t,h,j,k)=>{
 let p=at(2*t-1,h)
 let wear=.94+.139*ns(p.x*1.92,p.y*1.53+p.z*.87)+.031*cos(j*4.184)
 let c=layer?0x70412a:green
 p.y-=layer*.186
 surf.add(p,tone(c,wear),p.x*.429,(p.z-p.y*.59)*.454)
 },layer)
 }
 // Continuous courses and individual concave cover tiles.
 for(let j=0;j<=n;j++){
 let x=2*j/n-1,P=at(x)
 let col=tone(green,rnd(.828,1.228))
 if(j%2===0){
 let path=[]
 for(let k=0;k<=10;k++){
 let p=at(x,k/10)
 path.push([p.x,p.y+.05,p.z,.051])
 }
 rail(b,path,col,'tile',5,11)
 }
 let q=add(P,0,.04,.026)
 let w=add(at(x,.119),0,.06,.019)
 stick(b,w,q,.061,col,'tile')
 roundel(b,q,.068,j%5===0?0xa07943:0x7e724e,'bronze',.044)
 if(j%2===0)peg(b,add(q,0,0,.041),.023)
 if(j%3===0){
 let end=add(P,0,-.285,-.068)
 let beam=add(at(x,.523),0,-.337,0)
 stick(b,end,beam,.09,0x814326)
 peg(b,end,.082)
 }
 if(j%2&&rnd()<(lower?.642:high?.319:.49)){
 let v=at(x,rnd(0,.28))
 let m=rnd(.27,.657)
 b.orb(v,[.57*m,.23*m,.41*m],0x839546,rot(0,2.399*j,.121),'ivy','blob')
 if(rnd()<.48)garden(b,add(v,0,.069,0),m,0)
 if(i===1||rnd()<.38)b.put('small','grass',add(v,0,.086,0),m*.817,0x8fb146,rot(0,1.39*j))
 }
 }
 let A=at(0)
 if(lower||i===2){
 let ridge=[]
 for(let j=0;j<=24;j++){
 let p=at(0,j/24)
 ridge.push([p.x,p.y+.149,p.z,.117+.038*sin(j*.47)])
 }
 rail(b,ridge,0x755033,'timber',8,36)
 for(let s of sides){
 for(let j=0;j<3;j++){
 let path=[]
 for(let k=0;k<=18;k++){
 let t=k/18,u=s*(.84-.76*t+j*.049)
 let v=at(u,t*.91)
 path.push([v.x,v.y-.038+j*.076,v.z+.047,.112+.041*cos(6.44*t+j)])
 if(k%3===1&&j===0)garden(b,v,rnd(.421,.74),0)
 }
 rail(b,path,j===1?0x96724a:0x80502c,j===1?'bronze':'bark',7,26)
 }
 let soffit=b.surf('panel')
 soffit.grid(24,3,(u,t)=>{
 let p=at(s,u)
 let w=mix(p.x,s*(l.w-.13),.937*t)
 let y=mix(p.y-.109,l.y+2.86-.37*sin(u*3.14),t)
 soffit.add(V(w,y,mix(p.z,l.z-.011,ss(-.12,.33,u)*.2*t)),0x623821,w*.87,y*.821)
 },s<0)
 }
 }
  for(let [dh,dz,w,c,m] of [[-.112,.027,.128,red,'timber'],[-.208,.094,.04,metal,'bronze'],[-.32,-.151,.092,0x5a2b20,'timber'],[.036,-.16,.052,0xb99e62,'bronze']]){
 let path=[]
 for(let j=0;j<=48;j++){
 let q=at(j/24-1)
 path.push([q.x,q.y+dh,q.z+dz,w])
 }
 rail(b,path,c,m,8,76)
 }
 // Panel the pediment, leaving the arcade open below.
 let g=b.surf('panel')
 g.grid(72,3,(u,t)=>{
 let k=u*2-1,p=at(k)
 let y=mix(l.y+(high?2.522:i===2?2.017:2.392)+.136*k*k,p.y-.113,t)
 g.add(V(p.x,y,p.z-.269),tone(high?0xa3512e:0x683322,.916+.078*cos(68*u)),p.x*.74,y)
 })
 for(let s of sides){
 let end=at(s)
 let x=s*(R-.93)
 for(let a of [.077,.193]){
 let path=[]
 for(let i=12;i>=0;i--){
 let v=at(s,i/12)
 path.push([v.x,v.y+a,v.z,.105])
 }
 path.push([end.x+s*.229,end.y+.223,end.z+.044,.096],[end.x+s*.411,end.y+(high?.076:.45),end.z+.175,.019])
 rail(b,path,a>.1?0xaf8551:dark,a>.1?'bronze':'timber',7,23)
 }
 // Joints are tied back to the upper edge of each wall.
 for(let k=0;k<3;k++){
 let p=at(s*(k===2?.428:k===1?.742:.912))
 let foot=V(p.x,l.y+2.039,min(l.z+.144,p.z-.36))
 let j=add(p,0,-.324,-.113)
 let middle=j.clone().lerp(foot,.46);middle.y-=.19
 rail(b,[[...foot,.138],[...middle,.145],[...j,.083]],red,'timber',8,9)
 if(k!==2||high){
 let a=V(p.x,l.y+.029,min(l.veranda-.132,p.z-.612))
 if(high)a.z=min(a.z,27.74-6.169*(.64*(a.x/11.84)**2+.36*(a.x/11.84)**4)-.337)
 if(i===2)a.z-=.94
 if(lower)a.z-=.267
 if(i===1)a.z-=.71
 let head=V(a.x,p.y-.32,a.z)
 stick(b,a,head,high?.13:.091,red)
 for(let h of [.143,.292,head.y-l.y-.27,head.y-l.y-.14])b.put('disc','bronze',add(a,0,h,0),[.147,.066,.147],old)
 }
 }
 let q=add(end,-.334*s,-.656,-.038)
 stick(b,q,add(q,0,.656,0),.016,metal,'bronze')
 lamp(b,q,i===0?.3:.338)
 if(lower||i===2||high){
 let a=at(s*(high?.493:.761)),p=add(a,0,high?-.979:-.91,-.071)
 stick(b,a,p,.019,old,'bronze');lamp(b,p,high?.49:.326)
 }
 if(high||lower){
 // The ridgeline rolls toward the protective central emblem.
 for(let j=0;j<4;j++){
 let pts=[]
 for(let k=0;k<=14;k++){
 let t=k/14,m=at(s*(high?.713:.551)*t)
 let y=m.y-.137-.125*j-(high?.452:.096)*sin(t*PI*1.31)
 pts.push([m.x,y,m.z+.065+.068*cos(j*2.871),.069+(.102-.02*j)*sin(t*PI)])
 }
 rail(b,pts,j===1?metal:j===2?0xb0482d:0x6e3225,j===1?'bronze':'timber',7,25)
 }
 }
 if(high){
 // Faded crimson streamers anchored to a curved wooden rail.
 let cloth=b.surf('silk')
 for(let k=0;k<9;k++){
 let p=at(s*(.229+.059*k))
 let top=l.y+2.542,low=rnd(1.734,2.197),z=p.z-.266
 let x=p.x
 let w=k%4===3?.469:.31
 cloth.grid(5,7,(u,t)=>cloth.add(V(x+w*(u-.5),mix(top,l.y+low,t)-.031*sin(u*5.07),z+.067*sin(9.41*u+1.71*t)),k%3===1?0xe4a782:0xb33737,u,t))
 stick(b,V(x-.33,top,z),V(x+.33,top,z),.043,old)
 }
 }
 }
 // Ridge beasts replaced with the tree's branching bud motif.
 for(let s of sides){
 let path=[[0,.016],[.109,.337],[.273,.437],[.359,.307],[.246,.174],[.09,.318],[.193,.518],[.491,.634],[.829,.582]]
 rail(b,path.map(([x,y],j)=>[A.x+x*s,A.y+y,A.z-.187-.27*j,.059+.031*sin(j*.499)]),0x946343,'bronze',6,24)
 }
 if(high){
 const c=V(0,l.y+2.459,27.847)
 crest(b,0,c.y,c.z,1.115)
 for(let s of sides){
 let m=V(s*1.27,l.y+.078,27.169)
 stick(b,m,add(m,0,3.64,0),.166,0x894022)
 let qs=[[.06,-1.311],[1.108,-.914],[1.525,.146],[1.76,1.031],[2.812,1.595],[3.604,1.462]]
 for(let j=0;j<3;j++)rail(b,qs.map(([x,y],k)=>[c.x+s*(x+.057*j),c.y+y+.065*j,c.z-.14*k+.103+j*.134,.138-.027*j]),[0x813927,0xb37b46,0x683120][j],j===1?'bronze':'timber',7,19)
 let v=V(s*3.62,l.y+2.096,26.998)
 lamp(b,v,.407)
 }
 }
}
function spire(b,point){
 // A tall pointed hollow is let into the face above the red gallery. Its
 // silhouette tapers with the twin leaders rather than forming another tower.
 const at=(k,t)=>{
 let y=27.789+t*13.492
 let r=.063+5.114*(1-t)**1.736
 let x=k*r
 let z=26.67-10.325*t-2.66*t*(1.-t)-.81*k*k*(1-t)
 let v=point(x,y)
 z=max(z-.414,min(z+.332,v.z+.099))
 return V(x,y,z+.231*(1-abs(k)))
 }
 for(let j=0;j<2;j++){
 let surf=b.surf(j?'weft':'panel')
 surf.grid(24,39,(u,t)=>{
 let p=at((u*2-1)*(j?.748:1),t*(j?.91:1))
 p.z+=j*.111
 let col=j?0x471c22:0x362823
 surf.add(p,tone(col,.699+.231*cos(21.873*u)),p.x*.68,p.y*.456)
 })
 }
 let center=at(0,.387)
 roundel(b,add(center,0,0,.732),1.08,0x734e33,'bronze',.81)
 roundel(b,add(center,0,0,1.169),.917,0x631e23,'weft',.19)
 for(let s of sides){
 for(let j=0;j<6;j++){
 let path=[]
 for(let i=0;i<=32;i++){
 let t=i/32,angle=1.21-.109*j
 let p=at(s*angle,t)
 let w=[.317,.105,.093,.135,.043,.081][j]
 path.push([p.x,p.y,p.z+.122+.08*sin(t*16.7+j),w*(1-.712*t)])
 }
 rail(b,path,[0x895a3c,0xb88043,0x5e5e3a,0x684331,0xc99657,0x782a22][j],j===0?'bark':j%3===1?'bronze':'timber',j===0?10:7,49)
 }
 for(let j=0;j<3;j++){
 let pts=[]
 for(let t of [0,.17,.32,.64,.89,1]){
 let p=at(s,.176+j*.093+.121*t)
 p.x+=s*t*(1.382+.86*j)
 p.z+=.177*cos(5.086*t)-.591*t
 pts.push([...p,.106*(1.21-t)])
 }
 rail(b,pts,0x9b7643,'bronze',7,16)
 let a=V(...pts[3]),d=V(...pts[5])
 let m=a.clone().lerp(d,.61);m.y+=.34
 rail(b,[[...a,.061],[...m,.183],[...d,.013]],0x96876a,'bronze',7,12)
 }
 for(let i=0;i<4;i++){
 let path=[]
 for(let [x,t] of [[0,0],[.242,.021],[.36,.047],[.11,.064],[0,.082]]){
 let p=at(0,.438+i*.066+t)
 path.push([s*x,p.y,p.z+.28,.052])
 }
 rail(b,path,0xc69457,'bronze',6,9)
 }
 for(let a of [.11,.47,.714]){
 let p=at(0,a)
 b.orb(add(p,0,0,.194),[.159,.266,.147],0xa07538,undefined,'bronze')
 }
 }
 lamp(b,add(at(0,.841),0,0,.266),.384)
}
export function canopies(b,levels,point){
 srand(739413)
 for(let [i,l] of levels.entries())eave(b,l,i)
 spire(b,point)
}
// A small, lopsided east lodge and the approach to the west garden.
export function sideShrine(b,point,guard,flight){
 srand(486403)
 const x=10.97,y=10.54,z=43.94,q=(a,h,d=0)=>V(x+a,y+h,z+d)
 const pt=q(0,0,0)
 for(let j=0;j<31;j++){
 let x=-2.84+j*.221
 let left=x<-1.89||x>1.79
 let lo=left?-.776:-4.72,hi=x>1.57?1.208:2.17-.056*x*x
 panel(b,q(x,-.047,(hi+lo)*.5),.214,.146,hi-lo,old,'panel')
 }
 for(let j=-3;j<=4;j++){
 let a=q(j,-.22,1.73),c=q(j*.96,-1.411,-.61)
 stick(b,a,c,.143,0x734a33)
 stick(b,a,q(j,-.22,-.67),.112,old)
 if(j<2){
 let v=add(a,.232,.238,.157)
 garden(b,v,rnd(.633,.91),rnd(1.2,3.84))
 }
 }
 flight(b,V(13.414,6.84,51.04),V(13.414,10.54,45.113),1.404,false)
 guard(b,q(-2.817,.016,1.738),q(1.62,.016,1.942),.766,1.36,1)
 for(let s of sides){
 let r=q(s*1.19,1.436,.04)
 panel(b,r,1.138,2.953,.274,red)
 for(let j=0;j<6;j++)panel(b,add(r,(j-2.5)*.18,0,.159),.169,2.821,.092,tone(0x723825,rnd(.66,1.138)))
 tracery(b,add(r,0,-.18,.237),.298,false)
 for(let a of [.731,1.633]){
 let p=q(a*s,0,.34)
 stick(b,p,add(p,0,2.914,0),.111,0x823e24)
 for(let h of [.23,1.773,1.866,2.006])b.put('pole','bronze',add(p,0,h,0),[.139,.063,.139],metal)
 }
 let a=q(1.03*s,1.442,1.137)
 stick(b,a,add(a,0,.681,0),.021,0x61492b,'rope');lamp(b,a,.367)
 }
 door(b,pt,.739,2.188,1)
 for(let j=0;j<5;j++){
 let p=q((j-2)*.747,0,-4.316)
 panel(b,add(p,0,1.21,0),.729,2.38,.14,0x703222)
 for(let i=0;i<4;i++){
 let v=add(p,0,.235+i*.521,.219)
 panel(b,v,.732,.081,.441,0x976339,'timber')
 vessel(b,add(v,0,.044,0),rnd(.28,.44),rnd(.101,.174),pick([0xb2906a,0x77ae92,0x87674a]))
 }
 }
 lamp(b,q(-.62,2.281,-2.89),.414)
 panel(b,q(-1.012,.641,-2.74),1.21,.14,.773,red)
 for(let s of sides)for(let a of sides)panel(b,q(-1.012+s*.48,.328,-2.74+a*.29),.111,.628,.103,old)
 vessel(b,q(-.82,.719,-2.64),.421,.169,0x698d81)
 let tip=v=>q(-.41-v*.19,4.387+.39*v,1.323-v*4.7)
 const at=(u,v)=>q(-.41-.19*v+u*(u>0?2.812:1.59),2.028+2.343*(1.-abs(u))**3.12+.379*v+.148*u+.17*u**6,1.321-v*4.7-u*.341)
 for(let s of sides){
 let surf=b.surf('tile'),fas=b.surf('panel')
 surf.grid(23,11,(u,t)=>{
 let p=at(u*s,t)
 surf.add(p,tone(0x536051,.821+.139*cos(69*u)),(p.x+p.y*.79*s)*.635,p.z*.527)
 },s<0)
 fas.grid(22,3,(u,t)=>{
 let p=at(u*s,.011)
 p.y=mix(y+1.826,p.y-.104,t);p.z-=.172
 fas.add(p,0x582925,p.x*.726,p.y*.672)
 })
 for(let j=0;j<4;j++){
 let a=[]
 for(let k=0;k<16;k++){
 let p=at(s*k/15,j<3?0:.232)
 a.push([p.x,p.y-.096*j,p.z-.041*j,j===1?.031:.077])
 }
 let p=at(s,0)
 a.push([p.x+s*.156,p.y+.131-.113*j,p.z-.08*j,.019])
 rail(b,a,j===1?metal:0x975037,j===1?'bronze':'timber',7,20)
 }
 for(let k=0;k<11;k++){
 let p=at(k*s/10,0),v=at(k*s/10,.817)
 stick(b,p,v,.047,k%2===0?0x584e3f:0x7e704f,'tile')
 }
 }
 rail(b,[[...tip(.97),.154],[...tip(.36),.134],[...tip(0),.19],[...add(tip(0),.059,.21,.238),.109],[...add(tip(0),-.031,.427,.391),.026]],old,'bronze',9,19)
 tracery(b,q(-.425,2.691,1.219),.373,false)
 for(let j=0;j<3;j++){
 let p=q(2.814+j*.36,0,.423-.224*j)
 vessel(b,p,.529-j*.076,.184,0x9d7943,true)
 }
 // Timber suspended beneath the west path. Seats look across the valley.
 let atW=t=>V(-4.61-14.91*t,12.213+1.163*t,42.46-6.793*t)
 for(let j=0;j<58;j++){
 let t=(j+.5)/58,p=atW(t)
 b.box(p,[.289,.149,2.641],tone(0xbf9063,rnd(.633,1.02)),rot(0,-.423,-.069),'panel')
 if(j%4===1){
 let a=add(p,-.52,.04,1.009),c=add(p,.711,-1.871,-1.232)
 stick(b,a,c,.134);stick(b,c,add(p,.56,-.071,-1.062),.111)
 if(j<54)guard(b,a,add(atW(t+4/58),-.52,.04,1.009),.746,1.38,0)
 }
 if(j>9&&rnd()<.77){
 let q=add(p,-.423,.047,1.239)
 garden(b,q,rnd(.54,.916),rnd(1.43,4.67))
 if(j>17)creeper(b,add(q,-.153,.067,.044),rnd(1.38,3.387),.82,0x839e49,true)
 }
 if(j===15||j===28||j===43){
 let q=add(p,-.26,.026,.845)
 stick(b,q,add(q,0,2.61,0),.048)
 lamp(b,add(q,0,1.401,.106),.279)
 let surf=b.surf('silk')
 surf.grid(6,6,(u,t)=>surf.add(add(q,.57*u,2.424-.754*t,.069*sin(u*9.34)),j===15?0xb34526:0x227c7b,u,t))
 }
 }
 for(let t of [.51,.636,.872]){
 let p=add(atW(t),.043,.044,-.69)
 vessel(b,p,.476,.428,0x796040,true)
 broad(b,add(p,0,.446,0),1.02,0,10)
 }
}
