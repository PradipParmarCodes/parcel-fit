import {teams,verify} from '../src/competition';
import {decodeProgress} from '../src/progress';

type Limit={limit(input:{key:string}):Promise<{success:boolean}>};
type Env={DB:D1Database;JOINS:Limit;REQUESTS:Limit;GAME_ORIGIN?:string};
const digest=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('');
export default {
 async fetch(req:Request,env:Env){
  const origin=req.headers.get('Origin'),path=new URL(req.url).pathname;
  const headers=new Headers({'Cache-Control':'no-store','Vary':'Origin'});
  if(origin){
   if(!['https://localhost','http://localhost','http://127.0.0.1:5184','http://127.0.0.1:5185',env.GAME_ORIGIN].includes(origin))return new Response(null,{status:403});
   headers.set('Access-Control-Allow-Origin',origin);
   headers.set('Access-Control-Allow-Headers','Authorization, Content-Type');
   headers.set('Access-Control-Allow-Methods','POST, OPTIONS');
  }
  const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(path==='/health'&&req.method==='GET')return reply({ok:true});
  if(req.method!=='POST')return reply({},405);
  const key=req.headers.get('CF-Connecting-IP')||'local';
  if(!(await (path==='/join'?env.JOINS:env.REQUESTS).limit({key})).success)return reply({},429);
  const limit=path==='/backup'?500000:20000;
  const length=Number(req.headers.get('Content-Length'));
  if(!length||length>limit)return reply({},413);
  const input=await req.json<any>().catch(()=>null);
  if(!input||typeof input!=='object')return reply({},400);
  const db=env.DB,sql=(query:string,...values:unknown[])=>db.prepare(query).bind(...values);
  if(path==='/join'){
   const team=input.team;
   if(!Number.isInteger(team)||!teams[team])return reply({},400);
   const token=crypto.randomUUID();
   await sql('INSERT INTO drivers(credential,team,country,region,city) VALUES(?,?,?,?,?)',await digest(token),team,...teams[team]).run();
   return reply({token});
  }
  const token=req.headers.get('Authorization')?.match(/^Bearer ([\da-f-]{36})$/i)?.[1];
  if(!token)return reply({},401);
  const user=await sql('SELECT id,team,country,region,city FROM drivers WHERE credential=?',await digest(token)).first();
  if(!user)return reply({},401);
  const id=user.id,week=Math.floor((Date.now()/86400000+3)/7);
  if(path==='/leave'){
   await sql('DELETE FROM drivers WHERE id=?',id).run();return reply({ok:true});
  }
  if(path==='/backup'){
   if(typeof input.save!=='string'||!decodeProgress(input.save))return reply({},400);
   await sql('UPDATE drivers SET backup=? WHERE id=?',input.save,id).run();return reply({ok:true});
  }
  if(path==='/restore')return reply(await sql('SELECT backup FROM drivers WHERE id=?',id).first());
  if(path==='/submit'){
   const score=input.run&&verify(input.run);
   if(!score)return reply({},400);
   await db.batch([0,week].map(period=>sql('INSERT INTO scores VALUES(?,?,?,?,?) ON CONFLICT(driver,level,week) DO UPDATE SET stars=max(stars,excluded.stars),steps=min(steps,excluded.steps)',id,input.run.level,period,score.stars,score.steps)));
   return reply(score);
  }
  const scope=input.scope,period=input.week?week:0;
  if(path!=='/board'||!Number.isInteger(scope)||scope<0||scope>3)return reply({},400);
  if(Number.isInteger(input.level))return reply(await sql('SELECT min(steps) best FROM scores WHERE level=? AND week=?',input.level,period).first());
  const fields=['country','region','city'].slice(0,scope);
  const where=scope?' AND team<>0 AND '+fields.map(f=>f+'=?').join(' AND '):'';
  const {results}=await sql(`WITH totals AS (
   SELECT driver,sum(stars) stars,count(*) clears FROM scores JOIN drivers ON drivers.id=driver
   WHERE week=?${where} GROUP BY driver
  ), ranked AS (
   SELECT *,rank() OVER(ORDER BY stars DESC,clears DESC) place,count(*) OVER() total,
   row_number() OVER(ORDER BY stars DESC,clears DESC,driver) pos FROM totals
  ) SELECT * FROM ranked WHERE pos<=25 OR driver=? ORDER BY pos`,period,...fields.map(f=>user[f]),id).all();
  const cities=await sql(`SELECT city name,round(sum(stars)*1.0/count(distinct driver),1) average
   FROM scores JOIN drivers ON drivers.id=driver WHERE week=? AND team<>0
   GROUP BY team HAVING count(distinct driver)>=5 ORDER BY average DESC LIMIT 10`,period).all();
  return reply({team:user.team,count:results[0]?.total??0,teams:cities.results,
   rows:results.map(r=>({name:'Driver '+r.driver,mine:r.driver===id,rank:r.place,stars:r.stars,clears:r.clears}))});
 }
};
