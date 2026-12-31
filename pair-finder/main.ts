// Pair Finder. Original classroom exercise by Poyesh Software, with AI assistance.
// Each square is an ordered pair. x is die 1, y is die 2.
// A marks a guess, B clears just this round. The next A starts a new round after a win.
let column = 0
let row = 0
let roundIndex = 0
let total = 0
let errors = 0
let statusText = "Find all"
let selected: number[] = []
let labels = ["Sum = 7", "Doubles", "Has a 6", "Sum > 9", "Gap = 2"]

function qualifies(roundId: number, x: number, y: number): boolean {
    if (roundId == 0) return x + y == 7
    if (roundId == 1) return x == y
    if (roundId == 2) return x == 6 || y == 6
    if (roundId == 3) return x + y > 9
    return Math.abs(x - y) == 2
}

function clearRound() {
    selected = []
    total = 0
    errors = 0
    statusText = "Find all"
    for (let k = 0; k < 36; k++) {
        if (qualifies(roundIndex, 1 + k % 6, 1 + Math.idiv(k, 6))) total++
    }
}

function paintGrid() {
    let board = image.create(160, 120)
    board.fill(15)
    board.print("PAIR FINDER", 4, 3, 5)
    board.print(labels[roundIndex], 91, 3, 1)
    for (let i = 0; i < 6; i++) {
        board.print("" + (i + 1), 17 + 13 * i, 16, 1)
        board.print("" + (i + 1), 3, 29 + 13 * i, 1)
        for (let j = 0; j < 6; j++) {
            let squareX = 14 + i * 13
            let squareY = 26 + j * 13
            let picked = selected.indexOf(6 * j + i) >= 0
            board.fillRect(squareX, squareY, 11, 11, picked ? 7 : 12)
            if (picked) board.print("+", squareX + 3, squareY + 2, 15)
            if (column == i && row == j) {
                board.drawRect(squareX - 1, squareY - 1, 13, 13, 5)
                board.drawRect(squareX, squareY, 11, 11, 5)
            }
        }
    }
    board.print("Pair", 99, 20, 1)
    board.print("" + (column + 1) + "," + (row + 1), 99, 31, 5)
    board.print("Found", 99, 43, 1)
    board.print("" + selected.length + "/" + total, 99, 54, 7)
    board.print("Miss " + errors, 99, 67, 1)
    if (selected.length == total) {
        board.print("Solved!", 99, 80, 7)
        board.print("" + total + " of 36", 99, 92, 1)
        board.print("A next    B repeat", 12, 109, 5)
    } else {
        board.print(statusText, 99, 87, 5)
        board.print("A mark    B restart", 12, 109, 1)
    }
    scene.setBackgroundImage(board)
}

function moveCursor(dx: number, dy: number) {
    column = (column + dx + 6) % 6
    row = (row + dy + 6) % 6
    if (selected.length < total) statusText = "Find all"
    paintGrid()
}

function pick() {
    let id = row * 6 + column
    if (selected.length == total) {
        roundIndex = (roundIndex + 1) % labels.length
        clearRound()
    } else if (selected.indexOf(id) >= 0) {
        statusText = "Already"
    } else if (qualifies(roundIndex, column + 1, row + 1)) {
        selected.push(id)
        statusText = "Yes"
    } else {
        errors = Math.min(999, errors + 1)
        statusText = "Try again"
    }
    paintGrid()
}

controller.left.onEvent(ControllerButtonEvent.Pressed, function () { moveCursor(-1, 0) })
controller.right.onEvent(ControllerButtonEvent.Pressed, function () { moveCursor(1, 0) })
controller.up.onEvent(ControllerButtonEvent.Pressed, function () { moveCursor(0, -1) })
controller.down.onEvent(ControllerButtonEvent.Pressed, function () { moveCursor(0, 1) })
controller.A.onEvent(ControllerButtonEvent.Pressed, function () { pick() })
controller.B.onEvent(ControllerButtonEvent.Pressed, function () { clearRound(); paintGrid() })
clearRound()
paintGrid()
