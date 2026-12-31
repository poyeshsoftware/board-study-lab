const fs=require('node:fs'),assert=require('node:assert/strict')
const engine=fs.readFileSync(__dirname+'/index.html','utf8').split('// Engine')[1].split('// Interface')[0]
const [make,solve,possible]=Function(engine+'\nreturn [create,solve,nexts]')()
function check(seed,n){
 const b=make(seed,n),p=solve(b,[b.start])
 assert.deepEqual(b,make(seed,n))
 assert.equal(p.length,n+1)
 assert.equal(p.at(-1),b.end)
 assert.equal(new Set(p).size,p.length)
 assert.equal(new Set([b.start,b.end,...b.rocks,...b.lamps]).size,b.rocks.length+5)
 assert(b.lamps.every(q=>p.includes(q)))
 assert(!b.rocks.some(q=>p.includes(q)))
 for(let i=1;i<=n;i++){
  const a=p[i-1],z=p[i]
  assert.equal((a%6-z%6)**2+(Math.floor(a/6)-Math.floor(z/6))**2,5)
  assert(possible(b,p.slice(0,i)).includes(z))
 }
 return JSON.stringify(b)
}
const days=new Set()
for(let i=0;i<3653;i++) days.add(check(+new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10).replaceAll('-',''),7))
assert.equal(days.size,3653)
for(let i=0;i<1000;i++){check(i,5);check(i,9)}
console.log('All 3,653 daily and 2,000 practice boards solved.')
