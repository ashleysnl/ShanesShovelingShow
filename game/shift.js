(() => {
  const {random,forecast,clamp}=Snow;
  const X=i=>45+(i%10)*14,Y=i=>101+Math.floor(i/10)*14;
  const sq=(x,y)=>x*x+y*y;
  const cell=(x,y)=>clamp(Math.floor((x-38)/14),0,9)+10*clamp(Math.floor((y-94)/14),0,11);
  const colours=['#fffdf1','#80f7f4','#ffca28','#ff5e46'];
  function walk(p,dx,dy,distance){
    const d=Math.hypot(dx,dy);
    if(d<.05)return;
    p.ux=dx/d;p.uy=dy/d;
    if(Math.abs(p.ux)>.16)p.dir=Math.sign(p.ux);
    p.x=clamp(p.x+p.ux*Math.min(distance,d),40,176);
    p.y=clamp(p.y+p.uy*Math.min(distance,d),96,261);
  }
  // Canvas coordinates: garage y=76, curb y=263, travel lane y=278.
  const peelAt=1.29;
  function carExit(x,dir,time){
    const approach=.96,arc=.33,r=17;
    if(time<=approach)return {x,y:76+185*Math.max(0,time)/approach,angle:0,dir,side:0,spray:0};
    if(time<peelAt){
      const a=(time-approach)/arc*Math.PI/2;
      return {x:x+dir*r*(1-Math.cos(a)),y:261+r*Math.sin(a),angle:-dir*a,dir,
        side:clamp((a/Math.PI*2-.35)/.55,0,1),spray:0};
    }
    const t=time-peelAt;
    return {x:x+dir*(r+84*t+250*t*t),y:278,angle:-dir*Math.PI/2,dir,side:1,
      spray:t<.36?1-t/.36:0};
  }
  class Job {
    constructor(run){
      this.run=run;
      this.spec=forecast(run);
      const {id,sky,difficulty,limit}=this.spec;
      this.ridge=run.mode==='bonus';this.id=id;this.rng=random(run.seed+'-'+run.index);
      this.gear=run.gear;this.t=0;this.left=limit;
      this.foeRandom=random(run.seed+'-foes-'+run.index);
      this.gripes=random(run.seed+'-gripes-'+run.index);
      this.phase='play';this.points=0;this.combo=0;this.best=0;this.chain=0;
      this.p={x:108,y:184,ux:0,uy:-1,dir:1,move:false};
      this.snow=[];this.ice=[];this.lane=[];
      this.bins=[{x:73,y:103,rolling:false},{x:143,y:103,rolling:false}];
      this.cars=[0,0];this.first=-1;
      this.buried=32+Math.floor(this.rng()*5)+10*Math.floor(this.rng()*4);
      this.pulls=0;this.pullTime=0;
      this.plow=null;this.passes=0;this.nextPass=id===4?5:6+this.rng()*2;
      this.stun=0;this.bumps=0;this.hits=0;this.trick=false;this.shake=0;
      this.heat=0;this.fuss=0;this.cool=0;this.stamina=1;this.charge=0;this.throwTime=0;this.held=false;
      this.projectiles=[];this.fx=[];this.events=[];this.helpers=[];this.foes=[];
      this.banner='';this.bannerTime=0;this.scrape=0;this.idle=0;
      this.nextWeather=5;this.nextFoe=17;this.nextGust=7;this.gust=0;this.wind=1;
      this.nextQuip=9;this.beep=0;this.ending=0;this.turbo=false;
      this.arcade=new Snow.Arcade(this);
      this.antics=new Snow.Antics(this);
      this.groups=this.arcade.rush?[[0,9]]:id===1?[[1,3],[6,8]]:id===2?[[0,3],[6,9]]:id===0?[[3,6]]:[[2,7]];
      for(let i=0;i<120;i++){
        this.lane[i]=this.groups.findIndex(([a,b])=>i%10>=a&&i%10<=b);
        this.ice[i]=sky===2&&this.rng()<.28;
        this.snow[i]=(id===3&&i>=70?2.25:1)+difficulty*.13+(this.ice[i]?.5:0)+this.rng()*.22;
      }
      if(this.ridge){
        const patches=new Set([35,44,55,65,74,75]);
        this.snow=this.snow.map((_,i)=>patches.has(i)?.95:0);
        this.p.y=177;this.nextPass=Infinity;this.nextWeather=Infinity;this.nextFoe=Infinity;
      }else{
        this.addFoe(51,141,14);this.addFoe(164,217,-16);
        if(difficulty||id>=2)this.addFoe(60,183,20);
      }
      if(this.gear.higdon)this.addHelper(55);
      if(this.gear.higdon>=3)this.addHelper(159);
      this.count();
    }
    addFoe(x,y,v){this.foes.push({x,y,v:v*(1+.06*this.spec.difficulty),trail:0})}
    addHelper(x){this.helpers.push({x,y:114,dir:1,mark:null,think:0,task:-1})}
    get blower(){return this.gear.honda>0||(this.id===3&&this.pulls===4)}
    get endless(){return this.run.mode==='endless'}
    get plowDanger(){return this.plow?.boss?[226,217,205][this.plow.stage]:237}
    highlight(title){this.replayCue={title}}
    emit(type,value){this.events.push({type,value})}
    say(text,sec=1.35){this.banner=text;this.bannerTime=sec}
    burst(x,y,n=6,col=0){
      for(let j=0;j<n&&this.fx.length<115;j++){
        this.fx.push({x,y,vx:Math.random()*74-37,vy:-Math.random()*68-14,
          r:Math.random()*1.5+.6,t:.28+Math.random()*.24,col:col===4?colours[j%4]:colours[col]});
      }
    }
    active(i){
      const l=this.lane[i];
      if(l<0)return false;
      if(this.id===2&&this.cars[l])return false;
      if(this.id===1&&Y(i)<this.bins[l].y-6)return false;
      return true;
    }
    count(){
      this.remaining=[0,0];this.total=0;
      for(let i=0;i<120;i++)if(this.lane[i]>=0){
        this.total++;
        if(this.snow[i]>0&&this.active(i))this.remaining[this.lane[i]]++;
      }
      this.percent=Math.floor(100*(1-(this.remaining[0]+this.remaining[1])/this.total));
    }
    // The simulation, including weather, only uses the seeded generator. Cosmetic flecks do not consume it.
    clear(i,amount,helper=false){
      if(i<0||i>=120||!this.snow[i])return false;
      if(this.id===3&&this.pulls<4&&(i===this.buried||i>=70))return false;
      this.snow[i]=Math.max(0,this.snow[i]-amount);
      if(!this.snow[i]){
        this.burst(X(i),Y(i),helper?2:5);
        if(helper){this.points+=25;return true}
        this.combo++;this.best=Math.max(this.combo,this.best);this.chain=2.4;
        this.charge=Math.min(5,this.charge+1);
        const risk=this.plow&&this.p.y>=230;
        const points=Math.round((this.active(i)?100:30)*(1+Math.min(this.combo,60)*.075)*(risk?2.2:1)*(this.arcade.riding?3:1));
        this.points+=points;this.arcade.score(this,points);
        if(this.combo%15===0){
          this.emit('combo');
          if(!this.bannerTime)this.say(['FLAT OUT!','SOME SCOOP!','SNOW WAY!','BLIZZARD GOD!'][Math.min(3,this.combo/15-1)],.8);
        }
      }
      return true;
    }
    area(x,y,r){
      for(let i=0;i<120;i++)if(sq(X(i)-x,Y(i)-y)<r*r)this.clear(i,4);
      for(const f of [...this.foes])if(sq(f.x-x,f.y-y)<r*r)this.smash(f);
      this.burst(x,y,26,1);
    }
    smash(f,bank=false){
      if(!this.foes.includes(f))return;
      this.foes.splice(this.foes.indexOf(f),1);this.hits++;this.points+=(this.arcade.riding||bank)?2250:750;this.arcade.smash(this,f,bank);
      this.burst(f.x,f.y-12,22,4);this.emit('pop');if(!this.arcade.riding&&!bank)this.say(['GET ON WITH YA!','SNOWMAN DOWN!','RIGHT IN THE CARROT!'][this.hits%3],1.05);
      this.antics.onSmash(this,f);
    }
    release(){
      const {p,gear:g}=this;
      if(this.antics.launch(this))return;
      if(this.blower&&this.heat>.59&&!this.cool){
        this.heat=0;this.area(p.x,p.y,30+g.honda*8);this.say('STEAM CLEAN!');this.emit('steam');
      }
      if(this.charge<3)return;
      const giant=g.scoop===3&&this.charge===5;
      const f=this.foes.slice().sort((a,b)=>sq(a.x-p.x,a.y-p.y)-sq(b.x-p.x,b.y-p.y))[0];
      // When there are no snowmen, bank the throw into a drift ahead.
      let drift=-1,best=Infinity;
      if(!f&&!giant){
        for(let i=0;i<120;i++){
          if(!this.active(i)||!this.snow[i])continue;
          const distance=sq(X(i)-p.x-p.ux*54,Y(i)-p.y-p.uy*54);
          if(distance<best){best=distance;drift=i}
        }
        if(drift<0)return;
      }
      const x=giant?p.x:(f?.x??X(drift));
      const y=giant?(p.uy<0?90:268):(f?.y??Y(drift));
      this.projectiles.push({x:p.x,y:p.y,tx:x,ty:y,delay:.11,f:giant?null:f,giant,life:1.8});
      if(g.higdon>=2)for(const h of this.helpers){h.mark={x,y,t:3};h.think=0}
      if(Math.abs(x-p.x)>2)p.dir=Math.sign(x-p.x);
      this.throwTime=.27;this.charge=0;this.emit('throw');
      if(giant)this.say('HURRY HARD!');
    }
    shots(dt){
      for(const a of this.projectiles){
        a.life-=dt;a.delay-=dt;
        if(a.delay>0)continue;
        const x=a.f?.x??a.tx,y=a.f?.y??a.ty;
        const d=Math.hypot(x-a.x,y-a.y),speed=a.giant?155:255;
        if(d<=speed*dt+1){
          a.life=0;
          if(a.f)this.smash(a.f);
          else if(a.giant)this.area(x,y,23);
          else {
            const charge=this.charge;
            this.area(x,y,14.5);this.charge=charge;
            this.emit('pop');
          }
          continue;
        }
        a.x+=(x-a.x)/d*speed*dt;a.y+=(y-a.y)/d*speed*dt;
        if(a.giant){
          this.areaTrail(a.x,a.y);
          for(const f of [...this.foes])if(sq(a.x-f.x,a.y-f.y)<450)this.smash(f);
        }
      }
      this.projectiles=this.projectiles.filter(a=>a.life>0);
    }
    areaTrail(x,y){
      const idx=cell(x,y);
      for(let i=0;i<120;i++)if(sq(X(i)-x,Y(i)-y)<400||(this.ice[idx]&&Math.floor(idx/10)===Math.floor(i/10)))this.clear(i,5);
    }
    player(dt,input){
      const {p,gear:g}=this;
      this.turbo=(!!g.feast&&this.t%12<5)||this.arcade.riding>0;
      const active=input.down&&!this.stun&&!this.antics.bowling;
      const dx=input.point?input.x-p.x:input.x*10,dy=input.point?input.y-p.y:input.y*10;
      p.move=active;
      if(active){
        const turning=g.scoop>=2&&dx*p.ux+dy*p.uy<-.4;
        if(turning)this.turn=.14;
        this.turn=Math.max(0,(this.turn||0)-dt);
        const v=(this.turbo?121:83)*(this.turn?.54:1)*(this.stamina<=.12?.72:1)*(this.antics.sock?.79:1);
        walk(p,dx,dy,v*dt);
        if(this.gust>0)p.x=clamp(p.x+this.wind*13*dt,41,175);
      }
      if(this.fuss>0){
        const before=this.fuss;this.fuss=Math.max(0,this.fuss-dt);
        if(before>.86&&this.fuss<=.86){this.emit('kick');this.burst(p.x+this.kickDir*14,p.y-6,14,3);this.shake=.12}
        this.held=false;this.heat=Math.max(0,this.heat-dt*.36);return;
      }
      if(this.held&&!active&&!this.stun&&!this.antics.bowling)this.release();
      this.held=active;this.idle=active?0:this.idle+dt;
      if(!this.arcade.rush&&this.id===0&&this.idle>3.8){this.idle=0;this.emit('horn');this.say('NAN: B–4 I DIE, B’Y!')}
      const blower=this.blower&&!this.cool;
      let digging=false,deep=0;
      if(active){
        if(this.id===3&&this.pulls<4&&sq(X(this.buried)-p.x,Y(this.buried)-p.y)<490){
          this.pullTime+=dt;
          if(this.pullTime>=.44){
            this.pullTime=0;this.pulls++;this.emit('pull',this.pulls);
            this.say(this.pulls===4?'SHE LIVES!':'PULL '+this.pulls+' OF 4',.6);
            if(this.pulls===4){this.trick=this.t<=12;this.area(X(this.buried),Y(this.buried),34)}
          }
        }
        const radius=(g.scoop>=2?28:g.scoop?19.4:14)+(this.turbo?4:0);
        for(let i=0;i<120;i++){
          if(!this.snow[i])continue;
          const x=X(i)-p.x,y=Y(i)-p.y,along=x*p.ux+y*p.uy;
          const jet=blower&&along>=-10&&along<38+g.honda*5&&Math.abs(y*p.ux-x*p.uy)<13+g.honda*2+(g.higdon?8:0);
          if(!jet&&sq(x,y)>radius*radius)continue;
          deep=Math.max(deep,this.snow[i]);
          if(this.clear(i,dt*(this.turbo?10:jet?6:3.65)*(this.stamina<.12?.72:1)))digging=true;
        }
      }
      this.stamina=this.turbo?1:clamp(this.stamina+dt*(digging?-.064:.53),0,1);
      if(blower&&active&&!this.turbo){
        this.heat+=dt*(digging ? .27-.018*g.honda : .145);
        if(this.heat>=1){
          this.cool=3.4;this.kickDir=p.dir;this.fuss=1.36;this.heat=1;this.emit('steam');this.emit('grumble');
          this.say(['OH, FOR THE LOVE OF…','SOME GOOD YOU ARE!','START, YA PILE OF…','I JUST HAD YA FIXED!'][this.gripes()*4|0],1.38);
          if(g.honda===3)this.area(p.x,p.y,62);
        }
      }else this.heat=Math.max(0,this.heat-dt*(.58+g.honda*.1));
      if((digging||blower&&active)&&this.scrape<=0){this.scrape=.16;this.emit(blower?'motor':'dig',deep)}
    }
    crew(dt){
      for(const h of this.helpers){
        h.think-=dt;
        if(h.mark&&(h.mark.t-=dt)<=0)h.mark=null;
        if(h.think<=0||!this.snow[h.task]){
          let best=Infinity;h.task=-1;h.think=.4;
          for(let i=0;i<120;i++){
            if(!this.active(i)||!this.snow[i]||(this.id===3&&this.pulls<4&&(i>=70||i===this.buried)))continue;
            const d=Math.hypot(h.x-X(i),h.y-Y(i))+(h.mark?2*Math.hypot(h.mark.x-X(i),h.mark.y-Y(i)):Math.sign(X(i)-108)===Math.sign(this.p.x-108)?35:0);
            if(d<best){best=d;h.task=i}
          }
        }
        if(h.task<0)continue;
        walk(h,X(h.task)-h.x,Y(h.task)-h.y,dt*50);
        for(let i=0;i<120;i++)if(sq(X(i)-h.x,Y(i)-h.y)<145)this.clear(i,dt*(this.gear.higdon>=2?2.65:1.8),true);
      }
    }
    enemies(dt){
      if(this.t>this.nextFoe&&this.id!==0){
        this.nextFoe+=18;
        if(this.foes.length<3){this.addFoe(46,115+Math.floor(this.foeRandom()*9)*14,18);this.say('ANOTHER ONE?!')}
      }
      for(const f of this.foes){
        f.x+=f.v*dt;if(f.x<45||f.x>171)f.v*=-1;
        f.trail-=dt;
        const i=cell(f.x,f.y);
        if(f.trail<=0&&!this.snow[i]&&this.active(i)&&sq(f.x-this.p.x,f.y-this.p.y)>390){
          this.snow[i]=.63;f.trail=.72;
        }
      }
    }
    storm(dt){
      const {sky,difficulty}=this.spec;
      if(this.t>=this.nextWeather){
        this.nextWeather+=Math.max(2.3,6.5-difficulty*.4);
        const spread=sky>=3?2:sky===1?1:0;
        for(let j=0;j<spread+difficulty;j++){
          const i=Math.floor(this.rng()*120);
          if(this.active(i)&&!this.snow[i]&&sq(X(i)-this.p.x,Y(i)-this.p.y)>900)this.snow[i]=.53;
        }
      }
      if((sky===1||sky===4||this.id===1)&&this.t>this.nextGust){
        this.nextGust+=9;this.wind=this.rng()<.5?-1:1;this.gust=2;this.emit('gust');
        if(!this.plow)this.say(this.id===1?'THERE GO THE BINS!':this.wind>0?'GALE  → →':'← ←  GALE');
      }
      if(this.ridge&&this.nextPass===Infinity&&!this.passes&&
        !this.snow.some((n,i)=>n>0&&this.active(i))){
        this.nextPass=this.t+1.8;
      }
      const boss=this.id===4;
      if(!this.plow&&this.t>=this.nextPass-1.8){
        this.plow={x:0,dir:this.passes%2?-1:1,stage:this.passes%3,warning:true,last:-1,boss};
        this.plow.x=this.plow.dir>0?-75:291;
        this.emit('horn');this.beep=0;
      }
      const a=this.plow;if(!a)return;
      if(this.t<this.nextPass){
        if(this.beep<=0&&a.dir===-1){this.emit('beep');this.beep=.48}
        return;
      }
      if(a.warning){a.warning=false;this.emit('plow')}
      a.x+=a.dir*dt*(boss?[145,200,162][a.stage]:174+difficulty*8);
      const blade=a.x+a.dir*(boss?54:39);
      const col=Math.floor((blade-38)/14);
      if(col>=0&&col<10&&col!==a.last){
        a.last=col;
        const depth=boss?[3,4,5][a.stage]:2;
        for(let r=0;r<depth;r++){
          const i=110+col-r*10;
          if(this.gear.revenge)this.clear(i,5);
          else if(this.ridge||this.active(i))this.snow[i]=Math.max(this.snow[i],(this.ridge?1.9:boss?1.6:1.1)-r*.15);
        }
        this.burst(blade,261,10,this.gear.revenge?3:0);
        if(this.gear.revenge)this.points+=75;
      }
      const danger=this.plowDanger;
      this.antics.clipBait(this,blade,Math.abs(dt*(boss?[145,200,162][a.stage]:174+difficulty*8)),a.dir);
      if(!a.judged&&Math.abs(a.x-this.p.x)<(boss?49:33)&&this.p.y>danger-14&&this.p.y<=danger&&this.p.move){
        a.close=true;
      }
      if(Math.abs(a.x-this.p.x)<(boss?49:33)&&this.p.y>danger&&!this.stun){
        a.judged=true;
        this.p.y=danger-29;this.stun=.8;this.bumps++;this.combo=0;this.shake=.34;
        this.say('PLOWED!');this.emit('crash');this.burst(this.p.x,danger,26);
        if(this.endless)this.run.lives--;
      }
      if(a.close&&!a.judged&&(a.x-this.p.x)*a.dir>(boss?49:33)){
        a.judged=true;this.arcade.dodge(this);
      }
      if((a.dir===1&&a.x>292)||(a.dir===-1&&a.x< -76)){
        this.plow=null;this.passes++;
        if(this.ridge){
          this.nextPass=Infinity;
          this.left=12;
          this.say('BUDDY JUST PLOWED ME IN!',1.5);
        }else if(boss&&this.passes===3){
          this.nextPass=Infinity;this.left=Math.min(17,this.left);this.say('OPEN THE EXIT!');this.emit('beep');
        }else this.nextPass+=boss?9:Math.max(5.2,8.8-difficulty*.45);
      }
    }
    advanceCar(j,dt){
      const previous=this.cars[j];
      if(!previous)return;
      this.cars[j]+=dt;
      if(previous<peelAt&&this.cars[j]>=peelAt)this.emit('peel');
    }
    objectives(dt){
      if(this.id===1){
        for(const [j,b] of this.bins.entries()){
          if(!b.rolling&&sq(this.p.x-b.x,this.p.y-b.y)<550){b.rolling=true;this.emit('pop')}
          if(!b.rolling||b.y>=268)continue;
          const row=clamp(Math.floor((b.y-94+6)/14),0,11);
          const [lo,hi]=this.groups[j];
          let blocked=false;
          for(let k=lo;k<=hi;k++)if(this.snow[row*10+k])blocked=true;
          if(!blocked){
            b.y=Math.min(268,b.y+dt*(this.gust?109:42));
            if(b.y===268){this.emit('combo');this.say('BIN THERE, DONE THAT!');if(this.passes<1||(this.t<this.nextPass&&this.passes===1))this.trick=true}
          }
        }
        return this.bins.every(b=>b.y>=268);
      }
      if(this.id===2){
        for(let j=0;j<2;j++){
          if(this.cars[j]){this.advanceCar(j,dt);continue}
          if(this.remaining[j]===0){
            this.cars[j]=.0001;this.emit('horn');
            if(this.first<0){
              this.first=j;this.trick=j===1;
              if(!j){this.addHelper(152);this.say('BEV: I GOT YOU, B’Y!',2)}
              else this.say('KEV: MISSED A BIT!',2);
            }
          }
        }
        if(this.first===1&&this.t>=this.nextQuip&&!(this.antics.mitten?.t<3.5)){this.nextQuip=this.t+6;this.say('KEV: I’D USE A SHOVEL.')}
        return this.cars.every(Boolean);
      }
      if(this.ridge){
        this.trick=!this.bumps;
        return this.passes===1&&this.percent===100;
      }
      if(this.id===0)this.trick=this.hits>=2;
      if(this.id===4){this.trick=!this.bumps;if(this.passes<3)return false}
      return this.percent===100&&(this.id!==3||this.pulls===4);
    }
    hint(){
      const bait=this.antics.baitMark(this);
      if(bait&&Math.hypot(bait.x-this.p.x,bait.y-this.p.y)<58)return 'Build the decoy from above the red line, then back away!';
      if(this.plow?.warning&&this.plow.boss)return ['Wide blade! Get above the red line.','Reverse! Move away from the curb.','Big dump! Get uphill!'][this.plow.stage];
      if(this.plow?.warning)return (this.plow.dir>0?'Plow from the left!':'Reversing from the right!')+' Move up!';
      if(this.ridge)return this.passes?'Cut a lane through the ridge!':this.plow?'Let the plow pass. Stay uphill.':'Clear the last few patches.';
      if(this.fuss)return 'Shane is having a word with the Honda…';
      if(this.cool)return 'Back to the shovel • Honda cooling';
      if(this.arcade.riding)return this.foes.length?'Ram a snowman. Start a ricochet!':'Mow through snow for triple points!';
      if(this.arcade.rush){
        if(this.t<3&&!this.percent)return 'Drag or use arrows to catch three fish!';
        return 'Catch '+(3-this.arcade.total%3)+' more for Cod Mode!';
      }
      const anticHint=this.antics.hint(this.p,this.t);
      if(anticHint)return anticHint;
      if(this.id===1&&this.bins.some(b=>!b.rolling))return 'Touch both bins, then clear their lanes.';
      if(this.id===3&&this.pulls<4)return 'Dig on the exhaust puffs • '+this.pulls+'/4 pulls';
      if(this.id===4&&this.passes<3)return 'Dodge the plow • '+this.passes+'/3 passes';
      if(this.id===4)return 'Clear the exit before it reverses!';
      if(this.heat>.59&&!this.cool)return 'Release now for a steam blast!';
      if(this.charge===5&&this.gear.scoop===3)return 'Release to roll a giant snowball!';
      if(this.charge>=3)return this.foes.length?'Release to lob a snowball!':'Release to smash a drift!';
      if(this.id===2)return 'Free both cars • '+this.cars.filter(Boolean).length+'/2 out';
      return 'Clear the snow between the yellow lines.';
    }
    step(dt,input){
      if(this.phase==='lost'||this.phase==='won')return;
      if(this.arcade.rush&&!this.t&&!input.down)return;
      this.arcade.animate(dt);
      for(const a of this.fx){a.t-=dt;a.vy+=dt*180;a.x+=a.vx*dt;a.y+=a.vy*dt}
      this.fx=this.fx.filter(a=>a.t>0);
      if(this.phase==='reverse'){
        this.plow.x-=dt*314;
        if(this.plow.x< -76){this.phase='lost';this.emit('lose')}
        return;
      }
      if(this.phase==='celebrate'){
        const previous=this.ending;
        this.ending+=dt;
        this.antics.celebrate(this,dt,input);
        if(this.id===2)this.cars.forEach((_,i)=>this.advanceCar(i,dt));
        else if(this.id!==1&&!this.antics.ride&&previous<peelAt&&this.ending>=peelAt)this.emit('peel');
        if(this.ending>=Math.max(this.id===1?1.8:1.98,this.antics.honkUntil))this.phase='won';
        return;
      }
      this.t+=dt;this.left=Math.max(0,this.left-dt);
      for(const k of ['stun','shake','chain','bannerTime','throwTime','scrape','cool','gust','beep'])this[k]=Math.max(0,this[k]-dt);
      if(!this.chain)this.combo=0;
      this.player(dt,input);this.antics.step(this,dt,input);this.arcade.advance(this,dt);this.shots(dt);this.crew(dt);this.enemies(dt);this.storm(dt);this.count();
      if(this.arcade.rush){
        if(this.left<1e-6){this.left=0;this.phase='won';this.emit('win')}
        return;
      }
      if(!this.left||this.run.lives<=0){
        if(this.id===4&&this.passes===3&&!this.left){
          this.plow={x:287,dir:-1,boss:true,stage:2,warning:false};
          this.phase='reverse';this.emit('beep');this.emit('plow');this.say('AND HE’S BACK!',2);
        }else{this.phase='lost';this.emit('lose')}
      }else if(this.objectives(dt)){
        this.phase='celebrate';this.plow=null;this.stun=0;this.p.move=false;
        this.p.x=this.id===2?108:56;this.p.y=188;
        this.medals=1|(this.t<=this.spec.par?2:0)|(this.trick?4:0);
        this.points+=Math.round(this.left*150)+1500+(this.trick?1500:0);
        this.burst(108,145,70,4);this.emit('win');
      }
    }
  }
  Object.assign(Snow,{Job,X,Y,cell,carExit});
})();
