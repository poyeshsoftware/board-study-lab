"use strict";
const pick = id => document.getElementById(id);
const levels = [
  ["Keep the longest paths", "Board 2 · Keep every path that uses as many steps as possible. Try the starter rule first. The first × shows where it fails. Ignore hits and tie-breaking for now.",
    "Compare the number of steps in a path to the number another path can achieve. On a forced pass both numbers are zero.", 1],
  ["Keep only the hits", "Two boards · Keep a path only if it uses as many steps as possible AND lands on the lone black checker. Still ignore the higher-die rule.",
    "Keep your length comparison. Add a second comparison to require a hit.", 2],
  ["Break a one-step tie", "24 boards · Keep the longest hitting paths only if they use the maximum number of steps across all paths. If only one die can be used, it must be the larger playable die. More than one step? Skip the first-die check.",
    "Join two ways to pass the last test with OR. Either the path is not a single step or it starts with the largest playable die. Put this pair in parentheses.", 24]
];
const nav = [...document.querySelectorAll("nav button")];
let stage = 1, results = [], misses = [], selected = 0;
const solved = new Set(), saved = {};
const starter = ["used > 0","used = best","used = best AND hit = 1"];
const text = (id, value) => pick(id).textContent = value;
const make = (tag, content) => {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
};
const pathName = path => path.map(([p,d,q]) => p+" → "+(q || "off")+" ("+d+")").join(" · ") || "Pass";
function card(index) {
  selected = index;
  const {board,roll,rows,error} = results[index];
  pick("board").value = Math.floor(index / 36);
  text("setup","White on "+board.white.join(" and ")+". Blot on "+board.blot+". Closed points: "+board.closed.join(", ")+".");
  const grid = pick("grid");
  if (grid.childElementCount === 0) {
    for (let a=0;a<=6;a++) for (let b=0;b<=6;b++) {
      if (!a || !b) {
        const axis = make("span", a || b || "↘");
        axis.setAttribute("aria-hidden","true");
        grid.append(axis);
      } else {
        const btn = make("button","");
        btn.onclick = () => card(Math.floor(selected / 36) * 36 + (a-1)*6 + b-1);
        grid.append(btn);
      }
    }
  }
  [...grid.querySelectorAll("button")].forEach((btn,offset) => {
    const n = Math.floor(index / 36)*36 + offset, item = results[n];
    btn.textContent = item.error ? "×" : "✓";
    btn.classList.toggle("bad", !!item.error);
    btn.setAttribute("aria-pressed", String(n === index));
    btn.setAttribute("aria-label",item.roll[0]+" and "+item.roll[1]+(item.error?", failed":", passed"));
  });
  const box = pick("case");
  box.replaceChildren();
  text("roll","Roll "+roll[0]+" and "+roll[1]+" · "+rows.length+(rows.length===1?" path":" paths"));
  const row = error || rows.find(x => x.kept) || rows[0];
  const lead = error ? (row.kept?"Kept by mistake":"Discarded by mistake") :
    (row.kept?"Correctly kept":"Correctly discarded");
  box.append(make("strong",lead),make("p",pathName(row.path)),
    make("p",Object.entries(row.data).map(([k,v])=>k+"="+v).join(" · ")));
  if (error) {
    const d = row.data;
    const message = d.used < d.best ? "A longer path exists: "+pathName(rows.find(x => x.data.used === d.best).path)+"." :
      stage > 1 && !d.hit ? "This path misses the blot." :
      stage === 3 && d.used === 1 && d.first < d.top ? "A higher die is playable: "+pathName(rows.find(x => x.data.first === d.top).path)+"." :
      "This path satisfies every condition for this round.";
    box.append(make("p",message));
  }
  const other = make("details","");
  other.append(make("summary","Compare all paths on this roll"));
  for (const x of rows) {
    other.append(make("p",pathName(x.path)+" — expected "+(x.expected?"keep":"drop")+", got "+(x.kept?"keep":"drop")));
  }
  box.append(other);
  pick("miss").hidden = !misses.length;
  text("counter",error ? "Failure "+(misses.indexOf(index)+1)+" of "+misses.length : "");
}
function invalidate() {
  pick("advance").hidden = pick("panel").hidden = true;
  text("status","Rule changed. Run tests to check it.");
}
function run() {
  const subset = boards.slice(0,levels[stage-1][3]);
  let rule;
  try { rule = compileFilter(pick("code").value); }
  catch(e) { invalidate(); text("status",e.message); return; }
  results = grade(subset,stage,rule);
  misses = [];
  results.forEach((v,i)=>{ if (v.error) misses.push(i); });
  pick("panel").hidden = false;
  pick("board").replaceChildren(...subset.map((b,i)=>new Option("Board "+b.id,i)));
  const count = (results.length-misses.length)+" / "+results.length+" rolls passed. ";
  if (!misses.length) solved.add(stage);
  pick("advance").hidden = !!misses.length || solved.size===3;
  const next = [1,2,3].find(n => !solved.has(n));
  if (next) text("advance","Go to round "+next+" →");
  text("status",count+(misses.length?"Inspect a × to debug.":solved.size===3?"All three rounds solved.":"Round solved."));
  card(misses.length ? misses[0] : 0);
}
function choose(n) {
  if (pick("code").value) saved[stage] = pick("code").value;
  stage = n;
  nav.forEach((btn,i)=>{
    if (i===n-1) btn.setAttribute("aria-current","step");
    else btn.removeAttribute("aria-current");
  });
  const [goal,brief,hint] = levels[n-1];
  text("goal",goal);
  text("brief",brief);
  text("hintText",hint);
  pick("hint").open = false;
  pick("code").value = saved[n] ?? starter[n-1];
  run();
}
nav.forEach((btn,i)=>btn.onclick = ()=>choose(i+1));
pick("code").oninput = invalidate;
pick("code").onkeydown = e=>{
  if ((e.ctrlKey || e.metaKey) && e.key==="Enter") { e.preventDefault();evaluateRule(); }
};
function evaluateRule() {
  run();
  if (window.matchMedia("(max-width: 820px)").matches)
    pick("status").scrollIntoView({block:"start"});
}
pick("run").onclick = evaluateRule;
pick("reset").onclick = ()=>{ pick("code").value=starter[stage-1];run();pick("code").focus(); };
pick("advance").onclick = ()=>{ choose([1,2,3].find(n=>!solved.has(n)));pick("code").focus(); };
pick("board").onchange = e=>card(Number(e.target.value)*36 + selected%36);
pick("miss").onclick = ()=>card(misses.find(i=>i>selected)??misses[0]);
choose(1);
