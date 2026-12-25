const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),pause=ms=>new Promise(r=>setTimeout(r,ms)),adb=(...args)=>execFileSync(__dirname+'/adb',args.map(String)).toString().trim(),app='com.parcelbox.game';
let ws,seq=0,scale,top;
async function connect(){
 const pid=adb('shell','pidof',app)
 adb('forward','tcp:19485','localabstract:webview_devtools_remote_'+pid)
 const [page]=await (await fetch('http://127.0.0.1:19485/json/list')).json()
 top=JSON.parse(page.description).screenY
 ws=new WebSocket(page.webSocketDebuggerUrl)
 await new Promise(r=>ws.onopen=r);scale=await read('devicePixelRatio')
}
function read(expression){
 return new Promise((resolve,reject)=>{
 const id=++seq;ws.onmessage=e=>{const v=JSON.parse(e.data);if(v.id!==id)return; if(v.error||v.result.exceptionDetails)return reject(new Error(JSON.stringify(v).slice(0,250)));resolve(v.result.result.value)}
 ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression,returnByValue:true}}))
 })
}
async function tap(id){
 const pt=await read("(()=>{const b=document.getElementById('"+id+"').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()")
 assert(pt[0]>0&&pt[1]>0,id)
 adb('shell','input','tap',Math.round(pt[0]*scale),top+Math.round(pt[1]*scale));await pause(400)
}
const saved=()=>read("JSON.parse(localStorage.getItem('parcel-fit-daily-v1'))")
const fs=require('node:fs'),seeds=JSON.parse(fs.readFileSync(__dirname+'/seeds')),fit=require('./layout.cjs').fitStage
;(async()=>{
 await connect()
 for(const level of seeds){
 await read('localStorage.setItem("parcel-fit-progress-v1",'+JSON.stringify(JSON.stringify(level.save))+');setTimeout(()=>location.reload(),50);true')
 await pause(2700);await tap('home-play');await pause(1150)
 const r=await read("document.getElementById('board').getBoundingClientRect().toJSON()"),g=fit(r.width,r.height,level),s=g.slots[0],z=r.width/g.w
 const n=await read("document.getElementById('levelnum').textContent");console.log(n)
 await read(`(()=>{
 const c=document.querySelector('#board'),p=CanvasRenderingContext2D.prototype,fn=p.clearRect
 window.metrics={frames:[],input:[]};let running=false,start=0,prev=0
 c.addEventListener('pointerdown',()=>{running=true;prev=0})
 c.addEventListener('pointermove',e=>start=performance.now())
 c.addEventListener('pointerup',()=>running=false)
 p.clearRect=function(...a){if(this.canvas===c&&running){const now=performance.now();if(prev)metrics.frames.push(now-prev);if(start)metrics.input.push(now-start);prev=now;start=0}return fn.apply(this,a)}
 })()`)
 const x=Math.round((r.x+(s.x+s.w/2)*z)*scale),y=Math.round((r.y+(s.y+s.h/2)*z)*scale)+top
 for(let i=0;i<3;i++){adb('shell','input','swipe',x,y,540,top+Math.round((r.y+r.height*.52)*scale),2000);await pause(350)}
 const data=await read('metrics');fs.writeFileSync('work/rc/after/android-'+n.split(' ')[1]+'.txt',JSON.stringify(data))
 for(const [name,m] of Object.entries(data)){m.sort((a,b)=>a-b);console.log(name,m.length,m[Math.floor(m.length/2)],m[Math.floor(m.length*.95)])}
 }
 ws.close()
})().catch(e=>{console.error(e);process.exit(1)})
