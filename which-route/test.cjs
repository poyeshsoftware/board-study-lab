const assert=require('node:assert/strict');
const {paths}=require('./route.js');
let cases=0;
for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a!==b){
  const points=[13-a,13-b,13-a-b];
  for(let mask=0;mask<8;mask++){
    const closed=points.filter((_,idx)=>mask&(1<<idx));
    const routes=paths(a,b,closed);
    for(let i=0;i<2;i++){
      const route=routes[i];
      let pos=13,stop=null;
      for(const roll of i?[b,a]:[a,b]){
        for(let k=0;k<roll;k++)pos--;
        if(closed.includes(pos)){stop=pos;break;}
      }
      assert.equal(route.stop,stop);
      if(!stop)assert.equal(route.end,pos);
      assert.equal(route.mid,points[i]);
      cases++;
    }
  }
}
for(const bad of [[1,1,[]],[7,1,[]],[0,2,[]],[2.5,4,[]],[3,4,[13]]])
  assert.throws(()=>paths(...bad),RangeError);
console.log(cases,'routes checked, including all relevant combinations of blocked landings');
