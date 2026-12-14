// Generated wind, high water noise, distant thrush and sparse pentatonic chimes.
export function ambience(){
 const ctx=new AudioContext(),out=ctx.createGain()
 out.gain.value=0;out.connect(ctx.destination)
 let active=false,next=0
 const noise=ctx.createBuffer(1,ctx.sampleRate*7,ctx.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 for(let [cut,res,vol,rate] of [[360,1.4,.044,.069],[1600,1.1,.016,.082],[4200,.7,.011,.145]]){
 let filter=ctx.createBiquadFilter(),g=ctx.createGain(),src=ctx.createBufferSource()
 src.buffer=noise;src.loop=true;src.playbackRate.value=.64+Math.random()*.36
 filter.type='bandpass';filter.frequency.value=cut;filter.Q.value=res
 g.gain.value=vol;src.connect(filter).connect(g).connect(out);src.start()
 let low=ctx.createOscillator(),mod=ctx.createGain()
 low.frequency.value=rate;mod.gain.value=vol*.33;low.connect(mod).connect(g.gain);low.start()
 }
 function band(f,detune=0){
 let filter=ctx.createBiquadFilter(),g=ctx.createGain(),s=ctx.createBufferSource()
 s.buffer=noise;s.loop=true;s.detune.value=detune
 filter.type='bandpass';filter.frequency.value=f;filter.Q.value=.65
 g.gain.value=0;s.connect(filter).connect(g).connect(out);s.start(0,1.32)
 return g.gain
 }
 let rainfall=band(2850,26),gusts=band(260,-720),water=band(801,-362),deep=band(61,-1680),thunderGain=band(103,-980)
 function tone(t,a,b,duration,v,pan){
 let o=ctx.createOscillator(),g=ctx.createGain(),s=ctx.createStereoPanner()
 s.pan.value=pan;o.connect(g).connect(s).connect(out)
 o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+duration)
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.04,duration*.24))
 g.gain.exponentialRampToValueAtTime(.00001,t+duration)
 o.start(t);o.stop(t+duration+.01)
 }
 return {toggle(){ctx.resume();active=!active;out.gain.setTargetAtTime(active?.67:0,ctx.currentTime,.23);return active},
 splash(pan,distance){
 if(!active)return
 let t=ctx.currentTime
 let a=.37+.63/(1.+distance*.021)
 const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner(),bp=ctx.createBiquadFilter()
 s.buffer=noise;s.playbackRate.value=.89+.123*Math.random()
 p.pan.value=pan;bp.type='bandpass';bp.frequency.setValueAtTime(2872,t);bp.frequency.exponentialRampToValueAtTime(639,t+.38)
 bp.Q.value=.61
 s.connect(bp).connect(g).connect(p).connect(out)
 for(let [time,gain] of [[0,.0001],[.014,.229],[.157,.066],[.293,.038],[.488,.0001]])g.gain.exponentialRampToValueAtTime(a*gain,t+time)
 s.start(t,Math.random()*3);s.stop(t+.536)
 for(let i=0;i<17;i++){
 let f=258+1061*Math.random()
 tone(t+.057+Math.random()*.49,f,f*1.79,.073,.0144*a,pan+.117*Math.sin(2.4*i))
 }
 tone(t,207,89,.235,.065*a,pan)
 },
 dip(pan,d){
 if(!active)return
 let t=ctx.currentTime,vol=.041/(1+d*.267)
 tone(t,318,1076,.086,vol,pan)
 tone(t+.042,723,1270,.087,.51*vol,pan)
 let s=ctx.createBufferSource(),g=ctx.createGain(),b=ctx.createBiquadFilter(),q=ctx.createStereoPanner()
 q.pan.value=pan;s.buffer=noise;b.type='bandpass';b.frequency.value=3031
 g.gain.setValueAtTime(vol*2.61,t)
 g.gain.exponentialRampToValueAtTime(.00001,t+.198)
 s.connect(b).connect(g).connect(q).connect(out);s.start(t,.9);s.stop(t+.199)
 },
 step(tile,right,intensity){
 if(!active)return
 const time=ctx.currentTime,src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner()
 src.buffer=noise;src.playbackRate.value=.85+Math.random()*.265
 filter.type='bandpass';filter.frequency.value=(tile===1?503:tile===2?893:1532)*src.playbackRate.value
 filter.Q.value=tile===3?.72:1.12
 p.pan.value=right?.164:-.164
 src.connect(filter).connect(g).connect(p).connect(out)
 let v=(.71+.43*intensity)*(.78+Math.random()*.4)
 for(let [t,a] of [[0,.0001],[.012,.163],[.065,.03],[.096,.079],[.211,.0001]])
 g.gain.exponentialRampToValueAtTime(v*a,time+t)
 src.start(time,Math.random()*5);src.stop(time+.241)
 tone(time+.002,tile===1?132:191,tile===1?62:83,.148,tile===3?.014:.035,p.pan.value)
 if(tile===1&&Math.random()<.173)tone(time+.048,218,159,.267,.005,p.pan.value*.76)
 },
 tick(moon,rain=0,wind=1,thunder=false,p=null){
 let t=ctx.currentTime
 if(!active)return
 let pool=p?Math.min(Math.hypot(p.x+47,p.z-19,p.y+5),Math.hypot(p.x-61,p.z+19,p.y+5)):100
 let submerged=p&&(p.y< -4.71&&pool<42||p.y< -9.06)
 let waterfall=p?Math.min(Math.hypot(p.x+59,p.z-5,p.y+4),Math.hypot(p.x-58,p.z+25,p.y+4),Math.hypot(p.x-66.8,p.z+22.46,p.y+4),Math.hypot(p.x+1240,p.z+689,p.y+9)*.43):100
 rainfall.setTargetAtTime(rain*(submerged?.005:.146),t,.28)
 water.setTargetAtTime(submerged?.009:.077*Math.max(0,1-pool/62)+.273*Math.max(0,1-waterfall/69)**2,t,.361)
 gusts.setTargetAtTime(.047*Math.max(0,wind-.84),t,.691)
 deep.setTargetAtTime(submerged?.239:0,t,.337)
 if(thunder){
 thunderGain.cancelScheduledValues(t)
 thunderGain.setTargetAtTime(.47,t,.112)
 thunderGain.setTargetAtTime(.13,t+.56,.41)
 thunderGain.setTargetAtTime(0,t+1.56,.78)
 }
 if(t<next||submerged)return
 next=t+2.5+5*Math.random()
 let pan=Math.random()*1.6-.8
 if(Math.random()<.55&&moon<.5){
 let f=1550+Math.random()*1100
 for(let i=0;i<4;i++)tone(t+i*.175,f*(1+.42*Math.random()),f*(.81+Math.random()*.53),.177,.011,pan)
 }else{
 let f=[293.66,329.63,440,493.88,587.33][Math.floor(5*Math.random())]
 tone(t,f,f,5.8,.024,pan);tone(t,f*2.01,f*2,2.1,.009,pan);tone(t+.39,f*.5,f*.5,5,.014,-pan)
 }
 }}
}
