const el = (id) => document.getElementById(id),
  day = 86400000,
  start = Date.UTC(2026, 11, 28),
  iso = (t) => new Date(t).toISOString().slice(0, 10);
let active, index, ms, rows;
function notation(turn) {
  return turn.length
    ? turn
        .map(([p, d, q]) => p + " → " + (q || "off") + " (" + d + ")")
        .join(", ")
    : "pass";
}
function explain(r) {
  return (
    {
      allowed: "A complete hitting turn exists.",
      unreachable:
        "No legal landing sequence reaches the blot, even before requiring maximum dice use.",
      maximum:
        "The tempting hit plays too few dice. Another turn uses " + r.max + ".",
      higher: "Only one die can be used. The larger one takes priority.",
    }[r.reason] +
    (r.excluded ? " Excluded line — " + notation(r.excluded) + "." : "") +
    " Legal line — " +
    notation(r.witness) +
    "."
  );
}
function load(s) {
  const t = Date.parse(s + "T00:00:00Z");
  ms =
    Number.isFinite(t) &&
    s >= el("date").min &&
    s <= el("date").max &&
    iso(t) === s
      ? t
      : Date.parse(iso(Date.now()) + "T00:00:00Z");
  index = ((((ms - start) / day) % 366) + 366) % 366;
  const [num, w, v, blot, a, b, closed] = deck[index];
  el("date").value = iso(ms);
  el("stamp").textContent = iso(ms) + " · " + (index + 1) + "/366";
  el("roll").textContent = "Roll " + a + " and " + b;
  el("desc").textContent =
    "White on " +
    w +
    " and " +
    v +
    ". Black’s blot on " +
    blot +
    ". Closed points: " +
    closed.join(", ") +
    ".";
  el("board").replaceChildren();
  for (let i = 24; i >= 1; i--) {
    const cell = document.createElement("div");
    cell.textContent = i;
    const white = i === w || i === v;
    if (white || i === blot || closed.includes(i)) {
      const token = document.createElement("b");
      token.textContent = white ? "W" : i === blot ? "1" : "2";
      token.className = white ? "white" : i === blot ? "target" : "";
      cell.append(token);
    }
    el("board").append(cell);
  }
  rows = [];
  for (let x = 1; x <= 6; x++)
    for (let y = 1; y <= 6; y++)
      rows.push({ x, y, ...solve([w, v], closed, blot, x, y) });
  active = rows[(a - 1) * 6 + b - 1];
  el("feedback").textContent = "";
  el("hint").hidden = false;
  el("compare").hidden = true;
  for (const id of ["yes", "no"]) el(id).setAttribute("aria-pressed", "false");
  el("back").disabled = iso(ms) === el("date").min;
  el("forward").disabled = iso(ms) === el("date").max;
}
function choose(r) {
  for (const [i, b] of [...el("grid").querySelectorAll("button")].entries())
    b.setAttribute("aria-pressed", String(rows[i] === r));
  el("answer").textContent = r.x + " and " + r.y + " — " + explain(r);
}
function reveal(yes) {
  el("yes").setAttribute("aria-pressed", String(yes));
  el("no").setAttribute("aria-pressed", String(!yes));
  el("feedback").textContent =
    (yes === active.hit ? "Correct. " : "Look again. ") + explain(active);
  el("hint").hidden = true;
  el("compare").hidden = false;
  const g = el("grid");
  g.replaceChildren();
  function label(s) {
    const e = document.createElement("b");
    e.textContent = s;
    g.append(e);
  }
  label("");
  for (let i = 1; i <= 6; i++) label(i);
  for (const r of rows) {
    if (r.y === 1) label(r.x);
    const b = document.createElement("button");
    b.className = r.hit ? "allowed" : r.reachable ? "lost" : "miss";
    b.textContent = r.hit ? "✓" : r.reachable ? "×" : "–";
    b.setAttribute("aria-label", r.x + " and " + r.y + ", " + r.reason);
    b.onclick = () => choose(r);
    g.append(b);
  }
  const good = rows.filter((q) => q.hit).length,
    bad = rows.filter((q) => q.reachable && !q.hit).length;
  el("stats").textContent =
    "Legal hits: " +
    good +
    " of 36 ordered rolls. Reachable but excluded: " +
    bad +
    " of 36.";
  choose(active);
}
el("hint").onclick = () => {
  el("feedback").textContent =
    "A full turn here uses " +
    active.max +
    (active.max === 1 ? " move." : " moves.") +
    " Write down the position after each die before deciding.";
};
el("yes").onclick = () => reveal(true);
el("no").onclick = () => reveal(false);
function go(s) {
  if (location.hash === "#" + s) load(s);
  else location.hash = s;
}
el("back").onclick = () => go(iso(ms - day));
el("forward").onclick = () => go(iso(ms + day));
el("today").onclick = () => {
  if (location.hash) location.hash = "";
  else load("");
};
el("date").onchange = (e) => {
  if (e.target.value && e.target.validity.valid) go(e.target.value);
};
el("print").onclick = () => print();
el("csv").onclick = () => {
  const csv =
    "layout,die_a,die_b,hits,reason,line\r\n" +
    rows
      .map((r) =>
        [
          deck[index][0],
          r.x,
          r.y,
          +r.hit,
          r.reason,
          '"' + notation(r.witness) + '"',
        ].join(","),
      )
      .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "rolls-" + iso(ms) + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
onhashchange = () => load(location.hash.slice(1));
load(location.hash.slice(1));
setInterval(() => {
  if (!location.hash && iso(Date.now()) !== iso(ms)) load("");
}, 30000);
