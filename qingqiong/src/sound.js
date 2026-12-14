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
 function tone(t,a,b,duration,v,pan){
 let o=ctx.createOscillator(),g=ctx.createGain(),s=ctx.createStereoPanner()
 s.pan.value=pan;o.connect(g).connect(s).connect(out)
 o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+duration)
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.04,duration*.24))
 g.gain.exponentialRampToValueAtTime(.00001,t+duration)
 o.start(t);o.stop(t+duration+.01)
 }
 return {toggle(){ctx.resume();active=!active;out.gain.setTargetAtTime(active?.67:0,ctx.currentTime,.23);return active},
 tick(moon){
 let t=ctx.currentTime
 if(!active||t<next)return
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
