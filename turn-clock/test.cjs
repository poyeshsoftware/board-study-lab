const {trace,parse}=require('./clock.js');
const assert=require('node:assert/strict');
let count=0;
// A second implementation spends one millisecond at a time.
for(const mode of ['delay','increment'])for(let start=1;start<=6;start++)for(let bonus=0;bonus<=4;bonus++)
for(let a=0;a<12;a++)for(let b=0;b<12;b++)for(let c=0;c<12;c++){
  const tape=[a,b,c,2,4,0];
  const result=trace(start,bonus,tape,mode);
  const balance=[start,start];let stop=false;
  for(const [i,t] of tape.entries()){
    const person=i%2;const row=result.steps[i];
    if(stop){assert.equal(row,null);continue;}
    const before=balance[person];let delay=mode==='delay'?bonus:0;
    for(let n=0;n<t;n++){
      if(delay>0)delay--;
      else if(--balance[person]===0){stop=true;break;}
    }
    assert.equal(before-balance[person],row.charged);
    if(!stop && mode==='increment')balance[person]+=bonus;
    assert.equal(row.ended,stop);assert.equal(row.after,balance[person]);
  }
  assert.deepEqual(balance,result.balance);count++;
}
for(const bad of ['','1,','-1','1, ,2','3600.001','0.0001','1e2','1 2','<hr>','Infinity',Array(201).fill(1).join(',')])
  assert.throws(()=>parse('10','5',bad));
for(const bad of [false,null,{},2.2,-1,NaN,Infinity,'10',3600001])
  assert.throws(()=>trace(10,5,[1,bad],'delay'));
assert.throws(()=>parse('0','1','5'));
assert.throws(()=>parse('2','-1','1'));
assert.throws(()=>trace(10,5,[1],'late'));
assert.throws(()=>trace(10,5,[],'delay'));
assert.deepEqual(parse('0.001','0.1','2, 3.48, 3600'),[1,100,[2000,3480,3600000]]);
assert.deepEqual(trace(10000,5000,[2000,8000,11000,2000,7000],'delay').balance,[2000,7000]);
assert.deepEqual(trace(10000,5000,[2000,8000,11000,2000,7000],'increment').balance,[0,10000]);
console.log(count,'independent trace comparisons passed');
