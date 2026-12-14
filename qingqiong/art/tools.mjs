import {build} from 'esbuild'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const lighting=process.argv[2]==='bake'
const dir=mkdtempSync(join(tmpdir(),'qingqiong-'))
const runner=join(dir,'pass.mjs')
const run=(bin,args)=>execFileSync(bin,args,{stdio:'inherit'})
const temp=n=>join(dir,n)
try{
 await build({entryPoints:['art/'+(lighting?'probes':'audit')+'.js'],bundle:true,platform:'node',format:'esm',outfile:runner})
 if(!lighting)run(process.execPath,['--max-old-space-size=5200',runner])
 else for(let sky of [false,true]){
 const compiler=process.env.CXX||'zig'
 const exe=temp(process.platform==='win32'?'probes.exe':'probes')
 const cc=/zig(\.exe)?$/i.test(compiler)?['c++','-nostdlib++']:process.platform==='win32'?[]:['-pthread']
 run(compiler,[...cc,'-O3','-ffast-math',...(sky?['-DSKYLIGHT']:[]),'art/probes.cpp','-o',exe])
 run(process.execPath,['--max-old-space-size=4800',runner,temp('geometry.bin'),sky?'sky':''])
 const names=sky?['sky']:['light','bounce']
 run(exe,[temp('geometry.bin'),temp(names[0]),sky?'sky':temp(names[1]),'10'])
 for(const name of names){
 const raw=readFileSync(temp(name))
 const length=name==='sky'?320*176*192*2:100*128*248*4
 if(raw.length!==length)throw Error('Incomplete '+name+' field')
 writeFileSync('assets/'+name+'.bin.gz',gzipSync(raw,{level:9}))
 }
 }
}finally{rmSync(dir,{recursive:true,force:true})}

