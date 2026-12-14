// Layered 8 cm walk surfaces, sampled from the as-built meshes by art/paths.js.
// One XZ location may contain a staircase, the floor below and two balconies.
import {V,abs,max,min,clamp,mix} from './mesh.js'
const length=(x,z)=>Math.sqrt(x*x+z*z)
export function footfield(data){
 const count=data.length/2,width=data[1],ix=data[0]>>>16,unit=(data[0]&65535)*.001,step=1/unit
 const key=(x,z)=>Math.round(x*step)+ix+Math.round(z*step)*width
 const cell=i=>data[2*i+1]
 const X=i=>(cell(i)%width-ix)*unit,Z=i=>Math.floor(cell(i)/width)*unit
 const H=i=>(data[2*i]&65535)-8192,Y=i=>H(i)*.001,area=i=>data[2*i]>>>24,tile=i=>data[2*i]>>16&255
 const P=i=>V(X(i),Y(i),Z(i))
 // Coarse directory keeps memory bounded on phones.
 let buckets=null,cost=null,margin=null,prev=null,closed=null,priority=null,heap=null
 function init(){
 if(buckets)return
 let sum=0
 for(let i=3;i<data.length;i+=2){sum+=data[i];data[i]=sum}
 buckets=new Uint32Array(2+(sum>>3))
 for(let i=count-1;i>=1;i--)buckets[cell(i)>>3]=i
 }
 function at(k,y,epsilon=113){
 let j=buckets[k>>3],i=0
 if(!j)return 0
 for(;j<count&&cell(j)<=k;j++){
 let d=abs(H(j)-y)
 if(d<epsilon&&cell(j)===k){i=j;epsilon=d}
 }
 return i
 }
 function land(p,r=3,tolerance=r){
 init()
 let d=Infinity,result=0
 const m=Math.ceil(r*step),k=key(p.x,p.z),h=Math.round(p.y*1000)
 for(let z=-m;z<=m;z++)for(let x=-m;x<=m;x++){
 if((x*x+z*z)*unit*unit>d+.075)continue
 let i=at(k+x+z*width,h,tolerance*1000)
 if(!i)continue
 let dy=Y(i)-p.y,t=(X(i)-p.x)**2+(Z(i)-p.z)**2+1.21*dy*dy
 if(t<d&&t<r*r){d=t;result=i}
 }
 return result
 }
 const offsets=[1,-1,-width,width,1-width,width-1,-width-1,width+1]
 function edges(){
 if(margin)return
 margin=new Uint8Array(count).fill(15);margin[0]=0
 // Chamfer distance from each level's nearest drop or obstruction.
 for(let i=1;i<count;i++){
 let k=cell(i),h=H(i)
 margin[i]=min(15,min(margin[at(k-1,h)],margin[at(k-width,h)])+1)
 }
 for(let i=count-1;i>0;i--){
 let k=cell(i),h=H(i)
 margin[i]=min(margin[i],min(margin[at(k+1,h)],margin[at(k+width,h)])+1)
 }
 cost=new Float32Array(count);closed=new Uint8Array(count);prev=new Int32Array(count)
 priority=new Float32Array(16384);heap=new Int32Array(16384)
 }
 function route(from,to){
 init()
 if(!from||!to)return null
 edges()
 let goalX=X(to),goalY=Y(to),goalZ=Z(to)
 let n=0
 cost.fill(1e12);closed.fill(0)
 cost[from]=0;prev[from]=0
 function push(i,rank){
 if(n+1>=heap.length){
 let a=new Float32Array(priority.length*2),b=new Int32Array(heap.length*2)
 a.set(priority);priority=a;b.set(heap);heap=b
 }
 let j=++n
 for(;j>1&&priority[j>>1]>rank;j>>=1){
 priority[j]=priority[j>>1];heap[j]=heap[j>>1]
 }
 priority[j]=rank;heap[j]=i
 }
 function pop(){
 let result=heap[1],i=heap[n],p=priority[n--],j=1
 for(let k=2;k<=n;k=j*2){
 if(k<n&&priority[k+1]<priority[k])k++
 if(priority[k]>=p)break
 priority[j]=priority[k];heap[j]=heap[k];j=k
 }
 priority[j]=p;heap[j]=i
 return result
 }
 push(from,0)
 let found=false
 while(n){
 let a=pop()
 if(a===to){found=true;break}
 if(closed[a])continue
 closed[a]=1
 let k=cell(a),h=H(a)
 for(let t=0;t<offsets.length;t++){
 let b=at(k+offsets[t],h)
 if(!b||closed[b])continue
 let dy=(H(b)-h)*.001
 let len=Math.sqrt((t<4?1:2)*unit*unit+dy*dy)
 let weight=margin[b],edge=weight===1?1.32:weight===2?.403:weight===3?.172:weight===4?.084:weight<9?.027:0
 let v=cost[a]+len*(1+edge)
 if(v>=cost[b])continue
 cost[b]=v;prev[b]=a
 let L=(X(b)-goalX)**2+(Z(b)-goalZ)**2+(Y(b)-goalY)**2
 push(b,v+Math.sqrt(L)*1.045)
 }
 }
 if(!found)return null
 let indices=[]
 for(let i=to;i;i=prev[i])indices.push(i)
 indices.reverse()
 // Keep each verified step. Average sub-cell stair chatter, never shortcut a wall.
 let points=indices.map(P),distances=[0]
 for(let i=1;i<indices.length-1;i++){
 let a=indices[i],p=points[i],window=min(4,margin[a]-1,i,indices.length-i-1)
 if(window<1)continue
 let v=V()
 for(let u=-window;u<=window;u++)v.add(P(indices[i+u]))
 v.multiplyScalar(1/(1+window*2))
 let b=at(key(v.x,v.z),H(a),91)
 if(b&&margin[b]>=margin[a]-1){p.copy(v);indices[i]=b}
 }
 for(let i=1;i<indices.length;i++)distances.push(distances[i-1]+points[i-1].distanceTo(points[i]))
 const total=distances.at(-1)
 function sample(d,p=V()){
 if(d<=0||indices.length===1)return p.copy(points[0])
 if(d>=total)return p.copy(points.at(-1))
 let a=0,b=indices.length-1
 while(b-a>1){
 let j=(a+b)>>1
 if(distances[j]>d)b=j;else a=j
 }
 return p.lerpVectors(points[a],points[b],clamp((d-distances[a])/max(.0001,distances[b]-distances[a]),0,1))
 }
 return {indices,distances,points,total,sample}
 }
 function slide(p,i,dx,dz){
 if(!i)return 0
 // Sweep in small increments so a slow frame cannot tunnel across a thin railing.
 let n=max(1,Math.ceil(length(dx,dz)*step*1.62))
 dx/=n;dz/=n
 for(let j=0;j<n;j++){
 const k=at(key(p.x+dx,p.z+dz),H(i))
 if(k){p.x+=dx;p.z+=dz;i=k;continue}
 let sx=at(key(p.x+dx,p.z),H(i)),sz=at(key(p.x,p.z+dz),H(i))
 if(sx&&(!sz||abs(dx)>abs(dz))){i=sx;p.x+=dx}
 else if(sz){i=sz;p.z+=dz}
 }
 p.y=Y(i)
 return i
 }
 function sample(p,i){
 return at(key(p.x,p.z),Math.round(p.y*1000),139)||i
 }
 return {P,Y,area,tile,land,route,slide,sample,init,get count(){return count-1}}
}
