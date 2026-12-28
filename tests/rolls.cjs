const {JSDOM}=require('jsdom');
const {strict:assert}=require('node:assert'),fs=require('node:fs');
const view=new JSDOM(fs.readFileSync('rolls/index.html','utf8'),{runScripts:'dangerously'}).window;
const g=id=>view.document.getElementById(id);
const counts=()=>view.document.querySelectorAll('.roll.hit').length;
assert.equal(counts(),17);g('pt2').click();assert.equal(counts(),16);assert.equal(g('roll9').className,'roll hit'); assert.equal(g('roll7').className,'roll cut');g('pt4').click(); assert.equal(counts(),14);assert.equal(g('roll9').className,'roll cut');assert.equal(g('roll14').className,'roll hit');g('roll14').click();assert.match(g('explain').textContent,/0 → 3 → 6 works/);g('open').click();assert.equal(counts(),17);g('example').click();assert.equal(counts(),14);console.log(g('explain').textContent);
const parsed=view.csv().trim().split('\r\n');assert.equal(parsed.length,37);assert(parsed.every(l=>l.split(',').length===7));assert.equal(parsed.filter(l=>l.includes(',reaches,')).length,14);
g('distance').value='12';g('distance').dispatchEvent(new view.Event('change'));assert.equal(g('track').children.length,13);
for(let i=1;i<=7;i++)g('pt'+i).click();assert(g('pt8').disabled);g('pt7').click();assert(!g('pt8').disabled);g('distance').value='1';g('distance').dispatchEvent(new view.Event('change'));assert.equal(counts(),11);assert.equal(g('track').children.length,2);
let states=0,cases=0; const totals=[];
for(let d=1;d<=12;d++){
 let n=0;
 for(let mask=0;mask<2**(d-1);mask++){
  const blocked=new Set();for(let x=1;x<d;x++)if(mask&(1<<(x-1)))blocked.add(x);if(blocked.size>7)continue;
  const result=view.countPaths(d,blocked);assert.equal(result.length,36);
  for (const {a,c,valid} of result) {
   let success=a===d||c===d;
   if(a===c)success=d%a===0&&d<=4*a&&[...blocked].every(x=>x%a!==0);
   else if(a+c===d&&(!blocked.has(a)||!blocked.has(c)))success=true;
   assert.equal(Boolean(valid.length),success);cases++; if(success&&mask===0)n++;
  }
  states++;
 }
 totals.push(n);
}
console.log({totals,states,cases});
console.log('Reference check, controls and CSV passed');view.close();
const base='rolls';
const more=new JSDOM(fs.readFileSync(base+'/index.html','utf8'),{runScripts:'dangerously'}).window;
const csvs=fn=>fs.readFileSync(base+'/'+fn,'utf8').trim().split(/\r?\n/).slice(1);
const [layoutCSV,rollCSV]=[csvs('layouts.csv'),csvs('rolls.csv')];
let index=0;
for(const line of layoutCSV){
const [id,d,blocked,size,dr,mu,bl,oo,tot,den]=line.split(',');
const outcomes=more.countPaths(Number(d),new Set(blocked?blocked.split(' ').map(Number):[]));
assert.equal(outcomes.filter(o=>o.valid.length).length,Number(tot));
for(const outcome of outcomes){
 const [key,d1,d2,res,cands,op]=rollCSV[index++].split(',');
 const enc=rs=>rs.map(r=>[0,...r].join('>')).join(' | ');
 assert.deepEqual([key,d1,d2,cands,op],[id,String(outcome.a),String(outcome.c),enc(outcome.routes),enc(outcome.valid)]);
 assert.equal(outcome.state,({direct:'hit',multistep:'hit',out_of_reach:'miss',blocked:'cut'})[res]);
}
}
assert.equal(index,136656);console.log(index+' browser results match the CSVs, including paths');more.close()
