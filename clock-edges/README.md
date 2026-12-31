# The last tick

Can a player with one tick left pass the turn on the very edge that would otherwise end the game? Here the answer is yes. A second question makes a good test for a circuit. If both players push at once, can they stop the clock?

This is a two-player synchronous countdown in Verilog. It starts at five enabled ticks per side. One flip-flop names the active player, two three-bit registers hold remaining time, and two flags expose zero. There is only one clock domain. The `tick` input is a clock enable. You decide the length of one tick.

## Run the experiment

Use [turn_clock.v](turn_clock.v) for the actual circuit and [check.v](check.v) only for simulation. With Icarus Verilog 13.0 installed, run the following commands together in the folder containing the two files.

```sh
iverilog -g2012 -s check -o test.vvp turn_clock.v check.v
vvp test.vvp
vvp test.vvp +trace
```

The normal run checks 13 rising edges in sequence and 2,304 independent state transitions. The trace run repeats the 13-edge example and writes a small `turn_clock.vcd` file. Open it in your waveform viewer, expand check.dut and compare these traces with the table below. The simulation inputs settle two nanoseconds before each rising edge. The testbench clock period is 10 ns. Those intervals make a small file and have no connection to real playing time.

## Wire it by hand

Give the design six single-bit inputs. Label the switches clk, reset, pause, tick, pass_a and pass_b. Connect a and b to unsigned three-bit displays. Wire active_b, flag_a and flag_b to indicators. A is active when active_b is low. Turn off automatic clocking for single steps.

Set reset high, raise clk once, lower clk and remove reset. Both displays should show 5. Leave pause and both pass inputs low. Set tick high and give one more rising edge. A reads 4. Set pass_a high on the next edge and observe 4 and 5, with the active light on B. Return pass_a low before carrying on. To switch turns without counting time, lower tick and pulse the active pass input. Drive inputs only while clk is low.

## Priority table

Use the first matching row. All decisions use the inputs and state just before the rising edge.

| Condition | Counters after the edge | Active side |
| --- | --- | --- |
| reset high | A = 5, B = 5 | A |
| pause high or either flag high | hold | unchanged |
| only the active player's pass is high | hold | switch |
| tick high, including two passes or the wrong pass | subtract one from the active side | unchanged |
| otherwise | hold | unchanged |

Pausing ignores pass requests. A valid pass wins over tick. Two passes are ignored even on the last tick, so both players cannot keep the clock frozen just by holding their buttons. A flag stops both counters and turn changes until the next reset. Neither counter wraps around from zero.

## Read the waveform

Controls are reset, pause, tick, pass_a, pass_b from left to right. The numbers are the outputs after each edge. Each row is a prediction you can make before stepping the circuit.

| Edge | Controls | A | B | Side | What to watch |
| ---: | --- | ---: | ---: | --- | --- |
| 1 | 11111 | 5 | 5 | A | Reset takes priority |
| 2 | 00100 | 4 | 5 | A | First tick |
| 3 | 00110 | 4 | 5 | B | Handoff beats tick |
| 4 | 01101 | 4 | 5 | B | Pause ignores the handoff |
| 5 | 00111 | 4 | 4 | B | Both press, so B still pays |
| 6 | 00110 | 4 | 3 | B | A is inactive |
| 7 | 00100 | 4 | 2 | B | Regular tick |
| 8 | 00100 | 4 | 1 | B | Last chance to pass |
| 9 | 00101 | 4 | 1 | A | Valid pass saves B's tick |
| 10 | 00010 | 4 | 1 | B | Pass while tick is low |
| 11 | 00100 | 4 | 0 | B | B's flag rises |
| 12 | 00101 | 4 | 0 | B | Flag holds |
| 13 | 10000 | 5 | 5 | A | Ready for another game |

## Change one assumption

At edge 9, replace the controls with 00111. Predict the next four rows. B should fall to zero immediately and the frozen state should persist through edge 12. Reset still restores both clocks. If you have a partner, have them alter the testbench and explain the first failed comparison before changing any expected values.

As a second task, add a one-tick bonus on a valid handoff. Decide whether the outgoing or incoming player receives it and choose a maximum. For a clock capped at five, a pass at five should never display six. Update the independent reference logic before claiming a pass.

When comparing a timed game in [Chess Moment](https://boardgammon.com/chess/), identify what event actually ends a turn. Does time stop on a button press, a completed legal move or something else? This example chooses one explicit rule for a classroom exercise. It does not describe that game's server clock.

## Limits and checks

The testbench covers six legal counter values for each side, both active bits and all 32 input words. That includes mutually flagged states unreachable in ordinary play. It injects the starting register values in simulation only. The sequence test also exercises normal reset and handoffs without state injection. No assumption is made about power-up before reset.

Use one-cycle pass pulses. A long press can become active again on a future turn. A physical implementation would need input synchronisation, debouncing, a tick source, timing checks and hardware testing. This is a logic exercise, with no claims about physical accuracy, rated time controls or tournament use.

Poyesh Software develops Chess Moment. Code, tests and lesson prepared with AI assistance. MIT licence.
