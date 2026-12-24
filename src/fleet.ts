import type {Cell} from './engine';

type Truck={at:number;name:string;color:string;trim:string;symbol:string;items:string;cargo:string;floor:string};
const truck=(at:number,name:string,color:string,trim:string,symbol:string,items:string,cargo:string,floor:string):Truck=>
 ({at,name,color,trim,symbol,items,cargo,floor});

export const fleet=[
 truck(0,'Classic Truck','#388369','#91caa1','📦','📦 ✉️ 📜','Taped cartons and mail','#eee1c3'),
 truck(10,'Mini Van','#4778ab','#bbdaf6','✉️','✉️ 📚 🌷','Letters, books and flowers','#dae9f4'),
 truck(25,'Heavy Truck','#bb671e','#ffca56','🚧','⚙️ 🪵 🔧','Steel beams, timber and tools','#d1d5d7'),
 truck(50,'Ice Truck','#257f9d','#b3f6ff','❄️','🍧 🍨 🍓','Frozen treats and berries','#d9f7ff'),
 truck(75,'Farm Truck','#658436','#b5d660','🌾','🥕 🌽 🍎','Carrots, corn and apples','#ead3a3'),
 truck(100,'Fire Truck','#bb302b','#ff8460','🚒','🧯 💧 🪓','Ladders, pipes and hose reels','#cdd8df'),
 truck(125,'Ambulance','#087d87','#fcfcf2','✚','🩹 🩺 🧰','First aid, instruments and kits','#ddf1f2'),
 truck(150,'Racing Truck','#b12b4d','#fb9687','🏁','🏎️ 🔧 🏁','Pit tools and spare parts','#cfd4dd'),
 truck(200,'Food Truck','#bd5734','#ffc780','🍕','🍕 🍔 🍞','Pizza, burgers and bread','#ffe4b9'),
 truck(250,'Space Truck','#50459a','#9ba6ff','🚀','🛰️ 🪐 💎','Satellites and crystals','#c8c9ec'),
 truck(300,'Pirate Truck','#73482d','#e4ad59','⚓','⚓ 🪙 🗝️','Anchors, treasure and keys','#e7ceac'),
 truck(350,'Dino Truck','#43734b','#c3db6c','🦖','🦴 🥚 🦕','Fossils and dinosaur eggs','#dae3bb'),
 truck(400,'Robot Truck','#285886','#6fd9dc','🤖','⚙️ 🔋 🔌','Gears, batteries and plugs','#cadde8'),
 truck(450,'Magic Truck','#804299','#e7acf8','🔮','🔮 📖 ✨','Crystal balls and spell books','#ead7f5'),
 truck(500,'Golden Truck','#a66a13','#ffe073','👑','👑 💎 🪙','Crowns, diamonds and coins','#ffe9b3')
];

export function automaticTruck(count:number){
 return fleet.reduce((best,t,i)=>count>=t.at?i:best,0);
}

export function previewTruck(t:Truck){
 return `<svg viewBox="0 0 244 122" aria-hidden="true">
 <ellipse cx="122" cy="109" rx="110" ry="7" fill="#26392925"/>
 <g stroke="#283e35" stroke-width="3" stroke-linejoin="round">
 <rect x="14" y="17" width="146" height="82" rx="10" fill="${t.color}"/>
 <rect x="22" y="25" width="130" height="62" rx="6" fill="${t.floor}"/>
 <path d="M160 97V36H193Q202 36 215 70L229 77V97Z" fill="${t.trim}"/>
 <path d="M171 45H193L205 68H171Z" fill="#d3f1f6"/>
 <rect x="10" y="91" width="224" height="10" rx="4" fill="${t.color}"/>
 </g>
 ${t.items.split(' ').map((item,i)=>`<text x="${45+i*42}" y="66" font-size="29" text-anchor="middle">${item}</text>`).join('')}
 ${[50,192].map(x=>`<circle cx="${x}" cy="99" r="16" fill="#283d38"/><circle cx="${x}" cy="99" r="8" fill="#e7e8d5"/>`).join('')}</svg>`;
}

// Draw connected equipment along the actual parcel, including rotated elbows and tees.
export function equipment(ctx:CanvasRenderingContext2D,t:Truck,id:number,shape:Cell[],x:number,y:number,s:number){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 const straight=shape.every(([a])=>a===shape[0][0])||shape.every(([,b])=>b===shape[0][1]);
 const fire=t.at===100,rail=straight&&(fire||t.at===25);
 const pipe=fire||t.at===25||t.at===400||t.at===250;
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
  for(let radius=.87;radius>.1;radius-=.16){
   ctx.beginPath();ctx.arc(1,1,radius,0,Math.PI*2);ctx.lineWidth=.15;ctx.strokeStyle=radius>.8?'#47362a':radius<.2?'#536678':'#efb84e';ctx.stroke();
  }
 }else if(pipe){
  for(const [width,color] of [[.54,'#293d49'],[.42,fire?'#ed5745':ink],[.10,'#ffffff88']] as const){
   for(const [a,b] of shape)for(const [dx,dy] of [[1,0],[0,1]]){
    if(has(a+dx,b+dy))stroke(a+.5,b+.5,a+.5+dx,b+.5+dy,width,color);
   }
  }
  for(const [a,b] of shape){
   ctx.beginPath();ctx.arc(a+.5,b+.5,.18,0,Math.PI*2);ctx.fillStyle='#d7e4dd';ctx.fill();ctx.strokeStyle='#44525c';ctx.lineWidth=.055;ctx.stroke();
  }
 }else{
  ctx.font='.64px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
  const items=t.items.split(' ');
  for(const [a,b] of shape){
   ctx.fillStyle='#ffffff6b';ctx.beginPath();ctx.roundRect(a+.09,b+.09,.82,.82,.14);ctx.fill();
   ctx.fillStyle='#213938';ctx.fillText(items[id%items.length],a+.5,b+.54,.78);
  }
 }
 ctx.restore();
}
