import {build} from 'esbuild'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const trade=process.argv[2]==='trade',lamps=process.argv[2]==='lodges',lighting=process.argv[2]==='bake'||lamps||trade,paths=process.argv[2]==='paths'
const dir=mkdtempSync(join(tmpdir(),'qingqiong-'))
const runner=join(dir,'pass.mjs')
const run=(bin,args)=>execFileSync(bin,args,{stdio:'inherit'})
const temp=n=>join(dir,n)
try{
 await build({absWorkingDir:process.cwd(),entryPoints:['art/'+(lighting?'probes':paths?'paths':'audit')+'.js'],bundle:true,platform:'node',format:'esm',outfile:runner})
 if(trade){
 const compiler=process.env.CXX||'zig'
 const exe=temp(process.platform==='win32'?'probes.exe':'probes')
 const cc=/zig(\.exe)?$/i.test(compiler)?['c++','-nostdlib++']:process.platform==='win32'?[]:['-pthread']
 run(compiler,[...cc,'-O3','-ffast-math','-DMARKET','art/probes.cpp','-o',exe])
 run(process.execPath,['--max-old-space-size=4500',runner,temp('street.bin'),'trade'])
 run(exe,[temp('street.bin'),temp('d0'),temp('d1'),'10'])
 const [a,b]=[0,1].map(i=>readFileSync(temp('d'+i)))
 if(a.length!==96*40*232*4||b.length!==a.length)throw Error('Invalid bazaar field')
 const data=[]
 for(let i=0;i<a.length;i+=384)data.push(a.subarray(i,i+384),b.subarray(i,i+384))
 writeFileSync('assets/trade.bin.gz',gzipSync(Buffer.concat(data),{level:9}))
 }else if(!lighting){
 run(process.execPath,['--max-old-space-size=5200',runner,...(paths?process.argv.slice(3):[])])
 if(!paths||!process.argv[3]){
 await build({absWorkingDir:process.cwd(),entryPoints:['art/itinerary.js'],bundle:true,platform:'node',format:'esm',outfile:runner})
 run(process.execPath,[runner])
 await build({absWorkingDir:process.cwd(),entryPoints:['art/ecology.js'],bundle:true,platform:'node',format:'esm',outfile:runner})
 run(process.execPath,[runner])
 }
 }
 else {
 const homes=JSON.parse(readFileSync('art/lamprooms.json','utf8'))
 if(homes.length!==4)throw Error('Four lamp rooms required')
 for(let sky of (lamps?[true]:[false,true])){
 const compiler=process.env.CXX||'zig'
 const exe=temp(process.platform==='win32'?'probes.exe':'probes')
 const cc=/zig(\.exe)?$/i.test(compiler)?['c++','-nostdlib++']:process.platform==='win32'?[]:['-pthread']
 run(compiler,[...cc,'-O3','-ffast-math',...(sky?['-DSKYLIGHT']:[]),'art/probes.cpp','-o',exe])
 run(process.execPath,['--max-old-space-size=4800',runner,temp('geometry.bin'),sky?'sky':''])
 const names=sky?['sky']:['light','bounce']
 if(!lamps)run(exe,[temp('geometry.bin'),temp(names[0]),sky?'sky':temp(names[1]),'10'])
 if(sky){
 run(compiler,[...cc,'-O3','-ffast-math','-DLODGE','art/probes.cpp','-o',exe])
 const data=[]
 for(let home of homes){
 run(exe,[temp('geometry.bin'),temp('local0'),temp('local1'),'10',...home.map(String)])
 let [key,bounce]=[0,1].map(i=>readFileSync(temp('local'+i)))
 if(key.length!==64*30*48*4||bounce.length!==key.length)throw Error('Invalid local field')
 for(let i=0;i<key.length;i+=256)data.push(key.subarray(i,i+256),bounce.subarray(i,i+256))
 }
 writeFileSync('assets/lodges.bin.gz',gzipSync(Buffer.concat(data),{level:9}))
 }
 if(lamps)continue
 for(const name of names){
 const raw=readFileSync(temp(name))
 const length=name==='sky'?320*176*192*2:100*128*248*4
 if(raw.length!==length)throw Error('Incomplete '+name+' field')
 writeFileSync('assets/'+name+'.bin.gz',gzipSync(raw,{level:9}))
 }
 }
 }
}finally{rmSync(dir,{recursive:true,force:true})}

