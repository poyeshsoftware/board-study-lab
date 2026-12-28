const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path"),
  vm = require("node:vm");
const solve = require("../hit/turn.js");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const deck = vm.runInNewContext(read("hit/pack.js") + "deck");
assert.equal(new Set(deck.map((r) => r[0])).size, 366);
const m = new Map(deck.map((x) => [x.slice(0, 6).join(","), x[6].join(" ")]));
const records = read("turns/turns.csv").trimEnd().split(/\r?\n/).slice(1);
assert.equal(records.length, 43200);
for (const row of records) {
  const [id, w, v, c, t, a, b, reach, legal, used, count, why] = row.split(",");
  const r = solve([+w, +v], c.split(" ").map(Number), +t, +a, +b);
  assert.deepEqual(
    [+r.reachable, +r.hit, r.max, r.reason],
    [+reach, +legal, +used, why],
    row,
  );
  assert.equal(
    r.witness.some((s) => s[2] === +t),
    r.hit,
    row,
  );
  const key = [id, w, v, t, a, b].join(",");
  if (m.has(key)) {
    assert.equal(m.get(key), c);
    m.delete(key);
  }
}
assert.equal(m.size, 0);
assert.equal(
  solve([8, 12], [5, 11, 14, 15, 16, 20, 22], 6, 1, 2).reason,
  "maximum",
);
assert.equal(
  solve([7, 16], [6, 11, 14, 15, 17, 20, 24], 5, 2, 5).reason,
  "higher",
);
assert.equal(solve([1, 1], [], 10, 6, 6).max, 2);
assert.equal(solve([9, 11], [8, 10], 3, 1, 1).max, 0);
console.log("43,200 decisions, 366 layouts and boundary cases passed");
if (process.argv.includes("--dom")) {
  const { JSDOM } = require("jsdom");
  const dom = new JSDOM(read("hit/index.html"), {
    runScripts: "outside-only",
    url: "https://example.org/hit/#2026-12-28",
  });
  const ctx = dom.getInternalVMContext(),
    el = (id) => dom.window.document.getElementById(id);
  for (const js of ["turn", "pack", "app"])
    vm.runInContext(read("hit/" + js + ".js"), ctx);
  try {
    for (const [t, n] of [
      ["2026-12-27", 366],
      ["2026-12-28", 1],
      ["2027-12-28", 366],
      ["2027-12-29", 1],
    ]) {
      dom.window.load(t);
      assert.equal(el("stamp").textContent, t + " · " + n + "/366");
      assert.equal(el("board").children.length, 24);
      assert(el("compare").hidden);
      el("hint").click();
      assert.match(el("feedback").textContent, /moves/);
      el(vm.runInContext("active.hit", ctx) ? "yes" : "no").click();
      assert.match(el("feedback").textContent, /^Correct/);
      assert.equal(el("grid").querySelectorAll("button").length, 36);
      el("grid").querySelector("button").click();
      assert.match(el("answer").textContent, /^1 and 1/);
    }
    dom.window.load("1900-01-01");
    assert(el("back").disabled);
    dom.window.load("2099-12-31");
    assert(el("forward").disabled);
    console.log(
      "DOM: daily cycle, hint, answers, comparison and bounds passed",
    );
  } finally {
    dom.window.close();
  }
}
