import {cargo} from './cargo';
import type {Cell} from './engine';

type Truck={at:number;name:string;color:string;trim:string;symbol:string;cargo:string;floor:string};
const truck=(at:number,name:string,color:string,trim:string,symbol:string,cargo:string,floor:string):Truck=>
 ({at,name,color,trim,symbol,cargo,floor});

export const fleet=[
 truck(0,'Classic Truck','#388369','#91caa1','📦','Taped cartons and mail','#eee1c3'),
 truck(10,'Mini Van','#4778ab','#bbdaf6','📦','Taped cardboard parcels','#dae9f4'),
 truck(25,'Heavy Truck','#bb671e','#ffca56','🚧','Steel beams and industrial ducts','#d1d5d7'),
 truck(50,'Ice Truck','#257f9d','#b3f6ff','❄️','Carved ice blocks','#d9f7ff'),
 truck(75,'Farm Truck','#658436','#b5d660','🌾','Hay bales, tomato vines and produce crates','#ead3a3'),
 truck(100,'Fire Truck','#bb302b','#ff8460','🚒','Ladders, hose reels and linked pipes','#cdd8df'),
 truck(125,'Ambulance','#087d87','#fcfcf2','✚','Stretchers, splints and first aid kits','#ddf1f2'),
 truck(150,'Racing Truck','#b12b4d','#fb9687','🏁','Axles, suspension arms and racing toolboxes','#cfd4dd'),
 truck(200,'Food Truck','#bd5734','#ffc780','🍕','Bread and boxed pizzas','#ffe4b9'),
 truck(250,'Space Truck','#50459a','#9ba6ff','🚀','Solar panel arrays','#c8c9ec'),
 truck(300,'Pirate Truck','#73482d','#e4ad59','⚓','Anchor chains and treasure chests','#e7ceac'),
 truck(350,'Dino Truck','#43734b','#c3db6c','🦖','Bones and fossil tracks','#dae3bb'),
 truck(400,'Robot Truck','#285886','#6fd9dc','🤖','Pistons, power cables and cooling vents','#cadde8'),
 truck(450,'Magic Truck','#804299','#e7acf8','🔮','Star wands and enchanted tiles','#ead7f5'),
 truck(500,'Golden Truck','#a66a13','#ffe073','👑','Stamped gold bars and crowns','#ffe9b3')
];

export function automaticTruck(count:number){
 return fleet.reduce((best,t,i)=>count>=t.at?i:best,0);
}

export const usesCartons=(t:Truck)=>t.at===0||t.at===10;
const previews=new Map<Truck,string>();
export function cargoPreview(t:Truck){
 if(usesCartons(t)||typeof document.createElement!=='function')return '📦';
 const cached=previews.get(t);
 if(cached)return cached;
 const canvas=document.createElement('canvas');
 canvas.width=336;canvas.height=120;
 const ctx=canvas.getContext('2d');
 if(!ctx)return t.symbol;
 const samples:Cell[][]=[[[0,0],[0,1],[0,2]],[[0,0],[0,1],[1,1]],[[0,0],[0,1],[1,0],[1,1]]];
 samples.forEach((shape,i)=>{
  ctx.setTransform(i?52:38,0,0,i?52:38,[16,86,218][i],i?8:3);
  paint(ctx,t,i,shape);
 });
 const url=canvas.toDataURL();
 previews.set(t,url);
 return url;
}
export function previewTruck(t:Truck,paintColor=""){
 const sample=cargoPreview(t);
 return `<svg viewBox="0 0 244 122" aria-hidden="true">
 <ellipse cx="122" cy="109" rx="110" ry="7" fill="#26392925"/>
 <g stroke="#283e35" stroke-width="3" stroke-linejoin="round">
 <rect x="14" y="17" width="146" height="82" rx="10" fill="${paintColor||t.color}"/>
 <rect x="22" y="25" width="130" height="62" rx="6" fill="${t.floor}"/>
 <path d="M160 97V36H193Q202 36 215 70L229 77V97Z" fill="${t.trim}"/>
 <path fill="${paintColor||t.color}" d="M161 71H215L229 77V91H161Z"/>
 <path d="M171 45H193L205 68H171Z" fill="#d3f1f6"/>
 <rect x="10" y="91" width="224" height="10" rx="4" fill="${paintColor||t.color}"/>
 </g>
 <path d="M24 21H149M168 40H191" stroke="#fff" opacity=".55" stroke-width="3" stroke-linecap="round"/>
 <path d="M177 64L188 47H195L184 64Z" fill="white" opacity=".8"/>
 <rect x="167" y="74" width="12" height="4" rx="2" fill="#273632"/>
 <rect x="216" y="79" width="12" height="9" rx="3" fill="#ffde66" stroke="#483922" stroke-width="2"/>
 <path d="M21 95H223" stroke="#ffffff72" stroke-width="2"/>
 ${sample.startsWith('data:')?`<image href="${sample}" x="24" y="33" width="126" height="45"/>`:`${[30,70,110].map((x,i)=>`<g transform="translate(${x},${i===1?34:43})"><rect width="35" height="${i===1?46:37}" rx="4" fill="${i===1?'#cf8240':'#eca653'}" stroke="#764421" stroke-width="2"/><path d="M13 1h9v14l-5-3-4 3Z" fill="#ffe5a4"/><rect x="5" y="22" width="13" height="8" fill="#fff4d8"/></g>`).join('')}`}
 ${[50,192].map(x=>`<circle cx="${x}" cy="99" r="16" fill="#283d38"/><circle cx="${x}" cy="99" r="10" fill="#e7e8d5" stroke="#111e23" stroke-width="2"/><circle cx="${x}" cy="99" r="5" fill="#617878"/>`).join('')}</svg>`;
}

// Draw connected equipment along the actual parcel, including rotated elbows and tees.
function paint(ctx:CanvasRenderingContext2D,t:Truck,id:number,shape:Cell[]){
 ctx.save();
 const straight=shape.every(([a])=>a===shape[0][0])||shape.every(([,b])=>b===shape[0][1]);
 const fire=t.at===100,rail=straight&&fire;
 const pipe=fire||t.at===25&&!straight;
 // A single beveled silhouette follows the occupied cells, including inside corners.
 const occupied=(x:number,y:number)=>shape.some(([a,b])=>a===x&&b===y);
 const face=['#ffd292','#a2dce5','#badc93','#dcbcee','#ffac9e','#a2bcf3'][id%6];
 for(const [pad,fill] of [[.035,'#382e29'],[.084,face],[.119,'#ffffff50']] as const){
  const layer=new Path2D();
  for(const [x,y] of shape){
   layer.rect(x+pad,y+pad,1-pad*2,1-pad*2);
   if(occupied(x+1,y))layer.rect(x+.5,y+pad,1,1-2*pad);
   if(occupied(x,y+1))layer.rect(x+pad,y+.5,1-2*pad,1);
   if(occupied(x+1,y)&&occupied(x,y+1)&&occupied(x+1,y+1))layer.rect(x+.5,y+.5,1,1);
  }
  ctx.fillStyle=fill;ctx.fill(layer);
  if(pad===.119)ctx.clip(layer);
 }
 ctx.lineCap='round';
 function stroke(a:number,b:number,c:number,d:number,width:number,color:string){
  ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
 }
 if(fire&&shape.length===4&&shape.every(([x,y])=>x<2&&y<2)){
  // A square rack holds a coiled hose, with a brass nozzle on the right.
  for(const [radius,color] of [[.81,'#402e2a'],[.73,'#ffba48'],[.62,'#802321'],[.51,'#ff6850'],[.4,'#902820'],[.29,'#ffe3ac'],[.17,'#543833']] as const){
   ctx.beginPath();ctx.arc(1,1,radius,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();
  }
  stroke(1.6,1.3,1.6,1.74,.19,'#51382a');stroke(1.6,1.35,1.6,1.7,.1,'#ffdf75');
 }else if(rail){
  if(shape.every(([a])=>a===shape[0][0])){ctx.translate(1,0);ctx.rotate(Math.PI/2);}
  for(let k=.2;k<shape.length;k+=.36)stroke(k,.28,k,.72,.083,'#475454');
  for(const b of [.24,.76]){
   stroke(.13,b,shape.length-.13,b,.15,'#423e35');
   stroke(.13,b,shape.length-.13,b,.093,fire?'#ffda76':'#dadcd9');
  }
 }else if(pipe){
  drawPipe(ctx,shape,fire);
 }else{
  cargo(ctx,t.at,shape);
 }
 ctx.restore();
}

// A link exists only along an occupied edge of this parcel. Every link
// gets one sleeve, and each free end gets a flat cap inside its own cell.
function drawPipe(c:CanvasRenderingContext2D,shape:Cell[],fire:boolean){
 const dirs:Cell[]=[[1,0],[0,1],[-1,0],[0,-1]];
 const nodes=shape.map(([a,b])=>({x:a+.5,y:b+.5,edges:dirs.filter(([u,v])=>shape.some(([i,j])=>i===a+u&&j===b+v))}));
 const outline=fire?'#561e1b':'#172e44';
 const barrel=fire?'#dc3928':'#42749a';
 const shine=fire?'#ff9662':'#b9edff';
 function rect(x:number,y:number,w:number,h:number,color:string){
  c.fillStyle=color;c.fillRect(x,y,w,h);
 }
 function facing(x:number,y:number,u:number,v:number,draw:()=>void){
  c.save();c.translate(x,y);c.rotate(Math.atan2(v,u));draw();c.restore();
 }
 // Layer the whole network at once so elbows and forks have no dividing lines.
 for(const [r,color,offset] of [[.29,outline,0],[.235,barrel,0],[.105,shine,-.074]] as const){
  c.lineCap='square';c.strokeStyle=color;c.lineWidth=2*r;
  c.beginPath();
  for(const {x,y,edges} of nodes)for(const [u,v] of edges)if(u>0||v>0){
   c.moveTo(x+offset,y+offset);c.lineTo(x+u+offset,y+v+offset);
  }
  c.stroke();
 }
 for(const {x,y,edges} of nodes){
  for(const [u,v] of edges)if(u>0||v>0)facing(x,y,u,v,()=>{
   rect(.37,-.335,.26,.67,outline);
   rect(.411,-.29,.178,.58,fire?'#ffd152':'#b6c6ce');
   rect(.412,-.23,.176,.112,'#fff8d8');
   rect(.412,.135,.176,.135,fire?'#b37321':'#6a8594');
  });
  if(edges.length===1){
   const [[u,v]]=edges;
   facing(x,y,-u,-v,()=>{
    rect(.11,-.355,.25,.71,outline);rect(.16,-.307,.15,.614,fire?'#ffbc27':'#e4edf1');
    rect(.16,-.14,.15,.28,outline);
   });
  }else if(edges.length>2){
   rect(x-.16,y-.16,.32,.32,outline);rect(x-.105,y-.105,.21,.21,fire?'#ffe173':'#d1efff');
  }
 }
}

// Cache only the active board. Rotate the entire loaded rack around its bounds.
const sprites=new Map<Cell[],{truck:Truck;image:HTMLCanvasElement}>();
export function equipment(ctx:CanvasRenderingContext2D,t:Truck,id:number,original:Cell[],shape:Cell[],x:number,y:number,s:number){
 const w=1+Math.max(...original.map(p=>p[0])),h=1+Math.max(...original.map(p=>p[1]));
 const angle=(p:Cell[])=>Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]);
 const r=Math.round((angle(shape)-angle(original))*2/Math.PI);
 ctx.save();ctx.translate(x+s*(r%2?h:w)/2,y+s*(r%2?w:h)/2);
 ctx.rotate(r*Math.PI/2);ctx.scale(s,s);ctx.translate(-w/2,-h/2);
 let sprite=sprites.get(original);
 if(sprite?.truck!==t&&typeof document.createElement==='function'){
  const image=document.createElement('canvas');
  image.width=w*96;image.height=h*96;
  const brush=image.getContext('2d');
  if(brush){
   brush.scale(96,96);paint(brush,t,id,original);
   if(sprites.size>=6&&!sprites.has(original))sprites.clear();
   sprite={truck:t,image};sprites.set(original,sprite);
  }
 }
 if(sprite?.truck===t)ctx.drawImage(sprite.image,0,0,w,h);
 else paint(ctx,t,id,original);
 ctx.restore();
}
