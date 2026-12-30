# One tap, two moves

[Open the Phaser 4.3 example](https://poyeshsoftware.github.io/board-study-lab/one-click/). This small tutorial isolates a mistake in application code. A resize handler attaches another listener without disposing of the previous one. There is one pointer event and one command, yet several callbacks change game state. You can produce the error in seconds without a phone, a server or a player account.

## A quick classroom test

1. Choose **Repeated subscription**. Resize the canvas twice. Before pressing Move, predict the counter value. There are three listeners and zero moves.
2. Activate Move once. The result is three. Each subscriber has advanced the same counter. Watching the animation alone cannot tell you how many times the command ran.
3. Choose **Single subscription**. Resize twice, then press Space while the Move button has focus. Compare with a tap on the rail. Each interaction adds one move. Resizing does not.
4. Starting from a fresh mode, try ten resizes. The demonstration stops registering extra handlers at eight. The corrected branch keeps exactly one.

The Resize control alternates the logical width of a Phaser canvas between 760 and 560 pixels. The height is 160. Regular CSS still constrains the displayed canvas to its column. A browser resize may also produce a Phaser resize notification. The demo ignores notifications that leave the logical width unchanged. This keeps the experiment stable when you turn a phone or resize a window. Resize while the marker is travelling to see why it helps to keep the numerical position separate from the tween. The nine visual stops wrap, the counter does not.

## Reuse the example

Download this folder and open index.html. All runtime code is local. No network request, audio, tracking or backend is needed. The labels and counters are live HTML alongside the canvas. A native Move button covers keyboard interaction. A reduced-motion preference skips the tween.

The [scene source](lab.js) owns a private EventEmitter. Its reset button clears subscriptions on that private command only. For a shared emitter, remove only callbacks you own. Pass the original callback reference and the same context to off. Clean up the input, scale and DOM listeners on shutdown. Do not copy the repeated subscription into a production game.

For your own application log the physical input count, accepted command count and state transitions separately. If two taps produce two commands because of network retry logic, use an appropriate application-level command ID. Listener lifetime alone cannot resolve that case.

## Automated checks

Use a virtual environment with Python 3.10+ and Playwright installed. The tests use a Chromium browser. If you have Chrome installed, set CHROME_PATH to its executable to avoid a separate browser download.

    python3 -m pip install playwright
    python3 -m playwright install chromium
    python3 check.py

For both modes the script compares zero, one, two and ten explicit resizes. It checks intermediate counts, canvas click or emulated touch, Enter, Space, a further resize and reset. The final regression changes viewport width in repeated mode and confirms that an unchanged logical width leaves the counters alone. The three viewport widths are 1220, 375 and 320 CSS pixels. The narrowest run requests reduced motion. These are emulated inputs and window sizes on desktop Chromium. Physical devices, Safari and screen-reader behavior have not been independently measured.

The [event guide](https://docs.phaser.io/phaser/concepts/events) explains the emitter. Read the [scale guide](https://docs.phaser.io/phaser/concepts/scale-manager) before adapting resize behavior to another mode.

Original code and text by Poyesh Software with AI assistance, MIT. The unmodified phaser.min.js is from the official phaser 4.3.0 npm distribution, dist/phaser.min.js. Its authors and full MIT terms appear in [PHASER-LICENSE.md](PHASER-LICENSE.md). No Phaser endorsement implied.
