"""Reproduce the two-endings census. Python 3.10+ and python-chess.
Run python census.py to create rook-fork.csv in the current folder.
The optional --syzygy DIRECTORY checks each result in a local KRvK WDL file.
"""
import argparse
import collections
import csv
import itertools
from pathlib import Path
import chess
import chess.syzygy

def board(w, r, b):
    game = chess.Board.empty()
    for pos, sign in ((w,'K'), (r,'R'), (b,'k')):
        game.set_piece_at(pos, chess.Piece.from_symbol(sign))
    return game

def findings():
    """Work back one legal white move from each terminal board."""
    counts = collections.Counter()
    candidates = collections.defaultdict(lambda: collections.defaultdict(list))
    for b,w,r in itertools.permutations(chess.SQUARES, 3):
        if chess.square_distance(b,w) < 2:
            continue
        game = board(w,r,b)
        if game.is_valid():
            counts["valid_white"] += 1
        game.turn = chess.BLACK
        if not game.is_valid() or any(game.legal_moves):
            continue
        kind = 'mate' if game.is_check() else 'stalemate'
        counts[kind] += 1
        # The final board still has all three pieces. A white king step
        # or rook slide must have started on a currently empty square.
        for end in (w,r):
            for start in game.attacks(end):
                if game.piece_at(start):
                    continue
                prev = board(start,r,b) if end == w else board(w,start,b)
                move = chess.Move(start,end)
                if not prev.is_valid() or not prev.is_legal(move):
                    continue
                candidates[prev.fen()][kind].append(move)
    return counts,candidates

def results(db=None):
    counts, candidates = findings()
    print('Legal static starts and terminal boards', dict(counts))
    out = []
    for fen,paths in sorted(candidates.items()):
        if len(paths) < 2:
            continue
        game = chess.Board(fen)
        if db is not None:
            assert db.probe_wdl(game) == 2
        item = {'fen':fen}
        for kind in ('mate','stalemate'):
            sans = []
            for move in sorted(paths[kind], key=str):
                sans.append(game.san(move))
                game.push(move)
                assert (game.is_checkmate() if kind == 'mate' else game.is_stalemate())
                if db is not None:
                    assert db.probe_wdl(game) == (-2 if kind == 'mate' else 0)
                game.pop()
            item[kind] = ' '.join(sans)
        out.append(item)
    return out

if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--syzygy', type=Path)
    folder = args.parse_args().syzygy
    if folder:
        with chess.syzygy.open_tablebase(str(folder)) as db:
            rows = results(db)
    else:
        rows = results()
    print('Starts with both choices', len(rows))
    with open('rook-fork.csv','w',encoding='utf-8',newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=['fen','mate','stalemate'],lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
