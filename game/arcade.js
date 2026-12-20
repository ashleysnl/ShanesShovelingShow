(() => {
  const {random,clamp}=Snow;
  // The same route is available on every Rush attempt. No lucky spawn is
  // required to beat yesterday's score. Shift routes use a separate seed.
  const ranks=[
    [0,'Deckhand'],[15000,'Chip Truck Legend'],[45000,'Cod Almighty'],
    [100000,'The Codfather'],[190000,'Lord of the Rinks'],[310000,'Patron Saint of Slush'],
    [450000,'Captain Codswallop'],[610000,'Nan’s Favourite']
  ];
  const rank=score=>ranks.filter(([min])=>score>=min).length-1;
  function rushLesson({t,total}){
    if(!total)return t<2?'Drag across the snow, or use the arrow keys.':'Steer towards a golden cod.';
    if(total<3)return total+'/3 golden cod. Catch '+(3-total)+' more!';
    return 'Ram a snowman to start a ricochet!';
  }
  function rushCard(score,a,href){
    const name=ranks[rank(score)][1];
    const stat=a.banks?a.banks+' snowman ricochet'+(a.banks===1?'':'s'):
      a.dodges?a.dodges+' close shave'+(a.dodges===1?'':'s'):
      a.slaps?a.slaps+' fish slap'+(a.slaps===1?'':'s'):
      a.total?a.total+' golden cod caught':'30 seconds in the snow';
    let url='';
    try{
      const u=new URL(href);
      if(/^https?:$/.test(u.protocol)&&u.hostname.includes('.')&&!/^(?:127\.|0\.|192\.168\.|10\.|172\.(?:1[6-9]|2[0-9]|3[01])\.)/.test(u.hostname)&&!(/\.(?:local|localhost|test)$/.test(u.hostname))){
        u.hash='cod-rush';url=u.href;
      }
    }catch{}
    const text='Shane’s Shoveling Shitshow · Cod Rush\n'+name+' · '+Math.floor(score).toLocaleString('en-CA')+' points\n'+stat+(url?'\nBeat my run: '+url:'');
    return {name,stat,text,url};
  }
  class Arcade{
    constructor(job){
      this.rush=job.run.mode==='rush';
      this.rng=random(job.run.seed+'-fish-'+job.run.index);
      this.total=0;this.rounds=0;this.slaps=0;this.dodges=0;
      this.riding=0;this.pulse=0;this.near=0;this.ping=0;this.wait=0;
      this.pinballs=[];this.banks=0;this.tier=0;
      this.popups=[];this.debris=[];this.trail=[];this.school=[];
      this.pending=0;this.nextSnow=3.5;this.nextFoe=4;
      if(!job.ridge)this.route(job);
    }
    route(j){
      const flip=this.rng()<.5;
      const mirror=x=>flip?216-x:x;
      const routes=[
        [[88,130],[145,165],[90,233]],
        [[58,127],[118,213],[160,145]],
        [[54,215],[109,119],[158,217]],
        [[62,141],[153,145],[121,227]],
        [[66,204],[149,122],[156,226]]
      ];
      if(!this.rush)routes[0][1]=[130,202];
      const route=this.rounds===0?routes[j.id]:routes[1+Math.floor(this.rng()*4)];
      this.school=route.map(([x,y],i)=>({x:mirror(x),y:y+(this.rng()-.5)*8,phase:i*2}));
    }
    popup(x,y,label,color='#ffe363',big=false){
      // Keep the centre clear for steering, especially when the cod is moving fast.
      const side=x<108?1:-1;
      const px=side===1?(big?170:189):(big?46:27);
      this.popups=this.popups.filter(p=>p.big!==big&&(!big||p.t>.24));
      this.popups.push({x:px,y:clamp(y,85,247),label,color,big,t:0});
    }
    score(j,n){
      this.pending+=n;
      if(this.ping>0)return;
      this.ping=.29;
      j.emit('pip',j.combo);
    }
    flush(j){
      if(!this.pending)return;
      if(!this.popups.some(p=>p.big&&p.t<.48))
        this.popup(j.p.x,j.p.y-12,'+'+this.pending.toLocaleString('en-CA'),this.riding?'#ffe250':'#ffffff');
      this.pending=0;
    }
    catch(j,fish){
      this.total++;
      if(j.antics.enabled)j.antics.fishBribes=1;
      const count=(this.total-1)%3+1;
      const points=250*count;
      j.points+=points;
      this.pulse=.38;
      j.burst(fish.x,fish.y,11,2);j.emit('catch',count);
      this.popup(fish.x,fish.y-10,'+'+points,'#ffe542',true);
      if(count!==3)return;
      this.rounds++;this.riding=4.8;
      j.emit('frenzy');j.say('HOLY MACKEREL!  ×3',1.15);
      j.burst(j.p.x,j.p.y,24,4);j.shake=.12;
    }
    smash(j,f,bank=false){
      if(this.riding||bank){
        const target=j.foes.slice().sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0];
        const aim=target?Math.atan2(target.y-f.y,target.x+target.v*.29-f.x):Math.atan2(f.y-j.p.y,f.x-j.p.x);
        this.pinballs.push({x:f.x,y:f.y,vx:Math.cos(aim)*260,vy:Math.sin(aim)*260,t:1.08,spin:0});
        if(bank){
          this.banks++;j.points+=1250;
          j.say('SNOWMAN PINBALL!',1.25);j.emit('bank');j.highlight('Snowmen Deny Falling Over');
        }
        this.slaps++;
        this.popup(f.x,f.y-20,bank?'BANK! +3,500':'SLAP! +2,250','#ffdb4e',true);
        j.emit('slap');
      }else this.popup(f.x,f.y-20,'+750','#9bf7ed',true);
      const dir=f.x>108?-1:1;
      for(let i=0;i<3;i++)this.debris.push({x:f.x,y:f.y-12,vx:(i-1)*50+dir*20,vy:-88-i*18,spin:dir*(i+4),i,t:0});
    }
    roll(j,dt){
      // A collision transfers the motion to the next snowman for one fresh roll.
      for(const b of [...this.pinballs]){
        b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin+=b.vx*dt/9;
        for(const [axis,lo,hi] of [['x',45,171],['y',103,255]]){
          if(b[axis]<lo||b[axis]>hi){
            b[axis]=clamp(b[axis],lo,hi);
            b['v'+axis]*=-1;
            j.burst(b.x,b.y,5,1);j.emit('bonk');
          }
        }
        const i=Snow.cell(b.x,b.y);
        if(b.last!==i){j.clear(i,3);b.last=i}
        const target=j.foes.find(f=>Math.hypot(f.x-b.x,f.y-b.y)<17);
        if(target){b.t=0;j.smash(target,true)}
      }
      this.pinballs=this.pinballs.filter(b=>b.t>0);
    }
    dodge(j){
      this.dodges++;this.near=.85;
      j.points+=1500;j.chain=Math.max(j.chain,2.4);
      this.popup(j.p.x,j.p.y-38,'+1,500','#ffcd49',true);
      j.emit('dodge');j.say('CLOSE SHAVE!',1.05);
    }
    animate(dt){
      this.popups=this.popups.filter(p=>(p.t+=dt)<(p.big ? .88 : .58));
      for(const d of this.debris){d.t+=dt;d.x+=dt*d.vx;d.y+=dt*d.vy;d.vy+=dt*255}
      this.debris=this.debris.filter(d=>d.t<.87);
      this.trail=this.trail.filter(p=>(p.age+=dt)<.33);
      for(const k of ['pulse','near','ping'])this[k]=Math.max(0,this[k]-dt);
    }
    advance(j,dt){
      if(this.pending&&this.ping<.13)this.flush(j);
      if(j.ridge)return;
      if(this.riding>0){
        this.riding=Math.max(0,this.riding-dt);
        if(!this.riding){
          this.wait=this.rush ? .35 : 1.25;
          j.emit('splash');
        }
      }else if(!this.school.length){
        this.wait-=dt;
        if(this.wait<=0)this.route(j);
      }
      if(!j.stun&&!j.fuss&&j.p.move){
        for(const f of this.school){
          if(Math.hypot(j.p.x-f.x,j.p.y-f.y)<17){
            this.school=this.school.filter(q=>q!==f);this.catch(j,f);
          }
        }
        if(this.riding){
          if(!this.trail.length||this.trail.at(-1).age>=.032)this.trail.push({x:j.p.x,y:j.p.y-8,age:0});
          for(const f of [...j.foes])if(Math.hypot(j.p.x-f.x,j.p.y-f.y)<28)j.smash(f);
        }
      }
      if(this.pinballs.length)this.roll(j,dt);
      if(!this.rush)return;
      if(rank(j.points)>this.tier){
        this.tier=rank(j.points);j.emit('rank');this.pulse=.38;
        if(j.bannerTime<.3)j.say(ranks[this.tier][1].toUpperCase()+'!',1.15);
      }
      if(j.t>=this.nextFoe){
        this.nextFoe+=3.4;
        const left=this.nextFoe%2<1;
        if(j.foes.length<4)j.addFoe(left?47:168,119+Math.floor(j.foeRandom()*9)*14,left?22:-22);
        if(j.foes.length<3&&Math.round((this.nextFoe-4)/3.4)%2===0){
          j.addFoe(left?168:47,119+Math.floor(j.foeRandom()*9)*14,left?-19:19);
        }
      }
      // Keep moving rewarding. Fresh snow fills exhausted rows in the background.
      if(j.t>=this.nextSnow){
        this.nextSnow+=1.65;
        const rows=Array.from({length:12},(_,r)=>r);
        const depth=r=>j.snow.slice(r*10,r*10+10).reduce((a,b)=>a+b,0);
        rows.sort((a,b)=>depth(a)-depth(b));
        for(const r of rows.slice(0,3))for(let i=r*10;i<r*10+10;i++){
          if(!j.snow[i]&&Math.hypot(Snow.X(i)-j.p.x,Snow.Y(i)-j.p.y)>27)j.snow[i]=.82;
        }
      }
    }
  }
  Object.assign(Snow,{Arcade,ranks,rank,rushLesson,rushCard});
})();
