// Stream content-addressed texture/mesh blocks first. Small lamp fields
// are sampled immediately, then replaced with the full probes in place.
(() => {
 const {blocks,lights}=window.loadPlan
 const KB=1024*1024
 const size=blocks.reduce((s,p)=>s+p.bytes,0)
 const loaded=new Float64Array(blocks.length)
 function show(){
 let count=loaded.reduce((a,b)=>a+b,0)
 let per=Math.min(1,count/size)
 window.stage('正在载入林海',per*62,(count/KB).toFixed(1)+' / '+(size/KB).toFixed(1)+' MB')
 }
 show()
 async function fetchData(b,i,attempt=0){
 let timer,ctrl=new AbortController()
 const renew=()=>{clearTimeout(timer);timer=setTimeout(()=>ctrl.abort(),45000)}
 try{
 renew()
 let response=await fetch(b.url,{signal:ctrl.signal,priority:i<0?'low':'high',cache:attempt?'reload':'default'})
 if(!response.ok)throw Error('HTTP '+response.status)
 let bytes=new Uint8Array(b.bytes),p=0,r=response.body.getReader()
 while(true){
 let piece=await r.read()
 if(piece.done)break
 renew()
 bytes.set(piece.value,p);p+=piece.value.length
 if(i>=0){loaded[i]=p;show()}
 }
 if(p!==b.bytes)throw Error('Unexpected length of '+b.url)
 let result={}
 for(let [key,lo,hi,dim] of b.layout){
 let data=bytes.subarray(lo,hi)
 result[key]=dim?{data,dim}:data
 }
 return result
 }catch(e){
 if(attempt<2)return fetchData(b,i,attempt+1)
 throw e
 }finally{clearTimeout(timer)}
 }
 window.viewReady=Promise.all(blocks.map((b,i)=>fetchData(b,i))).then(all=>{
 window.dataPack=Object.assign({},...all)
 window.stage('正在解码木纹与模型',64)
 return true
 }).catch(e=>{
 console.error(e)
 window.bootError('三维资源未能完整载入，请检查网络后重试。')
 return false
 })
 window.refineLights=async function(apply){
 let i=0
 async function runner(){
 while(i<lights.length){
 let b=lights[i++]
 try{await apply(await fetchData(b,-1))}catch(e){console.warn('Keeping preview irradiance',e)}
 }
 }
 await Promise.all([runner(),runner()])
 }
})()
