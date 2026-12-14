// Keep the original JPEG in the DOM to preserve source samples beyond the
// maximum texture size / dynamic resolution of the real-time canvas.
export function reference(compare){
 const dialog=document.createElement('dialog')
 dialog.id='reference'
 dialog.innerHTML='<div class="artglass"><img draggable="false" decoding="async" alt="青穹殿高清原画"></div><div class="refHead"><span>高清原画　<small>6752 × 2880</small></span><button class="refCompare"><svg><use href="#focus"/></svg>同机位对照</button><button class="exit" aria-label="返回三维场景"><svg><use href="#close"/></svg></button></div><div class="refTools"><button data-scale="fit">适应屏幕</button><button data-scale="minus" aria-label="缩小">−</button><output>载入中</output><button data-scale="plus" aria-label="放大">＋</button><button data-scale="full" title="按屏幕物理像素显示">1 : 1</button></div><div class="refMsg">正在载入高清原画…</div>'
 document.body.appendChild(dialog)
 const q=s=>dialog.querySelector(s),img=q('img'),stage=q('.artglass'),hint=q('.refMsg'),out=q('output')
 let zoom=1,x=0,y=0,fit=1,pointers=new Map(),ready=false
 function draw(){
 if(!ready)return
 const w=stage.clientWidth,h=stage.clientHeight
 let ax=Math.max(0,(zoom*img.naturalWidth-w)/2),ay=Math.max(0,(zoom*img.naturalHeight-h)/2)
 x=Math.min(ax,Math.max(-ax,x));y=Math.min(ay,Math.max(-ay,y))
 let a=devicePixelRatio
 img.style.transform='translate3d('+Math.round((x+w*.5-zoom*img.naturalWidth*.5)*a)/a+'px,'+Math.round((y+h*.5-zoom*img.naturalHeight*.5)*a)/a+'px,0) scale('+zoom+')'
 out.textContent=Math.round(zoom*a*100)+'%'
 }
 function reset(){
 if(!ready||!dialog.open)return
 x=y=0
 zoom=fit=Math.min(stage.clientWidth/img.naturalWidth,stage.clientHeight/img.naturalHeight)
 draw()
 }
 function scale(z,cx=innerWidth/2,cy=innerHeight/2){
 if(!ready)return
 z=Math.min(3/devicePixelRatio,Math.max(fit,z))
 x=(x-cx+innerWidth*.5)*(z/zoom)+cx-innerWidth*.5
 y=(y-cy+innerHeight*.5)*(z/zoom)+cy-innerHeight*.5
 zoom=z;draw()
 }
 q('.exit').onclick=()=>dialog.close()
 q('.refCompare').onclick=()=>compare.show()
 for(let b of dialog.querySelectorAll('[data-scale]'))b.onclick=()=>{let k=b.dataset.scale;if(k==='fit')reset();else scale(k==='full'?1/devicePixelRatio:zoom*(k==='plus'?1.51:1/1.51))}
 stage.addEventListener('wheel',e=>{e.preventDefault();scale(zoom*Math.exp(-e.deltaY*.0016),e.clientX,e.clientY)},{passive:false})
 stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])}
 stage.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 let last=pointers.get(e.pointerId),nx=e.clientX,ny=e.clientY
 if(pointers.size===2){
 let [a,b]=[...pointers.values()].find(t=>t!==last)
 let prev=Math.hypot(last[0]-a,last[1]-b),now=Math.hypot(nx-a,ny-b)
 if(prev>1)scale(zoom*now/prev,(nx+a)/2,(ny+b)/2)
 }else{x+=nx-last[0];y+=ny-last[1];draw()}
 pointers.set(e.pointerId,[nx,ny])
 }
 stage.onlostpointercapture=e=>pointers.delete(e.pointerId)
 stage.ondblclick=e=>zoom>fit*1.01?reset():scale(1/devicePixelRatio,e.clientX,e.clientY)
 dialog.onkeydown=e=>{e.stopPropagation();if(e.key==='+')scale(zoom*1.4);if(e.key==='-')scale(zoom/1.4);if(e.key==='0')reset()}
 img.onload=()=>{ready=true;hint.hidden=true;reset()}
 img.onerror=()=>{hint.hidden=false;hint.textContent='原画未能载入，请检查网络后重试。'}
 window.addEventListener('resize',reset)
 return ()=>{
 dialog.showModal()
 if(ready)reset()
 else img.src=document.querySelector('meta[name=illustration]').content
 }
}
