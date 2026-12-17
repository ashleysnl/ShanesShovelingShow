// Classic scripts keep the game playable from file:// as well as a static server.
globalThis.Snow = (() => {
  const jobs = [
    ['Nan’s Late for Bingo', 'Clear the yellow lane for Nan. Lift to lob a snowball at the little bastards filling it back in.', 'Knock out both snowmen', 45, 22, 'Nan made it. She’s playing fourteen cards.'],
    ['Bin Day', 'Touch each green bin to kick it off. Dig a path down both striped lanes. The bins roll as far as you clear.', 'Get a bin to the curb before the second plow', 60, 32, 'Two bins collected. One contains a very angry gull.'],
    ['The Shared Driveway', 'Free either car first, then the other. Bev will lend a hand. Kev will offer unsolicited advice.', 'Get Kev’s blue car out first', 65, 38, 'They’re still arguing about the property line.'],
    ['Where’s the Honda?', 'Find the puffing snowbank. Keep digging there for four pulls, then blast open the whole yellow lane.', 'Start the Honda in 12 seconds', 65, 36, 'Started on the fourth pull. Practically brand new.'],
    ['The Last Pass', 'Dodge three passes by the city’s biggest plow. Clear the lane after the third before it reverses again.', 'Dodge every pass', 49, 38, 'The driver waved. Shane waved back with one finger.']
  ].map(([title,brief,trick,limit,par,win])=>({title,brief,trick,limit,par,win}));
  const ridgeJob={
    id:0,sky:0,difficulty:0,title:'Buddy Just Plowed Me In',limit:22,par:18,
    brief:'Finish the last few patches. When the horn sounds, get uphill, then dig out the fresh ridge at the end of the driveway.',
    trick:'Stay above the red line',
    win:'Driveway’s open again. Until buddy comes back.'
  };
  const streets = ['Jellybean Row','The Battery','Signal Hill'];
  const weather = ['Light flurries','Gale warning','Freezing drizzle','Heavy snow','Whiteout'];
  const modes = {shift:'Neighbourhood shift',daily:'Daily storm',endless:'Endless survival',rush:'Cod Rush'};
  const gear = {
    scoop:[
      ['The Scoop','A generous blue blade. Great for sweeping side to side.'],
      ['Double Wide','Clear twice the width. You’ll feel the weight when you turn.'],
      ['Curling Club','Release a full scoop to roll a giant snowball. On ice it sweeps a whole row.']
    ],
    honda:[
      ['The Honda','Chew through drifts ahead. Release at high heat for a steam blast.'],
      ['Hot Start','A wider chute, faster cooling and a bigger steam blast.'],
      ['Full Throttle','The Honda from Hell. Overheating now melts everything nearby.']
    ],
    higdon:[
      ['Higdon','A second pair of mitts digs on the opposite side.'],
      ['Divide & Conquer','Throw a snowball to send Higdon to the landing spot. He digs faster too.'],
      ['The Night Crew','A second helper joins in. No questions asked.']
    ],
    feast:[['Full Newfoundland Breakfast','Every 12 seconds, get 5 seconds of turbo digging with unlimited stamina and no heat.']],
    revenge:[['Municipal Revenge','Every plow pass flings its snow right back. Watch out for the blade!']]
  };
  const unlocks = [
    ['Fish out of water','Ride the cod once','souvenir',p=>p.rides>=1,'Floppy cod hat'],
    ['Slap happy','Slap 10 snowmen on codback','royal',p=>p.slaps>=10,'Royal crown'],
    ['By a whisker','Dodge 3 plows by a whisker','flame',p=>p.dodges>=3,'Flame decal'],
    ['First paycheque','Earn one medal','higdon',p=>p.stars>=1,'Higdon starter'],
    ['Cold start','Earn three medals','honda',p=>p.stars>=3,'Honda starter'],
    ['Look out, b’y!','Flatten 5 snowmen','sun',p=>p.hits>=5,'Sou’wester coat'],
    ['Slick operator','Chain 25 clears','bolt',p=>p.chain>=25,'Lightning decal'],
    ['Big night out','Earn 8 medals','dance',p=>p.stars>=8,'Bingo boogie pose'],
    ['Municipal menace','Finish a shift','berry',p=>p.wins>0,'Partridgeberry coat'],
    ['Go on, get!','Beat 5 endless waves','fish',p=>p.wave>=5,'Codfish decal'],
    ['Storm chaser','Win a daily storm','spin',p=>p.dailyWins>0,'Victory spin'],
    ['Some good','Earn all 15 job medals','mint',p=>p.stars>=15,'Northern lights coat']
  ];
  const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
  function random(seed) {
    let n=2166136261;
    for(const ch of String(seed)) n=Math.imul(n^ch.charCodeAt(0),16777619);
    return ()=>{ n=(Math.imul(1664525,n)+1013904223)>>>0; return n/4294967296 };
  }
  function pick(list,rng){return list[Math.floor(rng()*list.length)]}
  function dailyDate(time=new Date()) {
    const fields=new Intl.DateTimeFormat('en-CA',{timeZone:'America/St_Johns',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(time);
    return ['year','month','day'].map(k=>fields.find(f=>f.type===k).value).join('-');
  }
  function newRun(mode,seed,street=0,tool='scoop'){
    if(mode==='bonus')tool='scoop';
    if(mode==='rush'){street=0;seed='cod-rush-1';tool='scoop'}
    return {mode,seed,street:mode==='daily'?0:street,index:0,score:0,lives:3,earned:0,marks:[],best:0,
      gear:{scoop:0,honda:0,higdon:0,feast:0,revenge:0,[mode==='daily'?'scoop':tool]:1}};
  }
  function forecast(run){
    if(run.mode==='bonus')return {...ridgeJob};
    if(run.mode==='rush')return {id:0,sky:0,difficulty:0,title:'Cod Rush',brief:'Catch three golden fish to ride the giant cod. Plow through snowmen for triple points. The snow keeps coming.',trick:'Skim just above the red plow zone for a 1,500-point close shave.',limit:30};
    const id=run.mode==='endless'?run.index%5:run.index;
    const rng=random(run.seed+'-weather-'+run.index);
    const sky=run.mode==='daily'?Math.floor(rng()*5):id===4?4:Math.min(4,id+run.street);
    const difficulty=run.street+(run.mode==='endless'?Math.min(7,Math.floor(run.index/3)):0);
    const job=jobs[id];
    return {...job,sky,id,difficulty,limit:Math.max(id===4?37:24,job.limit-difficulty*3),par:job.par};
  }
  function offers(run){
    const rng=random(run.seed+'-shop-'+run.index);
    const pool=Object.keys(gear).filter(k=>run.gear[k]<gear[k].length);
    const cards=[];
    // Let a player pursue at least one existing upgrade path each stop.
    const existing=pool.filter(k=>run.gear[k]);
    if(existing.length)cards.push(pick(existing,rng));
    while(cards.length<3&&cards.length<pool.length)cards.push(pick(pool.filter(k=>!cards.includes(k)),rng));
    return cards;
  }
  return {jobs,streets,weather,modes,gear,unlocks,clamp,random,pick,dailyDate,newRun,forecast,offers};
})();
