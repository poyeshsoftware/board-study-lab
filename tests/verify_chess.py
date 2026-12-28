"""Independent three-piece geometry audit. No chess engine or network."""
from pathlib import Path
import json
from itertools import product

puzzles = json.loads((Path(__file__).parents[1]/'escape'/'deck.js').read_text().split(' = ',1)[1].rstrip(';\n'))
squares = [a+b for a in 'abcdefgh' for b in '12345678']
def delta(a,b):
    return ord(a[0])-ord(b[0]), int(a[1])-int(b[1])
def dist(a,b):
    return max(map(abs,delta(a,b)))
def on_ray(a,b,r):
    dx,dy=delta(a,b)
    return dx==0 or dy==0 or (r=='Q' and abs(dx)==abs(dy))
def guards(pos,x):
    seen=set()
    for a,r in pos.items():
        if a==x or r=='k':
            continue
        if r=='K':
            if dist(a,x)==1:
                seen.add(a)
        elif on_ray(a,x,r):
            if not any(z!=a and z!=x and pos[z]!='k' and on_ray(a,z,r) and
                       dist(a,z)+dist(z,x)==dist(a,x) and
                       delta(a,z)[0]*delta(a,x)[1]==delta(a,z)[1]*delta(a,x)[0] for z in pos):
                seen.add(a)
    return seen

count = 0
for p in puzzles:
    pos=p['pieces']
    k=next(s for s in pos if pos[s]=='k')
    assert not guards(pos,k)
    for m in p['choices']:
        a,b=m['move'][:2],m['move'][2:]
        after=dict(pos)
        assert b not in after
        after[b]=after.pop(a)
        check=bool(guards(after,k))
        neighbors={s:guards(after,s) for s in squares if dist(s,k)==1}
        safe=sorted(s for s,v in neighbors.items() if not v)
        assert safe==m['replies']
        assert {s:sorted(v) for s,v in neighbors.items() if v}=={s:sorted(v) for s,v in m['covered'].items()}
        assert (('check' if check else 'play') if safe else ('checkmate' if check else 'stalemate'))==m['verdict']
        count+=1
assert count==1098
print('Independent ray and king geometry matched',count,'complete reply maps.')
