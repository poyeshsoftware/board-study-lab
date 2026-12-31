const assert=require('node:assert/strict')
const model=require('./model.js')
let count=0
for(let f=1;f<=8;f++) for(let b=1;b<=8;b++){
  const t=model(f,b,0)
  assert(model(f,b,t.step).difference>0)
  if(t.step>2) assert(model(f,b,t.step-.5).difference<=0)
  for(let a=2;a<=78;a+=.5){
    const phi=a*Math.PI/180
    const top=(n,z)=>.32*n*Math.cos(phi)+(z+1)*Math.sin(phi)
    const d=top(b,1.225)-top(f,-1.225)
    assert(Math.abs(d-model(f,b,a).difference)<1e-10)
    assert.equal(d>0,a>t.threshold)
    count++
  }
}
console.log(count,'top edges checked')
