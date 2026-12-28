import type { Shape } from "@penpot/plugin-types";
import { contrast, inspect, type Advice } from "./check";
function hidden(s: Shape) {
  return s.hidden || s.visible === false || s.opacity === 0;
}
function hasVisibleText(s: Shape) {
  if (hidden(s)) return false;
  const fills = s.fills;
  return !(
    Array.isArray(fills) &&
    fills.length === 1 &&
    fills[0].fillOpacity === 0
  );
}
function solid(s: Shape) {
  // A new Penpot shape can omit opacity until the user edits the default.
  if (hidden(s) || (s.opacity ?? 1) !== 1)
    throw new Error("Show both layers and set each layer opacity to 100%.");
  if (s.blendMode !== "normal")
    throw new Error("Set the blend mode of both layers to Normal.");
  const f = s.fills;
  if (f === "mixed" || !f || f.length !== 1)
    throw new Error("Choose two shapes with exactly one fill each.");
  const fill = f[0];
  if (!fill.fillColor || fill.fillColorGradient || fill.fillImage)
    throw new Error("Choose solid colors. Inspect gradients and images manually.");
  if ((fill.fillOpacity ?? 1) !== 1)
    throw new Error("Set each fill opacity to 100% before comparing swatches.");
  return fill.fillColor;
}
function read(flipped: boolean): Advice {
  const shapes = penpot.selection;
  if (shapes.length === 2) return contrast(solid(shapes[0]), solid(shapes[1]));
  if (shapes.length !== 1 || shapes[0].type !== "board")
    throw new Error(
      "Select one board for coordinates or two solid shapes for contrast.",
    );
  const b = shapes[0];
  if (b.rotation !== 0 || b.flipX || b.flipY || hidden(b))
    throw new Error(
      "Choose an upright, visible board. Change the side in the checker to review black at bottom.",
    );
  const labels = b.children.flatMap((s) =>
    s.type === "text" && hasVisibleText(s)
      ? [
          {
            text: s.characters,
            x: s.bounds.x,
            y: s.bounds.y,
            width: s.bounds.width,
            height: s.bounds.height,
            turned: s.rotation !== 0 || s.flipX || s.flipY,
          },
        ]
      : [],
  );
  return inspect(
    {
      x: b.bounds.x,
      y: b.bounds.y,
      width: b.bounds.width,
      height: b.bounds.height,
      clips: b.clipContent,
      labels,
    },
    flipped,
  );
}
penpot.ui.open(
  "Board Proof",
  "https://poyeshsoftware.github.io/board-study-lab/proof/public/index.html",
  { width: 360, height: 530 },
);
penpot.ui.onMessage<{ type: string; flipped: boolean }>((msg) => {
  if (msg?.type !== "board-proof:check" || typeof msg.flipped !== "boolean")
    return;
  let report: Advice;
  try {
    report = read(msg.flipped);
  } catch (err) {
    report = {
      headline: "Review selection",
      notes: [
        err instanceof Error
          ? err.message
          : "Could not inspect this selection.",
      ],
    };
  }
  penpot.ui.sendMessage({ type: "board-proof:report", report });
});
