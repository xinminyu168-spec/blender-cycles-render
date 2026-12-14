import {T,V,shapes} from './mesh.js'
// Bucket the repetitive detail by its projected radius, rather than the
// distance to the nearest instance of a forest-sized group. The original
// vertices always win on approach. Half-pixel hysteresis prevents fizz.
function grid(g,x,y,width){
 let indexes=[]
 for(let j=1;j<y.length;j++)for(let i=1;i<x.length;i++){
 let a=y[j-1]*width+x[i-1],b=y[j-1]*width+x[i],c=y[j]*width+x[i],d=y[j]*width+x[i-1]
 indexes.push(a,b,d,b,c,d)
 }
 let v=new T.BufferGeometry()
 for(let [name,a] of Object.entries(g.attributes))v.setAttribute(name,a)
 v.setIndex(indexes)
 return v
}
export function chooseShapes(foliage){
 const result=new Map(),s=shapes
 const add=(g,l,pix,radius=false)=>{if(g)result.set(g,{low:l,pix,radius})}
 for(let key of ['fern','blade0','blade1','blade2','leaflet','tuft','small']){
 let q=s[key]
 if(q)add(q,foliage(q),q===s.blade0?49:q===s.fern?59:q===s.leaflet?21:38)
 }
 add(s.disc,new T.CylinderGeometry(1,1,1,7),6.2,true)
 add(s.pole,new T.CylinderGeometry(1,1,1,4),2.15,true)
 add(s.taper,new T.CylinderGeometry(.52,1,1,4),2.15,true)
 add(s.blob,s.pebble,4.31,false)
 add(s.ball,new T.SphereGeometry(1,6,4),5.7,false)
 if(s.lotus)add(s.lotus,grid(s.lotus,[0,3,5,8,10,13,15,18,20,23,25,28,30,33,35,38,40],[0,2,5],41),28.)
 if(s.lotusFlower){
 let a=s.lotusFlower,ids=[]
 for(let k=0;k<18;k++){
 let offset=k*63
 for(let i=0;i<6;i+=2)for(let j=0;j<8;j+=2){
 let t=offset+i+j*7
 ids.push(t,t+2,t+14,t+2,t+16,t+14)
 }
 }
 let g=new T.BufferGeometry()
 for(let [name,b] of Object.entries(a.attributes))g.setAttribute(name,b)
 g.setIndex(ids)
 add(a,g,21.)
 }
 add(s.cap,grid(s.cap,[0,3,6,9,12,15,18,21,24],[0,2,4,6,8,9],25),10.6)
 for(let j=0;j<4;j++){
 let g=s['stone'+j]
 // Use the samples defined by the displaced, rather than the unit, sphere.
 if(g)add(g,grid(g,[0,2,4,6,8,10,11],[0,2,4,6,8],12),8.16)
 }
 return result
}
function copy(o,a,col,lo,hi){
 if(hi<=lo)return
 for(let v of [o.instanceMatrix,o.instanceColor]){
 v.clearUpdateRanges()
 v.addUpdateRange(lo*v.itemSize,(hi-lo)*v.itemSize)
 v.needsUpdate=true
 }
}
export function rangeSplit(o,profile,targets){
 const count=o.count, g=o.geometry
 if(count<36||count*(g.index?.count||g.attributes.position.count)<39000)return
 const source=o.instanceMatrix.array.slice(),c=o.instanceColor.array.slice()
 const r=new Float32Array(3*count),id=new Uint8Array(count)
 let bounds=[new T.Box3(),new T.Box3()]
 let sphere=g.boundingSphere
 if(!sphere){g.computeBoundingSphere();sphere=g.boundingSphere}
 let v=V()
 for(let j=0;j<count;j++){
 let k=j*16
 let sx=source[k]**2+source[k+1]**2+source[k+2]**2
 let sy=source[k+4]**2+source[k+5]**2+source[k+6]**2
 let sz=source[k+8]**2+source[k+9]**2+source[k+10]**2
 let extent=Math.max(sx,sy,sz)
 r[3*j]=(profile.radius?Math.max(sx,sz):extent)/(profile.pix*profile.pix)
 r[3*j+1]=extent
 r[3*j+2]=Math.sqrt(extent)*(sphere.radius+sphere.center.length())+.12
 }
 const far=new T.InstancedMesh(profile.low,o.material,count)
 far.renderOrder=o.renderOrder;far.layers.mask=o.layers.mask
 far.instanceColor=new T.InstancedBufferAttribute(new Float32Array(c.length),3)
 far.count=0;far.visible=false;o.parent.add(far)
 const buckets=[o,far]
 for(let a of buckets){
 a.instanceMatrix.setUsage(T.DynamicDrawUsage)
 a.instanceColor.setUsage(T.DynamicDrawUsage)
 }
 let initial=true
 const minLen=profile.radius?.43:.339
 function update(eye,factor){
 let changed=initial
 for(let i=0,j=12,k=0;i<count;i++,j+=16,k+=3){
 let d=((source[j]-eye.x)**2+(source[j+1]-eye.y)**2+(source[j+2]-eye.z)**2)/factor
 let old=id[i],t=r[k],q=d>(old===1?.897:1.09)*t?1:0
 if(q&&d*minLen*minLen>r[k+1])q=2
 if(q!==old){changed=true;id[i]=q}
 }
 if(!changed)return
 initial=false
 for(let j=0;j<2;j++){
 buckets[j].count=0;bounds[j].makeEmpty()
 }
 for(let i=0;i<count;i++){
 let k=id[i];if(k>1)continue
 let dest=buckets[k],a=dest.instanceMatrix.array,h=dest.instanceColor.array
 let j=i*16,ust=dest.count++,n=ust*16
 for(let l=0;l<16;l++)a[n+l]=source[j+l]
 h[ust*3]=c[i*3];h[ust*3+1]=c[i*3+1];h[ust*3+2]=c[i*3+2]
 let pad=r[i*3+2]
 let x=source[j+12],y=source[j+13],z=source[j+14]
 bounds[k].expandByPoint(v.set(x-pad,y-pad,z-pad))
 bounds[k].expandByPoint(v.set(x+pad,y+pad,z+pad))
 }
 for(let k=0;k<2;k++){
 let mesh=buckets[k]
 mesh.visible=mesh.count>0
 if(!mesh.visible)continue
 copy(mesh,source,c,0,mesh.count)
 mesh.boundingSphere=bounds[k].getBoundingSphere(mesh.boundingSphere||new T.Sphere())
 mesh.boundingBox=bounds[k]
 }
 }
 targets.push(update)
}
