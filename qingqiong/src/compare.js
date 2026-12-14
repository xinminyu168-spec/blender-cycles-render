// A real camera sub-frustum keeps small roof details at full rendering
// resolution when magnified. No part of the painting is drawn in WebGL.
export function comparison(app,begin,end,fit){
 const root=document.createElement('section')
 root.id='compare';root.hidden=true;root.role='dialog';root.setAttribute('aria-modal','true')
 root.setAttribute('aria-label','同机位原画与三维对照')
 const targets=[
 ['全景',1,.5,.5],['正殿',5.6,.501,.509],['门厅',5.17,.5,.728],
 ['西枝',3.23,.234,.519],['东枝',3.62,.74,.514],['鹿鸣坡',3.91,.796,.769]
 ]
 root.innerHTML='<div class="splitCanvas"><div class="sourceSide"><img alt="高清原画" draggable="false" decoding="async"></div><div tabindex="0" role="slider" title="拖动对照" aria-label="左侧原画占比" aria-valuemin="0" aria-valuemax="100" class="divider"><span><svg><use href="#next"/></svg><svg><use href="#next"/></svg></span></div></div><div class="compareTop"><div><b>左</b> 原画 <i></i><b>右</b> 实时 3D</div><button id="closeCompare" aria-label="退出对照，返回三维场景"><svg><use href="#close"/></svg>退出对照</button></div><div class="compareDock"><nav aria-label="局部放大">'+targets.map(([name])=>'<button>'+name+'</button>').join('')+'</nav><small>拉动分界线对照　·　放大后拖动平移</small></div><output class="compareLoading">载入高清原画…</output>'
 document.body.appendChild(root)
 const camera=app.camera,$=q=>root.querySelector(q),stage=$('.splitCanvas'),image=$('img'),bar=$('.divider')
 const items=[...root.querySelectorAll('nav button')],status=$('output')
 let fraction=.5,scale=1,x=.5,y=.5,frameHeight=1,fullHeight=1,pointers=new Map(),drag=null,selected=0
 const clamp=(a,b,v)=>Math.max(a,Math.min(b,v))
 const on=()=>!root.hidden
 function split(at){
 fraction=clamp(0,1,at)
 root.style.setProperty('--divide',100*fraction+'%')
 bar.setAttribute('aria-valuenow',Math.round(fraction*100))
 }
 function update(){
 if(!on())return
 const w=stage.clientWidth
 if(w<1)return
 fullHeight=w*546/1280
 // In portrait the original full width stays available, but the magnified
 // crops extend vertically into the letterbox. Both views share one frustum.
 const tall=innerHeight>innerWidth*1.06
 const capacity=tall?Math.max(1,Math.min(2.76,(innerHeight-261)/fullHeight)):1
 const span=tall?Math.min(capacity,Math.floor(scale*5+.0001)/5):1
 const height=Math.min(innerHeight,Math.round(span*fullHeight))
 const canvas=app.renderer.domElement
 if(canvas.clientHeight!==height||!stage.style.height){
 stage.style.height=canvas.style.height=height+'px'
 fit()
 }
 const h=frameHeight=stage.clientHeight
 if(!h)return
 image.style.height=fullHeight+'px'
 const dx=.5/scale,dy=Math.min(.5,h/(2*scale*fullHeight))
 x=clamp(dx,1-dx,x);y=clamp(dy,1-dy,y)
 const left=(scale*x-.5)*w,top=scale*y*fullHeight-h*.5
 image.style.transform='translate3d('+(-left)+'px,'+(-top)+'px,0) scale('+scale+')'
 camera.setViewOffset(w*scale,fullHeight*scale,left,top,w,h)
 }
 function target(id){
 const [,s,u,v]=targets[id]
 selected=id;scale=s;x=u;y=v
 for(let [i,b] of items.entries())b.setAttribute('aria-pressed',String(i===id))
 split(.5);update()
 }
 function magnify(amount,x1,y1){
 const n=clamp(1,10,scale*amount)
 const X=(x1-stage.getBoundingClientRect().left)/stage.clientWidth-.5
 const Y=(y1-stage.getBoundingClientRect().top-frameHeight*.5)/fullHeight
 x+=X*(1/scale-1/n);y+=Y*(1/scale-1/n);scale=n
 if(scale===1){target(0);return}
 items.forEach(b=>b.setAttribute('aria-pressed','false'))
 selected=-1;update()
 }
 function show(){
 if(on())return
 document.getElementById('reference')?.close()
 document.body.classList.add('paint')
 document.getElementById('ui').inert=true
 root.hidden=false;begin()
 if(!image.src||image.complete&&!image.naturalWidth){
 status.hidden=false
 image.src=document.querySelector('meta[name=illustration]').content
 }
 target(0);bar.focus({preventScroll:true})
 }
 function close(){
 if(!on())return
 pointers.clear();drag=null;root.hidden=true
 document.body.classList.remove('paint')
 document.getElementById('ui').inert=false
 stage.style.removeProperty('height')
 app.renderer.domElement.style.removeProperty('height')
 camera.clearViewOffset();end()
 }
 for(let [i,b] of items.entries())b.onclick=()=>target(i)
 image.onload=()=>{status.hidden=true;update()}
 image.onerror=()=>{status.hidden=false;status.textContent='原画暂时无法载入，请稍后再试。'}
 function line(e){split((e.clientX-stage.getBoundingClientRect().left)/stage.clientWidth)}
 stage.onpointerdown=e=>{
 e.preventDefault();stage.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointers.size>1)drag=null
 else if(e.target.closest('.divider')||scale===1){drag=e.pointerId;line(e)}
 }
 stage.onpointermove=e=>{
 const pt=pointers.get(e.pointerId)
 if(!pt)return
 if(pointers.size===2){
 const other=[...pointers.values()].find(p=>p!==pt)
 const prev=Math.hypot(pt.x-other.x,pt.y-other.y),next=Math.hypot(e.clientX-other.x,e.clientY-other.y)
 if(prev>1)magnify(next/prev,(other.x+e.clientX)*.5,(other.y+e.clientY)*.5)
 }else if(e.pointerId===drag)line(e)
 else{
 x-=(e.clientX-pt.x)/(scale*stage.clientWidth);y-=(e.clientY-pt.y)/(scale*fullHeight);update()
 }
 pt.x=e.clientX;pt.y=e.clientY
 }
 stage.onlostpointercapture=e=>{pointers.delete(e.pointerId);if(drag===e.pointerId)drag=null}
 stage.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.00168),e.clientX,e.clientY)},{passive:false})
 stage.ondblclick=e=>{if(e.target.closest('.divider'))split(.5);else if(scale>1)target(0);else magnify(3.618,e.clientX,e.clientY)}
 $('#closeCompare').onclick=close
 document.addEventListener('keydown',e=>{
 if(!on())return
 if(e.code==='Escape'||e.code==='KeyC'){if(!e.repeat)close()}
 else if(e.code==='ArrowLeft')split(fraction-.025)
 else if(e.code==='ArrowRight')split(fraction+.025)
 else if(e.code==='Home')split(0)
 else if(e.code==='End')split(1)
 else if(e.key==='+'||e.key==='=')magnify(1.3,innerWidth*.5,innerHeight*.5)
 else if(e.key==='-')magnify(1/1.3,innerWidth*.5,innerHeight*.5)
 else if(e.code==='Space'&&e.target===bar)target((selected+1)%targets.length)
 else if(e.code==='Tab'){
 let buttons=[bar,$('#closeCompare'),...items],i=buttons.indexOf(document.activeElement)
 buttons[(i+buttons.length+(e.shiftKey?-1:1))%buttons.length].focus()
 }else return
 e.preventDefault();e.stopPropagation()
 },true)
 return {on,show,close,update}
}
