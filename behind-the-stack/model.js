function geometry(front,back,angle) {
  const rad=angle*Math.PI/180
  const difference=2.45*Math.sin(rad)+0.32*(back-front)*Math.cos(rad)
  const threshold=Math.max(0,Math.atan2(0.32*(front-back),2.45)*180/Math.PI)
  return {difference,threshold,step:Math.max(2,Math.floor(threshold*2+1)/2)}
}
if (typeof module!=='undefined') module.exports=geometry
