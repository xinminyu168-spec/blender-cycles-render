// Run node build.mjs first. Optional, streaming, HTTP-only layout.
// The regular pages and their packaged HTML equivalents remain file-compatible.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'
import {build} from 'esbuild'
const out=path.resolve(process.argv[2]||'stream')
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
if(out===process.cwd())throw Error('Build into a separate directory')
fs.mkdirSync(path.join(out,'art'),{recursive:true})
fs.mkdirSync(path.join(out,'src'),{recursive:true})
const write=(n,b)=>fs.writeFileSync(path.join(out,n),b)
const hash=b=>createHash('sha256').update(b).digest('hex').slice(0,12)
const parts=[],fine=[],volume={sky:[320,176,192,2],light:[100,128,248,4],bounce:[100,128,248,4],lodges:[128,30,192,4],trade:[192,40,232,4]}
function average(blob,shape){
 const data=gunzipSync(blob)
 const [W,H,D,C]=shape,k=H%4===0?4:5
 const dim=[W/4,H/k,D/4]
 const output=Buffer.alloc(dim[0]*dim[1]*dim[2]*C)
 let o=0
 for(let z=0;z<D;z+=4)for(let y=0;y<H;y+=k)for(let x=0;x<W;x+=4)for(let i=0;i<C;i++){
 let sum=0
 for(let l=0;l<4;l++)for(let j=0;j<k;j++){
 const index=C*(x+W*((y+j)+H*(z+l)))+i
 sum+=data[index]+data[index+C]+data[index+2*C]+data[index+3*C]
 }
 output[o++]=Math.round(sum/(16*k))
 }
 return [gzipSync(output,{level:9}),dim]
}
for(let file of fs.readdirSync('assets')){
 if(!/(\.webp|\.bin\.gz)$/.test(file))continue
 const k=file.split('.')[0],buf=fs.readFileSync('assets/'+file)
 if(volume[k]){
 parts.push([k,...average(buf,volume[k])])
 fine.push([k,buf])
 }else parts.push([k,buf])
}
const pack=list=>{
 let at=0
 let layout=list.map(([k,b,d])=>[k,at,at+=b.length,d])
 let bytes=Buffer.concat(list.map(a=>a[1]))
 let url='canopy-'+hash(bytes)+'.bin'
 write(url,bytes)
 return {url,bytes:at,layout}
}
const weigh=list=>list.reduce((s,q)=>s+q[1].length,0)
const groups=[[],[],[],[]]
for(let item of parts.sort((a,b)=>b[1].length-a[1].length)){
 groups.sort((a,b)=>weigh(a)-weigh(b));groups[0].push(item)
}
const config={blocks:groups.map(pack),lights:fine.map(item=>pack([item]))}
const start=(await build({absWorkingDir:process.cwd(),entryPoints:['src/loading.js'],minify:true,bundle:true,format:'iife',write:false})).outputFiles[0].text
const engine=fs.readFileSync('play.js')
write('play.js',engine)
for(let file of ['art/projection.jpg','src/view.css'])write(file,fs.readFileSync(file))
const wire=config=>'<script>window.loadPlan='+JSON.stringify(config)+';'+start+'</script><script async src="play.js?v='+hash(engine)+'"></script>'
for(let file of ['index.html','world.html']){
 const script=wire(file==='index.html'?{...config,lights:config.lights.filter(b=>b.layout[0][0]!=='trade')}:config)
 const html=fs.readFileSync(file,'utf8').replace('<script src="street.js"></script>','').replace('<script src="pack.js"></script><script src="fields.js"></script><script src="play.js"></script>',()=>script)
 if(!html.includes('window.loadPlan'))throw Error('Missing bootstrap')
 write(file,html)
}
console.log('Stream',out,'core:',weigh(parts),'deferred:',weigh(fine),'engine:',engine.length)
