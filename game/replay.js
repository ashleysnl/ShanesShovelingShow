(() => {
  // Local visual buffer only. No audio, storage, uploads, or simulation reruns.
  class Replay {
    constructor(snapshot,limit=30){
      this.snapshot=snapshot;this.limit=limit;this.reset();
    }
    reset(){
      this.frames=[];this.clip=null;this.cue=null;this.pending=0;
      this.sampleAt=0;
    }
    capture(time,cue,ending=false){
      if(cue&&cue!==this.cue){this.cue=cue;this.pending=time+.24}
      if(time>=this.sampleAt||ending&&this.pending){
        const oldest=this.frames.length===this.limit?this.frames.shift():null;
        const reusable=oldest&&!this.clip?.frames.includes(oldest)?oldest:null;
        this.frames.push(this.snapshot(reusable));
        this.sampleAt=time+.1;
      }
      if(this.pending&&(time>=this.pending||ending)){
        this.clip={title:this.cue.title,frames:this.frames.slice()};
        this.pending=0;
      }
    }
    at(seconds){
      if(!this.clip||seconds<0||seconds>=3)return null;
      const frames=this.clip.frames;
      return frames[Math.min(frames.length-1,Math.floor(seconds*frames.length/3))];
    }
  }
  Snow.Replay=Replay;
})();
