import {V,min,max,clamp,mix,abs,hypot} from './mesh.js'
import {footfield} from './footfield.js'
export const landings=[
 ['盟约门厅','穿过拱门，走进树腹',0,6.84,47.45,0,7.97,39.6],
 ['草木房','东侧内梯上方',-.52,12.21,35.41,-3.2,13.4,34],
 ['西边药圃','沿外廊看药草与悬屋',-14.28,12.29,49.87,-37.5,21.7,13.7],
 ['藏契阁','沿回折楼梯去藏书处',-.12,15.81,31.24,-2.2,16.93,27.05],
 ['青穹正殿','树心深处的盟约厅',.04,23.76,19.73,0,25.25,14.5],
 ['西枝悬居','穿过西门，拜访桥边人家',-47.72,26.89,13.61,-48.6,28.14,12.12],
 ['西枝端亭','越过西侧五座吊屋',-79.35,37.17,13.83,-36,30,17],
 ['东枝悬居','跨过藤桥，走进东边的家',56.16,29.03,13.33,55.82,30.15,11.95],
 ['东枝端亭','越过东侧六座吊屋',74.44,34.68,14.91,24,27,16],
 ['东根小筑','门厅外东侧的侧梯尽头',10.96,10.54,42.52,10.96,11.77,39.77],
 ['林间入口','回到仰望母树的林间小径',0,.114,132,0,33.98,0]
]

const places=['','林间小径','','迎宾台','石阶','门前石阶','门厅前廊','药圃长廊','阁外露台','正殿回廊','盟约门厅','草木房','藏契阁','青穹正殿','东根小筑','西边药圃']
const where=(i,x)=>places[i]||(i>=20&&i<=23?['树腹东梯','回转西梯','藏契阁内梯','东根侧梯'][i-20]:i>=60?(x<0?'西枝藤桥':'东枝藤桥'):i>=40?(x<0?'西枝悬居':'东枝悬居'):abs(x)>60?(x<0?'西枝端亭':'东枝端亭'):(x<0?'西侧渡台':'东侧渡台'))
const $=n=>document.getElementById(n)
const display=(n,v)=>{if($(n).textContent!==v)$(n).textContent=v}
const pi=Math.PI
export function walking(app,{set,note,menu,icon,turn,step,reduced}){
 const {camera}=app
 const grid=footfield(app.passage)
 const feet=V(),velocity=V(),target=V(),a=V(),b=V(),before=V(),tmp=V()
 const eye=1.632
 let id=0,paused=false,speed=1,path=null,strafe=0,lastFloorY=0
 let name='',lookAt=null,miles=0,heading=0,auto=0,roll=0,wheel=0,place=0
 function render(){
 $('pauseWalk').hidden=!path
 $('walkPace').hidden=!path
 if(path)set('pauseWalk',paused?'play':'pause',paused?'继续走':'暂时停下')
 display('walkPace',speed+'×')
 }
 function label(){
 let k=grid.area(id),title=where(k,feet.x)
 display('area',path?(paused?'停步':'前往')+' · '+name:'步行')
 display('number',path?Math.ceil(path.total-miles)+' m':'高度 '+(feet.y+2.48).toFixed(1)+' m')
 display('name',title)
 }
 function cancel(){
 if(!path)return
 path=null;paused=false;lookAt=null;auto=0
 render();label()
 }
 function pause(){
 if(!path){routes();return}
 paused=!paused;render();label()
 }
 function enter(force=false){
 let x=camera.position.clone();x.y-=eye
 id=force?0:grid.land(x,10.1)
 let restart=!id
 if(restart)id=grid.land(V(0,.12,79.04))
 feet.copy(grid.P(id));velocity.set(0,0,0)
 lastFloorY=feet.y;strafe=roll=wheel=0
 camera.position.copy(feet);camera.position.y+=eye
 $('browse').hidden=true;$('onFoot').hidden=false
 $('walk').setAttribute('aria-pressed','true')
 document.body.classList.add('onFoot')
 if(restart)turn(0,.26,true)
 else turn(camera.rotation.y,clamp(camera.rotation.x,-.71,.67),true)
 render();label()
 note(app.mobile?'摇杆步行，拖动环顾，双击地面走过去':'W A S D 步行，拖动环顾，双击地面走过去',3200)
 return restart
 }
 function leave(){
 if(!id)return
 cancel();id=0
 $('walk').setAttribute('aria-pressed','false')
 $('onFoot').hidden=true;$('browse').hidden=false
 document.body.classList.remove('onFoot')
 display('area','青穹殿');display('number','自由飞行')
 }
 function to(point,title,facing=null,radius=1.67,land=false){
 let i=grid.land(point,radius,land?1.06:radius)
 if(!i){note('这里没有落脚处，试试桥面、台阶或木地板');return false}
 let route=grid.route(id,i)
 if(!route){note('没有找到连续的路面');return false}
 if(route.total<.184){note('已在附近');return true}
 cancel()
 path=route;name=title||where(grid.area(i),grid.P(i).x)
 lookAt=facing;paused=false;miles=0;auto=0;velocity.set(0,0,0);wheel=0
 heading=camera.rotation.y
 render();label()
 $('notice').style.opacity=0
 return true
 }
 function go(i){
 let [n,,x,y,z,a,b,c]=landings[i]
 return to(V(x,y,z),n,V(a,b,c),1.31)
 }
 function routes(){
 let html=landings.map(([name,hint,x,y,z],i)=>'<button class="spot" data-foot="'+i+'"><em>'+String(i+1).padStart(2,'0')+'</em><b>'+name+'</b><span>'+hint+'</span>'+icon('next')+'</button>').join('')
 menu('步行去哪里',html+'<p>沿楼板、内梯和藤桥前往。拖动画面或推摇杆接管，按空格暂停。双击脚下的路面也可以走过去。</p>')
 for(let e of document.querySelectorAll('[data-foot]'))e.onclick=()=>{$('drawer').close();go(Number(e.dataset.foot))}
 }
 function pick(x,y){
 let p=app.pick(x/innerWidth,1-y/innerHeight)
 if(!p){note('双击有路面的地方');return}
 to(p,null,null,1.89,true)
 }
 function tick(dt,delta,fast,yaw){
 if(!id||$('drawer').open||$('reference').open)return
 if(delta.x||delta.z)cancel()
 before.copy(feet)
 if(path&&!paused){
 const rem=path.total-miles
 path.sample(miles+1.36,a).sub(feet)
 path.sample(miles+.35,b).sub(feet)
 let az=Math.atan2(-a.x,-a.z),diff=Math.atan2(Math.sin(az-yaw),Math.cos(az-yaw))
 let rate=min(1,dt*(3.2+speed*1.2))
 let k=clamp(a.length()/.58,.0,1)
 if(a.lengthSq()>.017)heading=yaw+diff*rate
 let pitch=clamp(-.102+Math.atan2(a.y,max(.001,hypot(a.x,a.z)))*.816,-.682,.49)
 if(lookAt&&rem<1.8){
 let t=clamp(1-rem/1.8)
 tmp.copy(lookAt).sub(feet);tmp.y-=eye
 let v=Math.atan2(-tmp.x,-tmp.z)-heading
 heading+=Math.atan2(Math.sin(v),Math.cos(v))*t*rate
 pitch=mix(pitch,clamp(Math.atan2(tmp.y,hypot(tmp.x,tmp.z)),-.75,.67),t)
 }
 turn(heading,pitch)
 let uphill=abs(b.y)>.08
 let weight=fast?2.2:speed
 let goal=(uphill?1.67:2.52)*weight*clamp(1.39-.593*abs(diff)*k,.164,1)
 auto=mix(auto,goal,1-Math.exp(-dt*6.54))
 miles=min(path.total,miles+min(.29,dt*auto*clamp(rem/.72,.213,1)))
 path.sample(miles,feet)
 id=grid.sample(feet,id)
 if(miles>=path.total){
 let got=name
 if(lookAt){
 tmp.copy(lookAt).sub(feet);tmp.y-=eye
 turn(Math.atan2(-tmp.x,-tmp.z),clamp(Math.atan2(tmp.y,hypot(tmp.x,tmp.z)),-.75,.67))
 }
 id=path.indices.at(-1);cancel();note('已到达　·　'+got)
 }
 }else if(!path){
 let c=Math.cos(yaw),s=Math.sin(yaw)
 let slope=grid.area(id),stair=slope===4||slope===5||slope>=20&&slope<=23
 target.set(c*delta.x+s*delta.z,0,-s*delta.x+c*delta.z).clampLength(0,1).multiplyScalar(fast?(stair?2.7:4.27):stair?1.56:2.176)
 velocity.lerp(target,1-Math.exp(-dt*13))
 let dist=wheel*(1-Math.exp(-dt*9));wheel-=dist
 id=grid.slide(feet,id,velocity.x*dt-dist*s,velocity.z*dt-dist*c)
 }
 let speedNow=feet.distanceTo(before),old=strafe
 strafe+=speedNow*pi/.688
 roll=mix(roll,clamp(speedNow/(dt*2)),1-Math.exp(-dt*11))
 if(Math.floor(old/pi)!==Math.floor(strafe/pi))step(grid.tile(id)||1,Math.floor(strafe/pi)%2,roll)
 let bob=reduced?0:.011*roll
 lastFloorY=mix(lastFloorY,feet.y,1-Math.exp(-dt*27))
 camera.position.set(feet.x,lastFloorY+eye+bob*Math.sin(strafe*2),feet.z)
 label()
 }
 $('destinations').onclick=routes;$('pauseWalk').onclick=pause
 $('walkPace').onclick=()=>{speed=speed===1?1.5:speed===1.5?2:speed===2?.65:1;render()}
 return {get active(){return !!id},get id(){return id},get path(){return path},get feet(){return feet},get miles(){return miles},get paused(){return paused},grid,go,enter,leave,pick,pause,cancel,tick,scroll(d){cancel();wheel=clamp(wheel+d,-4,4)},routes}
}
