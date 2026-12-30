const {test}=require("node:test");
const assert=require("node:assert/strict");
const handler=require("./handler.js").runtime.handler;
const examples=require("./cases.json");
async function run(before,after){return JSON.parse(await handler({before,after}));}
test("four synthetic notices preserve the evidence",async()=>{
 const [a,b,c,d]=await Promise.all(examples.map(x=>run(x.before,x.after)));
 assert.deepEqual(a.changes[0].a,[[4,"Clock: 10+0"],[5,"Entry: All members"],[6,"Tie-break: Buchholz"]]);
 assert.deepEqual(a.changes[0].b,[[4,"Clock: 10+5"],[5,"Entry: Members aged 16+"]]);
 assert.deepEqual(b.repeatedLabels.b,[["check-in",[5,6]]]);
 assert.equal(b.unchanged,4);
 assert.equal(c.changes.length,2);
 assert.equal(c.unchanged,2);
 assert.deepEqual(d.changes,[]);
});
test("physical numbering, blank lines, exact text and line endings",async()=>{
 assert.deepEqual((await run("a\r\n\r\nb\r\n","a\n\nb")).changes,[]);
 assert.deepEqual((await run("a\n\nb","a\nb ")).changes,[{a:[[2,""],[3,"b"]],b:[[2,"b "]]}]);
 assert.equal((await run("a\n\n","a\n")).unchanged,1);
 assert.deepEqual((await run("A\nA\nB","A\nB")).changes,[{a:[[2,"A"]],b:[]}]);
});
test("no interpretation of markup, stand-alone times or prototype keys",async()=>{
 const r=await run("18:00\n18:30","constructor: 1\nConstructor: 2\n<img> <script>");
 assert.deepEqual(r.repeatedLabels,{a:[],b:[["constructor",[1,2]]]});
 assert.equal(r.changes[0].b[2][1],"<img> <script>");
});
test("bounds and incomplete pairs",async()=>{
 for(const bad of [null,1,"", " \t","\u202eX","a\u0000","x".repeat(3001),"a\n".repeat(61)]) {
  assert.ok((await run(bad,"b")).error);
  assert.ok((await run("a",bad)).error);
 }
 assert.equal((await run("a\n".repeat(60),"b".repeat(3000))).changes[0].a.length,60);
 assert.ok(JSON.parse(await handler()).error);
});
test("every documented call executes",async()=>{
 for(const e of require("./plugin.json").examples) assert.equal(JSON.parse(await handler(JSON.parse(e.call))).changes.length,1);
});
