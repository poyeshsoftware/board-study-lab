"use strict";
const el = id => document.getElementById(id);
const clock = turnClock;
if (location.protocol==='file:') el('kit').hidden=true;
const sec = n => String(n/1000);
const player = i => i%2 ? 'B' : 'A';
let csv='';
function clearResult() {
  csv='';
  el('results').hidden=true;
  el('answer').textContent='';
  el('error').textContent='';
}
function play() {
  clearResult();
  let args;
  try { args = clock.parse(el('bank').value,el('extra').value,el('times').value); }
  catch(e) { el('error').textContent=e.message; return; }
  const [bank,extra,times]=args;
  const cases=['delay','increment'];
  const tapes=cases.map(mode=>clock.trace(bank,extra,times,mode));
  const status=[];
  for(const [k,id] of ['d','i'].entries()){
    const s=tapes[k], n=s.steps.findIndex(step=>step&&step.ended);
    const msg=n<0?'All presses in time': player(n)+' flags on turn '+(n+1);
    el(id).textContent=msg;
    el(id+'b').textContent='A '+sec(s.balance[0])+' s · B '+sec(s.balance[1])+' s';
    status.push(['Delay','Increment'][k]+' — '+msg);
  }
  el('lines').replaceChildren();
  const data=['turn,player,mode,start_ms,extra_ms,input_ms,before_ms,deadline_ms,charged_ms,added_ms,after_ms,state'];
  for(const [i,t] of times.entries()){
    const row=document.createElement('tr');
    function cell(val,cls='',tag='td'){
      const d=document.createElement(tag);d.textContent=val;
      d.className=cls;if(tag==='th')d.scope='row';row.append(d);
    }
    cell((i+1)+' '+player(i),'','th');cell(sec(t));
    for(let k=0;k<2;k++){
      const s=tapes[k].steps[i];
      if (!s)cell('—','stopped');
      else if(s.ended)cell('Flag at '+sec(s.limit),'flag');
      else cell(sec(s.after));
      const vals=s?[s.before,s.limit,s.charged,s.added,s.after,s.ended?'flag':'ok']:['','','','','','stopped'];
      data.push([i+1,player(i),cases[k],bank,extra,t,...vals].join(','));
    }
    el('lines').append(row);
  }
  csv=data.join('\r\n')+'\r\n';
  el('caption').textContent='Bank '+sec(bank)+' s each · extra '+sec(extra)+' s per turn';
  el('results').hidden=false;
  el('answer').textContent='Replay complete. '+status.join('. ')+'.';
}
el('settings').addEventListener('input',clearResult);
el('settings').addEventListener('submit',e=>{e.preventDefault();play()});
for (const [k,v] of Object.entries({example:['5','2, 8, 11, 2, 7'],edge:['5','9.999, 10, 1'],noextra:['0','4, 8, 6, 3']})){
  el(k).onclick=()=>{el('bank').value='10';el('extra').value=v[0];el('times').value=v[1];play()};
}
el('export').onclick=()=>{
  if (!csv || el('results').hidden) return;
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  a.href=url;a.download='turn-trace.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
el('paper').onclick=()=>window.print();
play();
