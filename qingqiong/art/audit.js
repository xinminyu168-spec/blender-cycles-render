import fs from 'node:fs'
import {T,Batch,V,shapes,heartwood,animal} from '../src/mesh.js'
import {hero} from '../src/tree.js'
import {natureShapes} from '../src/leaf.js'
import {valley} from '../src/valley.js'
import {understory} from '../src/life.js'
import {homes,walkways} from '../src/dwell.js'
import plan from './chambers.json'
async function make(){
 const scene=new T.Scene()
 for(let a of ['heartwood','stag','pard','watcher','seeker','guide','sylvan'])await (a==='heartwood'?heartwood:animal)(fs.readFileSync('assets/'+a+'.bin.gz').toString('base64'),a)
 natureShapes()
 const library={}
 for(let k of [hero,valley,understory]){
 let b=new Batch(scene,m=>library[m]??=Object.assign(new T.MeshBasicMaterial(),{name:m}),k.name)
 k(b);b.finish()
 }
 scene.updateMatrixWorld()
 return {scene,homes,walkways,plan,T,V,shapes}
}

import {gardenDeck} from '../src/oldgrowth.js'
import {ascent} from '../src/ascent.js'
import {inspectRigging} from './rigging.js'
await audit()
async function audit(){
const {scene,homes,walkways,plan,T,V,shapes}=await make()
const names=new Map(Object.entries(shapes).map(([k,v])=>[v,k]))
let samples=[],cell=new Map()
const key=(x,z)=>(Math.floor(x)+210)*1024+Math.floor(z)+300
const span=(name,f,w=.236,h=1.911)=>{
 let n=Math.ceil(f(0).distanceTo(f(1))/.094)
 let a=f(0),b=f(1)
 let cross=V(b.z-a.z,0,a.x-b.x).normalize()
 for(let i=0;i<=n;i++)for(let s of [-1,-.45,0,.45,1]){
 let t=i/n,p=f(t).addScaledVector(cross,s*w)
 let q={name,t,s,p,h},k=key(p.x,p.z)
 if(!cell.has(k))cell.set(k,[])
 cell.get(k).push(q);samples.push(q)
 }
}
for(let [i,r] of walkways.entries())span('bridge'+i,t=>r.Q(t,0,0))
function stair(id,x,y,z,h,v,w=.266){span(id,t=>V(x,y+t*(h-y),z+t*(v-z)),w,1.961)}
for(let [i,r] of plan.stairs.entries())stair('stair'+i,r.x,plan.levels[i].y,r.from,plan.levels[i+1].y,r.to)
stair('lower',0,-2.7,74.47,2.362,63.35)
stair('upper',0,2.362,61.95,6.84,54.57)
stair('side',13.414,6.84,51.04,10.54,45.113)
for(let [i,l] of plan.levels.entries())stair('door'+i,0,l.y,i?l.z+1.1:l.veranda,l.y,l.back+2)
stair('sideDoor',10.97,10.54,45.58,10.54,40.12)
for(let i=0;i<ascent.path.length-1;i++){
 let s=ascent.path[i].at,e=ascent.path[i+1].at
 for(let j=0;j<4;j++)span('ascend'+i,t=>ascent.ground(s+(e-s)*(j+t)*.25),.287,1.973)
}
for(let j=0;j<8;j++)span('terrace'+j,t=>gardenDeck((j+t)*.125,-1.306,0),.289,1.773)
let floors=new Map()
let records={},matrix=new T.Matrix4()
function tri(a,b,c,meta){
 let minY=Math.min(a.y,b.y,c.y),maxY=Math.max(a.y,b.y,c.y)
 if(maxY< -2.8||minY>40)return
 let i0=Math.floor(Math.min(a.x,b.x,c.x)),i1=Math.floor(Math.max(a.x,b.x,c.x))
 let j0=Math.floor(Math.min(a.z,b.z,c.z)),j1=Math.floor(Math.max(a.z,b.z,c.z))
 if(i1< -81||i0>79||j1<3||j0>76)return
 let u=b.x-a.x,v=b.z-a.z,r=c.x-a.x,s=c.z-a.z
 let det=u*s-v*r
 if(Math.abs(det)<1e-9)return
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
 let arr=cell.get(key(i,j))
 if(!arr)continue
 for(let {name,t,s:m,p,h} of arr){
 if(p.y-.51>maxY||p.y+h<minY)continue
 let U=((p.x-a.x)*s-(p.z-a.z)*r)/det,K=(u*(p.z-a.z)-v*(p.x-a.x))/det
 if(U<0||K<0||K+U>1)continue
 let dist=a.y-p.y+(b.y-a.y)*U+(c.y-a.y)*K
 if(dist>=-.29&&dist<=.231&&!['solid','bronze','rope'].includes(meta.m))floors.set(p,true)
 if(dist<.232||dist>h)continue
 let id=meta.m+' '+meta.shape,code=name+'|'+id+'|'+meta.k
 let out=records[code]??={name,id,n:0,t:[1,0],cc:0,h:[50,0],x:[p.x,p.y,p.z],obj:meta.mid}
 out.n++;out.cc+=m===0?1:0;out.t=[Math.min(out.t[0],t),Math.max(out.t[1],t)];out.h=[Math.min(out.h[0],dist),Math.max(out.h[1],dist)]
 }
 }
}
const points=[]
let no=0
scene.traverse(o=>{
 if(!o.isMesh||['leaves','spray','leaf','silk','grass','glow','spirit','fall','lamp','weft','lit','paper','wild'].includes(o.material.name))return
 let g=o.geometry,p=g.attributes.position,idx=g.index?.array,shape=names.get(g)||'mesh'
 let m=o.material.name
 for(let k=0;k<(o.count||1);k++){
 let mid
 if(o.isInstancedMesh){
 o.getMatrixAt(k,matrix)
 let v=matrix.elements
 let r=Math.abs(v[0])+Math.abs(v[4])+Math.abs(v[8])+Math.abs(v[1])+Math.abs(v[5])+Math.abs(v[9])+Math.abs(v[2])+Math.abs(v[6])+Math.abs(v[10])
 if(v[13]-r>41||v[13]+r< -4||v[14]-r>77||v[14]+r<3||Math.abs(v[12])-r>84)continue
 mid=[...v.slice(12,15),Math.hypot(...v.slice(0,3)),Math.hypot(...v.slice(4,7))]
 }else matrix.identity()
 let meta={m,shape,k:no++,mid}
 for(let j=0;j<p.count;j++)(points[j]??=V()).fromBufferAttribute(p,j).applyMatrix4(matrix)
 if(idx)for(let j=0;j<idx.length;j+=3)tri(points[idx[j]],points[idx[j+1]],points[idx[j+2]],meta)
 else for(let j=0;j<p.count;j+=3)tri(points[j],points[j+1],points[j+2],meta)
 }
})
const results=Object.values(records).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true})||b.n-a.n)
if(results.length)fs.writeFileSync('obstacles.json',JSON.stringify(results,(k,v)=>typeof v==='number'?+v.toFixed(3):v,1))
const print=a=>a.map(v=>+v.toFixed(2)).join(',')
let ids=new Map
for(let a of results){
 let k=a.name+' '+a.id
 if(!ids.has(k))ids.set(k,[0,0,a])
 let g=ids.get(k)
 g[0]+=a.cc;g[1]+=a.n
}
for(let [k,[mid,n,a]] of ids)console.log(k,mid+'/'+n,'t',print(a.t),'h',print(a.h),a.obj?print(a.obj.slice(0,3)):print(a.x))
let missing={}
for(let {p,name,t,s} of samples)if(!floors.get(p)){
 let d=missing[name]??=[0,1,0,0]
 d[0]++;d[1]=Math.min(d[1],t);d[2]=Math.max(d[2],t);d[3]+=s===0?1:0
}
console.log('floors missing',JSON.stringify(missing,(k,v)=>typeof v==='number'?+v.toFixed(2):v))
console.log(samples.length+' samples, '+results.length+' obstacles')

let rows=inspectRigging(homes)
console.table(rows.map(o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,+v.toFixed(3)]))))
console.log('Ascent path in metres:',ascent.distance.toFixed(2))
if(rows.length!==11||rows.some(a=>a.inset<1||a.offset>.05||a.minDrop<.18||a.cantilever>2.65))throw Error('Suspension geometry changed')
if(results.length||Object.keys(missing).length)throw Error('Check the sampled walkable routes')
}
