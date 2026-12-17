(() => {
  const {unlocks,clamp}=Snow;
  const key='shane-2-save';
  const number=x=>Number.isFinite(x)&&x>=0?Math.floor(x):0;
  function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
  function load(){
    const raw=read(key)||{};
    const p={medals:Array.from({length:5},(_,i)=>number(raw.medals?.[i])&7),scores:{},days:{},
      music:clamp(Number.isFinite(raw.music)?raw.music:.36,0,1),effects:clamp(Number.isFinite(raw.effects)?raw.effects:.78,0,1),
      reduced:raw.reduced??!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
      rushSeen:!!raw.rushSeen,stick:!!raw.stick,muted:!!raw.muted,street:0,hat:'none',coat:'blue',decal:'plain',pose:'jump',tool:'scoop'};
    for(const k of ['hits','chain','wins','dailyWins','wave','streets','rides','slaps','dodges'])p[k]=number(raw[k]);
    for(const k of ['daily','shift','endless','rush'])p.scores[k]=number(raw.scores?.[k]);
    for(const [day,score] of Object.entries(raw.days||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(day))p.days[day]=number(score);
    p.streets=Math.min(2,p.streets);
    p.street=Math.min(number(raw.street),p.streets);
    refresh(p);
    for(const k of ['coat','decal','pose','tool','hat'])if(p.unlocked.includes(raw[k]))p[k]=raw[k];
    return p;
  }
  function refresh(p){
    p.stars=p.medals.reduce((s,b)=>s+(b&1)+((b>>1)&1)+((b>>2)&1),0);
    p.unlocked=unlocks.filter(u=>u[3](p)).map(u=>u[2]);
  }
  function save(p){
    refresh(p);
    try{localStorage.setItem(key,JSON.stringify(p));return true}catch{return false}
  }
  function classic(){
    const old=read('ssa-leaderboard');
    const rows=(Array.isArray(old)?old:[]).filter(r=>number(r?.score)).map(r=>({
      initials:String(r.initials||'???').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3),score:number(r.score)
    })).sort((a,b)=>b.score-a.score).slice(0,5);
    const high=number(read('ssa-high-score'));
    if(high>(rows[0]?.score||0))rows.unshift({initials:'BEST',score:high});
    return rows;
  }
  Object.assign(Snow,{load,save,refresh,classic});
})();
