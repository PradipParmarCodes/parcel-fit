import {fleet,automaticTruck} from './fleet';
const key='parcel-fit-driver-v1';
export const modes=['Daily','Sprint','Fewest moves','Zen','Endless','Master','Weekend cup','Festival'] as const;
export type Mode=typeof modes[number]|'Dispatch';
export const avatars=['🦊','🐼','🐰','🐯','🐧','🐻','🦁','🐸'];
export const names=['Swift Fox','Bamboo Ace','Lucky Hopper','Turbo Tail','Frost Rider','Honey Bear','Sun King','Sprout'];
export const badges=['Standard','Sunshine','Lagoon','Cherry','Midnight'];
export const paints=['','#b4741a','#18747b','#b83d54','#454279'];
export function dayNumber(date=new Date()){return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);}
export function weekend(day:number){return (day+4)%7===0||(day+4)%7===6;}
export function weekNumber(day:number){return Math.floor((day+3)/7);}
type Driver={haptics:boolean;equipped:number;avatar:number;days:number[];coins:number;paint:number;owned:number[];best:Record<string,number>;mastery:number[];review:boolean;contrast:boolean;language:number};
function readDriver():Driver{
 const defaults:Driver={haptics:false,equipped:-1,avatar:0,days:[],coins:0,paint:0,owned:[0],best:{},mastery:[],review:false,contrast:false,language:0};
 for(const storageKey of [key,key+'.previous'])try{
  const v=JSON.parse(localStorage.getItem(storageKey)??'null');
  if(!v||typeof v!=='object'||Array.isArray(v))continue;
  const result={...defaults};
  for(const field of ['review','contrast','haptics'] as const)result[field]=v[field]===true;
  for(const field of ['avatar','coins','paint','language','equipped'] as const)if(Number.isSafeInteger(v[field])&&v[field]>=0)result[field]=v[field];
  if(!avatars[result.avatar])result.avatar=0;
  if(result.language>2)result.language=0;
  if(!fleet[result.equipped])result.equipped=-1;
  if(Array.isArray(v.days))result.days=[...new Set<number>(v.days.filter(Number.isSafeInteger))];
  if(Array.isArray(v.owned))result.owned=[...new Set([0,...v.owned.filter((n:number)=>Number.isInteger(n)&&paints[n])])];
  if(!result.owned.includes(result.paint))result.paint=0;
  if(Array.isArray(v.mastery))result.mastery=v.mastery.map((n:number)=>Number.isSafeInteger(n)&&n>=0?n:0);
  if(v.best&&typeof v.best==='object')result.best=Object.fromEntries(Object.entries(v.best).filter(([,n])=>Number.isSafeInteger(n))) as Record<string,number>;
  return result;
 }catch{}
 return defaults;
}
export const driver=readDriver();
export function saveDriver(){try{const raw=JSON.stringify(driver);localStorage.setItem(key,raw);localStorage.setItem(key+'.previous',raw);}catch{}}
export function equipped(count:number){
 const selected=fleet[driver.equipped];
 return selected&&count>=selected.at?selected:fleet[automaticTruck(count)];
}
export function streak(today=dayNumber()){
 const days=new Set(driver.days);
 let day=days.has(today)?today:today-1,n=0;
 while(days.has(day--))n++;
 return n;
}
export function recordDaily(day:number){
 if(driver.days.includes(day))return 0;
 driver.days.push(day);
 const reward=driver.days.filter(d=>weekNumber(d)===weekNumber(day)).length===5?25:5;
 driver.coins+=reward;return reward;
}
export function recordBest(key:string,score:number){
 const before=driver.best[key];
 if(before===undefined||score<before)driver.best[key]=score;
 return before;
}
export function specialIndex(mode:Exclude<Mode,'Dispatch'>,day:number,step:number,count:number){
 const seed=mode==='Weekend cup'?weekNumber(day):day;
 const slot=(seed*137+step*73+modes.indexOf(mode)*47)%count;
 return mode==='Master'?count-1-slot%100:slot;
}
