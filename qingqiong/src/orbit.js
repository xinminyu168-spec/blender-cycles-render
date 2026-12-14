import {T,V,up,mix,min,max,clamp,abs,PI,tau,ss,sin,cos,hypot} from './mesh.js'
const $=n=>document.getElementById(n)
export function panorama(app,world,note){
 let {camera}=app
 let active=false,spin=false,pivot=V(0,28,10),aim=pivot.clone(),theta=.28,az=theta,phi=.43,alt=phi,radius=151,zoom=radius
 let remaining=0,cut=false
 const groves=[]
 app.scene.traverse(o=>{if(o.userData.grove)groves.push(o)})
 function cull(eye){
 let dir=eye.clone().sub(pivot);dir.y=0
 let range=dir.length()
 dir.normalize()
 for(let o of groves){
 let offset=o.userData.grove.clone().sub(pivot)
 let close=eye.clone().sub(o.userData.grove);close.y=0
 let along=offset.dot(dir)
 o.visible=!active||range<42||along<50||close.length()>range*.79+62
 }
 app.u.orbitSpan.value=active?radius:0
 }
 function reset(){
 pivot.set(0,29,12)
 aim.copy(pivot)
 theta=az=.257
 phi=alt=.299
 zoom=radius=world?393:180
 if(camera.aspect<1.02)zoom=radius*=1.42
 }
 function setCut(v){
 cut=v
 app.u.slice.value=v?44:20000
 $('cutaway').setAttribute('aria-pressed',String(v))
 }
 function spinMode(v){
 spin=v;remaining=tau
 $('axis').setAttribute('aria-pressed',String(v))
 }
 function set(v){
 active=v;spinMode(false);setCut(false);cull(camera.position)
 document.body.classList.toggle('orbit',v)
 $('orbit').setAttribute('aria-pressed',String(v))
 $('orbit').querySelector('span').textContent=v?'自由飞行':'上帝视角'
 $('orbit').title=v?'从这里自由飞行 (G)':'上帝视角 (G)'
 $('orbitTools').hidden=!v
 if(v){reset();note(app.mobile?'单指环绕，双指推拉平移，双击指定中心':'拖动环绕　右键平移　滚轮缩放　双击更换中心',3700)}
 }
 $('refocus').onclick=()=>{reset();spinMode(false);setCut(false)}
 $('axis').onclick=()=>spinMode(!spin)
 $('cutaway').onclick=()=>setCut(!cut)
 $('vertical').onclick=()=>{
 alt=PI*.4997;az=0;zoom=max(zoom,world?370:138)
 if((!world||aim.y<45)&&hypot(aim.x,aim.z)<93)setCut(true)
 }
 function focus(x,y){
 const rect=app.renderer.domElement.getBoundingClientRect()
 let at=app.pick((x-rect.left)/rect.width,1-(y-rect.top)/rect.height)
 if(!at||(!world&&at.length()>360))return
 spinMode(false)
 let p=camera.position.clone().sub(at)
 aim.copy(at);zoom=clamp(p.length()*.72,1.18,world?4900:360)
 let a=Math.atan2(p.x,p.z)
 az=theta+Math.atan2(sin(a-theta),cos(a-theta))
 alt=clamp(Math.asin(p.normalize().y),-1.29,1.569)
 note('已将此处设为环绕中心',1140)
 }
 function move(dx,dy,pan=false){
 spinMode(false)
 if(pan){
 let s=radius*Math.tan(camera.fov*PI/360)*2/app.renderer.domElement.clientHeight
 aim.addScaledVector(V(1,0,0).applyQuaternion(camera.quaternion),-dx*s)
 aim.addScaledVector(V(0,1,0).applyQuaternion(camera.quaternion),dy*s)
 }else{
 az-=dx*.0058
 alt=clamp(alt+dy*.0055,-1.29,1.569)
 }
 }
 function wheel(z){zoom=clamp(zoom*Math.exp(z*.00118),.82,world?4900:392)}
 function tick(dt,delta,fast){
 let k=1-Math.exp(-dt*12)
 if(spin){
 let da=min(dt*.136,remaining)
 az+=da;remaining-=da
 if(remaining<.001)spinMode(false)
 }
 let v=dt*clamp(zoom*.45,2.1,world?440:159)*(fast?2.7:1)
 aim.addScaledVector(V(cos(theta),0,-sin(theta)),delta.x*v)
 aim.addScaledVector(V(sin(theta),0,cos(theta)),delta.z*v)
 aim.y+=delta.y*v
 aim.x=clamp(aim.x,world?-2000:-143,world?2000:143)
 aim.z=clamp(aim.z,world?-1250:-139,world?1250:156)
 aim.y=clamp(aim.y,-16,world?10331:216)
 pivot.lerp(aim,k)
 theta=mix(theta,az,k);phi=mix(phi,alt,k);radius=mix(radius,zoom,k)
 let p=camera.position
 p.set(sin(theta)*cos(phi),sin(phi),cos(theta)*cos(phi)).multiplyScalar(radius).add(pivot)
 p.y=max(-11.6,p.y)
 cull(p)
 camera.lookAt(pivot);camera.rotation.reorder('YXZ')
 }
 return {get active(){return active},set,focus,move,wheel,tick,pivot}
}
