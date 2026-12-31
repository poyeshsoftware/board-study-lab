# Which route is open?

A five-minute backgammon exercise for a shared screen. Predict the order in which one light checker can legally use both dice. The four answer buttons work with a mouse, touch or Tab and Enter. All the starting information is present as text. The diagram adds a second representation. No personal data, engine service or accounts are needed.

## Run

Open index.html alongside route.js. For a live preview during development use Node 22.12 or later and run npm install followed by npm start. That starts a local Vite server after running the checks. The test itself has no package dependencies. From this directory run:

    node test.cjs

A pinned copy of PixiJS 8.24.0 loads from jsDelivr with a browser integrity check. If the CDN or graphics context is unavailable the text and buttons still work. The diagram is deliberately hidden from assistive technology because the full starting position and feedback are written out. The page makes no requests for game records.

## Lead a short exercise

Ask one person to read the dice and the other to trace the first landing. Cover the second route. Which obstacle would block one route but leave the other open? Change only the starting order and explain why the end point stays the same.

| Roll | Closed points | Answer | Test |
|---|---|---|---|
| 4 and 2 | 9 | 2 first | 11 is open. The next 4 can pass over 9. |
| 3 and 5 | 8 | 3 first | Go via 10 to 5. |
| 1 and 6 | 6 | Neither | Both first landings work. Both endings fail. |
| 5 and 4 | 11 | Both | The first jump in either order passes 11. |
| 3 and 2 | 10, 11 | Neither | Each order fails at its first landing. |
| 2 and 6 | 8, 11 | 6 first | A jump to 7 passes both blocks. |

Two dark checkers close a point. The exercise only asks whether a single checker can traverse the full route. A different checker might use the second die. A complete backgammon turn has further rules for mandatory moves, hitting, entry from the bar, doubles and bearing off. A failed route does not mean you can pass.

## Break it, then fix it

1. Open route.js. Before modifying it, run `node -e "console.log(require('./route.js').paths(4, 2, [9]))"`. The first route has mid 9, end 7 and stop 9. The second has mid 11 and no stop.
2. In your own copy, remove the conditional test for closed.includes(mid) and its corresponding result. Keep the final landing test. Run node test.cjs. Why did checking only the destination fail?
3. Restore the code. Remove the final landing test instead. Problem 3 catches that bug. Change the start coordinate only if you update the board, the case generator and the spoken instructions too.

For each of 30 ordered rolls with unlike faces the test explores eight subsets of the three relevant landing points and both orders. It checks 480 route decisions, counting an order again when the dice are reversed. Illegal dice, doubles and out-of-lane blocks are rejected. The independent counter in test.cjs decrements one pip at a time and checks occupancy only on landing. Neither implementation tries to generate complete turns.

## Rendering

The scene is rebuilt on a new question or answer. Each frame has a single board layer and two path layers. The labels follow the coordinates of the points. The Pixi ticker is off. Rendering only on changes lets the page sit idle while two learners discuss an answer. One fixed logical resolution avoids moving the route labels when the page reflows. CSS scales the canvas and a separate HTML control group wraps on a phone.

Poyesh Software prepared the lesson with AI assistance. The code is MIT under the repository license. PixiJS and Vite retain their own licenses.
