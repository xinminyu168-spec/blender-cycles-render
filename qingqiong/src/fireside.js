// Domestic-scale props for the upper suspended houses. Their sizes follow
// the building datum and the smaller stature of the people of the canopy.
import {V,rot,tone,mix,tau,PI,cos,sin,abs,sweep,hash} from './mesh.js'
const clay=0x98613b,tea=0x543829,jade=0x87b4a8,linen=0xd7b679,brass=0xcc954d,red=0x894232,wood=0x744128
const signs=[-1,1]
export function fireside(b,p,w,d,id){
 const o=(x,h,z)=>V(p.x+x,p.y+h,p.z+z)
 const plank=(x,h,z,W,H,D,c=wood,m='panel',q=0)=>b.box(o(x,h,z),[W,H,D],c,rot(0,q),m)
 const rod=(x,y,z,X,Y,Z,r,c=brass,m='bronze')=>b.bar(o(x,y,z),o(X,Y,Z),r,c,m)
 const ring=(x,y,z,r,h,c,m='ceramic')=>b.put('disc',m,o(x,y,z),[r,h,r],c)
 const seed=(x,y,z,s,c,r,m='ceramic')=>b.orb(o(x,y,z),s,c,r,m)
 const lathe=(x,y,z,r,h,col,profile)=>{
 const g=b.surf('ceramic')
 g.grid(24,profile.length-1,(u,v,i,j)=>{
 let [t,f,k]=profile[j],a=tau*u
 let q=r*f*(1+.015*cos(8*a)+.008*sin(a*5.))
 g.add(o(x+cos(a)*q,y+t*h,z+sin(a)*q),k===1?brass:k===2?linen:tone(col,.813+.178*t),u,v)
 },true)
 }
 function cup(x,y,z,r=.082,h=.081,c=jade,filled=true){
 lathe(x,y,z,r,h,c,[[0,.52],[.12,.52],[.17,.72],[.67,.95],[.89,1],[.97,.997,1],[1,.98,1],[.985,.88,1],[.52,.78],[.28,.619],[.27,.01]])
 if(filled)ring(x,y+.772*h,z,.868*r,.004,tea)
 }
 function pot(x,y,z,r,col){
 let h=1.43*r
 lathe(x,y,z,r,h,col,[[0,.637],[.09,.712],[.18,.842],[.28,.937],[.5,1],[.64,.974],[.75,.89],[.89,.63],[.94,.562,1],[1,.593,1],[1,.41],[.91,.418]])
 ring(x,y+h*1.011,z,.595*r,.019,col)
 seed(x,y+1.074*h,z,[.186*r,.146*r,.186*r],brass)
 }
 function taper(x,y,z,H){
 ring(x,y+.011,z,.064,.022,brass,'bronze')
 ring(x,y+.072,z,.021,.112,brass,'bronze')
 cup(x,y+.117,z,.071,.049,clay,false)
 ring(x,y+.139+H*.5,z,.029,H,0xe4c78a,'weft')
 let h=y+.151+H
 rod(x,h-.031,z,x+.003,h+.024,z,.003,0x443224)
 seed(x+.003,h+.039,z,[.018,.042,.017],0xffd48b,rot(.041,0,.099),'lamp')
 b.glow(o(x,h+.069,z),.394,0xffb668,1.19)
 }
 function flowers(x,y,z,r){
 pot(x,y,z,r,0x627c70)
 for(let j=0;j<7;j++){
 const a=2.4*j,h=y+r*(2.91+1.53*(j%3)/2)
 let X=x+r*1.13*cos(a),Z=z+r*1.13*sin(a)
 rod(x,y+1.39*r,z,X,h,Z,.005,0x6b762f,'solid')
 for(let s of signs)seed(.54*X+.46*x+s*r*.25,y+r*2.23,.56*Z+.44*z,[.032,.07,.011],s>0?0xa0a045:0x8aa74f,rot(.2,a,s*.7),'solid')
 for(let i=0;i<5;i++)seed(X+.024*cos(i*1.257),h,Z+.021*sin(i*1.257),[.023,.033,.018],j%2?0xe8895e:0xe8c36f,rot(.641,i*1.257),'weft')
 }
 }
 // Overlaid book boards and saddle-stitching, with linen tapes.
 function codex(x,y,z,j,width=.3){
 let a=.093*cos(j*1.21),c=[0x244339,0x8f4537,0x375871,0x724922,0x2f626a][j%5]
 for(let s of signs)plank(x,y+.019+.019*s,z,width,.006,.235,c,'weft',a)
 plank(x,y+.019,z,width-.009,.033,.228,linen,'weft',a)
 plank(x+.081,y+.023,z,.036,.05,.224,0xcca565,'weft',a)
 }
 // A low rush mat. The border discolours first and loose ends break up its edge.
 function rug(x,z,w,d,y){
 let a=b.surf('weft')
 a.grid(40,28,(u,v,i,j)=>{
 let s=Math.min(i,40-i,j,28-j),pattern=(i+j)%4===2
 let c=s===0||s===3?0x584235:s===1||s===2?pattern?0xeec185:0x90513a:s===4||s===5?0x466257:(i+j)%2?0xc0a171:0xb99156
 a.add(o(x+(u-.5)*w+.003*cos(j),y+.008*sin(i*.7)*sin(j),z+(v-.5)*d+.007*sin(i)),c,u,v)
 })
 for(let s of signs)for(let i=0;i<58;i++){
 let q=x-w*.494+w*.988*i/57
 rod(q,y-.005,z+s*(d*.5-.019),q+.012*sin(i),y-.016,z+s*(d*.5+.054+.017*cos(2*i)),.006,tone(linen,.793+.1*cos(i)),'rope')
 }
 }
 if(id===13){
 taper(-1.36,.716,-.628,.134)
 for(let j=0;j<3;j++)codex(-1.144,.727+j*.046,-.913,j)
 cup(-.576,.717,-.642)
 rug(.13,.35,1.53,1.49,.079)
 return
 }
 let table=-.186*d
 const color=id===3?0x4b8c81:id===7?0x647798:0xad4f3d
 rug(.24,table,2.09,1.16,.101)
 // Twisted tassel, nail heads and the willow frame of the suspended shade.
 const l=2.356
 for(let i=0;i<20;i++){
 let a=i*tau/20
 rod(.18+.022*cos(a),l-.301,table+.02*sin(a),.18+.038*cos(a)+.007*sin(a*7),l-.557+.031*sin(i*1.41),table+.038*sin(a),.0051,i%3?0xbd4428:0xf2aa52,'weft')
 }
 for(let h of [.26,.276,.294,.334])ring(.18,l-h,table,h===.294?.034:.029,.012,brass,'bronze')
 for(let s of signs){
 for(let i=0;i<5;i++)seed(.18+(i-2)*.362,.657,table+s*.267,.014,brass,rot(),'bronze')
 }
 const tray=(x,z,r)=>{
 cup(x,.779,z,r,.053,0x7f5141,false)
 for(let j=0;j<5;j++){
 let a=tau*j/5
 seed(x+r*.524*sin(a),.839,z+r*.524*cos(a),[.04,.041,.042],j%2?0xdc9635:0xb7482f,rot(.81,.58),'ceramic')
 }
 seed(x,.871,z,[.044,.048,.043],0xd98d2a,rot(),'ceramic')
 }
 if(id===3){
 // Home of a ferryman. A hot teapot and a place for a guest.
 for(let k of signs){
 let x=.18+.546*k
 cup(x,.779,table+.092*k,.129,.042,0x96523a,false)
 cup(x,.795,table+.092*k,.08,.085,k===1?jade:0x9f6746,true)
 for(let a of signs)rod(x-.16,.783,table+.042*k+a*.026,x-.128,.782,table+.252*k+a*.025,.005,0x9e662d,'panel')
 }
 let tx=.172,tz=table-.067
 pot(tx,.779,tz,.141,color)
 for(let j=0;j<=8;j++){
 let a=j/8*PI,q=(a)=>[tx+.127*cos(a),1.064+.128*sin(a),tz+.052*cos(a)]
 if(j)rod(...q(a-PI/8),...q(a),.012,0x87532a,'rope')
 if(j%8===0)rod(...q(a),q(a)[0],.901,q(a)[2],.015,brass)
 }
 sweep(b,[[...o(tx-.103,.864,tz),.049],[...o(tx-.174,.906,tz),.042],[...o(tx-.208,.978,tz),.033],[...o(tx-.241,.996,tz),.029]],color,'ceramic',12,12)
 ring(tx-.246,1.004,tz,.022,.005,0x422819)
 taper(.532,.778,table-.184,.177)
 tray(.236,table+.147,.141)
 }else if(id===1){
 // Ledger keeper. Two leaves of a folio, a grinding stone and suspended brushes.
 for(let t of signs){
 let x=.204+t*.172,z=table+.037
 plank(x,.785,z,.344,.017,.454,0x536758,'weft')
 plank(x,.805,z,.332,.023,.443,0xe2c890,'weft')
 for(let u=0;u<7;u++)for(let v=0;v<14;v++){
 let len=.018+.006*hash(u,v)
 if(v>9+3*sin(1.72*u)&&t===1)continue
 plank(x+(u-3)*.043,.817,z+(v-6.5)*.024,len,.002,.012,0x604329,'weft',.01*cos(u+v))
 }
 }
 plank(.454,.819,table+.17,.037,.003,.042,0xbb4932,'weft',-.09)
 ring(-.142,.813,table-.185,.081,.069,0x293135)
 ring(-.142,.848,table-.185,.059,.005,0x121a16)
 cup(-.431,.778,table-.028,.094,.154,jade,false)
 for(let i=0;i<7;i++){
 let a=tau*i/7
 rod(-.431,.802,table-.028,-.431+.194*cos(a),1.233+.059*sin(a*3),table+.149*sin(a),.0091,clay,'panel')
 seed(-.431+.197*cos(a),1.27+.059*sin(a*3),table+.153*sin(a),[.011,.056,.012],0x32261b,rot(-.13,a,.27),'weft')
 }
 taper(.84,.778,table-.153,.154)
 for(let j=0;j<4;j++)codex(.744,.78+.042*j,table+.093,j,.342)
 }else{
 // Root gatherer. A ceramic mortar, a pantry of red fruit and bundles set to dry.
 cup(-.133,.781,table,.194,.177,0x536965,false)
 rod(-.11,.866,table,-.436,1.14,table-.122,.037,0x76452d,'timber')
 seed(-.11,.882,table,.056,0xaa8055,rot(),'timber')
 for(let i=0;i<12;i++){
 let a=2.41*i
 seed(-.133+.093*cos(a),.922+.026*sin(a*3),table+.116*sin(a),[.058,.008,.022],i%3?0x649447:0xbaab51,rot(.82,a,0),'solid')
 }
 flowers(.631,.779,table-.119,.119)
 tray(.368,table+.116,.161)
 pot(-.47,.779,table+.111,.107,clay)
 taper(.849,.779,table+.15,.106)
 for(let j=0;j<5;j++){
 let x=-.97-j*.283,z=-d*.5+.26
 rod(x,2.74,z,x+.041,2.009,z,.008,linen,'rope')
 for(let i=0;i<11;i++){
 let a=tau*i/11
 rod(x+.036,2.01,z,x+.107*cos(a),1.694+.06*cos(3*a),z+.095*sin(a),.005,0x806934,'solid')
 seed(x+.084*cos(a),1.744+.084*sin(3*a),z+.096*sin(a),[.031,.112,.022],j%2?0xaa6132:0x9b9747,rot(.51,a,.12),'weft')
 }
 ring(x+.031,1.989,z,.042,.076,linen,'rope')
 }
 }
 // Reed tie-downs, window shades, plank shutters and a solid ridge beam.
 for(let s of signs){
 for(let u of [-1,1]){
 let x=u*(w*.5-.21),z=s*(d*.5-.16)
 rod(x,.076,z,x,2.78,z,.068,0x905633,'timber')
 for(let h of [.198,.285,2.233,2.298])ring(x,h,z,.075,.038,0xa47a4f,'rope')
 }
 for(let j=0;j<8;j++){
 let h=2.314-j*.051
 let len=(w-1.616)*.5
 for(let a of signs)plank(a*(len*.5+.781),h,s*(d*.5-.117),len,.039,.031,tone(0xbc7743,.77+.12*cos(j)),'panel')
 }
 if(s>0)for(let j=-2;j<=2;j++)plank(j*w/5,2.693,0,.143,.189,d-.014,wood)
 plank(0,2.566,s*d*.33,w,.18,.142,wood)
 }
 let X=w*.217,Z=-d*.5+.29
 for(let j=0;j<6;j++)codex(X-.089*w,1.134+j*.045,Z,j)
 flowers(X+.081*w,1.13,Z,.106)
 taper(X-.162,1.133,Z+.112,.183)
 const left=-w*.5+.645
 // Quilted cot, split cane head rail, rolled blankets.
 let length=Math.min(2.04,d-.434)
 for(let s of signs){
 for(let t of signs)rod(left+.385*s,.052,t*(length*.5-.047),left+.385*s,.387,t*(length*.5-.047),.043,wood,'panel')
 plank(left,.3,s*length*.46,.881,.157,.066,red)
 plank(left+.39*s,.304,0,.089,.125,length,wood)
 }
 for(let j=0;j<13;j++)plank(left,.381,(j/13-.463)*length,.881,.056,length/13-.011,clay)
 seed(left,.462,0,[.514,.107,length*.533],0xcb9f72,rot(),'weft')
 let g=b.surf('weft')
 g.grid(40,42,(u,v,i,j)=>{
 let a=(u-.5)*2,z=(v-.5)*length
 let h=.565-.127*a**6+.019*cos(7*a-z*1.62)+.008*sin(a*13+z*2.3)+.047*sin(24*z+4*a)*sin(z*9)*a*a
 let c=j%11===3||i===2||i===38?linen:j%11===4||j%11===2?clay:id===7?0x7d393b:color
 g.add(o(left+.498*a,h,z),tone(c,.959+.056*hash(i,j)),u,v)
 })
 seed(left,.614,-length*.331,[.401,.106,.173],0xdbc8a4,rot(0,.1,.038),'weft')
 for(let s of signs)rod(left-.344,.597,s*.031-length*.331,left+.356,.636,s*.031-length*.331,.009,0xb58c50,'weft')
 // A wall rack for spools of silk, jars and bundled herb packages.
 for(let h of [.78,1.421,2.052]){
 let x=w*.5-.242
 plank(x,h,.133,.41,.058,d*.71,0x854c28)
 for(let s of signs)rod(x-.186,h,.112+s*d*.288,x+.103,h-.227,.112+s*d*.288,.024,brass)
 for(let j=0;j<5;j++){
 let z=.122+(j-2)*d*.128
 if(h===1.421){
 for(let t of [0,.212]){
 let a=o(x,h+.127+t,z)
 b.put('disc','weft',a,[.099,.312,.099],[0x874328,0xd9b965,color,0x923c31,0x787334][(j+(t?1:0))%5],rot(0,0,PI*.5))
 b.put('pole','timber',a,[.028,.38,.028],clay,rot(0,0,PI*.5))
 }
 }else pot(x,h+.031,z,.118+.019*cos(j),j%2?jade:clay)
 }
 }
 // Hand-cut paper ornaments tied inside the rear shutters.
 let wx=-w*.25,wz=-d*.5+.093
 let garland=id===1?0x944532:id===3?0x3d6657:0x9e6543
 for(let k of [0,1,2]){
 let r=.323-k*.062
 for(let s of signs)for(let t of signs){
 rod(wx,1.53+s*r,wz,wx+t*r,1.53,wz,.019,garland,'weft')
 }
 }
 rod(wx,1.79,wz,wx,2.385,wz,.009,clay,'rope')
 seed(wx,1.523,wz,[.064,.067,.033],brass,rot(),'bronze')
 for(let j=0;j<9;j++)rod(wx,1.266,wz,wx+.047*cos(j),1.014+.045*sin(j),wz+.041*sin(j),.0074,garland,'weft')
 // Stitched diamond pattern hung on the end wall.
 for(let s of signs){
 let x=s*(w*.5-.126),z=-d*.246
 if(s>0)continue
 plank(x,1.717,0,.036,1.398,d*.684,0x28514f,'weft')
 for(let k=0;k<3;k++)for(let u of signs)for(let v of signs)rod(x+.027,1.716+v*(.288+.105*k),0,x+.027,1.716,u*(.339+.129*k),.012,k===1?brass:linen,'weft')
 for(let h of [1.035,2.415])rod(x+.027,h,-d*.373,x+.027,h,d*.373,.031,wood,'timber')
 }
}
