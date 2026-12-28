"""Compose three-choice endgame studies. Requires chess==2.0.0 only to rebuild."""
from pathlib import Path
from random import Random
import json
import chess

R = Random(21348)
square = chess.square_name
edge = [s for s in range(64) if chess.square_file(s) in (0,7) or chess.square_rank(s) in (0,7)]


def classify(board, move):
    """Calculate the whole reply set and the reason each neighboring square fails."""
    next_pos = board.copy(stack=False)
    next_pos.push(move)
    replies = sorted(m.uci()[2:4] for m in next_pos.legal_moves)
    danger = {}
    king = next_pos.king(chess.BLACK)
    for s in chess.SquareSet(chess.BB_KING_ATTACKS[king]):
        if square(s) in replies:
            continue
        test = next_pos.copy(stack=False)
        test.remove_piece_at(king)
        test.remove_piece_at(s)
        guards = [square(a) for a in test.attackers(chess.WHITE, s)]
        assert guards
        danger[square(s)] = guards
    check = next_pos.is_check()
    verdict = ('checkmate' if check else 'stalemate') if not replies else ('check' if check else 'play')
    assert (verdict == 'stalemate') == next_pos.is_stalemate()
    assert (verdict == 'checkmate') == next_pos.is_checkmate()
    return dict(move=move.uci(), san=board.san(move), verdict=verdict,
                replies=replies, covered=danger)


def representative(w, q, k, piece):
    def transform(s, flip, swap, mirror):
        x, y = s % 8, s // 8
        if swap:
            x, y = y, x
        return (7-x if flip else x) + 8*(7-y if mirror else y)
    return (piece, min(tuple(transform(s, a, b, c) for s in (w,q,k))
                       for a in (0,1) for b in (0,1) for c in (0,1)))


def compose(n=366):
    seen = set()
    puzzles = []
    for _ in range(70000):
        black = R.choice(edge)
        white = R.choice([s for s in range(64) if chess.square_distance(s, black) == 2])
        officer = R.randrange(64)
        if officer in (white, black):
            continue
        piece = 'Q' if len(puzzles) % 8 else 'R'
        key = representative(white, officer, black, piece)
        if key in seen:
            continue
        b = chess.Board(None)
        for pos, symbol in ((white,'K'), (officer,piece),(black,'k')):
            b.set_piece_at(pos, chess.Piece.from_symbol(symbol))
        if not b.is_valid() or b.is_check():
            continue
        groups = {k: [] for k in ('checkmate', 'stalemate', 'check', 'play')}
        for m in sorted(b.legal_moves, key=lambda x:x.uci()):
            b.push(m)
            label = ('checkmate' if b.is_check() else 'stalemate') if not any(b.legal_moves) else ('check' if b.is_check() else 'play')
            b.pop()
            groups[label].append(m)
        if not groups['stalemate'] or not groups['play']:
            continue
        third = groups['checkmate'] or groups['check']
        if not third:
            continue
        choices = [classify(b, R.choice(pool)) for pool in (groups['stalemate'],groups['play'], third)]
        R.shuffle(choices)
        seen.add(key)
        puzzles.append(dict(fen=b.fen(), pieces={square(s):p.symbol() for s,p in b.piece_map().items()}, choices=choices))
        if len(puzzles) == n:
            break
    assert len(puzzles) == n, len(puzzles)
    R.shuffle(puzzles)
    return puzzles


if __name__ == '__main__':
    data = compose()
    print(len(data), 'compositions', sum(m['verdict']=='checkmate' for p in data for m in p['choices']), 'mate foils')
    print(data[0])
    Path(__file__).with_name('deck.js').write_text('const deck = '+json.dumps(data, separators=(',',':'))+';\n')
