import fs from 'node:fs'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const files=fs.readdirSync('assets').filter(s=>/webp$|gz$/.test(s)).map(s=>'assets/'+s)
// The full-resolution original is loaded on demand and stays out of the GPU pack.
let pack={}
for(let path of files)pack[path.split('/').pop().split('.')[0]]=fs.readFileSync(path).toString('base64')
fs.writeFileSync('pack.js','window.dataPack='+JSON.stringify(pack)+';')
await build({absWorkingDir:process.cwd(),entryPoints:['src/main.js'],outfile:'play.js',bundle:true,minify:true,format:'iife',target:'es2020',legalComments:'inline'})
const page=fs.readFileSync('src/shell.html','utf8').replace('<link rel="stylesheet" href="src/view.css">',()=>'<style>'+fs.readFileSync('src/view.css','utf8')+'</style>')
for(let world of [false,true]){
 if(world&&!fs.existsSync('src/world.js'))continue
 fs.writeFileSync(world?'world.html':'index.html',page.replace('%WORLD%',world?'1':'0').replaceAll('%TITLE%',world?'苍穹林海':'青穹殿'))
}
