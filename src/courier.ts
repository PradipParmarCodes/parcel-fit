// The same face sits in both cabs, in driver-local coordinates.
export const fur=['#dc7842','#faf3da','#fff2de','#ed9229','#263d50','#a86439','#f4b544','#89c747'];
export function animalHead(c:CanvasRenderingContext2D,id:number,blink:boolean,cap:string,brim:string,fire=false){
 const ink='#32221c',cream='#fff2d3',coat=fur[id];
 const panda=id===1,rabbit=id===2,tiger=id===3,penguin=id===4,bear=id===5,lion=id===6,frog=id===7;
 c.save();c.lineCap='round';
 function oval(x:number,y:number,w:number,h:number,color:string,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
 }
 function curve(x:number,y:number,u:number,v:number,a:number,b:number,color:string,width:number){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 if(lion)for(let i=0;i<12;i++)oval(17*Math.cos(i*Math.PI/6),14*Math.sin(i*Math.PI/6),7,7,'#a64c22');
 for(const s of [-1,1]){
  if(rabbit){
   oval(s*13,-15,5,12,coat,s*.36);oval(s*13,-16,2.8,8,'#f3958b',s*.36);
  }else if(frog){
   oval(s*11,-10,8.5,9,coat);
  }else if(!penguin){
   oval(s*15,-12,7,7,panda?'#302b29':bear?'#75402b':coat);
   oval(s*15,-12,4,4,panda?'#594842':'#c97553');
  }
 }
 oval(0,0,20.5,17,ink);
 const light=c.createLinearGradient(0,-14,0,18);
 light.addColorStop(0,coat);light.addColorStop(.52,coat);light.addColorStop(1,['','#cebd9e','#e1bfa9','#bf541d','#142637','#733924','#df7222','#48964c'][id]);
 c.beginPath();c.ellipse(0,0,19.9,16.4,0,0,Math.PI*2);c.fillStyle=light;c.fill();
 if(penguin){oval(-5,3,10,12,cream);oval(8,3,10,12,cream);}
 if(frog)oval(1,7,17,9,'#d2ed76');
 if(!penguin&&!frog)oval(4,7,12,8,rabbit?'white':cream);
 for(const s of [-1,1]){
  const x=2+s*(frog?10:8),y=frog?-6:-3;
  if(panda)oval(x,y,5.7,6.9,'#292526',-s*.48);
  if(frog)oval(x,y,6,7,cream);
  if(tiger){
   curve(s*18,-6,s*16,-4,s*14,-4,ink,2.5);
   curve(s*18,1,s*16,2,s*13,2,ink,2.4);
  }
  if(blink)curve(x-2,y,x,y-3,x+2,y,panda?cream:ink,1.4);
  else{oval(x,y,2.3,3,ink);oval(x+.6,y-1,1,1,'white');}
 }
 if(penguin)oval(4,5,6,3.6,'#ffac27');
 else if(frog)curve(-9,4,3,14,13,3,ink,1.5);
 else{
  oval(5,4,3.3,2.3,rabbit?'#d37071':ink);
  curve(0,8,5,13,11,7,ink,1.2);
 }
 c.save();c.translate(1,frog?-17:-13);c.rotate(-.1);
 oval(-1,-1,10,6.6,fire?'#ce3a25':cap);
 oval(6,2,10,2.2,fire?'#ae301b':brim);
 oval(1,-2,3,2,'#ffda80');
 c.restore();c.restore();
}

// Align with the 900 × 600 title illustration. The original fox stays visible
// for the default character. Clip the other drivers inside the window frame.
export function homeCourier(canvas:HTMLCanvasElement,id:number){
 if(!canvas?.getContext)return;
 canvas.hidden=id===0;
 if(!id)return;
 const c=canvas.getContext('2d');
 if(!c)return;
 c.clearRect(0,0,900,600);c.save();
 c.beginPath();c.moveTo(438,259);c.bezierCurveTo(443,115,448,114,504,110);
 c.lineTo(593,105);c.quadraticCurveTo(615,104,622,127);c.lineTo(665,262);
 c.quadraticCurveTo(669,278,658,279);c.lineTo(479,285);c.quadraticCurveTo(479,244,438,259);c.clip();
 const shade=c.createLinearGradient(0,100,0,285);
 shade.addColorStop(0,'#211508');shade.addColorStop(1,'#59402b');
 c.fillStyle=shade;c.fillRect(430,100,250,190);
 c.translate(551,190);c.scale(3.65,3.65);
 c.fillStyle='#74814e';c.beginPath();c.ellipse(0,26,13,16,0,0,Math.PI*2);c.fill();
 c.lineCap='round';c.lineWidth=3;c.strokeStyle='#2f201a';
 c.beginPath();c.ellipse(26,23,9,5,-.95,0,Math.PI*2);c.stroke();
 c.strokeStyle=fur[id];c.lineWidth=7;c.beginPath();c.moveTo(2,25);c.lineTo(17,21);c.stroke();
 c.strokeStyle='#ffdfad';c.beginPath();c.moveTo(1,24);c.lineTo(6,23);c.stroke();
 animalHead(c,id,false,'#839052','#f6ac42');c.restore();
}
