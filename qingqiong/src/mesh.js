import * as T from 'three'
export {T}
export const {sin,cos,PI,abs,pow,atan2,hypot,sqrt,max,min,floor,ceil,exp}=Math, tau=PI*2
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), vec=a=>a.isVector3?a:V(...a)
export const clamp=(x,a=0,b=1)=>min(b,max(a,x)), mix=(a,b,t)=>a+(b-a)*t
export function ss(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
let seed=712
export function srand(n){seed=n|0}
export function isolated(n,f){
 const old=seed
 seed=n|0
 try{return f()}finally{seed=old}
}
export function rnd(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
export function pick(arr){return arr[floor(rnd(0,arr.length))]}
export const circle=(r,a,y=0)=>V(cos(a)*r,y,sin(a)*r)
export function hash(i,j){let a=(Math.imul(i,1597334677)^Math.imul(j,3812015801))|0;a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b);return ((a^(a>>>16))>>>0)/2147483648-1}
export function ns(x,z){const i=floor(x),j=floor(z),a=ss(0,1,x-i),b=ss(0,1,z-j);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)}
export function fbm(x,z){return ns(x,z)+.47*ns(2.07*x+22,z*2.07)+.26*ns(x*4.22,z*4.22+7)+.14*ns(x*8.37,z*8.37)}
export const rgb=c=>typeof c==='number'?[(c>>16)/255,(c>>8&255)/255,(c&255)/255]:c
export const tone=(c,k=1)=>rgb(c).map(v=>v*k)
export const blend=(a,b,t)=>rgb(a).map((v,i)=>mix(v,rgb(b)[i],t))
export const up=V(0,1,0), rot=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
export const align=(a,b)=>new T.Quaternion().setFromUnitVectors(up,vec(b).clone().sub(vec(a)).normalize())
export function geo(pos,col,uv,idx,norm){
 let g=new T.BufferGeometry()
 for(let [key,arr,n] of [['position',pos,3],['color',col,3],['uv',uv,2],['normal',norm,3]])if(arr?.length)g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
 if(idx)g.setIndex(idx)
 if(!norm)g.computeVertexNormals()
 return g
}
// Indexed static buffers and transform batches are kept separate to allow spatial culling.
export class Surface{
 constructor(){this.p=[];this.c=[];this.uv=[];this.f=[];this.n=[]}
 add(pt,col,u=0,v=0,n){let i=this.p.length/3;this.p.push(pt.x,pt.y,pt.z);this.c.push(...rgb(col));this.uv.push(u,v);if(n)this.n.push(n.x,n.y,n.z);return i}
 quad(a,b,c,d){this.f.push(a,b,d,b,c,d)}
 grid(nx,ny,fn,flip=false){
 let a=this.p.length/3,w=nx+1
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
 fn(i/nx,j/ny,i,j)
 if(i&&j){let k=a+j*w+i;flip?this.quad(k-w-1,k-1,k,k-w):this.quad(k-w-1,k-w,k,k-1)}
 }}
 build(){return geo(this.p,this.c,this.uv,this.f,this.n.length===this.p.length?this.n:null)}
}
export const shapes={
 box:new T.BoxGeometry(1,1,1), ball:new T.SphereGeometry(1,12,8),fine:new T.SphereGeometry(1,22,16),
 blob:new T.IcosahedronGeometry(1,1), pebble:new T.IcosahedronGeometry(1,0),
 pole:new T.CylinderGeometry(1,1,1,8),thread:new T.CylinderGeometry(1,1,1,4,1,true),
 taper:new T.CylinderGeometry(.52,1,1,8), cone:new T.CylinderGeometry(.005,1,1,6),disc:new T.CylinderGeometry(1,1,1,20),card:new T.PlaneGeometry(1,1)
}
const transform=new T.Matrix4(),identity=rot(),scale=V()
export class Batch{
 constructor(scene,material,label){
 this.group=new T.Group();this.group.name=label||'';scene.add(this.group);this.material=material;this.surfs={};this.instances={};this.lights=[]
 }
 layer(role,name){
 let child=new Batch(this.group,this.material,name)
 child.group.userData.stratum=role
 ;(this.layers??=[]).push(child)
 return child
 }
 surround(x,z){
 const r=hypot(x,z)
 if(!r)return this
 let bin=Math.round(16*Math.atan2(x,z)/tau)
 let key=bin+(r>193?40:0)
 this.sections??={}
 if(!this.sections[key]){
 let l=bin*tau/16,d=r>193?241:127
 let sub=this.sections[key]=new Batch(this.group,this.material,'远景林带 '+key)
 sub.group.userData.grove=V(d*sin(l),0,d*cos(l))
 }
 return this.sections[key]
 }
 surf(m='solid'){return this.surfs[m]??=new Surface()}
 put(g,m,p,s,c=0xffffff,q=identity){
 let key=g+'|'+m
 let a=this.instances[key]??={g,m,mat:[],col:[]}
 if(Array.isArray(q))q=rot(...q)
 if(typeof s==='number')scale.setScalar(s);else scale.set(...s)
 transform.compose(vec(p),q,scale).toArray(a.mat,a.mat.length)
 a.col.push(...rgb(c))
 }
 box(p,s,c,q,m='solid'){this.put('box',m,p,s,c,q)}
 orb(p,s,c,q,m='solid',g='ball'){this.put(g,m,p,s,c,q)}
 bar(a,b,r,c,m='solid',g='pole',wide=1){
 a=vec(a);b=vec(b)
 let d=a.distanceTo(b)
 if(d<.00001)return
 this.put(g,m,V().lerpVectors(a,b,.5),[r*wide,d,r],c,align(a,b))
 }
 glow(p,r,c,k=1){this.lights.push([vec(p),r,tone(c,k)])}
 // Rotate terrain-conforming assemblies as a unit. The recording boundary
 // preserves per-instance materials, IDs and the positions of actual lights.
 frame(p,yaw){
 const starts=new Map([...Object.values(this.surfs).map(q=>[q,q.p.length]),...Object.values(this.instances).map(q=>[q,q.mat.length])])
 const l=this.lights.length
 const a=cos(yaw),d=sin(yaw)
 const F=new T.Matrix4().makeRotationY(yaw)
 F.setPosition(p.x-p.x*a-p.z*d,0,p.z+p.x*d-p.z*a)
 return ()=>{
 if(!yaw)return
 let v=V(),m=new T.Matrix4()
 for(let q of Object.values(this.surfs)){
 let i0=starts.get(q)||0
 for(let i=i0;i<q.p.length;i+=3){
 v.fromArray(q.p,i).applyMatrix4(F).toArray(q.p,i)
 if(q.n.length>i)v.fromArray(q.n,i).transformDirection(F).toArray(q.n,i)
 }
 }
 for(let q of Object.values(this.instances)){
 for(let i=starts.get(q)||0;i<q.mat.length;i+=16)m.fromArray(q.mat,i).premultiply(F).toArray(q.mat,i)
 }
 for(let i=l;i<this.lights.length;i++)this.lights[i][0]=this.lights[i][0].clone().applyMatrix4(F)
 return F
 }
 }
 finish(){
 if(this.layers)for(let child of this.layers)child.finish()
 if(this.sections)for(let s of Object.values(this.sections))s.finish()
 for(let [m,b] of Object.entries(this.surfs)){
 if(!b.f.length)continue
 let o=new T.Mesh(b.build(),this.material(m));o.userData.owned=true;this.group.add(o)
 if(m==='bark'&&this.group.userData.suture){
 let {start,steps,sides}=this.group.userData.suture
 let n=o.geometry.attributes.normal
 function join(i,j){
 let a=V().fromBufferAttribute(n,i).add(V().fromBufferAttribute(n,j)).normalize()
 n.setXYZ(i,...a);n.setXYZ(j,...a)
 }
 for(let j=0;j<=steps;j++){let i=start+j*(sides+1);join(i,i+sides)}
 for(let i=0;i<=sides;i++)join(start+i,start+i+steps*(sides+1))
 }
 }
 for(let a of Object.values(this.instances)){
 let g=shapes[a.g],n=a.col.length/3
 let o=new T.InstancedMesh(g,this.material(a.m),n)
 o.instanceMatrix.array.set(a.mat)
 o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(a.col),3)
 o.computeBoundingSphere()
 if(['small','leaflet','fern','lotusFlower','tuft','blade1'].includes(a.g)||a.g==='pebble'&&a.m==='leaf')o.layers.set(1)
 this.group.add(o)
 }
 if(this.lights.length){
 let g=new T.BufferGeometry(),p=[],c=[],r=[]
 for(let [point,size,col] of this.lights){p.push(...point);c.push(...col);r.push(size)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('size',new T.Float32BufferAttribute(r,1))
 let o=new T.Points(g,this.material('glow'));o.userData.owned=true;o.renderOrder=9;this.group.add(o)
 }
 this.instances={};this.surfs={};this.lights=[]
 return this.group
 }
}
// A tapered sweep with parallel-transported frames. Ring radius is interpolated
// in spline parameter space so branch anchors can use identical local frames.
export function sweep(b,path,c,material='solid',sides=7,steps=(path.length-1)*3,opts={}){
 const surf=b.surf(material),spline=new T.CatmullRomCurve3(path.map(v=>V(...v))),radii=path.map(v=>v[3])
 let rings=[],u,dist=0,last,offset=surf.p.length/3,tex=opts.tile||max(.45,radii[0]*1.8)
 for(let i=0;i<=steps;i++){
 let t=i/steps,p=spline.getPoint(t),a=spline.getTangent(t),j=min(path.length-2,floor(t*(path.length-1))),h=t*(path.length-1)-j
 let r=mix(radii[j],radii[j+1],h)
 if(!u)u=abs(a.y)>.75?V(1,0,0):up.clone()
 let v=V().crossVectors(a,u).normalize();u=V().crossVectors(v,a).normalize()
 if(last)dist+=last.distanceTo(p)
 last=p
 rings.push({p,u,v,a,r,t,ridge:opts.ridge||0})
 for(let k=0;k<=sides;k++){
 let ang=k*tau/sides,x=cos(ang),y=sin(ang),d=u.clone().multiplyScalar(x).addScaledVector(v,y)
 let w=opts.ridge||0,l=r*(1+w*(.54*sin(5*ang+t*6)+.29*sin(9*ang-t*8)+.32*sin(3*ang-t*3)+.17*sin(16*ang+t*4)))
 let pt=p.clone().addScaledVector(d,l)
 let shade=typeof c==='function'?c(pt,d,t,ang,l/r):c
 let idx=surf.add(pt,shade,k/sides*(opts.wrap||max(1,Math.round(tau*radii[0]/tex))),dist/tex)
 if(i&&k)surf.quad(idx-sides-2,idx-sides-1,idx,idx-1)
 }
 }
 if(opts.cap!==false)for(let j=1;j<sides-1;j++){
 let end=offset+steps*(sides+1)
 surf.f.push(offset,offset+j+1,offset+j,end,end+j,end+j+1)
 }
 return rings
}
export function cable(b,a,d,r,sag,c=0x695543,steps=12){
 a=vec(a);d=vec(d)
 let last=a
 for(let i=1;i<=steps;i++){
 let t=i/steps,p=V().lerpVectors(a,d,t);p.y-=sag*4*t*(1-t)
 b.bar(last,p,r,c,'solid','thread');last=p
 }}
export function clearGroup(o){o.traverse(a=>{if(a.userData.owned)a.geometry.dispose();if(a.isInstancedMesh)a.dispose()});o.removeFromParent()}
// The hollow base is a quantised, watertight shell. Room reveals and the
// rise of each covered stair share their vertices with the carved trunk.
export function from64(data){
 if(data instanceof Uint8Array)return data
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(data)
 let str=atob(data),bytes=new Uint8Array(str.length)
 for(let k=0;k<str.length;k++)bytes[k]=str.charCodeAt(k)
 return bytes
}
export async function heartwood(data){
 const ab=await new Response(new Blob([from64(data)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const [nv,nf]=new Uint32Array(ab,0,2),d=new Float32Array(ab,8,6),q=new Uint16Array(ab,32,3*nv)
 const p=new Float32Array(3*nv),c=new Float32Array(3*nv),st=new Float32Array(2*nv)
 const g=new T.BufferGeometry()
 for(let k=0;k<p.length;k+=3)for(let j=0;j<3;j++)p[k+j]=d[j]+q[k+j]/65535*d[3+j]
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setIndex(new T.BufferAttribute(new Uint16Array(ab,32+6*nv,3*nf),1))
 g.computeVertexNormals()
 const n=g.attributes.normal.array
 for(let i=0;i<nv;i++){
 const k=3*i,x=p[k],y=p[k+1],z=p[k+2],h=abs(x),r=hypot(x,z*.61)
 let v=ns(x*.29+.037*y,z*.374-y*.064)
 let outward=((x*n[k]+.53*z*n[k+2])/max(1,r))
 let moss=ss(.33,.88,n[k+1]+.26*v)*ss(.12,.79,outward)*.64*ss(38,17,y)
 let color=blend(0xc3916f,0x96ae46,moss)
 let brightness=(.89+.16*v+.072*ns(x*.73-y*.173,z*.617))*(.78+.27*ss(-.08,.92,outward))
 c.set(tone(color,brightness),k)
 st[2*i]=atan2(x,z*.594)*3.71+y*.047+.12*cos(y*.41)+.16*sin(x*.69+y*.32)
 st[2*i+1]=(y-.55*z-.13*h)/6.36
 }
 g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('uv',new T.BufferAttribute(st,2))
 shapes.heartwood=g
}
export async function animal(data,key){
 const ab=await new Response(new Blob([from64(data)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 let [nv,nf]=new Uint32Array(ab,0,2),d=new Float32Array(ab,8,6),p=[],c=[],n=[]
 let q=new DataView(ab)
 for(let i=0;i<nv;i++)for(let j=0;j<3;j++){
 const k=32+12*i;p.push(d[j]+q.getUint16(k+2*j,true)/65535*d[j+3]);n.push(q.getInt8(k+6+j)/127);c.push(q.getUint8(k+9+j)/255)
 }
 const g=geo(p,c,null,null,n);g.setIndex(new T.BufferAttribute(new Uint16Array(ab,32+12*nv,3*nf),1));shapes[key]=g
}
