# Two readers, one tape

A headless Bevy 0.20.1 lesson in replaying known inputs. Use it when debugging a turn-based prototype that counts the same roll twice or drops all but the first input in a busy frame. The sample needs no display, game assets, engine services or random number generator. You will build two independent summaries and make their agreement a regression test.

[Read the illustrated walkthrough](https://poyeshsoftware.github.io/board-study-lab/roll-replay/) · [Rust source](main.rs) · [Manifest](Cargo.toml)

## Predict before running

Take this ordered list of pairs.

    2-5  5-2  6-6  2-5  1-3

How many sevens are there? How often does a two appear first? A histogram of sums answers the first question but destroys the information needed for the second. The example uses two independent readers on the same message type so both questions can be answered without asking the input system to send twice.

## Run a clean copy

Use a recent stable Rust compiler and Cargo. Rust 1.96.1 was tested. The first build fetches pinned packages. Subsequent runs can use Cargo's offline flag with the dependencies cached. From a shell with Git installed, run the following in a fresh directory.

```sh
git clone --depth=1 --filter=blob:none --sparse https://github.com/poyeshsoftware/board-study-lab.git
cd board-study-lab
git sparse-checkout set roll-replay
cd roll-replay
cargo test --locked
cargo run --locked --quiet
cargo run --locked --quiet -- 1 2-5 5-2 6-6 2-5 1-3
cargo run --locked --quiet -- 5 2-5 5-2 6-6 2-5 1-3
```

The first argument after the separator is the maximum rolls per update, from 1 through 4096. Pass 1 to 4096 pairs using one ASCII hyphen between two digits in the range 1 through 6. With no arguments the default is two pairs per update and the example above. A batch size alone selects the same example.

The default report begins with five rolls in three nonempty updates. The only sums with a count are 4 once, 7 three times and 12 once. In the matrix read the first die down and the second across. Row 2, column 5 contains 2. Row 5, column 2 contains 1. The two explicit runs take five and one nonempty updates respectively. Everything beneath the first line should be identical.

## Trace the schedule

1. **Validate once.** The parser checks the entire tape before the app starts. Try `cargo run --quiet -- 1 2-3 7-6`. The process reports roll 2 and exits with status 2. A prefix cannot leak into the report.
2. **Give each sum an entity.** Eleven entities carry a FaceSum label and a Count. Query iteration order does not determine output order. The label provides the array index. Different archetypes could use the same Counter pattern in a real game.
3. **Send a burst.** The Tape resource owns a FIFO queue. The emit system pops up to the batch size and writes one Roll message per pair. The app registers the message type before scheduling the systems.
4. **Read twice.** The chained schedule puts emit before the two consumers. Each MessageReader has its own cursor. The histogram reader increments the entity matching the sum. The second reader saves order and updates the six-by-six matrix. The two consumers share no writable state. Neither reads from the other.
5. **Observe silence.** The loop deliberately runs one empty update after the input ends. It is not included in the displayed count of nonempty updates. If an old message is applied again, the expected totals or history will fail.

## Break it, then fix it

In the histogram system only, change `rolls.read()` to `rolls.read().take(1)`. Run the test suite. A one-roll update can mask this change. A larger burst leaves unread messages, and the finite replay no longer processes all of them. Restore the original loop. The browser keeps the last pair within each batch. Taking one Bevy message instead reads the oldest available pair and may leave the rest queued. Both can lose information, but their counts need not match. This is why the suite tests an uneven final burst and compares both history and counts across eleven batch sizes for the full set of ordered outcomes.

To extend the example, add another reader for doubles and assert six hits on the exhaustive 36-pair tape. Place that system in the same consumer group. Then send a second 6-6 in the input and make sure it increments the count again. Equal values are distinct messages.

## Boundaries

These are synthetic inputs. They do not establish fairness, randomness, move legality or any property of a production dice service. A double is a single recorded pair. There is no conversion into movement distance. The program demonstrates invariance of these particular summaries to burst size. It does not synchronise clocks, guarantee a deterministic order among arbitrary systems or persist a replay across restarts. Buffered messages have limited retention. A consumer paused for many frames needs its own durable input policy.

See [Bevy's MessageReader](https://docs.rs/bevy_ecs/0.20.1/bevy_ecs/message/struct.MessageReader.html) and [schedule configuration](https://docs.rs/bevy_ecs/0.20.1/bevy_ecs/schedule/trait.IntoScheduleConfigs.html) for the version used here. Original sample and text by Poyesh Software with AI assistance, under the MIT license. Rust dependencies retain their respective licenses.
