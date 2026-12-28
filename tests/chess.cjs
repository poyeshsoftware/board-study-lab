const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('node:fs');
const w=new JSDOM(fs.readFileSync('escape/index.html','utf8'),{url:'https://example.org/#2026-12-28',runScripts:'outside-only'}).window;
w.eval(fs.readFileSync('escape/deck.js','utf8')+fs.readFileSync('escape/play.js','utf8')+
  '\nwindow.expose={deck,loadPuzzle,shift};');
const g=id=>w.document.getElementById(id);
assert.equal(g('board').children.length,64);
assert.equal(g('issue').textContent,'No. 001 / 2026-12-28');
let checks=0,faults=0;
for(const flip of [false,true]){
  if(flip) g('flip').click();
  const cells=Array.from(g('board').children);
  cells.forEach((cell,j)=>{
    for(const [key,dx,dy] of [['ArrowLeft',-1,0],['ArrowRight',1,0],['ArrowUp',0,-1],['ArrowDown',0,1]]){
      const x=j%8+dx,y=(j>>3)+dy;
      const expected=x<0||x>7||y<0||y>7?cell:cells[8*y+x];
      cell.focus();
      cell.dispatchEvent(new w.KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
      assert.equal(w.document.activeElement.id,expected.id);
      if(flip&&w.expose.shift(cell.id.slice(3),key,false)!==expected.id.slice(3))faults++;
      checks++;
    }
  });
}
assert.equal(checks,512);assert.equal(faults,256);
console.log({checks,orientationBlindMismatchesOnFlippedBoard:faults});
assert.equal(w.expose.deck.length,366);
let count=0;
for(const p of w.expose.deck){
  assert.equal(p.fen,g('position').value);
  assert.equal(p.choices.filter(m=>m.verdict==='stalemate').length,1);
  assert.equal(new Set(p.choices.map(m=>m.move)).size,3);
  g('hint').click();assert.match(g('feedback').textContent,/first/);
  for(const [i,m] of p.choices.entries()){
    g('choices').children[i].click();
    assert.equal(g('board').querySelectorAll('button.free').length,m.replies.length);
    assert.ok(g('status').textContent.includes(m.san));
    assert.equal(g('feedback').textContent.startsWith('Correct'),m.verdict==='stalemate');
    count++;
  }
  g('reveal').click();assert.ok(g('why').open);assert.match(g('feedback').textContent,/Solution/);
  g('start').click();assert.equal(g('board').querySelectorAll('em').length,0);
  g('next').click();
}
assert.match(g('issue').textContent,/No. 001/);
g('prev').click();assert.match(g('issue').textContent,/No. 366/);
console.log(count,'move responses and 366 puzzles checked');w.close();
