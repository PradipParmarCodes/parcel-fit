import {levels,valid,type Placement} from './engine';

// Teams are chosen by the player. They are never derived from GPS, IP or device locale.
export const teams=[
 ['World','Independent','Independent'],
 ['India','Gujarat','Ahmedabad'],['India','Gujarat','Surat'],['India','Gujarat','Rajkot'],['India','Gujarat','Vadodara'],
 ['India','Maharashtra','Mumbai'],['India','Maharashtra','Pune'],['India','Delhi','New Delhi'],
 ['India','Karnataka','Bengaluru'],['India','Tamil Nadu','Chennai'],
 ['USA','California','San Francisco'],['USA','California','Los Angeles'],['USA','New York','New York'],
 ['UK','England','London'],['UK','England','Manchester'],['Australia','Victoria','Melbourne'],
 ['Australia','NSW','Sydney'],['Canada','Ontario','Toronto'],['Japan','Tokyo','Tokyo'],
];
export const regions=['World','Country','State','City'];
export const leagues=['Bronze','Silver','Gold','Platinum','Diamond','Master','Grandmaster'];
export const leagueFor=(stars:number)=>leagues[[0,5,15,30,60,90,150].filter(n=>stars>=n).length-1];
export type Move=[number,Placement];
export type Run={level:number;moves:Move[]};
export type Score={name:string;stars:number;clears:number;mine:boolean;rank:number};
export type Board={team?:number;rows:Score[];count:number;best:number|null;teams:{name:string;average:number}[]};
export function verify(run:Run){
 const {level,moves}=run;
 if(!Number.isInteger(level)||!levels[level]||!Array.isArray(moves)||moves.length>200)return null;
 const puzzle=levels[level],state:Placement[]=puzzle.parcels.map(()=>null);
 for(const entry of moves){
  if(!Array.isArray(entry)||entry.length!==2||state.every(Boolean))return null;
  const [id,p]=entry;
  if(!Number.isInteger(id)||id<0||id>=state.length)return null;
  if(p===null?!state[id]:!p||!valid(puzzle,state,id,p))return null;
  state[id]=p;
 }
 if(!state.every(Boolean))return null;
 const extra=moves.length-state.length;
 return {stars:extra===0?3:extra<=3?2:1,steps:moves.length};
}
