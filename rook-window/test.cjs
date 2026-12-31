const {solve,lessons}=require('./moves.js')
const assert=require('node:assert/strict')
let count=0
const files='abcdefgh'
for (const x of files)for(let y=1;y<=8;y++)for(const d of ['east','west','north','south']){
  const origin=x+y
  const squares=[]
  for (const i of files) for(let j=1;j<=8;j++){
    if(({east:i>x&&j===y,west:i<x&&j===y,north:x===i&&j>y,south:x===i&&j<y})[d])squares.push(i+j)
  }
  if(d==='west'||d==='south')squares.reverse()
  for (const b of ['',...squares])for (const k of ['friend','rival']){
    const result=[]
    for(const s of squares){
      if(s===b&&k==='friend')break
      result.push(s)
      if(s===b)break
    }
    assert.deepEqual(solve(origin,d,b,k),{ray:squares,reachable:result,last:result.at(-1)||'None'})
    count++
  }
}
assert.deepEqual(lessons.map(a=>solve(...a).last),['e4','f4','None','f4','d5','d8','b8','h2'])
console.log(count,'rays and all quiz answers passed')
