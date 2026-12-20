import test from 'node:test';
import assert from 'node:assert/strict';
import '../game/content.js';
import '../game/save.js';
import '../game/arcade.js';
import '../game/antics.js';
import '../game/shift.js';
import '../game/replay.js';
const {Job,newRun,X,Y,offers,forecast,gear,load,save,classic,dailyDate}=globalThis.Snow;
const idle={down:false,x:0,y:0};
function advance(job,seconds,input=idle){
  for(let f=0;f<Math.round(60*seconds);f++)job.step(1/60,input);
}
function go(job,x,y,hold=.24){
  const d=Math.hypot(job.p.x-x,job.p.y-y);
  advance(job,d/82+hold,{point:true,down:true,x,y});advance(job,.06);
}
// Give the player the same point-and-drag inputs that a touch screen sends.
function solve(j){
  if(j.id===1){go(j,73,103);go(j,143,103)}
  if(j.id===3)go(j,X(j.buried),Y(j.buried),2.2);
  for(let n=0;n<280&&j.phase==='play';n++){
    if(j.plow&&j.p.y>=190){go(j,108,165);continue}
    let dest=-1,best=Infinity;
    for(let i=0;i<120;i++){
      if(!j.active(i)||!j.snow[i]||(j.plow&&Y(i)>190))continue;
      const d=Math.hypot(j.p.x-X(i),j.p.y-Y(i));
      if(d<best){best=d;dest=i}
    }
    if(dest>=0)go(j,X(dest),Y(dest),.29);
    else advance(j,.25);
  }
  advance(j,2);
  return j.phase;
}
test('a complete shift is winnable on every street with each starter using movement alone',()=>{
  for(let street=0;street<3;street++)for(const tool of ['scoop','honda','higdon']){
    const run=newRun('shift','harbour',street,tool);
    for(;run.index<5;run.index++){
      const j=new Job(run);
      assert.equal(solve(j),'won',JSON.stringify([street,tool,run.index,j.t,j.percent,j.bins,j.pulls,j.passes]));
      assert.ok(j.points>0);
      if(j.id===1)assert.ok(j.bins.every(b=>b.y===268));
      if(j.id===2)assert.ok(j.cars.every(Boolean));
      if(j.id===3)assert.equal(j.pulls,4);
      if(j.id===4)assert.equal(j.passes,3);
      const k=offers(run)[0];run.gear[k]++;
    }
  }
});
test('daily runs match across different unlocks, use Newfoundland midnight and offer no duplicate cards',()=>{
  assert.equal(dailyDate(new Date('2026-12-16T03:29:59Z')),'2026-12-15');
  assert.equal(dailyDate(new Date('2026-12-16T03:30:00Z')),'2026-12-16');
  const a=newRun('daily','2026-12-15',2,'honda'),b=newRun('daily','2026-12-15');
  for(let i=0;i<5;i++){
    a.index=b.index=i;
    assert.deepEqual(forecast(a),forecast(b));assert.deepEqual(offers(a),offers(b));
    assert.equal(new Set(offers(a)).size,3);
    const one=new Job(a),two=new Job(b);advance(one,11);advance(two,11);
    assert.deepEqual(one.snow,two.snow);assert.equal(one.buried,two.buried);
    const k=offers(a)[2];a.gear[k]++;b.gear[k]++;
  }
});
test('an overheated Honda kicks once, grumbles, then hands back the shovel before it is cool',()=>{
  const j=new Job(newRun('shift','steam',0,'honda'));j.heat=.999;
  advance(j,.05,{...idle,down:true});assert.ok(j.fuss>1.2);
  const x=j.p.x;advance(j,.6,{down:true,x:1,y:0});assert.ok(j.p.x>x);
  assert.ok(j.fuss>0);
  advance(j,.9);assert.equal(j.fuss,0);assert.ok(j.cool>0);
  for(const type of ['grumble','kick','steam'])assert.equal(j.events.filter(e=>e.type===type).length,1);
  const before=j.snow.reduce((a,b)=>a+b,0);
  advance(j,.4,{down:true,x:0,y:1});assert.ok(j.snow.reduce((a,b)=>a+b,0)<before);
  advance(j,2);assert.equal(j.cool,0);
});
test('release vents at high heat, snowballs hit, giant balls clear ice and helpers respond',()=>{
  const j=new Job(newRun('shift','release',0,'honda'));
  j.held=true;j.heat=.8;advance(j,.02);assert.equal(j.heat,0);assert.equal(j.cool,0);assert.ok(j.percent>0);
  j.charge=3;j.release();advance(j,.8);assert.ok(j.hits>=1);
  const run=newRun('shift','roll');run.gear.scoop=3;run.gear.higdon=3;
  const a=new Job(run);a.charge=5;a.ice.fill(true);a.release();assert.equal(a.helpers.length,2);assert.ok(a.helpers[0].mark);
  advance(a,.8);assert.ok(a.snow.slice(30,40).every(n=>!n));
});
test('a buried Honda and a boss cannot be skipped, and idle play times out',()=>{
  const run=newRun('shift','clock');run.index=3;const j=new Job(run);
  j.area(108,180,200);assert.ok(j.snow[j.buried]&&j.snow[110]);advance(j,70);assert.equal(j.phase,'lost');
  run.index=4;const boss=new Job(run);boss.snow.fill(0);advance(boss,1);assert.equal(boss.phase,'play');
  advance(boss,50);assert.equal(boss.phase,'lost');assert.equal(boss.passes,3);
});
test('endless collisions cost lives and every upgrade pool terminates',()=>{
  const run=newRun('endless','chaos');const j=new Job(run);j.p.y=253;advance(j,10);
  assert.equal(run.lives,2);assert.equal(j.bumps,1);
  for(const k in gear)run.gear[k]=gear[k].length;
  assert.deepEqual(offers(run),[]);
});
test('medals, unlocks and old records coexist without overwriting the original keys',()=>{
  const data=new Map([['ssa-leaderboard','[{"initials":"ASH","score":9001}]']]);
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const p=load();p.medals[0]=7;p.chain=28;p.hits=6;save(p);const q=load();
  assert.equal(q.stars,3);assert.ok(q.unlocked.includes('honda')&&q.unlocked.includes('bolt'));
  assert.deepEqual(classic(),[{initials:'ASH',score:9001}]);assert.equal(data.size,2);
  data.set('shane-2-save','invalid');assert.equal(load().stars,0);
  delete globalThis.localStorage;
});
test('a spare throw targets a remaining drift without recharging itself',()=>{
  const j=new Job(newRun('shift','drifts'));
  j.foes=[];j.charge=5;j.release();
  assert.equal(j.projectiles.length,1);
  advance(j,.8);
  assert.ok(j.percent>0);assert.equal(j.charge,0);
});
test('steady throttle naturally overheats and dropping the throttle early avoids the kick',()=>{
  const run=newRun('shift','throttle',0,'honda');
  const j=new Job(run);advance(j,7,{...idle,down:true});
  assert.ok(j.events.some(e=>e.type==='kick'));
  const other=new Job(run);advance(other,4.4,{...idle,down:true});
  advance(other,1);
  assert.ok(other.events.some(e=>e.type==='steam'));
  assert.ok(!other.events.some(e=>e.type==='kick'));
});
test('the daily weather stream does not depend on the number of tantrums',()=>{
  const a=new Job(newRun('daily','2026-12-16')),b=new Job(newRun('daily','2026-12-16'));
  a.gripes();a.foeRandom();a.gripes();
  assert.equal(a.rng(),b.rng());
});
test('Cod Rush gives every player the same route, waits for movement and lasts 30 seconds',()=>{
  const a=new Job(newRun('rush','A',2,'honda')),b=new Job(newRun('rush','B',1,'higdon'));
  assert.deepEqual(a.arcade.school,b.arcade.school);
  assert.deepEqual(a.gear,b.gear);
  advance(a,4);assert.equal(a.left,30);
  for(const f of [...a.arcade.school])go(a,f.x,f.y,.04);
  assert.ok(a.arcade.riding>0&&a.arcade.rounds===1);
  a.snow.fill(0);advance(a,5.1);assert.equal(a.arcade.school.length,3);
  assert.ok(a.snow.some(Boolean));assert.equal(a.phase,'play');
  advance(a,30);assert.equal(a.phase,'won');assert.equal(a.left,0);
  assert.ok(Math.abs(a.t-30)<.02);
});
test('the fish ride triples clears and caroms once per target, including the bonus',()=>{
  const j=new Job(newRun('rush','pinball'));
  j.arcade.riding=4.8;j.clear(60,5);
  assert.equal(j.points,Math.round(100*1.075*3));
  j.foes=[];j.snow.fill(0);j.addFoe(58,165,0);j.addFoe(117,165,0);
  const score=j.points;j.smash(j.foes[0]);
  for(let i=0;i<120;i++)j.arcade.roll(j,1/60);
  assert.equal(j.points-score,2250+3500);assert.equal(j.arcade.banks,1);
  assert.equal(j.arcade.slaps,2);assert.equal(j.arcade.pinballs.length,0);
});
test('a close shave requires the blade to pass cleanly and only scores once',()=>{
  for(const y of [178,231,252]){
    const j=new Job(newRun('shift','close-shave'));
    j.p.y=y;j.p.move=true;j.nextPass=0;
    for(let i=0;i<140;i++)j.storm(1/60);
    assert.equal(j.arcade.dodges,y===231?1:0);
    assert.equal(j.points,y===231?1500:0);
    assert.equal(j.bumps,y===252?1:0);
  }
});
test('old saves get the new stats and can unlock and equip the fish hat',()=>{
  const data=new Map([['shane-2-save',JSON.stringify({scores:{shift:32000},medals:[7,0,0,0,0]})]]);
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const p=load();assert.equal(p.scores.rush,0);assert.equal(p.rides,0);
  p.rides=1;p.slaps=10;p.dodges=3;p.hat='souvenir';save(p);
  const q=load();assert.equal(q.hat,'souvenir');assert.equal(q.scores.shift,32000);
  assert.ok(q.unlocked.includes('royal')&&q.unlocked.includes('flame'));
  delete globalThis.localStorage;
});

test('bonus waits for the warning and plow, then starts a twelve-second ridge cleanup',()=>{
  const run=newRun('bonus','ridge',2,'honda'),j=new Job(run);
  assert.equal(j.spec.title,'Buddy Just Plowed Me In');assert.equal(j.gear.scoop,1);assert.equal(j.gear.honda,0);
  assert.equal(j.percent,87);assert.ok(j.snow.slice(100).every(n=>!n));
  advance(j,2);assert.equal(j.plow,null);assert.equal(j.arcade.school.length,0);
  j.snow.fill(0);advance(j,.05);
  assert.equal(j.phase,'play');assert.equal(j.plow.warning,true);
  assert.equal(j.events.filter(e=>e.type==='horn').length,1);
  advance(j,1.2);assert.equal(j.plow.warning,true);
  advance(j,3);
  assert.equal(j.passes,1);assert.equal(j.phase,'play');
  assert.ok(j.snow.slice(100).every(n=>n>0));
  assert.ok(j.left<=12&&j.left>11);
  for(let i=100;i<120;i++)if(j.active(i))go(j,X(i),Y(i),.18);
  advance(j,2);
  assert.equal(j.phase,'won');assert.equal(j.passes,1);assert.deepEqual(run.marks,[]);
});
test('the bonus times out and does not schedule another plow pass',()=>{
  const j=new Job(newRun('bonus','no-cleanup'));
  j.snow.fill(0);advance(j,18);
  assert.equal(j.phase,'lost');assert.equal(j.passes,1);assert.equal(j.nextPass,Infinity);
});
test('Cod Rush coaches the first catch and shares a hosted rematch, not a local file',()=>{
  const {rushLesson,rushCard}=Snow;
  assert.match(rushLesson({t:0,total:0}),/Drag/);
  assert.match(rushLesson({t:4,total:1}),/1\/3 golden cod/);
  assert.match(rushLesson({t:9,total:3}),/ricochet/);
  const a={banks:2,dodges:3,slaps:5,total:7};
  const hosted=rushCard(45000,a,'https://example.com/game/index.html');
  assert.equal(hosted.name,'Cod Almighty');assert.equal(hosted.stat,'2 snowman ricochets');
  assert.match(hosted.text,/example\.com\/game\/index\.html#cod-rush/);
  for(const href of ['file:///Users/name/game.html','http://localhost:8080','http://192.168.1.2:8080'])
    assert.equal(rushCard(45000,a,href).url,'');
});

test('cars turn out at the curb and accelerate sideways, never downward off the board',()=>{
  for(const [x,dir] of [[66,-1],[150,1],[108,1]]){
    const parked=Snow.carExit(x,dir,0),approach=Snow.carExit(x,dir,.7),turn=Snow.carExit(x,dir,1.1);
    const curb=Snow.carExit(x,dir,1.29),a=Snow.carExit(x,dir,1.49),b=Snow.carExit(x,dir,1.69);
    assert.equal(parked.y,76);assert.equal(approach.x,x);assert.ok(approach.y>parked.y);
    assert.ok((turn.x-x)*dir>0);assert.ok(turn.y>261&&turn.y<278);assert.ok(turn.angle*dir<0);
    assert.equal(curb.y,278);assert.equal(a.y,b.y);assert.ok(a.spray>0&&!b.spray);
    assert.ok((b.x-a.x)*dir>(a.x-curb.x)*dir);
    const exit=Snow.carExit(x,dir,1.98);assert.ok(dir===1?exit.x>238:exit.x< -22);
  }
});
test('Bev and Kev peel out once each before the job recap',()=>{
  const run=newRun('shift','car-exit');run.index=2;
  const j=new Job(run);j.snow.fill(0);j.foes=[];
  advance(j,.05);assert.equal(j.phase,'celebrate');
  advance(j,1.25);assert.equal(j.events.filter(e=>e.type==='peel').length,0);
  advance(j,.15);assert.equal(j.events.filter(e=>e.type==='peel').length,2);
  advance(j,.8);assert.equal(j.phase,'won');assert.equal(j.events.filter(e=>e.type==='peel').length,2);
});

test('the deep drift steals one boot, shuffles its drop, and pays only once on recovery',()=>{
  const j=new Job(newRun('shift','boots')), k=new Job(newRun('shift','other boots'));
  for(const x of [j,k]){
    advance(x,2.05);go(x,x.antics.drift.x,x.antics.drift.y,.06);
    assert.ok(x.antics.sock);
  }
  assert.notDeepEqual([j.antics.boot.x,j.antics.boot.y],[k.antics.boot.x,k.antics.boot.y]);
  const {x,y}=j.antics.boot;
  go(j,x,y,.5);assert.ok(j.antics.bootDone&&!j.antics.sock);
  go(j,j.antics.drift.x,j.antics.drift.y,.35);assert.ok(!j.antics.sock);
});

test('bowling steers with pointer and keyboard and a strike earns the extra bin',()=>{
  const j=new Job(newRun('shift','bowling')), b=j.antics.bowl;
  advance(j,2.05);go(j,b.x,b.y,.12);assert.ok(b.ball);
  assert.match(j.hint(),/Steer/);
  const moveX=x=>({down:true,point:true,x,y:220});
  while(b.ball.y<200)advance(j,1/60,moveX(b.x));
  assert.ok(b.pins[0].hit);
  while(b.ball.y<222)advance(j,1/60,moveX(b.pins[1].x));
  assert.ok(b.pins[1].hit);
  while(b.ball.y<238)advance(j,1/60,moveX(b.x));
  assert.ok(b.strike);assert.equal(b.pins.length,4);
  while(b.ball&&b.ball.y<275)advance(j,1/60,moveX(b.pins[3].x));
  assert.ok(b.pins[3].hit);
  advance(j,1);assert.equal(b.state,'done');
  assert.ok(j.points>=1600);
  const k=new Job(newRun('shift','bowl-keyboard')), kb=k.antics.bowl;
  advance(k,2.05);go(k,kb.x,kb.y);
  const x=kb.ball.x;
  advance(k,.12,{down:true,x:1,y:0});
  assert.ok(kb.ball.x>x+6);
});

test('the union waits for its carrot, clears an active strip, and disbands',()=>{
  const j=new Job(newRun('shift','union')), u=j.antics.union;
  j.smash(j.foes[0]);assert.equal(u.state,'quiet');
  j.smash(j.foes[0]);assert.equal(u.state,'march');assert.ok(u.carrot);
  advance(j,.4);go(j,u.carrot.x,u.carrot.y,.1);assert.equal(u.state,'carried');
  go(j,u.x,u.y,.1);assert.equal(u.state,'help');assert.ok(u.sweep.length);
  assert.ok(u.sweep.every(({x,y})=>j.snow[Snow.cell(x,y)]===0));
  advance(j,2);assert.equal(u.state,'done');
  for(const m of ['rush','bonus'])assert.ok(!new Job(newRun(m,'union')).antics.enabled);
});

test('a glancing bank off the bonus bin plays the full domino exactly once',()=>{
  const j=new Job(newRun('shift','domino')), a=j.antics,b=a.bowl;
  j.t=3;j.p.x=b.x;j.p.y=b.y;assert.ok(a.launch(j));
  for(const pin of b.pins)pin.hit=true;
  a.roll(j,1/60,idle);
  const extra=b.pins.at(-1),dir=b.x<108?1:-1;
  const before=j.points;
  b.extraTime=.5;b.ball.x=extra.x-dir*7;b.ball.y=extra.y-3;
  a.roll(j,1/60,idle);
  assert.ok(a.domino);assert.equal(a.domino.wx,dir===1?153:63);assert.equal(b.ball,null);
  for(let i=0;i<180;i++)a.playDomino(j,1/60);
  assert.equal(j.points-before,2300);
  for(const type of ['slip','crash','honkReply'])assert.equal(j.events.filter(e=>e.type===type).length,1);
});

test('a slow boot rescue attracts the gull; it perches on a miss and drops the boot on a close toss',()=>{
  const j=new Job(newRun('shift','gull')),a=j.antics;
  advance(j,2.05);go(j,a.drift.x,a.drift.y,.02);
  advance(j,1.85);assert.ok(a.gull);assert.equal(a.action(j),'toss');
  j.p.x=40;j.p.y=260;a.gull.x=170;a.gull.y=104;a.gull.baseline=104;
  assert.ok(a.press(j));assert.ok(!a.press(j));
  advance(j,.4);assert.equal(a.gull.state,'perched');
  j.p.x=a.gull.x-25;j.p.y=a.gull.y+8;
  assert.ok(a.press(j));advance(j,.4);
  assert.equal(a.gull,null);assert.ok(a.sock);
  go(j,a.boot.x,a.boot.y,.45);assert.ok(a.bootDone);
});

test('Nan answers the first honk and her third blast flattens only the nearest snowman',()=>{
  const j=new Job(newRun('shift','honk')),a=j.antics;
  assert.ok(!a.press(j));
  const target={x:141,y:245},other={x:55,y:122};
  j.foes=[target,other];j.phase='celebrate';advance(j,.33);
  assert.equal(a.action(j),'honk');
  assert.ok(a.press(j));advance(j,.2);
  assert.equal(j.events.filter(x=>x.type==='honkReply').length,1);
  assert.ok(a.press(j));assert.ok(a.press(j));assert.ok(!a.press(j));
  assert.deepEqual(j.foes,[other]);
  assert.equal(j.events.filter(x=>x.type==='honkLong').length,1);
  assert.equal(j.hits,0);
  advance(j,2);assert.equal(j.phase,'won');
});

test('Kev’s window spends a snowball; baiting at Nan’s car pays once and triggers the wipers',()=>{
  const j=new Job(newRun('shift','payback')),a=j.antics;
  j.p.x=153;j.p.y=109;j.charge=2;
  assert.equal(a.press(j,'window'),false);
  j.charge=3;
  assert.equal(a.action(j),'window');assert.ok(a.press(j,'window'));assert.equal(j.charge,0);
  assert.equal(a.press(j,'window'),false);
  advance(j,.4);assert.equal(a.payback.state,'windup');
  j.p.x=108;j.p.y=113;
  const points=j.points;
  advance(j,2);
  assert.equal(a.payback.nangot,true);assert.match(j.banner,/NOT MY FAULT/);
  assert.equal(j.points-points,1800);
  assert.equal(j.events.filter(e=>e.type==='honkReply').length,1);
  advance(j,1.3);assert.equal(a.payback.state,'done');assert.equal(j.points-points,1800);
});

test('Kev telegraphs the throw so moving off the target earns a dodge, while standing still gets splashed',()=>{
  for(const dodge of [false,true]){
    const j=new Job(newRun('shift','payback')),a=j.antics;
    j.p.x=153;j.p.y=110;j.charge=3;a.press(j,'window');
    advance(j,1.95);assert.equal(a.payback.state,'splash');
    if(dodge)j.p.y=153;
    advance(j,.42);
    assert.equal(j.points,dodge?300:0);
    assert.equal(j.stun>0,!dodge);
  }
});

test('the gull accepts a cod nearby without spending Cod Mode progress, drops the boot and swaps it for a mitten',()=>{
  const j=new Job(newRun('shift','gull-bribe')),a=j.antics;
  a.boot={x:151,y:171,age:2,dug:0};
  a.gull={x:151,y:159,baseline:159,t:0,dir:1,state:'perched',shot:null};
  j.p.x=40;j.p.y=245;
  j.arcade.catch(j,{x:40,y:245});
  assert.equal(a.extraAction(j),'');assert.equal(a.press(j,'bribe'),false);
  j.p.x=142;j.p.y=165;
  assert.equal(a.action(j),'toss');assert.equal(a.extraAction(j),'bribe');
  assert.ok(a.press(j,'bribe'));assert.equal(a.gull,null);assert.equal(a.fishBribes,0);
  assert.equal(j.arcade.total,1);assert.equal(a.boot.x,151);
  const before=j.points;
  advance(j,1.2);
  assert.equal(j.points-before,1000);assert.match(j.banner,/MITTEN/);
  advance(j,1);assert.equal(j.points-before,1000);
  go(j,a.boot.x,a.boot.y,.45);assert.ok(a.bootDone);
});

test('Nan offers a short window to take the wheel; the timed ride steers with either control and awards banks once',()=>{
  for(const point of [false,true]){
    const j=new Job(newRun('shift','nan-ride')),a=j.antics;
    j.phase='celebrate';advance(j,.35);
    assert.equal(a.press(j,'drive'),false);
    assert.ok(a.press(j,'honk'));advance(j,.2);
    assert.equal(a.extraAction(j),'drive');assert.ok(a.press(j,'drive'));assert.equal(a.action(j),'');
    advance(j,.1,point?{down:true,point:true,x:45,y:219}:{down:true,x:-1,y:0});
    assert.ok(a.ride.x<105);
    while(a.ride.t<5.01){
      const target=a.ride.banks.find(b=>!b.hit&&b.y>=202)?.x??108;
      const dx=target-a.ride.x;
      j.step(1/60,point?{down:true,point:true,x:target,y:219}:{down:Math.abs(dx)>1,x:Math.sign(dx),y:0});
    }
    const expected=3600+(a.ride.dabber.state==='saved'?900:0);
    assert.equal(a.ride.hits,7);assert.equal(j.points,expected);assert.equal(j.phase,'celebrate');
    advance(j,1.4);assert.equal(j.phase,'won');assert.equal(j.points,expected);
  }
  const j=new Job(newRun('shift','nan-no-ride'));
  j.phase='celebrate';advance(j,.35);j.antics.press(j,'honk');advance(j,2);
  assert.equal(j.phase,'won');assert.equal(j.antics.ride,null);
});

test('plow bait can be set from outside either blade warning and hits three bins and one doorbell',()=>{
  for(const boss of [false,true]){
    const run=newRun('shift','decoy');if(boss)run.index=4;
    const j=new Job(run),a=j.antics;
    j.nextPass=.6;
    j.p.x=40;j.p.y=110;
    advance(j,.1);assert.equal(a.press(j,'bait'),false);
    assert.equal(j.plow.warning,true);
    j.p.x=108;j.p.y=j.plowDanger-12;
    assert.equal(a.extraAction(j),'bait');assert.ok(a.press(j,'bait'));
    assert.equal(a.press(j,'bait'),false);assert.equal(a.bait.state,'ready');
    j.p.y=160;
    advance(j,4.6);
    assert.ok(a.bait.bins.every(b=>b.hit));assert.equal(a.bait.state,'done');
    assert.equal(j.points,1600);assert.equal(j.bumps,0);
    assert.equal(j.replayCue.title,'Local Man Blames Wind');
    advance(j,1);assert.equal(j.points,1600);
  }
  for(const mode of ['rush','bonus']){
    const j=new Job(newRun(mode,'decoy'));
    j.plow={warning:true};
    assert.equal(j.antics.baitMark(j),null);
  }
});

test('the bingo dabber can be recovered for chips or stolen if you stay on the wrong side',()=>{
  for(const catchIt of [true,false]){
    const j=new Job(newRun('shift','bingo-bag'));
    j.phase='celebrate';advance(j,.4);j.antics.press(j,'honk');advance(j,.22);
    assert.ok(j.antics.press(j,'drive'));
    const r=j.antics.ride;
    advance(j,2.6);assert.equal(r.dabber.state,'loose');
    const pts=j.points, hits=r.hits;
    advance(j,2,{down:true,point:true,x:catchIt?r.dabber.x:174,y:219});
    assert.equal(r.dabber.state,catchIt?'saved':'stolen');
    assert.equal(j.replayCue.title,catchIt?'Bingo Dabber Recovered':'Gull Wins at Bingo');
    assert.equal(j.points-pts,(catchIt?900:0)+(r.hits-hits)*400);
  }
});

test('a replay captures the lead-up and aftermath, freezes its frames, and ends after three seconds',()=>{
  let frame=0,allocations=0;
  const replay=new Snow.Replay(out=>{
    if(!out){out={};allocations++}
    out.frame=frame++;return out;
  });
  const first={title:'Local Man Blames Wind'};
  for(let i=0;i<=43;i++)replay.capture(i*.11,i>=40?first:null);
  assert.equal(replay.clip.title,first.title);
  assert.equal(replay.clip.frames.length,30);
  const frozen=replay.clip.frames.map(f=>f.frame);
  for(let i=44;i<160;i++)replay.capture(i*.11,first);
  assert.deepEqual(replay.clip.frames.map(f=>f.frame),frozen);
  assert.equal(replay.at(0).frame,frozen[0]);assert.equal(replay.at(2.99).frame,frozen.at(-1));
  assert.equal(replay.at(3),null);assert.ok(allocations<=60);
  replay.capture(18,{title:'Gull Wins at Bingo'},true);
  assert.equal(replay.clip.title,'Gull Wins at Bingo');
  replay.reset();assert.equal(replay.at(0),null);
});
