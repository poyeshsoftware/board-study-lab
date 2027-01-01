"use strict";
// A tiny predicate grammar. Never execute arbitrary JavaScript from the editor.
function compileFilter(source) {
  if (source.length > 200) throw Error("Keep the expression under 201 characters.");
  const tokens = source.toLowerCase().match(/!=|<=|>=|==|[a-z]+|\d+|\S/g) || [];
  const columns = ["used", "best", "hit", "first", "top", "high"];
  let i = 0;
  function take(t) {
    if (tokens[i] !== t) return false;
    i++;
    return true;
  }
  function value() {
    const s = tokens[i++];
    if (columns.includes(s)) return row => row[s];
    if (/^[0-6]$/.test(s)) return () => Number(s);
    throw Error("Expected a column or a digit from 0 to 6 at token " + i + ".");
  }
  function atom() {
    if (take("(")) {
      const expression = either();
      if (!take(")")) throw Error("Close the parenthesis before token " + (i + 1) + ".");
      return expression;
    }
    const a = value(), op = tokens[i++];
    const compare = {
      "=": (x,y) => x === y, "==": (x,y) => x === y, "!=": (x,y) => x !== y,
      "<": (x,y) => x < y, ">": (x,y) => x > y,
      "<=": (x,y) => x <= y, ">=": (x,y) => x >= y
    };
    if (!Object.hasOwn(compare,op)) throw Error("Add a comparison such as = or > at token " + i + ".");
    const b = value();
    return row => compare[op](a(row),b(row));
  }
  function both() {
    let f = atom();
    while (take("and")) {
      const left = f, right = atom();
      f = row => left(row) && right(row);
    }
    return f;
  }
  function either() {
    let f = both();
    while (take("or")) {
      const left = f, right = both();
      f = row => left(row) || right(row);
    }
    return f;
  }
  const result = either();
  if (i !== tokens.length) throw Error("Expected AND or OR before token " + (i + 1) + ".");
  return result;
}

function traces(board,roll,stage) {
  const [a,b,paths] = roll;
  const best = Math.max(...paths.map(p => p.length));
  const top = Math.max(...paths.map(p => p[0]?.[1] || 0));
  const sum = p => p.reduce((n, step) => n + step[1],0);
  const target = Math.max(...paths.filter(p => p.length === best).map(sum));
  return paths.map(path => {
    const hit = Number(path.some(step => step[2] === board.blot));
    const data = {used:path.length,best,hit,first:path[0]?.[1] || 0,top,high:Math.max(a,b)};
    // Score longest paths first, breaking ties by spent pips. For a fixed
    // roll the latter can only matter when exactly one die can be used.
    const expected = path.length === best && (stage === 1 || hit === 1)
                     && (stage < 3 || sum(path) === target);
    return {path,data,expected};
  });
}
function grade(boards,stage,rule) {
  const results = [];
  for (const board of boards) {
    for (const roll of board.rolls) {
      const rows = traces(board,roll,stage);
      for (const row of rows) row.kept = rule(row.data);
      const error = rows.find(row => row.kept !== row.expected);
      results.push({board,roll,rows,error});
    }
  }
  return results;
}
if (typeof module !== "undefined") module.exports = {compileFilter,traces,grade};
