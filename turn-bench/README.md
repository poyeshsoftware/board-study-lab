# Turn Bench

How can a timer tell a single shaky press from two turns? This lab runs an Arduino Uno sketch against a recorded sequence of digital inputs. Inspect the time balances, the accepted turns and the indicator pins even if you have no board or switches. The simulation tests the compiled sketch, including the Arduino core, Timer0, serial output and GPIO. A second set of tests isolates the clock arithmetic.

![Switch trace from the emulator and balances across a pause](trace.svg)

## Run the experiment without hardware

Use a little-endian host with Node.js 20.19+ and npm 10+, a C++17 compiler and [Arduino CLI](https://arduino.github.io/arduino-cli/). In this directory on macOS or Linux run the following. Internet access is needed for the initial tool downloads. No cloud account is required.

```sh
arduino-cli core update-index
arduino-cli core install arduino:avr@1.8.8
npm ci --ignore-scripts
sh run.sh
diff -u reference.csv build/events.csv
```

The recorded run used Arduino CLI 1.6.1, the AVR 1.8.8 core, Node 24 and AVR8js 0.21.2. The shell script runs desktop boundary tests, compiles for the Uno R3 and runs two simulated boots. Success prints “Passed replay and ordinary boot.” The comparison is exact on the reference toolchain. A different compiler may shift the serial timestamp. Test the order and balances before investigating submillisecond differences. No flashing or physical connection occurs. If you have already built the sketch, use `npm test` to rerun the pin tests. Recompile after every sketch or header change.

## Read the trace

`traces.csv` is an invented input schedule measured in milliseconds since simulated reset. Each row sets all three switch states until the next change. One means pressed. The harness drives a low input for a pressed switch. Inputs start open. D7 low at boot requests 240 ms per side, a 40 ms increment and a clock offset of −100 ms. This forces a 32-bit wrap during the first decision. D7 high selects the ordinary five minutes plus three seconds. The short test lasts 700 ms of virtual time. The ordinary boot runs through the first handoff only.

`reference.csv` is the output for the short test. `serial_ms` is the emulator time when the newline enters the UART data register and triggers a callback. It is later than the decision and earlier than the stop bit on the wire. The diagram shows the reported side at callback time. Its shading marks the nominal 16 ms interval after the last bounce. The firmware observes quantized millis() ticks and samples between instructions. `clock_ms` is the sketch timestamp at the decision, shown as an unsigned 32-bit integer. The two values have different origins and are sampled at different points. `side` is the side to move, or the side that ran out of time at a flag. The last three columns are the two balances and the observed D8, D9, D10 lamp bits in that order. Import the last column as text to keep leading zeroes.

- The left input changes at 80, 83, 85, 89 and 93 ms. The timer waits for 16 ms of uninterrupted stability. The debounced press, rather than the first edge, ends the turn. This deliberately charges the player for the debounce interval.
- The clock starts at 4,294,967,241 and the first switch is accepted at 8 after the wrap. Unsigned subtraction gives 63 ms. The left balance is therefore 240 − 63 + 40 = 217 ms. The input fixture and the firmware do not have to agree about an absolute epoch.
- A second left press while Right is active emits `ignored`. Right keeps paying. The pause at 124 and restart at 225 both report 217 and 124. Right then spends another 50 ms and receives 40, leaving 114.
- Simultaneous buttons at 410 ms disarm input. Releasing just one cannot produce another turn. Time continues. Left expires at clock 492, and the final press does nothing.

## Connect a real board if you have one

![Proposed input switches, D7 jumper and three separate indicator resistors](wiring.svg)

The wiring table describes a proposed bench test. All results above come from simulation. Disconnect power before changing connections. Use normally open momentary switches and the Uno's internal pull-ups. No external voltage is needed on any input.

| Uno R3 pin | Connection | Function |
| --- | --- | --- |
| D2 | Switch to GND | Left finishes a turn |
| D3 | Switch to GND | Right finishes a turn |
| D4 | Switch to GND | Start, pause, resume |
| D7 | Leave open for practice | Ground at boot only for the short replay settings |
| D8, D9, D10 | Each pin through its own 1 kΩ resistor and LED to GND, cathode toward GND | Left active, Right active, stopped |
| USB | Serial monitor at 115200 baud | Reads event lines and one-second balance snapshots while running |

Open `TurnBench/TurnBench.ino` with its neighboring header. Select Uno R3. Keep D7 open. Start with all buttons released, wait for `ready`, then tap D4. D8 should light. Tap D2 and expect D9, then D4 to pause. Reset for a new game. LEDs alone do not distinguish a pause from a timeout. Read the serial event for that distinction. D7 changes the time scale only. The simulator supplies the actual switch sequence. The physical board does not replay inputs automatically.

## Try to falsify the design

1. Save a copy of the input file. Shorten the first left pulse train by moving its release from 133 to 103 ms. The first handoff should vanish. The original expectations should fail. Restore the input file before comparing with the reference.
2. In the desktop test, move the final eligible press one millisecond earlier and poll at the earlier deadline. Expect a turn with one millisecond plus the increment. At exact equality the flag wins.
3. For an actual switch, record a trace with a logic analyzer. Convert transitions to the same four columns and compare one clean press, a slow release and a long hold. Adapt the assertions in `test.cjs` to your own schedule. The supplied plot is specific to the original trace.

The design requires a full stable release before it rearms. A repeated press, an overlap or a long hold cannot earn repeated increments. A very short pulse may be lost. Two non-overlapping presses separated by less than a stable release can act as a single gesture. The clock polls, so it only sees changes present at a sample. Subtraction is correct across one rollover between observations when fewer than 2³² milliseconds elapsed. An increment saturates at the largest unsigned value. Recheck polling latency if you add a display or slow serial writes.

This is a practice and firmware testing exercise. It does not measure mechanical bounce, accessibility, battery life, oscillator drift or real tournament accuracy. For planning a longer session, the [club timetable calculator](../clock/README.md) uses the same five-minute, three-second example.

## Files and credit

`Clock.h` owns the timing and button rules. `TurnBench.ino` translates the pins. `test.cjs` loads the Intel HEX, feeds input events and checks the UART and LED states. `test_clock.cpp` tests ties, a held key at startup, overlap, counter wrap, expiration and saturation. Use Python 3 and `python3 plot.py` to redraw the reference figure. [AVR8js](https://github.com/wokwi/avr8js) runs the virtual processor.

Original AI-assisted work by Poyesh Software. Code is under [MIT](../LICENSE). Text, diagrams and traces are [CC BY 4.0](../CREDITS.md). Third-party software retains its own terms.
