import {Batch,V,T,srand,rot,clamp,ss,mix,abs,hypot,PI,up,min,max} from './mesh.js'
import {createRenderer,origin,tilt,lens} from './render.js'
import {natureShapes} from './leaf.js'
import {hero} from './tree.js'
import {valley,floorY} from './valley.js'
import {life,understory} from './life.js'
import {ambience} from './sound.js'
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
 ['鹿鸣坡','幽谷层','青鬃鹿与云纹豹',[3.45,2.72,119.2],[7.55,2.49,114],34,[4.28,3.12,119.87],[7.5,2.66,114]],
 ['万兽盟约','藤城层','青穹殿近景',[-8,13,85],[0,17,34],39,[8,19,77],[0,17.5,32]],
 ['西枝悬居','藤城层','屋底与承重索',[-42,16,39],[-50,22,13],43,[-40,20.7,37],[-49,22,13]],
 ['东枝藤桥','藤城层','萤火灯与栈道',[49,26,30],[42,20,10],44,[43,24,27],[46,21,10]],
 ['万藤之上','冠下枝层','下层枝冠',[0,44,93],[0,46,0],46,[-17,51,78],[0,40,0]]
]
const nextFrame=()=>new Promise(r=>requestAnimationFrame(r))
async function run(){
 let app=await createRenderer(canvas,world)
 const {renderer,material,camera,scene}=app
 $('progress').textContent='正在铺设藤桥与树屋'
 await nextFrame()
 natureShapes()
 let groups=[]
 for(let build of [hero,valley,understory]){
 let b=new Batch(scene,material,build.name);build(b);groups.push(b.finish());await nextFrame()
 }
 app.resize();app.bake();app.survey();life(app)
 let region=null
 // REGION
 const spots=region?.spots||mainSpots
 let n=0,fps=0,start=performance.now(),last=0,clock=0,idx=0,night=0,targetNight=0,sound=null
 let mode=0,scale=1,tour=false,tourTime=0,transition=0,pending=null,paint=false,quality='自动',capture=false
 let activeKeys=new Set(),pointers=new Map(),stick=V(),vel=V(),dolly=0,autoScale=1,slow=0
 let yaw=0,pitch=tilt,goalYaw=yaw,goalPitch=pitch,baseFov=lens
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 function resize(){
 app.resize(scale)
 const a=camera.aspect
 let f=baseFov
 if(!paint){
 if(!idx&&!world)f=2*Math.atan(Math.tan(lens*Math.PI/360)*clamp((1280/546)/a,.95,1.69))*180/PI
 else if(a<1.56)f=clamp(f*Math.pow(1.56/a,.39),f,79)
 }
 camera.fov=f;camera.updateProjectionMatrix()
 }
 function look(p,q){
 camera.position.copy(p);camera.lookAt(q);camera.rotation.reorder('YXZ')
 goalYaw=yaw=camera.rotation.y;goalPitch=pitch=camera.rotation.x
 }
 function label(){
 let [name,area]=spots[idx]
 $('name').textContent=name;$('area').textContent=area
 $('number').textContent=String(idx+1).padStart(2,'0')+' / '+String(spots.length).padStart(2,'0')
 $('indicator').textContent=paint?'原画投影':tour?'巡游中':''
 $('art').setAttribute('aria-pressed',String(paint))
 set('art',paint?'leaf':'focus',paint?'回到实时场景':'原画投影',paint?'实时场景':'原画投影')
 set('tour',tour?'pause':'play',tour?'停止巡游':'开始巡游',tour?'暂停':'巡游')
 }
 function light(on){
 targetNight=on?1:0
 set('light',on?'moon':'sun',on?'切换日光':'切换月夜')
 }
 function paintMode(on){
 paint=on;body.classList.toggle('paint',on)
 if(on){light(false);night=0}
 resize();label()
 }
 function place(i){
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
 if(paint)paintMode(false)
 if(instant||reduced){pending=null;transition=0;place(i);$('veil').style.opacity=0}
 else {pending=()=>place(i);transition=1}
 }
 function stop(){
 if(tour){tour=false;label()}
 if(paint)paintMode(false)
 }
 function jump(i,instant=false){stop();cut(i,instant)}
 function art(){
 stop();cut(0,true);paintMode(true)
 }
 function patrol(){
 if(tour){stop();return}
 if(paint)paintMode(false)
 tour=true;cut(idx);label()
 }
 function hideHint(){$('hint').classList.remove('show')}
 function hideUI(){
 body.classList.toggle('hidden')
 if(body.classList.contains('hidden'))note('轻点画面或按 H 恢复界面',1450)
 }
 function full(){if(document.fullscreenElement)document.exitFullscreen();else if(body.requestFullscreen)body.requestFullscreen().catch(()=>note('当前浏览器不支持全屏'));else hideUI()}
 function openPanel(title,content){
 stop();hideHint();$('drawer').querySelector('h2').textContent=title;html('panel',content);$('drawer').showModal()
 }
 function choose(){
 openPanel(world?'林海舆图':'观景点', (region?region.map(camera):'')+spots.map(([name,,hint],i)=>'<button class="spot" aria-current="'+(i===idx)+'" data-place="'+i+'"><em>'+String(i+1).padStart(2,'0')+'</em><b>'+name+'</b><span>'+hint+'</span>'+icon('next')+'</button>').join(''))
 for(let b of document.querySelectorAll('[data-place]'))b.onclick=()=>jump(+b.dataset.place)
 if(region)region.bindMap(p=>{pending=()=>{place(0);region.moveTo(p,camera);look(camera.position.clone(),p);$('name').textContent='林海漫游';$('number').textContent='10 km²'};transition=1;$('drawer').close()})
 }
 function help(){
 openPanel('林间行记','<strong>移动与取景</strong><p>拖动环顾，滚轮或双指推近拉远。W A S D 移动，Q 降低，E 升高，按住 Shift 加速。手机可用左侧摇杆与右侧升降键。</p><strong>观景</strong><p>方向键切换地点，空格巡游，N 切换昼夜，H 隐藏界面，F 全屏。轻按左上角回到起点。</p><strong>'+(world?'苍穹林海 · 10 km²':'青穹殿 · 万兽盟约')+'</strong><p>'+(region?region.info:'每层楼高 3 米。双道抱箍环抱活枝，主索提起底梁，后方交叉索限制侧摆。原画投影将参考图映到初始机位所见的表面，移动后恢复三维材质。未画出的部分依据设定补全。')+'</p><strong>渲染分辨率</strong><div class="options">'+['流畅','自动','精细'].map(q=>'<button aria-pressed="'+(quality===q)+'">'+q+'</button>').join('')+'</div><p id="perf"></p><button id="save">'+icon('camera')+'保存场景截图</button>')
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
 $('light').onclick=()=>{if(paint)paintMode(false);light(!targetNight)}
 $('art').onclick=()=>paint?paintMode(false):art()
 $('clean').onclick=hideUI;$('full').onclick=full
 $('snap').onclick=()=>capture=true
 $('audio').onclick=()=>{
 sound??=ambience()
 let a=sound.toggle()
 set('audio',a?'sound':'mute',a?'关闭林间声音':'开启林间声音')
 }
 // LINKS
 $('hint').textContent=app.mobile?'拖动环顾　·　双指缩放　·　摇杆飞行':'拖动环顾　·　滚轮推近　·　W A S D 飞行'
 window.addEventListener('resize',resize)
 window.addEventListener('blur',()=>{activeKeys.clear();pointers.clear();stick.set(0,0,0)})
 document.addEventListener('keydown',e=>{
 if($('drawer').open||e.ctrlKey||e.altKey||e.metaKey)return
 let k=e.code
 if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ'].includes(k)){stop();hideHint()}
 activeKeys.add(k)
 if(k==='Space')patrol()
 if(k==='KeyH')hideUI()
 if(k==='KeyF')full()
 if(k==='KeyN')$('light').click()
 if(k==='KeyM')choose()
 if(k==='ArrowRight'||k==='ArrowDown')jump(idx+1)
 if(k==='ArrowLeft'||k==='ArrowUp')jump(idx-1)
 if(k==='Home'||k==='KeyR')jump(0)
 if(k==='Escape'){stop();body.classList.remove('hidden')}
 })
 document.addEventListener('keyup',e=>activeKeys.delete(e.code))
 canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:0});hideHint()
 }
 canvas.onpointermove=e=>{
 let p=pointers.get(e.pointerId)
 if(!p)return
 let dx=e.clientX-p.x,dy=e.clientY-p.y
 p.moved+=abs(dx)+abs(dy)
 if(p.moved>2)stop()
 if(pointers.size===2){
 let other=[...pointers.values()].find(x=>x!==p)
 let change=hypot(other.x-e.clientX,other.y-e.clientY)-hypot(other.x-p.x,other.y-p.y)
 dolly+=change*.081
 }else{
 let k=camera.fov*PI/180/canvas.clientHeight
 goalYaw+=k*dx;goalPitch=clamp(goalPitch+k*dy,-1.53,1.53)
 }
 p.x=e.clientX;p.y=e.clientY
 }
 canvas.onpointerup=canvas.onpointercancel=e=>{
 if(pointers.get(e.pointerId)?.moved<5&&body.classList.contains('hidden'))hideUI()
 pointers.delete(e.pointerId)
 }
 canvas.addEventListener('wheel',e=>{e.preventDefault();stop();hideHint();dolly-=clamp(e.deltaY*(e.deltaMode===1?24:1),-144,144)*.044},{passive:false})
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
 pitch=mix(pitch,goalPitch,1-Math.exp(-dt*23));yaw=mix(yaw,goalYaw,1-Math.exp(-dt*23))
 camera.rotation.set(pitch,yaw,0,'YXZ')
 let dir=camera.getWorldDirection(V())
 let speed=world?region.speed(pos,fast):fast?25:7.5
 let v=V(Math.cos(yaw),0,-Math.sin(yaw)).multiplyScalar(delta.x).addScaledVector(dir,-delta.z).addScaledVector(up,delta.y).clampLength(0,1).multiplyScalar(speed)
 vel.lerp(v,1-Math.exp(-dt*9.5))
 let dist=dolly*(1-Math.exp(-dt*9));dolly-=dist
 pos.addScaledVector(vel,dt).addScaledVector(dir,dist*(world?min(24,speed/12):1))
 if(world)region.bound(pos)
 else{
 pos.x=clamp(pos.x,-79,79);pos.z=clamp(pos.z,-63,150)
 pos.y=clamp(pos.y,floorY(pos.x,pos.z)+.65,93)
 }
 }
 function show(dt){
 const [,,,p,q,f,p2,q2]=spots[idx]
 tourTime+=dt
 let t=ss(0,11,tourTime)
 look(V(...p).lerp(V(...p2),t),V(...q).lerp(V(...q2),t))
 if(tourTime>=11&&!pending)cut(idx+1)
 }
 function tick(t){
 let dt=min(.078,max(.001,(t-last)/1000));last=t;clock+=dt
 if(transition>0){
 transition=max(0,transition-dt*1.28)
 if(transition<=.5&&pending){pending();pending=null}
 $('veil').style.opacity=String(ss(0,.43,.5-abs(transition-.5)))
 }
 if(tour)show(dt);else fly(dt)
 night=mix(night,targetNight,1-Math.exp(-dt*2.5))
 if(region)region.update(camera.position,dt,night)
 sound?.tick(night)
 app.draw(clock,night,paint?.967:0)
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
 window.qa={ready:true,app,jump,region,go:(p,q,f=45)=>{stop();baseFov=f;idx=1;look(V(...p),V(...q));resize()},stats:()=>[fps,renderer.info.render.calls,renderer.info.render.triangles,canvas.width,canvas.height,...camera.position.toArray().map(x=>x.toFixed(1))].join(' '),floorY}
 renderer.setAnimationLoop(tick)
 await nextFrame();await nextFrame()
 $('loader').style.opacity=0
 setTimeout(()=>{$('loader').hidden=true;if(!tour&&!paint)$('hint').classList.add('show');setTimeout(hideHint,4800)},750)
}
run().catch(e=>{console.error(e.stack);$('progress').textContent='无法启动三维场景。请使用开启硬件加速、支持 WebGL 2 的新版 Chrome 或 Edge。'})
