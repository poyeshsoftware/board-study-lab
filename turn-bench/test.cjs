// Run the compiled firmware, including the Arduino core and timer interrupt.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const avr = require("avr8js");

function loadUno(path) {
  const words = new Uint16Array(16384);
  const bytes = new Uint8Array(words.buffer);
  let done = false;
  for (const record of fs.readFileSync(path, "utf8").trim().split(/\r?\n/)) {
    assert.match(record, /^:(?:[\da-fA-F]{2})+$/);
    const raw = Buffer.from(record.slice(1), "hex");
    assert.equal(raw.length, raw[0] + 5);
    assert.equal(raw.reduce((s, n) => s + n, 0) % 256, 0, "HEX checksum");
    assert.ok(!done, "trailing record");
    if (raw[3] === 1) {
      done = true;
      continue;
    }
    assert.equal(raw[3], 0, "expected Uno data record");
    bytes.set(raw.subarray(4, -1), raw.readUInt16BE(1));
  }
  assert.ok(done, "missing HEX end");
  return words;
}

function simulate(replay, duration) {
  const cpu = new avr.CPU(loadUno("build/TurnBench.ino.hex"));
  const keys = new avr.AVRIOPort(cpu, avr.portDConfig);
  const lights = new avr.AVRIOPort(cpu, avr.portBConfig);
  new avr.AVRTimer(cpu, avr.timer0Config);
  const serial = new avr.AVRUSART(cpu, avr.usart0Config, 16000000);
  const log = [];
  serial.onLineTransmit = (line) => {
    const [ms, kind, side, l, r] = line.trim().split(",");
    const led = [0, 1, 2]
      .map((n) => Number(lights.pinState(n) === avr.PinState.High))
      .join("");
    log.push({
      at: Number((cpu.cycles / 16000).toFixed(2)),
      ms: Number(ms),
      kind,
      side,
      l: +l,
      r: +r,
      led,
    });
  };
  keys.setPin(7, !replay);
  let next = 0;
  const rows = fs
    .readFileSync("traces.csv", "utf8")
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((row) => row.split(",").map(Number));
  assert.equal(rows[0][0], 0);
  for (let i = 0; i < rows.length; i++) {
    const [t, ...values] = rows[i];
    assert.ok(Number.isInteger(t) && (!i || t > rows[i - 1][0]));
    assert.ok(values.length === 3 && values.every((v) => v === 0 || v === 1));
  }
  while (cpu.cycles < duration * 16000) {
    while (next < rows.length && rows[next][0] * 16000 <= cpu.cycles) {
      rows[next++].slice(1).forEach((down, pin) => keys.setPin(pin + 2, !down));
    }
    avr.avrInstruction(cpu);
    cpu.tick();
  }
  return log;
}

const log = simulate(true, 700);
console.table(log);
const normal = simulate(false, 145);
console.table(normal);

function verify(rows, expected, base, extra) {
  assert.deepEqual(
    rows.map((x) => x.kind),
    expected,
  );
  let l = base,
    r = base,
    active = "L",
    run = false;
  rows.forEach(({ ms, kind, side, l: observedL, r: observedR, led }, i) => {
    const elapsed = i === 0 ? 0 : (ms - rows[i - 1].ms) >>> 0;
    if (run) {
      if (active === "L") l = Math.max(0, l - elapsed);
      else r = Math.max(0, r - elapsed);
    }
    if (kind === "turn") {
      if (active === "L") {
        l += extra;
        active = "R";
      } else {
        r += extra;
        active = "L";
      }
    }
    if (kind === "run") run = true;
    if (kind === "pause" || kind === "flag") run = false;
    const lamps = run ? (active === "L" ? "100" : "010") : "001";
    assert.deepEqual(
      [side, observedL, observedR, led],
      [active, l, r, lamps],
      "event " + i,
    );
  });
}
verify(
  log,
  ["replay", "run", "turn", "ignored", "pause", "run", "turn", "flag"],
  240,
  40,
);
verify(normal, ["ready", "run", "turn"], 300000, 3000);
assert.ok(log[1].ms > log[2].ms, "must cross wrap");
assert.ok(log[2].at >= 108 && log[2].at <= 114, "no early turn on bounce");
assert.ok(log[5].ms - log[4].ms >= 98 && log[5].ms - log[4].ms <= 102);
assert.equal(log.at(-1).l, 0);
assert.ok(log.at(-1).r > 0 && log.at(-1).at < 630);
assert.equal(normal.length, 3);

if (process.argv.includes("--csv")) {
  const lines = [
    "serial_ms,clock_ms,event,side,left_ms,right_ms,led_8_9_10",
    ...log.map((x) => Object.values(x).join(",")),
  ];
  fs.mkdirSync("build", { recursive: true });
  fs.writeFileSync("build/events.csv", lines.join("\n") + "\n");
}
console.log("Passed replay and ordinary boot.");
