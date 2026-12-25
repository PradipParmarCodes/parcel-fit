import {dayNumber,driver,saveDriver,weekNumber} from './driver';
import {Game,levels,rotate,type Level,type Placement,type Cell} from './engine';

export const hubs=[
 [0,'🏠','Delivery shop'],[10,'🏪','Local depot'],[25,'🏬','City warehouse'],
 [50,'🏭','Logistics park'],[100,'✈️','Cargo airport'],[250,'🚀','Space station'],
 [500,'🌕','Lunar base'],[1000,'🌌','Galactic port']
] as const;
export const hubIndex=(count:number)=>hubs.filter(([n])=>n<=count).length-1;
export const milestones=[10,15,20,25,30,40,50,60,70,80,90,100];
export function contracts(count:number){
 return [...milestones,...Array.from({length:90},(_,i)=>110+i*10)].filter(n=>n<=count);
}
const titles=['Fragile freight','Cold chain','Moving barrier','Time trial','Key delivery','Twin trucks','Magnetic freight','Priority cargo','Mystery load','Ice express','Double shift','Grand tour'];
export function kind(n:number){return n<=100?milestones.indexOf(n):n%100===0?11:n%50===0?10:(n/10)%10;}
export const title=(n:number)=>titles[kind(n)];
export const rounds=(n:number)=>[5,10,11].includes(kind(n))?2:1;
export const won=(n:number)=>!!driver.best['bonus/'+n];
export const timed=(n:number)=>[3,9].includes(kind(n));
export const prize=(n:number)=>n%100===0?30:n%50===0?15:8;
export function bonusGame(n:number,step:number){
 let index=(n*17+step*31)%Math.min(n+8,levels.length);
 if(kind(n)===6)while(levels[index].blocked.length)index--;
 const puzzle=structuredClone(levels[index]);
 const k=kind(n);
 puzzle.upright=undefined;puzzle.chilled=undefined;
 if([0,10,11].includes(k)){
  puzzle.upright=0;
  puzzle.parcels[0].cells=rotate(puzzle.parcels[0].cells,puzzle.solution[0].r);
  puzzle.solution[0].r=0;
 }
 if([1,9,11].includes(k)){
  const p=puzzle.solution[1],cell=rotate(puzzle.parcels[1].cells,p.r)[0];
  puzzle.chilled={id:1,x:p.x+cell[0],y:p.y+cell[1]};
 }
 class Bonus extends Game{get level(){return puzzle;}}
 const game=new Bonus();game.index=index;return game;
}
export function barrier(n:number,level:Level,state:Placement[]):Cell|null{
 const k=kind(n);
 if(k!==2&&k!==4)return null;
 const empty=state.flatMap((p,i)=>p?[]:[i]);
 if(empty.length<2||k===4&&state[0])return null;
 const occupied=new Set<string>();
 state.forEach((p,i)=>{if(p)for(const [x,y] of rotate(level.parcels[i].cells,p.r))occupied.add([x+p.x,y+p.y].join());});
 for(const i of empty.reverse()){
  if(i===0)continue;
  const p=level.solution[i],shape=rotate(level.parcels[i].cells,p.r);
  for(let j=0;j<shape.length;j++){
   const [x,y]=shape[(j+state.length-empty.length)%shape.length];
   const cell:Cell=[x+p.x,y+p.y];
   if(!occupied.has(cell.join()))return cell;
  }
 }
 return null;
}
export function restriction(n:number,game:Game,id:number,p:NonNullable<Placement>){
 const k=kind(n);
 if(k===7&&id!==0&&!game.state[0])return 'Load the priority parcel first.';
 const block=barrier(n,game.level,game.state);
 const shape=rotate(game.level.parcels[id].cells,p.r);
 if(block&&shape.some(([x,y])=>x+p.x===block[0]&&y+p.y===block[1]))return k===4?'Load the key parcel to open this space.':'The barrier shifts after you load another parcel.';
 if(k===6&&game.state.some((q,i)=>q&&i!==id)){
  const adjacent=game.state.some((q,i)=>q&&i!==id&&rotate(game.level.parcels[i].cells,q.r).some(([a,b])=>shape.some(([x,y])=>Math.abs(x+p.x-a-q.x)+Math.abs(y+p.y-b-q.y)===1)));
  if(!adjacent)return 'Touch a loaded parcel along an edge.';
 }
 return '';
}
export const instructions=['Keep ↑ upright','Match ❄ to the blue tile','The barrier moves after each load','Pack in 60 seconds for a bonus','Load 🔑 to unlock the marked tile','Complete both trucks','Touch a packed box along an edge','Load ⚡ first','Select a mystery parcel to reveal it','Match ❄ within 60 seconds','Two trucks · keep ↑ upright','Two trucks · keep ↑ upright and match ❄'];
export function missionData(day=dayNumber()){
 const value=(key:string)=>driver.best['mission/'+day+'/'+key]||0;
 return [['Complete 3 levels',value('levels'),3],['Earn 6 stars',value('stars'),6],['Make a perfect delivery',value('perfect'),1]] as const;
}
export const calendar=[2,3,4,5,6,7,15];
export function checkIn(day=dayNumber()){
 const b=driver.best;
 if((b.loginDay??-Infinity)>=day)return 0;
 const index=b.loginDay===day-1?((b.loginSlot||0)+1)%7:0;
 b.loginDay=day;b.loginSlot=index;driver.coins+=calendar[index];saveDriver();return calendar[index];
}
export function deliveryRewards(count:number,stars:number,day=dayNumber()){
 const b=driver.best,events:string[]=[];
 let coins=0;
 if(count%5===0){
  const amount=count%100===0?50:count%15===0?5+Math.floor(Math.random()*11):5;
  coins+=amount;events.push(count%100===0?'🏆 Century chest':count%15===0?'🎁 Mystery chest':'📦 Coin chest');
 }
 if(count%25===0)events.push('New cap unlocked');
 if(hubIndex(count)!==hubIndex(count-1))events.push(hubs[hubIndex(count)][2]+' opened');
 b.combo=stars===3?(b.combo||0)+1:0;
 if(b.combo>1){events.push('Perfect ×'+b.combo);coins+=Math.min(3,b.combo-1);}
 const before=missionData(day);
 for(const [name,v] of [['levels',1],['stars',stars],['perfect',Number(stars===3)]] as const){
  const key='mission/'+day+'/'+name;b[key]=(b[key]||0)+v;
 }
 missionData(day).forEach(([,v,target],i)=>{if(v>=target&&before[i][1]<target){coins+=5;events.push('Mission complete');}});
 const week='weekly/'+weekNumber(day);
 b[week]=(b[week]||0)+1;
 if(b[week]===10){coins+=20;events.push('Weekly goal reached');}
 driver.coins+=coins;
 return {coins,events};
}

export function festival(day=dayNumber()){
 const date=new Date(day*86400000),month=date.getUTCMonth();
 const season=Math.floor(((month+1)%12)/3);
 return {
  name:['Snowflake Express','Blossom Run','Sunset Rally','Harvest Haul'][season],
  color:['#266fba','#b74273','#d95423','#9c501c'][season],
  trim:['#c2f3ff','#ffcede','#ffdf79','#ffb960'][season],
  symbol:['❄','🌸','☀','🍂'][season],
  key:'festival/'+date.getUTCFullYear()+'/'+month,
  base:[3,4,7,8][season],
  seed:date.getUTCFullYear()*12+month
 };
}
