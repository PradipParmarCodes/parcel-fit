import {leagueFor,regions,teams,type Board,type Run} from './competition';
import {saveKey,decodeProgress} from './progress';
declare const __LEAGUE_URL__:string;
const url=typeof __LEAGUE_URL__==='string'?__LEAGUE_URL__:'';
const accountKey='parcel-fit-league';
const pendingKey='parcel-fit-queue';
function get(key:string){try{return localStorage.getItem(key);}catch{return null;}}
let token=get(accountKey)??'';
let scope=0,week=false,upload:Promise<void>|undefined;
export const configured=!!url;
export const joined=()=>configured&&!!token;
async function request(path:string,body:unknown){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),8000);
 try{
  const res=await fetch(url+'/'+path,{method:'POST',signal:ctrl.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)});
  if(!res.ok)throw new Error(String(res.status));
  return await res.json();
 }finally{clearTimeout(timeout);}
}
function pending():Run[]{
 try{return JSON.parse(get(pendingKey)??'[]');}catch{return [];}
}
export function flush(){
 if(!joined())return Promise.resolve();
 if(!upload)upload=sendQueue().finally(()=>{upload=undefined;});
 return upload;
}
async function sendQueue(){
 try{
  while(pending().length&&token){
   const account=token;
   try{await request('submit',{run:pending()[0]});}
   catch(error){if(!(error instanceof Error)||error.message!=='400')throw error;}
   if(token!==account)return;
   localStorage.setItem(pendingKey,JSON.stringify(pending().slice(1)));
  }
 }catch{/* Keep offline results for the next connection. */}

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
   body.innerHTML=`<div class="league-banner"><span>🏆</span><strong>Race real drivers</strong>Weekly and all-time rankings</div>
    <p>Pick a team or play worldwide. No sign-in or GPS needed.</p>
    <label class="team-choice">Your team<select id="team">${teams.map((t,i)=>`<option value="${i}">${i?t[2]+' · '+t[0]:'World only'}</option>`).join('')}</select></label>
    <p class="league-note">Joining creates a private device code. Your driver number and scores appear in public rankings. We send your team and future clean campaign moves to check your results. Leave anytime to delete your data.</p>
    <button class="league-join" data-task="join">Join the league</button>
    <button class="depot-row" data-task="recover">Restore a driver with a private code</button>`;
   return;
  }
  body.innerHTML='<p>Loading standings…</p>';
  await flush();
  const board:Board=await request('board',{scope,week});
  if(gen!==generation)return;
  const mine=board.rows.find(r=>r.mine);
  const region=teams[board.team??0];
  const group=scope&&region?region[scope-1]:'World';
  body.innerHTML=`<div class="league-banner"><span>🏆</span>
   <strong>${mine?'#'+mine.rank+' · '+leagueFor(mine.stars):'Ready to race?'}</strong>
   ${mine?mine.stars+' stars · '+mine.clears+' levels':'Finish a clean campaign level to rank'}</div>
   <div class="league-tabs">${['All time','This week'].map((s,i)=>`<button data-task="period" data-id="${i}" aria-pressed="${week===!!i}">${s}</button>`).join('')}</div>
   <div class="league-tabs">${regions.map((s,i)=>`<button data-task="scope" data-id="${i}" ${i&&board.team===0?'disabled':''} aria-pressed="${i===scope}">${s}</button>`).join('')}</div>
   <div class="league-tally"><b>${escapeText(group)} · ${board.count} ranked</b><button data-task="refresh">↻ Refresh</button></div>
   ${pending().length?'<p>Some scores are waiting to sync.</p>':''}
   ${board.rows.length?`<div class="leaders"><div><span>Rank</span><span>Driver</span><span>Levels</span><span>Stars</span></div>
   ${board.rows.map(r=>`<div class="rank-row ${r.mine?'my-score':''}"><b>${['','🥇','🥈','🥉'][r.rank]||'#'+r.rank}</b><strong>${r.mine?'You':escapeText(r.name)}</strong><span>${r.clears}</span><b>${r.stars} ★</b></div>`).join('')}</div>`:'<p class="empty-league">🏁 Be the first to score here!</p>'}
   <p class="league-note">Start with an empty truck. Avoid hints, restarts, invalid drops and undo. A perfect run earns 3 stars. Each level counts once per period. Weeks start Monday UTC.</p>
   ${board.teams.length?'<h3>City cup · stars per driver</h3>'+board.teams.map(t=>`<p>${escapeText(t.name)} · ${t.average} ★</p>`).join(''):''}
   <details><summary>Driver code, backup and account</summary>
    <button class="depot-row" data-task="backup">Back up campaign progress</button>
    <button class="depot-row" data-task="code">Show private recovery code</button>
    <button class="depot-row" data-task="restore">Restore campaign backup</button>
    <button class="depot-row" data-task="leave">Delete online data</button></details>`;
 }
 const error=()=>{if(!body.querySelector('button'))body.innerHTML='<button class="depot-row" data-task="refresh">Try again</button><button class="depot-row" data-task="recover">Use a recovery code</button>';status.textContent='League unavailable. Check your connection or recovery code and try again.';};
 dialog.querySelector<HTMLButtonElement>('#online-close')!.onclick=()=>dialog.close();
 body.onclick=async e=>{
  const button=(e.target as HTMLElement).closest('button');
  if(!button)return;
  const task=button.dataset.task;
  button.disabled=true;
  try{
   if(task==='scope')scope=Number(button.dataset.id);
   if(task==='period')week=button.dataset.id==='1';
   if(task==='join'){
    const result=await request('join',{team:Number(body.querySelector<HTMLSelectElement>('#team')!.value)});
    localStorage.setItem(accountKey,result.token);token=result.token;
   }
   if(task==='recover'){
    const code=prompt('Enter your private recovery code')?.trim();
    if(!code)return;
    const previous=token;token=code;
    try{await request('board',{scope:0});localStorage.setItem(accountKey,code);if(code!==previous)localStorage.removeItem(pendingKey);}catch(e){token=previous;throw e;}
   }
   if(task==='leave'){
    if(!confirm('Delete all online results and your backup? Local progress stays on this device.'))return;
    await request('leave',{});localStorage.removeItem(accountKey);localStorage.removeItem(pendingKey);token='';scope=0;
   }
   if(task==='code'){prompt('Keep this private. Anyone with this code controls your league account.',token);return;}
   if(task==='backup'){
    if(!confirm('Upload and replace your campaign backup? This includes level progress, stars and puzzle layouts.'))return;
    const raw=get(saveKey);if(!raw||!decodeProgress(raw))throw Error('No valid save');
    await request('backup',{save:JSON.stringify({...JSON.parse(raw),version:2,session:undefined})});status.textContent='Campaign backed up.';return;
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
