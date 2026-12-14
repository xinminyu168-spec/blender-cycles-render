// Run through esbuild (platform=node, format=esm) from the site directory.
// Emits the exact tessellated physical shell and luminaire positions used to
// regenerate the two volumes in probes.cpp. Output paths are scratch files.
import fs from 'node:fs'
import {T,Batch,V,shapes,heartwood,animal} from '../src/mesh.js'
import {heart} from '../src/heart.js'
import {hero} from '../src/tree.js'
import {towns,market} from '../src/district.js'
const outdoors=process.argv[3]==='sky',trade=process.argv[3]==='trade'
import {natureShapes} from '../src/leaf.js'
const scene=new T.Scene()
for(let id of ['heartwood','stag','pard'])await (id==='heartwood'?heartwood:animal)(fs.readFileSync('assets/'+id+'.bin.gz').toString('base64'),id)
natureShapes()
const mats={}
const b=new Batch(scene,k=>mats[k]??=Object.assign(new T.MeshBasicMaterial(),{name:k}),'hall')
if(trade){
 const layout=towns(new Batch(new T.Scene(),null,'layout'))
 market(b,layout)
}else if(outdoors)hero(b);else heart(b)
b.finish()
const tris=[],lights=[],p=[],m=new T.Matrix4()
const box=trade?new T.Box3(V(691,78,-477),V(728,102,-399)):outdoors?new T.Box3(V(-84,-12,-26),V(84,82,77)):new T.Box3(V(-10.4,4.98,10.79),V(10.4,29.1,56.52))
let cnt={}
scene.traverse(o=>{
 if(o.isPoints){
 let {position:a,size:r,color:c}=o.geometry.attributes
 for(let i=0;i<a.count;i++){
 let v=V().fromBufferAttribute(a,i)
 if(box.containsPoint(v)&&c.getX(i)>c.getZ(i)*1.17){
 let power=r.getX(i)
 lights.push(...v,power)
 }
 }
 return
 }
 if(!o.isMesh||['leaf','grass','spray','leaves','lamp','lit','spirit','glow','blossom','weave','moonbud'].includes(o.material.name))return
 let g=o.geometry,attr=g.attributes.position,idx=g.index?.array
 const triangle=(a,b,c)=>{
 if(trade){
 if(Math.max(a.y,b.y,c.y)<77.8||Math.min(a.y,b.y,c.y)>103||Math.max(a.x,b.x,c.x)<690||Math.min(a.x,b.x,c.x)>729||Math.max(a.z,b.z,c.z)<-478||Math.min(a.z,b.z,c.z)>-398)return
 }else if(outdoors){
 if(Math.max(a.y,b.y,c.y)<-10||Math.min(a.y,b.y,c.y)>89||Math.max(a.x,b.x,c.x)<-93||Math.min(a.x,b.x,c.x)>93||Math.max(a.z,b.z,c.z)<-33||Math.min(a.z,b.z,c.z)>84)return
 }else if(Math.max(a.y,b.y,c.y)<4.95||Math.min(a.y,b.y,c.y)>29.3||Math.max(a.x,b.x,c.x)<-10.57||Math.min(a.x,b.x,c.x)>10.57||Math.max(a.z,b.z,c.z)<10.62||Math.min(a.z,b.z,c.z)>56.73)return
 tris.push(...a,...b,...c)
 cnt[o.material.name]=(cnt[o.material.name]||0)+1
 }
 for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
 if(o.isInstancedMesh)o.getMatrixAt(i,m)
 else m.identity()
 for(let j=0;j<attr.count;j++)(p[j]??=V()).fromBufferAttribute(attr,j).applyMatrix4(m)
 if(idx)for(let j=0;j<idx.length;j+=3)triangle(p[idx[j]],p[idx[j+1]],p[idx[j+2]])
 else for(let j=0;j<attr.count;j+=3)triangle(p[j],p[j+1],p[j+2])
 }
})
console.log(lights.length/4,'lamps,',tris.length/9,'triangles',cnt)
fs.writeFileSync(process.argv[2]||'lamps.bin',Buffer.concat([Buffer.from(Uint32Array.of(tris.length/9,lights.length/4).buffer),Buffer.from(new Float32Array(tris).buffer),Buffer.from(new Float32Array(lights).buffer)]))
