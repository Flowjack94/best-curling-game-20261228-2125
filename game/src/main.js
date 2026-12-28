// Granite & Gold — full curling match: 10 ends, 8 stones each, hammer, AI skip, sweeping.
import {SHEET,makeStone,stepStones,scoreEnd} from './physics.js';
import {drawGame,TEAMS} from './render.js';
const canvas=document.getElementById('rink'),ctx=canvas.getContext('2d');
const G={stones:[],score:[3,2],left:[8,8],end:7,hammer:1,turn:0,phase:'aim',
  aimAngle:0,curl:1,power:0.55,charging:false,sweeping:false,active:null,
  message:'Your stone — aim for the button, or take out Gold!',brushTrail:[],thrown:0};
let mouse={x:1020,y:410},keys={},last=performance.now(),aiTimer=0,endTimer=0;
// WebAudio: granite clack + sweeping hush, all synthesized.
let AC=null;function audio(){if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();return AC;}
window.__clack=v=>{try{const ac=audio(),o=ac.createOscillator(),g=ac.createGain();
  o.frequency.value=1900+Math.random()*700;g.gain.setValueAtTime(0.16*v,ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.12);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+0.13);}catch(e){}};
function deliver(team,angle,power,curl){
  const s=makeStone(team,SHEET.hackX+22,SHEET.houseY);s.spin=curl;
  const speed=210+power*430;s.vx=Math.cos(angle)*speed;s.vy=Math.sin(angle)*speed;
  G.stones.push(s);G.active=s;G.left[team]--;G.thrown++;G.phase='slide';G.power=0.55;G.charging=false;
  G.message=team===0?'Sliding… hold SPACE to sweep and bend it!':'Gold delivers…';
}
function aiShot(){
  // Skip's plan: take out the shot stone if Red counts, else draw to the button / guard.
  const res=scoreEnd(G.stones);const jitter=()=>(Math.random()-0.5)*0.012;
  let tx=SHEET.houseX,ty=SHEET.houseY,power=0.52+Math.random()*0.05;
  if(res.shot&&res.team===0){tx=res.shot.x;ty=res.shot.y;power=0.78+Math.random()*0.08;G.message='Gold calls the take-out!';}
  else if(G.left[1]===8){tx=SHEET.houseX-190;ty=SHEET.houseY-40;power=0.42;G.message='Gold puts up a guard.';}
  else G.message='Gold draws to the button…';
  const angle=Math.atan2(ty-SHEET.houseY,tx-(SHEET.hackX+22))+jitter();
  deliver(1,angle,power,Math.random()<0.5?1:-1);
}
function finishStone(){
  G.active=null;G.sweeping=false;
  if(G.left[0]===0&&G.left[1]===0){const r=scoreEnd(G.stones);
    if(r.team>=0){G.score[r.team]+=r.points;G.hammer=1-r.team;
      G.message=`${TEAMS[r.team].name} scores ${r.points} in end ${G.end}!`;}
    else G.message=`Blank end ${G.end} — hammer stays with ${TEAMS[G.hammer].name}.`;
    G.phase='end';endTimer=2.6;return;}
  G.turn=1-G.turn;G.phase='aim';
  const r=scoreEnd(G.stones);
  G.message=r.shot?`${TEAMS[r.team].name} lying ${r.points}. ${G.turn===0?'Your stone.':'Gold to play.'}`
    :(G.turn===0?'Your stone — draw one in!':'Gold to play…');
  if(G.turn===1)aiTimer=1.1;
}
function nextEnd(){
  if(G.end>=10){G.phase='over';
    G.message=G.score[0]===G.score[1]?`Tied ${G.score[0]}–${G.score[1]}! Press R for a rematch.`
      :`${TEAMS[G.score[0]>G.score[1]?0:1].name} wins ${Math.max(...G.score)}–${Math.min(...G.score)}! Press R to play again.`;
    return;}
  G.end++;G.stones=[];G.left=[8,8];G.turn=1-G.hammer;G.phase='aim';
  G.message=`End ${G.end} — ${TEAMS[G.hammer].name} has the hammer 🔨`;
  if(G.turn===1)aiTimer=1.2;
}
function reset(){G.stones=[];G.score=[0,0];G.left=[8,8];G.end=1;G.hammer=0;G.turn=1;G.phase='aim';
  G.message='End 1 — Gold throws first, you hold the hammer 🔨';aiTimer=1.2;}
// Demo scenes for screenshots (?shot=aim|slide|sweep|score): real game state, real renders.
function demo(kind){
  const put=(t,x,y)=>{const s=makeStone(t,x,y);G.stones.push(s);return s;};
  put(0,1006,398);put(1,1052,436);put(0,968,452);put(1,1096,372);put(0,846,352);put(1,892,478);
  G.left=[4,5];
  if(kind==='aim'){G.turn=0;G.aimAngle=-0.035;G.power=0.62;G.message='Draw to the button — or peel the Gold stone out?';}
  if(kind==='slide'||kind==='sweep'){const s=put(0,700,392);s.vx=330;s.vy=-26;s.spin=1;G.active=s;G.phase='slide';G.turn=0;
    for(let i=0;i<26;i++)s.trail.push({x:700-i*17,y:392+i*1.4,a:0.55});
    G.sweeping=kind==='sweep';
    if(G.sweeping)for(let i=0;i<16;i++)G.brushTrail.push({x:716-i*15,y:382+i*2,a:0.85-i*0.045});
    G.message=G.sweeping?'SWEEP! HARD! The line is bending…':'Stone curling toward the house…';}
  if(kind==='score'){put(0,1022,412);put(0,990,382);G.left=[0,0];G.phase='end';endTimer=99;
    G.message='GRANITE RED scores 3 in end 7! 🔨 Hammer to Gold';}
}
const shot=new URLSearchParams(location.search).get('shot');
if(shot)demo(shot);
canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect();
  mouse.x=(e.clientX-r.left)*1280/r.width;mouse.y=(e.clientY-r.top)*800/r.height;
  if(G.phase==='aim'&&G.turn===0)G.aimAngle=Math.atan2(mouse.y-SHEET.houseY,mouse.x-(SHEET.hackX+22));});
canvas.addEventListener('mousedown',()=>{if(G.phase==='aim'&&G.turn===0)G.charging=true;});
addEventListener('mouseup',()=>{if(G.charging&&G.phase==='aim'&&G.turn===0)deliver(0,G.aimAngle,G.power,G.curl);});
addEventListener('keydown',e=>{keys[e.code]=true;
  if(e.code==='KeyQ')G.curl=-1;if(e.code==='KeyE')G.curl=1;
  if(e.code==='ArrowLeft')G.aimAngle-=0.008;if(e.code==='ArrowRight')G.aimAngle+=0.008;
  if(e.code==='KeyR')reset();
  if(e.code==='Space'){e.preventDefault();if(G.phase==='aim'&&G.turn===0)G.charging=true;}});
addEventListener('keyup',e=>{keys[e.code]=false;
  if(e.code==='Space'&&G.charging&&G.phase==='aim'&&G.turn===0)deliver(0,G.aimAngle,G.power,G.curl);});
function frame(now){const dt=Math.min(0.033,(now-last)/1000);last=now;
  if(!shot){
    if(G.charging){G.power+=dt*0.75;if(G.power>1)G.power=0.15;}
    G.sweeping=G.phase==='slide'&&G.turn===0&&(keys['Space']||mouse.down);
    if(G.sweeping&&G.active){G.brushTrail.push({x:G.active.x+34,y:G.active.y-26,a:0.9});
      if(G.brushTrail.length>22)G.brushTrail.shift();}
    for(const t of G.brushTrail)t.a-=dt*1.6;G.brushTrail=G.brushTrail.filter(t=>t.a>0);
    if(G.phase==='slide'){const moving=stepStones(G.stones,G.sweeping,dt);
      if(!moving)finishStone();}
    if(G.phase==='aim'&&G.turn===1){aiTimer-=dt;if(aiTimer<=0)aiShot();}
    if(G.phase==='end'){endTimer-=dt;if(endTimer<=0)nextEnd();}
  }else if(G.phase==='slide'){stepStones(G.stones,G.sweeping,dt*0.25);}
  drawGame(ctx,G,mouse);requestAnimationFrame(frame);}
canvas.addEventListener('mousedown',()=>mouse.down=true);
addEventListener('mouseup',()=>mouse.down=false);
requestAnimationFrame(frame);
