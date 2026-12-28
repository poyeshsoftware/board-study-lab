'use strict';
const byId=id=>document.getElementById(id);
const files='abcdefgh', glyph={K:'♔', Q:'♕', R:'♖', k:'♚'};
const names={K:'White king',Q:'White queen',R:'White rook',k:'Black king'};
const oneDay=86400000, epoch=Date.UTC(2026,11,28), today=()=>new Date().toISOString().slice(0,10);
let active,answer,flipped=false,focus='a1',date;
function squareNumber(s){return files.indexOf(s[0])+8*(Number(s[1])-1)}
function square(n){return files[n%8]+(1+Math.floor(n/8))}
function shift(s,key,reverse=false){
  const n=squareNumber(s), vector={ArrowLeft:-1,ArrowRight:1,ArrowDown:-8,ArrowUp:8}[key];
  if(!vector) return s;
  const x=n+(reverse?-vector:vector);
  return x<0 || x>63 || (Math.abs(vector)===1 && (x>>3)!==(n>>3)) ? s : square(x);
}
function showBoard(){
  const pieces={...active.pieces};
  let moved;
  if(answer){
    const from=answer.move.slice(0,2);
    moved=answer.move.slice(2);
    pieces[moved]=pieces[from];delete pieces[from];
  }
  byId('board').replaceChildren();
  for(let i=0;i<64;i++){
    const n=flipped?i^7:i^56,s=square(n),p=pieces[s];
    const b=document.createElement('button');
    b.id='at-'+s;
    b.tabIndex=s===focus?0:-1;
    b.className=((n%8+(n>>3))%2?'light':'dark')+(p&&p!=='k'?' white':'')+(s===moved?' moved':'');
    const cover=answer?.covered[s], open=answer?.replies.includes(s);
    const label=s+', '+(names[p]||'empty')+(open?', legal reply':cover?', protected by '+cover.join(' and '):'');
    b.setAttribute('aria-label',label);b.title=label;
    b.textContent=glyph[p]||'';
    const coord=document.createElement('i');coord.textContent=s;b.append(coord);
    if(cover||open){const m=document.createElement('em');m.textContent=open?'●':'×';b.append(m);if(open)b.classList.add('free')}
    b.onfocus=()=>{byId('at-'+focus).tabIndex=-1;focus=s;b.tabIndex=0};
    b.onclick=()=>{byId('pieces').textContent=label};
    b.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();byId('at-'+shift(s,e.key,flipped)).focus()}};
    byId('board').append(b);
  }
  byId('pieces').textContent=Object.entries(pieces).map(([s,p])=>names[p]+' on '+s).join(' · ');
}
function line(parent,text){
  const p=document.createElement('p');p.textContent=text;byId(parent).append(p);
}
function select(m, reveal=false){
  answer=m;showBoard();
  byId('feedback').replaceChildren();byId('covers').replaceChildren();
  [...byId('choices').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(m===active.choices[i])));
  byId('status').textContent=m?m.san+' · '+(m.verdict==='play'?'Play continues':m.verdict):'Choose a move';
  if(!m){
    line('feedback','Try each move in your head, then choose one to inspect the new position.');line('covers','Choose any move to see the attack map.');return;
  }
  const who=m.verdict==='stalemate'?(reveal?'Solution. ':'Correct. ')+'Black has no legal reply, and the king is safe. The game is drawn.':
    m.verdict==='checkmate'?'No move is available, but the king is in check. White wins. Try again.':
    (m.verdict==='check'?'The king is in check. ':'The king is safe. ')+'Black can move to '+m.replies.join(' or ')+'. Try again.';
  line('feedback',who);
  for(const s of m.replies)line('covers',s+' is a legal reply.');
  for(const [s,guard] of Object.entries(m.covered))line('covers',s+' is guarded by '+guard.join(' and ')+'.');
}
function loadPuzzle(day,link=true){
  if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)day=today();
  date=Date.parse(day);
  const number=(((date-epoch)/oneDay)%deck.length+deck.length)%deck.length;
  active=deck[number];
  byId('issue').textContent='No. '+String(number+1).padStart(3,'0')+' / '+day;
  byId('day').value=day;byId('position').value=active.fen;byId('position').hidden=true;
  byId('choices').replaceChildren();byId('why').open=false;
  active.choices.forEach((m,i)=>{
    const b=document.createElement('button'),from=m.move.slice(0,2),s=m.move.slice(2);
    b.textContent='ABC'[i]+'   '+names[active.pieces[from]].slice(6)+'  '+from+' → '+s;
    b.onclick=()=>select(m);byId('choices').append(b);
  });
  focus=Object.keys(active.pieces).find(s=>active.pieces[s]==='k');select(null);
  if(link&&location.protocol!=='file:')history.replaceState(null,'','#'+day);
}
byId('hint').onclick=()=>{
  const move=active.choices.find(m=>m.verdict==='play');
  byId('feedback').replaceChildren();
  line('feedback','Test '+move.replies[0]+' first. After moving from '+move.move.slice(0,2)+' to '+move.move.slice(2)+', can Black still use it?');
};
byId('reveal').onclick=()=>{select(active.choices.find(m=>m.verdict==='stalemate'),true);byId('why').open=true};
byId('day').onchange=e=>loadPuzzle(e.target.value);
byId('flip').onclick=()=>{flipped=!flipped;showBoard()};
byId('start').onclick=()=>select(null);
byId('fen').onclick=()=>{const f=byId('position');f.hidden=!f.hidden;if(!f.hidden)f.select()};
byId('print').onclick=()=>window.print();
byId('today').onclick=()=>loadPuzzle(today());
for(const [id,n] of [['prev',-1],['next',1]])byId(id).onclick=()=>loadPuzzle(new Date(date+oneDay*n).toISOString().slice(0,10));
window.onhashchange=()=>loadPuzzle(location.hash.slice(1),false);
loadPuzzle(location.hash.slice(1),false);
