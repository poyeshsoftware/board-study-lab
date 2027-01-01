// Run from anywhere with Node 18 or later. Uses a separately implemented move generator.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const solve = require("../hit/turn.js");
const load = (name) =>
  JSON.parse(
    fs.readFileSync(path.join(__dirname, "v1", name + ".json"), "utf8"),
  );
const flat = (line) => line.map(({ start, die, end }) => [start, die, end]);
// Ties can have more than one witness. Test membership, not search order.
// Replay a rejected line and check that no unused die can extend it.
function verifyRejected(board, r) {
  const [a, b] = r.dice,
    dice = a === b ? [a, a, a, a] : [a, b],
    state = board.white.slice();
  function possible(start, die) {
    const end = start - die;
    if (board.closed.includes(end)) return false;
    return (
      end > 0 ||
      (Math.max(...state) <= 6 && (end === 0 || start === Math.max(...state)))
    );
  }
  for (const { start, die, end } of r.rejectedHit) {
    assert(state.includes(start) && dice.includes(die));
    assert(possible(start, die));
    assert.equal(end, Math.max(0, start - die));
    dice.splice(dice.indexOf(die), 1);
    state.splice(state.indexOf(start), 1);
    if (end) state.push(end);
  }
  assert(!dice.some((d) => state.some((p) => possible(p, d))));
  assert(r.rejectedHit.some((s) => s.end === board.blot));
  if (r.reason === "maximum") assert(r.rejectedHit.length < r.usable);
  else {
    assert.equal(r.reason, "higher");
    assert.equal(r.usable, 1);
    assert.equal(r.rejectedHit.length, 1);
    assert(r.play[0].die > r.rejectedHit[0].die);
  }
}
const catalog = load("catalog");
const totals = { allowed: 0, unreachable: 0, maximum: 0, higher: 0 };
let passes = 0,
  mismatches = 0;
assert.equal(catalog.layouts.length, 1200);
assert.equal(
  fs
    .readdirSync(path.join(__dirname, "v1", "layouts"))
    .filter((s) => s.endsWith(".json")).length,
  1200,
);
for (const [k, item] of catalog.layouts.entries()) {
  const { board: b, rolls } = load("layouts/" + (k + 1));
  assert.equal(b.id, k + 1);
  assert.equal(item.id, b.id);
  assert.equal(rolls.length, 36);
  assert.equal(new Set([...b.white, ...b.closed, b.blot]).size, 10);
  let stats = { allowed: 0, unreachable: 0, maximum: 0, higher: 0 };
  for (const [j, r] of rolls.entries()) {
    const [a, d] = r.dice;
    assert.equal(j, (a - 1) * 6 + d - 1);
    const ref = solve(b.white, b.closed, b.blot, a, d);
    assert.deepEqual(
      [r.usable, r.legalPaths, r.canHit, r.reachable, r.reason],
      [ref.max, ref.legal.length, ref.hit, ref.reachable, ref.reason],
    );
    const play = JSON.stringify(flat(r.play));
    assert(ref.legal.some((p) => JSON.stringify(p) === play));
    assert.equal(
      r.play.some((s) => s.end === b.blot),
      r.canHit,
    );
    if (r.rejectedHit.length) verifyRejected(b, r);
    assert.equal(r.rejectedHit.length > 0, r.reachable && !r.canHit);
    assert.equal(rolls[(d - 1) * 6 + a - 1].reason, r.reason);
    if (!r.usable) passes++;
    totals[r.reason]++;
    stats[r.reason]++;
  }
  assert.deepEqual(
    [item.hits, item.maximum, item.higher],
    [stats.allowed, stats.maximum, stats.higher],
  );
  if (item.maximum + item.higher) mismatches++;
}
assert.deepEqual(totals, catalog.counts);
assert.equal(mismatches, 301);
for (const label of Object.keys(totals)) {
  const batch = load("examples/" + label);
  assert.equal(batch.reason, label);
  assert.equal(batch.examples.length, 12);
  assert.equal(new Set(batch.examples.map((e) => e.board.id)).size, 12);
  for (const { board, roll } of batch.examples) {
    const ref = load("layouts/" + board.id);
    assert.deepEqual(board, ref.board);
    const [a, b] = roll.dice;
    assert.equal(roll.reason, label);
    assert.deepEqual(roll, ref.rolls[(a - 1) * 6 + b - 1]);
  }
}
console.log("43,200 rolls and 48 examples verified", {
  totals,
  passes,
  mismatches,
});
