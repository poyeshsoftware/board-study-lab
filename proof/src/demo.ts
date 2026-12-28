import { contrast, inspect, type Advice } from "./check";
function node(id: string) {
  return document.getElementById(id)!;
}
const val = (id: string) => (node(id) as HTMLInputElement).value;
const flipped = () => val("orientation") === "Black";
const inPlugin = parent !== window;
function show(result: Advice) {
  node("heading").textContent = result.headline;
  node("advice").replaceChildren(
    ...result.notes.map((s) => {
      const el = document.createElement("li");
      el.textContent = s;
      return el;
    }),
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
  if (
    !/^[a-h ]{0,8}$/i.test(val("files")) ||
    !/^[1-8 ]{0,8}$/.test(val("ranks"))
  ) {
    show({
      headline: "Check your labels",
      notes: [
        "Use a through h across and 1 through 8 down. Use spaces for missing labels.",
      ],
    });
    return;
  }
  const labels = ["files", "ranks"].flatMap((key, i) =>
    Array.from(val(key), (text, n) => ({
      text,
      x: i ? 0 : 10 * n + 10,
      y: i ? 10 * n + 10 : 90,
      width: 8,
      height: 8,
      turned: false,
    })),
  );
  show(
    inspect(
      { x: 0, y: 0, width: 100, height: 100, clips: true, labels },
      flipped(),
    ),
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
  node(id).oninput = () =>
    show({
      headline: "Settings changed",
      notes: ["Run the chosen check again to update the report."],
    });
}
if (inPlugin) {
  node("inside").hidden = false;
  node("read").onclick = () => {
    show({
      headline: "Reading selection",
      notes: ["This action requires the Penpot plugin."],
    });
    parent.postMessage({ type: "board-proof:check", flipped: flipped() }, "*");
  };
  window.addEventListener("message", (e) => {
    if (e.source !== parent || e.data?.type !== "board-proof:report") return;
    const r = e.data.report;
    if (
      typeof r?.headline === "string" &&
      Array.isArray(r.notes) &&
      r.notes.every((v: unknown) => typeof v === "string") &&
      (!r.colors || Array.isArray(r.colors))
    ) {
      show(r);
      reveal();
    }
  });
} else {
  order();
}
