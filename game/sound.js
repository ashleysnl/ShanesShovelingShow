(() => {
  // A small three-channel jig. Timing is scheduled against the audio clock.
  const tune=[74,76,78,81,78,76,74,69,66,69,74,76,78,81,83,81,78,74,71,74,78,83,81,78,
    76,78,79,83,81,79,76,73,69,73,76,79,78,76,74,69,73,76,74,69,66,62,0,69];
  const bass=[38,38,43,38,40,45,45,38];
  const hz=n=>440*2**((n-69)/12);
  class Sound {
    constructor(prefs){this.prefs=prefs;this.step=0;this.duck=0}
    unlock(){
      try{
        if(!this.ctx){
          const ctx=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
          this.music=ctx.createGain();this.fx=ctx.createGain();
          const out=ctx.createDynamicsCompressor();out.connect(ctx.destination);
          this.music.connect(out);this.fx.connect(out);
          this.noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
          const data=this.noise.getChannelData(0);
          for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
          this.volume();this.next=ctx.currentTime;
        }
        this.ctx.resume().catch(()=>{});
      }catch{/* Gameplay stays available without audio. */}
    }
    volume(){
      if(!this.ctx)return;
      const p=this.prefs,t=this.ctx.currentTime;
      this.music.gain.setTargetAtTime(p.muted?0:p.music,t,.02);
      this.fx.gain.setTargetAtTime(p.muted?0:p.effects,t,.02);
    }
    suspend(){this.ctx?.suspend().catch(()=>{})}
    tone(f,to,duration,wave='sine',level=.1,delay=0,music=false){
      if(!this.ctx||this.prefs.muted)return;
      const c=this.ctx,t=c.currentTime+delay,g=c.createGain();
      let src;
      if(wave==='noise'){
        src=c.createBufferSource();src.buffer=this.noise;
        const filter=c.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.1;
        filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(to,t+duration);
        src.connect(filter);filter.connect(g);
      }else{
        src=c.createOscillator();src.type=wave;
        src.frequency.setValueAtTime(f,t);src.frequency.exponentialRampToValueAtTime(to,t+duration);src.connect(g);
      }
      g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(level,t+.008);
      g.gain.exponentialRampToValueAtTime(.0001,t+duration);
      g.connect(music?this.music:this.fx);src.start(t);src.stop(t+duration+.01);
    }
    tick(boss,riding=false){
      if(!this.ctx||this.ctx.state!=='running'||!this.prefs.music||this.prefs.muted)return;
      const t=this.ctx.currentTime;
      if(this.next<t)this.next=t;
      while(this.next<t+.09){
        const i=this.step++%48,d=this.next-t;
        if(this.next>=this.duck){
          const n=tune[i]+(boss?5:0);
          if(tune[i]){
            this.tone(hz(n),hz(n)*.998,.29,'triangle',.12,d,true);
            this.tone(hz(n)*2.008,hz(n)*2,.22,'sawtooth',.021,d,true);
          }
          if(i%3===0){
            const low=hz(bass[Math.floor(i/6)]+(i%6?7:0)+(boss?5:0));
            this.tone(low,low,.41,'triangle',.22,d,true);
            this.tone(135,40,.17,'sine',.18,d,true);
          }else this.tone(7200,2200,.09,'noise',i%3===1?.065:.12,d,true);
        }
        if(riding&&this.next>=this.duck&&i%2===0)this.tone(hz(74+i%8),hz(86+i%8),.12,'triangle',.048,d,true);
        this.next+=riding?.105:boss?.126:.153;
      }
    }
    play(type,value=0){
      if(!this.ctx||this.prefs.muted||!this.prefs.effects)return;
      const n=this.tone.bind(this),f=1200+Math.random()*550;
      switch(type){
        case 'pip':{
          const h=hz([62,66,69,71,74,78,81,83][Math.min(7,Math.floor(value/4))]);
          n(h,h*1.005,.14,'triangle',.082);break;
        }
        case 'catch':{
          const h=hz([0,74,78,81][value]);
          n(h,h,.22,'sine',.16);n(h*1.5,h*1.5,.26,'triangle',.12,.068);break;
        }
        case 'frenzy':
          [50,57,62,66,69,74,81].forEach((note,i)=>n(hz(note),hz(note)*1.015,.36,'triangle',.22,i*.057));
          n(133,67,.47,'sawtooth',.06);break;
        case 'rank':
          [69,76,81].forEach((k,i)=>n(hz(k),hz(k),.28,'triangle',.115,i*.072));break;
        case 'bonk':n(500,205,.13,'sine',.13);break;
        case 'bank':n(780,1550,.16,'sine',.12);n(1550,890,.16,'triangle',.16,.11);break;
        case 'slap':n(135,44,.19,'triangle',.3);n(2700,150,.14,'noise',.33);n(420,790,.18,'sine',.13,.08);break;
        case 'dodge':n(580,1520,.27,'sine',.12);n(1740,860,.14,'triangle',.12,.2);break;
        case 'splash':n(390,98,.37,'triangle',.14);n(450,2000,.36,'noise',.18);break;
        case 'dig': n(f/(1+value),3600,.18,'noise',.24);n(190,70,.14,'triangle',.092);break;
        case 'motor': n(138-value*16,78,.23,'sawtooth',.054);n(180,1400,.2,'noise',.13);break;
        case 'throw':n(240,890,.2,'sine',.12);break;
        case 'pop':n(580,65,.19,'triangle',.26);n(2600,280,.25,'noise',.25);break;
        case 'horn':
          this.duck=this.ctx.currentTime+1.65;
          for(const d of [0,.23])for(const h of [210,261])n(h,h*.94,.23,'sawtooth',.062,d);break;
        case 'honk':n(430,395,.13,'square',.06);break;
        case 'honkReply':n(275,250,.20,'sawtooth',.12);break;
        case 'honkLong':n(224,185,.65,'sawtooth',.15);n(292,273,.62,'square',.065);break;
        case 'squawk':n(690,1410,.12,'triangle',.10);n(1150,560,.17,'sawtooth',.051,.11);break;
        case 'slip':n(211,900,.22,'sine',.14);n(950,160,.24,'sine',.13,.17);break;
        case 'beep':n(920,920,.25,'square',.052);break;
        case 'plow':n(98,32,1.65,'sawtooth',.11);n(520,97,1.7,'noise',.39);break;
        case 'peel':
          n(113,215,.31,'sawtooth',.095);n(2500,650,.3,'noise',.18);n(207,76,.28,'triangle',.095,.24);break;
        case 'gust':n(170,1450,1.9,'noise',.25);break;
        case 'crash':n(125,37,.38,'square',.095);n(1800,150,.5,'noise',.43);break;
        case 'steam':n(4100,500,1.15,'noise',.35);break;
        case 'kick':
          for(const h of [320,719,1236,2100])n(h,h*.89,.45,'triangle',.12);
          n(190,42,.24,'sine',.29);break;
        case 'grumble':
          for(const [i,h] of [130,89,116,78,98,73].entries()){
            const d=.07+i*.19;
            n(h,h*.72,.21,'sawtooth',.09,d);n(h*2.03,h*1.4,.21,'triangle',.12,d);n(650,320,.13,'noise',.09,d);
          }break;
        case 'pull':n(90,230,.25,'sawtooth',.08);n(360,80,.28,'noise',.35);
          if(value===4)n(110,330,.69,'triangle',.23,.08);break;
        case 'win':case 'combo':
          (type==='win'?[62,66,69,74,78,81,86]:[74,78,81]).forEach((k,i)=>n(hz(k),hz(k),.36,'triangle',.2,i*.081));break;
        case 'lose':[62,61,60,54].forEach((k,i)=>n(hz(k),hz(k)*.85,.48,'triangle',.2,i*.155));break;
        default:n(440,670,.13,'triangle',.16);
      }
    }
  }
  Snow.Sound=Sound;
})();
