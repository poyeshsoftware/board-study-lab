import { makePlan, at, span, type Inputs } from "./src/clock";

function get(id: string) {
  return document.getElementById(id)!;
}
const form = get("form") as HTMLFormElement;
const plain = get("plain") as HTMLTextAreaElement;
const field = (name: string) =>
  form.elements.namedItem(name) as HTMLInputElement;
function refresh() {
  get("feedback").textContent = "";
  plain.hidden = true;
  const fixed = field("mode").value === "fixed";
  field("bonus").disabled = fixed;
  field("moves").disabled = fixed;
  for (const name of ["bonus", "moves"])
    field(name).closest("label")!.hidden = fixed;
  const values = Object.fromEntries(new FormData(form).entries()) as Inputs;
  if (fixed) {
    values.bonus = "0";
    values.moves = "1";
  }
  try {
    const p = makePlan(values);
    get("error").textContent = "";
    get("report").hidden = false;
    get("finish").textContent = at(p.finish);
    get("deadline").textContent =
      p.warning + (p.close === null ? "" : " · " + at(p.close));
    get("deadline").classList.toggle("late", p.slack !== null && p.slack < 0);
    get("subtitle").textContent =
      p.method +
      " · " +
      values.base +
      " min per side" +
      (fixed
        ? ""
        : " + " + values.bonus + " s × " + values.moves + " turns per side") +
      ". Each round includes " +
      values.buffer +
      " min for reset. Breaks take " +
      values.pause +
      " min.";
    get("note").textContent =
      (p.fit ? p.fit + " " : "") +
      p.note +
      " Total time including the final reset is " +
      span(p.finish - p.start) +
      ". No clock changes included.";
    get("lines").replaceChildren(
      ...p.times.map((row, i) => {
        const tr = document.createElement("tr");
        [String(i + 1), at(row.start), at(row.playEnd), at(row.end)].forEach(
          (value, k) => {
            const cell = document.createElement(k === 0 ? "th" : "td");
            if (k === 0) cell.setAttribute("scope", "row");
            cell.textContent = value;
            tr.appendChild(cell);
          },
        );
        return tr;
      }),
    );
    plain.value = p.text;
  } catch (e) {
    get("error").textContent =
      e instanceof Error ? e.message : "Check the values";
    get("report").hidden = true;
    plain.value = "";
  }
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  refresh();
  get("error").textContent
    ? get("error").scrollIntoView()
    : get("report").scrollIntoView();
});
form.addEventListener("input", refresh);
get("restore").addEventListener("click", () => {
  form.reset();
  refresh();
});
get("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(plain.value);
    get("feedback").textContent = "Schedule copied.";
  } catch {
    plain.hidden = false;
    plain.select();
    get("feedback").textContent = "Select and copy the schedule below.";
  }
});
get("print").addEventListener("click", () => window.print());
refresh();
