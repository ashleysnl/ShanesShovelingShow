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
      this.domino=null;this.honks=0;this.honkUntil=0;this.replyAt=0;this.honkPuff=null;
      this.bowl={x:right?66:150,y:168,state:'ready',pins:[]};
      this.union={x:right?145:71,y:123,state:'quiet',t:0,carrot:null};
    }
    get sock(){return !!this.boot&&!this.bootDone}
    get bowling(){return !!this.bowl.ball||!!this.domino&&this.domino.t<.68}
    action(job){
      if(!this.enabled)return '';
      if(job.phase==='celebrate'&&job.id===0&&this.honks<3&&job.ending>=.27&&job.ending<Math.max(1.92,this.honkUntil-.12))return 'honk';
      if(job.phase==='play'&&this.gull&&!this.gull.shot)return 'toss';
      return '';
    }
    press(job){
      switch(this.action(job)){
        case 'honk': return this.honk(job);
        case 'toss': return this.toss(job);
        default: return false;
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
    celebrate(job,dt){
      if(this.replyAt&&job.ending>=this.replyAt){this.replyAt=0;job.emit('honkReply')}
      if(this.honkPuff)this.honkPuff.t+=dt;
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
        job.points+=1800;job.burst(d.bin.x,279,20,4);job.say('LOOK WHAT YOU STARTED! +1800',1.65);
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
