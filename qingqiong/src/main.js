import {Batch,V,T,srand,rot,clamp,ss,mix,abs,hypot,PI,up,min,max} from './mesh.js'
import {createRenderer,origin,tilt,lens} from './render.js'
import {natureShapes} from './leaf.js'
import {hero} from './tree.js'
import {valley,floorY} from './valley.js'
import {life,understory} from './life.js'
import {ambience} from './sound.js'
import {buildWorld} from './world.js'
import {freight} from './loadbay.js'
import {skimmers} from './skimmers.js'
import {wavefield} from './wavefield.js'
import {cataracts} from './torrent.js'
import {crowd} from './customers.js'
import {residents} from './inhabitants.js'
import {walkways,homes} from './dwell.js'
import {birds} from './wings.js'
import {deerTrail} from './herd.js'
import {fen} from './pond.js'
import {watershed} from './watershed.js'
import {poolRange as waterRange,tide} from './basin.js'
import {seasons} from './weather.js'
import {panorama} from './orbit.js'
import {reference} from './reference.js'
import {createDetail} from './detail.js'
import {comparison} from './compare.js'
import {walking} from './walking.js'
import {ascent} from './ascent.js'
const $=id=>document.getElementById(id),canvas=$('view'),body=document.body,world=body.dataset.world==='1'
const html=(id,value)=>$(id).innerHTML=value
const icon=(key,label='')=>'<svg aria-hidden="true"><use href="#'+key+'"/></svg>'+label
const set=(id,key,title,label='')=>{html(id,icon(key,label));$(id).title=title;$(id).setAttribute('aria-label',title)}
for(let b of document.querySelectorAll('[data-icon]'))set(b.id,b.dataset.icon,b.title)
let timer=0
function note(text,dt=2300){
 $('notice').textContent=text;$('notice').style.opacity=1
 clearTimeout(timer);timer=setTimeout(()=>$('notice').style.opacity=0,dt)
}
const mainSpots=[
 ['青穹殿','幽谷层','母树全景',[0,1.82,132],[0,34.028,0],lens,[1.4,3.23,110],[0,29.6,2]],
 ['鹿鸣坡','幽谷层','青鬃鹿与云纹豹',[3.45,2.72,119.2],[7.893,2.52,114],34,[4.28,3.12,119.87],[7.84,2.665,114]],
 ['万兽盟约','藤城层','青穹殿近景',[-4,14.12,91.85],[0,17,34],35,[6.53,17.96,86.23],[0,17.5,32]],
 ['西枝悬居','藤城层','屋底与承重索',[-41,21.2,46.17],[-49,30.18,12],40,[-51,26.79,35.7],[-50,30.1,12]],
 ['东枝藤桥','藤城层','萤火灯与栈道',[43.1,19.89,55.61],[44.47,29.23,10.6],43,[49.55,24.69,38.82],[51.51,29.326,13.1]],
 ['听雨潭','幽谷层','石亭与锦鲤',[-46.51,6.87,60.47],[-49,.14,31.3],39,[-55.4,8.84,60.4],[-49.2,.21,31.9]],
 ['潭底','幽谷层','水草鱼群',[-54.6,-7.19,41.63],[-42.21,-3.11,43.13],69,[-49.6,-6.72,43.7],[-40.04,-4.13,41.2]],
 ['万藤之上','冠下枝层','下层枝冠',[0,44,93],[0,46,0],46,[-17,51,78],[0,40,0]],
 ['灯下人家','藤城层','林灵的家与商路',[-52.13,28.49,24.77],[-47.4,28.17,12.9],53,[-48.61,28.53,19.79],[-47.39,28.4,13.1]],
 ['盟约门厅','藤城层','穿过拱门进入树腹',[.12,8.63,62.51],[0,8.53,48.11],51,[.011,8.44,45.79],[0,8.47,39.1]],
 ['潭上飞瀑','幽谷层','树根与落水',[-66.9,-1.29,46],[-48,1.41,21],57,[-62.99,-1.17,44.6],[-48.99,1.48,21]],
 ['树腹阶廊','藤城层','沿内梯前往草木房',[3.01,8.45,45.4],[3.01,12.5,36.3],68,[3.01,13.81,33.74],[0,13.76,32.53]],
 ['青穹正殿','藤城层','藏在树心的盟约书库',[-.74,25.41,23.33],[0,25.31,13.87],63,[.96,25.4,17.21],[0,25.45,13.61]],
 ['东根小筑','藤城层','树根间的小屋',[12.46,11.964,53.91],[10.94,12.26,43.68],43,[12.32,12.24,48.21],[10.96,12.12,43.37]],
 ['荷间微雨','幽谷层','近看树蛙与蜻蜓，轻点水面',[-53.246,-4.407,39.061],[-52.791,-4.517,38.482],34,[-53.051,-4.372,39.098],[-52.791,-4.515,38.439]],
 ['飞瀑溅玉','幽谷层','水雾与回流',[-59.51,-2.24,18.9],[-59.142,1.334,5.84],58,[-60.364,-2.83,14.138],[-58.471,1.64,5.632]],
 ['双涧落珠','幽谷层','东潭与雨燕',[53.52,-2.67,-12.621],[61.21,.819,-24.221],64,[55.023,-2.79,-13.317],[61.84,.45,-24.17]],
 ['林径鹿影','幽谷层','青鬃鹿母子',[1.49,1.478,155.026],[.546,1.573,144.8],43.6,[1.456,1.365,154.613],[.558,1.461,144.14]]
]
const nextFrame=()=>new Promise(r=>requestAnimationFrame(r))
async function run(){
 if(window.viewReady&&!await window.viewReady)return
 window.stage('正在解码木纹与模型',65)
 let app=await createRenderer(canvas,world)
 const {renderer,material,camera,scene}=app
 window.stage('正在铺设藤桥与树屋',72)
 await nextFrame()
 natureShapes()
 let groups=[]
 for(let build of [hero,valley,understory]){
 let b=new Batch(scene,material,build.name);build(b,world);groups.push(b.finish());await nextFrame()
 }
 homes.slice(0,11).forEach(({p,d},i)=>app.u.porches.value[i].copy(p).add(V(0,1.586,d*.219)))
 app.wave=wavefield(app,floorY)
 const pond=fen(app),currents=watershed(app),wingbeat=birds(app),townfolk=residents(app),cranes=freight(app)
 const cascades=cataracts(app,world),marsh=skimmers(app),deer=deerTrail(app)
 const adaptive=createDetail([...groups,app.lilyBed])
 app.resize();const leafWings=life(app)
 window.stage('正在计算水面与林间日光',84)
 await nextFrame();await app.precompile()
 window.stage('正在生成近景阴影',92)
 await nextFrame();app.bake()
 let region=null
 if(world){window.stage('正在铺设林海地形',95);region=await buildWorld(app,groups)}
 const trade=world?crowd(app,region.residents):null
 const spots=region?.spots||mainSpots
 let n=0,fps=0,start=performance.now(),last=0,clock=0,idx=0,night=0,targetNight=0,sound=null
 let trek=false,miles=0,pace=1,rest=false
 let scale=1,tour=false,tourTime=0,transition=0,pending=null,quality='自动',capture=false
 let activeKeys=new Set(),pointers=new Map(),stick=V(),vel=V(),dolly=0,autoScale=1,slow=0
 let yaw=0,pitch=tilt,goalYaw=yaw,goalPitch=pitch,baseFov=lens
 const orbit=panorama(app,world,note)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const walker=walking(app,{set,note,menu:openPanel,icon,reduced,
 step:(tile,right,v)=>sound?.step(tile,right,v),
 turn:(target,angle,instant=false)=>{
 let d=target-yaw
 goalYaw=yaw+Math.atan2(Math.sin(d),Math.cos(d));goalPitch=angle
 if(instant){yaw=goalYaw;pitch=goalPitch;camera.rotation.set(pitch,yaw,0,'YXZ')}
 }})
 function stepOff(){
 if(!walker.active)return
 walker.leave();dolly=0;vel.set(0,0,0);camera.near=.14;camera.updateProjectionMatrix()
 }
 function onFoot(){
 hideHint();stop()
 if(walker.active){stepOff();return}
 let turnBack=orbit.active
 if(turnBack)god()
 if(!world){app.pu.density.value=.0037;app.pu.haze.value=.35;app.pu.strength.value=1}
 pending=null;transition=0;$('veil').style.opacity=0
 dolly=0;vel.set(0,0,0);stick.set(0,0,0);baseFov=65
 if(world&&turnBack)region.visit(1,V(0,1,79))
 walker.enter(turnBack);camera.near=.073;resize()
 }
 $('walk').onclick=onFoot
 $('exitFoot').onclick=stepOff
 function resize(){
 app.resize(scale)
 const a=camera.aspect
 let f=baseFov
 {
 if(body.classList.contains('paint'))f=lens
 else if(!idx&&!world&&!orbit.active&&!walker.active)f=2*Math.atan(Math.tan(lens*Math.PI/360)*clamp((1280/546)/a,.95,1.69))*180/PI
 else if(a<1.56)f=clamp(f*Math.pow(1.56/a,.39),f,79)
 }
 camera.fov=f;camera.updateProjectionMatrix()
 if(body.classList.contains('paint'))compare.update()
 }
 function look(p,q){
 camera.position.copy(p);camera.lookAt(q);camera.rotation.reorder('YXZ')
 goalYaw=yaw=camera.rotation.y;goalPitch=pitch=camera.rotation.x
 }
 function label(){
 let [name,area]=spots[idx]
 $('name').textContent=name;$('area').textContent=area
 $('number').textContent=String(idx+1).padStart(2,'0')+' / '+String(spots.length).padStart(2,'0')
 $('indicator').textContent=tour?'巡游中':''
 set('art','focus','高清原画','高清原画')
 set('tour',tour?'pause':'play',tour?'停止巡游':'开始巡游',tour?'暂停':'巡游')
 }
 function light(on){
 targetNight=on?1:0
 set('light',on?'moon':'sun',on?'切换日光':'切换月夜')
 }
 function place(i){
 stepOff()
 if(orbit.active)orbit.set(false)
 if(!world){app.pu.density.value=.0037;app.pu.haze.value=.35;app.pu.strength.value=1}
 idx=(i+spots.length)%spots.length
 let [,,,p,q,f]=spots[idx]
 vel.set(0,0,0);dolly=0;stick.set(0,0,0);baseFov=f
 look(V(...p),V(...q))
 if(!world&&idx===0){pitch=goalPitch=tilt;yaw=goalYaw=0}
 if(world&&spots[idx][8]!=null){light(spots[idx][8]);night=targetNight}
 if(world)region.visit(idx,camera.position)
 tourTime=0;resize();label()
 }
 function cut(i,instant=false){
 $('drawer').close();hideHint()
 
 if(instant||reduced){pending=null;transition=0;place(i);$('veil').style.opacity=0}
 else {pending=()=>place(i);transition=1}
 }
 function stop(){
 if(tour){tour=false;label()}
 if(trek){
 trek=false;body.classList.remove('tracing');$('journey').hidden=true;$('browse').hidden=false
 $('enter').setAttribute('aria-pressed','false');$('enter').querySelector('span').textContent='入殿'
 const name=$('name').textContent
 label();$('area').textContent='青穹殿';$('number').textContent='自由飞行';$('name').textContent=name
 }
 
 }
 function jump(i,instant=false){stop();cut(i,instant)}
 function trace(dt,force=false){
 if(!trek||rest&&!force)return
 let d=ascent.distance
 miles=min(d,miles+dt*pace*ascent.speed(miles))
 let {p,q,place:stage,fov}=ascent.pose(miles,reduced)
 look(p,q);baseFov=fov
 camera.fov=camera.aspect<1.2?min(fov+11,80):fov;camera.updateProjectionMatrix()
 $('trail').value=1000*miles/d
 let meter=Math.round(miles)+' / '+Math.round(d)+' m'
 if($('number').textContent!==meter)$('number').textContent=meter
 if($('name').textContent!==stage)$('name').textContent=stage
 if(miles===d&&!rest){pauseHere(true);note('已到青穹正殿　·　拖动环顾或自由飞行')}
 }
 function pauseHere(pause){
 rest=pause
 set('march',rest?'play':'pause',rest?miles>=ascent.distance?'重新入殿':'继续步行':'暂停步行')
 }
 function enter(){
 stepOff()
 if(trek){stop();return}
 stop();hideHint()
 let begin=()=>{
 $('notice').style.opacity=0;place(world?1:9);trek=true;body.classList.add('tracing')
 $('journey').hidden=false;$('browse').hidden=true
 $('enter').setAttribute('aria-pressed','true');$('enter').querySelector('span').textContent='离开'
 $('area').textContent='沿阶入殿'
 miles=0;pauseHere(reduced);trace(0,true)
 }
 if(reduced){pending=null;transition=0;$('veil').style.opacity=0;begin()}
 else{pending=begin;transition=1}
 }
 $('enter').onclick=enter
 $('leave').onclick=stop
 $('march').onclick=()=>{if(miles===ascent.distance)miles=0;pauseHere(!rest)}
 $('pace').onclick=()=>{pace=pace===1?1.5:pace===1.5?2:pace===2?.65:1;$('pace').textContent=pace+'×'}
 $('trail').oninput=()=>{miles=Number($('trail').value)*ascent.distance/1000;trace(0,true)}
 const compare=world?null:comparison(app,()=>{
 activeKeys.clear();pointers.clear()
 jump(0,true)
 light(false);night=0
 if(climate.current!==0)climate.choose(0)
 $('notice').style.opacity='0'
 },()=>{resize();hideHint()},()=>app.resize(scale))
 const art=reference(compare)
 function patrol(){
 if(walker.active){walker.pause();return}
 if(trek){$('march').click();return}
 if(tour){stop();return}
 
 tour=true;cut(idx);label()
 }
 function hideHint(){$('hint').classList.remove('show')}
 function hideUI(){
 body.classList.toggle('hidden')
 if(body.classList.contains('hidden'))note('轻点画面或按 H 恢复界面',1450)
 }
 function full(){if(document.fullscreenElement)document.exitFullscreen();else if(body.requestFullscreen)body.requestFullscreen().catch(()=>note('当前浏览器不支持全屏'));else hideUI()}
 const climate=seasons(app,openPanel,note,reduced)
 function god(){
 stepOff()
 stop();hideHint()
 if(orbit.active){
 orbit.set(false)
 if(!world){app.pu.density.value=.0037;app.pu.haze.value=.35;app.pu.strength.value=1}
 yaw=goalYaw=camera.rotation.y;pitch=goalPitch=camera.rotation.x
 }else{
 pending=null;transition=0;$('veil').style.opacity=0
 dolly=0;vel.set(0,0,0);baseFov=49;orbit.set(true)
 }
 resize()
 }
 $('orbit').onclick=god
 function openPanel(title,content){
 stop();hideHint();$('drawer').querySelector('h2').textContent=title;html('panel',content);$('drawer').showModal()
 }
 function choose(){
 openPanel(world?'林海舆图':'观景点', (region?region.map(camera):'')+spots.map(([name,,hint],i)=>'<button class="spot" aria-current="'+(i===idx)+'" data-place="'+i+'"><em>'+String(i+1).padStart(2,'0')+'</em><b>'+name+'</b><span>'+hint+'</span>'+icon('next')+'</button>').join(''))
 for(let b of document.querySelectorAll('[data-place]'))b.onclick=()=>jump(+b.dataset.place)
 if(region)region.bindMap(p=>{pending=()=>{place(0);region.moveTo(p,camera);look(camera.position.clone(),p);$('name').textContent='林海漫游';$('number').textContent='10 km²'};transition=1;$('drawer').close()})
 }
 function help(){
 openPanel('林间行记','<strong>自由步行</strong><p>按 B 落到附近的步道，W A S D 行走，拖动环顾。双击一块地板，或点「步行去哪里」选择房间和悬屋。沿途按空格暂停，拖动画面或推摇杆接管。再按 B 进入自由飞行。</p><strong>沿阶入殿</strong><p>按 J 从树根石阶走进门厅，沿树腹楼梯上到正殿。空格暂停，拖动进度条可回看，点速度切换快慢。拖动画面或用方向键 W A S D 接管镜头。</p><strong>上帝视角</strong><p>G 切换上帝视角和自由飞行。拖动环绕，右键平移，滚轮缩放，双击指定环绕中心。手机可用双指缩放和平移。俯视时可隐藏树冠。按 X 剖开母树，点选楼层或拖动高度，查看四间殿室、东侧小屋和树腹内梯。</p><strong>移动与取景</strong><p>拖动环顾，滚轮或双指推近拉远。W A S D 移动，Q 降低，E 升高，按住 Shift 加速。手机可用左侧摇杆与右侧升降键。</p><strong>观景</strong><p>按 M 选地点，方向键依次切换，空格巡游。H 隐藏界面，F 全屏，R 回起点。</p><strong>时令与声景</strong><p>按 T 选天气或开启四季轮转，N 切换昼夜。轻点听雨潭水面，看涟漪散开。打开右上角的声音，潜入潭中再浮出水面，听听变化。</p><strong>'+(world?'苍穹林海 · 10 km²':'青穹殿 · 万兽盟约')+'</strong><p>'+(region?region.info:'殿室按 3 米一层设计，层间保留树体和承重空间。内部格局与背面按画面推定。双道抱箍环抱活枝，主索提起底梁，后方交叉索限制侧摆。按 C 拖动对照原画与实时画面。可选正殿、门厅、东西枝或鹿鸣坡放大。高清原画支持双击和双指缩放。未画出的部分依据设定补全。')+'</p><strong>渲染分辨率</strong><div class="options">'+['流畅','自动','精细'].map(q=>'<button aria-pressed="'+(quality===q)+'">'+q+'</button>').join('')+'</div><p id="perf"></p><button id="save">'+icon('camera')+'保存场景截图</button>')
 for(let b of document.querySelectorAll('.options button'))b.onclick=()=>{
 quality=b.textContent;scale=quality==='流畅'?.65:quality==='精细'?1.32:autoScale
 resize()
 for(let t of document.querySelectorAll('.options button'))t.setAttribute('aria-pressed',String(t===b))
 }
 $('save').onclick=()=>capture=true
 }
 $('places').onclick=choose;$('reset').onclick=()=>jump(0)
 $('tour').onclick=patrol;$('info').onclick=help
 $('dismiss').onclick=()=>$('drawer').close()
 $('drawer').onclick=e=>{if(e.target===$('drawer'))$('drawer').close()}
 $('back').onclick=()=>jump(idx-1);$('forward').onclick=()=>jump(idx+1)
 $('light').onclick=()=>{;light(!targetNight)}
 $('art').onclick=()=>{stop();hideHint();art()}
 $('clean').onclick=hideUI;$('full').onclick=full
 $('snap').onclick=()=>capture=true
 $('audio').onclick=()=>{
 sound??=ambience()
 app.dipCall=p=>{
 const d=p.distanceTo(camera.position)
 if(d>28||p.y>camera.position.y+.1)return
 let local=camera.worldToLocal(p.clone()).normalize()
 sound.dip(local.x,d)
 }
 let a=sound.toggle()
 set('audio',a?'sound':'mute',a?'关闭林间声音':'开启林间声音')
 }
 const link=$('switch')
 link.hidden=false;link.href=world?'index.html':'world.html'
 link.querySelector('span').textContent=world?'青穹殿':'探索林海'
 if(world){set('places','map','林海舆图','舆图');link.querySelector('use').setAttribute('href','#home')}
 if(location.hostname==='htmlpreview.github.io')link.href=location.href.replace(/(world|index)\.html(?:#.*)?$/,world?'index.html':'world.html')
 $('hint').textContent=app.mobile?'拖动环顾　·　双指缩放　·　摇杆飞行':'拖动环顾　·　滚轮推近　·　W A S D 飞行'
 window.addEventListener('resize',resize)
 window.addEventListener('blur',()=>{activeKeys.clear();pointers.clear();stick.set(0,0,0)})
 document.addEventListener('keydown',e=>{
 if(compare?.on()||$('drawer').open||document.getElementById('reference').open||e.ctrlKey||e.altKey||e.metaKey)return
 let k=e.code
 if(['sectionY','trail'].includes(e.target.id)&&k.startsWith('Arrow'))return
 if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ'].includes(k)){stop();hideHint()}
 activeKeys.add(k)
 if(k==='Space')patrol()
 if(k==='KeyC')compare?.show()
 if(k==='KeyG')god()
 if(k==='KeyJ')enter()
 if(k==='KeyB')onFoot()
 if(k==='KeyX'){if(!orbit.active)god();orbit.inspect(!orbit.section)}
 if(k==='KeyT')climate.open()
 if(k==='KeyH')hideUI()
 if(k==='KeyF')full()
 if(k==='KeyN')$('light').click()
 if(k==='KeyM')choose()
 if(k==='ArrowRight'||k==='ArrowDown')jump(idx+1)
 if(k==='ArrowLeft'||k==='ArrowUp')jump(idx-1)
 if(k==='Home'||k==='KeyR')jump(0)
 if(k==='Escape'){stop();stepOff();body.classList.remove('hidden')}
 })
 document.addEventListener('keyup',e=>activeKeys.delete(e.code))
 function touchPond(e){
 const rect=canvas.getBoundingClientRect(),p=camera.position
 let u=(e.clientX-rect.x)/rect.width,v=1-(e.clientY-rect.y)/rect.height
 let d=V(u*2-1,v*2-1,.51).unproject(camera).sub(p).normalize()
 if(d.y>-.000054)return false
 for(let y of (world?[tide,-9]:[tide])){
 let t=(y-p.y)/d.y,pt=p.clone().addScaledVector(d,t)
 if(t<=0||t>404)continue
 if(y===tide){
 if(waterRange(pt.x,pt.z)>1.143||floorY(pt.x,pt.z)>y+.101)continue
 }else if(region.ground(pt)>y+.05||waterRange(pt.x,pt.z)<1.22)continue
 let solid=app.pick(u,v)
 // Allow floating pads and the small fish near the surface to move.
 if(solid&&solid.distanceTo(p)<t-.51&&solid.y>y+.354)return false
 cascades.splash(pt,clock,y===tide?1.33:1.59)
 if(y===tide)app.wave.pulse(pt.x,pt.z,-.151,.304)
 sound?.splash(u*1.72-.86,t)
 return true
 }
 return false
 }
 let lastTap=0
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.ondblclick=e=>{if(orbit.active)orbit.focus(e.clientX,e.clientY);else if(walker.active)walker.pick(e.clientX,e.clientY)}
 canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:0,pan:e.button>0||e.shiftKey});hideHint()
 }
 canvas.onpointermove=e=>{
 let p=pointers.get(e.pointerId)
 if(!p)return
 let dx=e.clientX-p.x,dy=e.clientY-p.y
 p.moved+=abs(dx)+abs(dy)
 if(p.moved>2){stop();if(walker.active)walker.cancel()}
 if(pointers.size===2){
 let other=[...pointers.values()].find(x=>x!==p)
 let change=hypot(other.x-e.clientX,other.y-e.clientY)-hypot(other.x-p.x,other.y-p.y)
 if(orbit.active){orbit.wheel(-change*3.7);orbit.move(dx*.5,dy*.5,true)}
 else if(walker.active)walker.scroll(change*.012)
 else dolly+=change*.081
 }else{
 if(orbit.active){orbit.move(dx,dy,p.pan);p.x=e.clientX;p.y=e.clientY;return}
 let k=camera.fov*PI/180/canvas.clientHeight
 goalYaw+=k*dx;goalPitch=clamp(goalPitch+k*dy,-1.53,1.53)
 }
 p.x=e.clientX;p.y=e.clientY
 }
 canvas.onpointerup=canvas.onpointercancel=e=>{
 if(e.type==='pointerup'&&pointers.get(e.pointerId)?.moved<5&&pointers.size===1){
 if(!touchPond(e)&&body.classList.contains('hidden'))hideUI()
 }
 if((orbit.active||walker.active)&&e.pointerType==='touch'&&pointers.get(e.pointerId)?.moved<4&&pointers.size===1){
 let t=performance.now();if(t-lastTap<322){if(walker.active)walker.pick(e.clientX,e.clientY);else orbit.focus(e.clientX,e.clientY)}lastTap=t
 }
 pointers.delete(e.pointerId)
 }
 canvas.addEventListener('wheel',e=>{e.preventDefault();stop();hideHint();if(orbit.active){orbit.wheel(clamp(e.deltaY*(e.deltaMode===1?24:1),-386,386));return}if(walker.active){walker.scroll(-clamp(e.deltaY*(e.deltaMode===1?24:1),-136,136)*.009);return}dolly-=clamp(e.deltaY*(e.deltaMode===1?24:1),-144,144)*.044},{passive:false})
 const joystick=$('stick')
 function joy(e){
 let box=joystick.getBoundingClientRect()
 stick.set((e.clientX-box.x-box.width/2)/30,0,(e.clientY-box.y-box.height/2)/30).clampLength(0,1)
 joystick.children[0].style.transform='translate('+stick.x*22+'px,'+stick.z*22+'px)'
 }
 joystick.onpointerdown=e=>{stop();hideHint();joystick.setPointerCapture(e.pointerId);joy(e)}
 joystick.onpointermove=e=>{if(joystick.hasPointerCapture(e.pointerId))joy(e)}
 joystick.onlostpointercapture=()=>{stick.set(0,0,0);joystick.children[0].style.transform='none'}
 for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{stop();b.setPointerCapture(e.pointerId);activeKeys.add(b.dataset.key)}
 b.onlostpointercapture=()=>activeKeys.delete(b.dataset.key)
 }
 function fly(dt){
 const key=k=>+activeKeys.has('Key'+k),fast=activeKeys.has('ShiftLeft')||activeKeys.has('ShiftRight')
 let delta=V(key('D')-key('A')+stick.x,key('E')-key('Q'),key('S')-key('W')+stick.z)
 const pos=camera.position
 if(orbit.active){
 orbit.tick(dt,delta,fast)
 if(!world){
 let w=ss(42,270,Math.max(pos.y,hypot(pos.x,pos.z)*.62))
 app.pu.density.value=mix(.0031,.00088,w)
 app.pu.haze.value=.216-w*.122;app.pu.strength.value=1-w*.72
 }
 return
 }
 pitch=mix(pitch,goalPitch,1-Math.exp(-dt*23));yaw=mix(yaw,goalYaw,1-Math.exp(-dt*23))
 camera.rotation.set(pitch,yaw,0,'YXZ')
 if(walker.active){walker.tick(dt,delta,fast,yaw);return}
 let dir=camera.getWorldDirection(V())
 let speed=world?region.speed(pos,fast):fast?25:7.5
 let v=V(Math.cos(yaw),0,-Math.sin(yaw)).multiplyScalar(delta.x).addScaledVector(dir,-delta.z).addScaledVector(up,delta.y).clampLength(0,1).multiplyScalar(speed)
 vel.lerp(v,1-Math.exp(-dt*9.5))
 let dist=dolly*(1-Math.exp(-dt*9));dolly-=dist
 pos.addScaledVector(vel,dt).addScaledVector(dir,dist*(world?min(24,speed/12):1))
 if(world)region.bound(pos)
 else{
 pos.x=clamp(pos.x,-246,246);pos.z=clamp(pos.z,-241,247)
 pos.y=clamp(pos.y,floorY(pos.x,pos.z)+.48,343)
 }
 }
 function show(dt){
 const [,,,p,q,f,p2,q2]=spots[idx]
 tourTime+=dt
 let t=ss(0,11,tourTime)
 look(V(...p).lerp(V(...p2),t),V(...q).lerp(V(...q2),t))
 if(tourTime>=11&&!pending)cut(idx+1)
 }
 let reset=false,guard
 canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault()
 reset=true
 let panel=$('loader')
 panel.hidden=false;panel.style.opacity=1;panel.style.pointerEvents='auto'
 window.stage('正在恢复场景与光影',81)
 guard=setTimeout(()=>{if(reset)window.bootError('图形设备未恢复，请关闭占用显存的程序再重试。')},24000)
 })
 canvas.addEventListener('webglcontextrestored',()=>{
 clearTimeout(guard)
 if(quality==='自动'){scale=autoScale=.79;resize()}
 app.resume();reset=false
 $('retry').hidden=true
 note('已恢复画面')
 requestAnimationFrame(()=>{
 $('loader').style.opacity=0;$('loader').style.pointerEvents='none'
 setTimeout(()=>{if(!reset)$('loader').hidden=true},670)
 })
 })
 function tick(t){
 if(reset)return
 let dt=min(.078,max(.001,(t-last)/1000));last=t;clock+=dt
 if(transition>0){
 transition=max(0,transition-dt*1.28)
 if(transition<=.5&&pending){pending();pending=null}
 $('veil').style.opacity=String(ss(0,.43,.5-abs(transition-.5)))
 }
 if(!compare?.on()){if(trek)trace(dt);else if(tour)show(dt);else fly(dt)}
 night=mix(night,targetNight,1-Math.exp(-dt*2.5))
 if(region)region.update(camera.position,dt,night)
 cascades(camera.position);wingbeat(clock,camera.position);deer(clock,camera.position)
 leafWings(clock,camera.position);marsh(clock,camera.position);pond(clock,camera.position);app.wave.tick(clock,dt,camera.position);currents(clock,camera.position)
 townfolk(clock,camera.position);cranes(clock,camera.position);trade?.(clock,camera.position)
 let thunder=climate.tick(dt,clock)
 sound?.tick(night,app.u.rain.value,app.u.wind.value,thunder,camera.position)
 if(document.getElementById('reference').open){start=t;n=0;return}
 adaptive(camera.position,camera.fov,canvas.height,camera.view?.enabled?camera.view.fullWidth/camera.view.width:1)
 app.draw(clock,night)
 if(capture){
 capture=false
 canvas.toBlob(blob=>{if(blob){let link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='焰穹纪-'+$('name').textContent+'.png';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)}})
 }
 n++
 if(t-start>=950){
 fps=Math.round(n*1000/(t-start));start=t;n=0
 if($('perf'))$('perf').textContent=canvas.width+' × '+canvas.height+'　'+fps+' FPS'
 if(fps<29)slow++;else slow=0
 if(slow>1&&quality==='自动'&&autoScale>.64){
 scale=autoScale=max(.62,autoScale*.82);resize();slow=0
 }
 }
 }
 place(0);light(false)
 function freeze(res=1){
 renderer.setAnimationLoop(null)
 pending=null;transition=0;vel.set(0,0,0);dolly=0
 if(orbit.active)orbit.set(false)
 stop();idx=1;clock=0;last=start=0;quality='精细';scale=res;resize()
 }
 function frame(p,q,f,dt=1/60,nightfall=null){
 if(nightfall!==null)night=targetNight=nightfall
 look(V(...p),V(...q));camera.fov=f;camera.updateProjectionMatrix()
 tick(last+dt*1000)
 }
 window.qa={walker,ascent,walkways,homes,climate,orbit,ready:true,app,jump,region,freeze,frame,fly,go:(p,q,f=45)=>{stop();baseFov=f;idx=1;look(V(...p),V(...q));resize()},stats:()=>[fps,renderer.info.render.calls,renderer.info.render.triangles,canvas.width,canvas.height,...camera.position.toArray().map(x=>x.toFixed(1))].join(' '),floorY}
 renderer.setAnimationLoop(tick)
 await nextFrame();await nextFrame()
 window.stage('正在进入'+(world?'苍穹林海':'青穹殿'),100)
 $('loader').style.opacity=0;$('loader').style.pointerEvents='none'
 setTimeout(()=>{if(reset)return;$('loader').hidden=true;if(!tour&&!orbit.active&&!trek&&!walker.active)$('hint').classList.add('show');setTimeout(hideHint,4800)},750)
}
run().catch(e=>{console.error(e.stack);window.bootError('无法启动三维场景。请使用开启硬件加速、支持 WebGL 2 的新版 Chrome 或 Edge。')})
