import {rotate,valid,type Level,type Placement,type Cell} from './engine';
type Spot=NonNullable<Placement>;

// Coordinates are the floating piece's origin in cells. Never jump a full
// cell from a centered illegal drop, even if a different slot is available.
export function snap(x:number,y:number,r:number,accept:(p:Spot)=>boolean){
 const raw={x:Math.round(x),y:Math.round(y),r};
 if(accept(raw))return raw;
 let best=raw,distance=.78**2;
 for(const a of [Math.floor(x),Math.ceil(x)])for(const b of [Math.floor(y),Math.ceil(y)]){
  const d=(x-a)**2+(y-b)**2;
  if(d<distance&&accept({x:a,y:b,r})){best={x:a,y:b,r};distance=d;}
 }
 return best;
}
export function tapSpot(shape:Cell[],x:number,y:number,r:number,accept:(p:Spot)=>boolean){
 // First try the visible letter, then any other cell covering the tap.
 for(const [dx,dy] of shape){
  const p={x:x-dx,y:y-dy,r};
  if(accept(p))return p;
 }
 return {x:x-shape[0][0],y:y-shape[0][1],r};
}
export function failure(l:Level,state:Placement[],id:number,p:Spot){
 const cells=rotate(l.parcels[id].cells,p.r).map(([x,y])=>[x+p.x,y+p.y]);
 if(cells.some(([x,y])=>x<0||y<0||x>=l.w||y>=l.h))return 'Outside the truck. Move the whole box inside.';
 if(l.upright===id&&p.r!==0)return 'Keep the ↑ parcel upright.';
 if(l.chilled&&!valid(l,state,id,p)&&cells.some(([x,y])=>l.chilled!.x===x&&l.chilled!.y===y)!==(id===l.chilled.id))return 'Only the snowflake box goes on the blue tile.';
 if(cells.some(([x,y])=>l.blocked.some(([a,b])=>a===x&&b===y)))return 'Bolted cargo blocks this space.';
 return 'Space blocked by another box. Try an empty spot.';
}
