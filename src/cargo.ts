import type {Cell} from './engine';

type Brush=CanvasRenderingContext2D;
// All dimensions are in grid cells. Draw the contents in the parcel's original
// orientation so the whole object turns with the player's hand.
export function cargo(c:Brush,at:number,shape:Cell[]){
 const dark='#323d41',cream='#fff3cd',silver='#c0d0d2';
 function box(x:number,y:number,w:number,h:number,r:number,fill:string,edge=''){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=.033;c.stroke();}
 }
 function oval(x:number,y:number,w:number,h:number,fill:string){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
 }
 function line(x:number,y:number,u:number,v:number,width:number,ink:string){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
 }
 function poly(points:number[],fill:string){
  c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();c.fillStyle=fill;c.fill();
 }
 const w=1+Math.max(...shape.map(p=>p[0])),h=1+Math.max(...shape.map(p=>p[1]));
 const straight=w===1||h===1;
 c.lineCap='round';
 const square=w===2&&h===2&&shape.length===4;
 const dirs:Cell[]=[[1,0],[0,1],[-1,0],[0,-1]];
 const nodes=shape.map(([a,b])=>({x:a+.5,y:b+.5,edges:dirs.filter(([u,v])=>shape.some(([i,j])=>i===a+u&&j===b+v))}));
 const dot=(x:number,y:number,r:number,ink:string)=>oval(x,y,r,r,ink);
 function local(x:number,y:number,angle:number,draw:()=>void){
  c.save();c.translate(x,y);c.rotate(angle);draw();c.restore();
 }
 // One continuous body, with highlights crossing cell boundaries.
 function body(width:number,ink:string,dy=0,rounded=true){
  if(!rounded)for(const {x,y} of nodes){
   if([[1,0],[0,1],[1,1]].every(([u,v])=>nodes.some(n=>n.x===x+u&&n.y===y+v)))box(x,y+dy,1,1,0,ink);
  }
  c.lineCap=rounded?'round':'square';
  for(const {x,y,edges} of nodes)for(const [u,v] of edges)
   if(u>0||v>0)line(x,y+dy,x+u,y+v+dy,width,ink);
  c.lineCap='round';
 }
 function star(x:number,y:number,r:number){
  for(const [size,ink] of [[r,'#783715'],[r*.84,'#ffcb32']] as const){
   const pts:number[]=[];
   for(let i=0;i<10;i++){
    const a=i*Math.PI/5,d=i%2?size*.52:size;
    pts.push(x+Math.sin(a)*d,y-Math.cos(a)*d);
   }
   poly(pts,ink);
  }
  dot(x-.06,y-.05,r*.17,'#fffaca');
 }
 if(at===75||at===450||at===400||at===500){
  const farm=at===75,magic=at===450,robot=at===400;
  if(square){
   if(farm){
    box(.16,.16,1.68,1.68,.04,'#794021');
    for(let i=0;i<4;i++)box(.22,.22+i*.4,1.56,.36,.02,'#e7a552');
    for(const x of [.24,1.55])box(x,.17,.21,1.66,.01,'#fcce77','#7a431d');
    line(.45,1.67,1.53,.33,.21,'#804722');line(.45,1.67,1.53,.33,.15,'#ffd07e');
   }else if(magic){
    box(.22,.19,1.56,1.62,.05,'#37134f');
    box(.34,.27,1.32,1.44,.04,'#ffcf6a');
    box(.41,.34,1.18,1.3,.03,'#6034ad');
    star(1,1,.57);star(1.4,.54,.13);star(.6,1.45,.12);
   }else if(robot){
    box(.15,.15,1.7,1.7,.05,'#172e44');box(.23,.23,1.54,1.54,.04,silver);
    for(let i=0;i<5;i++){
     box(.34,.33+i*.28,1.32,.2,.02,'#123851');
     box(.39,.36+i*.28,1.22,.066,.01,'#61dceb');
    }
   }else{
    poly([.05,.47,.57,.81,1,.13,1.43,.81,1.95,.47,1.71,1.8,.29,1.8],'#843d0a');
    poly([.14,.62,.6,.95,1,.28,1.4,.95,1.86,.62,1.61,1.63,.39,1.63],'#ffca14');
    for(const x of [.14,1,1.86]){dot(x,x===1?.19:.47,.125,'#9f530c');dot(x,x===1?.19:.47,.091,'#ffe782');}
    box(.28,1.48,1.44,.29,.08,'#ffac08','#793911');line(.4,1.56,1.6,1.56,.055,cream);
    for(const x of [.57,1,1.43]){dot(x,1.18,x===1?.22:.13,'#a05409');dot(x,1.18,x===1?.165:.09,x===1?'#db1951':'#009cbb');}
   }
   return;
  }
  if(straight){
   if(w===1){c.translate(1,0);c.rotate(Math.PI/2);}
   const n=shape.length;
   if(farm){
    box(.06,.08,n-.12,.84,.22,'#c38029','#673918');
    for(let i=0;i<6;i++)line(.23,.19+i*.119,n-.23,.19+i*.119,.075,i%2?'#ffd965':'#f5b338');
    for(const x of [.41,n-.58])box(x,.055,.17,.89,.04,'#755126','#452914');
   }else if(magic){
    line(.17,.5,n-.44,.5,.32,'#331946');line(.17,.46,n-.44,.46,.18,'#8853cd');
    for(const x of [.21,n-.95])box(x,.285,.16,.43,.035,'#ffbd26','#873d11');
    star(n-.5,.5,.49);
   }else if(robot){
    box(.13,.35,n-.27,.3,.03,'#6f8996',dark);line(.24,.42,n-.24,.42,.09,'white');
    box(.22,.16,n*.51,.68,.08,'#eb8511',dark);line(.29,.29,n*.51,.29,.103,'#ffcf48');
    for(const x of [.1,n*.51+.13])box(x,.08,.17,.84,.03,dark);
    box(n-.53,.24,.38,.52,.025,silver,dark);
   }else{
    poly([.04,.84,.22,.1,n-.22,.1,n-.04,.84,n-.19,.94,.18,.94],'#8e4809');
    poly([.1,.79,.25,.14,n-.25,.14,n-.1,.79],'#ed9a09');
    box(.27,.14,n-.54,.51,.055,'#ffdb37');line(.32,.2,n-.33,.2,.062,'#ffffaa');
    star(n/2,.41,.215);
   }
   return;
  }
  const ends=nodes.filter(n=>n.edges.length===1);
  if(farm){
   body(.39,'#284620');body(.28,'#58942e');body(.08,'#bad85e',-.07);
   for(const {x,y,edges} of nodes){
    if(edges.length===1){
     box(x-.34,y-.33,.68,.66,.065,'#86291b');
     box(x-.28,y-.27,.56,.52,.05,'#e9522f');
     box(x-.18,y-.36,.36,.15,.02,'#39651e');
     line(x-.19,y-.11,x-.19,y+.08,.06,'#ffb892');
    }else local(x,y,edges.every(([u])=>!u)?Math.PI/2:0,()=>{
     for(const a of [-1,1]){oval(.13*a,.18*a,.26,.21,'#36691c');line(0,0,.26*a,.25*a,.045,'#a3ce48');}
    });
   }
  }else if(magic){
   body(.51,'#351849');body(.37,'#8547c6');body(.095,'#df92ff',-.09);
   for(const n of nodes){
    if(n===ends[0])star(n.x,n.y,.49);
    else {box(n.x-.26,n.y-.26,.52,.52,.03,'#ffca39','#582344');box(n.x-.14,n.y-.14,.28,.28,.02,'#7326af');}
   }
  }else if(robot){
   body(.64,'#152439');body(.51,'#28718d');body(.29,'#0f3248');body(.105,'#79edff');
   for(const {x,y,edges} of ends)local(x,y,Math.atan2(-edges[0][1],-edges[0][0]),()=>{
    for(const b of [-.19,.19])box(.05,b-.075,.38,.15,.03,'#ffd05b',dark);
    box(-.32,-.38,.48,.76,.09,'#e48413',dark);line(-.21,-.26,-.21,.26,.065,'#ffd046');
   });
  }else{
   body(.82,'#844008',.04,false);body(.75,'#db8404',0,false);body(.63,'#ffdb32',-.06,false);
   body(.11,'#fff69e',-.26,false);
   for(const {x,y} of ends)star(x,y,.22);
  }
  return;
 }
 if(at===25){
  if(w===1){c.translate(1,0);c.rotate(Math.PI/2);}
  const n=shape.length;
  box(.04,.14,n-.08,.72,.04,'#455664',dark);
  for(const y of [.1,.74]){box(.04,y,n-.08,.16,.035,silver,dark);line(.1,y+.04,n-.1,y+.04,.035,'white');}
  for(const x of [.38,n-.48])box(x,.07,.12,.86,.02,'#f5a238','#7b441f');
  return;
 }
 if(straight&&(at===125||at===150)){
  if(w===1){c.translate(1,0);c.rotate(Math.PI/2);}
  const n=shape.length;
  if(at===125){
   for(const y of [.15,.85])line(.08,y,n-.08,y,.105,dark);
   box(.23,.08,n-.46,.84,.1,'#159589',dark);
   box(.28,.15,.42,.7,.1,'#eef9fb',dark);
   for(const x of [.78,n-.48])box(x,.08,.115,.84,.02,'#173953');
   const center=(n+.36)/2;
   line(center-.15,.5,center+.15,.5,.1,'white');line(center,.35,center,.65,.1,'white');
  }else{
   line(.32,.5,n-.32,.5,.28,dark);line(.32,.46,n-.32,.46,.1,silver);
   for(const x of [.06,n-.59]){
    box(x,.045,.53,.91,.11,'#17212d');
    for(let i=0;i<5;i++)line(x+.07,.15+i*.16,x+.45,.21+i*.16,.065,'#495360');
   }
   box(n/2-.28,.25,.56,.5,.03,'#cb3528',dark);box(n/2-.13,.37,.26,.26,.02,silver);
  }return;
 }
 if(square){
  if(at===150){
   box(.15,.22,1.7,1.58,.06,dark);
   box(.21,.28,1.58,1.46,.04,'#b72c24');
   for(let i=0;i<6;i++)for(let j=0;j<2;j++)box(.25+i*.25,.33+j*.25,.25,.25,0,(i+j)%2?'#fff6e3':'#252433');
   box(.22,1.03,1.56,.12,0,dark);box(.78,.94,.44,.31,.02,silver,dark);return;
  }
  if(at===200){
   box(.16,.16,1.68,1.68,.05,'#9f431b');box(.22,.22,1.56,1.56,.04,'#e68d32');
   for(const x of [.31,1.02])for(const y of [.31,1.02]){
    box(x,y,.67,.67,.035,'#ffdb65','#aa481e');
    for(const a of [.19,.47])box(x+a-.083,y+a-.083,.166,.166,.02,'#cf3429');
    box(x+.4,y+.11,.14,.09,0,'#558134');
   }return;
  }
  if(at===300){
   box(.07,.2,1.86,1.63,.16,'#502a21',dark);
   for(let i=0;i<5;i++)box(.12,.25+i*.3,1.76,.27,.04,['#c97431','#ac5023','#7b321c','#9c4626','#73311c'][i]);
   for(const x of [.25,1.51]){box(x,.19,.24,1.64,.04,'#f9ba3e',dark);for(const y of [.4,1.56])dot(x+.12,y,.05,'#78431a');}
   box(.08,.9,1.84,.12,.02,dark);box(.7,.74,.6,.58,.09,'#ffd756',dark);dot(1,.96,.105,dark);line(1,.93,1,1.17,.1,dark);return;
  }
  if(at===125){
   box(.56,.07,.88,.58,.14,dark);box(.69,.18,.62,.26,.05,cream);
   box(.05,.37,1.9,1.48,.18,'#064951',dark);box(.11,.41,1.78,1.28,.16,'#13968b');
   for(const x of [.31,1.46])box(x,.34,.23,.25,.03,silver,dark);
   box(.84,.66,.32,.86,.03,'white');box(.57,.93,.86,.32,.03,'white');return;
  }
  if(at===350){
   box(.19,.19,1.62,1.62,.06,'#965e38');box(.26,.26,1.48,1.48,.05,'#bb8553');
   poly([.41,1.58,.77,.98,.51,.55,.87,.81,1,.34,1.14,.81,1.58,.53,1.21,1.12,1.12,1.51,.81,1.39],'#613923');
   line(.36,.38,.63,.38,.049,'#ffda87');return;
  }
 }
 if(at===50){
  body(.91,'#164a79',.02,false);body(.84,'#329bc9',0,false);body(.76,'#93e6fa',-.05,false);
  for(const {x,y,edges} of nodes){
   if(!edges.some(([,v])=>v<0))line(x-.32,y-.36,x+.32,y-.36,.057,'#edffff');
   poly([x-.34,y+.23,x+.02,y-.29,x+.19,y-.29,x-.21,y+.23],'#d4ffff');
   poly([x+.07,y+.24,x+.34,y-.14,x+.34,y+.24],'#5dc3ed');
  }return;
 }
 if(at===200){
  // Scored bread, baked in the shape of the piece.
  body(.86,'#743417',.035);body(.78,'#b95418');body(.68,'#e68c24',-.045);body(.5,'#fdbd53',-.1);
  for(const {x,y,edges} of nodes)local(x,y,edges.every(([u])=>!u)?Math.PI/2:0,()=>{
   for(const a of [-.21,.13]){line(a-.07,.11,a+.09,-.26,.105,'#c96c22');line(a-.04,.09,a+.11,-.23,.063,'#fff1b0');}
  });return;
 }
 if(at===250){
  body(.92,dark,0,false);body(.84,silver,0,false);body(.74,'#172d69',0,false);
  for(const {x,y,edges} of nodes){
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)box(x+i*.161-.071,y+j*.161-.071,.142,.142,.009,(i+j===-1||i+j===0)?'#589cec':'#3052ac');
   for(const [u,v] of edges)if(u>0||v>0)local(x,y,Math.atan2(v,u),()=>box(.415,-.43,.17,.86,.02,'#bfccd8',dark));
  }return;
 }
 if(at===300){
  // Interlocked links follow every branch.

  function link(x:number,y:number,r:number,a:number){
   local(x,y,a,()=>{
    for(const [width,ink] of [[.19,'#422c22'],[.135,'#566376'],[.066,'#b2c1cb']] as const){
     c.beginPath();c.roundRect(-.335,-r,.67,2*r,.055);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
    }
    line(-.12,-r,.1,-r,.035,cream);
   });
  }
  for(const {x,y,edges} of nodes)for(const [u,v] of edges)if(u>0||v>0)link(x+.5*u,y+.5*v,.105,Math.atan2(v,u));
  for(const {x,y,edges} of nodes)link(x,y,.257,edges.every(([u])=>!u)?Math.PI/2:0);
  return;
 }
 if(at===350){
  for(const [ink,r] of [['#70472d',.225],['#f5e3b7',.18]] as const){
   body(r*1.8,ink);
   for(const {x,y,edges} of nodes)local(x,y,Math.atan2(edges[0][1],edges[0][0]),()=>{
    if(edges.length===1)for(const b of [-.2,.2])dot(-.2,b,r,ink);
    else if(!straight)for(const a of [-.23,.04,.31])box(a-.09,-r*1.8,.17,r*3.6,.08,ink);
   });
  }return;
 }
 // Hinged rescue splints and suspension arms.
 const rescue=at===125;
 const enamel=rescue?'#13a399':'#da3939';
 for(const {x,y,edges} of nodes)for(const [u,v] of edges)if(u>0||v>0)local(x,y,Math.atan2(v,u),()=>{
  box(-.14,-.3,1.28,.6,.09,dark);box(0,-.24,1,.48,.06,enamel);
  line(.05,-.16,.95,-.16,.055,'#ffffffaa');
  if(rescue){for(const a of [.29,.6])box(a,-.32,.12,.64,.025,'#fff7db',dark);}
  else for(let i=0;i<5;i++)line(.27+i*.105,.2,.33+i*.105,-.2,.063,silver);
 });
 for(const {x,y} of nodes){
  box(x-.35,y-.35,.7,.7,.04,dark);box(x-.29,y-.29,.58,.58,.02,rescue?'#f6fffa':silver);box(x-.21,y-.21,.42,.42,.02,rescue?enamel:'#384956');
  if(rescue){line(x-.12,y,x+.12,y,.075,'white');line(x,y-.12,x,y+.12,.075,'white');}
  else box(x-.1,y-.1,.2,.2,.01,'#111b29');
 }
}
