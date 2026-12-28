import { writeFileSync } from "node:fs";
for (const flipped of [false, true]) {
  const files = flipped ? "hgfedcba" : "abcdefgh",
    ranks = flipped ? "12345678" : "87654321";
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="520" viewBox="0 0 520 520">',
    "<title>White king c6, queen b6, Black king a8. " +
      (flipped ? "Black" : "White") +
      ' at bottom</title><rect width="520" height="520" fill="#ffffff"/>',
  ];
  function text(x, y, content, color = "#0f292e", size = 21) {
    return (
      '<text x="' +
      x +
      '" y="' +
      y +
      '" font-size="' +
      size +
      '" text-anchor="middle" fill="' +
      color +
      '" font-family="sans-serif" font-weight="bold">' +
      content +
      "</text>"
    );
  }
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const x = 40 + 58 * f,
        y = 16 + 58 * r,
        s = files[f] + ranks[r];
      svg.push(
        '<rect id="cell-' +
          s +
          '" x="' +
          x +
          '" y="' +
          y +
          '" width="58" height="58" fill="' +
          ((r + f) % 2 ? "#9fb9b4" : "#f7efe0") +
          '"/>',
      );
      const piece = { a8: "k", c6: "K", b6: "Q" }[s];
      if (piece) {
        svg.push(
          '<circle cx="' +
            (x + 29) +
            '" cy="' +
            (y + 29) +
            '" r="22" stroke-width="2" fill="' +
            (piece === "k" ? "#142929" : "#ffffff") +
            '" stroke="#142929"/>',
        );
        svg.push(
          text(
            x + 29,
            y + 37,
            piece,
            piece === "k" ? "#ffffff" : "#142929",
            26,
          ),
        );
      }
    }
    svg.push(text(20, 52 + r * 58, ranks[r]), text(69 + r * 58, 507, files[r]));
  }
  svg.push("</svg>");
  writeFileSync(
    new URL(
      "./public/" + (flipped ? "black" : "white") + ".svg",
      import.meta.url,
    ),
    svg.join("\n") + "\n",
  );
}
