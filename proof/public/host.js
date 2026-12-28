"use strict";
(() => {
  // src/check.ts
  function valid(box) {
    return [box.x, box.y, box.width, box.height].every(Number.isFinite) && box.width > 0 && box.height > 0;
  }
  function inspect(board, flipped) {
    if (!valid(board)) throw new Error("Check board dimensions manually.");
    const notes = [];
    const files = [], ranks = [];
    for (const raw of board.labels) {
      const text = raw.text.trim().toLowerCase();
      if (!/^[a-h1-8]$/.test(text)) continue;
      if (!valid(raw)) throw new Error("Check label dimensions manually.");
      if (raw.turned)
        notes.push(text + " is rotated or mirrored. Check readability.");
      if (raw.x < board.x || raw.y < board.y || raw.x + raw.width > board.x + board.width || raw.y + raw.height > board.y + board.height) {
        notes.push(
          text + (board.clips ? " crosses the clipping boundary." : " extends outside the frame. Clipping is off.")
        );
      }
      (/^[a-h]$/.test(text) ? files : ranks).push({ ...raw, text });
    }
    for (const [name, labels, expected] of [
      ["Files", files, flipped ? "hgfedcba" : "abcdefgh"],
      ["Ranks", ranks, flipped ? "12345678" : "87654321"]
    ]) {
      const axis = (item) => name === "Files" ? item.x + item.width / 2 : item.y + item.height / 2;
      labels.sort((a, b) => axis(a) - axis(b));
      const sequence = labels.map((l) => l.text).join("");
      const missing = [...expected].filter((c) => !sequence.includes(c));
      const repeated = [...expected].filter(
        (c) => sequence.indexOf(c) !== sequence.lastIndexOf(c)
      );
      if (missing.length)
        notes.push(name + " missing " + missing.join(", ") + ".");
      if (repeated.length)
        notes.push(
          name + " repeated " + repeated.join(", ") + ". Check only one axis strip per direction."
        );
      if (!repeated.length && !missing.length && sequence !== expected)
        notes.push(name + " read " + sequence + ". Expected " + expected + ".");
      for (let i = 1; i < labels.length; i++) {
        const left = labels[i - 1], right = labels[i];
        if (name === "Files" ? left.x + left.width > right.x : left.y + left.height > right.y)
          notes.push(
            name + " overlap along the axis near " + left.text + " and " + right.text + ". Check spacing."
          );
      }
    }
    return {
      headline: notes.length ? "Check the coordinate strips" : "Both strips in expected order",
      notes: [
        (flipped ? "Black" : "White") + " at bottom. " + files.length + " files and " + ranks.length + " ranks.",
        ...notes.slice(0, 20),
        ...notes.length > 20 ? ["Showing 20 of " + notes.length + " findings."] : [],
        "Reads one row and one column of direct text layers. Does not verify pieces, printing or accessibility."
      ]
    };
  }
  function light(hex) {
    if (!/^#[a-fA-F0-9]{6}$/.test(hex))
      throw new Error("Use opaque six-digit colors.");
    const linear = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }
  function gray(hex) {
    const l = light(hex);
    const channel = Math.round(
      255 * (l <= 31308e-7 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055)
    ).toString(16).padStart(2, "0");
    return "#" + channel.repeat(3);
  }
  function ratio(a, b) {
    const x = light(a) + 0.05, y = light(b) + 0.05;
    return Math.max(x, y) / Math.min(x, y);
  }
  function suggest(bg) {
    return ratio("#000000", bg) > ratio("#ffffff", bg) ? "#000000" : "#ffffff";
  }
  function contrast(a, b) {
    const score = ratio(a, b);
    return {
      headline: score.toFixed(3) + " to 1",
      colors: [a, b, gray(a), gray(b)],
      notes: [
        (score < 4.5 ? "Below" : "Meets") + " the 4.5 to 1 text target. " + (score < 3 ? "Below" : "Meets") + " the 3 to 1 graphic target. Decisions use the unrounded ratio.",
        "For a mark on " + a + " try " + suggest(a) + ". On " + b + " try " + suggest(b) + ".",
        "The second strip shows equal-luminance grays. This compares two fills only. Inspect the final export for effects, overlaps and legibility."
      ]
    };
  }

  // src/host.ts
  function hidden(s) {
    return s.hidden || s.visible === false || s.opacity === 0;
  }
  function hasVisibleText(s) {
    if (hidden(s)) return false;
    const fills = s.fills;
    return !(Array.isArray(fills) && fills.length === 1 && fills[0].fillOpacity === 0);
  }
  function solid(s) {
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
  function read(flipped) {
    const shapes = penpot.selection;
    if (shapes.length === 2) return contrast(solid(shapes[0]), solid(shapes[1]));
    if (shapes.length !== 1 || shapes[0].type !== "board")
      throw new Error(
        "Select one board for coordinates or two solid shapes for contrast."
      );
    const b = shapes[0];
    if (b.rotation !== 0 || b.flipX || b.flipY || hidden(b))
      throw new Error(
        "Choose an upright, visible board. Change the side in the checker to review black at bottom."
      );
    const labels = b.children.flatMap(
      (s) => s.type === "text" && hasVisibleText(s) ? [
        {
          text: s.characters,
          x: s.bounds.x,
          y: s.bounds.y,
          width: s.bounds.width,
          height: s.bounds.height,
          turned: s.rotation !== 0 || s.flipX || s.flipY
        }
      ] : []
    );
    return inspect(
      {
        x: b.bounds.x,
        y: b.bounds.y,
        width: b.bounds.width,
        height: b.bounds.height,
        clips: b.clipContent,
        labels
      },
      flipped
    );
  }
  penpot.ui.open(
    "Board Proof",
    "https://poyeshsoftware.github.io/board-study-lab/proof/public/index.html",
    { width: 360, height: 530 }
  );
  penpot.ui.onMessage((msg) => {
    if (msg?.type !== "board-proof:check" || typeof msg.flipped !== "boolean")
      return;
    let report;
    try {
      report = read(msg.flipped);
    } catch (err) {
      report = {
        headline: "Review selection",
        notes: [
          err instanceof Error ? err.message : "Could not inspect this selection."
        ]
      };
    }
    penpot.ui.sendMessage({ type: "board-proof:report", report });
  });
})();
