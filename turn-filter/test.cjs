const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {compileFilter,grade} = require("./logic.js");
const solve = require("../hit/turn.js");
const boards = JSON.parse(fs.readFileSync(path.join(__dirname,"deck.js"),"utf8").slice("const boards = ".length).trim().slice(0,-1));
assert.equal(new Set(boards.map(b=>b.id)).size,24);
const good = ["used = best","hit=1 AND used = best","hit=1 and used=best and (used!=1 or first=top)"];
for(const [i,s] of good.entries()) {
  const results = grade(boards,i+1,compileFilter(s));
  assert.equal(results.length,864);
  assert(!results.some(x=>x.error));
  if(i<2)continue;
  assert.equal(results.reduce((n,r)=>n+r.rows.length,0),2939);
  for(const {board:b,roll:[a,c],rows} of results){
    const solved = solve(b.white,b.closed,b.blot,a,c);
    const ok = solved.legal.filter(line=>line.some(step=>step[2]===b.blot));
    assert.deepEqual(rows.filter(r=>r.kept).map(r=>JSON.stringify(r.path)).sort(),ok.map(r=>JSON.stringify(r)).sort());
  }
}
for(const bad of ["","hit","first =","x=0","hit=10","used=best)","(first = top","2+2","true","hit=1;alert(1)","high>=top or","first constructor top","(".repeat(201)]) assert.throws(()=>compileFilter(bad));
assert(compileFilter("1=1 or 0=1 and 2=3")({}));
assert(!compileFilter("(1=1 or 0=1) and 2=3")({}));
for(const [s,id,pair] of [["hit=1",2,"12"],[good[1],37,"25"],[good[2].replace("top","high"),3,"26"]]){
  const trial=grade(boards,3,compileFilter(s)).find(x=>x.error);
  assert.equal(trial.board.id,id);
  assert.equal(trial.roll.slice(0,2).join(""),pair);
}
console.log("Passed all 2,939 paths, three deliberate mistakes, precedence and bad inputs.");
