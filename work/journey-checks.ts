import assert from 'node:assert/strict';
import {contracts,rounds,bonusGame,restriction,checkIn,deliveryRewards,missionData,kind} from '../src/journey';
import {driver} from '../src/driver';
import {levels,solve} from '../src/engine';

const snapshot=JSON.stringify(levels);
let total=0;
for(const n of contracts(1000)){
 for(let step=0;step<rounds(n);step++){
  const g=bonusGame(n,step);
  assert(solve(g.level,g.state,true));
  const placements=g.level.solution;
  if(kind(n)===7)assert(restriction(n,g,1,placements[1]));
  if([2,4].includes(kind(n)))assert(restriction(n,g,placements.length-1,placements.at(-1)!));
  while(!g.complete){
   const i=placements.findIndex((p,id)=>!g.state[id]&&!restriction(n,g,id,p));
   assert(i>=0,'Blocked dispatch '+n);
   assert(g.set(i,placements[i]));
  }
  total++;
 }
}
assert.equal(JSON.stringify(levels),snapshot);
assert.equal(checkIn(20000),2);
assert.equal(checkIn(20000),0);
assert.equal(checkIn(20001),3);
assert.equal(checkIn(20004),2);
for(let i=1;i<=10;i++)deliveryRewards(i,3,20004);
assert(missionData(20004).every(([,v,t])=>v>=t));
assert(missionData(20005).every(([,v])=>!v));
assert(driver.coins>30);
console.log('PASS',total,'bonus boards, original campaign intact, daily calendar, missions and coin bonuses');
