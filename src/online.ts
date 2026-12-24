import {leagueFor,regions,teams,type Board,type Run} from './competition';
import {saveKey,decodeProgress} from './progress';
declare const __LEAGUE_URL__:string;
const url=typeof __LEAGUE_URL__==='string'?__LEAGUE_URL__:'';
const accountKey='parcel-fit-league';
const pendingKey='parcel-fit-queue';
function get(key:string){try{return localStorage.getItem(key);}catch{return null;}}
let token=get(accountKey)??'';
let scope=0,week=false,busy=false;
export const configured=!!url;
export const joined=()=>configured&&!!token;
async function request(path:string,body:unknown){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),8000);
 try{
  const res=await fetch(url+'/'+path,{method:'POST',signal:ctrl.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)});
  if(!res.ok)throw Error('Request failed');
  return await res.json();
 }finally{clearTimeout(timeout);}
}
function pending():Run[]{
 try{return JSON.parse(get(pendingKey)??'[]');}catch{return [];}
}
export async function flush(){
 if(!joined()||busy)return;
 busy=true;
 try{
  while(pending().length&&token){
   const account=token;
   await request('submit',{run:pending()[0]});
   if(token!==account)return;
   localStorage.setItem(pendingKey,JSON.stringify(pending().slice(1)));
  }
 }catch{/* Keep offline results for the next connection. */}
 finally{busy=false;}
}
export function queue(run:Run){
 if(!joined())return;
 try{localStorage.setItem(pendingKey,JSON.stringify([...pending(),run]));void flush();}catch{}
}
export async function comparison(level:number){
 if(!joined())return null;
 await flush();
 return (await request('board',{level,scope:0}) as Board).best;
}
const escapeText=(s:string)=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export function installOnline(dialog:HTMLDialogElement){
 const body=dialog.querySelector<HTMLElement>('#online-body')!;
 const status=dialog.querySelector<HTMLElement>('#online-status')!;
 let generation=0;
 async function render(){
  const gen=++generation;
  status.textContent='';
  if(!joined()){
   body.innerHTML=`<p>Choose a team to represent. No GPS or real name is used. Other players can see your driver number, team rankings and results. Joining sends a random account ID and future unassisted campaign moves to the league server.</p>
    <label class="pref">Team <select id="team">${teams.map((t,i)=>`<option value="${i}">${i?t[2]+' · '+t[0]:'World only'}</option>`).join('')}</select></label>
    <button class="depot-row" data-task="join">Join player league</button>
    <button class="depot-row" data-task="recover">Use a private recovery code</button>`;
   return;
  }
  body.innerHTML='<p>Loading standings…</p>';
  await flush();
  const board:Board=await request('board',{scope,week});
  if(gen!==generation)return;
  const mine=board.rows.find(r=>r.mine);
  body.innerHTML=`<div class="swatches">${regions.map((s,i)=>`<button data-task="scope" data-id="${i}" aria-pressed="${i===scope}">${s}</button>`).join('')}</div>
    <button class="depot-row" data-task="period">${week?'This week':'All time'} · Switch period</button>
    <p>${mine?'You · #'+mine.rank+' of '+board.count+' · '+leagueFor(mine.stars):'Finish an unassisted campaign level from scratch to rank.'}</p>
    ${board.rows.map(r=>`<p class="rank-row"><strong>#${r.rank} ${r.mine?'You':escapeText(r.name)}</strong><span>${r.clears} levels · ${r.stars} ★</span></p>`).join('')||'No scores in this group yet.'}
    <p>One star for finishing, two within three extra placements, three for a perfect packing. Use no hints or undos. Rotations in the tray are free.</p>
    <h3>City cup · stars per driver</h3>
    ${board.teams.map(t=>`<p>${escapeText(t.name)} · ${t.average} ★</p>`).join('')||'Teams appear after five drivers score.'}
    <button class="depot-row" data-task="backup">Back up campaign progress</button>
    <button class="depot-row" data-task="code">Show private recovery code</button>
    <button class="depot-row" data-task="restore">Restore campaign backup</button>
    <button class="depot-row" data-task="leave">Delete online data</button>`;
 }
 const error=()=>{status.textContent='League unavailable. Check your connection or recovery code and try again.';};
 dialog.querySelector<HTMLButtonElement>('#online-close')!.onclick=()=>dialog.close();
 body.onclick=async e=>{
  const button=(e.target as HTMLElement).closest('button');
  if(!button)return;
  const task=button.dataset.task;
  button.disabled=true;
  try{
   if(task==='scope')scope=Number(button.dataset.id);
   if(task==='period')week=!week;
   if(task==='join'){
    const result=await request('join',{team:Number(body.querySelector<HTMLSelectElement>('#team')!.value)});
    localStorage.setItem(accountKey,result.token);token=result.token;
   }
   if(task==='recover'){
    const code=prompt('Enter your private recovery code')?.trim();
    if(!code)return;
    token=code;
    try{await request('board',{scope:0});localStorage.setItem(accountKey,code);}catch(e){token='';throw e;}
   }
   if(task==='leave'){
    if(!confirm('Delete all online results and your backup? Local progress stays on this device.'))return;
    await request('leave',{});localStorage.removeItem(accountKey);localStorage.removeItem(pendingKey);token='';scope=0;
   }
   if(task==='code'){prompt('Keep this private. Anyone with this code controls your league account.',token);return;}
   if(task==='backup'){
    if(!confirm('Upload and replace your campaign backup? This includes level progress, stars and puzzle layouts.'))return;
    await request('backup',{save:get(saveKey)});status.textContent='Campaign backed up.';return;
   }
   if(task==='restore'){
    const {backup}=await request('restore',{});
    if(!decodeProgress(backup)){status.textContent='No usable backup yet.';return;}
    if(confirm('Replace local campaign progress with your saved backup?')){
     localStorage.setItem(saveKey+'-before-restore',get(saveKey)??'');
     localStorage.setItem(saveKey,backup);location.reload();
    }
    return;
   }
   await render();
  }catch{error();}finally{button.disabled=false;}
 };
 return ()=>{dialog.showModal();void render().catch(error);};
}
