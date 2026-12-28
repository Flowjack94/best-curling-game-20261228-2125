// Rendering: pebbled ice sheet from above, house rings, granite stones, brush trail, scoreboard.
import {SHEET} from './physics.js';
const TEAMS=[{name:'GRANITE RED',main:'#c0392b',light:'#e74c3c'},{name:'GOLD',main:'#d4a017',light:'#f1c40f'}];
export function drawGame(ctx,G,mouse){
  const W=1280,H=800;
  const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0d2438');bg.addColorStop(1,'#071422');
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  // arena boards + crowd dots
  for(let i=0;i<260;i++){const x=(i*97)%W,y=8+(i*53)%52;ctx.fillStyle=`hsl(${i*37%360} 45% ${38+i%30}%)`;ctx.beginPath();ctx.arc(x,y,3.2,0,7);ctx.fill();}
  ctx.fillStyle='#f5e6c8';ctx.font='bold 30px Georgia';ctx.textAlign='center';
  ctx.fillText('GRANITE & GOLD',640,92);
  ctx.font='italic 15px Georgia';ctx.fillStyle='#9fc3dd';ctx.fillText('Championship Curling — draw, guard, take out. Sweep to bend the line.',640,114);
  drawSheet(ctx);drawHouse(ctx);
  // brush trails under stones
  for(const s of G.stones){if(!s.alive)continue;
    for(const t of s.trail){ctx.fillStyle=`rgba(255,255,255,${t.a*0.35})`;ctx.beginPath();ctx.ellipse(t.x,t.y,26,9,0,0,7);ctx.fill();}}
  if(G.brushTrail)for(const t of G.brushTrail){ctx.strokeStyle=`rgba(255,255,255,${t.a})`;ctx.lineWidth=13;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(t.x-16,t.y+8);ctx.lineTo(t.x+16,t.y-8);ctx.stroke();}
  for(const s of G.stones)if(s.alive)drawStone(ctx,s);
  if(G.phase==='aim')drawAim(ctx,G,mouse);
  if(G.sweeping&&G.active)drawBroom(ctx,G.active.x+34,G.active.y-30);
  drawScoreboard(ctx,G);
  drawMessage(ctx,G);
}
function drawSheet(ctx){const{x,y,w,h}=SHEET;
  const ice=ctx.createLinearGradient(x,y,x,y+h);ice.addColorStop(0,'#eaf6fb');ice.addColorStop(.5,'#d7ecf6');ice.addColorStop(1,'#c3e0ef');
  ctx.fillStyle=ice;roundRect(ctx,x,y,w,h,26);ctx.fill();
  ctx.strokeStyle='#7fb3cc';ctx.lineWidth=3;roundRect(ctx,x,y,w,h,26);ctx.stroke();
  // pebble
  ctx.fillStyle='rgba(255,255,255,.55)';
  for(let i=0;i<900;i++){const px=x+((i*173)%w),py=y+((i*271)%h);ctx.fillRect(px,py,2,2);}
  // lines: hog, tee, centre, back
  ctx.strokeStyle='rgba(41,98,155,.75)';ctx.lineWidth=4;
  line(ctx,x+250,y,x+250,y+h);line(ctx,SHEET.houseX,y,SHEET.houseX,y+h);
  ctx.strokeStyle='rgba(41,98,155,.45)';ctx.lineWidth=2;
  line(ctx,x,y+h/2,x+w,y+h/2);line(ctx,x+w-40,y,x+w-40,y+h);
  ctx.fillStyle='#29629b';ctx.font='bold 13px Georgia';ctx.textAlign='center';
  ctx.fillText('HOG LINE',x+250,y+22);ctx.fillText('TEE LINE',SHEET.houseX,y+22);
  // hack
  ctx.fillStyle='#34495e';ctx.fillRect(SHEET.hackX-26,SHEET.houseY-24,10,48);ctx.fillRect(SHEET.hackX-26,SHEET.houseY-24,34,8);
  ctx.fillStyle='#29629b';ctx.fillText('HACK',SHEET.hackX,SHEET.houseY+52);
}
function drawHouse(ctx){const{houseX:cx,houseY:cy}=SHEET;
  const rings=[[150,'#2471a3'],[112,'#fdfefe'],[74,'#c0392b'],[38,'#fdfefe'],[15,'#2471a3']];
  for(const[r,c]of rings){ctx.fillStyle=c;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
    ctx.strokeStyle='rgba(20,50,80,.35)';ctx.lineWidth=2;ctx.stroke();}
  ctx.fillStyle='#123';ctx.font='bold 14px Georgia';ctx.textAlign='center';ctx.fillText('THE HOUSE',cx,cy+178);
}
function drawStone(ctx,s){const t=TEAMS[s.team];
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(s.x+3,s.y+6,18,13,0,0,7);ctx.fill();
  const g=ctx.createRadialGradient(s.x-6,s.y-7,3,s.x,s.y,19);
  g.addColorStop(0,'#f4f6f7');g.addColorStop(.55,'#aeb6bf');g.addColorStop(1,'#5d6d7e');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(s.x,s.y,17,0,7);ctx.fill();
  ctx.strokeStyle='#2e4053';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=t.main;ctx.beginPath();ctx.arc(s.x,s.y,10.5,0,7);ctx.fill();
  ctx.fillStyle=t.light;roundRect(ctx,s.x-9,s.y-3.5,18,7,3.5);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(s.x-5,s.y-6,3,0,7);ctx.fill();
}
function drawAim(ctx,G,mouse){
  const sx=SHEET.hackX,sy=SHEET.houseY,a=G.aimAngle;
  ctx.save();ctx.setLineDash([9,8]);ctx.strokeStyle=G.turn===0?'#c0392b':'#b7950b';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(sx+22,sy);
  // preview curl curve
  let px=sx+22,py=sy,vx=Math.cos(a)*10,vy=Math.sin(a)*10;
  for(let i=0;i<70;i++){vx+=(-vy)*0.0016*G.curl;vy+=(vx)*0.0016*G.curl;px+=vx;py+=vy;ctx.lineTo(px,py);}
  ctx.stroke();ctx.restore();
  drawStone(ctx,{team:G.turn,x:sx+22,y:sy});
  // weight meter
  ctx.fillStyle='rgba(7,20,34,.85)';roundRect(ctx,430,596,420,54,12);ctx.fill();
  ctx.fillStyle='#f5e6c8';ctx.font='bold 14px Georgia';ctx.textAlign='left';
  ctx.fillText('WEIGHT  '+(G.charging?Math.round(G.power*100)+'%':'hold SPACE / mouse, release to deliver'),448,618);
  ctx.fillStyle='#1c3a52';roundRect(ctx,448,626,384,13,6);ctx.fill();
  const grad=ctx.createLinearGradient(448,0,832,0);grad.addColorStop(0,'#2ecc71');grad.addColorStop(.65,'#f1c40f');grad.addColorStop(1,'#e74c3c');
  ctx.fillStyle=grad;roundRect(ctx,448,626,384*Math.max(0.02,G.power),13,6);ctx.fill();
  ctx.fillStyle='#9fc3dd';ctx.font='13px Georgia';ctx.textAlign='center';
  ctx.fillText(`Curl ${G.curl>0?'↻ in-turn':'↺ out-turn'}  (Q/E)   •   Aim with mouse / ← →   •   Sweep: hold SPACE while sliding`,640,672);
}
function drawBroom(ctx,x,y){ctx.save();ctx.translate(x,y);ctx.rotate(-0.6);
  ctx.strokeStyle='#8b5a2b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(38,-52);ctx.stroke();
  ctx.fillStyle='#f39c12';roundRect(ctx,-24,-4,48,16,5);ctx.fill();
  ctx.strokeStyle='#d68910';ctx.lineWidth=2;for(let i=-20;i<=20;i+=6){ctx.beginPath();ctx.moveTo(i,12);ctx.lineTo(i+3,24);ctx.stroke();}
  ctx.restore();}
function drawScoreboard(ctx,G){
  ctx.fillStyle='rgba(7,20,34,.92)';roundRect(ctx,70,124,1140,0,0); // spacer no-op
  // top board under title is sheet; board sits bottom-left/right instead
  board(ctx,70,688,G,0);board(ctx,1010,688,G,1);
  ctx.fillStyle='rgba(7,20,34,.92)';roundRect(ctx,520,688,240,64,12);ctx.fill();
  ctx.strokeStyle='#d4a017';ctx.lineWidth=2;roundRect(ctx,520,688,240,64,12);ctx.stroke();
  ctx.fillStyle='#f5e6c8';ctx.font='bold 19px Georgia';ctx.textAlign='center';
  ctx.fillText(`END ${G.end} / 10`,640,716);
  ctx.font='bold 14px Georgia';ctx.fillStyle=TEAMS[G.hammer].light;
  ctx.fillText(`🔨 HAMMER: ${TEAMS[G.hammer].name}`,640,740);
}
function board(ctx,x,y,G,team){const t=TEAMS[team];
  ctx.fillStyle='rgba(7,20,34,.92)';roundRect(ctx,x,y,200,64,12);ctx.fill();
  ctx.strokeStyle=t.main;ctx.lineWidth=3;roundRect(ctx,x,y,200,64,12);ctx.stroke();
  ctx.fillStyle=t.light;ctx.font='bold 15px Georgia';ctx.textAlign='left';ctx.fillText(t.name,x+14,y+24);
  ctx.fillStyle='#fff';ctx.font='bold 30px Georgia';ctx.textAlign='right';ctx.fillText(String(G.score[team]),x+184,y+42);
  // stones remaining pips
  for(let i=0;i<8;i++){ctx.fillStyle=i<G.left[team]?t.light:'rgba(255,255,255,.18)';
    ctx.beginPath();ctx.arc(x+18+i*17,y+48,6,0,7);ctx.fill();}
  if(G.turn===team&&G.phase!=='over'){ctx.fillStyle='#fff';ctx.font='bold 12px Georgia';ctx.textAlign='left';ctx.fillText('● TO PLAY',x+118,y+58);}
}
function drawMessage(ctx,G){if(!G.message)return;
  ctx.fillStyle='rgba(7,20,34,.88)';const w=ctx.measureText(G.message).width+180;
  roundRect(ctx,640-w/2,640,w,40,20);ctx.fill();
  ctx.strokeStyle='#d4a017';ctx.lineWidth=2;roundRect(ctx,640-w/2,640,w,40,20);ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 17px Georgia';ctx.textAlign='center';ctx.fillText(G.message,640,666);}
function line(ctx,x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
export {TEAMS};
