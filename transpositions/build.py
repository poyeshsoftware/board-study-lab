"""Reproduce the three graph CSVs using the public python-chess package."""
import csv
from pathlib import Path
import chess

PATH = Path(__file__).parent
LINES = {
    'A1': 'Nf3 d5 d4',
    'A2': 'd4 d5 Nf3',
    'B1': 'h4 Nf6 Rh3 Ng8 Rh1 Nf6 Nf3 Ng8',
    'B2': 'h4 Nf6 Nf3 Ng8',
    'C1': 'e4 a6 e5 d5',
    'C2': 'e4 d5 e5 a6'
}


def key(board):
    """Orthodox positions only. Ignore clocks and unusable EP targets."""
    return ' '.join(board.fen(en_passant='legal').split()[:4])


def save(name, header, rows):
    with (PATH/name).open('w', encoding='utf-8', newline='') as f:
        writer=csv.writer(f)
        writer.writerow(header)
        writer.writerows(rows)


def build():
    ids, edges, visits, end = {}, {}, [], {}
    for route, line in LINES.items():
        b = chess.Board()
        src=ids.setdefault(key(b),'P00')
        for ply, san in enumerate(line.split(),1):
            m=b.parse_san(san)
            assert m in b.legal_moves and b.san(m)==san
            b.push(m)
            assert b.is_valid()
            dst=ids.setdefault(key(b),f'P{len(ids):02}')
            edges[src,san,dst]=None
            full=b.fen(en_passant='fen')
            visits.append([route,ply,src,san,dst,full,b.halfmove_clock,b.fullmove_number])
            src=dst
        end[route]=b
    for letter, diff in [('A',[]),('B',[2]),('C',[3])]:
        a=key(end[letter+'1']).split()
        b=key(end[letter+'2']).split()
        assert [i for i in range(4) if a[i]!=b[i]]==diff
    assert end['A1'].halfmove_clock!=end['A2'].halfmove_clock
    assert end['B2'].has_kingside_castling_rights(chess.WHITE)
    assert not end['B1'].has_kingside_castling_rights(chess.WHITE)
    assert end['C1'].is_en_passant(end['C1'].parse_san('exd6'))
    assert not end['C2'].has_legal_en_passant()
    save('edges.csv',['From Type','From Name','Edge Type','To Type','To Name'],
         [['Position',s,m,'Position',t]for s,m,t in edges])
    save('nodes.csv',['Node Type','Node Name','Description','Position key'],
         [['Position',label,('Initial position' if label=='P00' else 'After '+', '.join(f'{r} ply {i}' for r,i,_,_,d,*_ in visits if d==label)),k] for k,label in ids.items()])
    save('visits.csv',['Route','Ply','From','SAN','To','Strict FEN','Halfmove clock','Fullmove number'],visits)
    print(len(ids),'nodes',len(edges),'edges',len(visits),'visits')
    for route,b in end.items():
        print(route,ids[key(b)],b.fen(en_passant='fen'))


if __name__ == '__main__':
    build()
