import {fleet,automaticTruck} from './fleet';
const key='parcel-fit-driver-v1';
export const modes=['Daily','Sprint','Fewest moves','Zen','Endless','Master','Weekend cup'] as const;
export type Mode=typeof modes[number];
export const avatars=['🦊','🐼','🐰','🐯','🐧','🐻','🦁','🐸'];
export const names=['Swift Fox','Bamboo Ace','Lucky Hopper','Turbo Tail','Frost Rider','Honey Bear','Sun King','Sprout'];
export const badges=['Standard','Sunshine','Lagoon','Cherry','Midnight'];
export const paints=['','#b4741a','#18747b','#b83d54','#454279'];
export function dayNumber(date=new Date()){return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);}
export function weekend(day:number){return (day+4)%7===0||(day+4)%7===6;}
export function weekNumber(day:number){return Math.floor((day+3)/7);}
type Driver={equipped:number;avatar:number;days:number[];coins:number;paint:number;owned:number[];best:Record<string,number>;mastery:number[];review:boolean;contrast:boolean;language:number};
function readDriver():Driver{
 const defaults:Driver={equipped:-1,avatar:0,days:[],coins:0,paint:0,owned:[0],best:{},mastery:[],review:false,contrast:false,language:0};
 try{
  const v=JSON.parse(localStorage.getItem(key)??'null');
  if(v&&Array.isArray(v.days)&&Array.isArray(v.owned)&&Array.isArray(v.mastery)&&v.best&&Number.isInteger(v.coins)&&v.coins>=0)return {...defaults,...v,avatar:Number.isInteger(v.avatar)&&avatars[v.avatar]?v.avatar:0};
 }catch{}
 return defaults;
}
export const driver=readDriver();
export function saveDriver(){try{localStorage.setItem(key,JSON.stringify(driver));}catch{}}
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
export function specialIndex(mode:Mode,day:number,step:number,count:number){
 const seed=mode==='Weekend cup'?weekNumber(day):day;
 const slot=(seed*137+step*73+modes.indexOf(mode)*47)%count;
 return mode==='Master'?count-1-slot%100:slot;
}
