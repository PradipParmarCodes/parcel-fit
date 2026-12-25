import assert from 'node:assert/strict';
import {levels,rotate,valid,blockedTrayPieces} from '../src/engine';
import {snap,tapSpot} from '../src/placement';
import {saveKey,decodeProgress,readProgress,writeProgress} from '../src/progress';
import {session,readDaily,saveDaily,dailyKey} from '../src/session';
import {dayNumber,specialIndex} from '../src/driver';
import {difficultyOrder} from '../src/difficulty';
import {emptyAttempt} from '../src/stars';
import {GameAds,type AdBreakConfig} from '../src/ads';
const near={x:1,y:2,r:3};
assert.deepEqual(snap(.4,2,3,p=>p.x===1&&p.y===2),near);
assert.equal(snap(.1,2,3,p=>p.x===1).x,0);
assert(snap(-.55,0,2,p=>p.x>=0).x===0);
for(const l of levels){
 for(const [id,q] of l.solution.entries()){
  const state=l.solution.map((p,i)=>i===id?null:p);
  const ok=(p:typeof q)=>valid(l,state,id,p);
  const shape=rotate(l.parcels[id].cells,q.r);
  for(const [x,y] of shape)assert(ok(tapSpot(shape,x+q.x,y+q.y,q.r,ok)));
  assert(ok(snap(q.x-.56,q.y,q.r,ok)));
  assert.equal(blockedTrayPieces(l,state)[id],false);
  if(id===l.upright)assert(!ok({...q,r:1}));
 }
}
const l=levels[0],broken={version:2,index:0,completed:[false,true],bestStars:[0,3],state:[{x:-1,y:0,r:0},l.solution[1],null,null]};
const repaired=decodeProgress(JSON.stringify(broken))!;
assert(repaired.completed[1]);assert.equal(repaired.bestStars?.[1],3);
assert.deepEqual(repaired.state,[null,l.solution[1],null,null]);
const store=new Map<string,string>();
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>store.set(k,v)}});
writeProgress(repaired);store.set(saveKey,'{');
assert.equal(readProgress()?.bestStars?.[1],3);
const day=dayNumber(),index=difficultyOrder[specialIndex('Daily',day,0,levels.length)],board=levels[index],state=board.solution.map((p,id)=>id?null:p);
const saved={...session(board,{history:Array(30).fill(state)}),state,day,index,done:false,attempt:{...emptyAttempt(),hints:1}};
saveDaily(saved);assert.equal(readDaily()?.history.length,24);store.set(dailyKey,'{');
assert.equal(readDaily()?.attempt.hints,1);assert.equal(readDaily(day+1),null);
let cfg:AdBreakConfig|undefined,paid=0;
const ads=new GameAds({mode:'google',host:{adBreak:c=>{cfg=c;}}});
for(let n=1;n<=10;n++)assert(!ads.shouldShowNext({firstClear:true,allComplete:false,completedCount:n}));
ads.showRewarded(()=>paid++);cfg?.adViewed?.();cfg?.adViewed?.();cfg?.adBreakDone?.();assert.equal(paid,1);
ads.showRewarded(()=>paid++);cfg?.adDismissed?.();cfg?.adBreakDone?.();assert.equal(paid,1);
console.log('PASS smart snap, rotated tap coverage and legal gaps across 1000 boards, repair, fallback, date rollover, bounded undo, early ads and duplicate callbacks');
