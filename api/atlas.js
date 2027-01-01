"use strict";
const byId = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
const set = (id, text) => {
  byId(id).textContent = text;
};
const explain = {
  maximum: "No hit. A longer play is compulsory.",
  higher: "No hit. Only one die can be used, and the higher one plays.",
  allowed: "Yes. At least one legal play hits.",
  unreachable: "No hit. Even a short path cannot reach the blot.",
};
function parameter(name, fallback, max) {
  const value = query.get(name) ?? String(fallback);
  if (!/^[1-9][0-9]{0,3}$/.test(value) || Number(value) > max)
    throw Error(
      "Choose a layout from 1 to 1,200 and dice from 1 to 6. Use whole numbers without leading zeros.",
    );
  document.forms[0].elements.namedItem(name).value = value;
  return Number(value);
}
function format(line) {
  if (!line.length) return "Pass. No die can be played.";
  return line
    .map((s) => s.start + " → " + (s.end || "off") + " (die " + s.die + ")")
    .join(", then ");
}
function renderBoard(board) {
  for (let p = 24; p >= 1; p--) {
    const square = document.createElement("div");
    const number = document.createElement("b");
    number.textContent = String(p);
    let mark = "·";
    if (board.closed.includes(p)) {
      square.className = "block";
      mark = "×2";
    } else if (board.white.includes(p)) {
      square.className = "white";
      mark = "W";
    } else if (board.blot === p) {
      square.className = "blot";
      mark = "B";
    }
    square.append(number, mark);
    byId("board").append(square);
  }
  set(
    "coords",
    "Read left to right, 24 down to 1. White (W) on " +
      board.white.join(" and ") +
      ". Black blot (B) on " +
      board.blot +
      ". Closed (×2) on " +
      board.closed.join(", ") +
      ".",
  );
}
async function inspect() {
  const id = parameter("id", 2, 1200),
    a = parameter("a", 1, 6),
    b = parameter("b", 2, 6);
  for (const link of document.querySelectorAll("nav a")) {
    if (link.search === "?id=" + id + "&a=" + a + "&b=" + b)
      link.setAttribute("aria-current", "page");
  }
  const url = "v1/layouts/" + id + ".json";
  const request = await fetch(url);
  if (!request.ok)
    throw Error(
      "The requested layout is unavailable. Try another example or check the catalog.",
    );
  const { board, rolls } = await request.json();
  const r = rolls[(a - 1) * 6 + b - 1];
  if (board.id !== id || r.dice[0] !== a || r.dice[1] !== b)
    throw Error("This resource does not match your selection.");
  set("status", explain[r.reason]);
  renderBoard(board);
  set("witness", format(r.play));
  if (r.rejectedHit.length) set("rejected", format(r.rejectedHit));
  else {
    set("other", "Why this result?");
    set(
      "rejected",
      r.canHit
        ? "The legal line visits point " +
            board.blot +
            ". Other legal lines can differ."
        : "No path lands on point " +
            board.blot +
            ", even if stopping early were allowed.",
    );
  }
  const n = rolls.filter((x) => x.canHit).length;
  set(
    "counts",
    "Layout " +
      id +
      " · " +
      n +
      " of 36 ordered rolls allow a hit. For this roll, " +
      (r.usable === 0
        ? "a forced pass counts as one empty path."
        : r.legalPaths +
          " legal " +
          (r.legalPaths === 1 ? "sequence uses " : "sequences use ") +
          r.usable +
          (r.usable === 1 ? " move." : " moves.")),
  );
  byId("raw").href = url;
  set("snippet", JSON.stringify({ board, roll: r }, null, 2));
  byId("result").hidden = false;
}
inspect().catch((e) =>
  set(
    "status",
    e instanceof TypeError
      ? "Cannot fetch the layout. Open the hosted page or serve this folder over HTTP."
      : e.message,
  ),
);
