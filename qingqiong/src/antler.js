// The old oath-house has two related carvings. One is fitted to a ridge beam,
// the other is let into the breastwork over the council room. Y is height in m.
import {V,T,rot,circle,up,sin,cos,PI,tau,rnd,srand,pick,abs,mix,ss,min,max,tone,blend,sweep,cable,ns} from './mesh.js'
import {garden,creeper,vessel} from './dwell.js'
import {fern,broad,plume,sapling} from './leaf.js'
import {lamp} from './city.js'
const lr=[-1,1]
const add=(q,x,y,z)=>q.clone().add(V(x,y,z))
const bijou=(b,p,r,c=0xaf7844,k=1)=>b.orb(p,[r*k,r,r*.814],c,rot(.084,.384,0),'bronze','blob')
const arc=(b,s,path,c,m='bronze',n=8,F=1)=>sweep(b,path.map(([x,y,z,r])=>[s*x,y,z,r]),c,m,n,Math.ceil(path.length*2.41*F),{ridge:m==='bark'?.176:.047,tile:1.63})
function brow(b){
 const ribs=b.surf('timber')
 for(let s of lr){
 // A relief with four unequal fans and an acanthus tip. The back of
 // each fan slips under the faceted bronze collar around the emblem.
 let profile=[[1.041,25.319,1.141,28.073],[1.309,25.002,2.008,28.054],[1.61,25.072,2.232,28.013],[2.144,25.271,1.893,27.949],[2.291,25.772,1.624,27.92],[2.626,26.19,1.27,27.871],[2.987,26.513,1.067,27.801],[3.216,26.802,.611,27.57],[3.518,27.218,.018,27.316]]
 let edge=(u,v)=>{
 let k=min(7,u*8|0)
 let [x,h,w,z]=profile[k].map((a,i)=>mix(a,profile[k+1][i],u*8-k))
 return V(x*s,h+v*w,z+.134*sin(v*PI)+.131*sin(PI*u)+.052*sin(v*12.53)*sin(PI*u))
 }
 ribs.grid(32,20,(u,v)=>{
 let q=edge(u,v),t=.82+.16*sin(18.36*v+.74)-.24*ss(.56,.65,u)*ss(.53,.488,v)
 ribs.add(q,tone(blend(0x8d3e25,0xd2823e,ss(.12,.883,v)),t),q.x*.45,q.y*.61)
 },s<0)
 for(let i=0;i<=4;i++){
 let path=[]
 for(let j=0;j<=14;j++){
 let t=j/14,p=edge(t,i*.25+.061*sin(PI*t+i)*sin(t*PI))
 path.push([abs(p.x),p.y,p.z+.024,(i===0?.074:i===4?.092:.043)*(1.-.64*t)])
 }
 arc(b,s,path,i%2===0?0x64331b:0xb87a41,i%2===0?'timber':'bronze',6,.55)
 }
 // Alternating gilt sunlight and dark relief under the two leaf scrolls.
 arc(b,s,[[.101,24.468,28.145,.082],[.962,24.677,28.217,.172],[1.274,24.941,28.179,.151],[1.662,25.381,28.341,.133],[2.326,25.641,28.044,.071],[2.536,26.168,27.856,.017]],0x985131,'timber')
 arc(b,s,[[.076,24.53,28.326,.052],[.982,24.763,28.396,.064],[1.299,25.023,28.368,.038],[1.727,25.461,28.491,.034],[2.278,25.675,28.154,.008]],0xc49252)
 // Red cloth tied through a bronze clutch underneath a pine ridge.
 for(let j=0;j<2;j++){
 let m=.068*j
 arc(b,s,[[0,28.468-m,28.298,.079],[.137,28.269-m,28.37,.114],[.646,27.81-m,28.359,.091],[1.487,27.437-m,28.201,.087],[2.219,27.326-m,28.069,.072],[2.661,27.449-m,27.936,.081],[2.998,27.612-m,27.872,.113],[3.133,27.767-m,27.807,.056]],j?0x8b302b:0xd04437,'weft')
 }
 let pearls=[[.041,28.259,28.42,.107],[.104,28.389,28.396,.062],[2.901,27.551,27.983,.162],[3.017,27.472,28.033,.091],[3.148,27.478,28.017,.136],[3.216,27.246,28.013,.043]]
 for(let [x,y,z,r] of pearls)bijou(b,V(x*s,y,z),r,0xc05c37)
 // Coloured streamers face the sun; the exposed edge has bleached.
 for(let j=0;j<8;j++){
 let x=3.059+.474*j,a=V(s*x,25.496+.187*cos(.74*j),27.89-.0618*x*x)
 let w=rnd(.239,.448),h=rnd(.376,.82),c=pick([0xab1d29,0xe16150,0x962034,0xce3c39,0x951a28])
 let fabric=b.surf('silk')
 let at=(u,t)=>add(a,w*s*(u-.5+.034*sin(9*t+j)),-t*h+.021*sin(6*u+j)*t,.052*sin(u*11.4+t*2+j)+.092*t*t)
 fabric.grid(8,9,(u,t)=>fabric.add(at(u,t),tone(c,.83+.157*sin(u*11.4+t*2+j)+.266*ss(.919,.96,t)),u,t),s<0)
 b.bar(add(a,-s*.262,.027,0),add(a,s*.262,.027,0),.033,0x723125,'timber')
 b.bar(a,add(a,0,.782,-.243),.019,0x604331,'rope')
 if(j%3===2)bijou(b,at(.5,1),.039,0xb18a4c)
 }
 }
 // A hammered ring, 2.48 m in diameter, embraces 12 looped leaf buds.
 let hub=V(0,25.976,28.281)
 for(let [r,w,z,c] of [[1.267,.086,.006,0x55291b],[1.175,.057,.038,0xb4703c],[.906,.063,.082,0x472b1d],[.817,.026,.089,0x995931],[.167,.044,.28,0xad6a33]]){
 let curve=[]
 for(let j=0;j<=48;j++){
 let a=j*tau/48
 curve.push([r*cos(a),25.976+r*sin(a),hub.z+z,w*(1.+.052*cos(11*a))])
 }
 sweep(b,curve,c,'bronze',6,48,{tile:.514,ridge:.061})
 }
 for(let j=0;j<12;j++){
 let a=j*tau/12
 bijou(b,add(hub,1.051*cos(a),1.051*sin(a),.041),.057,0xc78753)
 let curve=[]
 for(let i=0;i<=16;i++){
 let t=i*PI/8,q=a+.191*sin(t)+.051*cos(t),r=.459+.292*cos(t)
 curve.push([cos(q)*r,25.976+sin(q)*r,28.506+.092*sin(t+.64*a),.028])
 }
 sweep(b,curve,j%2?0xab6431:0xb36d3d,'bronze',5,20,{tile:.341})
 }
}
function antlers(b){
 // Whitened carved branches fixed into the darker wooden saddle.
 for(let s of lr){
 let saddle=[[0,10.873,53.403,.167],[.327,10.757,53.452,.174],[.557,10.771,53.389,.139],[.823,10.479,53.418,.079],[1.593,10.301,53.356,.026]]
 arc(b,s,saddle,0x553224,'timber')
 arc(b,s,saddle.map(([x,y,z,r])=>[x,y+.029,z+.112,r*.45]),0x906134)
 let horns=[
 [[.011,10.782,53.481,.148],[.143,10.951,53.504,.086],[.291,11.118,53.461,.081],[.562,11.128,53.403,.054],[.803,11.226,53.316,.039],[1.082,11.537,53.167,.012]],
 [[.292,11.094,53.49,.067],[.455,11.244,53.419,.045],[.513,11.377,53.316,.027],[.442,11.524,53.215,.008]],
 [[.614,11.121,53.399,.042],[.846,11.11,53.381,.024],[.976,11.155,53.357,.006]],
 [[.106,10.891,53.554,.046],[.181,11.107,53.527,.032],[.079,11.337,53.364,.007]],
 [[2.471,10.183,53.002,.072],[2.738,10.296,52.989,.068],[3.142,10.252,52.846,.063],[3.508,10.468,52.763,.045],[3.683,10.693,52.589,.013]],
 [[3.183,10.273,52.824,.052],[3.629,10.274,52.743,.038],[3.918,10.387,52.667,.026],[4.038,10.589,52.53,.009]],
 [[2.738,10.272,52.971,.057],[2.893,10.463,52.83,.032],[2.833,10.596,52.791,.012]]]
 for(let [i,p] of horns.entries())arc(b,s,p,i>3?0xb0a27a:0xddbd84,'bronze',7,1.39)
 // Weathered tile ends. The small crescent below each catches light.
 for(let k=0;k<29;k++){
 let x=(k+.16)*.196,v=x/5.937
 let y=10.195+.79*Math.exp(-48*v*v)+.312*v**5.76+.036*cos(6.94*v)-.085*sin(v*PI)
 let z=53.179-1.276*(.67*v*v+.33*v**3.76)+.143*(1.-v)
 let p=V(s*x,y,z)
 b.put('disc','tile',add(p,0,.022,.107),[.094,.244,.094],tone(0x807755,rnd(.743,1.094)),rot(PI/2-.078,0,0))
 b.put('disc','bronze',add(p,0,.019,.234),[.062,.039,.062],0x866134,rot(PI/2,0,0))
 bijou(b,add(p,0,.018,.258),.019)
 if(k<3)continue
 let t=add(p,0,.084,-rnd(.09,.477)),d=rnd(.127,.362)
 b.put('small','grass',t,[.26,d,.26],tone(pick([0x8a963c,0xabaf59,0x859143]),rnd(.74,1.264)),rot(.31,1.42*k,.27))
 if(k%3)continue
 b.orb(t,[.254,.079,.152],tone(0x8c8f56,rnd(.72,1.102)),rot(.251,.829,-.076),'ivy','stone'+k%4)
 }
 }
}
export function covenant(b){
 srand(72819)
 brow(b)
 antlers(b)
}
