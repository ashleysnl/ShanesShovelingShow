(() => {
  const $=s=>document.querySelector(s);
  const {jobs,streets,weather,modes,gear,unlocks,dailyDate,newRun,forecast,offers,Job,art}=Snow;
  const prefs=Snow.load(),audio=new Snow.Sound(prefs);
  const board=$('#board'),panel=$('#panel'),modal=$('#modal'),home=$('#home'),play=$('#play');
  const icons={
    fish:'M5 12Q13 1 22 12Q13 23 5 12L1 17V7ZM16 11h.1M9 8l2-4 4 3',
    cup:'M6 4h12v5c0 9-12 9-12 0zM6 6H2v2q0 5 5 5M18 6h4v2q0 5-5 5M12 16v4M7 21h10',
    coat:'M8 3l-6 5 3 4 2-2v11h10V10l2 2 3-4-6-5q-4 6-8 0zM12 6v15',
    settings:'M10 2h4l1 3 3-1 3 3-1 3 2 1v3l-3 1 1 3-3 3-3-1-1 2h-3l-1-3-3 1-3-3 1-3-2-1v-3l3-1-1-3 3-3 2 1zM15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0',
    shovel:'M14 5l5 5 3-6-2-2zM16 8l-7 7M3 16l4-4 5 5-4 4-6 1z',
    arrow:'M3 12h17m-7-7 7 7-7 7',
    snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4M18 19l-1-4 4-1M6 19l1-4-4-1M18 5l-1 4 4 1',
    infinity:'M12 12Q5 2 2 10q-2 10 6 6l8-8q8-4 6 6-3 8-10-2z',
    pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0q0 4-8 12zM15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
    pause:'M8 5v14M16 5v14',close:'M5 5l14 14M5 19 19 5',
    star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    honda:'M2 10h12v8H2zM14 12h6l2 8h-6M9 10V4h5M9 18a3 3 0 1 1-6 0',
    higdon:'M10 10a4 4 0 1 0-5 0Q1 12 1 19h13q0-7-4-9M15 5q6-2 5 4l-2 2q5 2 5 8h-5',
    feast:'M4 3v6q3 5 6 0V3M7 3v18M17 21V3q-5 3-4 11h4',
    revenge:'M3 10l7-7v5q12 0 11 13-4-7-11-7v4z',
    check:'M4 12l5 5L20 6'
  };
  icons.scoop=icons.shovel;
  function svg(name){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='pause'?4:2)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
  }
  const icon=k=>'<i>'+svg(k)+'</i>';
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
  const num=n=>Math.floor(n).toLocaleString('en-CA');
  const btn=(action,label,cls='full',val='')=>'<button class="'+cls+'" data-do="'+action+'" data-value="'+val+'">'+label+'</button>';
  const gold=(action,label)=>btn(action,label,'full gold');
  const tag=(s,k='snow')=>'<div class="tag">'+icon(k)+'<span>'+s+'</span></div>';
  const row=(s,n)=>'<div class="line"><span>'+s+'</span><strong>'+n+'</strong></div>';
  const badge=(s,on)=>'<div class="award '+(on?'yes':'')+'">'+icon(on?'star':'snow')+s+'</div>';
  const gearName=(key,n)=>gear[key][n-1][0];
  const jobLabel=()=>run.mode==='bonus'?'Bonus job':run.mode==='endless'?'Wave '+(run.index+1):'Job '+(run.index+1)+' / 5';
  let run,job,screen='home',back='home',selection=null,shareText='',toastTimer,ready=false;
  let newUnlocks=[],completed=false,previousRecord=0,rushTutorial=false;
  const replay=new Snow.Replay(canvas=>{
    if(!canvas){canvas=document.createElement('canvas');canvas.width=216;canvas.height=302}
    canvas.getContext('2d').drawImage(board,0,0,216,302);
    return canvas;
  });
  const replayOverlay=$('#replayOverlay'),replayContext=$('#replayCanvas').getContext('2d');
  let replayStart=null,replayTime=0,replayFocus=null;
  const controls=new Snow.Controls(board,$('#stick'),escape,()=>screen==='play'&&replayStart===null);
  const anticKeys={KeyH:'honk',KeyT:'toss',KeyK:'window',KeyB:'bribe',KeyN:'drive',KeyV:'bait'};
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||screen!=='play'||replayStart!==null)return;
    if(e.code==='KeyR'&&replay.clip){e.preventDefault();startReplay();return}
    const action=anticKeys[e.code];
    if(action&&job?.antics.press(job,action))e.preventDefault();
  });
  function persist(){
    if(!Snow.save(prefs))toast('Storage unavailable. Progress lasts for this visit.');
  }
  function toast(s){
    clearTimeout(toastTimer);$('#toast').textContent=s;$('#toast').hidden=false;
    toastTimer=setTimeout(()=>$('#toast').hidden=true,2600);
  }
  function apply(){
    document.body.classList.toggle('reduced',!!prefs.reduced);
    play.classList.toggle('joystick',prefs.stick);audio.volume();
  }
  function view(name){
    controls.reset();screen=name;
    modal.hidden=name==='home'||name==='play';
    play.hidden=!job||name==='home'||name==='brief';
    home.hidden=!play.hidden;
    home.inert=play.inert=!modal.hidden;
    if(name==='home'){
      fitLogo();
      write('#rush-best',prefs.scores.rush?'BEST '+num(prefs.scores.rush):'30 SEC');
    }
    panel.scrollTop=0;
  }
  function dialog(name,eyebrow,title,body,close='home'){
    view(name);
    panel.innerHTML='<div class="eyebrow">'+eyebrow+'</div>'+
      (close?'<button class="close" data-do="'+close+'" aria-label="Close">'+icon('close')+'</button>':'')+
      '<h2 id="heading">'+title+'</h2>'+body;
    panel.focus({preventScroll:true});
  }
  function goHome(){
    job=run=null;view('home');audio.unlock();back='home';
  }
  function makeRun(mode){
    const seed=mode==='daily'?dailyDate():Date.now().toString(36);
    run=newRun(mode,seed,prefs.street,prefs.tool);
    previousRecord=mode==='bonus'?0:mode==='daily'?(prefs.days[seed]||0):prefs.scores[mode];
    newUnlocks=[];completed=false;job=null;
    if(mode==='rush')begin();
    else if(mode==='bonus'){
      const s=forecast(run);
      dialog('brief','Bonus job',s.title,'<p>'+s.brief+'</p>'+gold('begin','Finish the driveway '+icon('arrow')));
    }else brief();
  }
  function selectOptions(name,values){
    return '<div class="selects">'+values.map(([id,label])=>'<button class="select" data-do="equip" data-key="'+name+'" data-value="'+id+'" aria-pressed="'+(prefs[name]===id)+'">'+label+'</button>').join('')+'</div>';
  }
  function brief(){
    const s=forecast(run),daily=run.mode==='daily',endless=run.mode==='endless';
    const starters=[['scoop','The Scoop'],['higdon','Higdon'],['honda','The Honda']].filter(([k])=>k==='scoop'||prefs.unlocked.includes(k));
    const tools=!daily&&starters.length>1?'<h3>Starting gear</h3>'+selectOptions('tool',starters):'';
    const locations=!daily&&prefs.streets?selectOptions('street',streets.slice(0,prefs.streets+1).map((v,i)=>[i,v])):'';
    dialog('brief',modes[run.mode]+' · '+(daily?run.seed:streets[run.street]),s.title,
      tag(jobLabel()+' · '+weather[s.sky]+' · '+s.limit+'s')+
      '<div class="call"><img src="game/art/shane.png" alt=""><p>'+s.brief+'</p></div>'+
      '<p><b>Drag or use the arrow keys to dig.</b> Release after three clears to throw. Stay above the red plow zone.</p><p class="cod-tip">Catch three golden cod to ride a giant fish for triple points.</p>'+
      '<p class="note">'+(endless?'Survive as many waves as you can. Both plow hits and missed deadlines cost a life.':daily?'Same Scoop, forecast and upgrade draws for everyone today. Resets at midnight in St. John’s.':'Five jobs. Three lives. Pick an upgrade after each job. A missed deadline costs a life.')+'</p>'+
      locations+tools+gold('begin','Get Nan to bingo '+icon('arrow'))+
      '<p class="note">Bonus medal · '+s.trick+' &nbsp; / &nbsp; Fast clear · '+s.par+'s</p>');
  }
  function kit(){
    return Object.keys(gear).filter(k=>run.gear[k]).map(k=>'<div class="gearline">'+icon(k)+gearName(k,run.gear[k])+'</div>').join('');
  }
  function begin(){
    replay.reset();replayTime=0;job=new Job(run);view('play');acc=0;last=performance.now();
    const rush=job.arcade.rush;
    play.classList.toggle('rush',rush);
    rushTutorial=rush&&!prefs.rushSeen;
    $('#rush-lesson').hidden=!rushTutorial;
    write('#goalLabel',rushTutorial?'Clear':rush?'Fish':'Clear');write('#livesLabel',rush?'Target':'Lives');
    write('#bonusLabel',rush?'Bonus trick':'Bonus medal');
    $('#jobNo').textContent=rush?'30-second score chase':jobLabel()+' · '+weather[job.spec.sky];
    $('#jobName').textContent=job.spec.title;
    $('#sideTitle').textContent=job.spec.title;
    $('#address').textContent=rush?'The fish plant':streets[run.street]+' · '+(run.index+1);
    $('#brief').textContent=job.spec.brief;
    $('#trick').textContent=job.spec.trick;
    $('#loadout').innerHTML=kit();audio.play('combo');
    board.focus({preventScroll:true});paint();
  }
  function pause(){
    if(screen!=='play')return;
    dialog('pause','Clock stopped · '+(job.arcade.rush?'Cod Rush':jobLabel()),'Tea break',
      '<p>'+job.spec.brief+'</p>'+badge(job.spec.trick,job.arcade.rush?job.arcade.dodges>0:job.trick)+
      '<div>'+kit()+'</div>'+gold('resume','Back outside')+
      '<div class="duo">'+btn('settings','Settings')+btn('quit','End run')+'</div>','resume');
    audio.suspend();
  }
  function resume(){
    audio.unlock();view('play');job.held=false;last=performance.now();acc=0;
    board.focus({preventScroll:true});
  }
  function settings(){
    if(screen!=='settings')back=screen;
    const range=(k,name)=>'<label class="line">'+name+'<input type="range" min="0" max="1" step=".05" value="'+prefs[k]+'" data-pref="'+k+'"></label>';
    const check=(k,name)=>'<label class="line">'+name+'<input type="checkbox" data-pref="'+k+'" '+(prefs[k]?'checked':'')+'></label>';
    dialog('settings','Under the hood','Settings',range('music','Music')+range('effects','Sound effects')+
      check('muted','Mute all audio')+check('reduced','Reduced motion')+check('stick','Fixed joystick')+
      '<p class="note">Drag anywhere on the driveway, use the joystick, or move with WASD or arrows. Hold Space to dig in place. Release to throw. Press P to pause.</p>'+
      gold('back','Done'),'back');
  }
  function locker(){
    const opt=(key,values)=>selectOptions(key,values.filter(([k],i)=>!i||prefs.unlocked.includes(k)));
    dialog('locker',prefs.unlocked.length+' / '+unlocks.length+' achievements','Shane’s locker',
      '<div class="call"><canvas id="look" style="width:125px;aspect-ratio:1"></canvas><div><h3>Work coat</h3>'+
      opt('coat',[['blue','Blue'],['sun','Sou’wester'],['berry','Berry'],['mint','Aurora']])+'</div></div>'+
      '<h3>Headgear</h3>'+opt('hat',[['none','Bare head'],['souvenir','Floppy cod'],['royal','Royal crown']])+
      '<h3>Shovel decal</h3>'+opt('decal',[['plain','Plain'],['bolt','Lightning'],['fish','Codfish'],['flame','Flame']])+
      '<h3>Victory pose</h3>'+opt('pose',[['jump','Jump'],['dance','Bingo boogie'],['spin','Spin']])+
      '<h3>Starting gear</h3>'+opt('tool',[['scoop','The Scoop'],['higdon','Higdon'],['honda','The Honda']])+
      '<div class="rule"></div><h3>Achievements</h3>'+
      unlocks.map(([n,req,k,,item])=>badge('<span><b>'+n+'</b> · '+item+'<br>'+req+'</span>',prefs.unlocked.includes(k))).join('')+gold('home','Done'));
  }
  function records(){
    const old=Snow.classic();
    dialog('records','Local records','Bragging rights',
      Object.entries(modes).map(([k,v])=>row(v,num(prefs.scores[k]))).join('')+
      row('Cod rides',prefs.rides)+row('Fish slaps',prefs.slaps)+row('Close shaves',prefs.dodges)+
      row('Today’s storm',num(prefs.days[dailyDate()]||0))+row('Best combo',prefs.chain+'×')+row('Endless waves cleared',prefs.wave)+
      '<div class="rule"></div><h3>Job medals · '+prefs.stars+'/15</h3><p class="note">From left to right — finish, speed and bonus trick.</p>'+
      jobs.map((j,i)=>row(j.title,[1,2,4].map(n=>prefs.medals[i]&n?'★':'☆').join(' '))).join('')+
      '<div class="rule"></div><h3>Classic high scores</h3>'+
      (old.length?old.map(r=>row(r.initials,num(r.score))).join(''):'<p class="note">No classic scores saved in this browser at this address.</p>')+
      '<a href="classic/'+(location.protocol==='file:'?'offline':'index')+'.html" class="button full">Play the original '+icon('arrow')+'</a>'+gold('home','Done'));
  }
  function bank(won){
    const before=prefs.unlocked.slice();
    prefs.rides+=job.arcade.rounds;prefs.slaps+=job.arcade.slaps;prefs.dodges+=job.arcade.dodges;
    run.best=Math.max(run.best,job.best);
    prefs.chain=Math.max(prefs.chain,job.best);prefs.hits+=job.hits;
    if(won&&!job.arcade.rush){
      run.marks.push(job.medals);
      run.earned+=[1,2,4].filter(k=>job.medals&k).length;
      prefs.medals[job.id]|=job.medals;
      if(job.endless)prefs.wave=Math.max(prefs.wave,run.index+1);
    }
    if(won||job.endless||run.lives===0)run.score+=job.points;
    if(completed){
      prefs.wins++;
      if(run.mode==='daily')prefs.dailyWins++;
      if(run.mode==='shift')prefs.streets=Math.max(prefs.streets,Math.min(2,run.street+1));
    }
    prefs.scores[run.mode]=Math.max(prefs.scores[run.mode],run.score);
    if(run.mode==='daily')prefs.days[run.seed]=Math.max(prefs.days[run.seed]||0,run.score);
    persist();newUnlocks=unlocks.filter(u=>!before.includes(u[2])&&prefs.unlocked.includes(u[2])).map(u=>u[4]);
  }
  function startReplay(){
    const clip=replay.clip;
    if(!clip||replayStart!==null)return;
    replayStart=performance.now();replayFocus=document.activeElement;controls.reset();acc=0;
    write('#replayTitle',clip.title);
    replayOverlay.hidden=false;home.inert=play.inert=modal.inert=true;
    replayOverlay.querySelector('button').focus({preventScroll:true});
    replayContext.drawImage(clip.frames[0],0,0);
  }
  function stopReplay(){
    if(replayStart===null)return;
    replayStart=null;replayOverlay.hidden=true;modal.inert=false;
    home.inert=play.inert=!modal.hidden;controls.reset();last=performance.now();acc=0;
    if(replayFocus?.isConnected)replayFocus.focus({preventScroll:true});
    replayFocus=null;
  }
  function rewards(){
    const a=job.arcade;
    const extras=[a.rounds&&a.rounds+' cod ride'+(a.rounds===1?'':'s'),a.slaps&&a.slaps+' fish slap'+(a.slaps===1?'':'s'),a.banks&&a.banks+' ricochet'+(a.banks===1?'':'s'),a.dodges&&a.dodges+' close shave'+(a.dodges===1?'':'s')].filter(Boolean);
    return (extras.length?'<p class="note">'+extras.join(' · ')+'</p>':'')+
      (replay.clip?btn('watch-replay','▶ Watch neighbourhood replay'):'')+
      (newUnlocks.length?'<div class="prize">'+icon('star')+'<span>Unlocked · '+newUnlocks.join(' · ')+'</span></div>':'');

  }
  function medalList(){
    return '<div class="options">'+['Job done',Math.round(job.t*10)/10+'s / '+job.spec.par+'s target',job.spec.trick].map((s,i)=>badge(s,job.medals&(1<<i))).join('')+'</div>';
  }
  function finish(){
    if(job.ridge){bonusResult();return}
    if(job.arcade.rush){prefs.rushSeen=true;bank(true);summary();return}
    const won=job.phase==='won';
    if(!won&&run.lives>0)run.lives--;
    completed=won&&!job.endless&&run.index===4;
    bank(won);
    if(completed||!run.lives){summary();return}
    if(!won){
      dialog('retry',jobLabel()+' · '+run.lives+' '+(run.lives===1?'life':'lives')+' left','Oh, for…',
        '<p>'+['Nan missed bingo. You’ll hear about this at Christmas.','The bins are part of the landscape now.','Kev has called the city. Twice.','The Honda is now a permanent snowbank.','The plow came back for seconds.'][job.id]+'</p>'+
        '<p>'+job.spec.brief+'</p>'+rewards()+gold('begin','Retry this job')+btn('quit','End run','full subtle'),null);
    }else{
      dialog('cleared',jobLabel()+' · +'+num(job.points),'Job done!',
        '<p>'+job.spec.win+'</p>'+medalList()+rewards()+gold('shop','Next address '+icon('arrow'))+btn('quit','Finish here','full subtle'),null);
    }
  }
  function shop(){
    run.index++;
    const s=forecast(run),cards=offers(run);
    selection=cards;
    dialog('shop',jobLabel()+' · '+weather[s.sky]+' · '+s.limit+'s',s.title,
      '<p>'+s.brief+'</p>'+tag(s.trick+' · '+s.par+'s','star')+
      (cards.length?'<h3>Pick one and head out</h3><div class="options">'+cards.map(k=>{
        const [name,d]=gear[k][run.gear[k]];
        return btn('upgrade',icon(k)+'<span><b>'+name+'</b><em>'+d+'</em></span>'+icon('arrow'),'choice',k)
      }).join('')+'</div>':'<p>Every upgrade fitted. Give ’er!</p>'+gold('begin','Head out'))+
      '<p class="note">Equipped · '+Object.keys(gear).filter(k=>run.gear[k]).map(k=>gearName(k,run.gear[k])).join(' / ')+'</p>',null);
  }
  function bonusResult(){
    const won=job.phase==='won';
    dialog('summary','Bonus job · Buddy Just Plowed Me In',won?'Driveway’s open!':'Snowed in!',
      '<p>'+(won?job.spec.win:'That ridge isn’t going anywhere on its own.')+'</p>'+
      gold('again','Try the bonus again')+btn('home','Main menu'),'home');
  }
  function rushResult(){
    const score=run.score;
    const {rank,ranks}=Snow;
    const tier=rank(score),next=ranks[tier+1];
    const progress=next?100*(score-ranks[tier][0])/(next[0]-ranks[tier][0]):100;
    const card=Snow.rushCard(score,job.arcade,location.href);
    shareText=card.text;
    dialog('summary','Cod Rush · '+(score>previousRecord?'New personal best!':'Time’s up'),ranks[tier][1],
      '<div class="brag-card"><div class="eyebrow">Shane’s Shoveling Shitshow · Cod Rush</div>'+
      '<div class="scoreline"><b>'+num(score)+'</b> points</div><p>'+card.stat+'</p>'+
      (card.url?'<a id="rematch">Play the same run</a>':'')+'</div>'+
      '<div class="rank-track"><div style="width:'+progress+'%"></div></div>'+
      '<p class="note">'+(next?num(next[0]-score)+' more points for '+next[1]:'Top rank! You’re the stuff of harbour legend.')+'</p>'+
      row('Personal best',num(prefs.scores.rush))+row('Gold cod caught',job.arcade.total)+row('Longest combo',run.best+'×')+
      rewards()+gold('again','Another 30 seconds '+icon('arrow'))+
      '<div class="duo">'+btn('share','Share scorecard')+btn('copy','Copy scorecard')+'</div>'+
      btn('home','Main menu','full subtle'),'home');
    if(card.url)$('#rematch').href=card.url;
  }
  function summary(){
    if(job.ridge){bonusResult();return}
    if(job.arcade.rush){rushResult();return}
    const daily=run.mode==='daily';
    const tally=run.marks.map(m=>[1,2,4].map(k=>m&k?'★':'☆').join('')).join(' ');
    shareText='Shane’s Shoveling Shitshow • '+modes[run.mode]+(daily?' '+run.seed:'')+'\n'+num(run.score)+' pts • '+run.marks.length+' cleared • '+run.best+'× best combo\n'+(job.endless?run.earned+' medals':tally);
    dialog('summary',modes[run.mode]+(daily?' · '+run.seed:''),completed?'Shift complete!':run.lives?'Clocked out':'Snowed in!',
      '<div class="scoreline"><b>'+num(run.score)+'</b>'+(run.score>previousRecord?'New best!':'points')+'</div>'+
      row(job.endless?'Waves cleared':'Jobs cleared',run.marks.length+(job.endless?'':' / 5'))+
      row('Medals',run.earned)+row('Best combo',run.best+'×')+
      (completed?'<p>'+job.spec.win+'</p>'+medalList():'')+
      (completed&&run.mode==='shift'&&run.street<2?'<p><b>Next street</b> · '+streets[run.street+1]+' is ready for a tougher shift.</p>':'')+
      (completed&&run.mode==='shift'?gold('bonus','Bonus job: Buddy Just Plowed Me In '+icon('arrow')):'')+
      rewards()+btn('again','Run it back','full')+'<div class="duo">'+btn('copy','Copy result')+btn('home','Main menu')+'</div>','home');
  }
  function escape(){
    if(replayStart!==null){stopReplay();return}
    if(screen==='play')pause();else if(screen==='pause')resume();
    else if(screen==='settings')back==='pause'?pauseFromSettings():goHome();
    else if(['locker','records','brief','summary'].includes(screen))goHome();
    else if(screen==='quit')cancelQuit();
  }
  function pauseFromSettings(){screen='play';pause()}
  let quitFrom;
  function cancelQuit(){
    if(quitFrom==='pause')pauseFromSettings();else{panel.innerHTML=quitFrom.html;view(quitFrom.screen)}
  }
  const actions={
    home:goHome,rush:()=>makeRun('rush'),shift:()=>makeRun('shift'),daily:()=>makeRun('daily'),endless:()=>makeRun('endless'),
    settings,records,locker,pause,resume,begin,shop,bonus:()=>makeRun('bonus'),
    back:()=>back==='pause'?pauseFromSettings():goHome(),
    again:()=>makeRun(run.mode),
    upgrade:k=>{if(selection?.includes(k)){run.gear[k]++;selection=null;begin()}},
    equip:(value,el)=>{
      const k=el.dataset.key;
      prefs[k]=k==='street'?Number(value):value;persist();
      if(screen==='brief'){
        run=newRun(run.mode,run.seed,prefs.street,prefs.tool);brief();
      }else{
        for(const node of el.parentElement.children)node.setAttribute('aria-pressed',node===el);
      }
    },
    quit:()=>{
      quitFrom=screen==='pause'?'pause':{screen,html:panel.innerHTML};
      dialog('quit','Off the clock','End this run?','<p>Completed jobs and unlocks stay saved. This run can’t be resumed.</p>'+
        gold('cancel','Keep playing')+btn('leave','End run','full subtle'),'cancel');
    },
    cancel:cancelQuit,
    leave:()=>{if(!job.ridge&&quitFrom==='pause'){run.score+=job.points;job.points=0;bank(false)}summary()},
    share:async()=>{
      if(navigator.share){
        try{await navigator.share({title:'Cod Rush scorecard',text:shareText});return}
        catch(e){if(e.name==='AbortError')return}
      }
      await actions.copy();
    },
    copy:async()=>{
      try{await navigator.clipboard.writeText(shareText);toast('Result copied')}
      catch{
        let box=panel.querySelector('textarea');
        if(!box){box=document.createElement('textarea');box.readOnly=true;panel.append(box)}
        box.value=shareText;box.focus();box.select();
      }
    }
  };
  document.addEventListener('click',e=>{
    const el=e.target.closest('button[data-do]');
    if(replayStart!==null){if(el?.dataset.do==='skip-replay')stopReplay();return}
    if(el?.dataset.do==='watch-replay'){startReplay();return}
    if(el?.dataset.do==='antic'||el?.dataset.do==='extra-antic'){
      if(screen==='play'){
        const a=job.antics;
        const current=el.dataset.do==='antic'?a.action(job):a.extraAction(job);
        if(current&&current===el.dataset.antic)a.press(job,current);
      }
      return;
    }
    if(!el||el.disabled)return;
    audio.unlock();audio.play('tap');actions[el.dataset.do]?.(el.dataset.value,el);
  });
  panel.addEventListener('input',e=>{
    const el=e.target;
    if(!el.dataset.pref)return;
    prefs[el.dataset.pref]=el.type==='checkbox'?el.checked:Number(el.value);
    apply();persist();audio.unlock();
    if(el.dataset.pref==='music')audio.tick(false);else audio.play('tap');
  });
  window.addEventListener('blur',()=>{if(screen==='play')pause()});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Tab')return;
    if(replayStart!==null){e.preventDefault();replayOverlay.querySelector('button').focus();return}
    if(modal.hidden)return;
    const nodes=panel.querySelectorAll('button:not(:disabled),input,a,textarea');
    const first=nodes[0],last=nodes[nodes.length-1];
    if(e.shiftKey&&[first,panel].includes(document.activeElement)){e.preventDefault();last?.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopReplay();if(screen==='play')pause();audio.suspend()}
  });
  function write(id,value){
    const el=$(id);if(el.textContent!==value)el.textContent=value;
  }
  function paint(){
    const j=job,heat=j.blower;
    write('#timer',Math.ceil(j.left)+'s');$('#timer').classList.toggle('urgent',j.left<10);
    const a=j.arcade;
    const teaching=rushTutorial&&!a.rounds&&!j.plow?.warning;
    $('#rush-lesson').hidden=!teaching;
    if(teaching)write('#rush-lesson',Snow.rushLesson({t:j.t,total:a.total}));
    write('#goalLabel',a.rush&&(!rushTutorial||a.total)?'Fish':'Clear');
    write('#score',num(run.score+j.points));write('#progress',a.rush&&(!rushTutorial||a.total)?String(a.total):j.percent+'%');
    play.classList.toggle('riding',a.riding>0);
    $('#score').classList.toggle('bumped',a.pulse>.22||a.near>.62);
    if(a.rush)write('#jobName','Cod Rush · '+Snow.ranks[Snow.rank(j.points)][1]);
    if(a.rush){
      const next=Snow.ranks[Snow.rank(j.points)+1];
      write('#livesLabel',next?'Target':'Best');
      write('#lives',num(next?next[0]:Math.max(previousRecord,j.points)));
    }else write('#lives','♥'.repeat(run.lives)+'♡'.repeat(3-run.lives));
    const antics=j.antics,ride=antics.ride;
    const labels={toss:'Toss at gull (T)',honk:antics.honks?'Honk again (H)':'Honk back (H)',
      window:'Hit Kev’s window (K)',bribe:'Bribe with cod (B)',drive:'Take the wheel (N)',bait:'Build decoy (V)'};
    for(const [id,action] of [['#anticAction',antics.action(j)],['#extraAnticAction',antics.extraAction(j)]]){
      const el=$(id);el.hidden=!action;el.dataset.antic=action;
      if(action)write(id,labels[action]);
    }
    $('#watchReplay').hidden=!replay.clip;
    if(ride){
      write('#timer',Math.max(0,Math.ceil(5-ride.t))+'s');$('#timer').classList.toggle('urgent',ride.t<5);
      write('#goalLabel','Banks');write('#progress',ride.hits+'/'+ride.banks.length);
    }
    write('#hint',teaching?'':ride?ride.t<5?(ride.dabber.state==='loose'?'Steer toward the pink dabber before the gull gets it!':'Drag left and right or use A/D to clip the snowbanks.'):'Nan’s mirrors are still attached. Probably.':
      j.phase==='celebrate'?(antics.extraAction(j)==='drive'?'Nan’s handing you the wheel!':antics.honks===3?j.banner:j.spec.win):j.hint());
    write('#meterName',heat?'Heat':'Stamina');write('#snowball',j.charge>=3?'● READY':'○'.repeat(3-j.charge)+'●'.repeat(j.charge));
    $('#power').style.transform='scaleX('+(heat?Math.min(1,j.heat):j.stamina)+')';
    $('#power').style.background=heat?j.heat>.58?'#ff7657':'#ffcd53':'#62debe';
    art.board(board,j,prefs,last/1000);
  }
  function resize(){
    art.village($('#village'),innerWidth<innerHeight);
    fitLogo();
  }
  function fitLogo(){
    if(home.hidden)return;
    // Scale fallback fonts to fit devices without a condensed display face.
    for(const line of document.querySelectorAll('h1 span')){
      const range=document.createRange();range.selectNodeContents(line);
      line.style.transform='none';
      const width=range.getBoundingClientRect().width;
      line.style.transform='scaleX('+Math.min(1,line.clientWidth*.985/width)+')';
    }
  }
  let last=performance.now(),acc=0,lastTitle=0;
  function frame(ms){
    const elapsed=Math.max(0,Math.min(.12,(ms-last)/1000));last=ms;
    if(replayStart!==null){
      const shot=replay.at((ms-replayStart)/1000);
      if(shot)replayContext.drawImage(shot,0,0);
      else if(ms>=replayStart)stopReplay();
    }else if(screen==='play'){
      acc+=elapsed;
      while(acc>=1/60){
        job.step(1/60,controls.read());acc-=1/60;replayTime+=1/60;
      }
      for(const event of job.events)audio.play(event.type,event.value);
      job.events.length=0;
      if(job.phase==='play')audio.tick(job.id===4,job.arcade.riding>0);
      paint();
      const ending=job.phase==='won'||job.phase==='lost';
      replay.capture(replayTime,job.replayCue,ending);
      $('#watchReplay').hidden=!replay.clip;
      if(ending)finish();
    }else if((screen==='home'||screen==='locker'||!job)&&ms-lastTitle>=33&&ready){
      lastTitle=ms;
      art.title($('#hero'),ms/1000,prefs);
      if(screen==='locker')art.title($('#look'),ms/1000,prefs);
    }
    requestAnimationFrame(frame);
  }
  apply();resize();view('home');window.addEventListener('resize',resize);
  art.ready.then(()=>{ready=true}).catch(()=>toast('Check that the game/art folder is beside the game.'));
  if(location.hash==='#cod-rush'){history.replaceState(null,'',location.pathname+location.search);makeRun('rush')}
  requestAnimationFrame(frame);
})();
