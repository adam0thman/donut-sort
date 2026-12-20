// Vector artwork shared by the picker and both games.
function artwork(c){
  function oval(x,y,rx,ry,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fill();
  }
  function box(x,y,w,h,r,color){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function path(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
  function at(x,y,size,rotate=0){c.save();c.translate(x,y);c.scale(size,size);c.rotate(rotate)}
  function star(x,y,size){
    at(x,y,size);path('M0 -20L6 -7L21 -6L10 5L13 20L0 13L-13 20L-10 5L-21 -6L-6 -7Z','#e99517');
    c.translate(0,-3);path('M0 -20L6 -7L21 -6L10 5L13 20L0 13L-13 20L-10 5L-21 -6L-6 -7Z','#ffe149');
    oval(-4,-5,4,3,'#fffaac');c.restore();
  }
  function car(x,y,size,color,brake=false,tilt=0){
    at(x,y,size,tilt);oval(0,22,56,12,'#17213966');
    for(const sign of [-1,1]){
      box(sign*37-10,1,20,31,6,'#18233b');
      box(sign*48-7,-10,14,9,4,color);
    }
    path('M-47 10L-30 -29Q-26 -35 -15 -35H15Q26 -35 30 -29L47 10Z',color);
    path('M-33 -6L-24 -26H24L33 -6Z','#153353');
    path('M-29 -10L-22 -24H13L-8 -10Z','#78d5f5');
    box(-49,-4,98,26,9,color);box(-42,15,84,10,5,'#233553');
    box(-9,-4,18,19,1,'#fff5da');box(-2,-4,4,19,0,color);
    for(const sign of [-1,1]){
      box(sign*32-12,1,24,10,4,'#80163b');
      box(sign*32-10,3,20,6,3,brake?'#fff37c':'#ff7591');
      if(brake)oval(sign*32,6,17,12,'#ff993c77');
      oval(sign*26,21,5,3,'#b8cddd');
    }
    box(-11,14,22,9,2,'#ffdc51');c.restore();
  }
  function wizard(x,y,size,step=0){
    at(x,y,size);oval(0,25,28,7,'#16333c44');
    oval(-10,22+step,8,6,'#3a2250');oval(10,22-step,8,6,'#3a2250');
    path('M-21 19Q0 -39 21 19Q0 27 -21 19','#6642c8');
    path('M-14 18L0 -5L7 21Z','#a778ff');
    oval(0,-6,19,16,'#ffcb8f');
    for(const side of [-1,1])oval(side*7,-6,2.5,4,'#302344');
    path('M-6 0Q0 7 6 0Q0 14 -6 0','#963853');
    path('M-22 -17Q-17 -55 18 -56L9 -45L23 -17Z','#5233aa');
    path('M-18 -30L17 -31L21 -20H-21Z','#ffbd39');
    oval(0,-17,32,7,'#8058ef');star(9,-28,.4);
    box(19,-9,5,34,2,'#874a33');oval(21,-12,8,8,'#6dffec');oval(19,-14,3,3,'white');c.restore();
  }
  function blob(x,y,size,boss=false){
    at(x,y,size);oval(0,15,23,6,'#16333c44');
    path('M-20 3Q-14 -21 0 -21Q14 -21 20 3Q30 22 0 16Q-30 22 -20 3',boss?'#6936a1':'#df578e');
    oval(-9,-12,5,3,'#ffffff88');
    for(const side of [-1,1])oval(side*7,0,3,4,'#341846');
    path('M-5 5H5L0 11Z','white');
    if(boss)path('M-13 -16L-16 -30L-6 -24L0 -35L6 -24L16 -30L13 -16Z','#ffca33');
    c.restore();
  }
  function flask(x,y,size,a){
    at(x,y,size,a);oval(0,2,10,11,'#fff');oval(0,4,8,7,'#19dada');
    box(-4,-11,8,9,2,'#fff');box(-5,-14,10,5,1,'#e99735');oval(-4,1,2,2,'white');c.restore();
  }
  function tree(x,y,s){
    at(x,y,s);oval(0,0,22,6,'#134e4433');box(-5,-32,10,33,4,'#945431');
    oval(0,-32,21,23,'#15755b');oval(-4,-42,17,18,'#29ac69');oval(-7,-49,10,8,'#81d75b');c.restore();
  }
  return {at,box,oval,path,car,star,wizard,blob,flask,tree};
}
function drawCover(canvas,magic){
  const c=canvas.getContext('2d'),a=artwork(c);
  c.save();c.scale(2,2);
  a.box(0,0,240,150,0,magic?'#8fe69c':'#8be2ff');
  if(magic){
    a.path('M-10 90Q80 40 130 85T250 60V110Q170 150 100 105T-10 140','#ffe199');
    for(const x of [6,40,190,228])a.tree(x,48,1.1);
    a.wizard(69,101,1.55);a.blob(191,99,1.35,true);a.flask(132,79,1.3,.7);
    a.star(123,35,.7);a.star(148,115,.5);
  }else{
    a.oval(54,45,23,23,'#fff49a');a.box(0,68,240,82,0,'#89d55b');
    a.path('M82 65H158L260 150H-20Z','#495a78');
    for(const x of [22,216])a.tree(x,84,.85);
    a.car(151,79,.47,'#ffbf20');a.car(97,110,1.13,'#ff374d');a.star(107,37,.85);
  }
  c.restore();
}
for(const canvas of document.querySelectorAll('[data-cover]'))drawCover(canvas,canvas.dataset.cover==='wizard');
