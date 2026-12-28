import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { ratio, contrast, gray, inspect, suggest } from "../src/check.ts";
const board = (across = "abcdefgh", down = "87654321") => ({
  x: -10,
  y: 15,
  width: 100,
  height: 100,
  clips: true,
  labels: [across, down].flatMap((seq, axis) =>
    Array.from(seq, (text, i) => ({
      text,
      x: axis ? -9 : i * 10,
      y: axis ? i * 10 + 16 : 101,
      width: 8,
      height: 8,
      turned: false,
    })),
  ),
});
const result = (b) => inspect(b, false).notes.join(" ");
test("Mixed case and reversed layer order", () => {
  const b = board("ABCdefgh");
  b.labels.reverse();
  assert.match(inspect(b, false).headline, /expected/);
});
test("Black orientation checks both axes", () => {
  const b = board("hgfedcba", "12345678");
  assert.match(inspect(b, true).headline, /expected/);
  assert.match(result(b), /Expected abcdefgh/);
  assert.match(result(b), /Expected 87654321/);
});
test("Swaps, missing and repeated labels", () => {
  assert.match(result(board("abdcefgh")), /read abdcefgh/);
  const notes = result(board("aacdefgh", "87644321"));
  assert.match(notes, /missing b/);
  assert.match(notes, /repeated a/);
  assert.match(notes, /missing 5/);
  assert.match(notes, /repeated 4/);
});
test("Flags clipped, overlapping and rotated labels", () => {
  const b = board();
  b.labels[0].x = -11;
  b.labels[1].turned = true;
  b.labels[2].x -= 3;
  assert.match(result(b), /clipping/);
  assert.match(result(b), /overlap/);
  assert.match(result(b), /rotated/);
  b.clips = false;
  assert.match(result(b), /Clipping is off/);
});
test("Ignore non-axis text, reject dimensionless frames", () => {
  const b = board();
  b.labels.push({ ...b.labels[0], text: "Lesson A" });
  assert.deepEqual(inspect(b, false), inspect(board(), false));
  b.width = NaN;
  assert.throws(() => inspect(b, false), /dimensions/);
});
test("Color references are exact at extremes", () => {
  assert.equal(ratio("#ffffff", "#000000"), 21);
  assert.equal(ratio("#ffffff", "#ffffff"), 1);
  assert.equal(ratio("#ff0000", "#000000"), 5.252);
  assert.throws(() => ratio("#000", "#ffffff"), /opaque/);
  for (let i = 0; i < 256; i++) {
    const c = "#" + i.toString(16).padStart(2, "0").repeat(3);
    assert.equal(gray(c), c);
    assert.ok(ratio(suggest(c), c) >= 4.5);
  }
});
test("Targets use unrounded ratio", () => {
  assert.match(contrast("#777777", "#ffffff").notes[0], /^Below/);
  assert.match(contrast("#767676", "#ffffff").notes[0], /^Meets/);
});
test("Reader contract, mixed fills, gradient fallback and direct child geometry", () => {
  const shape = {
    hidden: false,
    opacity: 1,
    blendMode: "normal",
    fills: [{ fillColor: "#000000" }],
  };
  let read, answer;
  const penpot = {
    selection: [],
    ui: {
      open() {},
      onMessage(fn) {
        read = fn;
      },
      sendMessage(m) {
        answer = m.report;
      },
    },
  };
  runInNewContext(
    readFileSync(new URL("../public/host.js", import.meta.url), "utf8"),
    { penpot },
  );
  const go = () => {
    read({ type: "board-proof:check", flipped: false });
    return answer;
  };
  read({ type: "unexpected" });
  assert.equal(answer, undefined);
  assert.match(go().headline, /Review/);
  penpot.selection = [shape, { ...shape, fills: [{ fillColor: "#ffffff" }] }];
  assert.match(go().headline, /21.000/);
  for (const opacity of [null, undefined, 1]) {
    penpot.selection = [
      { ...shape, opacity, fills: [{ fillColor: "#b1b2b5" }] },
      { ...shape, opacity, fills: [{ fillColor: "#b1b2b5" }] },
    ];
    assert.match(go().headline, /1.000 to 1/);
  }
  for (const extra of [
    { blendMode: "darken" },
    { opacity: NaN },
    { opacity: 0 },
    { fills: [] },
    { fills: [{ fillColor: "#000000", fillImage: {} }] },
    { fills: [{ fillColor: "#000000" }, { fillColor: "#ffffff" }] },
    { opacity: 0.99 },
    { fills: "mixed" },
    { fills: [{ fillColor: "#ff0000", fillColorGradient: {} }] },
    { fills: [{ fillColor: "#ff0000", fillOpacity: 0.6 }] },
    { hidden: true },
    { visible: false },
  ]) {
    penpot.selection = [shape, { ...shape, ...extra }];
    assert.match(go().headline, /Review/);
  }
  const b = board();
  penpot.selection = [
    {
      type: "board",
      bounds: b,
      clipContent: true,
      rotation: 0,
      children: b.labels.map((l) => ({
        type: "text",
        bounds: l,
        rotation: 0,
        characters: l.text,
      })),
    },
  ];
  assert.match(go().headline, /expected/);
  const sample = penpot.selection[0];
  for (const extra of [{ opacity: 0 }, { visible: false }, { hidden: true }]) {
    penpot.selection = [{ ...sample, ...extra }];
    assert.match(go().headline, /Review/);
  }
  penpot.selection = [sample];
  const initial = sample.children[1];
  for (const extra of [
    { opacity: 0 },
    { visible: false },
    { fills: [{ fillOpacity: 0 }] },
  ]) {
    sample.children[1] = { ...initial, ...extra };
    assert.match(go().notes.join(" "), /missing b/);
  }
  sample.children[1] = { ...initial, hidden: true };
  assert.match(go().notes.join(" "), /missing b/);
});
