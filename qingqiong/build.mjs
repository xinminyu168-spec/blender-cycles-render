import fs from 'node:fs'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const files=fs.readdirSync('assets').filter(s=>/webp$|gz$/.test(s)).map(s=>'assets/'+s)
// The full-resolution original is loaded on demand and stays out of the GPU pack.
let pack={}
for(let path of files)pack[path.split('/').pop().split('.')[0]]=fs.readFileSync(path).toString('base64')
// Split the geometry and light volumes from the surface library. Small
// independent resources let the host transfer both parts concurrently.
let fields={},market={trade:pack.trade}
delete pack.trade
for(let k of ['sky','light','bounce','heartwood','stag','pard']){fields[k]=pack[k]; delete pack[k]}
for(let [name,data] of [['pack',pack],['fields',fields],['street',market]])fs.writeFileSync(name+'.js','window.dataPack=Object.assign(window.dataPack||{},'+JSON.stringify(data)+');window.stage?.('+(name==='pack'?"'正在载入树体与光照',33":"'正在读取三维场景',65")+');')
await build({absWorkingDir:process.cwd(),entryPoints:['src/main.js'],outfile:'play.js',bundle:true,minify:true,format:'iife',target:'es2020',legalComments:'inline'})
const page=fs.readFileSync('src/shell.html','utf8').replace('<link rel="stylesheet" href="src/view.css">',()=>'<style>'+fs.readFileSync('src/view.css','utf8')+'</style>')
for(let world of [false,true]){
 if(world&&!fs.existsSync('src/world.js'))continue
 fs.writeFileSync(world?'world.html':'index.html',page.replace('<script src="play.js">',world?'<script src="street.js"></script><script src="play.js">':'<script src="play.js">').replace('%COVER%','data:image/webp;base64,'+fs.readFileSync('art/'+(world?'world':'index')+'.webp').toString('base64')).replace('%WORLD%',world?'1':'0').replaceAll('%TITLE%',world?'苍穹林海':'青穹殿'))
}
