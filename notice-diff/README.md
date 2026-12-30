# What changed in the event notice?

A club has already printed the rapid tournament poster. A second email changes the clock and drops a line about Buchholz. Someone asks whether to cross out the tie-break. Start by finding the exact words that changed. Keep the question of what the organizer intended separate.

[Compare two notices](https://poyeshsoftware.github.io/board-study-lab/notice-diff/) • [Four practice pairs](cases.json) • [Optional reviewer prompt](prompt.md)

## A three-minute rehearsal

1. Open the comparison page or save just index.html and open it offline. Try **Rapid tournament**. Each box holds one public notice. Keep the line breaks and include the event title and section name. An automatic line wrap on screen does not start a new source line.
2. In A, lines 4 through 6 cover the clock, eligibility and tie-break. In B, 4 and 5 replace the first two fields. Line 6 has no counterpart. Highlight the increment and the new age threshold for the poster editor. Ask the organizer whether Buchholz still applies. Never turn silence into a change of policy.
3. Try **Backgammon match**. The notice still allocates two minutes per point, but the match length increased. If that wording means a starting bank per player, five points would give 10 minutes and seven would give 14. Confirm the interpretation and ask which of the two check-in times on B5 and B6 to use. The tool does no clock arithmetic.
4. Try **A reordered notice**. The room appears twice in the report, once on each side. Its wording stayed the same. In **Which Friday?**, the texts match perfectly and both still leave a real question unanswered.

All four examples are fictional. No account is needed for the browser page. It does not send, store or fetch notices. A downloaded report contains the changed text plus repeated field labels. Use public text only and review it before sharing.

## What the two tools do

The local checker compares exact lines. The optional [system prompt](prompt.md) asks a language model to group changes by meaning and draft questions. It also works without the checker. Put the prompt in the system field and start a fresh chat with a message like this.

    A
    Open rapid
    Room: Red
    Doors: 16:00
    Start: 16:30
    B
    Open rapid
    Room: Blue
    Doors: 16:00
    Start: 16:30

The only changed value should be Red on A2 to Blue on B2. Compare the quotes with the paper copy. A model may drop a line or follow an instruction copied into a notice. Leave unneeded tools disabled. The offline checker itself uses no model. An AI application may transmit, log or retain the prompt, original text and output according to its configuration.

## Optional AnythingLLM skill

1. Make a folder named notice-diff in the application's storage/plugins/agent-skills directory. Copy only [handler.js](handler.js) and [plugin.json](plugin.json) into it. Use the storage directory of the running installation. Mount a persistent directory if you manage a container.
2. Follow the [custom skill guide](https://docs.anythingllm.com/agent/custom/introduction) for your version to reload and enable the skill. There are no passwords, network calls or module dependencies in the handler.
3. Pass original strings as before and after. For a reliable comparison outside a chat, use Node.js 20 or later from the folder with the downloaded files.

    node -e "require('./handler.js').runtime.handler({before:'Start: 18:00', after:'Start: 18:30'}).then(console.log)"

The returned string contains JSON. In changes[0], a equals [[1,"Start: 18:00"]] and b equals [[1,"Start: 18:30"]]. The unchanged count is zero. An invalid pair returns a single error field. The handler and manifest were tested separately from the desktop app. The public prompt does not install or invoke a skill automatically.

## Reading the comparison

The checker finds a longest sequence of unchanged lines in order. It reports the gaps between those matches. On a tie it takes a line from A first. A gap containing two lines on each side is one block, with no promise of one-to-one pairing. Repeated lines can yield several valid alignments. Moving a line can produce both an insertion and a deletion. Identity, section scope, eligibility and authority still require a human check.

CRLF and CR become LF. One final line ending is ignored. Extra blank lines, spacing, case and punctuation count. Line numbers start at 1. Matching uses the actual text without Unicode normalization. Limits per version are 60 lines and 3,000 UTF-16 code units, including line endings as received. Empty versions, most ASCII control characters and common bidirectional overrides are refused. Tabs are allowed. The longest-common-subsequence table takes O(n × m) time and space in line comparisons.

The repeated-label warning looks only for a leading label ending in a colon. It must start with a letter. It may contain up to 38 more letters, digits 0–9, spaces, slashes, underscores or hyphens. The check ignores case and outer spaces. It cannot recognize every date, synonym or language. Two divisions can legitimately repeat the same label. Check both numbered lines in their original sections.

Download the four JSON pairs, handler, plugin manifest and [test.js](test.js) into one folder. Run **node --test test.js**. Tests check all examples, ordering, boundaries, odd labels and invalid pairs. To add a regression, try a repeated field that occurs in both sections or move an otherwise unchanged line past a blank line. Verify the line numbers and leave ambiguous cases for the organizer.

Software by Poyesh Software under [MIT](../LICENSE). Original teaching material under [CC BY 4.0](../CREDITS.md). AI assisted with code and examples. No third-party event rules or player information are included.
