// Verify every piece of the smoothed path against the compressed runtime field.
// The route visits each primary destination, then returns to the starting path.
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {footfield} from '../src/footfield.js'
import {landings} from '../src/walking.js'
import {V} from '../src/mesh.js'
let bytes=gunzipSync(fs.readFileSync('assets/passage.bin.gz'))
const field=footfield(new Uint32Array(bytes.buffer,bytes.byteOffset,bytes.length/4))
let start=field.land(V(0,.12,132)),meters=0,areas=new Set(),samples=0
assert(start)
for(let [name,,x,y,z] of landings){
 const target=field.land(V(x,y,z),1.31)
 assert(target,'Missing destination '+name)
 let leg=field.route(start,target)
 assert(leg&&leg.total>0,'Missing route to '+name)
 let p=V()
 for(let j=0;j<=leg.total;j+=.017){
 let i=field.sample(leg.sample(j,p),0)
 assert(i,'Gap at '+p.toArray().join(', '))
 assert(Math.abs(field.Y(i)-p.y)<.115,'Step exceeds the adjacent cell limit')
 areas.add(field.area(i));samples++
 }
 meters+=leg.total
 start=target
}
for(let a of [1,3,4,5,6,7,9,10,11,12,13,14,15,20,21,22,23,25,26,...Array.from({length:11},(_,i)=>40+i),...Array.from({length:17},(_,i)=>60+i)])assert(areas.has(a),'Missing area '+a)
console.log(field.count+' reachable cells, '+meters.toFixed(2)+' m visited, '+samples+' samples, '+landings.length+' destinations')
