import {T,V,shapes,max,min} from './mesh.js'

// Each inexpensive silhouette shares the exact control points of its
// detailed parent. Normals, pigments and wind coordinates never switch.
function indexed(parent,indices){
 const g=new T.BufferGeometry()
 for(let k of Object.keys(parent.attributes))g.setAttribute(k,parent.attributes[k])
 g.setIndex(indices)
 return g
}
function foliage(g){
 let ids=[]
 const strip=(offset,width,x,y)=>{
 for(let i=1;i<y.length;i++)for(let j=1;j<x.length;j++){
 let u=offset+y[i-1]*width,v=offset+y[i]*width,a=u+x[j-1],b=u+x[j],c=v+x[j],d=v+x[j-1]
 ids.push(a,b,d,b,c,d)
 }
 }
 if(g===shapes.fern){
 for(let i=0;i<36;i++)strip(9*i,3,[0,2],[0,2])
 strip(324,2,[0,1],[0,3,6,9,12])
 }else if(g===shapes.small||g===shapes.tuft){
 let n=g===shapes.small?12:21
 for(let i=0;i<n;i++){
 let a=i*8
 ids.push(a,a+1,a+4,a+1,a+5,a+4,a+4,a+5,a+6)
 }
 }else if(g===shapes.leaflet){
 strip(0,4,[0,2,3],[0,2,4,6])
 }else{
 const y=g===shapes.blade0?[0,3,7,11,15,18]:[0,3,6,8,11]
 strip(0,9,[0,3,5,8],y)
 }
 return indexed(g,ids)
}
function partition(group,node,detail,limit,targets){
 const src=node.instanceMatrix.array,c=node.instanceColor.array
 const a=Array.from({length:node.count},(_,i)=>i)
 function batch(rows,steps){
 if(rows.length>limit&&steps>0){
 let box=new T.Box3(),pt=V()
 for(let i of rows)box.expandByPoint(pt.fromArray(src,i*16+12))
 let d=box.getSize(V()),k=d.x>d.z?0:2
 if(d.y>d.getComponent(k))k=1
 if(d.getComponent(k)>14){
 const axis=12+k
 rows.sort((u,v)=>src[16*u+axis]-src[16*v+axis])
 const mid=rows.length>>1
 batch(rows.slice(0,mid),steps-1)
 batch(rows.slice(mid),steps-1)
 return
 }
 }
 let o=node
 if(rows.length!==a.length){
 o=new T.InstancedMesh(node.geometry,node.material,rows.length)
 o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(rows.length*3),3)
 let t=o.instanceMatrix.array,r=o.instanceColor.array
 for(let j=0;j<rows.length;j++){
 let i=rows[j]
 for(let m=0;m<16;m++)t[j*16+m]=src[i*16+m]
 r[j*3]=c[i*3];r[j*3+1]=c[i*3+1];r[j*3+2]=c[i*3+2]
 }
 o.layers.mask=node.layers.mask;o.renderOrder=node.renderOrder
 o.computeBoundingSphere();group.add(o);node.removeFromParent()
 }
 if(detail){
 o.computeBoundingBox()
 targets.push({box:o.boundingBox,o,high:o.geometry,low:detail,gap:o.geometry===shapes.blade0?38:o.geometry===shapes.fern?28:22})
 }
 }
 batch(a,3)
}
function wood(group,o){
 const geo=o.geometry,idx=geo.index.array,pos=geo.attributes.position.array,bin=new Map(),p=V()
 for(let j=0;j<idx.length;j+=3){
 let a=idx[j]*3,x=pos[a],y=pos[a+1],z=pos[a+2]
 let i=y>77?1:y>43?2:x< -17?3:x>17?4:z<2?5:z>39?6:7
 let dest=bin.get(i)
 if(!dest){dest={indices:[],bounds:new T.Box3()};bin.set(i,dest)}
 for(let k=0;k<3;k++){
 let v=idx[j+k]
 dest.indices.push(v);dest.bounds.expandByPoint(p.fromArray(pos,3*v))
 }
 }
 for(let {indices,bounds} of bin.values()){
 let g=indexed(geo,indices);g.boundingBox=bounds;g.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
 let obj=new T.Mesh(g,o.material)
 obj.layers.mask=o.layers.mask;obj.userData.owned=true
 group.add(obj)
 }
 o.removeFromParent()
}
export function createDetail(layers){
 let targets=[],low=new Map()
 for(let key of ['fern','blade0','blade1','blade2','leaflet','tuft','small']){
 let g=shapes[key]
 if(g)low.set(g,foliage(g))
 }
 for(let layer of layers){
 let list=[]
 layer.traverse(o=>{if(o.isMesh)list.push(o)})
 for(let o of list){
 let g=o.geometry
 if(!o.isInstancedMesh){
 if(g.index?.count>1200000)wood(o.parent,o)
 continue
 }
 if(g===shapes.card)o.renderOrder=3
 if(low.has(g))o.renderOrder=2
 if(o.count>85&&low.has(g))partition(o.parent,o,low.get(g),g===shapes.fern?237:871,targets)
 else if(o.count>3500&&(g===shapes.pole||g===shapes.thread))partition(o.parent,o,null,3422,targets)
 }
 }
 let prev=V(1e5,1e5,1e5),before=0
 return function detail(eye,fov,h,zoom){
 const scale=min(6.4,max(.39,h/1170*.39/Math.tan(fov*.00872664626)*zoom))
 if(eye.distanceToSquared(prev)<.49&&Math.abs(before-scale)<.029)return
 before=scale;prev.copy(eye)
 for(const {o,box,high,low,gap} of targets){
 let threshold=gap*scale*(o.geometry===high?1.116:.987)
 o.geometry=box.distanceToPoint(eye)>threshold?low:high
 }
 }
}
