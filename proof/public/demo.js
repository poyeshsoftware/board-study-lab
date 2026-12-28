"use strict";
(() => {
  // src/check.ts
  function valid(box) {
    return [box.x, box.y, box.width, box.height].every(Number.isFinite) && box.width > 0 && box.height > 0;
  }
  function inspect(board, flipped2) {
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
      ["Files", files, flipped2 ? "hgfedcba" : "abcdefgh"],
      ["Ranks", ranks, flipped2 ? "12345678" : "87654321"]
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
        (flipped2 ? "Black" : "White") + " at bottom. " + files.length + " files and " + ranks.length + " ranks.",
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

  // src/demo.ts
  function node(id) {
    return document.getElementById(id);
  }
  var val = (id) => node(id).value;
  var flipped = () => val("orientation") === "Black";
  var inPlugin = parent !== window;
  function show(result) {
    node("heading").textContent = result.headline;
    node("advice").replaceChildren(
      ...result.notes.map((s) => {
        const el = document.createElement("li");
        el.textContent = s;
        return el;
      })
    );
    const strips = node("strips");
    strips.replaceChildren();
    for (const hex of result.colors ?? []) {
      if (!/^#[a-f0-9]{6}$/i.test(hex)) continue;
      const el = document.createElement("span");
      el.textContent = hex;
      el.style.borderColor = hex;
      strips.append(el);
    }
  }
  function order() {
    if (!/^[a-h ]{0,8}$/i.test(val("files")) || !/^[1-8 ]{0,8}$/.test(val("ranks"))) {
      show({
        headline: "Check your labels",
        notes: [
          "Use a through h across and 1 through 8 down. Use spaces for missing labels."
        ]
      });
      return;
    }
    const labels = ["files", "ranks"].flatMap(
      (key, i) => Array.from(val(key), (text, n) => ({
        text,
        x: i ? 0 : 10 * n + 10,
        y: i ? 10 * n + 10 : 90,
        width: 8,
        height: 8,
        turned: false
      }))
    );
    show(
      inspect(
        { x: 0, y: 0, width: 100, height: 100, clips: true, labels },
        flipped()
      )
    );
  }
  function reveal() {
    node("results").scrollIntoView({ block: "start" });
  }
  node("check").onclick = () => {
    order();
    reveal();
  };
  node("pair").onclick = () => {
    show(contrast(val("mark"), val("square")));
    reveal();
  };
  for (const id of ["orientation", "files", "ranks", "mark", "square"]) {
    node(id).oninput = () => show({
      headline: "Settings changed",
      notes: ["Run the chosen check again to update the report."]
    });
  }
  if (inPlugin) {
    node("inside").hidden = false;
    node("read").onclick = () => {
      show({
        headline: "Reading selection",
        notes: ["This action requires the Penpot plugin."]
      });
      parent.postMessage({ type: "board-proof:check", flipped: flipped() }, "*");
    };
    window.addEventListener("message", (e) => {
      if (e.source !== parent || e.data?.type !== "board-proof:report") return;
      const r = e.data.report;
      if (typeof r?.headline === "string" && Array.isArray(r.notes) && r.notes.every((v) => typeof v === "string") && (!r.colors || Array.isArray(r.colors))) {
        show(r);
        reveal();
      }
    });
  } else {
    order();
  }
})();
