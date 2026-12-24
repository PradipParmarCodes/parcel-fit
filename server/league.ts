import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {teams,verify,type Run} from '../src/competition';
import {decodeProgress} from '../src/progress';

export function league(file:string){
 const db=new DatabaseSync(file);
 db.exec(`PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS drivers(id INTEGER PRIMARY KEY,token TEXT UNIQUE,team INTEGER,backup TEXT);
 CREATE TABLE IF NOT EXISTS scores(driver INTEGER REFERENCES drivers(id) ON DELETE CASCADE,level INTEGER,week INTEGER,stars INTEGER,steps INTEGER,PRIMARY KEY(driver,level,week));`);
 const server=createServer(async(req,res)=>{
  const origin=req.headers.origin;
  if(origin&&['https://localhost','http://localhost','http://127.0.0.1:5184','http://127.0.0.1:5185',process.env.GAME_ORIGIN].includes(origin)){
   res.setHeader('Access-Control-Allow-Origin',origin);
   res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');
   res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  }
  res.setHeader('Content-Type','application/json');
  res.setHeader('Cache-Control','no-store');
  if(req.method==='OPTIONS'){res.writeHead(204).end();return;}
  if(req.method!=='POST'){res.writeHead(405).end();return;}
  const send=(body:unknown)=>res.end(JSON.stringify(body));
  try{
   let raw='';
   for await(const chunk of req){raw+=chunk;if(raw.length>350000)throw Error();}
   const input=JSON.parse(raw);
   if(req.url==='/join'){
    const team=input.team;
    if(!Number.isInteger(team)||!teams[team])throw Error();
    const token=randomUUID();
    db.prepare('INSERT INTO drivers(token,team) VALUES(?,?)').run(token,team);
    send({token});return;
   }
   const token=req.headers.authorization?.replace(/^Bearer /,'')??'';
   const user=db.prepare('SELECT id,team FROM drivers WHERE token=?').get(token);
   if(!user){res.writeHead(401).end();return;}
   const id=Number(user.id),team=Number(user.team);
   const week=Math.floor((Date.now()/86400000+3)/7);
   if(req.url==='/leave'){
    db.prepare('DELETE FROM drivers WHERE id=?').run(id);send({ok:true});return;
   }
   if(req.url==='/backup'){
    if(typeof input.save!=='string'||!decodeProgress(input.save))throw Error();
    db.prepare('UPDATE drivers SET backup=? WHERE id=?').run(input.save,id);send({ok:true});return;
   }
   if(req.url==='/restore'){send(db.prepare('SELECT backup FROM drivers WHERE id=?').get(id));return;}
   if(req.url==='/submit'){
    const run:Run=input.run;
    const result=verify(run);
    if(!result)throw Error();
    const save=db.prepare(`INSERT INTO scores VALUES(?,?,?,?,?) ON CONFLICT(driver,level,week)
     DO UPDATE SET stars=max(stars,excluded.stars),steps=min(steps,excluded.steps)`);
    for(const period of [0,week])save.run(id,run.level,period,result.stars,result.steps);
    send(result);return;
   }
   if(req.url!=='/board')throw Error();
   const scope=Number(input.scope),period=input.week?week:0;
   if(!Number.isInteger(scope)||scope<0||scope>3)throw Error();
   const matches=(t:number)=>scope===0||team!==0&&teams[t].slice(0,scope).join('/')===teams[team].slice(0,scope).join('/');
   const all=db.prepare(`SELECT drivers.id id,team,sum(stars) stars,count(*) clears FROM scores
     JOIN drivers ON drivers.id=scores.driver WHERE week=? GROUP BY drivers.id ORDER BY stars DESC,clears DESC,id`).all(period);
   const totals=teams.map(()=>({people:0,stars:0}));
   const rows:{name:string;stars:number;clears:number;mine:boolean;rank:number}[]=[];
   for(const item of all){
    const t=Number(item.team),stars=Number(item.stars),clears=Number(item.clears);
    totals[t].people++;totals[t].stars+=stars;
    if(!matches(t))continue;
    const last=rows.at(-1);
    rows.push({name:'Driver '+item.id,stars,clears,mine:item.id===id,rank:last&&last.stars===stars&&last.clears===clears?last.rank:rows.length+1});
   }
   const best=Number.isInteger(input.level)?db.prepare('SELECT min(steps) best FROM scores WHERE level=? AND week=?').get(input.level,period)?.best:null;
   const cities=totals.flatMap((v,i)=>i&&v.people>=5?[{name:teams[i][2],average:Math.round(v.stars/v.people*10)/10}]:[]).sort((a,b)=>b.average-a.average);
   send({count:rows.length,rows:rows.filter((r,i)=>i<25||r.mine),best,teams:cities});
  }catch{res.writeHead(400).end();}
 });
 server.on('close',()=>db.close());
 return server;
}
