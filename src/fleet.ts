import {cargo} from './cargo';
import type {Cell} from './engine';

type Truck={at:number;name:string;color:string;trim:string;symbol:string;cargo:string;floor:string};
const truck=(at:number,name:string,color:string,trim:string,symbol:string,cargo:string,floor:string):Truck=>
 ({at,name,color,trim,symbol,cargo,floor});

export const fleet=[
 truck(0,'Classic Truck','#388369','#91caa1','📦','Taped cartons and mail','#eee1c3'),
 truck(10,'Mini Van','#4778ab','#bbdaf6','🛋️','Sectional sofas','#dae9f4'),
 truck(25,'Heavy Truck','#bb671e','#ffca56','🚧','Steel beams and industrial ducts','#d1d5d7'),
 truck(50,'Ice Truck','#257f9d','#b3f6ff','❄️','Carved ice blocks','#d9f7ff'),
 truck(75,'Farm Truck','#658436','#b5d660','🌾','Hay bales, tomato vines and pumpkins','#ead3a3'),
 truck(100,'Fire Truck','#bb302b','#ff8460','🚒','Ladders, pipes and hose reels','#cdd8df'),
 truck(125,'Ambulance','#087d87','#fcfcf2','✚','Stretchers, splints and first aid kits','#ddf1f2'),
 truck(150,'Racing Truck','#b12b4d','#fb9687','🏁','Axles, suspension arms and wheels','#cfd4dd'),
 truck(200,'Food Truck','#bd5734','#ffc780','🍕','Bread and boxed pizzas','#ffe4b9'),
 truck(250,'Space Truck','#50459a','#9ba6ff','🚀','Solar panel arrays','#c8c9ec'),
 truck(300,'Pirate Truck','#73482d','#e4ad59','⚓','Anchor chains and treasure chests','#e7ceac'),
 truck(350,'Dino Truck','#43734b','#c3db6c','🦖','Fossils and dinosaur eggs','#dae3bb'),
 truck(400,'Robot Truck','#285886','#6fd9dc','🤖','Pistons, power cables and cooling fans','#cadde8'),
 truck(450,'Magic Truck','#804299','#e7acf8','🔮','Star wands and crystal balls','#ead7f5'),
 truck(500,'Golden Truck','#a66a13','#ffe073','👑','Stamped gold bars and crowns','#ffe9b3')
];

export function automaticTruck(count:number){
 return fleet.reduce((best,t,i)=>count>=t.at?i:best,0);
}

const previews=new Map<Truck,string>();
export function cargoPreview(t:Truck){
 if(!t.at||typeof document.createElement!=='function')return '📦';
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
 const has=(a:number,b:number)=>shape.some(([u,v])=>a===u&&b===v);
 const ink=['#cb5438','#356984','#54724d','#866597','#97622f','#346f6b'][id%6];
 ctx.lineCap='round';
 function stroke(a:number,b:number,c:number,d:number,width:number,color:string){
  ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
 }
 if(rail){
  if(shape.every(([a])=>a===shape[0][0])){ctx.translate(1,0);ctx.rotate(Math.PI/2);}
  for(let k=.2;k<shape.length;k+=.36)stroke(k,.28,k,.72,.083,'#475454');
  for(const b of [.24,.76]){
   stroke(.13,b,shape.length-.13,b,.15,'#423e35');
   stroke(.13,b,shape.length-.13,b,.093,fire?'#ffda76':'#dadcd9');
  }
 }else if(fire&&shape.length===4&&has(0,0)&&has(1,0)&&has(0,1)&&has(1,1)){
  ctx.beginPath();ctx.arc(1,1,.94,0,Math.PI*2);ctx.fillStyle='#502826';ctx.fill();
  for(let radius=.87;radius>.1;radius-=.16){
   ctx.beginPath();ctx.arc(1,1,radius,0,Math.PI*2);ctx.lineWidth=.15;ctx.strokeStyle=radius>.8?'#ad3426':radius<.2?'#536678':'#efab32';ctx.stroke();
   ctx.lineWidth=.035;ctx.strokeStyle='#ffdf94';ctx.beginPath();ctx.arc(1,1,radius-.04,Math.PI,Math.PI*1.7);ctx.stroke();
  }
  stroke(.33,1.68,1.67,1.68,.17,'#ba3c23');
  stroke(1.39,1.68,1.65,1.68,.23,'#55697a');
  stroke(1.46,1.68,1.6,1.68,.24,'#c4d6dd');
  ctx.beginPath();ctx.arc(1,1,.15,0,Math.PI*2);ctx.fillStyle='#e1e7df';ctx.fill();
 }else if(pipe){
  drawPipe(ctx,shape,fire,ink);
 }else{
  cargo(ctx,t.at,id,shape);
 }
 ctx.restore();
}

// One path through each elbow. Paint all cells together per pass so tees have no internal seams.
function drawPipe(c:CanvasRenderingContext2D,shape:Cell[],fire:boolean,ink:string){
 const dirs:Cell[]=[[1,0],[0,1],[-1,0],[0,-1]];
 const nodes=shape.map(([x,y])=>({x:x+.5,y:y+.5,edges:dirs.filter(([dx,dy])=>shape.some(([a,b])=>a===x+dx&&b===y+dy))}));
 c.lineCap='round';c.lineJoin='round';
 const layers:[number,string,number][]=[
  [.78,'#31251f42',.065],[.74,'#39252a',0],[.66,fire?'#821b1c':'#243948',0],
  [.55,fire?'#bc2825':ink,-.025],[.39,fire?'#ef4333':'#7897ab',-.08],
  [.19,fire?'#ff7954':'#aeccdc',-.15],[.052,'#fff4cabd',-.19]
 ];
 // Offset the narrow highlights towards the upper left.
 const path=new Path2D();
 for(const {x,y,edges} of nodes){
  const [[a,b],[u,v]=[0,0]]=edges;
  if(edges.length===2&&a*u+b*v===0){
   path.moveTo(x+a*.52,y+b*.52);path.bezierCurveTo(x+a*.23,y+b*.23,x+u*.23,y+v*.23,x+u*.52,y+v*.52);
  }else for(const [dx,dy] of edges){path.moveTo(x,y);path.lineTo(x+dx*.52,y+dy*.52);}
 }
 for(const [width,color,offset] of layers){
  c.save();c.translate(offset*.75,offset);c.strokeStyle=color;c.lineWidth=width;c.stroke(path);c.restore();
 }
 for(const {x,y,edges} of nodes){
  if(edges.length!==1)continue;
  const [[a,b]]=edges;
  c.save();c.translate(x,y);c.rotate(Math.atan2(-b,-a));
  const metal=c.createLinearGradient(0,-.43,0,.43);
  for(const [stop,color] of [[0,'#52636a'],[.16,'#ffffff'],[.38,'#bccdd0'],[.58,'#81969d'],[.84,'#43515e'],[1,'#bacbd0']] as const)metal.addColorStop(stop,color);
  c.strokeStyle='#28363c';c.lineWidth=.045;
  for(const [start,width,r] of [[-.31,.12,.37],[-.15,.37,.41],[.11,.16,.44]]){
   c.fillStyle=metal;c.beginPath();c.roundRect(start,-r,width,r*2,.04);c.fill();c.stroke();
  }
  for(const [rx,ry,fill] of [[.156,.441,'#d6dfd9'],[.115,.333,'#16252c'],[.074,.246,'#080f16']] as const){
   c.fillStyle=fill;c.beginPath();c.ellipse(.27,0,rx,ry,0,0,Math.PI*2);c.fill();c.stroke();
  }
  c.restore();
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
