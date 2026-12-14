import {T,shapes,max,min,abs} from './mesh.js'
// Intersect each straddling triangle, sharing an intersection by the edge's
// pair of vertex indices. Closing nested loops leaves the stair cores open.
function profile(y){
 const g=shapes.heartwood
 const p=g.attributes.position.array,f=g.index.array
 const seen=new Map()
 for(let a=0;a<f.length;a+=3){
 let i=f[a],j=f[a+1],k=f[a+2]
 let hi=p[3*i+1]>y,hj=p[3*j+1]>y,hk=p[3*k+1]>y
 if(hi===hj&&hj===hk)continue
 if(hi===hj)[i,j,k]=[k,i,j]
 else if(hi===hk)[i,j,k]=[j,k,i]
 let u=cross(i,j),v=cross(i,k)
 u.to.push(v);v.to.push(u)
 }
 function cross(i,j){
 let key=min(i,j)*65536+max(i,j)
 if(!seen.has(key)){
 i*=3;j*=3
 let t=(y-p[i+1])/(p[j+1]-p[i+1])
 let point=new T.Vector2(p[i]+(p[j]-p[i])*t,p[i+2]+(p[j+2]-p[i+2])*t)
 seen.set(key,{to:[],point})
 }
 return seen.get(key)
 }
 const loops=[]
 for(let it of seen.values()){
 if(it.done)continue
 let a=[],t=it
 while(t&&!t.done){
 t.done=true
 if(!a.length||a.at(-1).distanceToSquared(t.point)>1e-10)a.push(t.point)
 t=t.to.find(v=>!v.done)
 }
 if(a.length<3)continue
 let area=abs(T.ShapeUtils.area(a))
 if(area>.00017)loops.push({a,area,parent:null,depth:0})
 }
 function inner(point,a){
 let v=false
 for(let i=0,j=a.length-1;i<a.length;j=i++){
 let p=a[i],q=a[j]
 if(p.y>point.y!==q.y>point.y&&point.x<(q.x-p.x)*(point.y-p.y)/(q.y-p.y)+p.x)v=!v
 }
 return v
 }
 loops.sort((a,b)=>b.area-a.area)
 for(let i=1;i<loops.length;i++){
 let child=loops[i]
 for(let j=i-1;j>=0;j--){
 if(inner(child.a[0],loops[j].a)){child.parent=loops[j];child.depth=loops[j].depth+1;break}
 }
 }
 let vertices=[],idx=[]
 for(let ring of loops){
 if(ring.depth%2)continue
 let holes=loops.filter(c=>c.parent===ring).map(c=>c.a)
 let faces=T.ShapeUtils.triangulateShape(ring.a,holes)
 let base=vertices.length/3
 for(let loop of [ring.a,...holes])for(let a of loop)vertices.push(a.x,y-.015,a.y)
 for(let [i,j,k] of faces)idx.push(i+base,k+base,j+base)
 }
 let surface=new T.BufferGeometry()
 surface.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 surface.setIndex(idx)
 return surface
}
export function crossSection(app){
 let cap=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({
 uniforms:{...app.u,timber:app.material('timber').uniforms.albedo},
 vertexShader:`varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 pos; uniform sampler2D timber,detail; uniform float moon; uniform bool bake,reflecting;
 void main(){
 if(reflecting||bake)discard;
 vec2 p=pos.xz*vec2(1.,.718);
 float r=length(p+1.44*texture2D(detail,p*.017).rr);
 float a=atan(p.x,p.y);
 float ridges=r+.74*sin(4.*a+.32*r)+.38*cos(9.*a+.2*r)+.18*sin(17.*a-.13*r);
 vec3 woods=texture2D(timber,p*.16).rgb;
 float scars=.5+.5*cos(17.*ridges);
 vec3 col=vec3(.51,.297,.161)*(.54+.162*scars+.63*woods.r+.071*cos(ridges*3.29));
 float rays=.036*cos(a*191.+.21*r);
 col+=rays*col;
 gl_FragColor=vec4(col*(1.-.32*moon),1.);
 }`,side:T.DoubleSide
 }))
 cap.name='母树年轮截面'
 cap.visible=false
 app.scene.add(cap)
 let last
 return h=>{
 cap.visible=h>0&&h<46
 if(!cap.visible||h===last)return
 last=h
 cap.geometry.dispose()
 cap.geometry=profile(h+.0000371)
 }
}
