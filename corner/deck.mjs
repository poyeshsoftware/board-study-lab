// Produce the printable sheets from the same pure rules as the interactive lesson.
import { readFileSync, writeFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const local = (f) => new URL(f, import.meta.url);
const { outcome, explain } = runInNewContext(
  readFileSync(local("script.js"), "utf8") + "\n({outcome,explain})",
);
const deck = [
  "b6",
  "d5",
  "a7",
  "c7",
  "d8",
  "b7",
  "b8",
  "a4",
  "d7",
  "h1",
  "b1",
  "c5",
];
const label = (i) => String(i + 1).padStart(2, "0");
const words = (x, y, text, size, ink = "#132e34") =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" font-size="' +
  size +
  '" text-anchor="middle" fill="' +
  ink +
  '" font-weight="bold" font-family="sans-serif">' +
  text +
  "</text>";

function picture(q) {
  const elements = [];
  for (let row = 0; row < 8; row++) {
    for (let file = 0; file < 8; file++) {
      const s = "abcdefgh"[file] + (8 - row),
        x = 20 + file * 28,
        y = 8 + row * 28;
      elements.push(
        '<rect width="28" height="28" x="' +
          x +
          '" y="' +
          y +
          '" fill="' +
          ((row + file) % 2 ? "#b9cbc8" : "#ffffff") +
          '" stroke="#597171" stroke-width="0.7"/>',
      );
      const piece = { a8: "k", c6: "K", [q]: "Q" }[s];
      if (piece) {
        elements.push(
          '<circle cx="' +
            (x + 14) +
            '" cy="' +
            (y + 14) +
            '" r="11.5" stroke="#132e34" stroke-width="1.5" fill="' +
            (piece === "k" ? "#132e34" : "white") +
            '"/>',
        );
        elements.push(
          words(x + 14, y + 20, piece, 16, piece === "k" ? "white" : "#132e34"),
        );
      }
    }
    elements.push(
      words(9, 27 + row * 28, 8 - row, 13),
      words(34 + row * 28, 247, "abcdefgh"[row], 13),
    );
  }
  return (
    '<svg role="img" aria-label="Black king a8. White king c6, queen ' +
    q +
    '." viewBox="0 0 252 252" xmlns="http://www.w3.org/2000/svg">' +
    elements.join("") +
    "</svg>"
  );
}
const face = (q, i) =>
  "<article><div><b>Card " +
  label(i) +
  "</b><br>Black<br>to move<br><br>k &nbsp;a8<br>K &nbsp;c6<br>Q &nbsp;" +
  q +
  "</div>" +
  picture(q) +
  "</article>";
function reason(q, s) {
  const detail = explain(q, s);
  if (detail.safe) return detail.move;
  const k = detail.text.includes("king on c6"),
    queen = detail.text.includes("queen on");
  if (!k && !queen) throw new Error(q + " " + s);
  return k && queen ? "K + Q" : k ? "K" : "Q";
}
function key(q, i) {
  const result = outcome(q);
  const fields = [
    q,
    result.checked ? "Yes" : "No",
    ...["a7", "b7", "b8"].map((s) => reason(q, s)),
    result.replies.length ? result.replies.join(", ") : result.answer,
  ];
  return (
    '<tr><th scope="row">' +
    label(i) +
    "</th>" +
    fields.map((v) => "<td>" + v + "</td>").join("") +
    "</tr>"
  );
}
const front = deck.map(face);
const body =
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>The last three squares · 12 partner cards</title><style>' +
  readFileSync(local("cards.css"), "utf8") +
  '</style><main><header><p><a href="./">Interactive answers</a> · <a href="#key">Answer sheet</a></p><h1>The last three squares</h1><p>Print one-sided at actual size. Pages 1 and 2 give six cards each. Keep page 3 for checking. Cut on the dashed lines. Use the coordinates if the symbols are hard to see.</p></header>' +
  [0, 6]
    .map(
      (k) =>
        '<section aria-label="Cards ' +
        (k + 1) +
        " to " +
        (k + 6) +
        '">' +
        front.slice(k, k + 6).join("") +
        "</section>",
    )
    .join("") +
  '<section id="key"><h2>Black to move · partner key</h2><p>Shuffle the twelve cards. Take turns answering. On every card the black king (k) is on a8 and the white king (K) is on c6. Only the white queen (Q) moves between diagrams.</p><p><b>One point</b> for the correct verdict of checkmate, stalemate or at least one legal reply. <b>One extra point</b> after a correct verdict for naming every legal reply, or explaining which pieces attack each exit when there are no moves. Six turns each give a maximum of twelve points. A tie stands.</p><p>The three exit columns show an attacker or a legal move, always after removing a captured queen. K alone means the white king attacks that exit. Ka7 means the black king moves to a7. Kxa7 also captures the queen. Check describes the initial square a8.</p><div><table><thead><tr>' +
  ["Card", "Queen", "Check", "a7", "b7", "b8", "Answer"]
    .map((s) => '<th scope="col">' + s + "</th>")
    .join("") +
  "</tr></thead><tbody>" +
  deck.map(key).join("") +
  "</tbody></table></div><p><b>Compare cards 01 and 06.</b> The black king has no legal reply in either diagram. Only the queen on b7 checks the king. On 06 it would be unsafe to capture that queen because c6 protects b7.</p><p><b>Card 02.</b> Trace d5 to a8. The king on c6 blocks the diagonal. After a step to a7 or b8 Black is still safe.</p><p>Board Study Lab · Poyesh Software · CC BY 4.0 · Synthetic positions · No clock or draw history</p></section></main></html>";
writeFileSync(local("cards.html"), body + "\n");
