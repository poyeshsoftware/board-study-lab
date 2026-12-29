# Club Clock Planner

[Plan a session in the browser](https://poyeshsoftware.github.io/board-study-lab/clock/public/).
Bring a start time, a clock setting and the number of rounds. Get a timetable
that separates playing time, table resets and breaks. Copy it for a club notice
or print a version for the door. No players, calendar permission or account
needed. The same calculation also powers the Raycast command in this folder.

## Can five rounds fit in the room?

The room is available from 18:30 to 20:15. In Raycast, enter 20:15 in
**Room Closes**. The browser has that time filled in. Use five minutes per player and a
three-second increment. Plan for 40 turns by **each** player. Allow two minutes
to collect a result and reset the table, and five minutes between rounds.

- The two clocks start with 600 seconds in total.
- 80 turns at three seconds allow 240 more seconds, giving a 14-minute playing
  budget. Add two minutes for reset to reserve 16 minutes per round.
- Five rounds use 80 minutes. Four breaks add 20. The room has 105 minutes,
  so this plan leaves five minutes free.

| Round | Start | End of playing budget | Reset complete |
|---:|---|---|---|
| 1 | 18:30 | 18:44 | 18:46 |
| 2 | 18:51 | 19:05 | 19:07 |
| 3 | 19:12 | 19:26 | 19:28 |
| 4 | 19:33 | 19:47 | 19:49 |
| 5 | 19:54 | 20:08 | 20:10 |

Try 60 turns per player. Each game now receives an extra two minutes and the
last reset ends at 20:20. The same booking is five minutes short. Shortening
each of the four breaks by one minute would still leave a one-minute overrun.
Leave time to clear the room if that is part of the booking.

### Fit the booking without guessing

Enter a closing time to see how many full rounds fit with the current
settings, up to 24. With 60 turns per side, five 18-minute blocks take
90 minutes before breaks. The 105-minute booking leaves 15 minutes for
four gaps. Each break can last at most three whole minutes. Set it to
three and the last reset ends at 20:12. The planner reports that option
without changing the original five-minute schedule.

When a schedule is late, compare the proposed finish with the original
in the copied plan. If even removing every break is insufficient, the
report tells you how much time you still have to find. Reducing the
round count might be more realistic than shortening games. The calculation
never drops the last reset or rounds a partial minute up.

## Choose a clock

**Increment.** Each player gets a time credit per planned turn. Unused credit
can accumulate. This model reserves one credit for each turn entered, even if a
last credit goes unused or the game ends early. For examples of what players
mean by 3+2 and 5+3, see the [Chess Moment guide to blitz and rapid time controls](https://boardgammon.com/blog/chess/blitz-vs-rapid-chess/).
A tournament's classification convention and your expected number of turns
answer different questions.

**Simple delay.** A turn can consume up to the delay before the main time runs
down. Any unused allowance expires at the end of that turn. With a five-second
delay, a two-second turn uses only two seconds of wall time. This planner
budgets the full delay each turn, so an increment and a delay of the same size
produce the same schedule. Actual play can differ.

**Fixed time.** Two ten-minute clocks reserve twenty minutes per round.
There is no turn allowance. The browser hides the two unused fields. Raycast ignores
the seconds and turns fields in fixed mode, even when they are blank.

## Tricky cases

- At 23:50 a single round with five minutes per side, one second per turn,
  21 turns each and a two-minute reset finishes at **00:02:42 (+1d)**.
  A 00:02 closing time is 42 seconds too early. The planner retains seconds
  internally and in copied text.
- An empty closing time means no deadline. Equal start and closing times
  represent a booking ending the next day. Enter 24-hour times such as 08:05.
- Include cleanup in the last reset. Breaks only occur between rounds.
  Players at different tables play simultaneously. Plan staggered waves
  separately. A slow game can delay every later round.
- Whole numbers only. Choose 1–24 rounds, 1–240 base minutes per player,
  0–180 added seconds, 1–300 turns per side, 0–60 reset minutes and 0–120
  break minutes. Local clock changes, adjournments, arbiter pauses, multiple
  time stages and travel between venues require a separate check.

## Run or adapt

For a standalone copy open `public/index.html` beside `public/style.css` and
`public/plan.js`. All calculations stay on the device. The copy button writes
only when pressed. If clipboard access is unavailable the plain text appears
for manual copying. No forms are posted to a server.

To rebuild, use Node 24 and npm. Run these commands in the directory containing
`package.json`. Both versions import [one time calculator](src/clock.ts).
Changing the calculator requires rebuilding the browser file.

```sh
npm ci
npm test
npm run build:web
npm run build -- -e dist -o ../clock-dist -I
```

The [tests](tests/clock.test.mjs) cover invalid input, no bonus, overnight
events, the final reset and the difference between clock mode and time budget.
The distribution build type-checks the Raycast command. For local Raycast
testing, run `npm run dev` with the desktop app installed and select
**Plan Club Rounds**. Use **Preview Schedule** (⌘ Return on Mac).
Copy the full schedule or only the finish time. Press Escape to return,
change one field and preview again. The closing time and other settings
are held in the current form, so adjusting a break keeps the original
clock settings intact.

The [Raycast submission](https://github.com/raycast/extensions/pull/36180)
contains the standalone command and captures from the macOS distribution
build. The native check reproduced all three finishes in the example above.
The author handle is `poyeshsoftware`. Run `npm run lint` to check the
manifest, icon, code style and formatting.

Poyesh Software develops Chess Moment. Built with AI assistance.
[MIT license](LICENSE).
