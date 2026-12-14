import {V,up,rot,PI,tau,cos,sin,mix,ss,srand,rnd,pick,tone,sweep,abs,max,min,circle} from './mesh.js'
import {garden,creeper,vessel} from './dwell.js'
import {plume,broad,flowers,fern,sapling} from './leaf.js'
import {lamp} from './city.js'
const sides=[-1,1],plank=0x754529,roll=0x674532,old=0x966142,bronze=0x986742,dark=0x462e25
const add=(v,x,y,z)=>V(x,y,z).add(v)
function filament(b,path,r,c=bronze,m='bronze',n=6,nk=path.length*2){
 return sweep(b,path.map((v,i)=>[v[0],v[1],v[2],r*(v[3]??1)]),c,m,n,nk,{ridge:m==='bark'?.237:.047,tile:1.42})
}
const post=(b,a,d,r=.069,c=plank,m='timber')=>b.bar(a,d,r,c,m,'pole')
function boss(b,p,r,c=bronze){b.orb(p,[r,.95*r,.763*r],c,rot(.06,.14,0),'bronze','blob')}
function band(b,p,r,dim,c=bronze){b.put('disc','bronze',p,[r,dim,r],c,rot(PI/2))}
export function star(b,center,r,c=0xa9753d){
 // Recessed, overlapping bud-shaped rays. The lit edges alternate
 // with deeper folds in the metal, avoiding a bright outline icon.
 let at=(a,v,z)=>add(center,r*v*cos(a),r*v*sin(a),r*z)
 let bronze=b.surf('bronze')
 band(b,center,r*1.113,.078,0x4f3529)
 band(b,add(center,0,0,.033),r*.98,.046,0x82432c)
 for(let j=0;j<12;j++){
 let a=tau*j/12
 bronze.grid(5,8,(x,y)=>{
 let k=2*x-1,f=sin(y*PI),d=.213*k*f**.724
 let p=at(a+d+.16*(y-.5),.053+.831*y,.082+.126*f*(1-k*k))
 bronze.add(p,tone(c,.72+.35*y+.18*k),x,y)
 })
 let chain=[]
 for(let i=0;i<=10;i++){
 let t=i/10
 chain.push([...at(a+.16*(t-.5),.054+t*.753,.116+.122*sin(t*PI)),1.39-t])
 }
 filament(b,chain,.026*r,0xca8f57,'bronze',4,10)
 }
 boss(b,add(center,0,0,.113*r),r*.147,0xa17642)
}
function highGallery(b){
 // A thin gilt rain lip and a second scalloped, red lacquer drop.
 const y=23.76
 for(let s of sides){
 function rain(points,r,col,mat='bronze',n=27){filament(b,points.map(([x,y,z,w])=>[s*x,y,z,w]),r,col,mat,7,n)}
 const brow=[[0,28.28,28.25,1.2],[.348,27.972,28.36],[1.243,27.591,28.23],[2.007,27.423,28.102],[2.718,27.56,27.94],[3.033,27.674,27.91],[3.351,27.662,27.762,.57],[3.837,27.294,27.442,.043]]
 rain(brow,.104,0xc34632,'timber')
 rain(brow.map(([x,k,z,w])=>[x,k+.053,z+.068,w]),.036,0xeb9f6b)
 for(let j=0;j<3;j++){
 let x=s*(2.681+j*.147),v=V(x,27.577+.057*j,27.977-.046*j);boss(b,v,.119,0xb67343)
 }
 rain([[0,28.22,28.298],[.179,28.37,28.261],[.105,28.548,28.221],[0,28.61,28.187]],.055,0xd5794c,'bronze',14)
 rain([[0,28.769,28.017],[.34,28.517,28.343],[1.226,28.117,28.173],[2.263,27.837,28.027],[3.43,27.903,27.617],[4.89,27.35,27.009],[7.625,27.198,25.26],[9.247,27.112,23.67]],.045,0xd69b57)
 let p=V(5.091*s,27.231,25.939)
 post(b,add(p,0,-.315,0),add(p,0,.84,0),.053)
 b.put('disc','bronze',add(p,0,.65,0),[.268,.101,.268],0x906042)
 lamp(b,add(p,0,.916,0),.417)
 for(let i=0;i<2;i++){
 let x=6.481+i*1.344
 rain([[x-.19,23.752,25.51,.92],[x+.234,24.319,25.04,1.42],[x+.52,25.344,24.923,1.23],[x+.16,26.02,24.98,.89],[x-.744,26.792,25.14,.08]],.149,i===0?0x784029:0x836243,i===0?'timber':'bark')
 }
 // Below the shelf: a continuous, cantilevered binding beam. The centre
 // curl is backed by a timber knee buried at each end in the parent bole.
 for(let j=0;j<5;j++){
 let path=[]
 for(let k=0;k<=30;k++){
 let t=k/30,x=t*11.386,h=.093*sin(t*12+j*1.055)
 let v=V(x,23.562-.145*j+h-.141*t-.073*t*t,28.147-2.729*t*t-2.193*t**4-.078*j)
 path.push([...v,1.17+.26*cos(t*13.36+j)+.28*t])
 }
 rain(path,j===1?.058:j===0?.131:.137,[0x74432d,0x956934,0x5b3927,0x694833,0x5c4432][j],j<2?'timber':'bark',37)
 }
 for(let j=0;j<3;j++){
 let path=[[.071,22.431,28.789,.126],[.318,22.212,29.033,.531],[.613,22.388,29.005,.636],[.581,22.699,28.81,.883],[.189,22.812,28.789,1.09],[-.073,22.92,28.699,.389]]
 rain(path.map(([x,k,z,w])=>[x,k+.056*j,z-.117*j,w]),.141,j!==1?0x957147:0xd4ae69)
 }
 for(let i=0;i<3;i++){
 let j=i*.192
 rain([[.19,22.887,28.12,.251],[1.213+j,22.586,28.419,.995],[1.677+j,21.698,28.985,1.317],[2.287+j,21.127,30.992,1.122],[3.121+j,19.842,33.336,.19]],i===1?.059:.121,i===1?0xbc955d:0x70482f,i===1?'bronze':'bark')
 }
 for(let k=0;k<6;k++){
 let x=1.24+k*1.752
 let r=x/11.84,z=27.74-6.169*(.64*r*r+.36*r**4)
 let v=V(s*x,23.326,z-.36),joint=add(v,s*.467,-.119,-1.223),lo=V(s*(x+.19),21.092,23.651-.032*x*x)
 // Omit the inward brace above the ascent.
 post(b,v,joint,.159,0x61412e)
 if(s<0||x>4.71||x<1.48){
 post(b,v,lo,.146)
 post(b,add(joint,0,.11,-.676),lo,.118,0x624132)
 }
 if(k!==3&&k!==5)continue
 let q=add(v,s*.072,.602,-.12)
 garden(b,q,.877,1.521)
 creeper(b,add(v,0,.287,.82),rnd(1.34,2.671),.871,0x87a335,true)
 }
 }
 star(b,V(0,25.976,28.293),.831,0xa3613e)

}
function lintel(b,relief){
 // Stacked, water-darkened ranks of brackets underneath the gate roof.
 const ridge=x=>10.035+.773*Math.exp(-x*x*1.49)+.23*(x/5.8)**4
 const front=x=>53.39-1.276*(.67*(x/5.937)**2+.33*(x/5.937)**3.76)
 for(let s of sides){
 for(let j=0;j<5;j++){
 let path=[]
 for(let k=0;k<=28;k++){
 let x=k/28*5.762
 path.push([s*x,ridge(x)-j*.131,front(x)-j*.106,.961+.068*sin(x*7+j)])
 }
 filament(b,path,[.087,.038,.086,.032,.079][j],[0x583222,0xb98b53,0x75472c,0xb37536,0x4d2d1c][j],j%2?'bronze':'timber',7,38)
 }
 for(let k=0;k<22;k++){
 let x=.636+.222*k,z=front(x),h=ridge(x)
 let p=V(x*s,h,z)
 b.box(add(p,0,-.212,-.291),[.154,.247,.637],tone(0x77472c,rnd(.69,1.189)),rot(.096,0,0),'timber')
 b.put('pole','bronze',add(p,0,-.213,.027),[.069,.072,.069],k%2===0?0xb48143:0x946745,rot(PI/2))
 if(k%2===0){
 post(b,add(p,0,-.46,-.517),add(p,0,-.197,-.01),.05,0xa57349)
 boss(b,add(p,0,-.46,-.424),.065,0xa47647)
 }
 if(k%3!==0)continue
 let t=add(p,0,.294,-.196)
 b.orb(t,[.292,.094,.27],tone(0x9e9744,rnd(.776,1.014)),rot(.209,.174,-.147),'ivy','blob')
 if(k%2===0)fern(b,add(t,0,.061,.047),rnd(.317,.634),5)
 else b.put('small','grass',t,.391,0x879640,rot(.281,.12,.13))
 }
 for(let j=0;j<3;j++){
 let m=j*.082
 let a=[[.242,10.891,53.431,.43],[.621,10.774,53.266,1.17],[1.141,11.195,52.928,1.382],[1.227,11.599,52.839,.22]]
 filament(b,a.map(([x,y,z,r])=>[x*s,y-m,z-.079*j,r]),j===1?.031:.047,j===1?0xb2894d:0x865631,'bronze',6,14)
 }
 // Back wall returns and a pierced canopy above each aperture.
 for(let k=0;k<3;k++){
 let a=[[1.021,7.109,50.992],[1.24,7.553,51.092],[1.331,8.27,51.092],[1.619,8.721,51.112],[2.117,8.849,51.114],[2.722,8.737,51.114],[3.182,8.317,51.092],[3.274,7.151,51.071]]
 filament(b,a.map(([x,y,z])=>[s*x,y+k*.063,z-.046*k]),.045,k===1?0xb68046:0x663c2a,k===1?'bronze':'timber')
 }
 for(let i=0;i<6;i++){
 let v=V(s*(3.41+.348*i),6.648,53.841)
 let lo=V(v.x+.436*s,5.232,50.183)
 post(b,v,lo,.081,0x62412d)
 }
 // A second lashing and suspended shelves below the approach.
 for(let j=0;j<=6;j++){
 let x=s*(1.096+.354*j)
 let upper=V(x,6.592,54.328),foot=V(x-.237*s,2.121,54.973)
 post(b,upper,foot,j%3===0?.076:.037,0x805138)
 post(b,add(upper,0,.083,.117),add(upper,0,-1.33,-2.112),.079,0x95633a)
 for(let k=0;k<5;k++){
 let m=upper.clone().lerp(foot,.116+.1736*k)
 for(let h of [-.022,.034])b.put('pole','rope',add(m,0,h,0),[.087,.042,.087],0xac8556)
 if(j<6)post(b,m,add(m,.378*s,0,.016),.049,old)
 }
 }
 for(let j=0;j<2;j++){
 let p=V(s*(2.622+j*.579),6.572,54.762)
 creeper(b,p,rnd(1.296,2.27),.768,0x799439,true)
 }
 // The deep shady western return is hung with plants from the herb beds.
 let n=s<0?6:4
 for(let i=0;i<n;i++){
 let x=s*rnd(6.79,10.61),h=s<0?12.013:10.161
 let q=relief(x,h)
 if(!isFinite(q.z)||q.z<29)continue
 let source=q.clone()
 if(s<0)q.z=max(q.z,42.32+1.294*(abs(x)-6.85))
 else q.z=max(q.z,44.218)
 q.z+=.23
 if(q.z-source.z>.227){
 let p=add(source,0,-.242,-.413)
 post(b,p,q,.137,0x604a2c,'bark')
 }
 b.orb(q,[.778,.274,.665],tone(0x839238,rnd(.673,1.116)),rot(.218,1.574,0),'ivy','stone'+i%4)
 plume(b,add(q,0,.151,.346),1.3,.87,0x789432,0)
 creeper(b,add(q,0,-.039,.316),rnd(1.18,3.436),1.091,0x849d41,true)
 }
 }
}
export function arcade(b,point){
 srand(681221)
 highGallery(b)
 lintel(b,point)
}
