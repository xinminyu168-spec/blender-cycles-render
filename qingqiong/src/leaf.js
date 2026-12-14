import {T,V,Surface,shapes,srand,rnd,pick,rot,sin,cos,tau,PI,up,clamp,tone,blend,circle,ss,sweep,ns} from './mesh.js'
// Branchlets with smaller and brighter leaves at the tips. Four crossing
// directions per terminal tuft keep crowns legible from above and below.
export function clusterTexture(near){
 srand(near?1911:761)
 const cn=document.createElement('canvas'),s=near?512:768
 cn.width=cn.height=s
 let ctx=cn.getContext('2d',{willReadFrequently:true});ctx.scale(s/1024,s/1024)
 function shoot(x,y,a,len,depth,width){
 let dx=sin(a),dy=-cos(a),p=x+dx*len,q=y+dy*len
 ctx.strokeStyle=near?'#756855':'#666355';ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(p,q);ctx.stroke()
 if(depth>0){
 let n=near?5:5
 for(let j=1;j<=n;j++){
 let t=j/n
 shoot(x+dx*t*len,y+dy*t*len,j===n?a+rnd(-.28,.28):a+(j%2?1:-1)*rnd(.53,1.24),len*rnd(.35,.68),depth-1,width*.49)
 }
 }else{
 for(let j=0;j<(near?9:11);j++){
 let t=rnd(.07,1.11),w=rnd(.68,1.31)*(near?37:12),h=w*rnd(.24,.55)
 ctx.save();ctx.translate(x+dx*t*len+rnd(-10,10),y+dy*t*len+rnd(-12,12))
 ctx.rotate(a+(j%2?-1:1)*rnd(.12,1.39))
 let lum=Math.floor(rnd(52,181)+40*(1-y/1024))
 ctx.fillStyle='rgb('+lum+','+lum+','+Math.floor(lum*.91)+')'
 ctx.beginPath();ctx.moveTo(0,3);ctx.bezierCurveTo(-h*1.14,-w*.42,-h*.81,-w*.68,0,-w)
 ctx.bezierCurveTo(h*.63,-w*.65,h,-w*.24,0,3);ctx.fill()
 ctx.fillStyle='rgba(255,255,198,.22)';ctx.lineTo(0,-w);ctx.fill()
 ctx.restore()
 }
 }
 }
 for(let i=-1;i<=1;i++)shoot(512,1018,i*(near?.30:.37),near?397:360,near?2:3,near?13:6)
 let texture=new T.CanvasTexture(cn);texture.anisotropy=2
 return texture
}
function leafShape(type,light=false){
 const s=new Surface(),n=light?6:type===0?18:11
 s.grid(light?3:8,n,(u,t)=>{
 let j=u*2-1,half=type===0?.357:type===1?.125:.061
 let width=half*Math.pow(sin(t*PI),type===0?.64:.94)*(type===0?1.25-.55*t:1)
 let w=j*width*(1+.07*sin(t*43+type))
 let y=(type===0?.61:.94)*t+(type===0?.23:.2)*sin(t*PI)-.028*Math.abs(j)*sin(t*PI)+.024*w*sin(t*35)
 let z=t*t*(type===0?1.04:.46)+w*w*1.5
 let color=tone(0xf6ffb0,(.36+.7*Math.sqrt(t))*(j===0?1.18:.94+.1*sin(j*10+t*34)))
 s.add(V(w,y,z),color,u,t)
 })
 return s.build()
}
function tuft(index){
 let s=new Surface(),n=index===1?12:21
 for(let i=0;i<n;i++){
 let a=rnd(0,tau),base=circle(rnd(0,.35),a,-.06),h=rnd(.36,1),w=rnd(.026,.066),drop=rnd(.14,.7),v=circle(w,a+PI/2),bend=circle(drop,a)
 let tint=tone(pick([0xceeb77,0xf6ffad,0xadcf73,0x98c073]),rnd(.64,1))
 s.grid(1,3,(x,t)=>s.add(base.clone().addScaledVector(up,h*t*(1.24-.36*t)).addScaledVector(v,(2*x-1)*(1-t*t)).addScaledVector(bend,t*t),tone(tint,.29+t*.9),x,t))
 }
 return s.build()
}
function frond(){
 let s=new Surface()
 for(let j=0;j<18;j++)for(let side of [-1,1]){
 let t=.12+j*.045,w=.162*Math.pow(sin(PI*t),.61)
 s.grid(2,2,(x,v)=>{
 let q=t+v*(.077+.026*t)+(x-.5)*.042*(1-v*v)
 s.add(V(side*w*v,.58*sin(q*2.22)-v*v*.045+sin(x*PI)*.012,q*q*.94+.16*q),tone(0xefffa4,.37+q*.47+v*.24+.14*sin(x*PI)),x,q)
 })
 }
 s.grid(1,12,(x,t)=>s.add(V((x-.5)*.015*(1.12-t),.58*sin(t*2.22),t*t*.94+.16*t),0xbdd374,x,t))
 return s.build()
}
function matcap(){
 let s=new Surface()
 s.grid(24,9,(u,t)=>{
 let a=u*tau,r=Math.sin(t*1.95)*(1+.06*sin(6*a+t)+.04*sin(9*a))
 let p=circle(r,a,.56*cos(1.95*t)+.06*r*sin(a*5))
 s.add(p,tone(0xf7fffa,1-.5*t+.17*sin(21*t+a)+.25*ss(.78,1,t)),u,t)
 })
 return s.build()
}
export function natureShapes(){
 srand(778)
 for(let i=0;i<3;i++)shapes['blade'+i]=leafShape(i)
 shapes.leaflet=leafShape(0,true)
 shapes.fern=frond();shapes.tuft=tuft(0);shapes.small=tuft(1)
 shapes.cap=matcap()
 for(let i=0;i<4;i++){
 const g=new T.SphereGeometry(1,11,8),a=g.attributes.position
 for(let j=0;j<a.count;j++){
 let v=V().fromBufferAttribute(a,j),r=1+.26*ns(v.x*3+v.y+i*13,v.z*2+.39)
 v.multiplyScalar(r);v.y=Math.sign(v.y)*Math.pow(Math.abs(v.y),.69)
 a.setXYZ(j,...v)
 }
 g.computeVertexNormals();shapes['stone'+i]=g
 }
}
export function plume(b,center,r,h,c,detail=1){
 const n=detail===0?3:detail===1?8:16
 let angle=rnd(0,tau)
 for(let k=0;k<n;k++){
 let a=angle+2.399*k,t=rnd(.13,.62)
 let p=center.clone().add(circle(t*r,a,rnd(-.2,.37)*h))
 let yaw=a-PI/2+rn(.57)
 let pitch=k%3===0?rnd(-.4,.39):rnd(.55,1.47)
 b.put('card','leaves',p,[r*rnd(1.25,1.91),h*rnd(1.1,1.68),1],tone(c,rnd(.65,1.22)),rot(pitch,yaw,rn(.86)))
 }
}
function rn(x){return rnd(-x,x)}
export function sapling(b,p,h,c=0x84ab40,detail=1){
 let r=h*.028
 let pt=[...p,r]
 let q=p.clone().add(V(h*rn(.095),h*.86,h*rn(.09)))
 sweep(b,[pt,[p.x+rn(r),p.y+h*.39,p.z+rn(r),r*.72],[...q,r*.15]],0x936849,'bark',7,7)
 for(let i=0;i<(detail?9:5);i++){
 let a=i*2.39,t=rnd(.38,.88),start=p.clone().lerp(q,t),d=rnd(.13,.36)*h
 let end=start.clone().add(circle(d,a,rnd(.13,.32)*h))
 let mid=start.clone().lerp(end,.48);mid.y-=h*.035
 b.bar(start,mid,r*.49,0x694936,'solid','taper');b.bar(mid,end,r*.28,0x61432b,'solid','taper')
 plume(b,end,h*rnd(.13,.25),h*.147,tone(c,rnd(.74,1.22)),detail)
 }
}
export function broad(b,p,size,kind=0,count=9){
 const tint=pick([0x709837,0x637c2a,0x77913e,0x477b43,0x487056,0x90a740])
 for(let j=0;j<count;j++){
 let a=j*2.4,pitch=rnd(-.58,.6),h=size*rnd(.57,1.13),q=rot(pitch,a,rn(.18))
 let tip=p.clone().add(circle(h*rnd(.14,.39),PI/2-a,h*rnd(.21,.59)))
 if(kind===0)b.bar(p,tip,.017*h,0x668234,'solid','thread')
 b.put('blade'+kind,'leaf',kind===0?tip:p,h,tone(tint,rnd(.68,1.22)),q)
 }
}
export function fern(b,p,r,n=7){
 let c=pick([0x98b945,0x84ad44,0x81932f,0x4a8b38,0xabc949])
 for(let i=0;i<n;i++)b.put('fern','leaf',p,r*rnd(.62,1.13),tone(c,rnd(.66,1.23)),rot(rnd(-.49,.17),2.4*i+rn(.19),rn(.1)))
}
export function fungus(b,p,h,glow=false){
 let r=h*rnd(.39,.74),tip=p.clone().add(V(h*rn(.18),h,h*rn(.16)))
 let color=glow?pick([0x5dffed,0x87f4e9,0xbdffdf]):pick([0x957453,0xd3ba84,0x9e9f73,0xc0cda1])
 b.bar(p,tip,.093*h,glow?0xb3f2cf:0xcfbf8c,'solid','taper')
 b.orb(tip,[r*.93,.195*r,r*.93],glow?0x64ffde:0xeeddb8,nullRot,glow?'lit':'solid')
 b.put('cap',glow?'lit':'solid',tip,[r,r*.86,r],color,rot(rn(.18),0,rn(.18)))
 if(glow)b.glow(tip,4*r,0x36ffd9,.78)
}
const nullRot=rot()
export function flowers(b,p,h,c,night=false){
 let top=p.clone().add(V(rn(h*.27),h,rn(h*.27)))
 b.bar(p,top,h*.017,0x598035,'solid','thread')
 b.orb(top,h*.078,0xf8c251,undefined,'lit','pebble')
 for(let i=0;i<5;i++){
 let a=i*tau/5
 b.put('pebble',night?'lit':'leaf',top.clone().add(circle(.142*h,a,h*.047)),[h*.156,h*.036,h*.091],tone(c,rnd(.76,1.19)),rot(0,-a,.4))
 }
 if(night)b.glow(top,h*1.48,0xa0caff,.41)
}
