import {T,V,Batch,up,PI,tau,shapes,cos,sin,fbm,ns,hash,tone,pick,rot,max,min,ss,clamp,rnd,circle,srand,hypot,mix,abs,floor,clearGroup} from './mesh.js'
import {reserveStreets,W,D,L,landmarks,landNames,water,dist,height,meshHeight,groundTile,cliffRing,reliefMap,onLand} from './land.js'
import {forestTiles,nearForest,forestFloor,titans,highWoods,leafColor} from './forest.js'
import {wholeCity} from './rings.js'
import {towns,market} from './district.js'
import {moonfield,echo,blight,waterfall,gorge} from './habitats.js'
import {plume,fern,broad,flowers} from './leaf.js'
import {vine,limb} from './tree.js'
import {bridge,deck,hall,lamp} from './city.js'
import {explorer} from './valley.js'
import {crossing,riverbanks} from './river.js'
const sights=[
 ['万藤水道','幽谷层','渡口与悬桥',[222,21,415],[119,20,397],54,[191,25,402],[126,18,396],0],
 ['青穹殿','幽谷层','万兽盟约',[0,1.82,132],[0,34,0],43,[1,4,113],[0,30,12],0],
 ['藤城夜市','藤城层','萤灯与花蜜摊',[709,89.6,-418],[710,91,-458],57,[710.6,89.1,-440],[710,90,-463],1],
 ['千屋藤城','藤城层','枝间悬街',[807,163,-374],[682,89,-500],42,[781,146,-376],[701,90,-496],1],
 ['月语花海','幽谷层','白花月下开放',[-1058,4.25,472],[-1061,4.8,446],55,[-1063,3.16,466],[-1060,4.16,448],1],
 ['幽谷深处','幽谷层','灵光菇群落',[-194,5.5,911],[-195,7.3,877],60,[-196,4.5,897],[-195,6,870],1],
 ['垂天瀑','幽谷层','雷季飞瀑',[-1230.71,9.66,-554.31],[-1240,28.36,-699.11],59,[-1254,9.721,-612],[-1247,30,-707],0],
 ['枯黄林带','幽谷层','紫色树液',[1434,27.9,547],[1427,32,516],60,[1425,24.9,536],[1429,28,517],0],
 ['忘语之根','幽谷层','青穹鹿影',[-501,10.4,-363],[-505,11.8,-381],58,[-510,9.4,-364],[-504,11,-380],1],
 ['云上青穹','冠层','三千丈之上',[601,10286,1004],[0,9927,0],52,[336,10219,928],[0,9887,0],0],
 ['林海全景','苍穹林海','俯瞰四千米林带',[-355,620,937],[115,94,-129],52,[-269,566,841],[117,109,-127],0],
 ['万藤河床','幽谷层','潜入光鳞鱼群',[182,-19.97,416],[173,-16.75,417],69,[178,-18.15,416],[165,-14.94,420],0],
 ['萤灯巷','藤城层','双层环街与吊桥',[706.004,87.554,-334.756],[708.76,88.439,-323.731],61,[708.184,87.833,-329.253],[710.15,88.07,-323.66],0]
]
const labels=['temple','market','moon','gorge','pool','blight','echo','port'],indices=[1,2,4,5,6,7,8,0]
function skyGrove(b){
 srand(1036)
 // Overlapping porous sprays terminate a hierarchy of smaller forks. The
 // broken silhouettes replace the disk-like far crowns at this altitude.
 const tint=[0x789942,0x4d7841,0x83aa40,0x5b844a,0x6b9842,0x658f3d,0x8dab47,0x436e41]
 for(let j=0;j<4;j++){
 let g=new T.SphereGeometry(1,26,17),v=g.attributes.position
 for(let i=0;i<v.count;i++){
 let x=v.getX(i),y=v.getY(i),z=v.getZ(i)
 let a=fbm(3.31*x+1.48*z+j*23.4,2.81*y+1.66*z)
 let b=ns(9.841*x+2.492*y,6.317*z+j*3.47)
 let r=1.+.39*a+.12*b
 v.setXYZ(i,x*r,y*r+.441*a+.22*b,z*r)
 }
 g.computeVertexNormals()
 shapes['cloudtree'+j]=g
 }
 function tuft(p,r,slot){
 let v=tone(pick(tint),rnd(.814,1.202))
 b.put('cloudtree'+(slot%4),'canopy',p,[r*.836,r*.429,r*.752],tone(v,.646),rot(.118,rnd(0,tau),.203*hash(slot,2)))
 for(let j=0;j<10;j++){
 let a=j*2.4,s=r*rnd(.33,.59),d=j?rnd(.293,.946):.077
 let q=p.clone().add(circle(r*d,a,r*(.511-.346*d+.136*hash(slot+1,j))))
 b.put('card','leaves',q,[s*2.796,s*2.267,1],tone(v,rnd(.843,1.226)),rot(rnd(.316,1.314),a,.314))
 b.put('card','leaves',q,[s*2.371,s*1.624,1],tone(v,rnd(.861,1.13)),rot(1.483,a+1.74,.614))
 }
 }
 for(let j=0;j<34;j++){
 let a=tau*j/34,range=rnd(341,783)
 let q=circle(range,a,rnd(9821,9876)),p=V(0,rnd(9451,9696),-12)
 let m=p.clone().lerp(q,.417);m.y+=rnd(27,97)
 limb(b,[[...p,22],[...m,13],[...q,3.07]],13,14)
 for(let k=0;k<13;k++){
 let tip=q.clone().add(circle(rnd(54,186),k*2.4,rnd(-47,68)))
 let r=rnd(34,86)
 tip.y=min(9993-r,tip.y)
 let elbow=m.clone().lerp(tip,.757);elbow.y-=62
 limb(b,[[...m,6.61],[...elbow,4.731],[...tip,2.182]],6,9)
 tuft(tip,r,k)
 for(let t=0;t<4;t++){
 let v=tip.clone().add(circle(r*rnd(.674,1.57),t*2.4+j,rnd(-.43,.76)*r))
 v.y=min(9998-.84*r,v.y)
 b.bar(elbow,v,2.447,0x623a26,'bark','cone')
 tuft(v,r*rnd(.477,.831),19*j+3*t+k)
 }
 }
 }
 for(let j=0;j<213;j++){
 let r=rnd(12,481),p=circle(r,2.39*j,9946-r*.227+rnd(-11,27)),root=V(0,rnd(9673,9887),-12)
 let bend=root.clone().lerp(p,.667);bend.y-=46
 limb(b,[[...root,12],[...bend,6],[...p,1.32]],9,8)
 tuft(p,Math.min(9999-p.y,rnd(41,86)),j)
 }
}
// The close pass streams in concentric bands. A budget of one ordinary tile per
// frame avoids blocking flight on the entire high-detail forest.
export async function buildWorld(app,core){
 const {scene,material,camera}=app
 let progress=async text=>{document.getElementById('progress').textContent=text;await new Promise(r=>requestAnimationFrame(r))}
 function create(name,fn){
 const b=new Batch(scene,material,name);fn(b);return b.finish()
 }
 await progress('正在生成 10 平方千米地形')
 let fields=[]
 for(let i=-8;i<8;i++){
 for(let j=-5;j<5;j++){
 let g=create('坡地 '+i+'·'+j,b=>groundTile(b,i,j,27))
 fields.push({g,i,j,x:(i+.5)*L,z:(j+.5)*L,key:i+','+j})
 }
 if(i%4===0)await progress('正在铺设河谷　'+Math.round((i+9)/16*100)+'%')
 }
 const rim=create('远山',cliffRing)
 const waterway=create('渡口',riverbanks)
 const crossingView=create('万藤水道',crossing)
 await progress('正在连接树冠')
 const residents=towns()
 reserveStreets(residents)
 const trees=forestTiles(app),high=create('古木林',highWoods),sky=create('青穹顶',skyGrove),tall=create('千丈林',titans)
 await progress('正在点亮藤城')
 const city=wholeCity(app,residents)
 let special=[]
 for(let [tag,make] of Object.entries({market:b=>market(b,residents),moon:moonfield,gorge,blight,pool:waterfall,echo})){
 await progress('正在布置'+landNames[tag])
 special.push({tag,g:create(landNames[tag],make)})
 }
 camera.far=6600;camera.updateProjectionMatrix()
 let mapURL='',instant=true,needsShadow=true,prevShadow=V(0,0,0),shadowAge=0
 const close=new Map(),grass=new Map(),qualityGround=new Map()
 function streamTiles(pos,above){
 let pressure=instant?5:1
 let wanted=fields.map(t=>[t,hypot(pos.x-t.x,pos.z-t.z)]).sort((a,b)=>a[1]-b[1])
 for(let [t,d] of wanted){
 const key=t.key
 if(d>365||above>279){
 if(close.has(key)){clearGroup(close.get(key));close.delete(key)}
 if(qualityGround.has(key)){clearGroup(qualityGround.get(key));qualityGround.delete(key)}
 }
 if(d<223&&above<126&&pressure>0&&!qualityGround.has(key)){
 let g=create('近景坡面',b=>groundTile(b,t.i,t.j,108))
 qualityGround.set(key,g);pressure--
 }
 if(d<288&&above<128&&pressure>0&&!close.has(key)){
 close.set(key,create('林下层',b=>nearForest(b,t.i,t.j)))
 pressure--
 }
 let lod=qualityGround.get(key)
 t.g.visible=!lod&&pos.y<2600&&(above>138||d<1230)
 if(lod)lod.visible=pos.y<2600
 }
 for(let [key,g] of grass){
 let [ix,iz]=key.split(',').map(Number)
 if(hypot((ix+.5)*54-pos.x,(iz+.5)*54-pos.z)>104||above>57){clearGroup(g);grass.delete(key)}
 }
 if(above<47&&hypot(pos.x,pos.z)>105){
 let x=floor(pos.x/54),z=floor(pos.z/54)
 for(let i of [x,x-1,x+1])for(let j of [z,z-1,z+1]){
 let key=i+','+j
 if(!grass.has(key)&&pressure>0&&hypot((i+.5)*54-pos.x,(j+.5)*54-pos.z)<85){
 grass.set(key,create('林下草丛',b=>forestFloor(b,i,j)));pressure--
 }
 }
 }
 instant=false
 }
 const status=document.createElement('div');status.id='coords';document.getElementById('ui').appendChild(status)
 let frame=0
 function update(pos,dt,night){
 let {x,y,z}=pos,alt=max(0,y-max(height(x,z),water))
 let range=hypot(x,z),far=ss(70,360,alt),level=ss(275,1000,y)
 let shrine=ss(225,145,range)*ss(181,75,y)
 let inGorge=ss(123,47,dist(x,z,'gorge'))*ss(115,37,alt)
 let bottom=ss(115,27,alt)
 app.pu.density.value=mix(mix(.00248,.00076,far),.00365,shrine)+inGorge*.009-level*.00029
 app.pu.haze.value=.119+shrine*.18+inGorge*.145
 app.pu.strength.value=(1.-far*.91)*(.77+.24*shrine)
 let near=.14+ss(30,312,alt)*.86+level*1.1
 camera.near=near;camera.far=6200+level*10000;camera.updateProjectionMatrix()
 crossingView.visible=hypot(x-121,z-406)<874&&y<680
 waterway.visible=y<940
 core[0].visible=range<1450&&y<1065
 core[1].visible=range<222&&y<184
 if(core[2])core[2].visible=range<203&&y<199
 high.visible=y<1620;rim.visible=y<2500;sky.visible=y>4900
 tall.visible=y>156||range>170
 city.visible=y<872&&dist(x,z,'market')<1620
 city.update(pos)
 for(let {g,tag} of special)g.visible=dist(x,z,tag)<(tag==='pool'?662:tag==='market'?721:325)&&y<481
 for(let {g,x:tx,z:tz} of trees)g.visible=(alt>151||hypot(tx-x,tz-z)<1210)&&y<1841
 streamTiles(pos,alt)
 shadowAge+=dt
 if(needsShadow||pos.distanceTo(prevShadow)>67&&shadowAge>.66&&alt<211){
 let center=shrine>.65?V(0,29,43):pos.clone().addScaledVector(up,16)
 let size=alt>180?273:shrine>.65?111:93
 app.bake(center,size);prevShadow.copy(pos);shadowAge=0;needsShadow=false
 }
 if(frame++%10===0)status.textContent='X '+Math.round(x)+'　Z '+Math.round(z)+'　/　高度 '+Math.round(y)+' m'
 }
 return {spots:sights,update,fields,trees,residents,qualityGround,grass,close,
 info:'东西 4,000 米，南北 2,500 米。以青穹为原点，北为 −Z。设定集明确地貌和地点，具体位置由场景设计补全。藤城分布 '+residents.count.toLocaleString()+' 座街区树屋，夜市另建。按一丈约 3.33 米推演母树高度。按 M 查看地图，点地形可跳转。',
 speed(p,fast){let h=p.y-max(height(p.x,p.z),water);return (fast?7.5:1)*mix(9,122,ss(7,340,h))},
 ground(p){return height(p.x,p.z)},
 bound(p){p.x=clamp(p.x,-W/2,W/2);p.z=clamp(p.z,-D/2,D/2);let h=height(p.x,p.z);if(p.y<h+11)h=max(h,meshHeight(p.x,p.z));p.y=clamp(p.y,h+.82,10480)},
 visit(){instant=true;needsShadow=true},
 map(cam){
 mapURL||=reliefMap()
 const mark=(x,z)=>'left:'+(x/W+.5)*100+'%;top:'+(z/D+.5)*100+'%'
 return '<div class="atlas" style="background-image:url('+mapURL+')">'+labels.map((t,i)=>'<button data-place="'+indices[i]+'" style="'+mark(...landmarks[t])+'">'+landNames[t]+'</button>').join('')+'<i style="'+mark(cam.position.x,cam.position.z)+'"></i></div><div class="mapnote"><span>北 ↑　 4 × 2.5 km</span><span>点地图任意位置前往</span></div>'
 },
 bindMap(jump){
 let el=document.querySelector('.atlas')
 el.onclick=e=>{
 if(e.target!==el)return
 let a=el.getBoundingClientRect(),x=((e.clientX-a.x)/a.width-.5)*W,z=((e.clientY-a.y)/a.height-.5)*D
 jump(onLand(x,z))
 }
 },
 moveTo(p,cam){cam.position.copy(p);cam.position.z+=56;cam.position.y+=112;this.bound(cam.position);this.visit()}
 }
}
