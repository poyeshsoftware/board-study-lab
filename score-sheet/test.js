'use strict';
const fs = require('node:fs');
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const audit = require('./audit.js');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const ok = read('complete.csv'), bad = read('sample.csv'), five = read('five-clean.csv');
const issues = (n, text) => audit(n,text).map(x=>x.json.issue);
test('The example is embedded in the workflow. Both copies use identical checks.',()=>{
  const workflow = JSON.parse(read('round-robin-audit.json'));
  const code = workflow.nodes.find(x=>x.type==='n8n-nodes-base.code').parameters.jsCode;
  const sample = workflow.nodes.find(x=>x.type==='n8n-nodes-base.set').parameters.assignments.assignments;
  assert.equal(sample[1].value,bad.trim());
  assert.equal(sample[0].value,4);
  assert.ok(read('audit.js').startsWith(code.replace('const { players, csv } = $input.first().json;', 'function audit(players,csv) {')));
  assert.equal(audit(4,bad)[0].json.line,6);
  assert.deepEqual(issues(4,bad),['missing result']);
});
test('Tabular dialect, numbered seats and bye rules',()=>{
  const q = ok.trim().split('\n').map(l=>'"'+l.split(',').join('","')+'"').join('\r\n');
  for(const s of [ok, '\uFEFF'+q,ok.replaceAll('\n','\r'),ok.replaceAll(',',', ')])
    assert.deepEqual(issues(4,s),['complete']);
  assert.deepEqual(issues(5,five),['complete']);
  assert.equal(audit(2,'round,white,black,result\n1,2,1,1-0')[0].json.action, '1 game and 0 byes in 1 round. Check the actual results against the score sheets.');
  assert.deepEqual(issues(2,'round,white,black,result\n1,2,1,1/2-1/2'),['complete']);
  assert.deepEqual(issues(5,read('five-errors.csv')),['scored bye','invalid result','seat used twice','repeat opponents','missing seat','missing opponents']);
  for (const [a,b,kind] of [['1,1,BYE,','1,2,BYE,','repeat bye'],['1,4,3,1/2-1/2','1,4,BYE,','multiple byes'],['1,1,BYE,','','missing bye']])assert.ok(issues(5,five.replace(a,b)).includes(kind));
});
test('Wrong format, blanks, bounds and invalid scores',()=>{
  for (const n of [0,1,33,'5',3.5])assert.deepEqual(issues(n,ok),['input']);
  for (const s of [null,'','round,white,black,result\n',ok+' '.repeat(32768),ok+'\n'.repeat(1002),ok.slice(2)])assert.deepEqual(issues(4,s),['input']);
  for (const [row, kind] of [['1,1,1,1-0','seat number'],['2,01,4,1-0','seat number'],['4,1,2,1-0','round number'],['1,1,BYE,','unexpected bye'],['1,2,3','malformed row'],['1,2,3,"q','malformed row'],['1,2,3,0.5','invalid result']])assert.equal(issues(4,ok.replace('1,4,1,1-0',row))[0],kind);
});
test('Reject unsafe cell content without echoing it to the report',()=>{
  for (const x of ['=fiction()','-fiction','@fiction','+fiction','<fiction>','fiction@example.org'])
    for(const text of [ok.replace('1-0',x),ok.replace('4',x)])assert.ok(!JSON.stringify(audit(4,text)).includes('fiction'));
});
test('All 31 field sizes using an independent rotating list',()=>{
  for(let n=2; n<=32; n++){
    const ring=Array.from({length:n},(_,i)=>i+1);
    if(n%2)ring.push(0);
    const rows=['round,white,black,result'];
    for(let r=1;r<ring.length;r++){
      for(let i=0;i<ring.length/2;i++){
        const a=ring[i],b=ring[ring.length-1-i];
        rows.push([r,a||b,a&&b?b:'BYE',a&&b?'0-1':''].join(','));
      }
      ring.splice(1,0,ring.pop());
    }
    const csv=rows.join('\n');
    assert.deepEqual(issues(n,csv),['complete']);
    assert.ok(issues(n,rows.slice(0,-1).join('\n')).includes(n===2 ? 'input' : 'missing seat'));
    assert.ok(issues(n,csv+'\n'+rows[1]).includes('seat used twice'));
  }
});
