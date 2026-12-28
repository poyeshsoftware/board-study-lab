// Coordinates decrease toward zero. Exactly two moving checkers are left.
function solve(s, closed, blot, a, b) {
  const lines = [];
  function next(state, dice, line) {
    let moved = false;
    for (const d of new Set(dice))
      for (const p of new Set(state)) {
        const q = p - d;
        if (closed.includes(q)) continue;
        if (
          q <= 0 &&
          (Math.max(...state) > 6 || (q < 0 && p < Math.max(...state)))
        )
          continue;
        const after = state.slice(),
          todo = dice.slice();
        after.splice(after.indexOf(p), 1);
        if (q > 0) after.push(q);
        todo.splice(todo.indexOf(d), 1);
        moved = true;
        next(after, todo, [...line, [p, d, Math.max(0, q)]]);
      }
    if (!moved) lines.push(line);
  }
  next(s, a === b ? [a, a, a, a] : [a, b], []);
  const max = Math.max(...lines.map((x) => x.length));
  const longest = lines.filter((x) => x.length === max);
  const higher =
    max === 1 && a !== b && longest.some((x) => x[0][1] === Math.max(a, b));
  const legal = longest.filter((x) => !higher || x[0][1] === Math.max(a, b));
  const hits = (x) => x.some((step) => step[2] === blot);
  const good = legal.find(hits),
    tempting = longest.find(hits) || lines.find(hits);
  const reason = good
    ? "allowed"
    : !tempting
      ? "unreachable"
      : longest.some(hits)
        ? "higher"
        : "maximum";
  return {
    reason,
    max,
    witness: good || legal[0],
    excluded: good ? null : tempting,
    reachable: !!tempting,
    hit: !!good,
    legal,
  };
}
if (typeof module !== "undefined") module.exports = solve;
