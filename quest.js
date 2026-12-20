'use strict';
const $=s=>document.querySelector(s), magic=location.search==='?wizard';
const title=magic?'Potion Quest':'Sunny Speedway';
const scene=$('#scene'), c=scene.getContext('2d');
const {oval,box,path,at,star,car,wizard,blob,flask,tree}=artwork(c);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
document.body.classList.toggle('magic',magic);
document.title=$('header span').textContent=$('h1').textContent=title;
$('#tilt').hidden=$('#arrows').hidden=magic;
$('#pad').hidden=!magic;
$('#action').textContent=magic?'CAST':'BRAKE';
$('#hint').textContent=magic?'Slide to walk • Hold CAST to throw':'Steer left or right • Hold to brake';
$('p').textContent=magic?'Follow the gold arrow. Move with the purple stick and hold CAST to throw magic bottles at the nearest monster. Find the crowned slime!':'Your car speeds up by itself. Steer around cars and collect stars. Hold BRAKE to slow down. Try turning on Tilt!';
drawCover($('#cover'),magic);
let w,h,t=0,mode='intro',muted=false,audio,motor,volume;
let keys=new Set(), pointers=new Map(), stick={x:0,y:0}, stickId=null;
function sound(){
  if(muted||!window.AudioContext)return;
  audio??=new AudioContext();
  audio.resume();
  if(!magic&&!motor){
    motor=audio.createOscillator();volume=audio.createGain();
    motor.type='triangle';volume.gain.value=0;
    motor.connect(volume).connect(audio.destination);motor.start();
  }
}
function beep(f,end,len=.18,delay=0){
  if(!audio||muted)return;
  const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+delay;
  o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(end,now+len);
  g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(.09,now+.01);
  g.gain.exponentialRampToValueAtTime(.001,now+len);
  o.connect(g).connect(audio.destination);o.start(now);o.stop(now+len);
}
function cheer(){[523,659,784,1046].forEach((f,i)=>beep(f,f,.35,i*.095))}
$('#sound').onclick=()=>{
  muted=!muted;$('#sound').textContent=muted?'🔇':'🔊';
  if(muted&&audio)audio.suspend();else{sound();beep(440,880)}
};
function resetStick(){
  stickId=null;stick={x:0,y:0};$('#knob').style.transform='';
}
function release(){
  resetStick();keys.clear();pointers.clear();
  document.querySelectorAll('.held').forEach(el=>el.classList.remove('held'));
}
function down(id){return [...pointers.values()].includes(id)}
for(const btn of document.querySelectorAll('footer button')){
  btn.onpointerdown=e=>{
    if(mode!=='play')return;
    e.preventDefault();btn.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,btn.id);btn.classList.add('held');
    if(magic)cast();
  };
  btn.onlostpointercapture=btn.onpointerup=btn.onpointercancel=e=>{
    pointers.delete(e.pointerId);
    btn.classList.toggle('held',down(btn.id));
  };
}
const pad=$('#pad');
function steer(e){
  if(stickId!==e.pointerId)return;
  const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
  const radius=r.width*.32, divisor=Math.max(radius,Math.hypot(dx,dy));
  stick={x:dx/divisor,y:dy/divisor};
  $('#knob').style.transform='translate('+stick.x*radius+'px,'+stick.y*radius+'px)';
}
pad.onpointerdown=e=>{
  if(mode!=='play'||stickId!==null)return;
  stickId=e.pointerId;pad.setPointerCapture(stickId);steer(e);
};
pad.onpointermove=steer;
pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{if(e.pointerId===stickId)resetStick()};
window.onkeydown=e=>{
  if(e.key==='Escape')pause();
  if(mode==='play'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key)){
    e.preventDefault();keys.add(e.key);
  }
};
window.onkeyup=e=>keys.delete(e.key);
function panel(state,label,description,button){
  mode=state;release();
  if(volume)volume.gain.value=0;
  $('section').hidden=false;$('#pause').disabled=true;
  $('h1').textContent=label;$('p').textContent=description;$('#go').textContent=button;
}
function pause(){if(mode==='play')panel('paused','Paused',$('#stats').textContent,'Resume ▶')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',pause);
window.addEventListener('blur',pause);
$('#pause').onclick=pause;
$('#go').onclick=()=>{
  sound();release();
  if(mode!=='paused'){reset();beep(392,784,.3)}
  mode='play';$('section').hidden=true;$('#pause').disabled=false;
};
let messageTimer;
function notice(msg){
  clearTimeout(messageTimer);
  $('#notice').hidden=false;$('#notice').textContent=msg;
  messageTimer=setTimeout(()=>$('#notice').hidden=true,3000);
}

// Project gravity onto the screen's horizontal axis, even in landscape.
let tilt=false,neutral=null,roll=null,turn=0,sensorTimer;
function center(){
  neutral=roll;turn=0;
  if(roll!==null)notice('Centered! Tilt left or right.');
}
function readTilt(e){
  if(e.beta==null||e.gamma==null)return;
  const rad=Math.PI/180,angle=(screen.orientation?.angle??window.orientation??0)*rad;
  const x=Math.cos(e.beta*rad)*Math.sin(e.gamma*rad), y=Math.sin(e.beta*rad);
  roll=Math.asin(clamp(x*Math.cos(angle)+y*Math.sin(angle),-1,1))/rad;
  if(neutral===null)center();
  const delta=roll-neutral;
  turn=Math.sign(delta)*clamp((Math.abs(delta)-3)/16,0,1);
}
function setTilt(on){
  clearTimeout(sensorTimer);
  tilt=on;roll=neutral=null;turn=0;
  $('#tilt').textContent=on?'Tilt: on':'Tilt: off';$('#center').hidden=!on;
  if(on){
    window.addEventListener('deviceorientation',readTilt);
    sensorTimer=setTimeout(()=>{
      if(roll===null){setTilt(false);notice('No motion signal. Use the arrows.')}
    },4000);
  }else{
    window.removeEventListener('deviceorientation',readTilt);
    $('#notice').hidden=true;
  }
}
$('#center').onclick=center;
$('#tilt').onclick=async()=>{
  if(tilt){setTilt(false);return}
  const sensor=window.DeviceOrientationEvent;
  try{
    if(!sensor || (sensor.requestPermission && await sensor.requestPermission()!=='granted')){
      notice('Motion unavailable. Use the arrows.');return;
    }
    setTilt(true);
  }catch{notice('Motion unavailable. Use the arrows.')}
};
function rotated(){roll=neutral=null;turn=0;release()}
screen.orientation?.addEventListener('change',rotated);
window.addEventListener('orientationchange',rotated);

let distance,speed,lateral,traffic,stars,cool,braking,steering;
const finish=1500;
function startRace(){
  distance=speed=lateral=stars=cool=steering=0;braking=false;
  traffic=[];
  for(let i=0;i<42;i++){
    const lane=((i*7+Math.floor(i/3))%3-1)*.6;
    if(i%3!==1)traffic.push({z:38+i*35,x:lane,prize:true});
    if(i%2===1)traffic.push({z:42+i*38,x:lane,v:6+i%4,color:['#ffc52b','#975af9','#0dd8b4'][i%3]});
  }
}
function race(dt){
  braking=down('action')||keys.has(' ')||keys.has('ArrowDown');
  const direction=Number(down('right')||keys.has('ArrowRight'))-Number(down('left')||keys.has('ArrowLeft'));
  steering=direction||(tilt?turn:0);
  speed=clamp(speed+dt*(braking?-38:8),0,32+distance/100);
  if(!braking&&Math.abs(lateral)>.89&&speed>16)speed=Math.max(16,speed-dt*16);
  lateral=clamp(lateral+steering*dt*1.78,-.96,.96);
  distance+=dt*speed;cool-=dt;
  if(motor&&mode==='play'){
    motor.frequency.value=55+speed*2.4;
    volume.gain.value=.014+speed*.00055;
  }
  for(const o of traffic){
    if(!o.prize)o.z+=o.v*dt;
    if(o.gone||Math.abs(o.z-distance)>3||Math.abs(o.x-lateral)>.27)continue;
    if(o.prize){
      stars++;o.gone=true;beep(760,1260);beep(1090,1600,.13,.1);
    }else if(cool<=0){
      cool=1.1;speed*=.38;o.gone=true;beep(220,52,.35);
    }
  }
  $('#stats').textContent=Math.round(speed*3.6)+' km/h   •   ⭐ '+stars+'   •   '+Math.max(0,Math.ceil(finish-distance))+' m left';
  if(distance>=finish){
    let best=t;
    try{best=Math.min(t,Number(localStorage.sunnyTime)||t);localStorage.sunnyTime=best}catch{}
    cheer();panel('done','Finish line!','⭐ '+stars+'   •   '+t.toFixed(1)+' seconds   •   Best '+best.toFixed(1)+'s','Race again');
  }
}
function road(){
  const sky=c.createLinearGradient(0,0,0,h*.3);sky.addColorStop(0,'#4cbcff');sky.addColorStop(1,'#d5faff');
  box(0,0,w,h,0,sky);
  const horizon=h*.28,ground=h*.84,span=Math.min(w*.44,h*.86);
  oval(w*.78,h*.13,h*.074,h*.074,'#fff7a2');
  for(let i=0;i<7;i++)oval(w*i/6,horizon,w*.17,h*(.05+.07*Math.sin(i*2)**2),i%2?'#4aaf88':'#67c988');
  box(0,horizon,w,h-horizon,0,'#83d34d');
  const bend=Math.sin(distance/105)*w*.14;
  function project(z){
    const p=20/(20+z);
    return {x:w/2+bend*(1-p)**2,y:horizon+(ground-horizon)*p,r:span*p};
  }
  function strip(a,b,x1,x2,color){
    c.fillStyle=color;c.beginPath();
    c.moveTo(a.x+a.r*x1,a.y);c.lineTo(a.x+a.r*x2,a.y);
    c.lineTo(b.x+b.r*x2,b.y);c.lineTo(b.x+b.r*x1,b.y);c.fill();
  }
  const offset=distance%4;
  strip(project(260-offset),project(1e6),-1,1,'#50617e');
  for(let i=64;i>=-2;i--){
    const z=i*4-offset,a=project(z),b=project(z+4);
    const odd=(i+Math.floor(distance/4))%2;
    strip(a,b,-1.08,1.08,odd?'#fff9e1':'#ff5957');
    strip(a,b,-1,1,odd?'#526482':'#50617e');
    if(odd)for(const x of [-.3,.3])strip(a,b,x-.012,x+.012,'#fff9cf');
    if((i+Math.floor(distance/4))%4===0){
      for(const side of [-1,1])tree(a.x+side*a.r*1.33,a.y,a.r/97);
    }
  }
  if(finish-distance<200){
    for(let row=0;row<3;row++)for(let col=0;col<16;col++){
      const z=finish-distance+row*1.8;
      strip(project(z),project(z+1.8),col/8-1,(col+1)/8-1,(row+col)%2?'#19263f':'white');
    }
  }
  for(const o of traffic.filter(o=>!o.gone&&o.z>distance-5&&o.z<distance+220).sort((a,b)=>b.z-a.z)){
    const p=project(o.z-distance),x=p.x+p.r*o.x;
    if(o.prize)star(x,p.y-p.r*.05,p.r/220);
    else car(x,p.y,p.r/300,o.color);
  }
  if(cool<=0||Math.floor(t*10)%2)car(w/2+span*lateral,ground,span/295,'#ff344b',braking,.08*steering);
  box(w*.1,9,w*.8,9,4,'#16345055');box(w*.1,9,w*.8*Math.min(1,distance/finish),9,4,'#ffe45c');
}

// Potion Quest. The path leads between three slime camps and a crowned guardian.
const camps=[[330,420],[1040,270],[1420,950],[570,1080]];
let hero,enemies,bottles,fx,level,hearts,xp,immune,wait,walking,scenery;
function startQuest(){
  hero={x:170,y:530};level=1;hearts=5;xp=immune=wait=walking=0;
  enemies=[];bottles=[];fx=[];scenery=[];
  camps.forEach(([x,y],camp)=>{
    const count=camp===3?1:3;
    for(let i=0;i<count;i++){
      const boss=camp===3;
      const hp=boss?12:camp+1;
      enemies.push({x:x+(boss?0:85*Math.cos(i*2.1)),y:y+(boss?0:85*Math.sin(i*2.1)),hp,max:hp,boss,camp,hit:0});
    }
  });
  for(let i=0;i<230;i++){
    const x=(i*719)%1800,y=(i*i*29+431*i)%1400;
    if(camps.every(([cx,cy])=>Math.hypot(x-cx,y-cy)>155))scenery.push({x,y,size:.65+i%6*.095});
  }
}
function nearest(from){
  let target=null;
  for(const m of enemies){
    if(m.boss&&enemies.length>1)continue;
    if(!target||dist(m,from)<dist(target,from))target=m;
  }
  return target;
}
function cast(){
  if(wait>0||mode!=='play')return;
  const target=nearest(hero);
  if(!target)return;
  bottles.push({x:hero.x,y:hero.y-10,target,age:0});
  beep(390,940,.13);wait=.44-.045*level;
}
function burstAt(m,color){
  for(let i=0;i<12;i++)fx.push({x:m.x,y:m.y,dx:Math.cos(i*.524)*145,dy:Math.sin(i*.524)*145,life:.37,color});
}
function quest(dt){
  const dx=stick.x+Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
  const dy=stick.y+Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
  const length=Math.hypot(dx,dy), step=dt*205/Math.max(1,length);
  if(length>.1){
    hero.x=clamp(hero.x+dx*step,35,1765);hero.y=clamp(hero.y+dy*step,55,1360);
    walking+=dt*15;
  }
  wait-=dt;immune-=dt;
  if(down('action')||keys.has(' '))cast();
  for(const m of enemies){
    m.hit-=dt;
    const d=dist(m,hero)||1;
    if(d<305&&(!m.boss||enemies.length===1)){
      const pace=dt*(36+12*m.camp)/d;
      m.x+=(hero.x-m.x)*pace;m.y+=(hero.y-m.y)*pace;
      if(d<(m.boss?50:33)&&immune<=0){
        hearts--;immune=1.65;beep(230,60,.35);
        m.x=clamp(m.x+(m.x-hero.x)*90/d,30,1770);
        m.y=clamp(m.y+(m.y-hero.y)*90/d,35,1360);
        if(!hearts){panel('done','Try again!','You found '+xp+' slimes. Keep moving as you cast!','Play again');return}
      }
    }
  }
  for(const b of bottles){
    b.age+=dt;
    if(!enemies.includes(b.target))b.target=nearest(b);
    const m=b.target,d=dist(b,m)||1;
    b.x+=(m.x-b.x)/d*dt*490;b.y+=(m.y-b.y)/d*dt*490;
    if(d<(m.boss?42:24)){
      b.age=2;m.hp-=level>=3?2:1;m.hit=.15;
      burstAt(m,'#f7ff97');beep(840,245);
      if(m.hp<=0){
        enemies.splice(enemies.indexOf(m),1);xp++;
        if(!enemies.length){cheer();panel('done','Grove saved!','You defeated all 10 slimes and won the golden crown!','Play again');return}
        if(xp%3===0){
          level++;hearts=Math.min(5,hearts+1);cheer();
          notice(level===4?'Crowned slime unlocked!':'Level '+level+' • Stronger magic!');
        }
      }
    }
  }
  bottles=bottles.filter(b=>b.age<.77);
  for(const f of fx){f.life-=dt;f.x+=dt*f.dx;f.y+=dt*f.dy}
  fx=fx.filter(f=>f.life>0);
  $('#stats').textContent='Lv '+level+'  •  '+xp+'/10  •  '+'❤️'.repeat(hearts);
}
function map(){
  const scale=clamp(Math.min(w,h)/530,.65,1.75);
  const width=w/scale,height=h/scale;
  const cx=hero.x-width/2,cy=hero.y-height/2;
  const visible=o=>o.x>cx-70&&o.x<cx+width+70&&o.y>cy-60&&o.y<cy+height+100;
  c.save();c.scale(scale,scale);c.translate(-cx,-cy);
  box(cx,cy,width,height,0,'#46bed2');
  for(let i=0;i<100;i++)box(i*177%2600-400+Math.sin(t+i)*6,i*89%2100-300,28,4,2,'#8ae4e6');
  box(-14,-14,1828,1428,52,'#ffe69a');
  box(0,0,1800,1400,40,'#93d665');
  c.lineCap='round';c.lineJoin='round';c.lineWidth=82;c.strokeStyle='#f4d68d';
  c.beginPath();c.moveTo(100,575);
  for(const [x,y] of camps)c.lineTo(x,y);
  c.stroke();
  for(let i=0;i<480;i++){
    const x=20+i*113%1760,y=20+i*893%1360;
    if(x<cx||y<cy||x>cx+width||y>cy+height)continue;
    oval(x,y,6,3,i%3?'#62b76b88':'#fff5a6');oval(x+6,y-3,3,4,'#6fbd5b88');
  }
  for(const o of scenery)if(visible(o))tree(o.x,o.y,o.size);
  const target=nearest(hero);
  for(const m of enemies){
    if(!visible(m))continue;
    if(m.boss&&enemies.length>1)c.globalAlpha=.43;
    blob(m.x,m.y+Math.sin(t*4+m.x*.02)*4,(m.boss?1.8:1)*(m.hit>0?.82:1),m.boss);
    c.globalAlpha=1;
    const y=m.y-(m.boss?75:35);
    box(m.x-20,y,40,6,3,'#56364d');box(m.x-20,y,40*m.hp/m.max,6,3,'#ff7992');
  }
  for(const b of bottles)flask(b.x,b.y,1,t*12);
  for(const f of fx)oval(f.x,f.y,12*f.life,12*f.life,f.color);
  if(immune>0)oval(hero.x,hero.y-10,40,45,'#9ffeffa0');
  wizard(hero.x,hero.y,1,Math.sin(walking)*3);
  if(target&&dist(hero,target)>150){
    const a=Math.atan2(target.y-hero.y,target.x-hero.x);
    at(hero.x+Math.cos(a)*88,hero.y+Math.sin(a)*88,1,a);
    path('M24 0L-9 -16L-3 0L-9 16Z','#915312');path('M19 0L-5 -12L1 0L-5 12Z','#ffea43');c.restore();
  }
  c.restore();
  // A small overview keeps distant camps visible without covering the player.
  const size=Math.min(128,w*.23,h*.29),s=size/1800;
  at(w-size-15,14,s);
  box(-45,-45,1890,1490,100,'#fffcdc');box(0,0,1800,1400,80,'#276953');
  for(const m of enemies)oval(m.x,m.y,54,54,m.boss?'#ffd546':'#ff7586');
  oval(hero.x,hero.y,87,87,'#231450');oval(hero.x,hero.y,61,61,'white');
  c.restore();
}
function reset(){
  t=0;
  if(magic){startQuest();quest(0)}
  else{startRace();race(0)}
}
function draw(){if(magic)map();else road()}
function resize(){
  w=scene.clientWidth;h=scene.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(2,devicePixelRatio);
  scene.width=w*dpr;scene.height=h*dpr;c.setTransform(dpr,0,0,dpr,0,0);
  draw();
}
let last=0;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(mode==='play'){
    t+=dt;
    if(magic)quest(dt);else race(dt);
    draw();
  }
  requestAnimationFrame(frame);
}
reset();resize();new ResizeObserver(resize).observe(scene);requestAnimationFrame(frame);
