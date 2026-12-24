import type {Cell} from './engine';

type Brush=CanvasRenderingContext2D;
const colors=['#bd4741','#256693','#337160','#865490','#d77a25','#207d85'];

// All dimensions are in grid cells. Draw the contents in the parcel's original
// orientation so the whole object turns with the player's hand.
export function cargo(c:Brush,at:number,id:number,shape:Cell[]){
 const color=colors[id%6],dark='#323d41',cream='#fff3cd',silver='#c0d0d2';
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
    line(.99,.59,1.13,.14,.19,'#514322');oval(.79,.26,.29,.14,'#518439');
    oval(1,1.13,.94,.79,'#733b14');
    for(const x of [.46,1.54,.71,1.29,1]){
     oval(x,1.13,.35,.77,'#b34b0c');oval(x,1.1,.29,.73,x===1?'#ffac16':'#f48210');
    }
    oval(.91,.71,.065,.18,'#ffe688');
   }else if(magic){
    dot(1,.88,.83,'#332156');dot(1,.88,.765,'#74eafa');dot(1,.92,.69,'#5252c9');
    dot(1,1.04,.56,'#9354dc');star(1.09,.93,.39);oval(.59,.57,.105,.18,'white');
    box(.38,1.54,1.24,.2,.09,'#f5bd47',dark);box(.22,1.73,1.56,.2,.08,'#91451b',dark);
    line(.36,1.79,1.64,1.79,.05,'#ffdb79');
   }else if(robot){
    dot(1,1,.95,'#203039');dot(1,1,.87,silver);dot(1,1,.77,'#102a40');
    for(let i=0;i<6;i++)local(1,1,i*Math.PI/3,()=>{
     poly([0,0,.21,-.46,.53,-.47,.7,-.15,.42,-.13,.16,.1],'#45b6cf');
     line(.26,-.41,.48,-.42,.053,'#bafaff');
    });
    dot(1,1,.29,dark);dot(1,1,.2,'#ffae13');dot(.94,.93,.052,cream);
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
    dot(n-.3,.5,.267,dark);dot(n-.3,.5,.17,silver);dot(n-.3,.5,.09,dark);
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
     dot(x,y,.402,'#86291b');dot(x,y,.344,'#ed4127');oval(x-.16,y-.09,.063,.105,'#ffbc84');
     poly([x-.24,y-.26,x-.04,y-.32,x+.01,y-.46,x+.08,y-.31,x+.25,y-.25,x+.04,y-.21,x-.08,y-.13,x-.08,y-.23],'#245426');
    }else local(x,y,edges.every(([u])=>!u)?Math.PI/2:0,()=>{
     for(const a of [-1,1]){oval(.13*a,.18*a,.26,.21,'#36691c');line(0,0,.26*a,.25*a,.045,'#a3ce48');}
    });
   }
  }else if(magic){
   body(.51,'#351849');body(.37,'#8547c6');body(.095,'#df92ff',-.09);
   for(const n of nodes){
    if(n===ends[0])star(n.x,n.y,.49);
    else {dot(n.x,n.y,.285,'#884f1e');dot(n.x,n.y,.222,'#ffca39');dot(n.x,n.y,.136,'#7326af');}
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
   dot(n/2,.5,.316,dark);dot(n/2,.5,.24,'#cb3528');dot(n/2,.5,.13,silver);
  }return;
 }
 if(square){
  if(at===150){
   for(const [r,ink] of [[.95,'#151922'],[.84,'#38414d'],[.69,'#171c29'],[.6,silver],[.51,dark]] as const)dot(1,1,r,ink);
   for(let i=0;i<30;i++)local(1,1,i*Math.PI/15,()=>{
    line(.82,-.03,.925,.035,.043,'#626877');
    if(i%5===0)line(0,0,.55,0,.13,'#ecf4f5');
   });
   dot(1,1,.21,dark);dot(1,1,.14,'#ed4032');return;
  }
  if(at===200){
   box(.05,.05,1.9,1.9,.09,'#c2803c',dark);box(.13,.13,1.74,1.74,.06,cream);
   for(const [r,ink] of [[.84,'#9f431b'],[.8,'#ea8f2a'],[.7,'#cc4520'],[.66,'#ffda61']] as const)dot(1,1,r,ink);
   for(let i=0;i<8;i++)local(1,1,i*Math.PI/4,()=>{
    line(0,0,.8,0,.024,'#a7491a');dot(.44,.18,.118,'#be2a18');dot(.4,.15,.035,'#ff9161');
   });return;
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
   oval(1,1.08,.85,.88,'#654224');oval(1,1,.81,.93,'#f3dfb3');
   for(const [x,y,r] of [[.67,.65,.19],[1.26,.91,.24],[.8,1.44,.21],[1.35,1.53,.1],[1.13,.33,.1]])dot(x,y,r,'#718749');
   oval(.5,.88,.085,.2,'#fffce7');return;
  }
 }
 if(at===10){
  // Upholstered sections share a base and back rails along outside edges.
  body(.92,'#352839',.025,false);body(.83,color,-.025,false);
  for(const {x,y,edges} of nodes){
   const back=!edges.some(([,v])=>v<0);
   box(x-.39,y-(back?.19:.4),.78,back?.56:.77,.13,'#00000055');
   box(x-.38,y-(back?.22:.43),.76,back?.53:.72,.12,color);
   box(x-.37,y-(back?.21:.42),.74,back?.49:.68,.11,'#ffffff36');
   if(back){box(x-.43,y-.43,.86,.21,.085,color,dark);line(x-.33,y-.37,x+.33,y-.37,.038,'#ffffff89');}
   if(edges.length===1){
    const [u,v]=edges[0];
    local(x,y,Math.atan2(-v,-u),()=>{box(.22,-.39,.22,.79,.09,color,dark);line(.3,-.29,.3,.28,.04,'#ffffff88');});
   }
  }return;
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
     c.beginPath();c.ellipse(0,0,.335,r,0,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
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
  dot(x,y,.37,dark);dot(x,y,.3,rescue?'#f6fffa':silver);dot(x,y,.21,rescue?enamel:'#384956');
  if(rescue){line(x-.12,y,x+.12,y,.075,'white');line(x,y-.12,x,y+.12,.075,'white');}
  else dot(x,y,.106,'#111b29');
 }
}
