import {levels,rotate,type Placement} from './engine';
import {verify,type Run} from './competition';
const key='parcel-fit-replay';
export function rememberReplay(run:Run){
 if(!verify(run))return;
 try{localStorage.setItem(key,JSON.stringify(run));}catch{}
}
export function lastReplay():Run|null{
 try{
  const run=JSON.parse(localStorage.getItem(key)??'null');
  if(run&&verify(run))return run;
 }catch{}
 return null;
}
export function renderReplay(run:Run,step:number){
 const {w,h,parcels,blocked}=levels[run.level];
 const state:Placement[]=parcels.map(()=>null);
 for(const [id,p] of run.moves.slice(0,step))state[id]=p;
 const tiles=Array(w*h).fill('');
 for(const [x,y] of blocked)tiles[y*w+x]='×';
 state.forEach((p,id)=>{
  if(p)for(const [x,y] of rotate(parcels[id].cells,p.r))tiles[(y+p.y)*w+x+p.x]=String.fromCharCode(65+id);
 });
 const colors=['#74b6a4','#ecb868','#a6bede','#eca999','#b8cd83','#ccb8df'];
 return '<div class="replay-board" style="grid-template-columns:repeat('+w+',1fr)">'+tiles.map(tile=>{
  const color=tile==='×'?'#aeb8b1':tile?colors[tile.charCodeAt(0)-65]:'#fff7e6';
  return '<span style="background:'+color+'">'+tile+'</span>';
 }).join('')+'</div>';
}
