import {T,Surface,shapes,V,up,rot,srand,ss,sin,cos,rnd,max,min,abs,PI,tau,tone,blend,sweep} from './mesh.js'

// Area-weighted guard hairs follow the local normals of the actual Blender
// skins. The same vertex deformation is used by the hairs and the animal.
function pelt(base,n,cat){
 let geo=shapes[base],{position:P,normal:N,color:C}=geo.attributes,I=geo.index.array
 let area=new Float32Array(I.length/3),sum=0
 const A=V(),B=V(),D=V(),S=V(),Q=V(),L=V(),R=V(),M=V(),v=V()
 for(let j=0;j<I.length;j+=3){
 A.fromBufferAttribute(P,I[j]);B.fromBufferAttribute(P,I[j+1]).sub(A);D.fromBufferAttribute(P,I[j+2]).sub(A)
 let c=C.getY(I[j])
 let good=cat?A.y<1.035&&A.x>-.796&&A.x<.632:A.y<1.369&&A.x>-.58&&A.x<.601
 if(good&&A.y>.115&&c>.131)sum+=B.cross(D).length()
 area[j/3]=sum
 }
 if(sum<=0)throw Error('Empty skin surface')
 let pos=new Float32Array(n*9),normal=new Float32Array(n*9),col=new Float32Array(n*9)
 let f=0
 for(let j=0;j<n;j++){
 let amt=(j+rnd())/n*sum
 while(f<area.length-1&&area[f]<amt)f++
 let a=I[f*3],k=I[f*3+1],d=I[f*3+2],x=rnd(),y=rnd()
 if(x+y>1){x=1-x;y=1-y}
 function point(o,t){
 return o.fromBufferAttribute(t,a).multiplyScalar(1-x-y).addScaledVector(v.fromBufferAttribute(t,k),x).addScaledVector(v.fromBufferAttribute(t,d),y)
 }
 point(S,P);point(Q,N).normalize();point(M,C)
 let len=rnd(.0063,.0239)*(.57+.67*ss(.13,cat?.56:.7,S.y))
 if(cat&&S.x<-.56)len*=1.32
 let back=ss(.32,cat?.61:.88,S.y)
 L.set(.88*back+rnd(-.25,.16),-.57+rnd(-.269,.143),rnd(-.24,.24))
 L.addScaledVector(Q,-L.dot(Q)).normalize()
 R.crossVectors(L,Q).normalize().multiplyScalar(rnd(.00067,.00183))
 A.copy(S).addScaledVector(Q,-.0016).add(R)
 B.copy(S).addScaledVector(Q,-.0016).sub(R)
 D.copy(S).addScaledVector(L,len).addScaledVector(Q,len*rnd(.26,.64))
 let z=j*9
 A.toArray(pos,z);B.toArray(pos,z+3);D.toArray(pos,z+6)
 Q.addScaledVector(L,rnd(-.198,.223)).normalize()
 M.multiplyScalar(rnd(.818,1.212))
 for(let u=z;u<z+9;u+=3){
 Q.toArray(normal,u);M.toArray(col,u)
 }
 }
 let g=new T.BufferGeometry()
 for(let [k,a] of Object.entries({position:pos,normal,color:col}))g.setAttribute(k,new T.BufferAttribute(a,3))
 return g
}
// Two leaf butterflies resting on the cloud leopard. Each of the four
// membranes bows around a rib. The hindwings have a jade eyespot and tail.
function resting(){
 const g=new Surface(),kit={surf:()=>g}
 function butterfly(x,y,z,size,axis){
 const base=V(x,y,z)
 const pos=(a,h,d)=>V(a,h,d).multiplyScalar(size).applyQuaternion(axis).add(base)
 function curve(points,c,r,n=5){
 sweep(kit,points.map(([x,y,z,t=1])=>[...pos(x,y,z),r*size*t]),c,'solid',n,points.length*2)
 }
 curve([[-.031,.015,0,.4],[.06,.064,0,1.44],[.206,.087,0,1],[.412,.12,.014,.27]],0x2e301c,.022,7)
 for(let s of [-1,1]){
 curve([[0,.026,0],[-.042,.105,.038*s],[-.067,.172,.093*s,.69],[-.054,.186,.114*s,1.82]],0x221a13,.004)
 for(let k of [0,1]){
 function wing(u,t){
 let bell=Math.pow(Math.max(.0,sin(PI*u)),.74)
 let v=t*2-1
 let a=k?.061+u*.564+v*bell*.091:.11+u*.101+v*bell*(.149+.107*u)
 let h=k?.058+u*.31-v*bell*.157:.058+u*.734
 let d=s*(.019+u*(k?.127:.261)+.051*bell*(1.-v*v))
 return [a+.054*Math.sin(5.32*u),h+.04*bell*v,d]
 }
 g.grid(30,24,(u,v)=>{
 let pt=wing(u,v)
 let border=smooth(.079,.181,min(v,1-v))*smooth(.018,.093,min(u,1-u))
 let veining=Math.pow(abs(cos(v*14.52+u*1.941)),23)
 let ring=Math.hypot((v-.428)*(k?.56:.76),(u-.741))
 let pigment=blend(0x2d6547,0x91ce66,.44+.41*sin(6.32*v-u*2.39)+.15*u)
 let c=blend(0x12271d,pigment,border*(1.-veining*.88))
 if(k&&ring<.095)c=ring<.035?0x487944:ring<.051?0xc5dc98:0x193527
 g.add(pos(...pt),c,u,v)
 })
 for(let v of [.012,.499,.986]){
 let nodes=[]
 for(let j=0;j<=13;j++)nodes.push([...wing(j/13,v),1-j/28])
 curve(nodes,0x17291b,.009,4)
 }
 }
 }
 }
 const smooth=ss
 butterfly(-.731,.933,.051,.885,rot(-.093,-.647,-.017))
 butterfly(.719,1.161,.171,.314,rot(.11,.306,.272))
 return g.build()
}
export function forestPair(b,g){
 srand(811109)
 shapes.pardTuft??=pelt('pard',56600,true)
 shapes.stagTuft??=pelt('stag',58400,false)
 shapes.attendant??=resting()
 let a=g(7.802,113,-.005),q=rot(0,-.433,0),r=V(9.041,2.426,116.5),t=rot(0,-.085,.0)
 b.put('stag','deer',a,1.022,0xffffff,q)
 b.put('stagTuft','doeFuzz',a,1.022,0xffffff,q)
 b.put('pard','pard',r,1.167,0xffffff,t)
 b.put('pardTuft','catFuzz',r,1.167,0xffffff,t)
 b.put('attendant','attendant',r,1.167,0xffffff,t)
}
