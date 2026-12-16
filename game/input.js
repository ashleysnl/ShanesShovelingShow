(() => {
  class Controls {
    constructor(board,stick,pause,running){
      this.keys=new Set();
      this.knob=stick.firstElementChild;
      this.reset();
      const controls=['KeyW','KeyA','KeyS','KeyD','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Space'];
      window.addEventListener('keydown',e=>{
        if(e.repeat&&['KeyP','Escape'].includes(e.code))return;
        if(['KeyP','Escape'].includes(e.code)){pause();return}
        if(!running()||!controls.includes(e.code)||e.altKey||e.ctrlKey||e.metaKey)return;
        e.preventDefault();this.keys.add(e.code);
      });
      window.addEventListener('keyup',e=>this.keys.delete(e.code));
      for(const el of [board,stick]){
        const set=e=>{
          const b=el.getBoundingClientRect();
          let x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
          if(el===stick){
            x=(x-.5)*2;y=(y-.5)*2;
            const size=Math.max(1,Math.hypot(x,y));x/=size;y/=size;
            this.knob.style.transform='translate('+x*64+'%,'+y*64+'%)';
            this.touch={down:true,x:Math.abs(x)<.15?0:x,y:Math.abs(y)<.15?0:y,point:false};
          }else this.touch={down:true,x:Snow.clamp(x*216,41,175),y:Snow.clamp(y*302,98,259),point:true};
        };
        el.addEventListener('pointerdown',e=>{
          if(!running()||!e.isPrimary||e.button!==0)return;
          e.preventDefault();el.setPointerCapture(e.pointerId);set(e);
        });
        el.addEventListener('pointermove',e=>{if(el.hasPointerCapture(e.pointerId))set(e)});
        for(const name of ['lostpointercapture','pointercancel','pointerup'])el.addEventListener(name,e=>{
          if(e.isPrimary){this.touch=null;this.knob.style.transform=''}
        });
        el.oncontextmenu=e=>e.preventDefault();
      }
    }
    read(){
      if(this.touch)return this.touch;
      const k=s=>+this.keys.has(s);
      return {x:k('KeyD')+k('ArrowRight')-k('KeyA')-k('ArrowLeft'),y:k('KeyS')+k('ArrowDown')-k('KeyW')-k('ArrowUp'),down:this.keys.size>0};
    }
    reset(){this.keys.clear();this.touch=null;this.knob.style.transform=''}
  }
  Snow.Controls=Controls;
})();
