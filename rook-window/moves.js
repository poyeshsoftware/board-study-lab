const FILES='abcdefgh'
function coords(s){return [FILES.indexOf(s[0]),Number(s[1])-1]}
function square(x,y){return FILES[x]+(y+1)}
const directions={east:[1,0],north:[0,1],south:[0,-1],west:[-1,0]}
function line(origin,direction){
  if (!/^[a-h][1-8]$/.test(origin) || !Object.hasOwn(directions,direction)) throw Error('Invalid origin or direction')
  const [dx,dy]=directions[direction]
  let [x,y]=coords(origin)
  const result=[]
  for(x+=dx,y+=dy; x>=0&&x<8&&y>=0&&y<8; x+=dx,y+=dy) result.push(square(x,y))
  return result
}
function solve(origin,direction,blocker,kind){
  const ray=line(origin,direction)
  if (kind!=='friend'&&kind!=='rival') throw Error('Unrecognised blocker')
  if (blocker && !ray.includes(blocker)) throw Error('Blocker must lie ahead')
  const reachable=blocker?ray.slice(0,ray.indexOf(blocker)+(kind==='rival'?1:0)):ray
  return {ray,reachable,last:reachable.at(-1)||'None'}
}
const lessons=[
  ['b4','east','f4','friend'],['b4','east','f4','rival'],
  ['e2','north','e3','friend'],['f7','south','f4','rival'],
  ['g5','west','c5','friend'],['d4','north','','friend'],
  ['a8','east','b8','rival'],['h6','south','h1','friend']
]
if(typeof module!=='undefined')module.exports={coords,line,solve,lessons}
