/** Two unlike dice. Coordinates run down from point 13. */
function paths(a,b,closed) {
  if(![a,b].every(n=>Number.isInteger(n)&&n>=1&&n<=6)||a===b)
    throw new RangeError('Choose two different whole numbers from 1 to 6');
  if(!Array.isArray(closed)||!closed.every(n=>Number.isInteger(n)&&n>=1&&n<=12))
    throw new RangeError('A blocked point must be in the lane');
  return [[a,b],[b,a]].map(([first,second])=>{
    const mid=13-first, end=mid-second;
    return {first,second,mid,end,stop:closed.includes(mid)?mid:closed.includes(end)?end:null};
  });
}
if(typeof module!=='undefined') module.exports={paths};
