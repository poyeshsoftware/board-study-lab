# Five seconds, two different promises

A ten-minute maker exercise for a pair or a group. The aim is to write a failing input trace for a proposed clock before choosing a display or building a circuit. No electronic parts or chess knowledge needed.

## Start with paper

Give both partners ten counters each. One counter stands for one second of banked time. Put five more counters in a cup. Use separate piles or written numbers for each player, and keep a reserve for additions.

Take turns reading the numbers 2, 8, 11, 2, 7. A reads the first, third and fifth. B reads the others. Each number is the full duration of that turn. Do not actually wait.

1. For delay, refill the cup to five on each turn. Spend its contents first. Discard leftovers at the press. Take the rest of the cost from the player's own pile.
2. Reset to ten each. For increment, take the cost from the active player's own pile. Only someone who still has at least one counter after paying earns five from the reserve.
3. Stop each replay on the first flag. A player with zero time cannot claim the next increment. The simulation treats the deadline itself as late.

Predict both outcomes. The revealing moment is the fifth turn. A starts it with four seconds under delay and seven under increment. The effective deadlines are nine and seven respectively. The same seven-second turn survives the first and misses the second.

## Answer key and variations

- The delay balances after each completed press are (10,10), (10,7), (4,7), (4,7) and (2,7). Increment gives (13,10), (13,7), (7,7), (7,10), then (0,10) at the flag.
- With a 600-second bank, five extra seconds and turns of 2, 4, 3, 1, each player ends at 605 under increment. Neither gains anything with delay.
- With the extra set to zero, try any trace. Both finished balances, flag decisions and unplayed rows should be identical. A difference points to a bug.
- At a ten-second bank, try 9.999, 10, 1 with five extra seconds. A has 5.001 seconds after the first increment. B flags exactly at ten. A's third input is ignored in that replay. Under delay both reach the third turn.
- Increase the delay to ten seconds on a ten-second bank. A 20-second first turn flags. A 19.999-second turn leaves one millisecond.

## Reproduce the results

Unzip the kit and open index.html in a modern browser. There is no server. Edit a value and the previous result disappears until replay. All inputs are decimal seconds, with a decimal point and at most three places. A duration of zero represents an instantaneous event. It can earn an increment in this simplified model. No real device can resolve zero elapsed time perfectly.

From the extracted folder, use Node 18 or newer to run the test suite.

~~~
node test.cjs
~~~

The comparison uses small integer banks of one through six milliseconds and bonuses of zero through four milliseconds. Each of three inputs ranges from zero through eleven milliseconds. The last three inputs are fixed at 2, 4, 0 to exercise replay termination. That gives 6 × 5 × 12³ × 2 = 103,680 traces. The alternate implementation spends one tick at a time. This is exhaustive over those fixtures, not the entire input range.

To call the engine separately, use milliseconds. The return value contains a pair of final balances and one step per supplied turn. A null step means an earlier flag stopped this mode.

~~~js
const {trace} = require('./clock.js');
const result = trace(10000, 5000, [9999,10000,1000], 'increment');
console.log(result.balance); // [5001, 0]
console.log(result.steps[2]); // null
~~~

## Read a trace

CSV uses two rows per input in delay then increment order. Start and extra repeat the configuration. Input records the requested duration, even if the replay has already ended. Before and after concern the active player only. Deadline is relative to that turn. Charged is the time actually removed from the bank, capped at its previous balance. Added is zero on a flag. Stopped rows leave the five calculated fields empty. All numerical timing columns in the CSV use integer milliseconds.

A useful invariant for nonempty rows is after = before − charged + added. The other player’s time must be unchanged. In a hardware port, collect one timestamp per debounced switch event from a monotonic timer. Decide how to handle two simultaneous presses, a stuck switch and wraparound before converting timestamps to durations. This exercise cannot validate switch timing, clock drift or event regulations.

## Credits

Poyesh Software built the exercise with AI assistance. The distributor also publishes both games referenced for context in the page. The examples, test harness and source code in this kit may be reused under the included MIT licence. No physical prototype or user trial was conducted.
