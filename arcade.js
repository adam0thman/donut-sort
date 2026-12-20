'use strict';
const $ = s => document.querySelector(s);
const space = location.search === '?patrol';
const title = space ? 'Star Patrol' : 'Bubble Pop';
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const colors = ['#ff82b8','#61f2c0','#ffda52','#bfa2ff'];
document.body.classList.toggle('space',space);
document.title = $('strong').textContent = $('h1').textContent = title;
$('img').src = space ? 'patrol.svg' : 'bubble.svg';
$('p').textContent = space ? 'Slide left and right to aim. Dodge pink comets. Hit aliens to earn Triple Shot and Rapid Fire!' :
  'Tap the smiling bubbles before they float away. They get faster! Gold bubbles give 3 stars.';
canvas.setAttribute('aria-label',$('p').textContent);

let audio, muted = false;
function unlock(){
  if(muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  if(audio.state !== 'running') audio.resume();
}
function tone(from,to,length,volume=.08,delay=0,type='sine'){
  if(!audio || muted) return;
  const osc=audio.createOscillator(), gain=audio.createGain(), start=audio.currentTime+delay;
  osc.type=type;
  osc.frequency.setValueAtTime(from,start);
  osc.frequency.exponentialRampToValueAtTime(to,start+length);
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.linearRampToValueAtTime(volume,start+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,start+length);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start+length);
}
function chime(){
  [523,659,784,1047].forEach((f,i)=>tone(f,f,.38,.1,i*.105));
}
$('#sound').onclick=()=>{
  muted=!muted;
  $('#sound').textContent=muted?'🔇':'🔊';
  unlock();
  tone(550,880,.18);
};

let w,h,unit,ship,aim;
let state='intro', score=0, stage=1, hearts=3, time=0, spawn=0, shot=0, comet=0, shield=0;
let targets=[], bolts=[], rocks=[], sparks=[], keys=new Set();
let boost=0, hitsUntilBoost=5, triple=false, phase=0;
function upgrade(){
  triple=!triple;
  boost=6;
  hitsUntilBoost=5+Math.floor(Math.random()*3);
  burst(ship,h-65*unit,'#ffe258');
  [440,660,880].forEach((f,i)=>tone(f,f*1.4,.22,.08,i*.075));
}
function resize(){
  const ratio=Math.min(devicePixelRatio,2);
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width || !height) return;
  const sx=width/(w||width), sy=height/(h||height);
  w=width;h=height;
  unit=Math.min(1.4,Math.max(.76,Math.min(w/600,h/500)));
  ship=ship==null?w/2:ship*sx;
  aim=aim==null?w/2:aim*sx;
  for(const obj of [...targets,...bolts,...rocks,...sparks]){
    obj.x*=sx;obj.y*=sy;
  }
  canvas.width=w*ratio;canvas.height=h*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  draw();
}
function hud(){
  $('#points').textContent='⭐ '+score;
  $('#level').textContent=(space?'Wave ':'Round ')+stage+'/3';
  $('#left').textContent=space?'❤️'.repeat(hearts):Math.max(0,Math.ceil(20-time))+'s';
}
function panel(mode,heading,body,button){
  state=mode;
  $('h1').textContent=heading;
  $('p').textContent=body;
  $('#go').textContent=button;
  $('section').hidden=false;
  $('#pause').disabled=true;
  keys.clear();
}
function pause(){
  if(state==='playing') panel('paused','Paused','⭐ '+score,'Resume ▶');
}
$('#pause').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden) pause()});
window.addEventListener('pagehide',pause);
function finish(won){
  const complete=won && stage===3;
  let best=score;
  try{
    best=Math.max(score,Number(localStorage.getItem(title))||0);
    localStorage.setItem(title,best);
  }catch{}
  if(won) chime();
  panel(won&&!complete?'next':'over',complete?'You did it!':won?(space?'Wave clear!':'Great popping!'):'Nice flying!',
    '⭐ '+score+'   ·   🏆 Best '+best,won&&!complete?'Next ▶':'Play again');
}
function begin(){
  unlock();
  if(state!=='paused'){
    if(state==='next') stage++;
    else {score=0;stage=1;hearts=3;boost=0;hitsUntilBoost=5;triple=false}
    phase=0;
    time=spawn=shot=shield=0;comet=2;
    ship=aim=w/2;
    targets=[];bolts=[];rocks=[];sparks=[];
    if(space){
      for(let row=0;row<=stage;row++){
        for(let col=0;col<5;col++) targets.push({row,col,x:0,y:0});
      }
      formation();
    }else{
      for(let i=0;i<3;i++){
        addBubble();
        targets[i].x=w*(.18+i*.32);
        targets[i].y=h*(.62+.14*Math.cos(i*4));
      }
    }
    tone(392,784,.25);
  }
  state='playing';
  $('section').hidden=true;
  $('#pause').disabled=false;
  hud();
}
$('#go').onclick=begin;
function burst(x,y,color,label){
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7, speed=(60+Math.random()*150)*unit;
    sparks.push({x,y,vx:Math.sin(a)*speed,vy:Math.cos(a)*speed,life:.46,color:i%2?color:'white'});
  }
  if(label) sparks.push({x,y,vx:0,vy:-95,life:.65,color:'white',label});
}
function pointer(e){
  if(state!=='playing') return;
  const rect=canvas.getBoundingClientRect(), x=e.clientX-rect.left,y=e.clientY-rect.top;
  if(space){aim=x;return}
  for(let i=targets.length-1;i>=0;i--){
    const b=targets[i];
    if(Math.hypot(x-b.x,y-b.y)>b.r+6) continue;
    targets.splice(i,1);
    const points=b.color===2?3:1;
    score+=points;
    burst(b.x,b.y,colors[b.color],'+'+points);
    const pitch=330+60*(score%6);
    tone(pitch,pitch*2.8,.13,.17);
    tone(220,70,.1,.09);
    if(points===3) tone(1047,1568,.24,.08,.09);
    hud();
    break;
  }
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer(e)};
canvas.onpointermove=e=>{if(space && canvas.hasPointerCapture(e.pointerId))pointer(e)};
window.onkeydown=e=>{if(e.key==='Escape')pause();keys.add(e.key)};
window.onkeyup=e=>keys.delete(e.key);

function addBubble(){
    const r=Math.max(32,(52-stage*6+Math.random()*8)*unit);
    targets.push({x:r+(w-r*2)*Math.random(),y:h+r,r,color:Math.floor(Math.random()*4),
      speed:.94+.12*Math.random(),phase:Math.random()*6});
}
function bubbles(dt){
  if(time>=20){hud();finish(true);return}
  const progress=(stage-1+time/20)/3;
  if((spawn-=dt)<=0){
    spawn=.79-.54*progress;
    addBubble();
  }
  for(const b of targets){
    b.y-=b.speed*h*(.18+.32*progress)*dt;
    b.x=Math.max(b.r,Math.min(w-b.r,b.x+Math.cos(time*2+b.phase)*(42+50*progress)*dt));
  }
  targets=targets.filter(b=>b.y>-b.r);
  if(Math.floor(time)!==Math.floor(time-dt)) hud();
}
function formation(){
  for(const t of targets){
    t.x=w*(.18+t.col*.16+.095*Math.sin(phase));
    t.y=h*(.095+.105*t.row+.024*Math.sin(phase*1.4+t.col));
  }
}
function patrol(dt){
  const cleared=1-targets.length/(5*(stage+1));
  const pace=(stage-1+Math.min(1,cleared*.8+time/50))/3;
  phase+=dt*(1.25+2.5*pace);
  boost=Math.max(0,boost-dt);
  formation();
  const dir=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
  if(dir) aim=ship+dir*w*dt;
  aim=Math.max(32*unit,Math.min(w-32*unit,aim));
  ship+=Math.sign(aim-ship)*Math.min(Math.abs(aim-ship),w*dt*1.7);
  const y=h-62*unit;
  shield-=dt;
  if((shot-=dt)<=0){
    shot=(boost && !triple ? .12 : .27)*(1-.26*pace);
    for(const offset of boost && triple ? [-1,0,1] : [0]){
      bolts.push({x:ship+offset*22*unit,y:y-20*unit,vx:offset*w*.13,gold:boost>0});
    }
    tone(boost?1320:920,300,.1,.025,0,'triangle');
  }
  if((comet-=dt)<=0){
    const t=targets[Math.floor(Math.random()*targets.length)];
    rocks.push({x:t.x,y:t.y});
    comet=1.68-.98*pace;
  }
  for(const b of bolts){
    b.x+=(b.vx||0)*dt;
    b.y-=dt*h*(1.2+.45*pace);
    const i=targets.findIndex(t=>Math.abs(t.x-b.x)<27*unit && Math.abs(t.y-b.y)<22*unit);
    if(i<0) continue;
    const [t]=targets.splice(i,1);
    b.y=-100;
    burst(t.x,t.y,colors[t.row],'+10');
    tone(520,85,.23,.11,0,'triangle');
    score+=10;hud();
    if(!boost && --hitsUntilBoost===0) upgrade();
    if(!targets.length){finish(true);return}
  }
  bolts=bolts.filter(b=>b.y>0);
  for(const r of rocks){
    r.y+=dt*h*(.32+.33*pace);
    if(shield<=0 && Math.hypot(ship-r.x,y-r.y)<33*unit){
      r.y=h+50;
      shield=1.6;
      burst(ship,y,'#ff758f');
      tone(210,45,.48,.13,0,'triangle');
      hearts--;hud();
      if(!hearts){finish(false);return}
    }
  }
  rocks=rocks.filter(r=>r.y<h+20);
}

function dot(x,y,r,color){
  ctx.fillStyle=color;
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function path(d,color){
  ctx.fillStyle=color;
  ctx.fill(new Path2D(d));
}
function sprite(x,y,size){
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);
}
function bubble(b){
  sprite(b.x,b.y,b.r/50);
  dot(0,0,50,'white');
  dot(0,0,47,colors[b.color]);
  path('M-41 14 Q0 55 41 14 Q0 73 -41 14','#ffffff69');
  path('M-38 -14 Q-32 -36 -10 -38 Q-5 -36 -11 -31 Q-26 -27 -31 -12 Q-37 -8 -38 -14','white');
  dot(1,-36,3,'white');
  for(const x of [-16,16]){
    dot(x,1,5,'#382458');dot(x-1,0,1.6,'white');
    dot(x*1.5,10,4,'#ef478176');
  }
  path('M-9 10 Q0 15 9 10 Q0 29 -9 10','#382458');
  ctx.restore();
}
function drawSpace(){
  for(const t of targets){
    sprite(t.x,t.y,unit);
    ctx.rotate(.12*Math.sin(time*3+t.col));
    path('M-11 -10L-19 -21L-15 -22L-6 -13H6L15 -22L19 -21L11 -10',colors[t.row]);
    for(const x of [-14,0,14])dot(x,10+Math.sin(x+time*6)*2,6,colors[t.row]);
    ctx.beginPath();ctx.roundRect(-24,-15,48,29,15);ctx.fill();
    ctx.fillStyle='#292550';ctx.beginPath();ctx.roundRect(-18,-10,36,19,10);ctx.fill();
    for(const x of [-7,7])dot(x,0,3.8,'white');
    ctx.restore();
  }
  for(const b of bolts){
    dot(b.x,b.y,7*unit,b.gold?'#ffc63777':'#4ffcff55');
    dot(b.x,b.y,4*unit,b.gold?'#ffe858':'#abffff');
  }
  for(const r of rocks){
    sprite(r.x,r.y,unit);
    path('M-10 0L0 -34 10 0','#ff478e');
    dot(0,0,11,'#ff478e');dot(0,0,7,'#fff0ff');
    ctx.restore();
  }
  if(boost){
    ctx.fillStyle='#ffda55';
    ctx.fillRect(0,h-6,w*boost/6,6);
    ctx.textAlign='center';ctx.font='bold 17px system-ui';
    ctx.fillText((triple?'Triple Shot':'Rapid Fire')+'  '+Math.ceil(boost)+'s',w/2,h-14);
  }
  sprite(ship,h-62*unit,unit);
  if(boost){
    dot(0,0,35,'#ffed6533');
    for(const x of [-22,22]) dot(x,-10,6,'#ffe45b');
  }
  if(shield>0)dot(0,0,39,'#61f5ff66');
  path('M-18 18Q-42 -10 -12 -12L0 0 12 -12Q42 -10 18 18Z','#ff75b6');
  path('M0 -33Q22 -15 14 17H-14Q-22 -15 0 -33','white');
  dot(0,-6,10,'#354286');dot(0,-7,6,'#61f5ff');
  path('M-9 20L0 '+(35+5*Math.sin(time*30))+' 9 20','#ffd64d');
  ctx.restore();
}
const specks=Array.from({length:80},()=>[Math.random(),Math.random(),Math.random()*2+.6]);
function draw(){
  ctx.clearRect(0,0,w,h);
  for(const [x,y,r] of specks){
    dot(x*w,(y*h+(space?1:-1)*time*r*7+h*4)%h,r,space?'#ffffffaa':'#ffffff55');
  }
  if(space) drawSpace();
  else {
    for(let i=0;i<6;i++){
      sprite(((time*19+i*173)%(w+100))-50,h*(.18+.12*i)+Math.sin(time+i)*8,unit);
      path('M-14 0 Q4 -17 21 0 Q4 17 -14 0 L-26 10 L-26 -10Z','#06649e30');
      ctx.restore();
    }
    for(let i=0;i<13;i++){
      const x=w*i/12;
      dot(x,h+25,50+18*Math.cos(i*2),'#22549c');
      dot(x,h+37,48+10*Math.sin(i*3),'#183d85');
    }
    for(const [x,size] of [[.09,1],[.16,.6],[.83,.75],[.9,1.15]]){
      sprite(w*x,h,size*unit);
      path('M-8 0 Q-40 -30 -28 -67 Q-22 -37 -7 -33 Q-20 -80 5 -103 Q-3 -47 6 -29 Q25 -51 29 -70 Q41 -35 12 0',x<.5?'#1ec5ac':'#0ca8b1');
      ctx.restore();
    }
    targets.forEach(bubble);
  }
  for(const p of sparks){
    ctx.globalAlpha=Math.min(1,p.life*4);
    if(p.label){
      ctx.textAlign='center';ctx.font='900 29px system-ui';
      ctx.fillStyle='#342366';ctx.fillText(p.label,p.x,p.y+3);
      ctx.fillStyle='white';ctx.fillText(p.label,p.x,p.y);
    }else dot(p.x,p.y,12*p.life,p.color);
  }
  ctx.globalAlpha=1;
}
let last=0;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);
  last=now;
  if(state==='playing'){
    time+=dt;
    if(space) patrol(dt);else bubbles(dt);
    for(const p of sparks){
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
      if(!p.label)p.vy+=310*dt;
    }
    sparks=sparks.filter(p=>p.life>0);
    draw();
  }
  requestAnimationFrame(frame);
}
resize();
new ResizeObserver(resize).observe(canvas);
hud();
requestAnimationFrame(frame);
