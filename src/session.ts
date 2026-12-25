import {levels,valid,type Placement,type Level} from './engine';
import {normalizeAttempt,type AttemptStats} from './stars';
import {dayNumber,specialIndex} from './driver';
import {difficultyOrder} from './difficulty';
import type {Move} from './competition';

export const dailyKey='parcel-fit-daily-v1';
export const undoLimit=24;
export type Session={turns?:({id:number;r:number}|null)[];history:Placement[][];selected:number;rotation:number;bonusHints:number;rewardedHintUsed:boolean;trace:Move[]};
export type Daily=Session&{day:number;index:number;state:Placement[];attempt:AttemptStats;done:boolean};
export function recoverCells(level:Level,raw:unknown){
 const state:Placement[]=level.parcels.map(()=>null);
 if(Array.isArray(raw))state.forEach((_,id)=>{
  const p=raw[id];
  if(p&&valid(level,state,id,p))state[id]={x:p.x,y:p.y,r:p.r};
 });
 return state;
}
export function session(l:Level,data?:Partial<Session>):Session{
 const history:Placement[][]=[],turns:Session['turns']=[];
 const savedTurns=Array.isArray(data?.turns)?data.turns.slice(-undoLimit):[];
 let i=0;
 if(Array.isArray(data?.history))for(const raw of data.history.slice(-undoLimit)){
  const turn=savedTurns[i++];
  const clean=recoverCells(l,raw);
  if(!clean.every(Boolean)&&JSON.stringify(clean)===JSON.stringify(raw)){
   history.push(clean);
   turns.push(turn&&Number.isInteger(turn.id)&&l.parcels[turn.id]&&[0,1,2,3].includes(turn.r)?turn:null);
  }
 }
 const trace:Move[]=[];
 if(Array.isArray(data?.trace)&&data.trace.length<=200){
  const scratch:Placement[]=l.parcels.map(()=>null);
  for(const m of data.trace){
   if(!Array.isArray(m)||!Number.isInteger(m[0])||!l.parcels[m[0]]||(m[1]!==null&&!valid(l,scratch,m[0],m[1]))){trace.length=0;break;}
   scratch[m[0]]=m[1];trace.push(m);
  }
 }
 return {history,turns,trace,selected:Number.isInteger(data?.selected)&&l.parcels[data!.selected!] ?data!.selected!:-1,
 rotation:[0,1,2,3].includes(data?.rotation!)?data!.rotation!:0,bonusHints:data?.bonusHints===1?1:0,rewardedHintUsed:data?.rewardedHintUsed===true};
}
export function readDaily(day=dayNumber()):Daily|null{
 const index=difficultyOrder[specialIndex('Daily',day,0,levels.length)],level=levels[index];
 for(const key of [dailyKey,dailyKey+'.previous']){
  try{
   const data=JSON.parse(localStorage.getItem(key)??'null');
   if(data?.version!==1||data.day!==day||data.index!==index)continue;
   const state=recoverCells(level,data.state);
   const done=data.done===true&&state.every(Boolean);
   if(!done&&state.every(Boolean))state[state.length-1]=null;
   return {...session(level,data),state,day,index,done,attempt:normalizeAttempt(data.attempt)};
  }catch{}
 }
 return null;
}
export function saveDaily(data:Daily){
 try{
  const value=JSON.stringify({version:1,...data});
  if(localStorage.getItem(dailyKey)!==value){
   localStorage.setItem(dailyKey,value);
   localStorage.setItem(dailyKey+'.previous',value);
  }
 }catch{}
}
