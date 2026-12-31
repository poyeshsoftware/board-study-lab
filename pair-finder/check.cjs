const fs = require('node:fs'),vm = require('node:vm'),ts = require('node:module'),assert=require('node:assert/strict');
const main=ts.stripTypeScriptTypes(fs.readFileSync(__dirname+'/main.ts','utf8'));
const context={assert};
const tests=`
const evt = {onEvent(){}}; const controller={left:evt,right:evt,up:evt,down:evt,A:evt,B:evt};
const ControllerButtonEvent={Pressed:1};
const image={create(){return {fill(){},drawRect(x,y,w,h){assert(x>=0&&y>=0&&x+w<=160&&y+h<=120)},fillRect(x,y,w,h){this.drawRect(x,y,w,h)},print(s,x,y){assert(x+6*s.length<=160&&y+8<=120)}}}};
const scene={setBackgroundImage(){}};Math.idiv=(x,y)=>Math.floor(x/y);
`+main+`
moveCursor(-1,-1);assert.equal(column,5);assert.equal(row,5);
moveCursor(1,1);assert.equal(column,0);assert.equal(row,0);
for(let goal of [6,6,11,6,8]) {
 assert.equal(total,goal);
 let bad=0;
 const squares=Array.from({length:36},(_,id)=>[id%6,Math.floor(id/6)]);
 const valid=([a,b])=>[a+b===5,a===b,a===5||b===5,a+b>=8,a-b===2||b-a===2][roundIndex]
 for(const [a,b] of squares.filter(s=>!valid(s))){column=a;row=b;pick();bad++}
 assert.equal(errors,bad);assert.equal(selected.length,0);
 for(const [a,b] of squares.filter(valid)){
   column=a;row=b;const prev=selected.length;pick();assert.equal(selected.length,prev+1);
   if(selected.length!==goal){pick();assert.equal(selected.length,prev+1);assert.equal(errors,bad)}
 }
 assert.equal(selected.length,goal);pick();
}
assert.equal(roundIndex,0);pick();clearRound();assert.equal(errors,0);assert.equal(selected.length,0)
`;
vm.runInNewContext(tests,context);console.log('All 180 pair checks, feedback, repeats, wrap and layout bounds passed.');
