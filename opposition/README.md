# Who gets e5?

Recreate the [six-move study](https://poyeshsoftware.github.io/board-study-lab/opposition/) without any network calls during analysis. Get [Tempo Tables](https://github.com/poyeshsoftware/tempo-tables) and Board Study Lab as sibling folders. You need the public tempo.py and site/kpk.bin. Install the chess dependency in a local Python 3.12 environment. Then from this folder run

```sh
python -m pip install chess==2.0.0
PYTHONPATH=../../tempo-tables python study.py
```

`moves.csv` gives each legal first move and the number of drawing defenses. `replies.csv` includes the full resulting FEN after each two-ply sequence. Each result refers to White. The script confirms that a move preserving the win allows zero drawing defenses. The table is a theoretical win or draw oracle and the move generator is an external dependency. The two-ply check is a consistency check, not an independent proof of the underlying table. No player data are involved. Source and educational licenses in [CREDITS](../CREDITS.md).
