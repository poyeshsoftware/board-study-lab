import {
  Action,
  ActionPanel,
  Detail,
  Form,
  Icon,
  Toast,
  showToast,
  useNavigation,
} from "@raycast/api";
import { makePlan, at, span, type Inputs } from "./clock";

function Timetable({ plan }: { plan: ReturnType<typeof makePlan> }) {
  const rows = plan.times.map((row, i) =>
    [i + 1, at(row.start), at(row.playEnd), at(row.end)].join(" | "),
  );
  const md = [
    "# " +
      plan.times.length +
      (plan.times.length === 1 ? " round · " : " rounds · ") +
      at(plan.start) +
      " to " +
      at(plan.finish),
    "**" +
      plan.warning +
      "**" +
      (plan.close === null ? "" : " · Room closes at " + at(plan.close)),
    ...(plan.fit ? [plan.fit] : []),
    "Round | Start | Clock budget ends | Buffer ends\n---|---|---|---\n" +
      rows.join("\n"),
    "### " + plan.method + " budget per round",
    "Both clocks together allow " +
      span(plan.base) +
      " of base time plus " +
      span(plan.extra) +
      " for turns. " +
      plan.note,
    "The final buffer is included. Breaks appear between rounds only. Times assume a local day without a clock change.",
  ].join("\n\n");
  return (
    <Detail
      markdown={md}
      actions={
        <ActionPanel>
          <Action.CopyToClipboard title="Copy Schedule" content={plan.text} />
          <Action.CopyToClipboard
            title="Copy Finish Time"
            content={at(plan.finish)}
          />
        </ActionPanel>
      }
    />
  );
}
export default function Command() {
  const { push } = useNavigation();
  async function submit(data: Inputs) {
    try {
      const plan = makePlan(
        data.mode === "fixed" ? { ...data, bonus: "0", moves: "1" } : data,
      );
      push(<Timetable plan={plan} />);
    } catch (e) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Check the clock settings",
        message: e instanceof Error ? e.message : "Invalid value",
      });
    }
  }
  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Preview Schedule"
            icon={Icon.Calendar}
            onSubmit={submit}
          />
        </ActionPanel>
      }
    >
      <Form.Description text="Budget both clocks at one table. Enter whole numbers and local times. Each round can contain many simultaneous games." />
      <Form.TextField id="start" title="Start (24h)" defaultValue="18:30" />
      <Form.TextField
        id="closing"
        title="Room Closes (24h)"
        placeholder="Optional, e.g. 20:15"
        info="An earlier or equal time means the following day."
      />
      <Form.TextField id="rounds" title="Rounds" defaultValue="5" />
      <Form.Separator />
      <Form.TextField id="base" title="Minutes per Player" defaultValue="5" />
      <Form.Dropdown id="mode" title="Clock Mode" defaultValue="increment">
        <Form.Dropdown.Item value="increment" title="Increment" />
        <Form.Dropdown.Item value="delay" title="Simple Delay" />
        <Form.Dropdown.Item
          value="fixed"
          title="Fixed (Ignores Added Seconds and Turns)"
        />
      </Form.Dropdown>
      <Form.TextField
        id="bonus"
        title="Added Seconds per Turn"
        defaultValue="3"
      />
      <Form.TextField
        id="moves"
        title="Turns per Player"
        defaultValue="40"
        info="Leave at 40 for zero increment. Fixed mode ignores this field."
      />
      <Form.TextField
        id="buffer"
        title="Buffer Minutes per Round"
        defaultValue="2"
        info="Include result entry and table reset, even after the last round."
      />
      <Form.TextField
        id="pause"
        title="Break Minutes"
        defaultValue="5"
        info="Between rounds only."
      />
    </Form>
  );
}
