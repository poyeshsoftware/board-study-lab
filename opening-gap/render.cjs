// MIT · Poyesh Software. Run with Node 24, see README.md.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const {chart}=require('@rawgraphs/rawgraphs-core');
const {barchartstacked}=require('@rawgraphs/rawgraphs-charts');
const doc=new JSDOM('<!doctype html><body></body>').window.document;
const [header,...lines]=fs.readFileSync('openings.csv','utf8').trim().split(/\r?\n/);
assert.equal(header,'rating_band,first_moves,white_wins,draws,black_wins');
const bands=new Map();
// The supplied source has five unquoted fields with no commas in names.
// Refuse a schema change rather than silently dropping a column.
for (const line of lines) {
  const values=line.split(',');
  assert.equal(values.length,5);
  const [band,pair,...counts]=values;
  assert(counts.every(n=>/^\d+$/.test(n)));
  if (!bands.has(band)) bands.set(band,new Map());
  const totals=bands.get(band);
  assert(!totals.has(pair));
  totals.set(pair,counts.reduce((s,n)=>s+Number(n),0));
}
assert.equal(bands.size,8);
const data=[];
for (const [Band,rows] of bands){
  assert.equal(rows.size,10);
  assert.deepEqual([...rows.keys()],[...bands.values().next().value.keys()]);
  const Listed=[...rows.values()].reduce((s,n)=>s+n,0);
  assert(Listed<=1500);
  data.push({Band,Listed,Other:1500-Listed});
}
const mapping={stacks:{value:'Band',dataType:{type:'string'}},bars:{value:['Listed','Other'],config:{aggregation:['sum','sum']}},series:{}};
const dataTypes={Band:{type:'string'},Listed:{type:'number'},Other:{type:'number'}};
const g=chart(barchartstacked,{data,mapping,dataTypes,visualOptions:{width:950,height:375,marginTop:8,marginBottom:52,marginLeft:70,marginRight:24,SortXAxisBy:'Original',showLegend:false,showSeriesLabels:false}});
const mapped=g.mapData();
assert.equal(mapped.length,16);
assert.equal(mapped.reduce((s,r)=>s+r.size,0),12000);
// The generator provides all bar geometry, scales and axes. Finish for standalone SVG.
const svg=g.renderToString(doc,mapped)
 .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 950 375" font-family="sans-serif" ')
 .replace('rgb(158, 1, 66)', '#185567').replace('rgb(94, 79, 162)', '#f9b760');
// RAWGraphs places an axis title inside the last column. Put it in the caption instead.
// Add the counts inside the upper segments so small differences can be read precisely.
const {document:out}=new JSDOM(svg,{contentType:'image/svg+xml'}).window;
for(const t of out.querySelectorAll('text')) if(t.textContent==='Band') t.remove();
out.querySelectorAll('#Other rect').forEach((el,i)=>{
  const value=key=>Number(el.getAttribute(key));
  const tag=out.createElementNS('http://www.w3.org/2000/svg','text');
  tag.setAttribute('x',value('x')+value('width')/2);
  tag.setAttribute('y',value('y')+value('height')/2+5);
  tag.setAttribute('text-anchor','middle');
  tag.setAttribute('fill','#162e3e');
  tag.setAttribute('font-weight','bold');
  tag.textContent=data[i].Other;
  el.parentNode.appendChild(tag);
});
fs.writeFileSync('chart.svg',out.documentElement.outerHTML);
fs.writeFileSync('counts.csv','Band,Listed,Other\n'+data.map(x=>Object.values(x).join(',')).join('\n')+'\n');
console.log(data);
