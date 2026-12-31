const el=id=>document.getElementById(id)
let index=0, trial=false, play=()=>{}, board
const attempts=[]
const blank='Choose a square to reveal the line.'
function active(){return trial?[lessons[index][0],lessons[index][1],el('where').value,el('side').value]:lessons[index]}
function flat(){
  const nodes=[]
  for(let y=7;y>=0;y--)for(let x=0;x<8;x++){
    const s=square(x,y)
    const n=document.createElement('span'), tag=document.createElement('small')
    tag.textContent=s
    n.textContent=s===board.origin?'R':s===board.blocker?(board.kind==='friend'?'F':'X'):board.marked.includes(s)?'·':''
    n.classList.toggle('dark',(x+y)%2===0)
    n.classList.toggle('mark',board.marked.includes(s))
    n.append(tag)
    nodes.push(n)
  }
  el('flat').replaceChildren(...nodes)
  if(el('toggle').checked)play(board)
}
function render(answer){
  const [origin,dir,blocker,kind]=active()
  const {ray,reachable,last}=solve(origin,dir,blocker,kind)
  board={origin,blocker,kind,marked:answer?reachable:[]}
  const adj=kind==='friend'?'friendly piece':'rival piece'
  el('round').textContent=trial?'Practice · unscored':'Position '+(index+1)+' of '+lessons.length
  el('task').textContent='From '+origin+', go '+dir
  el('info').textContent=(blocker?'First blocker: '+adj+' on '+blocker+'.':'No blocker.')+' Squares ahead: '+ray.join(', ')+'.'
  const controls=[...ray,'None'].map(s=>{
    const button=document.createElement('button')
    button.textContent=s
    button.disabled=!!answer
    if(answer && s===last)button.className='good'
    if(answer && answer!==last && s===answer)button.className='bad'
    button.onclick=()=>{
      if(!trial)attempts[index]=s
      render(s)
      el('next').focus({preventScroll:true})
    }
    return button
  })
  el('action').replaceChildren(...controls)
  const right=attempts.filter((a,i)=>a===solve(...lessons[i]).last).length
  el('score').textContent=attempts.length+' of 8 tried · '+right+' correct'
  el('answer').textContent=answer?(answer===last?'Correct. ':'You chose '+answer+'. ')+
    (blocker?(kind==='friend'?'Stop before ':'You may capture on ')+blocker+'. ':'The file or rank ends here. ')+
    'Reachable: '+(reachable.join(', ')||'none')+'. Last: '+last+'.':blank
  el('next').disabled=!answer
  el('next').textContent=trial?'Try again':index===lessons.length-1?'Finish':'Next position'
  flat()
}
function restore(){
  const [origin,dir,blocker,kind]=lessons[index]
  el('where').replaceChildren(new Option('No blocker',''),...line(origin,dir).map(s=>new Option(s,s)))
  el('where').value=blocker
  el('side').value=kind
  el('side').disabled=!blocker
  trial=false
  el('work').open=false
  render(attempts[index])
}
for(const inp of ['where','side']) el(inp).onchange=()=>{
  trial=true
  el('side').disabled=!el('where').value
  render()
}
el('return').onclick=()=>{restore();el('task').focus({preventScroll:true})}
el('next').onclick=()=>{
  if(trial)render()
  else if(index<lessons.length-1){index++;restore()}
  else {
    el('answer').textContent='Finished. '+el('score').textContent+'. Check the green squares or start another set.'
    el('next').disabled=true;el('restart').focus({preventScroll:true});return
  }
  el('task').focus({preventScroll:true})
}
el('restart').onclick=()=>{attempts.length=0;index=0;restore();el('task').focus({preventScroll:true})}
function view(){
  const three=el('toggle').checked
  el('scene').hidden=!three
  el('flat').hidden=three
  el('legend').textContent=three?'Ivory tower · ivory friend · coral rival. North goes toward rank 8.':'R = rook · F = friend · X = rival. North goes toward rank 8.'
  flat()
}
el('toggle').onchange=view
window.attach3D=fn=>{
  play=fn
  el('toggle').disabled=false
  el('state').textContent='Switch views at any point in an exercise.'
  if(!attempts.length&&!trial&&window.innerWidth>720)el('toggle').checked=true
  view()
}
window.no3D=()=>{
  el('state').textContent='3D unavailable. All eight positions work in flat view.'
  el('toggle').checked=false;el('toggle').disabled=true;view()
}
restore()
