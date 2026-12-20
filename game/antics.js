(() => {
  const {clamp,random}=Snow;
  const near=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<r;
  class Antics {
    constructor(job){
      this.enabled=['shift','daily','endless'].includes(job.run.mode);
      this.rng=random(job.run.seed+'-antics-'+job.run.index);
      const right=this.rng()<.5;
      this.drift={x:right?166:50,y:129+Math.floor(this.rng()*5)*14};
      this.boot=null;this.bootDone=false;this.gull=null;this.gullDone=false;
      this.bait=null;this.payback=null;this.fishBribes=0;this.mitten=null;
      this.ride=null;this.rideOffered=false;this.domino=null;this.honks=0;this.honkUntil=0;this.replyAt=0;this.honkPuff=null;
      this.bowl={x:right?66:150,y:168,state:'ready',pins:[]};
      this.union={x:right?145:71,y:123,state:'quiet',t:0,carrot:null};
    }
    get sock(){return !!this.boot&&!this.bootDone}
    get bowling(){return !!this.bowl.ball||!!this.domino&&this.domino.t<.68}
    action(job){
      if(!this.enabled||this.ride)return '';
      if(job.phase==='celebrate'&&job.id===0&&this.honks<3&&job.ending>=.27&&job.ending<Math.max(1.92,this.honkUntil-.12))return 'honk';
      if(job.phase==='play'&&this.gull&&!this.gull.shot)return 'toss';
      if(job.phase==='play'&&job.id===0&&!this.payback&&!this.bowling&&!job.arcade.riding&&!job.stun&&job.charge>=3&&near(job.p,{x:153,y:100},35))return 'window';
      return '';
    }
    extraAction(job){
      if(!this.enabled||this.ride)return '';
      const mark=this.baitMark(job);
      if(mark&&near(job.p,mark,28)&&!job.stun&&!job.fuss&&!this.bowling)return 'bait';
      if(job.phase==='play'&&this.gull&&!this.gull.shot&&this.fishBribes&&near(job.p,this.gull,48))return 'bribe';
      if(job.phase==='celebrate'&&this.rideOffered&&job.ending<this.rideOfferUntil)return 'drive';
      return '';
    }
    press(job,action=this.action(job)){
      if(!action||(action!==this.action(job)&&action!==this.extraAction(job)))return false;
      switch(action){
        case 'honk': return this.honk(job);
        case 'toss': return this.toss(job);
        case 'window':
          job.charge=0;job.throwTime=.27;job.p.dir=1;job.emit('throw');
          this.payback={state:'shot',t:0,x:job.p.x,y:job.p.y-10};
          return true;
        case 'bribe': return this.bribe(job);
        case 'bait':
          this.bait={...this.baitMark(job),state:'ready',t:0};
          job.emit('pop');job.say('DECOY’S UP! NOW GET UPHILL.',1.3);
          return true;
        case 'drive':
          this.ride={t:0,x:108,tilt:0,hits:0,dabber:{state:'held'},banks:[85,61,110,151,140,95,64].map((x,i)=>({x,y:279+i*44,hit:false}))};
          this.honkUntil=job.ending+6.15;
          job.emit('peel');
          return true;
        default: return false;
      }
    }
    baitMark(job){
      if(!this.enabled||this.bait||job.phase!=='play'||!job.plow?.warning)return null;
      return {x:108,y:job.plowDanger+5};
    }
    clipBait(job,blade,sweep,dir){
      const b=this.bait;
      if(b?.state!=='ready'||Math.abs(b.x-blade)>Math.max(10,sweep))return;
      b.state='rolling';b.t=0;b.dir=dir;
      b.bins=[0,1,2].map(i=>({x:108+dir*(20+i*27),y:277,hit:false}));
      job.burst(b.x,b.y-12,21,1);job.emit('pop');
      job.say('THE HEAD’S LOOSE!',1.1);
    }
    stepBait(job,dt){
      const b=this.bait;
      if(b?.state!=='rolling')return;
      const prev=b.t;b.t+=dt;
      for(const [i,bin] of b.bins.entries()){
        if(!bin.hit&&b.t>=.24+i*.18){
          bin.hit=true;job.points+=200;job.burst(bin.x,bin.y,7,1);job.emit('bonk');
        }
      }
      if(prev<1.36&&b.t>=1.36){
        job.points+=1000;job.emit('honkReply');job.say('KEV’S DOORBELL! +1,600',1.65);
        job.highlight('Local Man Blames Wind');
      }
      if(b.t>=2.45)b.state='done';
    }
    stepDabber(job,r,dt){
      const d=r.dabber;
      if(d.state==='held'&&r.t>=2.55){
        Object.assign(d,{state:'loose',x:r.x<108?143:73,y:296});
        job.emit('pop');
      }
      if(d.state!=='loose')return;
      d.y-=65*dt;
      if(Math.abs(d.y-219)<19&&Math.abs(d.x-r.x)<23){
        d.state='saved';job.points+=900;job.burst(d.x,d.y,17,2);job.emit('combo');
        job.highlight('Bingo Dabber Recovered');
      }else if(d.y<178){
        d.state='stolen';job.emit('squawk');job.highlight('Gull Wins at Bingo');
      }
    }
    bribe(job){
      const g=this.gull,b=this.boot,p=job.p,kx=g.x<108?64:152;
      this.fishBribes--;this.gull=null;this.gullDone=true;
      this.mitten={t:0,x:g.x,y:g.y,kx,kY:111,px:p.x,py:p.y-12};
      b.x=g.x;b.y=clamp(g.y+13,105,230);b.dug=0;
      job.throwTime=.27;job.emit('throw');job.say('PAY THE GULL IN COD!',1.3);
      return true;
    }
    stepMitten(job,dt){
      const m=this.mitten;
      if(!m||m.t>=3.5)return;
      const prev=m.t;m.t+=dt;
      if(prev<1.1&&m.t>=1.1){
        job.points+=1000;job.emit('squawk');job.burst(m.kx,m.kY-15,12,1);
        job.say('HE TOOK KEV’S MITTEN! +1,000',2.25);job.highlight('Gull Wanted for Mitten Theft');
      }
    }
    stepPayback(job,dt){
      const k=this.payback;
      if(!k||k.state==='done')return;
      k.t+=dt;
      if(k.state==='shot'&&k.t>=.36){
        k.state='windup';k.t=0;job.emit('pop');
        job.say('KEV’S PAYBACK! BAIT HIM AT NAN’S CAR.',2);
      }else if(k.state==='windup'&&k.t>=1.55){
        k.state='splash';k.t=0;k.tx=job.p.x;k.ty=job.p.y;
        k.nangot=near(job.p,{x:108,y:113},19);
        job.emit('throw');
      }else if(k.state==='splash'&&k.t>=.32){
        k.state='result';k.t=0;
        if(k.nangot){
          job.points+=1800;job.burst(108,81,24,1);job.emit('honkReply');
          job.say('NOT MY FAULT! +1,800',2);job.highlight('Local Man Blames Wind');
        }else if(near(job.p,{x:k.tx,y:k.ty},14)){
          job.stun=Math.max(.55,job.stun);job.burst(k.tx,k.ty-7,16,1);job.emit('splash');
          job.say('KEV GOT YA! MOVE WHEN HE THROWS.',1.6);
        }else{
          job.points+=300;job.burst(k.tx,k.ty,13,1);job.emit('dodge');
          job.say('BUCKET DODGED! +300',1.65);
        }
      }else if(k.state==='result'&&k.t>=1.2)k.state='done';
    }
    drive(job,dt,input){
      const r=this.ride,prior=r.t;
      r.t+=dt;
      if(prior<5){
        const dx=input.down?(input.point?clamp((input.x-r.x)/14,-1,1):input.x):0;
        r.x=clamp(r.x+dx*114*dt,45,171);r.tilt+=(dx*.24-r.tilt)*Math.min(1,dt*12);
        for(const b of r.banks){
          b.y-=dt*79;
          if(!b.hit&&Math.abs(b.y-219)<17&&Math.abs(r.x-b.x)<22){
            b.hit=true;r.hits++;job.points+=400;job.burst(b.x,b.y,14,1);job.emit('bonk');
          }
        }
        this.stepDabber(job,r,dt);
        if(r.t>=5){
          if(r.hits===r.banks.length){job.points+=800;job.emit('combo')}
          else job.emit('honkReply');
        }
      }
    }
    honk(job){
      this.honks++;job.emit('honk');
      this.honkUntil=Math.max(this.honkUntil,job.ending+1.05);
      if(this.honks===1)this.replyAt=job.ending+.17;
      if(this.honks===3){
        this.replyAt=0;job.emit('honkLong');
        const target=job.foes.reduce((a,f)=>!a||Math.hypot(f.x-125,f.y-271)<Math.hypot(a.x-125,a.y-271)?f:a,null);
        if(target)job.foes.splice(job.foes.indexOf(target),1);
        const {x,y}=target??{x:154,y:251};
        this.honkPuff={x,y,t:0};job.burst(x,y-5,23);job.say('NAN: THAT’S ENOUGH NOW!');
      }
      return true;
    }
    celebrate(job,dt,input){
      if(this.replyAt&&job.ending>=this.replyAt){
        this.replyAt=0;job.emit('honkReply');
        if(this.honks===1){
          this.rideOffered=true;
          this.rideOfferUntil=job.ending+1.2;
          this.honkUntil=Math.max(this.honkUntil,this.rideOfferUntil+.05);
        }
      }
      if(this.ride)this.drive(job,dt,input);
      if(this.honkPuff)this.honkPuff.t+=dt;
      this.stepBait(job,dt);
    }
    toss(job){
      const g=this.gull,p=job.p;
      // Lead the gull rather than throwing at its current position. Stay close enough for a good arc.
      const x=clamp(g.x+(g.state==='flying'?g.dir*15:0),44,171),y=g.y;
      const d=Math.hypot(x-p.x,y-p.y),reach=Math.min(1,72/Math.max(1,d));
      g.shot={x:p.x,y:p.y,tx:p.x+(x-p.x)*reach,ty:p.y+(y-p.y)*reach,t:0};
      job.throwTime=.27;job.emit('throw');
      return true;
    }
    bird(job,dt){
      const g=this.gull,boot=this.boot;
      if(!g)return;
      g.t+=dt;
      if(g.state==='flying'){
        g.x+=g.dir*34*dt;
        if(g.x>169||g.x<47){g.x=clamp(g.x,47,169);g.dir*=-1}
        g.y=g.baseline+Math.sin(g.t*4)*5;
        if(g.t>=4){g.state='perched';g.x=clamp(this.bowl.x+(this.bowl.x<108?23:-23),48,168);g.y=169;job.say('THE GULL IS LAUGHING AT YA.');job.emit('squawk')}
      }
      const s=g.shot;
      if(s&&(s.t+=dt)>=.38){
        g.shot=null;
        if(near({x:s.tx,y:s.ty},g,21)){
          boot.x=g.x;boot.y=clamp(g.y+15,105,230);boot.dug=0;
          this.gull=null;this.gullDone=true;job.burst(boot.x,boot.y,12);job.emit('squawk');job.say('HE DROPPED IT! GET THE BOOT!');
        }else{
          g.state='perched';g.x=clamp(this.bowl.x+(this.bowl.x<108?23:-23),48,168);g.y=169;
          job.say('MISSED! GET CLOSER TO THE BIN.');job.emit('squawk');
        }
      }
    }
    playDomino(job,dt){
      const d=this.domino;
      if(!d||d.t>=2.55)return;
      const old=d.t;d.t+=dt;
      for(const [at,type] of [[.52,'pop'],[.91,'slip'],[1.47,'crash'],[1.84,'honkReply']]){
        if(old<at&&d.t>=at)job.emit(type);
      }
      if(old<1.84&&d.t>=1.84){
        job.points+=1800;job.burst(d.bin.x,279,20,4);job.say('LOOK WHAT YOU STARTED! +1800',1.65);job.highlight('Bins Blame Local Man');
      }
    }
    launch(job){
      const b=this.bowl;
      if(!this.enabled||b.state!=='ready'||job.t<2||!near(job.p,b,12)||job.arcade.riding)return false;
      b.state='rolling';b.ball={x:b.x,y:b.y};
      b.pins=[
        {x:b.x,y:197},
        {x:b.x+(b.x<108?20:-20),y:220},
        {x:b.x,y:243},
      ];
      b.strike=false;
      job.throwTime=.27;job.say('GARBAGE DAY BOWLING!',.85);job.emit('throw');
      return true;
    }
    onSmash(job,foe){
      const u=this.union;
      if(!this.enabled||u.state!=='quiet'||job.hits<2)return;
      u.state='march';u.t=0;
      u.carrot={x:clamp(foe.x,46,170),y:clamp(foe.y,105,225)};
      job.say('THE SNOWMEN ARE ON STRIKE!',1.6);
    }
    step(job,dt,input){
      if(!this.enabled)return;
      const p=job.p,u=this.union,b=this.bowl;
      if(b.ball)this.roll(job,dt,input);
      this.playDomino(job,dt);
      this.stepPayback(job,dt);this.stepMitten(job,dt);this.stepBait(job,dt);
      for(const bin of b.pins)if(bin.hit)bin.tilt=Math.min(1,(bin.tilt||0)+dt*4);
      if(b.strike)b.extraTime+=dt;
      if(!this.boot&&!this.bootDone&&job.t>=2&&p.move&&!this.bowling&&!job.arcade.riding&&!job.stun&&near(p,this.drift,9)){
        // Choose a different landing spot for each seed, without consuming the weather RNG.
        const spots=[];
        for(let i=0;i<120;i++){
          const x=Snow.X(i),y=Snow.Y(i),d=Math.hypot(x-p.x,y-p.y);
          if(y>=105&&y<=224&&d>=42&&d<=94)spots.push({x,y});
        }
        if(spots.length){
          this.boot={...spots[Math.floor(this.rng()*spots.length)],dug:0,age:0};
          job.burst(p.x,p.y,13);job.emit('pop');job.say('THE BOOT CAME OFF!',1.55);
        }
      }
      if(this.sock&&!this.gullDone&&!this.gull&&(this.boot.age+=dt)>1.8){
        const {x,y}=this.boot;
        this.gull={x,y:y-12,baseline:y-12,t:0,dir:x<108?1:-1,state:'flying',shot:null};
        job.emit('squawk');job.say('GULL HEIST! GET CLOSE AND TOSS!',1.7);
      }
      this.bird(job,dt);
      if(this.sock&&!this.gull&&p.move&&near(p,this.boot,13)){
        this.boot.dug+=dt;
        if(this.boot.dug>=.27){
          this.bootDone=true;job.points+=600;job.burst(this.boot.x,this.boot.y,16,4);
          job.emit('combo');job.say('GOT ME BOOT! +600');
        }
      }
      u.t+=dt;
      if(u.state==='help'&&u.t>=1.5)u.state='done';
      if(!p.move)return;
      if(u.state==='march'&&u.t>.28&&near(p,u.carrot,13)){
        u.state='carried';job.emit('pop');job.say('THEIR BUDDY’S CARROT!');
      }
      if(u.state==='carried'&&near(p,u,15)){
        const candidates=[];
        for(let i=0;i<120;i++){
          if(!job.snow[i]||!job.active(i)||(job.id===3&&job.pulls<4&&(i===job.buried||i>=70)))continue;
          const row=Math.floor(i/10),lane=job.lane[i];
          const prior=candidates.find(a=>a.row===row&&a.lane===lane);
          if(prior)prior.cells.push(i);
          else candidates.push({row,lane,cells:[i]});
        }
        candidates.sort((a,b)=>Math.abs(Snow.Y(a.row*10)-u.y)-Math.abs(Snow.Y(b.row*10)-u.y)||b.cells.length-a.cells.length);
        for(const i of candidates[0]?.cells??[])job.clear(i,100,true);
        u.state='help';u.t=0;
        u.sweep=candidates[0]?.cells.map(i=>({x:Snow.X(i),y:Snow.Y(i)}))??[];
        job.points+=500;job.emit('combo');job.say('DEAL! UNION CREW CLEARED A STRIP.',1.6);
      }
    }
    roll(job,dt,input){
      const b=this.bowl,ball=b.ball;
      if(input.down){
        const dx=input.point?clamp((input.x-ball.x)/9,-1,1):input.x;
        ball.x=clamp(ball.x+dx*79*dt,42,174);
      }
      ball.y+=34*dt;
      for(const bin of b.pins)if(!bin.hit&&(!bin.extra||b.extraTime>=.36)&&near(ball,bin,12)){
        bin.hit=true;bin.dir=ball.x<bin.x?1:-1;
        job.burst(bin.x,bin.y,10);job.emit('pop');job.points+=bin.extra?500:150;
        if(bin.extra){
          const inside=b.x<108?1:-1;
          if((bin.x-ball.x)*inside>4){
            this.domino={t:0,x:ball.x,y:ball.y,wx:inside===1?153:63,bin};
            b.ball=null;b.state='done';job.say('BANK SHOT!');return;
          }
          job.say('AND STAY DOWN! +500');
        }
      }
      if(!b.strike&&b.pins.every(bin=>bin.hit)){
        b.strike=true;b.extraTime=0;job.points+=650;job.emit('combo');
        b.pins.push({x:clamp(ball.x+(b.x<108?11:-11),47,169),y:Math.max(270,ball.y+22),extra:true});
        job.say('STRIKE! BUDDY SET UP ONE MORE.',1.8);
      }
      if(ball.y>=294){
        b.state='done';b.ball=null;
        if(!b.strike)job.say('BINS DOWN: '+b.pins.filter(bin=>bin.hit).length+'/3');
      }
    }
    hint(p,t){
      if(!this.enabled)return '';
      if(this.domino&&this.domino.t<2.4)return 'Uh oh. Kev saw that.';
      if(this.bowling)return this.bowl.strike?'Clip the outside edge of the blue bin for a bank shot.':'Steer the snowball left and right!';
      if(this.payback?.state==='windup')return 'Stand by Nan’s marker to bait Kev, or get ready to dodge.';
      if(this.payback?.state==='splash')return 'Move! Incoming bucket.';
      if(this.gull&&this.fishBribes)return 'Get close. Bribe with a cod, or toss a snowball.';
      if(this.gull)return this.gull.state==='perched'?'Get close to the bin, then toss again.':'Stay close to the gull and toss ahead of it.';
      if(this.sock)return 'One sock! Follow the boot marker and dig.';
      if(this.union.state==='carried')return 'Bring the carrot to the picket line.';
      if(this.union.state==='march')return 'Pick up their buddy’s carrot.';
      if(t>=2&&this.bowl.state==='ready'&&near(p,this.bowl,19))return 'Dig at the bowling marker, then lift to roll.';
      return '';
    }
  }
  Snow.Antics=Antics;
})();
