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
;(async()=>{
 await connect();console.log('offline',await read('!navigator.onLine'),'scale',scale)
 await tap('home-play');assert(await read("document.getElementById('board').clientWidth>0"))
 adb('shell','input','keyevent','4');await pause(450);assert(await read("document.getElementById('home-play').clientWidth>0"));console.log('PASS Android Back')
 await tap('home-daily');await tap('hint-button');assert.equal((await saved()).attempt.hints,0);await tap('apply-hint')
 const a=await saved();assert.equal(a.attempt.hints,1);assert(a.state.some(Boolean))
 adb('shell','input','keyevent','3');await pause(550);adb('shell','am','start','-W','-n',app+'/.MainActivity');await pause(800);assert.deepEqual(await saved(),a);console.log('PASS background resume')
 ws.close();adb('shell','am','force-stop',app);await pause(450);adb('shell','am','start','-W','-n',app+'/.MainActivity');await pause(3500);await connect();await tap('home-daily');assert.deepEqual(await saved(),a);await tap('undo');assert((await saved()).state.every(x=>!x));assert.equal((await saved()).attempt.hints,1);console.log('PASS Android force stop, relaunch, daily recovery and undo')
 ws.close()
})().catch(e=>{console.error(e);process.exit(1)})
