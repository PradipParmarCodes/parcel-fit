import {avatars,driver} from './driver';
// Offline practice only. No network, analytics, or ad activity.
const drivers: readonly [string,string,string][] = [
 ['🐢','Slow Sammy','Classic Truck'],['🐌','Scout','Mini Van'],
 ['🐰','Clover','Farm Truck'],['🦆','Puddles','Ice Truck'],
 ['🐼','Packing Panda','Mini Van'],['🐨','Kip','Classic Truck'],
 ['🦉','Maple','Book Van'],['🐵','Mango','Food Truck'],
 ['🦊','Clever Fox','Fire Truck'],['🐸','Sprout','Farm Truck'],
 ['🐶','Dash','Rescue Van'],['🐻','Bruno','Heavy Truck'],
 ['🐯','Turbo Tiger','Racing Truck'],['🐧','Frost','Ice Truck'],
 ['🦝','Bandit','Pirate Truck'],['🐺','Luna','Space Truck'],
 ['🦁','King Leo','Golden Truck'],['🐲','Ember','Fire Truck'],
 ['🦅','Jet','Racing Truck'],['🦄','Nova','Magic Truck'],
];
const tiers=['Rookie','Scout','Courier','Expert','Master'];
const storageKey='parcel-fit-practice-week-v1';
type Scores=Record<string,number>;
type Week={start:number;scores:Scores};
let current:Week|undefined;

function weekAt(date:Date):Week{
 const start=new Date(date);
 start.setHours(0,0,0,0);
 start.setDate(start.getDate()-(start.getDay()+6)%7);
 const key=start.getTime();
 if(current?.start===key)return current;
 const scores:Scores={};
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey)??'null');
  if(saved?.start===key&&saved.scores){
   for(const [id,stars] of Object.entries(saved.scores)){
    if(/^\d+$/.test(id)&&typeof stars==='number'&&Number.isInteger(stars)&&stars>0&&stars<=3)scores[id]=stars;
   }
  }
 }catch{/* Keep the league playable when browser storage is unavailable. */}
 return current={start:key,scores};
}

export function recordDelivery(index:number,stars:number){
 const week=weekAt(new Date());
 if((week.scores[index]??0)>=stars)return;
 week.scores[index]=stars;
 try{localStorage.setItem(storageKey,JSON.stringify(week));}catch{/* Session scores still work. */}
}

export function standings(levelCount:number,date=new Date()){
 const week=weekAt(date);
 const earned=Object.values(week.scores);
 const score=earned.reduce((sum,n)=>sum+n,0);
 const elapsedHours=Math.floor((date.getTime()-week.start)/3600000);
 const rows=drivers.map(([avatar,name,truck],id)=>{
  const tier=Math.floor(id/4);
  // Repeatable hourly schedules with occasional missed deliveries and imperfect runs.
  let seed=(Math.floor(week.start/86400000)*31+id*7919)>>>0;
  function random(){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   return seed/4294967296;
  }
  let levels=0,stars=0;
  for(let hour=0;hour<=elapsedHours&&levels<levelCount;hour++){
   if(random()>(1.5+tier*2+id%4*.4)/24)continue;
   levels++;
   stars+=1+Number(random()<.6+tier*.09)+Number(random()<.15+tier*.19);
  }
  return {avatar,name,detail:tiers[tier]+' · '+truck,levels,stars,player:false};
 });
 rows.push({avatar:avatars[driver.avatar],name:'You',detail:'Personal bests',levels:earned.length,stars:score,player:true});
 rows.sort((a,b)=>b.stars-a.stars||Number(b.player)-Number(a.player));
 let rank=1;
 return rows.map((row,i)=>{
  if(i&&rows[i-1].stars!==row.stars)rank=i+1;
  return {...row,rank};
 });
}

export function showLeague(dialog:HTMLDialogElement,levelCount:number){
 const rows=standings(levelCount);
 const player=rows.find(row=>row.player)!;
 const next=rows.filter(row=>row.stars>player.stars).at(-1);
 const target=dialog.querySelector<HTMLElement>('.league-goal')!;
 const needed=next?next.stars-player.stars+1:0;
 target.textContent=player.stars===0?'Finish a delivery to earn your first stars.':
  next&&next.stars<levelCount*3?('Earn '+needed+' more stars to pass '+next.name+'.'):
  player.rank===1?'You’re leading the league!':'Aim for a perfect week!';
 // Driver names and avatars come exclusively from the fixed roster above.
 dialog.querySelector('ol')!.innerHTML=rows.map(row=>
  '<li class="'+(row.player?'league-player':'')+'"><b>'+(row.stars?'#'+row.rank:'—')+'</b><span aria-hidden="true">'+row.avatar+
  '</span><div><strong>'+row.name+(row.player?'':' <small>AI</small>')+'</strong><small>'+row.detail+
  '</small></div><div><strong>'+row.stars+' ★</strong><small>'+row.levels+' levels</small></div></li>'
 ).join('');
 dialog.querySelector('.league-place')!.textContent=player.stars?'#'+player.rank+' · '+player.stars+' ★':'Unranked';
 dialog.showModal();
 dialog.scrollTop=0;
}
