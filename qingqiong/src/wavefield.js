// Two-dimensional, damped shallow surface. Metric sampling at 18 cm.
// The time step stays independent of the display. Dry cells are impermeable.
// Pack normals, signed elevation and water depth into a single GPU lookup.
import {T,V,mix,min,max,hypot,sin,cos,exp,clamp,ss,floor} from './mesh.js'
import {tide} from './basin.js'
const W=400,H=480,S=.18,X=-87,Z=-17.2,dt=1/36
export function wavefield(app,bed){
 const a=new Float32Array(W*H),v=a.slice(),k=a.slice(),mask=new Uint8Array(a.length)
 const bytes=new Uint8Array(W*H*4)
 const tex=new T.DataTexture(bytes,W,H,T.RGBAFormat)
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let id=i+j*W,x=X+S*(i+.5),z=Z+S*(j+.5)
 let depth=tide-bed(x,z)
 const edge=(i<2||i>W-3||j<2||j>H-3)
 let r=hypot((x+51)/32,(z-26)/39.5)
 let wet=depth>0&&!edge&&r<1.122
 mask[id]=wet?1:0
 // Bound the wave speed at the deep end. Deep-water waves of these
 // wavelengths disperse instead of continuing to scale with depth.
 k[id]=wet?clamp(.057+.058*depth,.043,.165):0
 bytes.set([128,128,128,clamp(depth*41,0,255)],4*id)
 }
 const active=[]
 for(let i=W;i<a.length-W;i++)if(mask[i])active.push(i)
 const cells=new Int32Array(active),N=cells.length
 const l=new Int32Array(N),r=l.slice(),f=l.slice(),b=l.slice()
 for(let q=0;q<N;q++){
 let i=cells[q]
 l[q]=mask[i-1]?i-1:i;r[q]=mask[i+1]?i+1:i
 f[q]=mask[i-W]?i-W:i;b[q]=mask[i+W]?i+W:i
 }
 app.u.surfaceGrid.value=tex;tex.needsUpdate=true
 function pulse(x,z,power,width=.21){
 let gx=(x-X)/S-.5,gy=(z-Z)/S-.5
 if(gx<1||gy<1||gx>=W-1||gy>=H-1)return
 let radius=Math.ceil(width*2.526/S),c=-S*S/(width*width)
 for(let j=max(1,floor(gy)-radius);j<=min(H-2,Math.ceil(gy)+radius);j++){
 for(let i=max(1,floor(gx)-radius);i<=min(W-2,Math.ceil(gx)+radius);i++){
 let id=i+j*W;if(!mask[id])continue
 let d=(i-gx)*(i-gx)+(j-gy)*(j-gy)
 let fall=exp(c*d)
 v[id]+=power*fall*(1+c*d)
 }
 }
 }
 let step=0,delay=0
 function tick(t,delta,eye){
 if(hypot(eye.x+51,eye.z-26)>114||eye.y>73)return
 delay=min(.109,delay+delta)
 if(delay<dt)return
 while(delay>=dt){
 step++;delay-=dt
 let now=step*dt
 // Noise at the foot of each jet is driven independently.
 for(let i=0;i<2;i++){
 let p=app.u.plunges.value[i],q=step*.831+i*4.71
 pulse(p.x+sin(2.41*q)*p.z*.41,p.y+.64*cos(q),.027*sin(5.622*q),.261)
 }
 for(let q=0;q<N;q++){
 let i=cells[q],sum=a[l[q]]+a[r[q]]+a[f[q]]+a[b[q]]-4*a[i]
 v[i]=.968*(v[i]+k[i]*sum)
 }
 for(let q=0;q<N;q++){
 let i=cells[q];a[i]=.991*(a[i]+v[i])
 }
 }
 for(let q=0;q<N;q++){
 let i=cells[q],p=i*4
 bytes[p]=min(255,max(0,128+(a[l[q]]-a[r[q]])*1236))
 bytes[p+1]=min(255,max(0,128+(a[f[q]]-a[b[q]])*1236))
 bytes[p+2]=min(255,max(0,128+a[i]*924))
 }
 tex.needsUpdate=true
 }
 return {pulse,tick,waterCells:N,tex,at:(x,z)=>a[floor((x-X)/S)+W*floor((z-Z)/S)]}
}

