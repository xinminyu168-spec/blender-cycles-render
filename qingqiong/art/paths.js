// Offline 3D walkability field. Run node art/tools.mjs paths from site.
// Candidate surfaces use construction datums. Test the actual triangles,
// remove points obstructed at body height and keep the reachable component.
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {T,Batch,V,shapes,heartwood,animal,clamp,abs,max,min,hypot} from '../src/mesh.js'
import {hero} from '../src/tree.js'
import {natureShapes} from '../src/leaf.js'
import {valley,floorY} from '../src/valley.js'
import {homes,walkways} from '../src/dwell.js'
import {gardenDeck} from '../src/oldgrowth.js'
import plan from './chambers.json'
const scene=new T.Scene(),library={}
for(let id of ['heartwood','stag','pard','watcher','sylvan','guide','seeker'])await (id==='heartwood'?heartwood:animal)(fs.readFileSync('assets/'+id+'.bin.gz').toString('base64'),id)
natureShapes()
for(let k of [hero,valley]){
 let b=new Batch(scene,m=>library[m]??=Object.assign(new T.MeshBasicMaterial(),{name:m}),k.name)
 k(b);b.finish()
}
scene.updateMatrixWorld()
const unit=.08, step=1/unit, ix=1100, width=2200, length=2048, cap=1080000
const at=(x,z)=>Math.round(z*step)*width+ix+Math.round(x*step)
const X=k=>(k%width-ix)*unit, Z=k=>Math.floor(k/width)*unit
const col=new Int32Array(width*length),next=new Int32Array(cap),cell=new Int32Array(cap)
const height=new Float32Array(cap),area=new Uint8Array(cap),floor=new Uint8Array(cap)
const occupied=new Int32Array(cap),info=['none'],tile=new Uint8Array(cap)
let N=1,debug=!!process.argv[2]
function point(i,j,h,region){
 let k=i+j*width
 for(let l=col[k];l;l=next[l])if(abs(height[l]-h)<.17){
 if(region>=area[l]){height[l]=h;area[l]=region}
 return
 }
 if(N>=cap)throw Error('Increase path cell allocation')
 let l=N++;next[l]=col[k];col[k]=l;cell[l]=k;area[l]=region;height[l]=h
}
function box(x0,x1,z0,z1,y,region){
 let dx=ix+Math.ceil(x0*step),end=ix+Math.floor(x1*step)
 for(let j=Math.ceil(z0*step);j<=z1*step;j++)for(let i=dx;i<=end;i++){
 let u=typeof y==='function'?y((i-ix)*unit,j*unit):y
 if(Number.isFinite(u))point(i,j,u,region)
 }
}
function link(P,Q,r,area,f,margin=.064){
 let x=Q.x-P.x,z=Q.z-P.z,m=Math.hypot(x,z)
 if(m<.01)return
 x/=m;z/=m
 box(min(P.x,Q.x)-r,max(P.x,Q.x)+r,min(P.z,Q.z)-r,max(P.z,Q.z)+r,(a,b)=>{
 let m1=a-P.x,m2=b-P.z,t=m1*x+m2*z
 if(t>=-margin&&t<=m+margin&&abs(m1*z-m2*x)<r)return f?f(clamp(t/m,0,1)):P.y+(Q.y-P.y)*clamp(t/m,0,1)
 },area)
}
box(-12.61,12.61,74.38,152.64,(x,z)=>{
 if(abs(x)>2.07+.364*(z-74.4)||abs(x)>9&&z>139)return
 let t=floorY(x,z)
 return t+(Math.abs(x)<1.726?.114:.02)
},1)
for(let [i,l] of plan.levels.entries()){
 box(-l.w,l.w,l.back-.057,l.z+.142,l.y,10+i)
}
for(let [i,[w,f,bow,h,z,lip,r]] of [[14.96,54.65,5.72,6.84,50.64,1.071,.021],[5.36,43.5,1.13,12.21,40.53,.744,.021],[4.93,38.8,.89,15.81,36.78,.648,.021],[11.84,27.74,6.169,23.76,24.79,1.44,.018],[6.53,63.51,.763,2.362,59.74,1.02,.011]].entries()){
 box(-w,w,z-9,f+.05,(x,v)=>{
 let u=x/w,front=f-bow*(.64*u*u+.36*u*u*u*u)
 let rear=max(i===3?19.22:0,min(z-lip-r*x*x,front-2.59))
 if(v>rear-.127&&v<front+.029)return h
 },i===4?3:6+i)
}
for(let [i,r] of plan.stairs.entries())link(V(r.x,plan.levels[i].y,r.from),V(r.x,plan.levels[i+1].y,r.to),r.w/2,20+i)
link(V(0,-2.7,74.47),V(0,2.362,63.35),.852,4,t=>max(-2.486,-2.7+5.062*t))
link(V(0,2.362,61.95),V(0,6.84,54.57),.779,5)
box(11.4,14.589,49.168,52.317,6.84,6)
link(V(13.414,6.84,51.04),V(13.414,10.54,45.113),.68,23)
box(8.16,14.83,43.166,45.147,10.54,14)
box(9.143,12.613,39.22,46.11,10.54,14)
box(-18.942,-5.211,36,52,(x,z)=>{
 let t=clamp((-x-5.269)/12.211,0,1),h=gardenDeck(t)
 if(z<h.z+.075&&z>h.z-4.017)return h.y
},15)
for(let [i,r] of walkways.entries())link(r.A,r.D,.58,60+i,t=>r.Q(t,0,0).y,.121)
for(let q of homes){
 const {p,w,d}=q
 box(p.x-w*.493,p.x+w*.493,p.z-d*.498,p.z+d*.498,p.y,40+q.id)
}
for(let [x,y,z,w,d] of [[-27.39,20.729,23.41,3.99,3.83],[19.81,23.713,16.799,3.99,3.83],[-18.83,23.76,21.1,4.08,3.37],[14.82,23.76,20.97,2.61,3.37],[-79.3,37.17,13.19,4.25,4.11],[74.3,34.68,14.6,4.25,4.11]]){
 box(x-w*.5,x+w*.5,z-d*.5,z+d*.5,y,x<0?25:26)
}
console.log('candidates',N-1)
const maxCol=new Float32Array(col.length).fill(-128),minCol=new Float32Array(col.length).fill(128)
for(let l=1;l<N;l++){
 let j=cell[l];maxCol[j]=max(maxCol[j],height[l]+1.781);minCol[j]=min(minCol[j],height[l]-.39)
}
let solid=1,foot=0,material=0
function hit(key,lo,hi,walk){
 if(hi<minCol[key]||lo>maxCol[key])return
 for(let l=col[key];l;l=next[l]){
 if(hi<height[l]-.331||lo>height[l]+1.776)continue
 if(walk&&hi-height[l]<=.222&&hi-height[l]>-.27){floor[l]=1;tile[l]=material}
 if(hi>=height[l]+.237&&lo<=height[l]+1.761)occupied[l]=solid
 }
}
function edge(A,B){
 let dx=(B.x-A.x)*step,dz=(B.z-A.z)*step,h=B.y-A.y,x=A.x*step+ix,z=A.z*step
 let n=Math.max(1,Math.ceil(max(abs(dx),abs(dz))*1.73))
 for(let i=0;i<=n;i++){
 let t=i/n,k=Math.round(z+t*dz)*width+Math.round(x+t*dx),q=A.y+t*h
 if(!col[k])continue
 hit(k,max(min(A.y,B.y),q-.5*abs(h)/n),min(max(A.y,B.y),q+.5*abs(h)/n),0)
 }
}
function tri(a,b,c){
 let y0=min(a.y,b.y,c.y),y1=max(a.y,b.y,c.y)
 if(y1< -3.28||y0>40.36)return
 let z0=min(a.z,b.z,c.z),z1=max(a.z,b.z,c.z)
 if(z1<2.19||z0>153)return
 let x0=min(a.x,b.x,c.x),x1=max(a.x,b.x,c.x)
 if(x1< -81.59||x0>76.48||(z0>54&&min(abs(x0),abs(x1))>22&&x0*x1>0)||(y0>4&&z0>75))return
 let L=Math.ceil(x0*step)+ix,R=Math.floor(x1*step)+ix,J=Math.ceil(z0*step),K=Math.floor(z1*step)
 let u=b.x-a.x,v=b.z-a.z,m=c.x-a.x,n=c.z-a.z
 let det=u*n-v*m,dx=(b.y-a.y)*n-(c.y-a.y)*v,dz=(c.y-a.y)*u-(b.y-a.y)*m
 let flat=(dx*dx+dz*dz)<.69*det*det
 if(!flat&&abs(det)<.02*(dx*dx+dz*dz+1.)){edge(a,b);edge(a,c);edge(b,c)}
 if(abs(det)<1e-10)return
 for(let j=J;j<=K;j++){
 let z=j*unit-a.z,k=j*width+L
 for(let i=L;i<=R;i++,k++){
 if(!col[k]||y0>maxCol[k]||y1<minCol[k])continue
 let x=(i-ix)*unit-a.x,d1=(x*n-z*m)/det,d2=(u*z-v*x)/det
 if(d1<0||d2<0||d1+d2>1)continue
 let h=a.y+(dx*x+dz*z)/det
 hit(k,h,h,foot&&flat)
 }
 }
}
const names=new Map(Object.entries(shapes).map(([k,v])=>[v,k]))
let points=[],matrix=new T.Matrix4()
scene.traverse(o=>{
 if(!o.isMesh||['leaves','spray','leaf','silk','grass','glow','spirit','fall','weft','lit','wild','catFuzz','doeFuzz','attendant'].includes(o.material.name))return
 let g=o.geometry,p=g.attributes.position,idx=g.index?.array,shape=names.get(g)||'mesh',m=o.material.name
 foot=['panel','timber','rock','ground','heart'].includes(m)
 material=m==='ground'?3:m==='rock'?2:1
 for(let k=0;k<(o.count||1);k++){
 if(o.isInstancedMesh){
 o.getMatrixAt(k,matrix)
 let v=matrix.elements
 let r=abs(v[0])+abs(v[4])+abs(v[8])+abs(v[1])+abs(v[5])+abs(v[9])+abs(v[2])+abs(v[6])+abs(v[10])
 if(v[13]-r>41||v[13]+r< -4||v[14]-r>154||v[14]+r<2||abs(v[12])-r>83)continue
 if(shape==='pebble'&&r<.101)continue
 }else matrix.identity()
 if(debug)solid=info.push(m+'_'+shape+'_'+k+(o.isInstancedMesh?'@'+matrix.elements.slice(12,15).map(a=>a.toFixed(2)).join(','):''))-1
 for(let j=0;j<p.count;j++)(points[j]??=V()).fromBufferAttribute(p,j).applyMatrix4(matrix)
 if(idx)for(let j=0;j<idx.length;j+=3)tri(points[idx[j]],points[idx[j+1]],points[idx[j+2]])
 else for(let j=0;j<points.length&&j<p.count;j+=3)tri(points[j],points[j+1],points[j+2])
 }
})
// Fill only joint-width gaps surrounded by verified surfaces.
const sides=[1,-1,width,-width,width-1,width+1,1-width,-width-1]
const adjacent=(key,h,mask=null,th=.131)=>{
 let u=col[key],best=0,d=th
 for(;u;u=next[u])if(!mask||mask[u]){
 let q=abs(height[u]-h)
 if(q<d){d=q;best=u}
 }
 return best
}
const safe=new Uint8Array(cap),cluster=new Int32Array(cap),flood=new Int32Array(cap)
let ok=0
for(let i=1;i<N;i++){
 if(occupied[i])continue
 let k=cell[i],h=height[i],S=0
 for(let d of sides){
 let l=adjacent(k+d,h,null,.191)
 if(l&&floor[l])S++
 }
 if(!floor[i]&&S<5)continue
 if(S<3)continue
 let clear=true
 for(let u=-2;u<=2&&clear;u++)for(let v=-2;v<=2&&clear;v++){
 if(u*u+v*v>5)continue
 let l=adjacent(k+u+v*width,h,null,.193)
 if(l&&occupied[l]){
 // At a stair's toe the last flat floor projects beneath a step.
 // Test headroom on the step, not a fictitious layer below it.
 let stair=false
 if(area[i]>=20&&area[i]<=23||area[i]===4||area[i]===5)
 for(let j=col[k+u+v*width];j;j=next[j])if(area[j]===area[i]&&abs(height[j]-h)<.137&&floor[j])stair=!occupied[j]
 if(!stair)clear=false
 }
 }
 if(!clear)continue
 safe[i]=1;ok++
}
let stats=[]
function expand(i){
 let head=0,tail=1,regions=new Map(),id=stats.length+1
 flood[0]=i;cluster[i]=id
 while(head<tail){
 let u=flood[head++],a=area[u]
 regions.set(a,(regions.get(a)||0)+1)
 for(let d of sides){
 let j=adjacent(cell[u]+d,height[u],safe,.112)
 if(!j||cluster[j])continue
 cluster[j]=id;flood[tail++]=j
 }
 }
 stats.push({id,count:tail,region:[...regions.entries()].map(([a,n])=>a+'-'+n).join(' '),x:X(cell[i]).toFixed(2),y:height[i].toFixed(2),z:Z(cell[i]).toFixed(2)})
}
let start=adjacent(at(0,132),.12,safe,.47)
if(!start)throw Error('Approach to the temple is blocked')
expand(start)
for(let i=1;i<N;i++)if(safe[i]&&!cluster[i])expand(i)
console.log('safe',ok,'entry',stats[0].count,'parts',stats.length)
console.log(stats.filter(q=>q.count>106).sort((a,b)=>b.count-a.count).slice(0,30).map(q=>[q.id,q.count,q.x,q.y,q.z,q.region].join(' ')).join('\n'))
if(debug){
 let records=[]
 for(let i=1;i<N;i++){
 if(area[i]===1&&Z(cell[i])>79)continue
 records.push([Math.round(100*X(cell[i])),Math.round(100*height[i]),Math.round(100*Z(cell[i])),cluster[i],occupied[i],area[i],floor[i]])
 }
 fs.writeFileSync(process.argv[2],JSON.stringify({info,records}))
}
if(!debug){
 // Assert every named destination, all seventeen bridges and the four staircases.
 const route=new Set()
 for(let i=1;i<N;i++)if(cluster[i]===1)route.add(area[i])
 for(let q of [1,3,4,5,6,7,8,9,10,11,12,13,14,15,20,21,22,23,25,26,...homes.map(h=>40+h.id),...walkways.map((_,i)=>60+i)])if(!route.has(q))throw Error('Unreachable walk surface '+q)
 let arr=[]
 for(let i=1;i<N;i++)if(cluster[i]===1)arr.push(BigInt(cell[i])<<32n|BigInt(area[i])<<24n|BigInt(tile[i])<<16n|BigInt(Math.round(8192+height[i]*1000)))
 arr.sort((a,b)=>a>b?1:a===b?0:-1)
 const data=new BigUint64Array(arr.length+1)
 for(let i=0;i<arr.length;i++){
 data[i+1]=arr[i]-(i?arr[i-1]&0xffffffff00000000n:0n)
 }
 data[0]=BigInt(width)<<32n|BigInt(ix)<<16n|BigInt(Math.round(unit*1000))
 fs.writeFileSync('assets/passage.bin.gz',gzipSync(Buffer.from(data.buffer),{level:9}))
}
