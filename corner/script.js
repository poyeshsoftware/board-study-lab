"use strict";
const files = "abcdefgh";
const exits = ["a7", "b7", "b8"];
const squares = [..."87654321"].flatMap((r) => [...files].map((f) => f + r));
function coord(s) {
  return [files.indexOf(s[0]), Number(s[1])];
}
function explain(queen, square) {
  const [x, y] = coord(square),
    [qx, qy] = coord(queen);
  const threats = [];
  if (Math.max(Math.abs(x - 2), Math.abs(y - 6)) === 1)
    threats.push("the king on c6");
  const captured = queen === square;
  const dx = x - qx,
    dy = y - qy;
  let blocked = false;
  if (!captured && (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy))) {
    // Inspect only the pieces still on the board after a hypothetical move.
    for (let i = 1; i < Math.max(Math.abs(dx), Math.abs(dy)); i++) {
      if (qx + i * Math.sign(dx) === 2 && qy + i * Math.sign(dy) === 6)
        blocked = true;
    }
    if (!blocked) threats.push("the queen on " + queen);
  }
  const safe = threats.length === 0;
  const line = blocked ? " The white king blocks the queen’s line." : "";
  const why = safe ? line : " Attacked by " + threats.join(" and ") + ".";
  if (square === "a8")
    return {
      safe,
      text: (safe ? "a8 is safe." : "Black is in check on a8.") + why,
    };
  const move = "K" + (captured ? "x" : "") + square;
  return {
    safe,
    move,
    text:
      move +
      (safe ? " is legal." : " is illegal.") +
      (captured ? " Remove the queen first." : "") +
      why,
  };
}
function outcome(q) {
  const checked = !explain(q, "a8").safe;
  const replies = exits
    .map((s) => explain(q, s))
    .filter((p) => p.safe)
    .map((p) => p.move);
  return {
    checked,
    replies,
    answer: replies.length
      ? "Legal reply"
      : checked
        ? "Checkmate"
        : "Stalemate",
  };
}
if (typeof document !== "undefined") {
  const by = (id) => document.getElementById(id);
  const queen = by("queen");
  for (const s of squares)
    if (!["a8", "c6"].includes(s)) queen.add(new Option(s, s));
  function press(id, button) {
    for (const node of by(id).querySelectorAll("button"))
      node.setAttribute("aria-pressed", String(node === button));
  }
  function draw(mark) {
    const q = queen.value;
    const pieces = { a8: "♚", c6: "♚", [q]: "♛" };
    by("board").replaceChildren(
      ...squares.map((s, i) => {
        const cell = document.createElement("div");
        cell.className =
          "cell" +
          ((i + (i >> 3)) % 2 ? " dark" : "") +
          (mark === s ? " selected" : "") +
          (s === "c6" || s === q ? " whitepiece" : "");
        cell.textContent = pieces[s] || "";
        if (("abc".includes(s[0]) && +s[1] >= 6) || s === q) {
          const label = document.createElement("span");
          label.textContent = s;
          cell.appendChild(label);
        }
        return cell;
      }),
    );
    by("caption").textContent =
      "Black king a8. White king c6, queen " +
      q +
      ". All other squares are empty." +
      (mark ? " Inspecting " + mark + "." : "");
  }
  function setup(q) {
    queen.value = q;
    press("setups", by("setups").querySelector('[data-q="' + q + '"]'));
    press("choices", null);
    press("guess", null);
    by("reason").textContent = "Select a square for its explanation.";
    by("result").textContent = "Choose a verdict to check your reasoning.";
    draw();
  }
  for (const s of ["a8", ...exits]) {
    const btn = document.createElement("button");
    btn.textContent = s;
    btn.onclick = () => {
      press("choices", btn);
      draw(s);
      by("reason").textContent = explain(queen.value, s).text;
    };
    by("choices").appendChild(btn);
  }
  for (const b of by("guess").children)
    b.onclick = () => {
      press("guess", b);
      const verdict = outcome(queen.value);
      by("result").textContent =
        (b.textContent === verdict.answer
          ? "Correct. "
          : "Try another explanation. ") +
        (verdict.checked ? "Black is in check. " : "Black is out of check. ") +
        (verdict.replies.length
          ? "Legal moves include " + verdict.replies.join(", ") + "."
          : "No legal move remains. " + verdict.answer + ".");
    };
  for (const b of by("setups").children) b.onclick = () => setup(b.dataset.q);
  by("clear").onclick = () => setup(queen.value);
  queen.onchange = () => setup(queen.value);
  setup("b6");
}
