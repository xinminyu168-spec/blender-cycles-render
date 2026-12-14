import {crossSection} from './section.js'
import plan from '../art/chambers.json'
import {T,V,up,mix,min,max,clamp,abs,PI,tau,ss,sin,cos,hypot} from './mesh.js'
const $=n=>document.getElementById(n)
export function panorama(app,world,note){
 let {camera}=app
 let active=false,spin=false,pivot=V(0,28,10),aim=pivot.clone(),theta=.28,az=theta,phi=.43,alt=phi,radius=151,zoom=radius
 let remaining=0,cut=false,section=false
 const cap=crossSection(app)
 const groves=[],strata=[]
 app.scene.traverse(o=>{if(o.userData.grove)groves.push(o);if(o.userData.stratum)strata.push(o)})
 function cull(eye){
 let isolate=active&&(!world||hypot(pivot.x,pivot.z)<115&&pivot.y<122&&radius<369)
 let overhead=isolate&&phi>.885&&radius>78
 let dir=eye.clone().sub(pivot);dir.y=0
 let range=dir.length()
 dir.normalize()
 for(let o of groves){
 let offset=o.userData.grove.clone().sub(pivot)
 let close=eye.clone().sub(o.userData.grove);close.y=0
 let along=offset.dot(dir)
 o.visible=!isolate||radius<39||(!overhead&&along<33&&close.length()>76)||overhead&&hypot(offset.x,offset.z)>165&&close.length()>104
 }
 for(let o of strata){
 let {stratum:s,root}=o.userData
 if(!isolate){o.visible=true;continue}
 if(s==='upper')o.visible=radius<63&&phi<.157
 if(s==='saplings')o.visible=radius<87||phi>.631
 if(s==='crown')o.visible=!cut
 if(s==='sentinel')o.visible=!overhead&&(radius<69||root.clone().sub(pivot).dot(dir)<31)
 }
 app.u.orbitSpan.value=active?radius:0
 }
 function reset(){
 pivot.set(0,world?29:47,world?12:11)
 aim.copy(pivot)
 theta=az=world?.257:-.212
 phi=alt=world?.299:1.082
 zoom=radius=world?393:245
 if(camera.aspect<1.02)zoom=radius*=1.42
 }
 function orbitLegend(){
 if(!active)return
 $('name').textContent=section?$('cutName').textContent:world?'苍穹林海':'青穹殿'
 $('area').textContent=section?'树腹剖面':'上帝视角'
 $('number').textContent=section?$('cutY').value:cut?'隐去上冠':world?'10 km²':'母树全景'
 }
 function sectionHeight(h){
 app.u.slice.value=h;cap(h)
 $('cutY').value=h.toFixed(2)+' m'
 let i=plan.levels.findIndex(l=>h>=l.y&&h<=l.y+3.16)
 $('cutName').textContent=i>=0?plan.levels[i].name:h<6.84?'树根平台':h>27?'上部树干':h>10.22&&h<12.21?'东侧小屋':'树腹阶廊'
 orbitLegend()
 for(let el of document.querySelectorAll('[data-room]'))el.setAttribute('aria-pressed',String(+el.dataset.room===i))
 }
 function focusRoom(i){
 let l=plan.levels[i],y=l.y+1.67
 $('sectionY').value=y;sectionHeight(+$('sectionY').value)
 aim.set(0,l.y+.69,(l.veranda+l.back)*.5)
 alt=1.121;az=-.194;zoom=clamp((i===3?25.8:22.46)*max(1,1.24/camera.aspect),18,49)
 spinMode(false)
 }
 function inspect(v){
 if(!active)return
 section=v
 $('cutTree').setAttribute('aria-pressed',String(v));$('slicer').hidden=!v
 if(v){$('notice').style.opacity=0;cut=false;$('cutaway').setAttribute('aria-pressed','false');focusRoom(0)}
 else {cap(20000);app.u.slice.value=20000;reset();orbitLegend()}
 }
 $('sectionY').oninput=e=>{
 let h=+e.target.value
 sectionHeight(h)
 let z=h<8.4?45.84+(8.4-h)*2.2:h<13.9?45.84-1.73*(h-8.4):h<17.5?36.24-1.045*(h-13.9):h<26?32.5-1.46*(h-17.5):20.1-.42*(h-26.)
 aim.set(0,h-.78,z)
 }
 $('cutTree').onclick=()=>inspect(!section)
 for(let b of document.querySelectorAll('[data-room]'))b.onclick=()=>focusRoom(+b.dataset.room)
 function setCut(v){
 section=false;$('slicer').hidden=true;$('cutTree').setAttribute('aria-pressed','false')
 cut=v;orbitLegend()
 cap(20000)
 app.u.slice.value=20000
 $('cutaway').setAttribute('aria-pressed',String(v))
 }
 function spinMode(v){
 spin=v;remaining=tau
 $('axis').setAttribute('aria-pressed',String(v))
 }
 function set(v){
 active=v;spinMode(false);setCut(false);cull(camera.position)
 if(!v){
 $('area').textContent=world?'苍穹林海':'青穹殿'
 $('number').textContent='自由飞行'
 $('name').textContent=world?'林海漫游':'母树漫游'
 }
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
 if(section){alt=PI*.4997;az=0;return}
 alt=PI*.4997;az=theta+Math.atan2(-sin(theta),cos(theta));spinMode(false)
 if(!world||(aim.y<75&&hypot(aim.x,aim.z)<113)){
 aim.set(0,36,10);zoom=254*max(1,Math.pow(.969/camera.aspect,.83));setCut(false)
 }else zoom=max(zoom,370)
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
 p.y=(!world&&radius>72&&aim.y>6?max(11+min(27,(radius-72)*.275),p.y):max(-11.6,p.y))
 cull(p)
 camera.lookAt(pivot);camera.rotation.reorder('YXZ')
 }
 return {get active(){return active},set,focus,move,wheel,tick,pivot,get section(){return section},inspect}
}
