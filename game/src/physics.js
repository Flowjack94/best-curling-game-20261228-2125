// Stone physics: sliding friction, curl, sweeping and elastic collisions.
export const SHEET={x:70,y:150,w:1140,h:520,hackX:170,houseX:1020,houseY:410,houseR:150,stoneR:17};
export function makeStone(team,x,y){return{team,x,y,vx:0,vy:0,spin:1,alive:true,moving:false,trail:[]};}
export function stepStones(stones,sweeping,dt){
  for(const s of stones){if(!s.alive)continue;const sp=Math.hypot(s.vx,s.vy);s.moving=sp>4;
    if(sp>0){const fric=(sweeping&&s.moving?26:58)*dt;const ns=Math.max(0,sp-fric);
      const curl=(sweeping?7:20)*s.spin*dt*(sp>40?1:sp/40);
      const px=-s.vy/sp,py=s.vx/sp;
      s.vx=s.vx/sp*ns+px*curl;s.vy=s.vy/sp*ns+py*curl;
      s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(s.moving&&Math.random()<0.7)s.trail.push({x:s.x,y:s.y,a:0.55});
      if(s.trail.length>90)s.trail.shift();
      if(s.x<SHEET.x+10||s.x>SHEET.x+SHEET.w-5||s.y<SHEET.y+14||s.y>SHEET.y+SHEET.h-14){s.alive=false;s.vx=s.vy=0;}
    }}
  for(let i=0;i<stones.length;i++)for(let j=i+1;j<stones.length;j++){
    const a=stones[i],b=stones[j];if(!a.alive||!b.alive)continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=SHEET.stoneR*2;
    if(d>0&&d<min){const nx=dx/d,ny=dy/d,overlap=(min-d)/2;
      a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
      const rvx=b.vx-a.vx,rvy=b.vy-a.vy,vn=rvx*nx+rvy*ny;
      if(vn<0){const imp=-vn*0.92;a.vx-=imp*nx;a.vy-=imp*ny;b.vx+=imp*nx;b.vy+=imp*ny;
        a.spin*=-0.6;b.spin*=-0.6;window.__clack&&window.__clack(Math.min(1,-vn/260));}}}
  return stones.some(s=>s.alive&&Math.hypot(s.vx,s.vy)>4);
}
export function scoreEnd(stones){
  const inHouse=stones.filter(s=>s.alive&&Math.hypot(s.x-SHEET.houseX,s.y-SHEET.houseY)<=SHEET.houseR+SHEET.stoneR)
    .sort((a,b)=>Math.hypot(a.x-SHEET.houseX,a.y-SHEET.houseY)-Math.hypot(b.x-SHEET.houseX,b.y-SHEET.houseY));
  if(!inHouse.length)return{team:-1,points:0,shot:null};
  const team=inHouse[0].team;let points=0;
  for(const s of inHouse){if(s.team===team)points++;else break;}
  return{team,points,shot:inHouse[0]};
}
