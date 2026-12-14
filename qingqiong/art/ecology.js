import assert from 'node:assert/strict'
import {rim} from '../src/halo.js'
import {planStreets} from '../src/streets.js'
import {height} from '../src/land.js'
import {basins} from '../src/torrent.js'
import {poolRange} from '../src/basin.js'
import {floorY} from '../src/valley.js'

const m=planStreets()
const seen=new Set([m.head])
for(let t of seen)for(let link of m.links){
 if(link.a===t)seen.add(link.b)
 if(link.b===t)seen.add(link.a)
}
assert.equal(m.all.length+1,seen.size,'isolated village')
assert.equal(m.head.used.size,8,'market outlets')
assert.equal(m.links.length*2,m.all.reduce((a,q)=>a+q.used.size,m.head.used.size),'shared outlet')
let low=Infinity,metres=0
for(let link of m.links){
 let {l,r,len,sag}=link
 metres+=len
 for(let i=0;i<=Math.ceil(len*2);i++){
 let t=i/Math.ceil(len*2)
 let p=l.clone().lerp(r,t)
 low=Math.min(low,p.y-sag*t*4*(1-t)-height(p.x,p.z))
 }
}
assert.ok(low>2.3,'line intersecting terrain')
console.log('Street network',m.count,'houses',m.links.length,'bridges (horizontal)',metres.toFixed(1),'m, minimum sampled terrain clearance',low.toFixed(2),'m')
const steps=512,a=rim(0)
let length=0,prev=a.p,turn=0
for(let i=1;i<=steps;i++){
 const b=rim(i/steps)
 let d=b.p.distanceTo(prev)
 assert.ok(d<2&&d>.31,'break in the ring')
 length+=d
 turn+=Math.atan2(b.p.z*prev.x-b.p.x*prev.z,b.p.z*prev.z+b.p.x*prev.x)
 prev=b.p
}
assert.ok(Math.abs(Math.abs(turn)-Math.PI*2)<1e-6,'the ring must wind once')
for(let j=0;j<54;j++){
 let angle=j*Math.PI/27
 assert.ok(a.point(angle).distanceTo(rim(1).point(angle))<1e-6)
}
console.log('Living hoop',length.toFixed(2),'m. Winding',Math.round(turn/(2*Math.PI)))
assert.equal(basins.length,11)
for(let [i,c] of basins.entries()){
 const h=(i<4?floorY:height)(c.x,c.y)
 if(i<4)assert.ok(poolRange(c.x,c.y)<1.14)
 assert.ok(h<c.w-.14,'dry receiving pool '+i+' at '+h+' metres')
}
console.log('All eleven final jet centres are above submerged terrain.')

