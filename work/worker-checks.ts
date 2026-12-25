import assert from 'node:assert/strict';
import {levels} from '../src/engine';
import {readFileSync} from 'node:fs';
import {getPlatformProxy} from 'wrangler';
import handler from '../server/worker';
const {env,dispose}=await getPlatformProxy<Parameters<typeof handler.fetch>[1]>({persist:false});
try{
 for(const sql of readFileSync('server/migrations/0001_league.sql','utf8').split(';')){
  if(sql.trim())await env.DB.prepare(sql).run();
 }
 const run=(level:number)=>({level,moves:levels[level].solution.map((p,id)=>[id,p])});
 const call=async(path:string,input={},token='',expected=200)=>{
  const res=await handler.fetch(new Request('http://localhost/'+path,{method:'POST',headers:{'content-length':String(Buffer.byteLength(JSON.stringify(input))),authorization:'Bearer '+token},body:JSON.stringify(input)}),env);
  assert.equal(res.status,expected,path);return res.ok?res.json():null;
 };
 const a=(await call('join',{team:1})).token,b=(await call('join',{team:2})).token;
 await call('board',{scope:0},'',401);
 await call('submit',{run:{level:0,moves:[[0,{x:-1,y:0,r:0}]]}},a,400);
 for(const who of [a,b,a])await call('submit',{run:run(0)},who);
 assert.equal((await call('board',{scope:0},a)).rows[1].rank,1);
 await call('submit',{run:run(1)},b);
 const global=await call('board',{scope:0,week:true},a);
 assert.equal(global.count,2);assert.equal(global.rows[0].stars,6);assert(global.rows[1].mine);assert.equal((await call('board',{scope:0,level:0},a)).best,4);
 assert.equal((await call('board',{scope:2},a)).count,2);
 assert.equal((await call('board',{scope:3},a)).count,1);
 const save=JSON.stringify({version:2,index:0,state:levels[0].solution,completed:[true]});
 await call('backup',{save},a);assert.equal((await call('restore',{},a)).backup,save);
 assert.equal((await call('restore',{},b)).backup,null);
 await call('leave',{},a);await call('restore',{},a,401);
 assert.equal((await call('board',{scope:0},b)).count,1);
 await call('leave',{},b);
 console.log('Worker scores, scopes, ties, backup and erasure passed');
}finally{await dispose();}
