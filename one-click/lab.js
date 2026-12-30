/* One DOM control, one Phaser pointer listener, two listener lifetimes. */
const out = id => document.getElementById(id);
class CountScene extends Phaser.Scene {
  constructor() {super('count');}
  create() {
    this.pens = this.add.graphics();
    this.marker = this.add.graphics();
    this.turn = new Phaser.Events.EventEmitter();
    this.turns = 0;
    this.bad = false;
    this.resizeCount = 0;
    this.enabled = true;
    const signal = () => {if(this.enabled) this.turn.emit('step')};
    let lastWidth = this.scale.width;
    const resize = () => {
      // Phaser can also report changes to the browser or parent.
      // This experiment counts changes in the game's logical width only.
      if (this.scale.width === lastWidth) return;
      lastWidth = this.scale.width;
      this.resizeCount++;
      // Deliberate bug in the demonstration branch: attach one extra callback.
      if (this.bad && this.turn.listenerCount('step') < 8) this.bindStep();
      this.paint(false);
    };
    this.input.on('pointerdown',signal);
    this.scale.on('resize',resize);
    const ui = {
      step: signal,
      reshape: () => {
        // Change the real Phaser canvas size. CSS keeps it within the column.
        this.scale.resize(this.scale.width===760?560:760,160);
      },
      broken: () => this.reset(true),
      fixed: () => this.reset(false),
      clear: () => this.reset(this.bad)
    };
    Object.entries(ui).forEach(([id,fn])=>{out(id).disabled=false;out(id).addEventListener('click',fn)});
    this.events.once('shutdown',() => {
      this.enabled=false;
      this.turn.removeAllListeners();
      this.input.off('pointerdown',signal);
      this.scale.off('resize',resize);
      Object.entries(ui).forEach(([id,fn])=>out(id).removeEventListener('click',fn));
    });
    this.reset(false);
  }
  bindStep(){
    this.turn.on('step',()=>{
      this.turns++;
      this.paint(true);
    });
  }
  reset(bad){
    this.bad=bad;
    this.turn.removeAllListeners('step');
    this.bindStep();
    this.resizeCount=0;
    this.turns=0;
    out('fixed').setAttribute('aria-pressed',String(!bad));
    out('broken').setAttribute('aria-pressed',String(bad));
    this.paint(false);
  }
  paint(move){
    const W=this.scale.width, dx=(W-88)/8, x=44+(this.turns%9)*dx;
    const g=this.pens;
    g.clear();
    g.lineStyle(3,0x72928d,1).lineBetween(44,79,W-44,79);
    for(let i=0;i<9;i++){
      g.fillStyle(i%2?0x628b84:0x9eb7a6).fillCircle(44+i*dx,79,10);
      g.lineStyle(1,0x9eb7a6,1).strokeCircle(44+i*dx,79,20);
    }
    const p=this.marker;
    this.tweens.killTweensOf(p);
    p.clear().fillStyle(0xffbe66).fillCircle(0,0,26).lineStyle(2,0x412f1e,1).strokeCircle(0,0,19);
    p.y=79;
    if(move&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      this.tweens.add({targets:p,x,duration:170,ease:'Sine.easeOut'});
    }else p.x=x;
    out('total').textContent=this.turns;
    out('bindings').textContent=this.turn.listenerCount('step');
    out('size').textContent=this.resizeCount;
    out('log').textContent=(this.bad?'Repeated subscription':'Single subscription')+
      ' · Stop '+(this.turns%9+1)+' of 9 · '+W+' px canvas';
  }
}
new Phaser.Game({
  type:Phaser.CANVAS, parent:'demo', width:760, height:160, backgroundColor:'#133936',
  audio:{noAudio:true},banner:false,scene:CountScene,scale:{mode:Phaser.Scale.NONE}
});
