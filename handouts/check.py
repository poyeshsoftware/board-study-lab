"""Audit the fixed cards only. Run in Python 3.11+ with python-chess installed."""
from pathlib import Path
import chess
import csv

with Path(__file__).with_name('positions.csv').open(encoding='utf-8') as f:
    cards=list(csv.DictReader(f))
assert ''.join(r['ID'] for r in cards)=='ABCDEF'
for row in cards:
    b=chess.Board(row['Placement']+' '+row['Turn']+' - - 0 1')
    assert b.is_valid()
    state='mate' if b.is_checkmate() else 'stalemate' if b.is_stalemate() else 'check' if b.is_check() else 'other'
    assert row['Class']==state
    moves=sorted(b.san(m) for m in b.legal_moves)
    assert moves=={'A':['Kh7'],'D':['Kxh7']}.get(row['ID'],[])
    print(row['ID'],state,moves)
