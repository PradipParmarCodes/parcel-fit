import assert from 'node:assert/strict';
import {league} from '../server/league';
import {levels,blockedTrayPieces,valid,Game} from '../src/engine';
import {verify} from '../src/competition';
import {automaticTruck,fleet} from '../src/fleet';
import {dayNumber,recordDaily,driver,streak,specialIndex,modes} from '../src/driver';
import {standings,recordDelivery} from '../src/rivals';
import {starsFor,emptyAttempt} from '../src/stars';
const run=(level:number)=>({level,moves:levels[level].solution.map((p,id)=>[id,p] as [number,typeof p])});
assert.equal(levels.length,1000);
const g=new Game();
for(const [i,l] of levels.entries()){
 assert.equal(verify(run(i))?.stars,3);
 g.index=i;g.restart();
 assert(!blockedTrayPieces(l,g.state).some(Boolean));
 for(let j=0;j<l.solution.length-1;j++)g.set(j,l.solution[j]);
 assert(!blockedTrayPieces(l,g.state).some(Boolean));
 if(l.parcels.length>1){
  const id=l.solution.length-1;
  const state=g.state.slice();
  state[0]=null;
  let found=false;
  for(let y=0;y<l.h&&!found;y++)for(let x=0;x<l.w&&!found;x++)if(valid(l,state,0,{x,y,r:0})){
   state[0]={x,y,r:0};found=true;
  }
  const fits=[0,1,2,3].some(r=>Array.from({length:l.w*l.h},(_,n)=>valid(l,state,id,{x:n%l.w,y:Math.floor(n/l.w),r})).some(Boolean));
  assert.equal(blockedTrayPieces(l,state)[id],!fits);
 }
}
assert.equal(starsFor(levels[0],{...emptyAttempt(),hints:4,placements:4}),1);
assert.equal(fleet[automaticTruck(100)].name,'Fire Truck');
assert.equal(automaticTruck(500),14);
for(const m of modes)assert(specialIndex(m,dayNumber(),0,levels.length)<levels.length);
for(let i=0;i<5;i++)assert.equal(recordDaily(20003+i),i===4?25:5);
assert.equal(streak(20007),5);assert.equal(recordDaily(20007),0);assert.equal(driver.coins,45);
recordDelivery(1,3);recordDelivery(1,1);
const standingsNow=standings(levels.length);
assert.equal(standingsNow.length,21);assert.equal(standingsNow.find(r=>r.player)?.stars,3);
console.log('PASS 1000 placement masks, scoring, fleet, daily rewards, weekly rivals');
const server=league(':memory:');
await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
 const addr=server.address();assert(addr&&typeof addr==='object');
 const call=async(path:string,input={},token='',expected=200)=>{
  const res=await fetch('http://127.0.0.1:'+addr.port+'/'+path,{method:'POST',headers:{authorization:'Bearer '+token},body:JSON.stringify(input)});
  assert.equal(res.status,expected,path);return res.ok?res.json():null;
 };
 const a=(await call('join',{team:1})).token,b=(await call('join',{team:2})).token;
 await call('board',{scope:0},'',401);
 await call('submit',{run:{level:0,moves:[[0,{x:-1,y:0,r:0}]]}},a,400);
 for(const who of [a,b,a])await call('submit',{run:run(0)},who);
 assert.equal((await call('board',{scope:0},a)).rows[1].rank,1);
 await call('submit',{run:run(1)},b);
 const global=await call('board',{scope:0,week:true,level:0},a);
 assert.equal(global.count,2);assert.equal(global.rows[0].stars,6);assert(global.rows[1].mine);assert.equal(global.best,4);
 assert.equal((await call('board',{scope:2},a)).count,2);
 assert.equal((await call('board',{scope:3},a)).count,1);
 const save=JSON.stringify({version:2,index:0,state:levels[0].solution,completed:[true]});
 await call('backup',{save},a);assert.equal((await call('restore',{},a)).backup,save);
 assert.equal((await call('restore',{},b)).backup,null);
 await call('leave',{},a);await call('restore',{},a,401);
 assert.equal((await call('board',{scope:0},b)).count,1);
 console.log('PASS local league: auth, replay validation, ties, deduplication, ranks, regional teams, backup, deletion');
}finally{server.close();}
