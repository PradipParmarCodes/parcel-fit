const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs');
const when=process.argv[2]||'after',out='work/rc/'+when+'/',url='http://127.0.0.1:5184/';
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true});
try{
const p=await b.newPage({hasTouch:true,viewport:{width:390,height:800},reducedMotion:'reduce',deviceScaleFactor:1});
p.setDefaultTimeout(4500);p.on('pageerror',e=>{console.error(e);process.exitCode=1});
await p.route('**/*',async r=>{
 const u=r.request().url();if(!u.startsWith(url))return r.abort();
 if(u.includes('/src/main.ts')){
 const res=await r.fetch();return r.fulfill({response:res,body:await res.text()+'\nwindow.probe=()=>({index:game.index,state:game.state,solution:game.level.solution,order:difficultyOrder,level:game.level,stage,rect:canvas.getBoundingClientRect().toJSON(),tray:game.state.map((_,i)=>tray(i)),lift:lift(),rotation,guide,drag:!!drag,noRoom,activeAttempt,mode:special?.mode,hist:game.history.length});'})
 }
 return r.continue()
});
await p.goto(url+'?ads=off');await p.waitForFunction(()=>!!window.probe);
const click=id=>p.click('#'+id),read=()=>p.evaluate(()=>probe()),shot=async id=>{await p.waitForTimeout(170);await p.screenshot({path:out+id+'.png'})};
const seed=async(num)=>{await p.evaluate(async num=>{
 const {levels}=await import('/src/engine.ts'),order=probe().order,index=order[num-1],completed=levels.map(()=>false);order.slice(0,num-1).forEach(i=>completed[i]=true)
 localStorage.setItem('parcel-fit-progress-v1',JSON.stringify({version:2,index,completed,state:levels[index].parcels.map(()=>null),guide:'done'}))
},num);await p.reload();await p.waitForFunction(()=>!!window.probe);await click('home-play');await p.waitForTimeout(320)}
const perf=async theme=>{
 const t=await read(),bb=t.rect,z=bb.width/t.stage.w,slot=t.stage.slots[0],x=bb.x+(slot.x+slot.w/2)*z,y=bb.y+(slot.y+slot.h/2)*z;
 await p.evaluate(()=>{
 const a=window.metrics={frames:[],input:[],save:[],pickup:[],rotate:[],drop:[],heap:performance.memory?.usedJSHeapSize}
 const c=document.querySelector('#board'),pr=CanvasRenderingContext2D.prototype,orig=pr.clearRect;
 let latest=0,prev=0,running=false;
 pr.clearRect=function(...args){if(this.canvas===c&&running){const now=performance.now();if(prev)a.frames.push(now-prev);prev=now;if(latest){a.input.push(now-latest);latest=0}}return orig.apply(this,args)};
 c.addEventListener('pointermove',()=>{if(running)latest=performance.now()});
 for(const [el,event,key] of [[c,'pointerdown','pickup'],[c,'pointerup','drop'],[document.querySelector('#rotate'),'click','rotate']]){
 let start;el.addEventListener(event,()=>{start=performance.now();running=key==='pickup';prev=0},true);el.addEventListener(event,()=>a[key].push(performance.now()-start))}
 const set=Storage.prototype.setItem;Storage.prototype.setItem=function(...args){let start=performance.now();const result=set.apply(this,args);a.save.push(performance.now()-start);return result}
 });
 await p.mouse.click(x,y);for(let a=0;a<4;a++)await click('rotate')
 for(let i=0;i<3;i++){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,bb.y+bb.height*.3,{steps:24});await p.mouse.move(x,y,{steps:24});await p.mouse.up()}
 await p.keyboard.press('1');await p.keyboard.press('Enter');
 const data=await p.evaluate(()=>({...metrics,heapEnd:performance.memory?.usedJSHeapSize}));fs.writeFileSync(out+theme+'.json',JSON.stringify(data))
}
if(process.argv[3]==='edge'){
await seed(7)
await p.evaluate(()=>{
 const k='parcel-fit-progress-v1',v=JSON.parse(localStorage.getItem(k));v.state[0]=probe().solution[0];v.state[1]={x:-1,y:0,r:0};v.bestStars[0]=3;
 localStorage.setItem(k,JSON.stringify(v));localStorage.setItem('parcel-fit-driver-v1',JSON.stringify({coins:47,owned:[0,1],paint:1,contrast:true}))
})
await p.reload();await click('home-play')
const a=await read();assert.deepEqual(a.state[0],a.solution[0]);assert.equal(a.state[1],null)
const [stars,money,paint]=await p.evaluate(()=>{const v=JSON.parse(localStorage.getItem('parcel-fit-driver-v1'));return [JSON.parse(localStorage.getItem('parcel-fit-progress-v1')).bestStars[0],v.coins,v.paint]})
assert.deepEqual([stars,money,paint],[3,47,1]);console.log('PASS partial coordinate recovery, separate stars and purchases')
await p.evaluate(()=>{localStorage.clear()});await p.reload();await click('home-play');await click('guide-dismiss')
await p.waitForTimeout(220)
const m=await read(),g=m.stage.board,r=m.rect,z=r.width/m.stage.w,s=m.tray[0]
const pickup=async()=>{await p.mouse.move(r.x+(s.x+s.s/2)*z,r.y+(s.y+s.s/2)*z);await p.mouse.down()}
await pickup();await p.mouse.move(r.x+(g.x+g.s*.5)*z,r.y+(g.y+g.s*1.5+m.lift)*z,{steps:10});await p.mouse.up()
assert((await read()).state.every(x=>!x));assert(await p.isVisible('#feedback'))
await p.waitForTimeout(350);await pickup();await p.mouse.move(r.x+(g.x+g.s*.5)*z,r.y+(g.y+g.s*1.07+m.lift)*z,{steps:10});await p.mouse.up()
assert.deepEqual((await read()).state[0],{x:0,y:0,r:0});console.log('PASS invalid drag returned, edge snap from 0.57 cell')
const timings=await p.evaluate(async()=>{
 const {writeProgress,readProgress}=await import('/src/progress.ts'),v=readProgress(),t=[];
 for(let i=0;i<100;i++){v.session.rotation=i%4;const now=performance.now();writeProgress(v);t.push(performance.now()-now)}
 return t.sort((a,b)=>a-b)
})
console.log('100 full campaign saves median/p95 ms',timings[50],timings[95])

return}
if(process.argv[3]==='soak'){
await seed(101)
const session=await p.context().newCDPSession(p)
const mem=async()=>{await session.send('HeapProfiler.collectGarbage');return (await session.send('Runtime.getHeapUsage')).usedSize}
const {rect:r,stage:g}=await read(),z=r.width/g.w,s=g.slots[0],x=r.x+(s.x+s.w/2)*z,y=r.y+(s.y+s.h/2)*z
await p.evaluate(()=>{
 let t=0;window.deltas=[];window.writes=0
 const fn=Storage.prototype.setItem;Storage.prototype.setItem=function(...args){window.writes++;return fn.apply(this,args)}
 const orig=CanvasRenderingContext2D.prototype.clearRect;CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.id==='board'){const now=performance.now();if(t)deltas.push(now-t);t=now}return orig.apply(this,args)}
})
await p.mouse.move(x,y);await p.mouse.down()
const sample=[await mem()]
for(let n=1;n<=40;n++){await p.mouse.move(r.x+(n%2?.75:.23)*r.width,r.y+(n%2?.56:.19)*r.height,{steps:96});if(n%10===0)sample.push(await mem())}
const v=await p.evaluate(()=>({deltas,writes}));await p.mouse.up()
fs.writeFileSync(out+'soak-data.txt',JSON.stringify({sample,...v}))
console.log('heap',sample,'writes',v.writes,'count',v.deltas.length,'seconds',v.deltas.reduce((a,b)=>a+b)/1000,'p95',v.deltas.sort((a,b)=>a-b)[Math.floor(v.deltas.length*.95)])

return}
if(process.argv[3]==='daily'){
const touch=true,n=0
await click('home-daily');await p.waitForTimeout(200)
 const t=await read()
 for(let id=0;id<t.solution.length;id++){
 const q=t.solution[id],s=t.stage.slots[id]
 const tap=async(x,y)=>{const {rect:r,stage:g}=await read();await (touch?p.touchscreen.tap(r.x+x*r.width/g.w,r.y+y*r.height/g.h):p.mouse.click(r.x+x*r.width/g.w,r.y+y*r.height/g.h));await p.waitForTimeout(48)}
 await tap(s.x+s.w/2,s.y+s.h/2)
 for(let k=0;k<q.r;k++)await click('rotate')
 const [dx,dy]=await p.evaluate(async([i,r])=>(await import('/src/engine.ts')).rotate(probe().level.parcels[i].cells,r)[0],[id,q.r])
 const g=(await read()).stage.board
 await tap(g.x+(q.x+dx+.5)*g.s,g.y+(q.y+dy+.5)*g.s)
 assert.deepEqual((await read()).state[id],q,'level '+(n+1)+' id '+id)
 }
 await p.waitForSelector('#finish[open]');console.log('PASS',touch?'touch':'mouse',n+1,await p.innerText('#finish-title'))

const coins=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('parcel-fit-driver-v1')).coins)
const awarded=await coins();assert(awarded===5||awarded===25)
await click('finish-home');await p.reload();await click('home-daily');await p.waitForSelector('#finish[open]');assert.equal(await coins(),awarded)
await click('replay');assert((await read()).state.every(x=>!x))
await click('game-home');await click('open-league');await click('offline-rivals');assert((await p.innerText('#league-dialog')).includes('AI'));console.log('PASS Daily award, completed reload without duplicate, explicit restart, offline AI')
return}
if(process.argv[3]==='regression'){
await click('home-play')
for(const [width,height] of [[320,420],[320,568],[390,844],[844,390],[768,1024],[1280,760]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(150)
 const boxes=await p.evaluate(()=>['instruction','board','undo','hint-button'].map(id=>document.getElementById(id).getBoundingClientRect().toJSON()))
 assert(boxes.every(v=>v.height>0&&v.top>=0&&v.bottom<=height+.5&&v.right<=width+.5)&&boxes[0].bottom<=boxes[1].top+.5&&boxes[1].bottom<=boxes[2].top+.5,JSON.stringify(boxes))
 console.log('PASS layout',width,height)
}
await p.setViewportSize({width:390,height:800})
await p.waitForTimeout(160)
await p.keyboard.press('1');await click('rotate');assert.equal((await read()).rotation,1)
const reload=async id=>{await p.reload();await p.waitForFunction(()=>!!window.probe);await click(id)}
await reload('home-play');await click('undo');assert.equal((await read()).rotation,0)
const hint=async()=>{
 const t=await read()
 await p.locator('#hint-button').dblclick();assert.deepEqual((await read()).state,t.state);assert.equal((await read()).activeAttempt.hints,t.activeAttempt.hints);assert(await p.isVisible('#apply-hint'))
 await p.evaluate(()=>{for(let i=0;i<3;i++)document.querySelector('#apply-hint').click()})
 assert.equal((await read()).activeAttempt.hints,t.activeAttempt.hints+1)
}
await hint();const campaign=await read();await reload('home-play');assert.deepEqual((await read()).state,campaign.state)
await click('game-home');await click('home-daily');await hint()
const a=await read();await click('game-home');await click('home-daily')
assert.deepEqual((await read()).state,a.state)
await reload('home-daily');const c=await read();assert.deepEqual(c.state,a.state);assert.deepEqual(c.activeAttempt,a.activeAttempt);await click('undo');assert((await read()).state.every(x=>!x));await click('restart');assert.equal((await read()).activeAttempt.hints,1)
await click('game-home');await click('home-play');assert.deepEqual((await read()).state,campaign.state);await click('undo');assert((await read()).state.every(x=>!x));console.log('PASS hint, daily and campaign resume, undo and restart')
await click('game-home');await click('home-settings');await p.selectOption('#language',{index:1});await p.keyboard.press('Escape');await click('home-play');assert((await p.innerText('#undo')).includes('वापस'));console.log('PASS Hindi')
await p.waitForTimeout(240);const {rect:r,stage:g}=await read(),z=r.width/g.w,s=g.slots[0]
await p.mouse.move(r.x+(s.x+s.w/2)*z,r.y+(s.y+s.h/2)*z);await p.mouse.down();await p.mouse.move(r.x+20,r.y+20);assert((await read()).drag)
await p.dispatchEvent('#board','pointercancel',{pointerId:1});await p.mouse.up();assert(!(await read()).drag);assert((await read()).state.every(x=>!x));console.log('PASS pointercancel')
await p.context().setOffline(true);await click('game-home');await click('home-daily');assert.equal((await read()).activeAttempt.hints,1);console.log('PASS offline in-session')

return}
if(process.argv[3]==='campaign'){
for(const touch of [true,false]){
 await p.evaluate(()=>localStorage.clear());await p.setViewportSize(touch?{width:360,height:680}:{width:1260,height:840});await p.reload();await click('home-play')
 for(let n=0;n<10;n++){
 await p.waitForFunction(n=>probe().order[n]===probe().index&&!document.querySelector('dialog[open]'),n)
 await p.waitForTimeout(130)
 const t=await read()
 for(let id=0;id<t.solution.length;id++){
 const q=t.solution[id],s=t.stage.slots[id]
 const tap=async(x,y)=>{const {rect:r,stage:g}=await read();await (touch?p.touchscreen.tap(r.x+x*r.width/g.w,r.y+y*r.height/g.h):p.mouse.click(r.x+x*r.width/g.w,r.y+y*r.height/g.h));await p.waitForTimeout(48)}
 await tap(s.x+s.w/2,s.y+s.h/2)
 for(let k=0;k<q.r;k++)await click('rotate')
 const [dx,dy]=await p.evaluate(async([i,r])=>(await import('/src/engine.ts')).rotate(probe().level.parcels[i].cells,r)[0],[id,q.r])
 const g=(await read()).stage.board
 await tap(g.x+(q.x+dx+.5)*g.s,g.y+(q.y+dy+.5)*g.s)
 assert.deepEqual((await read()).state[id],q,'level '+(n+1)+' id '+id)
 }
 await p.waitForSelector('#finish[open]');console.log('PASS',touch?'touch':'mouse',n+1,await p.innerText('#finish-title'))
 if(n<9)await click('continue')
 else{
 await click('finish-home');await click('profile');await p.click('[data-action="records"]');await p.click('[data-action="replay"]');
 const next=p.locator('[data-action="step"]')
 for(let i=0;i<20&&await next.isEnabled();i++)await next.click()
 assert(await next.isDisabled());await p.click('[data-action="prev"]');assert(await next.isEnabled());await p.click('[data-action="again"]');assert(await p.isDisabled('[data-action="prev"]'));console.log('PASS replay stop, previous, replay')
 }
 }
}

return}
await shot('home');await click('home-play');await p.waitForTimeout(920);await shot('tutorial');
console.log('feedback',await p.locator('#feedback').evaluate(e=>getComputedStyle(e).display));
await p.keyboard.press('1');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await shot('error');assert(await p.isVisible('#feedback'));
await seed(7);await shot('gameplay');await perf('classic');
await seed(101);await shot('fire');await perf('fire');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
