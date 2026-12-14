// Geometric check only. This is not a verification of wind resistance,
// material strength, fatigue or the weight of fictional timber.
export function inspectRigging(homes) {
 return homes.map(({id,p,w,d,suspension:pins})=>{
   if(pins.length!==4)throw Error('Incomplete set of bearings on '+id)
   const ring=pins.map(a=>a.heel.clone().sub(p)).sort((a,b)=>Math.atan2(a.z,a.x)-Math.atan2(b.z,b.x))
   const inset=Math.min(...ring.map((a,i)=>{
     const b=ring[(i+1)%ring.length]
     return (a.x*b.z-b.x*a.z)/Math.hypot(b.x-a.x,b.z-a.z)
   }))
   const lines=pins.filter(a=>!a.braced)
   const offset=Math.max(...lines.map(({head:h,heel:f})=>Math.hypot(h.x-f.x,h.z-f.z)))
   const cantilever=Math.max(...lines.map(({head:h,shoe:s})=>h.distanceTo(s)))
   const minDrop=Math.min(...lines.map(({head:h,heel:f})=>h.y-f.y))
   const maxDrop=Math.max(...lines.map(({head:h,heel:f})=>h.y-f.y))
   return {id,lines:lines.length,braces:pins.length-lines.length,inset,offset,cantilever,minDrop,maxDrop}
 })
}
