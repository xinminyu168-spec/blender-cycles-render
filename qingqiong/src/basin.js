import {V,abs,exp,ss,mix,sin,cos,ns,fbm,hypot,max,min} from './mesh.js'
export const tide=-4.63,ox=-51,oz=26
export function waterRange(x,z){return hypot((x-ox)/32,(z-oz)/39.5)}
// A separate swallow pool under the eastern gutters. Both spring-fed
// ponds share a water datum, well above the distant navigable river.
export function eastRange(x,z){return hypot((x-61)/22.5,(z+19)/26.0)}
export function poolRange(x,z){return min(waterRange(x,z),eastRange(x,z))}
export function inner(x,z){
 let a=x+49,b=z-32
 return hypot((a-.31*b)/7.1,b/5.36)+.092*ns(x*.51,z*.42)+.082*ns(x*.17,z*.20)
}
export function terrainUnder(x,z,h){
 if(x>29&&x<95&&z<21&&z>-60){
 let d=eastRange(x,z)
 if(d<1.43){
 let shore=d+.069*ns(x*.24,z*.13)+.118*ns(x*.13,z*.115)
 let bed=tide-4.82+6.86*ss(.482,1.072,shore)+.43*ns(x*.41,z*.49)+.22*ns(x*1.1,z*1.009)
 bed=min(bed,tide-4.94+ss(1.153,4.754,hypot(x-66.8,z+22.456))*6.44)
 return mix(bed,h,ss(1.18,1.43,d))
 }
 }
 let r=waterRange(x,z)
 if(r>1.58)return h
 let w=r+ns(x*.13,z*.119)*.054+ns(x*.071,z*.063)*.061
 let a=inner(x,z)
 let pebbles=.37*ns(x*.66,z*.59)+.42*ns(x*.15,z*.21)
 let shore=ss(.55,1.32,w)
 let bottom=tide-6.15+10.2*shore+.54*pebbles
 let island=tide+3.94-5.39*a**1.71+.39*pebbles
 bottom=max(bottom,mix(island,tide+3.56,ss(.49,.28,a)))
 return mix(bottom,h,ss(1.21,1.56,r))
}
export function isSubmerged(p){return p.y<tide&&poolRange(p.x,p.z)<1.09}
