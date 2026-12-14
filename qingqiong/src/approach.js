// Interlocking courses follow both the longitudinal fall and the camber.
// Each stone has a distinct worn perimeter, lichen, a bevel and a lower skirt.
import {V,rot,circle,tau,PI,sin,cos,max,min,abs,ss,mix,rnd,srand,pick,ns,tone,blend,sweep,up} from './mesh.js'
import {broad,fern,fungus,flowers,plume} from './leaf.js'
import {turn} from './mantle.js'
const sides=[-1,1]
function slab(b,g,x0,x1,z0,z1){
 const x=(x0+x1)*.5,z=(z0+z1)*.5,a=(x1-x0)*.5,d=(z1-z0)*.5
 const r=min(a,d)*rnd(.133,.432),rock=b.surf('rock')
 const tint=pick([0xc4b096,0xb89b7c,0xc7ae89,0xd8bf9e,0xae957a,0xc8a57e])
 const c=tone(tint,rnd(.78,1.06)),rise=rnd(.079,.133)
 const n=20,ring=[]
 const slopeX=rnd(-.048,.048),slopeZ=(g(x,z1).y-g(x,z0).y)/(2*d)
 const center=g(x,z,rise),offset=rnd(-2,5)
 for(let i=0;i<n;i++){
 let k=2*PI*(i+.006)/n,t=cos(k),u=-sin(k)
 let signX=t>0?1:-1,signZ=u>0?1:-1
 const q=(i%5)*.25*Math.PI*.5
 let rx=(a-r)+r*abs(cos(q+((i/5|0)%2)*Math.PI*.5))
 let rz=(d-r)+r*abs(sin(q+((i/5|0)%2)*Math.PI*.5))
 if(i%5===2&&rnd()<.42)rx-=rnd(.002,.065)
 if(i%5===3&&rnd()<.28)rz-=rnd(.002,.054)
 ring.push([signX*rx*1.015,signZ*rz,rnd(-.012,.007)])
 }
 // Keep a strip of clean stone across the worn centreline.
 let first=rock.p.length/3
 for(let [bevel,dy,f] of [[.006,-.25,.32],[0,-.064,.54],[.019,-.019,.78],[.042,.002,1.02],[.104,.01,.97]]){
 for(let i=0;i<n;i++){
 let [X,Z,j]=ring[i]
 X*=1-bevel/a;Z*=1-bevel/d
 let q=center.clone().add(V(X,X*slopeX+Z*slopeZ+dy+j,Z))
 let t=ss(.65,1.82,abs(q.x))*ss(.03,.74,ns(q.x*5,q.z*5))
 let idx=rock.add(q,tone(blend(c,0x798242,t*.74),f),q.x*.614+offset,q.z*.614)
 let m=i+1===n?1-n:1
 if(idx>=first+n)rock.quad(idx-n,idx-n+m,idx+m,idx)
 }
 }
 let pt=rock.add(center.clone().add(V(0,.014,0)),c,x*.614+offset,z*.614)
 for(let j=0;j<n;j++)rock.f.push(pt,pt-n+j,pt-n+(j+1)%n)
}
export function pilgrimPath(b,g){
 srand(166298)
 let z=74.51
 while(z<163.3){
 let w=(1.45+.14*sin(z*.816)+rnd(-.127,.116))*(.96+.224*ss(107,117,z))
 let d=rnd(.51,.913),off=sin(z*.34)*.093+turn(z+.35)
 let n=rnd()<.27?1:rnd()<.64?2:3
 let edges=[off-w]
 for(let i=1;i<n;i++)edges.push(off-w+w*2*i/n+rnd(-.29,.29))
 edges.push(off+w)
 for(let i=0;i<n;i++){
 slab(b,g,edges[i]+.025,edges[i+1]-.025,z+.016,z+d-.017)
 if(i>0&&rnd()<.59)b.put('small','grass',g(edges[i],z+rnd(.079,.364),.062),rnd(.08,.213),0x89a13d,rot(0,rnd(-1,1)))
 }
 z+=d
 }
 const dry=[0x846136,0xbf8734,0xa27632,0xc9b050,0x7d812f,0x6d5933]
 for(let s of sides){
 for(let i=0;i<615;i++){
 let z=rnd(78,125),k=ss(104,118,z)
 let r=rnd(1.35,2.07)+k*.29
 let x=s*(r+rnd(-.19,.96)),p=g(x,z)
 let t=rnd(.038,.166),theta=rnd(-PI,PI)
 if(i%5===0)b.put('stone'+(i%4),'rock',g(x,z,.013),[t*.99,t*.713,t],tone(0xb39677,rnd(.53,1.13)),rot(.33,theta,.18))
 else if(i%5===1)b.put('leaflet','leaf',g(x,z,.091),[t*.96,t*.96,t],pick(dry),rot(1.45,theta))
 else b.put('small','grass',p,t*1.77,pick([0x709545,0xa3a147,0xbaba64]),rot(.05,theta))
 if(i%17===0&&z>99){
 b.put('stone'+i%4,'ivy',p,[t*1.44,t*.83,t*2.41],0x789333,rot(.08,theta))
 }
 }
 // Dropped twigs and splinters of leaves occur in small drifts.
 for(let j=0;j<62;j++){
 const x=s*rnd(1.55,3.72),z=rnd(99,129)
 let p=g(x,z,.053)
 let q=p.clone().add(circle(rnd(.17,.479),rnd(-2,2),-.073))
 b.bar(p,q,rnd(.007,.019),0x79583a,'timber','taper')
 for(let k=0;k<5;k++){
 let v=g(x+rnd(-.17,.17),z+rnd(-.14,.14),.064)
 b.put('leaflet','leaf',v,rnd(.095,.244),pick(dry),rot(rnd(.97,1.46),rnd(-3,3),rnd(-.34,.34)))
 }
 }
 }
}

// Mushrooms grow from two buried fallen limbs, except for the solitary
// dark caps that mark the edge of the shaded approach.
function dewBanks(b,g){
 srand(21098)
 for(let [x,z,d,side] of [[-5.618,118.74,1.83,-1],[3.746,119.83,1.613,1]]){
 let a=g(x+side*.362,z-1.47,.026),p=g(x,z,.36),v=g(x-side*.994,z+d,.082)
 const body=sweep(b,[[...a,.113],[...p,.308],[...v,.137]],0x73533a,'bark',10,16,{ridge:.22,tile:1.15})
 for(let j=0;j<89;j++){
 let r=body[1+j%15],h=rnd(.064,.226),q=r.p.clone().add(V(rnd(-.21,.209),r.r*.817,rnd(-.11,.11)))
 b.orb(q,[h,h*.594,h],tone(0x708a3b,rnd(.64,1.19)),rot(.13,2.391*j,.32),'ivy','stone'+j%4)
 if(j%4===0)b.put('small','grass',q,[h,h*1.437,h],pick([0x94b336,0x758c32,0x788634]),rot(.153,1.891*j,.074))
 if(j%3===1&&h<.121)fungus(b,q,h*rnd(.47,1.496),true)
 }
 for(let j=0;j<11;j++){
 let r=body[8+j%6],p=r.p.clone().add(V(rnd(-.244,.218),.135,rnd(-.23,.18)))
 const h=rnd(.217,.433)*(side===1?.66:1)
 waxCap(b,p,h,h*rnd(.199,.289),1,j%2?0x74c8aa:0x4fe8bf)
 }
 }
 for(let [x,z,h,r] of [[-5.054,117.989,1.36,.228],[-5.293,118.384,1.071,.209],[-5.128,118.262,1.239,.183],[-5.77,118.842,.935,.185],[-6.162,120.587,.871,.072],[-5.786,121.168,.921,.086],[-4.85,119.74,1.157,.127],[3.353,120.041,.743,.087],[3.203,120.584,.787,.078],[2.724,120.263,.598,.107]]){
 let p=g(x,z,-.048)
 waxCap(b,p,h,r,true,0x4edcb1)
 }
 const shades=[0x586272,0x45555d,0x68616a,0x516981,0x524e58,0x485760]
 for(let [x,z,h,r] of [[-2.94,125.19,.464,.145],[-2.388,125.291,.414,.14],[-2.153,125.113,.297,.098],[-1.99,124.72,.281,.121],[-2.791,124.431,.342,.115],[2.726,124.678,.488,.124],[3.023,124.34,.351,.157],[3.195,124.523,.423,.136],[3.27,124.91,.372,.137],[3.812,125.171,.476,.263],[3.61,125.197,.372,.112],[-4.102,119.317,.631,.182],[-3.638,119.41,.377,.16]]){
 let p=g(x,z,-.035)
 waxCap(b,p,h,r,false,pick(shades))
 for(let i=0;i<5;i++){
 let d=rnd(.054,.246),s=rnd(.046,.168)
 let q=g(x+d*cos(2.4*i),z+d*sin(2.4*i),-.01)
 fungus(b,q,s,false)
 }
 }
 // Fresh violet shoots and miniature leaves along the sunny seam.
 for(let side of sides)for(let i=0;i<53;i++){
 let x=side*rnd(1.612,4.422),z=rnd(115.71,124.933),p=g(x,z,-.023)
 let c=pick([0x9564ce,0xb09cf2,0xdfcefc,0x8272da])
 let h=rnd(.13,.308)
 broad(b,p,h*1.23,1,5)
 for(let j=0;j<4;j++)flowers(b,g(x+rnd(-.143,.143),z+rnd(-.116,.112),-.03),h*rnd(.87,1.37),c)
 }
 for(let [x,z,s] of [[3.869,125.741,.97],[4.11,125.982,1.127],[4.86,124.47,1.027],[5.112,124.49,1.121],[-4.18,125.976,.916],[-3.517,126.12,1.073]]){
 let p=g(x,z,-.11)
 broad(b,p,s,0,7)
 fern(b,p,.751*s,6)
 }
}

export function ledge(b,g){
 srand(73381)
 // A crinkled lip of broken mossy shale. A small bare shelf remains under
 // each paw, with groundcover concentrated in the sheltered lower cracks.
 for(let j=0;j<69;j++){
 let a=mix(1.59,3.43,rnd()),r=rnd(1.124,1.937),v=rnd(.111,.314)
 let x=9.041+cos(a)*r,z=116.5+sin(a)*r*.766
 let p=g(x,z,-v*.241)
 b.put('stone'+j%4,j%4===0?'rock':'ivy',p,[v*1.279,v*rnd(.618,1.029),v*.816],tone(0x7b873e,rnd(.47,1.146)),rot(rnd(-.32,.16),2.399*j,rnd(-.32,.33)))
 if(j%3===0)fern(b,p,v*rnd(1.341,2.223),4)
 else if(j%7===2)broad(b,p,v*1.288,j%2,5)
 }
 for(let [x,z,h] of [[7.647,116.93,.811],[8.322,117.359,.694],[8.96,117.442,.67],[7.948,117.549,.952],[7.684,117.77,.832],[8.074,117.43,.871],[8.21,113.85,.341],[8.52,113.41,.446],[8.569,112.857,.672],[8.91,113.518,.737]]){
 let p=g(x,z,-.039)
 fern(b,p,h,8);broad(b,p,h*.726,1,8)
 }
 for(let j=0;j<95;j++){
 let x=rnd(7.21,8.82),z=rnd(113.46,114.42),p=g(x,z,-.042)
 let h=rnd(.103,.219)
 b.put('small','grass',p,[h*1.23,h,h],pick([0x738941,0x92a338,0x91a95c]),rot(.043,j*2.431,.01))
 if(j%2===1&&x>7.931)flowers(b,p,h*1.18,pick([0x6c56cc,0x9b91ee,0xba95de,0x817add]))
 }
 for(let i=0;i<24;i++){
 let p=g(rnd(8.1,9.21),rnd(117.713,118.92),-.091)
 b.put('blade0','leaf',p,rnd(.722,1.446),pick([0x4a7631,0x657832,0x759434,0x4c5f26]),rot(-.392,2.399*i,.123))
 }
}
function waxCap(b,a,h,r,bright,shade){
 const stalk=b.surf('ceramic'),cap=b.surf(bright?'lit':'leaf')
 const lean=V(rnd(-.16,.16)*h,0,rnd(-.18,.18)*h),tip=a.clone().add(lean).addScaledVector(up,h)
 function p(u,k,dh){
 let t=tau*u
 return tip.clone().add(circle(k*r*(1+.052*cos(5*t)+.019*sin(9*t)),t,r*(dh+.044*cos(t*6+k*4)*k)))
 }
 const stalkR=.199*r
 stalk.grid(12,6,(u,v)=>{
 let t=[1.4,1.11,.94,.82,.86,1.34,2.01][Math.round(v*6)]
 let q=a.clone().addScaledVector(lean,v*v).add(circle(stalkR*t,u*tau,h*v))
 stalk.add(q,tone(bright?0x97ddbf:0xddc196,.556+.414*v-.13*sin(13*u)),u,v)
 },true)
 // Radial gills beneath the brim, a soft torn lip and a waxy cap.
 const profiles=[[.143,-.094],[.38,-.048],[.78,.026],[.978,.121],[1,.202],[.923,.331],[.71,.468],[.39,.599],[.007,.674]]
 cap.grid(40,profiles.length-1,(u,v,i,j)=>{
 let [k,y]=profiles[j],w=(j<3?.64:.95)+.127*cos(u*23.4)+.071*sin(61.4*u+v*13)
 if(j===3)w*=1.32
 cap.add(p(u,k,y),tone(j<4?bright?0xa6feea:0xebddbb:shade,w),u,v)
 })
 for(let j=0;j<34;j++){
 let a=j/34
 b.bar(p(a,.206,-.102),p(a+.003,.968,.117),r*.015,bright?0x94fffa:0xdac192,'solid','thread')
 }
 if(bright)b.glow(p(0,0,.41),r*3.5,0x5df5b6,1.16)
}
export function verge(b,g){
 srand(81917)
 for(let s of sides){
 for(let j=0;j<54;j++){
 let z=rnd(108.86,124.66),x=s*(1.68+ss(109,120,z)*.276+rnd(.008,1.77))
 let r=rnd(.142,.43)
 if(j%4===0)fern(b,g(x,z,-.023),r*1.31,10)
 else if(j%3===0)broad(b,g(x,z,-.037),r,1,7)
 else if(j%5===0)fungus(b,g(x,z),r*.543)
 else for(let k=0;k<4;k++)flowers(b,g(x+rnd(-.22,.22),z+rnd(-.22,.22),-.016),rnd(.101,.289),pick([0xa786fa,0x744dcc,0xf2dae5]))
 }
 for(let j=0;j<12;j++){
 let x=s*rnd(1.78,6),z=rnd(112,121)
 for(let k=0;k<5;k++){
 let v=g(x+rnd(-.32,.32),z+rnd(-.23,.23),-.028)
 let h=rnd(.12,.347)
 waxCap(b,v,h,h*rnd(.41,.745),false,pick([0x48485c,0x695779,0x545372,0xb4bc8d]))
 }
 }
 for(let j=0;j<19;j++){
 let x=s*rnd(3.861,5.18),z=rnd(121,126)
 let k=rnd(.173,.429),p=g(x,z)
 b.put('stone'+j%4,'ivy',p,[k,k*.627,k*1.07],tone(0x768844,rnd(.44,.91)),rot(.14,rnd(-1,1)))
 let root=p.clone().addScaledVector(up,k*.492)
 if(j%2===0)broad(b,root,k*1.44,0,9)
 else fern(b,root,k*1.36,7)
 }
 }
 for(let [x,z,h,k] of [[-3.39,114.41,.832,0],[-2.92,114.86,.563,0],[-4.36,117.22,.618,0],[-4.94,119.28,.68,1],[2.021,114.31,.546,0],[2.49,116.47,.497,0],[3.5,115.34,.501,1],[2.84,118.393,.393,0],[1.793,112.64,.553,0],[-2.04,111.3,.697,0]]){
 waxCap(b,g(x,z,-.026),h,h*rnd(.364,.485),k,k?0x4bd9ce:0x8baca1)
 }
 dewBanks(b,g)
}

// Two younger trees frame the glade. Fine stems are planted in humus
// pockets; their silhouette stays clear of the outermost suspended bays.
export function canopyEdge(b,g){
 srand(61559)
 const bark=(path,ridge=.17)=>sweep(b,path,0x8e6c49,'bark',9,(path.length-1)*5,{ridge,tile:.814})
 for(let [s,x,y,z,ps] of [
 [1,10.736,0,118.45,[[10.543,2.76,118.36,.271],[10.154,4.182,118.66,.152],[9.242,5.56,118.54,.096],[8.947,6.352,118.67,.061],[8.11,7.08,118.53,.029]]],
 [-1,-10.847,0,118.453,[[-10.16,2.703,118.61,.218],[-10.48,4.512,118.62,.163],[-9.671,5.76,118.63,.111],[-10.166,7.187,118.571,.076],[-9.103,8.047,118.81,.033]]]
 ]){
 let base=g(x,z,-.191)
 let body=bark([[...base,.347],...ps])
 for(let j=0;j<13;j++){
 let a=j*2.4,path=[]
 for(let k=0;k<18;k++){
 let v=body[k],angle=a+k*.089+.21*sin(k*.61+a)
 let f=v.p.clone().addScaledVector(v.u,v.r*.932*cos(angle)).addScaledVector(v.v,v.r*.932*sin(angle))
 path.push([...f,v.r*(.091+.093*sin(k*.51+a))])
 }
 sweep(b,path,0x84603d,'bark',5,18,{ridge:.14,tile:.827})
 }
 for(let j=0;j<5;j++){
 let p=base.clone().addScaledVector(up,1.55),q=g(x+sin(2.4*j)*1.41,z+cos(2.4*j)*1.31,-.073)
 let m=p.clone().lerp(q,.541)
 m.y-=rnd(.13,.56)
 bark([[...p,.137],[...m,.094],[...q,.061]])
 }
 let tips=s>0?[[7.244,6.16,118.48,15],[8.261,6.99,118.624,19],[8.116,5.11,118.38,13],[9.357,5.506,118.72,13],[9.641,6.262,118.21,17],[8.724,7.323,118.46,21]]:
 [[-8.492,7.091,118.48,16],[-9.57,7.832,118.89,19],[-8.421,8.55,118.5,21],[-10.586,5.411,118.749,10],[-9.473,5.65,118.551,13],[-11.054,6.645,118.292,14]]
 for(let [x,y,z,k] of tips){
 let end=V(x,y,z),p=body[k].p
 let mid=p.clone().lerp(end,.6).add(V(-.24*s,-.31,.059))
 bark([[...p,.057],[...mid,.037],[...end,.013]])
 for(let j=0;j<9;j++){
 let a=j*2.399,r=rnd(.174,.813)
 let t=end.clone().add(circle(r,a,rnd(-.272,.456)))
 b.bar(mid,t,rnd(.008,.019),0x806641,'timber','taper')
 let c=pick([0x588627,0x718b3a,0x5c8d37,0x72953f])
 plume(b,t,rnd(.372,.668),rnd(.323,.524),tone(c,rnd(.87,1.186)),0)
 if(j%2===0)b.put('card','spray',t,[.767,.585,1],c,rot(rnd(-.85,.94),rnd(-1.2,1.2),rnd(-1.21,1.21)))
 }
 }
 }
 // An old nurse log to the left, with the giant alocasia at its foot.
 let path=[[-11.738,2.7,119.745,.633],[-10.227,2.371,119.481,.481],[-8.227,2.097,118.818,.38],[-7.084,1.879,118.643,.276]]
 sweep(b,path,0x6b5437,'bark',13,23,{ridge:.231})
 for(let i=0;i<45;i++){
 let t=i/45
 let p=V(...path[0]).lerp(V(...path[3]),t)
 p.y+=mix(.431,.244,t)
 let q=p.clone().add(V(rnd(-.133,.124),rnd(-.031,.072),rnd(.013,.267)))
 let r=rnd(.142,.313)
 b.put('stone'+i%4,'ivy',q,[r,r*.52,r*.86],tone(0x7b9b36,rnd(.68,1.239)),rot(.11,.47,-.23))
 if(i%7===0)fern(b,q,rnd(.322,.612),6)
 else b.put('small','grass',q,rnd(.166,.269),0xa5aa44,rot(.14,t*11))
 }
 for(let q of [[-6.927,119.79],[-8.377,117.56]]){
 let p=g(...q)
 b.orb(p,[.517,.198,.514],0x789243,rot(.023,.51),'ivy','stone1')
 }
 // An understory bed behind the leopard: ferns and low, glossy leaves.
 for(let i=0;i<36;i++){
 let x=rnd(7.14,11.67),z=rnd(114.879,117.652)
 if(x>7.416&&x<9.756&&z>115.59&&z<117.07)continue
 let p=g(x,z,-.056)
 if(i%4===0)fern(b,p,rnd(.34,.96),8)
 else if(i%2)broad(b,p,rnd(.43,.91),1,7)
 else b.put('small','grass',p,rnd(.38,.972),0x8da958,rot(.03,x*z))
 }
 for(let j=0;j<26;j++){
 let x=rnd(-7.783,-4.481),z=rnd(116.243,120.712)
 if(j%3===0)fern(b,g(x,z),rnd(.181,.57))
 else fungus(b,g(x,z),rnd(.09,.313),true)
 }
 listeningLog(b,g)
}

function listeningLog(b,g){
 srand(719277)
 // A tapered root provides a level grip and a counterbalance below the
 // long ears. The creature looks up past the flowers toward the boughs.
 let perch=V(-6.77,1.69,120.08)
 let path=[[-10.64,1.453,118.3,.61],[-8.727,1.56,119.713,.494],[-7.129,1.393,120.064,.32],[-6.69,1.368,120.14,.291],[-6.17,.969,120.28,.236],[-5.691,.29,120.423,.181]]
 sweep(b,path,0x65482c,'bark',13,28,{ridge:.192,tile:.872})
 b.orb(perch.clone().add(V(-.061,-.087,.038)),[.287,.093,.213],0x7f8a42,rot(.04,1.178,-.042),'ivy','blob')
 b.put('watcher','watcher',perch,1.034,0xffffff,rot(.061,.346,-.051))
 for(let j=0;j<63;j++){
 let a=rnd(0,tau),r=rnd(.231,.84)
 let p=perch.clone().add(circle(r,a))
 if(p.z>120.476||p.z<119.84)continue
 p.y+=min(.021,-.213*(p.x+6.85)-.028)-.113*abs(p.z-120.06)
 if(p.x> -6.39)p.y-=.204
 b.orb(p,[.156,.07,.16],tone(0x758333,rnd(.71,1.21)),rot(.09,.16,-.28),'ivy','pebble')
 if(j%6===0)fern(b,p,.32,5)
 else b.put('small','grass',p,rnd(.11,.181),0x97ab50,rot(-.23,a,.11))
 }
 // The edge of the leopard's ledge has much denser shade than the
 // bare lookout ledge above. Keep the stepping paws clear.
 for(let i=0;i<456;i++){
 let x=rnd(6.921,11.623),z=rnd(116.788,119.295)
 if(x>7.351&&x<9.63&&z<116.976)continue
 let p=g(x,z,-.054),y=p.y,h=rnd(.18,.621)*(.26+.84*ss(117.31,118.27,z))
 if(x<8.99&&z<117.71)h*=.61
 b.put('small','grass',p,[h,h*.84,h],tone(pick([0x697738,0x7e9732,0x8ca145,0x6b772d]),rnd(.73,1.03)),rot(-.149,rnd(0,6.28),.171))
 if(i%4===0)continue
 if(i%17===1)fern(b,p,h*1.72,6)
 else if(i%13===3)broad(b,p,h*1.372,1,7)
 else if(i%9===1){
 let r=h*.769
 b.put('stone'+i%4,'ivy',p,[r,r*.613,r*1.04],tone(0x84984c,rnd(.51,.926)),rot(-.43,rnd(0,5),.11))
 }else if(i%15===7)fungus(b,p,h*.574,i%5===0)
 else if(i%18===6&&x<8.8)flowers(b,p,h,pick([0xbb74ee,0x7b48bc,0xd8a7fe]))
 }
 for(let s of sides){
 let parent=g(s*3.812,127.754)
 for(let j=0;j<9;j++){
 let x=s*rnd(2.53,3.742),z=rnd(127.713,128.71),p=g(x,z,-.079)
 if(j<3)broad(b,p,rnd(.936,1.63)*(s<0?.838:.952),0,6)
 else if(j%2===0)fern(b,p,rnd(.582,1.058),5)
 else broad(b,p,rnd(.293,.911),1,6)
 }
 }
}
