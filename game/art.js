(() => {
const {X,Y,clamp}=Snow;
const ink='#102541',milk='#fff9e5',yellow='#ffcc3d';
let c,now=0,coat='#15afe1';
const face=new Image(),sheet=new Image(),portrait=new Image();
face.src='game/art/shane-face.svg';sheet.src='game/art/shane-sprites.png';portrait.src='game/art/shane.png';
const ready=Promise.all([face,sheet,portrait].map(img=>img.decode()));
const coats={blue:'#15afe1',sun:'#ffbe23',berry:'#e63567',mint:'#2fe7b5'};
function box(x,y,w,h,color,r=0,s='',lw=1){c.beginPath();c.roundRect(x,y,w,h,r);paint(color,s,lw)}
function paint(f,s,lw){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke()}}
function oval(x,y,w,h,f,s='',lw=1){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);paint(f,s,lw)}
function path(d,f,s='',lw=1){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke(p)}}
function line(x,y,X,Y,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function at(x,y,sc=1,angle=0,flip=1){c.save();c.translate(x,y);c.rotate(angle);c.scale(sc*flip,sc);c.lineCap='round';c.lineJoin='round'}
function out(){c.restore()}
function txt(t,x,y,size,col=milk,edge=ink){c.font='1000 '+size+'px system-ui, sans-serif';c.textAlign='center';c.lineJoin='round';if(edge){c.lineWidth=size*.24;c.strokeStyle=edge;c.strokeText(t,x,y)}c.fillStyle=col;c.fillText(t,x,y)}
function rand(k){let a=Math.sin(k*421.36+12.89)*3286.14;return a-Math.floor(a)}
function shane(x,y,s,phase,moving,flip,tool=0,throwing=0,sock=false){
 at(x,y,s,0,flip);
 const step=moving?Math.sin(phase)*2.4:0,dig=moving?Math.sin(phase)*.42:Math.sin(phase)*.055;
 for(let i of [-1,1]){const bare=sock&&i===1;at(i*4,Math.min(0,i*step)-(bare?3:0),1,i*step*.1);box(-3,-9,6,8,'#284975',1.5,ink,1.5);box(-4,-4,9,5,bare?'#fff1bd':'#392c38',2,ink,1.6);line(-2,-2,1,-2,bare?'#ef6468':'#a88167',1);out()}
 at(0,-Math.abs(step)*.6,1,dig*.12);
 box(-10,-22,20,17,'#0876ab',5,ink,2);box(-8,-20,15,12,coat,4);line(-.5,-14,-.5,-6,ink,1);line(-6,-9,-4,-10,ink,1);line(4,-10,6,-9,ink,1);
 box(-12,-22,23,6,'#fc4d38',3,ink,1.3);path('M-7 -21 Q-14 -18 -19 -23L-23 -19L-19 -15Q-13 -14 -7 -19Z','#ff5a3c',ink,1.5);
 if(tool===2){
 oval(0,-29,10,11,'#faa47c',ink,1.6);box(-11,-41,22,10,'#dc3a39',5,ink,1.5);box(-12,-35,24,4,'#ff5650',2,ink,1.3);
 for(let i of [-1,1])oval(i*4,-28,1.2,1.8,ink);path('M-3 -24Q0 -21 3 -24','',ink,1)
 }else if(face.naturalWidth){
 at(-1,-30,1,-.12+dig*.23);c.drawImage(face,-14,-14.85,28,29.7);out()}
 if(throwing>0){
 line(-9,-12,-12,-7,ink,6);oval(-12,-7,3.6,3.6,'#ff633e',ink,1.45);
 let ax=10+9*throwing,ay=-24+14*throwing;
 line(7,-12,ax,ay,ink,7);line(7,-12,ax,ay,'#14a5de',4);
 oval(ax,ay,3.6,3.6,'#ff633e',ink,1.45);
 if(throwing<.55)oval(ax+1,ay-5,4.3,4.3,'white',ink,1.25)
 }else if(tool===1){
 line(-5,-13,15,-7,ink,2.5);
 for(let i of [-1,1]){line(i*8,-12,i*4,-12+i*1.5,ink,7);line(i*8,-12,i*4,-12+i*1.5,coat,4.5);oval(i*4,-12+i*1.5,3,3,'#ff633e',ink,1.25)}
 box(6,-12,13,10,'#e2322a',2,ink,1.5);box(12,-21,4,10,'#343e58',1,ink,1.5);line(14,-20,19,-22,ink,4);oval(9,-3,4,4,ink);oval(9,-3,2,2,'#b3d3e6');box(15,-9,11,10,'#ff5341',2,ink,1.5);line(18,-6,23,-6,ink,1);line(18,-3,23,-3,ink,1)
 }else{
 at(2,-10,1,dig-.12);
 line(-12,-8,16,7,ink,3.2);line(-12,-8,16,7,'#ffb743',1.55);
 path('M-12 -8L-14 -14L-19 -7Z','#ff563c',ink,1.5);
 path('M12 9L17 1Q20 0 26 8L19 16Q13 13 12 9Z',tool===2?'#ff844c':'#2594cd',ink,1.65);
 path('M16 8L19 4L23 8L20 12Z','#92e7f4');line(19,16,26,8,milk,1.3);
 for(let i of [-1,1]){let xx=i*7,yy=i*3.8;line(i*9,-3,xx,yy,ink,7);line(i*9,-3,xx,yy,coat,4);oval(xx,yy,3.4,3.5,'#ff633e',ink,1.45)}
 out()}
 out();out()
}
function spruce(x,y,s){
 at(x,y,s);oval(0,0,15,4,'#7ba5cb');box(-2,-12,4,12,'#513d40');
 for(let i=0;i<3;i++){at(0,-i*11,1-i*.13);
 path('M0 -29Q-6 -14 -16 -6Q-9 -3 -5 -5Q0 1 7 -5Q12 -3 16 -6Q7 -13 0 -29Z','#116077','#153b5a',1);
 path('M0 -30Q-7 -15 -15 -10Q-12 -6 -5 -10Q0 -3 5 -10Q10 -7 15 -10Q6 -17 0 -30Z','#d1eaff');
 path('M0 -30Q-5 -17 -11 -14L-5 -16Q-2 -11 3 -15L9 -14Z','white');out()}
 out()
}
function scenery(id=0,street=0){
 const sky=c.createLinearGradient(0,0,0,106);sky.addColorStop(0,['#163363','#095079','#6a5485','#152453','#170f41'][(id+street)%5]);sky.addColorStop(.72,['#e58895','#4ed7d3','#ed9763','#7085c9','#be4983'][(id+street)%5]);sky.addColorStop(1,'#ffc681');box(0,0,216,108,sky);
 oval(182,22,11,11,'#fff2bd');oval(178,19,10,10,'#4c4778');
 for(let i=0;i<50;i++)oval(rand(i)*216,rand(i+50)*70,.65,.65,'#fffde7');
 for(let x=-20;x<235;x+=17)spruce(x,94,.7+rand(x)*.6);
 box(0,88,216,200,'#c0e1f3');box(0,90,216,187,'#edf8fc',24);
 for(let i=0;i<2;i++){
 at(i?219:-3,67,1,0,i?-1:1);box(-7,-11,50,31,'#456c99',2,ink,1.2);
 path('M-10 -11L19 -28L47 -10Z','#264165',ink,2);path('M-10 -13L19 -30L46 -12','',milk,4);
 for(let j=0;j<3;j++)box(1+j*13,-6,8,12,'#ffcb76',1,ink,1.4);out()}
 box(45,37,126,53,'#a43735',1,ink,2);
 for(let i=0;i<9;i++)line(46,42+i*5.5,170,42+i*5.5,['#e95b3e','#0d9f96','#c57c39','#7853a8','#be344c'][(id+street)%5],3.7);
 box(135,12,13,21,'#923930',0,ink,1.6);box(133,10,17,6,'#fffbeb',2,ink,1.2);
 path('M36 43L64 16H150L180 43Z','#303a59',ink,2);
 path('M36 40L62 13Q105 10 151 13L179 40Q171 47 165 41H50Q42 45 36 40Z','#cae2fb',ink,1.4);
 path('M40 37L63 13Q105 10 151 13L173 36Q150 30 125 35T77 35T40 37','#fffdf1');
 box(78,43,60,48,'#fff6db',1,ink,1.8);box(82,47,52,44,'#183352',1,ink,1.3);
 for(let x of [53,143]){
 box(x,54,20,24,'#ffcc69',1,ink,2);box(x+2,56,6,9,'#ffeaa2');line(x+10,54,x+10,78,ink,1.4);line(x,66,x+20,66,ink,1.6);box(x-2,76,24,5,milk,2,ink,1)}
 for(let i=0;i<20;i++){let x=42+7*i,y=41+3*Math.abs(Math.sin(i*.495));line(x,40,x,y,ink,.6);oval(x,y,1.55,1.9,[yellow,'#ff6151','#7ff5c0'][i%3],ink,.5)}
 for(let i of [-1,1]){
 let x=108+i*80;box(x-5,89,10,176,'#82a8cc',4);box(x-4,88,8,175,'#fff',4);
 for(let j=0;j<16;j++){let y=101+j*10;oval(x+rand(j)*5*i,y,11,7,'#b6d5e9');oval(x+rand(j)*5*i,y-2,11,7,'#fff')}
 for(let j=0;j<13;j++){let y=111+j*12;box(105+i*96,y,7,11,'#88625c',1,ink,1);box(104+i*96,y-2,9,4,'#f9feff',2)}
 }
 for(let [x,y,z] of [[20,97,.98],[196,101,1.2],[6,123,.78],[212,142,.83],[9,204,.93],[207,222,1.05],[13,260,.72]])spruce(x,y,z);
 box(38,91,140,174,'#516b88',3,ink,1);
 for(let i=0;i<1400;i++)box(39+rand(i)*137,93+rand(i+280)*169,1.4,.75,i%2?'#63809a':'#435e79');
 for(let x of [91,124])box(x,94,2,168,'#405672',1);
 box(0,263,216,39,'#30445e');line(0,265,216,265,'#8ba6bf',2);line(0,299,216,299,'#5a7796',3);
 for(let x=-9;x<216;x+=34)box(x,286,22,2,'#f2c466',.6);
 for(let i=0;i<2;i++){let x=i?173:0;box(x,258,43,7,'#bedcee',3);box(x,256,43,6,'white',3)}
 box(190,231,4,26,'#765248',1,ink,1);box(181,225,21,13,'#e04638',3,ink,1.4);box(180,223,23,5,milk,2,ink,1);line(196,233,196,219,ink,1.7);box(195,217,8,5,'#f95534',0,ink,1)
}
function nan(y,x=108,name="NAN",color="#f1463a",angle=0,alpha=1){
 at(x,y,1,angle);c.globalAlpha=alpha;oval(0,12,21,4,'#14284070');for(let i of [-1,1])box(i*15-3,2,6,13,ink,2);
 box(-16,-14,32,24,'#d6373e',6,ink,1.6);box(-13,-11,26,12,'#30577a',4,ink,1.2);
 if(name==='KEV'){
   oval(6,-5,5,5,'#f2a276');box(0,-11,12,4,'#27b8de',2,ink,.6);
   box(-2,-8,12,1.5,ink,.7);line(3,-6,4,-5,ink,1.25);line(7,-5,8,-6,ink,1.25);
   oval(5,-2.8,3.5,1.2,'#542e32');
 }else if(name==='BEV'){
   oval(4,-7,7,5,'#a13830');oval(11,-8,3,3,'#a13830');oval(5,-4,4.6,4,'#ebac8c');
   path('M0 -6Q5 -6 7 -9L10 -5Q8 -15 0 -6','#942a26');oval(4,-5,.8,1,ink);oval(7,-5,.8,1,ink);
   path('M4 -3Q6 -1 8 -3','',ink,.6);
 }else{
   oval(6,-10,3,3,'#eaded9');oval(6,-5,5,5,'#eee4de');oval(6,-4,4,3.6,'#fac69a');
   for(let i of [4,8])oval(i,-5,1.6,1.5,'#efe6d6',ink,1);
 }
 box(-19,-2,38,14,color,4,ink,1.4);box(-12,-1,24,3,'#ff7660',1);
 box(-8,5,16,4,ink,1.6);for(let i of [-1,1]){oval(i*13,5,3,2.5,'#fff7ad',ink,.9);oval(i*13,5,6+Math.sin(now*3),5,'#ffdb5b30')}
 box(-19,10,38,3,'#d4e4ee',1.5,ink,1);box(-6,9,12,5,milk,1,ink,.8);txt(name,0,13,4,ink,'');out()
}
function departingCar(x,dir,time,name,color,reduced){
 const p=Snow.carExit(x,dir,time);
 if(p.spray&&!reduced){
   for(let i=0;i<11;i++){
     const spread=(1-p.spray)*37;
     oval(p.x-dir*(14+(i%5)*4+spread),p.y+8+rand(i+7)*10-spread*rand(i+40)*.35,
       2+(i%3)*p.spray,1+(i%2),i%2?'#e4faffb0':'#ffffffcc');
   }
 }
 if(p.side<1)nan(p.y,p.x,name,color,p.angle,1-p.side);
 if(!p.side)return;
 at(p.x,p.y,1,0,dir);c.globalAlpha=p.side;
 oval(0,10,22,3,'#14284070');
 path('M-20 3L-20 -2L-13 -5L-6 -13L8 -13L16 -5L21 -3L21 5L-20 5Z',color,ink,1.4);
 path('M-11 -5L-6 -11L7 -11L13 -5Z','#30577a',ink,.8);
 line(1,-10,1,-5,ink,1.1);
 oval(5,-8,2.8,2.8,'#fac69a');
 box(17,-3,4,3,'#fff7ad',1);box(-20,-2,3,3,'#fb573f',1);
 box(-21,3,43,2,'#d4e4ee',1);
 for(const wheel of [-12,12]){oval(wheel,5,4.5,4.5,ink);oval(wheel,5,2,2,'#9ab4cf')}
 out();
}
function frosty(x,y){
 at(x,y,1,Math.sin(now*5+x)*.1);oval(0,0,11,3,'#41638560');
 for(let i of [-1,1]){line(5*i,-9,i*13,-18,ink,1.6);line(10*i,-14,14*i,-14,ink,1)}
 oval(0,-8,9,9,'#d8f4ff',ink,1.4);oval(0,-19,8,7,'#fff',ink,1.35);
 box(-7,-14,15,3,'#ab48a8',1,ink,1);box(-6,-30,12,6,ink,1);box(-9,-26,18,3,ink,1);line(-5,-27,5,-27,'#b559cf',1.5);
 for(let i of [-1,1]){line(2*i,-20,5*i,-22,ink,1.4);oval(i*3,-19,1,1,ink)}
 path('M-1 -18L-9 -16L0 -16Z','#f8881c',ink,.55);oval(0,-8,1.2,1.2,ink);oval(0,-4,1.2,1.2,ink);out()
}
function truck(x,dir,boss=false){
 at(x,boss?279:283,boss?1.42:1,0,dir);box(-31,-20,39,21,'#f69b12',2,ink,1.8);
 for(let i=-27;i<6;i+=7)line(i,-18,i,-3,'#b76a1a',1.5);
 box(-32,-23,41,5,'#fff',2,ink,1);
 path('M3 2V-26H20L25 -13H33V2Z','#ffbf27',ink,1.8);path('M7 -23H18L22 -14H7Z','#5cc9ee',ink,1.3);
 box(9,-30,7,4,'#ff5c15',1,ink,1);oval(12,-29,6+Math.sin(now*27)*2,6,'#ffb22366');
 for(let i of [-22,-9,19]){oval(i,2,7,7,ink);oval(i,2,3,3,'#a1b8c5')}
 path('M32 0L42 -8L48 7L33 7Z','#ec5331',ink,1.8);line(34,6,48,6,milk,1.4);at(-12,-9,1,0,dir);txt(boss?'BOSS':'CITY',0,0,7,milk);out();
 oval(13,-18,3.4,3.4,'#eaa476',ink,.7);box(9,-22,7,2,'#ff6240',1);line(15,-16,19,-18+Math.sin(now*17)*2,ink,1.5);oval(19,-18+Math.sin(now*17)*2,1.8,1.8,yellow,ink,.6);out()
}
function rowHouse(x,y,s,color,roof){
  at(x,y,s);
  box(-20,-64,40,64,color,1,ink,1.6);
  for(let i=1;i<11;i++)line(-19,-i*5.5,19,-i*5.5,'#0a214226',.9);
  box(8,-76,6,16,'#934a49',0,ink,1);
  box(7,-77,8,3,'white',1);
  if(roof){
    path('M-23 -61L0 -80L23 -61Z',color,ink,1.5);path('M-23 -63L0 -82L23 -63','',ink,6);path('M-23 -63L0 -82L23 -63','',milk,3.6);
    oval(0,-68,3,3,'#ffcf69',ink,1);
  }else{box(-22,-67,44,6,'#c8e5f3',1,ink,1.5);box(-23,-69,46,5,milk,2)}
  for(let j=0;j<4;j++){
    let u=j%2?4:-15,v=j<2?-54:-26;
    if(j===3){box(u,v,12,26,'#23405e',.5,ink,1);box(u+2,v+2,8,9,'#ffcd7d');oval(u+9,v+15,1,1,yellow);continue}
    box(u,v,11,17,'#fdf8e7',0,ink,1);
    box(u+1,v+1,9,14,j===1?'#f9974f':'#ffe295');
    line(u+5.5,v+1,u+5.5,v+15,ink,1);line(u+1,v+7,u+10,v+7,ink,1);
    box(u-1,v+15,13,2.5,'white',1);
  }
  out();
}
// Render a continuous illustrated harbour scene, cached until a viewport change.
function village(canvas,compact){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const scale=Math.min(2,devicePixelRatio||1);canvas.width=w*scale;canvas.height=h*scale;
  c=canvas.getContext('2d');c.scale(scale,scale);
  const unit=h/540,W=w/unit;
  c.scale(unit,unit);
  const sky=c.createLinearGradient(0,0,0,445);
  sky.addColorStop(0,'#071934');sky.addColorStop(.44,'#104877');sky.addColorStop(.74,'#3fa5b3');sky.addColorStop(1,'#faa479');box(0,0,W,540,sky);
  for(let i=0;i<115;i++){
    const x=rand(i)*W,y=rand(i+6)*297;
    oval(x,y,.3+rand(i+15),.3+rand(i+15),'#fbf7dbb0');
    if(i%12===0){line(x-2.6,y,x+2.6,y,'#fffbdcc0',.8);line(x,y-3,x,y+3,'#fffbdcc0',.8)}
  }
  for(let i=0;i<90;i++){
    c.beginPath();c.moveTo(W*.15,-190+i*1.5);
    c.bezierCurveTo(W*.7,150+i*1.6,W*.67,36+i*.35,W*1.14,38+i*1.95);
    c.strokeStyle='rgba(62,230,185,'+(Math.sin(i/90*Math.PI)*.045)+')';c.lineWidth=5;c.stroke();
  }
  const mx=W*(compact ? .83 : .835),my=compact?89:99;
  for(let i=9;i>0;i--)oval(mx,my,31+i*5,31+i*5,'#fffbd709');
  oval(mx,my,34,34,'#fff1ba');oval(mx-12,my-10,30,30,'#193f64');
  for(let j=0;j<3;j++){
    for(let i=-2;i<W/23+2;i++){
      const y=272+j*36+Math.sin(i*.42+3*j)*32;
      box(i*23,y,25,220,['#29597b','#203f61','#152f4a'][j]);
      box(i*23+2,y+2,20,4,'#7cabc9',2);
      for(let k=0;k<5;k++)box(23*i+2+k*4,y+9+rand(i+k)*16,1.8,2.6,'#ffca77');
    }
  }
  for(let i=-1;i<W/41+1;i++){
    const y=369-24*Math.cos(i*.52);
    rowHouse(i*41,y,1+rand(i)*.22,['#1e958f','#d45541','#346a99','#e8a33f','#925b85'][Math.abs(i)%5],i%3);
  }
  for(let i=0;i<W/52;i++)if(i%4===1||rand(i+1)>.6)spruce(i*52,395,1.3+rand(i)*1.35);
  box(0,380,W,160,'#96b9d8');box(0,404,W,53,'#34506d');
  for(let x=0;x<W;x+=43)box(x,429,26,3,'#f8c975',1);
  for(let i=0;i<W/21+3;i++){
    oval(i*21,387+Math.sin(i*.6)*5,29,13,'#d0e6f6');
    oval(i*21,382+Math.sin(i*.6)*5,29,10,'#fff');
    oval(i*21,466+Math.cos(i*.4)*8,37,20,'#cbe6f7');
  }
  box(0,467,W,74,'#cbe6f7');
  for(let i=0;i<13;i++)oval(rand(i)*W,498+rand(i+4)*47,110,18,'#e6f5fc');
  for(const x of [-8,W+8]){spruce(x,466,3.95);spruce(x<0?18:W-18,498,2.8)}
  if(!compact){
    at(W*.885,427-283*1.65,1.65);truck(0,-1);out();
  }
}
function title(canvas,t,prefs){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const scale=Math.min(2,devicePixelRatio||1);
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  }
  c=canvas.getContext('2d');c.setTransform(canvas.width/360,0,0,canvas.height/360,0,0);c.clearRect(0,0,360,360);
  now=prefs.reduced?0:t;
  at(179,179,1);
  for(let j=0;j<3;j++){
    at(0,0,1,now*.025);
    for(let i=0;i<18;i++){
      c.rotate(Math.PI/9);
      path('M-3 0L-11 -157L9 -157L3 0Z','#ffdc5c08');
    }
    out();
  }
  out();
  at(297,248,2.12,.21);frosty(0,0);out();
  oval(167,303,112,16,'#1d3c5b40');
  for(let i=0;i<20;i++){
    const a=rand(i)*6.28,r=117+rand(i+51)*43;
    const x=179+Math.cos(a)*r,y=181+Math.sin(a)*r+Math.sin(now*1.9+i)*5;
    oval(x,y,rand(i)*5+1,rand(i)*5+1,'#fff');
  }
  at(155,298+Math.sin(now*3)*2,5.45,-.07+.028*Math.sin(now*2));
  if(prefs.coat==='blue'&&prefs.decal==='plain'&&prefs.hat==='none'){
    c.drawImage(portrait,-27.72,-50.5,59.4,59.4);
  }else drawShane({x:0,y:0,dir:1},prefs,1);
  out();
  for(let i=0;i<12;i++){
    let x=201+i*10,y=319+Math.sin(i*.73)*4;
    oval(x,y,9+rand(i)*10,5+rand(i)*6,'#a9cfed');
    oval(x,y-3,9+rand(i)*10,4+rand(i)*5,'#fff');
  }
}
function angryHead(x,y,tilt){
  at(x,y,1,tilt);c.drawImage(face,-14,-14.85,28,29.7);
  line(-7,-4,-2,-1.5,ink,1.65);line(7,-4,2,-1.5,ink,1.65);
  oval(0,5.8,5.6,2+Math.sin(now*29)*1.25,'#47232b');
  path('M-3 7Q0 5 3 7','#ea8679');out()
}
function tantrum(time,dir){
  const kick=Math.max(0,1-Math.abs(time-.52)/.18);
  const recoil=clamp((time-.5)*5,0,1);
  const upset=Math.sin(time*29);
  const rise=Math.sin(recoil*Math.PI);
  at(14+recoil*9,-rise*6,1,.25*rise);
  box(-4,-14,6,10,'#35475d',1,ink,1.4);line(-2,-14,3,-16,ink,4);
  box(-7,-10,15,9,'#e83734',2,ink,1.7);box(3,-8,10,9,'#ff573c',2,ink,1.6);
  oval(-4,-2,4,4,ink);oval(-4,-2,1.7,1.7,milk);line(6,-5,10,-5,ink,1);
  for(let i=0;i<5;i++){
    let q=(time*1.3+i*.2)%1;c.globalAlpha=1-q;oval(2+q*11,-17-q*25,2+q*6,2+q*6,'white');
  }
  c.globalAlpha=1;out();
  at(-3,0,1,-.12-kick*.28);
  line(-4,-7,-4,-2,ink,7);
  const leg=time<.32?-4:4+kick*12;
  line(1,-8,leg,-2-kick*6,ink,6);box(leg-1,-5-kick*6,8,5,'#6b4131',2,ink,1.3);
  box(-9,-22,18,15,coat,4,ink,1.7);box(-10,-21,20,5,'#ff6437',1.5,ink,1.3);
  for(let k of [-1,1]){let y=-17+upset*k*3-rise*6;line(6*k,-14,k*14,y,ink,5.5);oval(k*14,y,3.6,3.6,'#f35438',ink,1.6)}
  angryHead(0,-31,.1+upset*.09);out();
  if(kick>.35){at(16,-23,1,0,dir);txt('KLANG!',0,0,7,yellow);out()}
}
function cod(x,y,scale,angle=0,dir=1,gold=true){
  at(x,y,scale,angle,dir);
  const back=gold?'#ffac22':'#5d99c8',belly=gold?'#fff3b3':'#b9d8e9';
  path('M-7 0Q-10 -4 -14 -5L-13 0L-14 5Q-10 4 -7 0Z','#fd6430',ink,1.2);
  path('M-6 -4L-4 -8Q1 -8 4 -4Z','#fb7038',ink,1.15);
  path('M-9 0C-6 -6 6 -9 11 -2L9 0L11 2C8 7 -5 7 -9 0Z',back,ink,1.3);
  path('M-7 1Q0 3 8 1L9 2Q3 7 -7 1',belly);
  path('M-1 -1L-6 2Q0 4 1 1','#ff7235',ink,.85);
  oval(5,-2,3,3.5,'white',ink,1);
  oval(6,-2,1.3,1.7,ink);oval(6.2,-2.6,.43,.43,'white');
  for(const i of [-5,-3,-1])oval(i,-2.7,.55,.6,'#af652c');
  line(6,1,9,0,ink,.85);out();
}
function hat(type,t){
  if(type==='souvenir')cod(-1,-44,.94,Math.sin(t*7)*.19,-1);
  if(type==='royal'){
    at(-2,-42,1,-.16);
    path('M-8 1L-11 -8L-5 -5L0 -11L5 -5L10 -8L8 1Z',yellow,ink,1.4);
    box(-8,-1,16,3,'#f9ac36',1,ink,1);
    oval(0,-4,1.8,2.1,'#fc4d5f',ink,.6);out();
  }
}
function prizeFish(j,reduced){
  const a=j.arcade;
  for(const f of a.school){
    const t=reduced?0:now*4+f.phase;
    at(f.x,f.y+Math.sin(t)*1.8,1);
    oval(0,1,13,10,'#ffbf3466');
    oval(0,0,12,9,'#fffcdf','#ff9726',1.5);
    cod(1,0,.82,.1*Math.sin(t),f.x>108?-1:1);
    at(10,-8,1+Math.cos(t)*.23);
    path('M0 -5L1 -1L4 0L1 1L0 5L-1 1L-4 0L-1 -1Z','#fff7bb','#d87b11',.75);out();out();
  }
  if(!reduced)for(const p of a.trail){
    c.globalAlpha=(1-p.age/.33)*.8;
    for(let i=0;i<3;i++)oval(p.x,p.y+i*4,6,3,['#ff5691','#ffc727','#22ddf0'][i]);
    c.globalAlpha=1;
  }
}
function ride(p,prefs){
  const t=prefs.reduced?0:now;
  at(p.x,p.y-8+Math.sin(t*12)*1.4,1,Math.sin(t*10)*.06,p.dir);
  // Shane hangs on for dear life. A very small crown is mandatory.
  path('M-2 -21Q-19 -27 -25 -20L-20 -17L-23 -13L-4 -17','#f64941',ink,1.3);
  box(-11,-21,18,22,coats[prefs.coat],4,ink,1.7);
  at(-4,-29,1,-.23);
  c.drawImage(face,-13,-14,26,28);
  at(0,28,.89);hat('royal',t);out();out();
  cod(0,-2,1.83,Math.sin(t*11)*.07);
  box(-9,-6,6,12,'#255e8f',2,ink,1.3);box(-10,3,10,4,'#654638',2,ink,1.2);
  line(-7,-14,1,-9,ink,6);line(-7,-14,1,-9,coats[prefs.coat],3.5);
  oval(1,-9,3.4,3.4,'#ff5643',ink,1.2);out();
}
function rewards(j,reduced){
  const a=j.arcade;
  if(!reduced)for(const d of a.debris){
    at(d.x,d.y,1,d.spin*d.t);c.globalAlpha=Math.min(1,(.87-d.t)*4);
    if(d.i===0){box(-5,-6,10,6,ink,1);box(-7,-1,14,2,ink,1);box(-5,-3,10,2,'#bb63ed')}
    else if(d.i===1)path('M-5 0L5 -2L5 2Z','#ff7b25',ink,.8);
    else oval(0,0,3.4,3.4,milk,ink,1);
    out();
  }
  for(const p of a.popups){
    if(reduced&&!p.big)continue;
    const size=p.big?8.4:7;
    const scale=reduced?1:1+.13*Math.sin(Math.min(1,p.t*5)*Math.PI);
    at(p.x,p.y-(reduced?0:p.t*26),scale);
    c.globalAlpha=Math.min(1,((p.big?.88:.58)-p.t)*5);
    txt(p.label,0,0,size,p.color);out();
  }
  if(j.phase!=='play')return;
  const playing=a.riding>0;
  // The roof strip keeps the combo and timer off the playable part of the drive.
  at(108,11);
  box(-74,-9,148,17,'#061c39ec',8,playing?yellow:'#7ccde1',1);
  if(playing){
    txt('COD MODE  ×3',-42,2,7.3,yellow,'');
    box(-11,-3,41,5,'#425677',2);box(-11,-3,41*a.riding/4.8,5,yellow,2);
  }else{
    const n=a.total%3;
    for(let i=0;i<3;i++){
      c.globalAlpha=i<n?1:.54;cod(-62+i*17,-.5,.62,0,1,i<n);c.globalAlpha=1;
    }
    txt(n+'/3 COD',3,2,7.3,'#fff4ce','');
  }
  txt(j.combo+' COMBO',51,1,7.1,j.combo>=15?yellow:milk,'');
  box(34,3,34,1.5,'#516581',.75);
  if(j.chain)box(34,3,34*Math.min(1,j.chain/2.4),1.5,'#75f8eb',.75);
  out();
}

function drawShane(p,prefs,s=1,j=null){
  const win=j?.phase==='celebrate',honda=j?.blower&&!j.cool,flip=j?.fuss?j.kickDir:p.dir;
  const tilt=win&&!prefs.reduced?(prefs.pose==='spin'?j.ending*9:prefs.pose==='dance'?Math.sin(j.ending*21)*.38:0):0;
  const sock=j?.phase==='play'&&j.antics.sock;
  const hop=sock&&p.move&&!prefs.reduced?Math.abs(Math.sin(now*12))*5:0;
  at(p.x,p.y-hop-(win&&!prefs.reduced?Math.abs(Math.sin(j.ending*7))*10:0),s,tilt,flip);
  coat=coats[prefs.coat]||coats.blue;
  if(j?.fuss){tantrum(1.36-j.fuss,flip);out();return}
  const row=j?.throwTime?2:honda?3:p.move?1:0;
  const frame=row===2?clamp(Math.floor((.27-j.throwTime)*30),0,7):Math.floor(now*(p.move?13:5))%8;
  if(!sock&&prefs.coat==='blue'&&sheet.naturalWidth){
    c.drawImage(sheet,frame*256,row*256,256,256,-27,-50,64,64);
  }else shane(0,0,1,frame*Math.PI/4,p.move&&!prefs.reduced,1,honda?1:0,row===2?(frame+1)/8:0,sock);
  if((prefs.decal!=='plain'||j?.gear.scoop>=2)&&row<2){
    const angle=(p.move?.42:.055)*Math.sin(frame*Math.PI/4);
    at(2,-10,1,angle-.12);
    if(j?.gear.scoop>=2){
      path('M10 10L17 -2Q23 -1 30 8L20 20Z','#129cce',ink,1.7);line(20,20,30,8,milk,1.4);
    }
    if(prefs.decal==='flame')path('M17 13Q13 8 19 3L18 8L24 4Q25 11 17 13Z','#ff612a',ink,.85);
    if(prefs.decal==='bolt')path('M21 3L16 9H19L17 14L24 7H21Z',yellow,ink,.6);
    if(prefs.decal==='fish'){oval(20,8,3.5,1.8,'#ff9448',ink,.5);oval(21.5,7.6,.6,.6,ink);path('M17 8L14 6V10Z',yellow,ink,.5)}
    out();
  }
  hat(prefs.hat,prefs.reduced?0:now);
  if(j?.heat>.59||j?.stun){
    for(const x of [-5,3])oval(x,-31,3.6,2.2,'#dcfbffbc');
    if(j.stun)txt('★ ★ ★',0,-46,6,yellow);
  }
  if(j&&(j.spec.sky>=3||j.t>22)){
    for(let k=0;k<4;k++)path('M'+(k*3-6)+' -20l1 4l2 -5Z','#cef8ff','#68c4dc',.45);
  }
  if(j?.plow?.warning&&j.plow.dir===-1){
    for(let x of [-5,3]){oval(x,-31,1.85,1.9,'white',ink,.4);oval(x,-31,.88,1,ink)}
    oval(-.5,-24,2.2,2.5,'#46232b');
  }
  out()
}
function bin(b){
  at(b.x,b.y,.95,b.rolling&&b.y<268?-.14:0);
  oval(0,1,10,2,'#162a5155');
  box(-7,-17,14,16,'#1c986e',2,ink,1.4);
  box(-9,-19,18,4,'#6ee189',1,ink,1.5);
  line(-4,-13,-4,-5,'#6ee189',1);line(4,-13,4,-5,'#07755c',1);
  for(let k of [-1,1])oval(k*5,0,2,2,ink);
  if(!b.rolling)txt('↓',0,-22+Math.sin(now*5)*2,12,yellow);
  if(b.y>=268)txt('✓',0,-7,9,milk);
  out()
}
function snowField(j){
  for(let i=0;i<120;i++){
    const v=j.snow[i],x=X(i),y=Y(i),goal=j.active(i);
    if(!v){
      if(goal){box(x-7,y-7,14.1,14.1,'#0d213a58');line(x-4,y-6,x-4,y+6,'#96bed82d',.9);line(x+3,y-6,x+3,y+6,'#96bed82d',1)}
      continue;
    }
    const h=clamp(v,0,2),u=rand(i+10);
    box(x-7.1,y-7.1,14.3,14.3,goal?'#def4ff':'#a9c7e0');
    if(v<.52){
      box(x-7,y-7,14,14,'#526d8980');
      oval(x,y,4+v*4,3+v*4,'#e9fbff');
    }else{
      oval(x,y,8.3,7+h,goal?'#e3f5ff':'#c4dcee');
      oval(x+u*3-1.5,y-2,5+u*2.6,3+h*1.2,goal?'#fff':'#d2e6f6');
      if(v>1.55){oval(x,y-6,7,4,'#b1d1eb');oval(x-1,y-7,6,3,'#fff')}
    }
    if(goal&&j.ice[i]){path('M'+(x-5)+' '+(y+2)+'l7 -6l3 3l-6 6Z','#88d9f7');line(x-1,y+1,x+3,y-3,'white',1)}
    if(goal&&!j.arcade.rush&&j.percent>78){oval(x,y,4.6,4.6,yellow,ink,.85);txt('!',x,y+2.7,7,ink,'')}
  }
  for(const [a,b] of j.groups){
    for(const x of [38+a*14,38+(b+1)*14]){
      for(let y=95;y<260;y+=12){line(x,y,x,y+7,ink,3.2);line(x,y,x,y+7,yellow,1.85)}
      for(let y of [100,259]){box(x-2,y-8,4,10,'#fc7833',1,ink,1);box(x-2,y-5,4,2,milk)}
    }
  }
  if(!j.arcade.rush&&j.id===0&&j.t<3.5&&j.percent<15){
    for(const y of [119,132,221,234]){at(108,y+Math.sin(now*3)*2);path('M-6 -2L0 2L6 -2','','#589ac2',2.5);out()}
  }
  if(j.id===3&&j.pulls<4){
    at(X(j.buried),Y(j.buried));
    oval(0,-2,13,7,'#fff',ink,1);line(0,-8,4,-14,ink,4);line(4,-14,9,-15,ink,4);
    for(let i=0;i<4;i++){const q=(now*.9+i*.25)%1;c.globalAlpha=1-q;oval(9+q*6,-16-q*20,2+q*5,2+q*5,ink)}
    c.globalAlpha=1;txt(j.pulls+'/4',-2,2,7,yellow);out()
  }
}
let cacheKey='',bg;
function bootIcon(x,y){
  at(x,y,.86,-.18);
  path('M-7 -14H2V-7Q10 -7 10 -2V0H-7Z','#623c2a',ink,1.5);
  line(-5,-12,0,-12,'#ffb651',1.4);line(-6,-2,8,-2,'#ae7847',1.2);
  out();
}
function carrotIcon(x,y){
  at(x,y,1,-.32);
  path('M-6 -3Q-7 0 -5 3L6 0Z','#ff8227',ink,1);
  line(-5,0,-9,-2,'#2e8458',1.4);line(-5,0,-9,2,'#2e8458',1.4);
  out();
}
function gullIcon(g,reduced,loot='boot'){
  const wing=reduced?4:1+5*Math.sin(g.t*25);
  at(g.x,g.y,g.state==='perched'?.86:1,0,g.dir);
  oval(0,0,9,4,'#f4fbff',ink,1.2);oval(7,-3,4.2,4,'white',ink,1.15);
  path('M9 -4L16 -2L10 0Z',yellow,ink,.75);oval(8,-4,.8,.8,ink);
  path(g.state==='perched'?'M4 -1Q-6 -5 -10 2L1 2Z':'M3 0Q-2 '+(-8-wing)+' -12 '+(-3-wing)+'L-5 3Z','#a6bfda',ink,1);
  if(g.state==='perched'){line(-3,3,-3,7,'#f5a34e',1.3);line(2,3,2,7,'#f5a34e',1.3)}
  out();
  if(loot==='boot')bootIcon(g.x-4*g.dir,g.y+12);
  if(loot==='mitten')mittenIcon(g.x-4*g.dir,g.y+7);

  if(g.shot){
    const s=g.shot,k=clamp(s.t/.38,0,1);
    oval(s.x+(s.tx-s.x)*k,s.y+(s.ty-s.y)*k-(reduced?0:Math.sin(k*Math.PI)*18),5,5,milk,ink,1);
  }
}
function dominoArt(d,reduced){
  const t=d.t,dir=d.wx>108?1:-1;
  if(t<.52){
    const k=t/.52,x=d.x+(d.wx-d.x)*k,y=d.y+(65-d.y)*k-(reduced?0:Math.sin(k*Math.PI)*20);
    oval(x,y,5,5,milk,ink,1.15);
  }else if(t<.98){
    box(d.wx-10,54,20,24,'#fff7be',1,ink,1.7);
    line(d.wx-7,57,d.wx+7,75,ink,1.2);line(d.wx-7,73,d.wx+7,58,ink,1.2);
    txt('KEV!',d.wx,51,6,yellow);
  }else if(t<2.5){
    const travel=clamp((t-.98)/.49,0,1);
    const x=d.wx+(d.bin.x-d.wx)*travel,y=90+(d.bin.y-89)*travel;
    const slide=clamp((t-1.47)/.37,0,1),bx=d.bin.x+dir*slide*21,by=d.bin.y+slide*14;
    at(x-dir*10*slide,y-12+slide*7,.67,reduced?0:dir*(.1+travel*1.35),dir);
    oval(0,4,11,2,'#30567955');
    line(-4,-4,-3,3,ink,5);line(4,-4,7,1,ink,5);
    box(-9,-21,18,17,'#985bd1',4,ink,1.5);oval(0,-26,7,8,'#fbb787',ink,1.5);
    box(-8,-34,16,6,'#e64d48',2,ink,1.4);line(-3,-27,1,-25,ink,1);line(6,-27,3,-25,ink,1);oval(2,-21,2,2,'#77353d');
    out();
    at(bx,by,.69,reduced?0:-dir*slide*1.3);
    box(-7,-17,14,17,'#4187c7',2,ink,1.4);box(-9,-19,18,4,'#95daf8',1,ink,1.3);out();
    if(t>=1.73){
      departingCar(dir>0?72:144,dir,1.25+(t-1.73), 'NAN','#f1463a',reduced);
      if(t>=1.84&&t<2.24)txt('HONK!',108,285,6.5,yellow);
    }
  }
}
function mittenIcon(x,y){
  at(x,y,.8,-.38);
  path('M-4 4L-4 -1Q-8 -1 -7 -4Q-6 -6 -4 -3L-4 -7Q0 -11 4 -7L4 4Z','#ff655d',ink,1.3);
  box(-4,3,8,3,'#ffcc6a',1,ink,.8);out();
}
function kevIcon(x,y,dir,bucket=false,raised=false){
  at(x,y,.7,0,dir);
  oval(0,2,13,3,'#193c5855');
  line(-4,-5,-5,0,ink,5);line(4,-5,5,0,ink,5);
  box(-9,-21,18,17,'#985bd1',4,ink,1.5);
  oval(0,-26,7,8,'#fbb787',ink,1.5);
  box(-8,-34,16,6,'#e64d48',2,ink,1.4);
  line(-3,-27,1,-25,ink,1);line(6,-27,3,-25,ink,1);
  if(bucket){
    const y=raised?-30:-15;
    line(5,-14,13,y,'#985bd1',4);
    path('M10 '+y+'h13l-2 10h-9Z','#7dc5e6',ink,1.25);
    oval(16.5,y,6.5,2,'#d3f7ff',ink,.9);
  }
  out();
}
function paybackArt(j,a,reduced){
  const k=a.payback;
  if(!k){
    if(j.id===0&&j.t>=1){
      const close=a.action(j)==='window';
      box(143,54,20,24,'#ffcd77',1,ink,1.4);
      line(153,55,153,76,ink,1.2);line(144,65,162,65,ink,1.2);
      txt('KEV',153,51,6,close?'#fff5ba':'#f7cb5b');
    }
    return;
  }
  if(k.state==='done')return;
  if(k.state==='shot'){
    const t=clamp(k.t/.36,0,1),x=k.x+(153-k.x)*t,y=k.y+(65-k.y)*t;
    oval(x,y-(reduced?0:Math.sin(t*Math.PI)*12),5,5,milk,ink,1.2);
    return;
  }
  const x=153-Math.min(16,k.state==='windup'?k.t*27:16);
  kevIcon(x,106,-1,k.state==='windup',k.t>.87);
  if(k.state==='windup'){
    oval(108,113,17,8,'#fff3ad45','#ffe16a',1.5);
    txt('BAIT HERE',108,125,5.6,yellow);
    if(k.t>.85)txt('!',x,79,9,yellow);
  }else if(k.state==='splash'){
    const t=clamp(k.t/.32,0,1);
    const tx=k.nangot?108:k.tx,ty=k.nangot?81:k.ty-7;
    oval(x+(tx-x)*t,88+(ty-88)*t-(reduced?0:Math.sin(t*Math.PI)*15),8,4,'#a5ebfa',ink,.9);
  }else if(k.nangot){
    const sweep=reduced?.8:clamp(k.t*3,0,1),y=69;
    line(99,y+5,99+Math.cos(sweep*2.5)*11,y+5-Math.sin(sweep*2.5)*10,'#dafaee',1.4);
    line(110,y+5,110+Math.cos(sweep*2.5)*11,y+5-Math.sin(sweep*2.5)*10,'#dafaee',1.4);
    if(k.t>.13&&k.t<.65){
      for(let i=0;i<9;i++)oval(108+sweep*(10+i*3.5),81+rand(i)*21,2.4,1.5,'#d4f6ff');
      txt('SPLAT!',146,86,7.6,yellow);
    }
  }
}
function mittenArt(m,reduced){
  if(!m||m.t>=3.5)return;
  const {t,x,y,kx,kY,px,py}=m;
  const fly=clamp((t-.28)/.82,0,1),dir=kx>x?1:-1;
  const chase=clamp((t-1.1)/2.4,0,1),escape=kx<108?1:-1;
  if(t<.28)cod(px+(x-px)*t/.28,py+(y-py)*t/.28,.29);
  gullIcon({x:x+(kx-x)*fly+escape*chase*122,y:y+(kY-26-y)*fly-chase*29,t,dir:t<1.1?dir:escape,state:'flying'},reduced,t>=1.1?'mitten':'none');
  kevIcon(kx+escape*Math.max(0,chase*119-17),kY,escape);
  if(t>=1.1&&t<2.55)txt('ME MITTEN!',kx+escape*chase*60,kY+12,7,yellow);
}
function baitArt(j,reduced){
  const a=j.antics,b=a.bait,mark=a.baitMark(j);
  if(mark){
    oval(mark.x,mark.y,15,7,'#fae27a55','#ffdb60',1.25);
    txt('DECOY',mark.x,mark.y+13,6,yellow);
  }
  if(!b||b.state==='done')return;
  if(b.state==='ready'){
    frosty(b.x,b.y);
    txt('BAIT',b.x,b.y+10,6,yellow);
    return;
  }
  const t=b.t,dir=b.dir;
  for(const bin of b.bins){
    at(bin.x+(bin.hit?dir*5:0),bin.y,.56,bin.hit?dir*.85:0);
    box(-7,-16,14,16,'#448b72',1,ink,1.5);box(-8,-18,16,4,'#9ee5b9',1,ink,1.3);out();
  }
  const glide=clamp(t/.65,0,1),bounce=clamp((t-.65)/.71,0,1);
  const wx=dir>0?153:63;
  if(t<1.55){
    const end=108+dir*87;
    const x=108+dir*87*glide+(wx-end)*bounce,y=b.y+(275-b.y)*glide+(66-275)*bounce;
    at(x,y,1,reduced?0:dir*t*7);
    oval(0,0,8,8,milk,ink,1.2);oval(-3,-2,1,1,ink);oval(3,-2,1,1,ink);
    path('M0 1L9 2L0 4Z','#ff8a34',ink,.7);out();
  }
  if(t>=1.36){
    box(wx-10,54,20,24,'#ffebb3',1,ink,1.5);
    txt('DING DONG!',wx,50,6,yellow);
    txt('WHO IS IT?',wx,91,6,milk);
  }
}
function dabberIcon(x,y){
  at(x,y,1,-.22);box(-4,-9,8,17,'#ea55c7',2,ink,1.1);
  box(-4,-11,8,5,'#ffe982',1,ink,1);box(-3,0,6,3,'#ffeeee',1);out();
}
function getawayArt(j,reduced){
  const r=j.antics.ride;
  box(0,45,216,257,'#b6d8ee');
  box(30,45,156,257,'#415d7a',3,ink,1.3);
  for(const x of [32,184])line(x,45,x,302,'#e0f8ff',2.4);
  const scroll=reduced?0:(Math.min(r.t,5)*79)%28;
  for(let y=28;y<330;y+=28)box(107,y-scroll,2,12,'#ffdf8275',1);
  for(let i=0;i<12;i++){
    const y=45+((i*29+267-scroll)%258);
    oval(13+rand(i)*6,y,11,5,'#eefaff');oval(197+rand(i)*7,y+4,11,5,'#eefaff');
  }
  for(const b of r.banks)if(b.y<314&&b.y>46&&!b.hit){
    oval(b.x,b.y,14,7,'#c1e4fb',ink,1.1);oval(b.x-3,b.y-3,11,6,milk);
  }
  const d=r.dabber;
  if(d.state==='loose'){
    txt('DABBER!',d.x,d.y+15,6,yellow);
    dabberIcon(d.x,d.y);
    const k=clamp((296-d.y)/118,0,1);
    gullIcon({x:d.x+65*(1-k),y:Math.max(161,d.y-32),dir:-1,state:'flying'},reduced,'none');
  }
  nan(219,r.x,'NAN','#f1463a',reduced?0:r.tilt);
  for(const f of j.fx)oval(f.x,f.y,f.r,f.r,f.col);
  txt('NAN’S GETAWAY DRIVER',108,34,9.5,yellow);
  if(r.t<5)txt(d.state==='loose'?'GET THE DABBER!':d.state==='saved'?'NAN: BINGO! +900':d.state==='stolen'?'THE GULL GOT IT!':'MIND ME MIRRORS!',108,84,9.5,yellow);
  else txt(r.hits===r.banks.length?'ALL SEVEN! +800 BONUS':r.hits+' SNOWBANKS  ·  +'+(r.hits*400),108,84,9.5,yellow);
}
function anticsArt(j,reduced){
  const a=j.antics;
  if(!a.enabled)return;
  if(j.phase==='celebrate'&&a.honkPuff){
    const {x,y,t}=a.honkPuff;
    for(let i=0;i<8;i++){
      const spread=reduced?1:Math.min(.65,t)*21;
      oval(x+(i-3.5)*spread,y-4+(i%3),7,4,'#e7faff');
    }
    path('M'+(x-5)+' '+(y-3)+'l10 0l-8 3Z','#ff8227',ink,.7);
    if(t<.75)txt('HOOOOONK!',115,260,11,yellow);
    return;
  }
  if(j.phase!=='play')return;
  const {drift,boot,bowl:b,union:u}=a, p=j.p;
  if(j.t>=2&&!boot){
    oval(drift.x,drift.y,11,6,'#f3fbff','#82bcdb',1);
    oval(drift.x-2,drift.y-4,8,5,'#f3fbff');
    txt('DEEP DRIFT',drift.x,drift.y-14,4.5,yellow);
  }
  if(a.sock&&!a.gull){
    oval(boot.x,boot.y,10,6,'#e6faff','#6fabc8',1.2);
    bootIcon(boot.x,boot.y-3);
    if(boot.dug>0){
      box(boot.x-10,boot.y+6,20,3,ink,1);
      box(boot.x-10,boot.y+6,20*boot.dug/.27,3,yellow,1);
    }
  }
  if(a.gull)gullIcon(a.gull,reduced);
  paybackArt(j,a,reduced);mittenArt(a.mitten,reduced);
  if(j.t>=2&&b.state==='ready'){
    oval(b.x,b.y,10,6,'#14645e','#83ffb7',1.15);
    oval(b.x,b.y-5,5.5,5.5,milk,ink,1);
    txt('BOWL',b.x,b.y+13,5.5,'#9effbd');
    if(Math.hypot(p.x-b.x,p.y-b.y)<19)txt('LIFT TO ROLL',b.x,b.y-17,5.5,yellow);
  }
  for(const bin of b.pins){
    if(bin.extra&&a.domino)continue;
    if(bin.extra&&b.ball){
      const dir=b.x<108?1:-1;
      txt(dir>0?'→':'←',bin.x-dir*15,bin.y-2,9,yellow);
    }
    const slide=bin.extra&&!reduced?(1-Math.min(1,b.extraTime/.36))*18*(b.x<108?-1:1):0;
    at(bin.x+slide,bin.y,.68,bin.hit?bin.dir*(reduced?1:bin.tilt||.12)*1.45:slide*.04);
    box(-7,-17,14,17,bin.extra?'#4187c7':'#27784d',2,ink,1.5);
    box(-9,-19,18,4,bin.extra?'#95daf8':'#92ed8f',1,ink,1.4);
    line(-4,-13,-4,-4,'#93cbaa',1);
    for(const x of [-5,5])oval(x,1,2,2,ink);
    out();
  }
  if(a.domino)dominoArt(a.domino,reduced);
  if(b.strike&&b.ball){
    const bin=b.pins.at(-1);
    at(clamp(bin.x+(b.x<108?-21:21),28,188),bin.y-2,.62);
    oval(0,-18,6,7,'#ffba90',ink,1.4);box(-7,-27,14,5,'#ce4d3c',2,ink,1.2);
    box(-8,-13,16,12,'#ab713f',2,ink,1.2);
    line(-4,-1,-4,3,ink,2);line(4,-1,4,3,ink,2);
    const reach=Math.sign(bin.x-(clamp(bin.x+(b.x<108?-21:21),28,188)));
    line(5*reach,-10,14*reach,-6,ink,2.1);out();
  }
  if(b.ball){
    const ball=b.ball;
    oval(ball.x,ball.y+2,8,3,'#113b5877');
    at(ball.x,ball.y-4,1,reduced?0:ball.y*.1);
    oval(0,0,8.5,8.5,'#fff',ink,1.6);oval(-3,-3,2.4,1.25,'#abdbf5');out();
  }
  if(u.state==='march'||u.state==='carried'){
    for(let i=0;i<3;i++){
      const x=u.x+(i-1)*14,y=u.y-19+Math.min(19,u.t*24)+(reduced?0:Math.sin(now*8+i)*1.8);
      at(x,y,.58);frosty(0,0);
      line(9,-9,9,-40,'#7a4a35',2);box(0,-47,19,13,'#fff0bf',1,ink,1.4);
      txt(i===1?'UNION':'NO!',9.5,-38,5.5,'#823043','');
      out();
    }
    if(u.state==='march')carrotIcon(u.carrot.x,u.carrot.y-5);
    else carrotIcon(p.x+13,p.y-20);
  }else if(u.state==='help'){
    for(const [i,spot] of u.sweep.entries()){
      if(!reduced&&u.t*10<i)continue;
      at(spot.x,spot.y,.56);frosty(0,0);line(1,-13,18,-1,'#886953',2);
      box(14,-3,9,5,'#50c5e9',1,ink,1);out();
    }
  }
}
function board(canvas,j,prefs,time){
  now=prefs.reduced?j.t:time;
  const key=j.id+'-'+j.run.street;
  if(cacheKey!==key){
    bg=document.createElement('canvas');bg.width=648;bg.height=906;
    c=bg.getContext('2d');c.scale(3,3);scenery(j.id,j.run.street);
    if(j.run.street===1){
      for(let i=0;i<6;i++){
        at(44+i*25,45+Math.sin(i*.63)*6,.85);
        line(-13,-1,13,0,ink,.8);path('M-4 0L-4 6Q0 12 4 5L3 0Z',i%2?'#ff9c42':'#00afb6',ink,.9);out();
      }
    }else if(j.run.street===2){
      at(50,31,.87);box(-6,-18,12,20,'#fff4cd',1,ink,1.4);
      box(-7,-22,14,6,'#ffe064',1,ink,1.2);path('M-9 -22L0 -29L9 -22Z','#e73639',ink,1.3);
      box(-6,-10,12,5,'#ec4533');out();
    }
    if(j.id===2){box(82,47,52,43,'#a35735',0,ink,1.7);
      for(let y=49;y<88;y+=6)line(84,y,133,y,'#cb8049',3.7);
      line(108,48,108,89,milk,2);
    }
    if(j.id===2)for(const x of [66,150]){
      box(x-24,47,48,44,milk,1,ink,1.7);box(x-21,50,42,42,ink,1);
    }
    cacheKey=key;
  }
  c=canvas.getContext('2d');c.setTransform(canvas.width/216,0,0,canvas.height/302,0,0);
  c.drawImage(bg,0,0,216,302);
  if(j.antics.ride){getawayArt(j,prefs.reduced);return}
  at(0,0);
  if(j.shake&&!prefs.reduced)c.translate(Math.sin(now*112)*1.3,Math.cos(now*103)*1.1);
  snowField(j);
  const a=j.plow;
  if(a){
    const danger=j.plowDanger;
    box(38,danger,140,263-danger,'#f52e3745');
    for(let x=38;x<171;x+=10)line(x,danger,x+5,danger,'#e43d2e',1.8);
    if(a.warning)txt(a.dir===1?'PLOW  → → →':'← ←  REVERSE!',108,287,13,yellow);
  }else if(j.id===4)txt(j.passes<3?'PLOW  '+(j.passes+1)+' / 3':'GET OUT NOW!',108,285,11,yellow);
  if(j.id===1){
    j.bins.forEach(bin);
    const u=(now*31)%286-35;
    at(u,55+8*Math.sin(now*3),.9,-.1);
    oval(0,0,7,3.8,'white',ink,1);oval(6,-3,3.7,3.8,'white',ink,1);
    oval(7,-4,.8,.8,ink);path('M9 -3L16 -2L9 -1Z',yellow,ink,.7);
    path('M1 0Q-4 '+(-12+Math.sin(now*10)*6)+' -12 '+(-10+Math.sin(now*10)*6)+'L-4 1Z','#afcce2',ink,1);
    line(0,3,1,6,'#fe913a',1.2);box(-5,5,11,7,'#ea462c',1,ink,.9);
    for(let i=-3;i<6;i+=2)line(i,6,i,4-rand(i)*3,yellow,1.3);
    out();
  }
  if(j.id===2){
    departingCar(66,-1,j.cars[0],'BEV','#ef5460',prefs.reduced);
    departingCar(150,1,j.cars[1],'KEV','#2393db',prefs.reduced);
  }else if(j.arcade.rush){
    at(108,69);box(-23,-14,46,28,'#0e2748',4,ink,2);cod(1,-1,1.32,0,1);out()
  }else if(j.id!==1)departingCar(108,1,j.ending,j.id===0?'NAN':'BYE','#f1463a',prefs.reduced);
  anticsArt(j,prefs.reduced);
  for(const f of j.foes)frosty(f.x,f.y);
  for(const b of j.arcade.pinballs){
    at(b.x,b.y-9,1,prefs.reduced?0:b.spin);
    oval(0,0,8,8,'#ecfdff',ink,1.35);
    line(-5,-3,-2,-1,ink,1);line(-5,-1,-2,-3,ink,1);
    line(2,-3,5,-1,ink,1);line(2,-1,5,-3,ink,1);
    oval(0,3,2,2.3,ink);out();
  }
  for(const h of j.helpers){
    oval(h.x,h.y,10,2,'#18325177');coat='#18b0ba';shane(h.x,h.y,.74,now*11,h.task>=0,h.dir,2);
    if(h.mark)txt('⚑',h.mark.x,h.mark.y,11,yellow);
  }
  const p=j.p;
  if(j.phase==='play')prizeFish(j,prefs.reduced);
  oval(p.x,p.y,13,3,'#122e4c60');
  if(j.arcade.riding&&!j.fuss&&j.phase==='play')ride(p,prefs);
  else drawShane(p,prefs,1,j);
  if(j.turbo&&!j.fuss&&!j.arcade.riding)txt('TURBO!',p.x,p.y-47,7,yellow);
  if(j.id===3&&j.pulls<4){
    const x=X(j.buried),y=Y(j.buried);
    if(Math.hypot(x-p.x,y-p.y)<23){
      at(x,y);box(-18,6,36,5,ink,2);
      box(-17,7,34*(j.pulls+j.pullTime/.44)/4,3,yellow,1);
      txt('PULL '+j.pulls+'/4',0,21,7,milk);out();
    }else txt('↓',x,y-19+Math.sin(now*4)*2,12,yellow);
  }
  for(const q of j.projectiles)if(q.delay<=0){
    const r=q.giant?12:4;
    oval(q.x,q.y-9,r,r,'#fff',ink,1.3);oval(q.x-r*.28,q.y-8,r*.5,r*.4,'#b0def5');
  }
  if(a&&!a.warning){
    truck(a.x,a.dir,a.boss);
    const x=a.x+a.dir*(a.boss?54:39);
    for(let i=0;i<6;i++)oval(x+a.dir*i,268-i*2-Math.sin(i+now*16)*2,6-i*.4,5,'#f1fbff');
  }
  baitArt(j,prefs.reduced);
  for(const f of j.fx)oval(f.x,f.y,f.r,f.r,f.col);
  if(!prefs.reduced){
    const count=35+j.spec.sky*12;
    for(let i=0;i<count;i++){
      const y=(rand(i)*302+now*(9+i%14))%302;
      const x=(rand(i+90)*216+Math.sin(now+i)*5+(j.gust?j.wind*now*63:0)+21600)%216;
      oval(x,y,i%3*.36+.28,i%3*.36+.28,'#ffffffb0');
    }
  }
  rewards(j,prefs.reduced);
  if(j.phase==='celebrate')txt(['BINGO, B’Y!','BIN-CREDIBLE!','WELL, THAT’S THAT.','SHE RUNS!','SWEET REVENGE!'][j.id],108,34,13,yellow);
  else if(j.bannerTime>0)txt(j.banner,108,36,Math.min(12,277/j.banner.length),yellow);
  else if(j.arcade.rush&&!j.t)txt('GRAB THREE COD!',108,37,11,yellow);
  else if(j.arcade.rush&&j.left<=5)txt(Math.ceil(j.left)+'s LEFT!',108,38,13,yellow);
  out()
}
Object.assign(Snow,{art:{village,title,board,ready}});
})();
