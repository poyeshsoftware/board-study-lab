export type Label = {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  turned: boolean;
};
export type Board = {
  x: number;
  y: number;
  width: number;
  height: number;
  clips: boolean;
  labels: Label[];
};
export type Advice = { headline: string; notes: string[]; colors?: string[] };

function valid(box: Omit<Label, "text" | "turned">) {
  return (
    [box.x, box.y, box.width, box.height].every(Number.isFinite) &&
    box.width > 0 &&
    box.height > 0
  );
}

export function inspect(board: Board, flipped: boolean): Advice {
  if (!valid(board)) throw new Error("Check board dimensions manually.");
  const notes: string[] = [];
  const files: Label[] = [],
    ranks: Label[] = [];
  for (const raw of board.labels) {
    const text = raw.text.trim().toLowerCase();
    if (!/^[a-h1-8]$/.test(text)) continue;
    if (!valid(raw)) throw new Error("Check label dimensions manually.");
    if (raw.turned)
      notes.push(text + " is rotated or mirrored. Check readability.");
    if (
      raw.x < board.x ||
      raw.y < board.y ||
      raw.x + raw.width > board.x + board.width ||
      raw.y + raw.height > board.y + board.height
    ) {
      notes.push(
        text +
          (board.clips
            ? " crosses the clipping boundary."
            : " extends outside the frame. Clipping is off."),
      );
    }
    (/^[a-h]$/.test(text) ? files : ranks).push({ ...raw, text });
  }
  for (const [name, labels, expected] of [
    ["Files", files, flipped ? "hgfedcba" : "abcdefgh"],
    ["Ranks", ranks, flipped ? "12345678" : "87654321"],
  ] as const) {
    const axis = (item: Label) =>
      name === "Files" ? item.x + item.width / 2 : item.y + item.height / 2;
    labels.sort((a, b) => axis(a) - axis(b));
    const sequence = labels.map((l) => l.text).join("");
    const missing = [...expected].filter((c) => !sequence.includes(c));
    const repeated = [...expected].filter(
      (c) => sequence.indexOf(c) !== sequence.lastIndexOf(c),
    );
    if (missing.length)
      notes.push(name + " missing " + missing.join(", ") + ".");
    if (repeated.length)
      notes.push(
        name +
          " repeated " +
          repeated.join(", ") +
          ". Check only one axis strip per direction.",
      );
    if (!repeated.length && !missing.length && sequence !== expected)
      notes.push(name + " read " + sequence + ". Expected " + expected + ".");
    for (let i = 1; i < labels.length; i++) {
      const left = labels[i - 1],
        right = labels[i];
      if (
        name === "Files"
          ? left.x + left.width > right.x
          : left.y + left.height > right.y
      )
        notes.push(
          name +
            " overlap along the axis near " +
            left.text +
            " and " +
            right.text +
            ". Check spacing.",
        );
    }
  }
  return {
    headline: notes.length
      ? "Check the coordinate strips"
      : "Both strips in expected order",
    notes: [
      (flipped ? "Black" : "White") +
        " at bottom. " +
        files.length +
        " files and " +
        ranks.length +
        " ranks.",
      ...notes.slice(0, 20),
      ...(notes.length > 20
        ? ["Showing 20 of " + notes.length + " findings."]
        : []),
      "Reads one row and one column of direct text layers. Does not verify pieces, printing or accessibility.",
    ],
  };
}

export function light(hex: string) {
  if (!/^#[a-fA-F0-9]{6}$/.test(hex))
    throw new Error("Use opaque six-digit colors.");
  const linear = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
export function gray(hex: string) {
  const l = light(hex);
  const channel = Math.round(
    255 * (l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055),
  )
    .toString(16)
    .padStart(2, "0");
  return "#" + channel.repeat(3);
}
export function ratio(a: string, b: string) {
  const x = light(a) + 0.05,
    y = light(b) + 0.05;
  return Math.max(x, y) / Math.min(x, y);
}
export function suggest(bg: string) {
  return ratio("#000000", bg) > ratio("#ffffff", bg) ? "#000000" : "#ffffff";
}
export function contrast(a: string, b: string): Advice {
  const score = ratio(a, b);
  return {
    headline: score.toFixed(3) + " to 1",
    colors: [a, b, gray(a), gray(b)],
    notes: [
      (score < 4.5 ? "Below" : "Meets") +
        " the 4.5 to 1 text target. " +
        (score < 3 ? "Below" : "Meets") +
        " the 3 to 1 graphic target. Decisions use the unrounded ratio.",
      "For a mark on " +
        a +
        " try " +
        suggest(a) +
        ". On " +
        b +
        " try " +
        suggest(b) +
        ".",
      "The second strip shows equal-luminance grays. This compares two fills only. Inspect the final export for effects, overlaps and legibility.",
    ],
  };
}
