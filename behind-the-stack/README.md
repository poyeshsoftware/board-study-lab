# Behind the stack

[Open the lab](https://poyeshsoftware.github.io/board-study-lab/behind-the-stack/). This experiment separates three questions. Can a rear stack be seen? Can its height be estimated? Does a numerical label give an answer that the image cannot?

## Five-minute class exercise

1. Use Reset scene. At ten degrees, ask a second person to estimate the total number of discs without revealing the key. Record an interval of plausible totals.
2. Select the half-degree control. The edge has cleared the front by very little. A visible sliver depends on pixel sampling. Increase elevation to 33°. Write down what can now be inferred.
3. Enable outlines and vary the key light. Select Reveal counts to see six in front and three behind. Lower the rear count to one. Predict the new boundary. The answer is about 33.15°, so try 33° and 33.5°.
4. Reverse the heights. The higher rear stack projects above the front at every offered angle. Does that guarantee the entire bottom rim is visible? No. With one in front and six behind, compare 33.5° with 72°. A top-edge comparison is insufficient for the full outline.
5. Turn off the count key, leave the first person at the keyboard and have a partner give directions using only the computed clearance. Tab reaches each control. Arrow keys move the sliders. The numeric result still works when the engine download is blocked.

## Why this particular camera?

For a point at height y and depth z, the upward screen basis is (0, cos θ, sin θ). Positive z points away from the viewer. Let the cylinder radius be r. The topmost projected coordinate is y cos θ + (z + r) sin θ. The radii are equal, so subtracting the two maxima cancels the common term. The same cancellation holds at every shared horizontal slice of the two ideal cylinders. The base of the rear pile projects higher than the front base. If the upper edge still falls behind the near cylinder, its full projected interval is covered.

The camera is orthographic and the stack centres share x. Perspective, offset piles, bevels, gaps, noncircular pieces and different radii require a new model. In particular, do not port the threshold to a tilted perspective product screenshot. White and dark rim lines are drawn slightly outside the surface to avoid depth flicker. The analytical number ignores those cosmetic lines.

## Setup and checks

Use a static server from this folder, such as `python3 -m http.server 8000 --bind 127.0.0.1`, then open <http://127.0.0.1:8000>. No build step. [Babylon.js](https://github.com/BabylonJS/Babylon.js) 9.40.0 is a pinned external script with a SHA-384 integrity check. Its 9.1 MB uncompressed size matters on a slow connection. To work offline, install babylonjs@9.40.0 separately, copy its babylon.js next to the page and point the script at the local copy. Preserve the engine's licence with a redistributed copy.

Run `node test.cjs` to compare each signed margin with independently projected world edges for 64 stack configurations and 153 angles apiece. All 9,792 cases should pass. The test also checks the first available half-degree step. The initial solution is near 21.4°, which makes 21.5° the first available step above the crossing.

The scene uses a fixed pool of 16 cylinder meshes and line rings. Slider edits toggle existing geometry. The on-demand draw avoids an idle render loop. The timing button measures animation-frame spacing during deliberate continuous drawing. Median averages the middle two samples and p95 uses nearest rank. In one headless Chrome 159 run on an Apple M5 Max Mac with software WebGL enabled at 602 × 436, 120 intervals after 12 warm-up frames gave 16.7 ms median and 16.8 ms p95. This is a single environment, sensitive to display scheduling. No mobile measurement or GPU timing is implied.

## Files

- model.js computes clearance, crossing and slider step in pure JavaScript.
- lab.js binds the form, builds the two piles and handles measurement.
- test.cjs needs only Node. The browser does not load it.
- The HTML contains the exercise, plain-language result, colours and layout.

Poyesh Software develops Boardgammon. The example uses original geometry and AI-assisted code. MIT applies to the example. No product implementation or private game records are included.
